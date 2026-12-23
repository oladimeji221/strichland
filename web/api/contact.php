<?php
// Receives the contact form and job applications. Every submission is saved to the
// dashboard inbox (storage/messages.json) and, where the server can send mail, emailed.
require __DIR__ . '/_lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

// Bots fill the hidden "website" field; pretend success so they move on.
if (!empty($_POST['website'])) json_out(['ok' => true]);
if (!rate_ok('contact', 6, 900)) fail('Too many messages from this connection. Please try again in a few minutes, or call us.', 429);

$type = ($_POST['type'] ?? '') === 'application' ? 'application' : 'enquiry';
$msg = [
    'id' => bin2hex(random_bytes(8)),
    'type' => $type,
    'date' => date('c'),
    'read' => false,
    'name' => clean_text($_POST['name'] ?? '', 120),
    'email' => clean_text($_POST['email'] ?? '', 160),
    'phone' => clean_text($_POST['phone'] ?? '', 40),
    'topic' => clean_text($_POST['topic'] ?? '', 120),
    'message' => clean_text($_POST['message'] ?? '', 5000),
];

if ($msg['name'] === '') fail('Please tell us your name.');
if (!filter_var($msg['email'], FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');
if ($type === 'enquiry' && strlen($msg['message']) < 10) fail('Please add a short message so we know how to help.');

// Optional CV for applications: PDF or Word, kept privately in storage/files.
if ($type === 'application' && isset($_FILES['cv']) && $_FILES['cv']['error'] !== UPLOAD_ERR_NO_FILE) {
    $f = $_FILES['cv'];
    if ($f['error'] !== UPLOAD_ERR_OK) fail(upload_error((int) $f['error']));
    if ($f['size'] > cfg('max_upload_mb') * 1024 * 1024) fail('Your CV is larger than ' . cfg('max_upload_mb') . ' MB.');
    $ext = strtolower(pathinfo((string) $f['name'], PATHINFO_EXTENSION));
    $mime = function_exists('mime_content_type') ? (string) mime_content_type($f['tmp_name']) : '';
    $okTypes = [
        'pdf' => ['application/pdf'],
        'doc' => ['application/msword', 'application/octet-stream', 'application/CDFV2'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/octet-stream'],
    ];
    if (!isset($okTypes[$ext]) || ($mime !== '' && !in_array($mime, $okTypes[$ext], true))) fail('Please attach your CV as a PDF or Word document.');
    ensure_storage();
    $stored = $msg['id'] . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], SL_STORAGE . '/files/' . $stored)) fail('Could not save your CV. Please try again.', 500);
    $msg['file'] = ['stored' => $stored, 'name' => clean_text(basename((string) $f['name']), 120)];
}

ensure_storage();
$fh = fopen(SL_STORAGE . '/messages.json', 'c+');
flock($fh, LOCK_EX);
$all = json_decode((string) stream_get_contents($fh), true) ?: [];
array_unshift($all, $msg);
ftruncate($fh, 0);
rewind($fh);
fwrite($fh, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
flock($fh, LOCK_UN);
fclose($fh);

// Email notification (best effort: the inbox copy above is the record).
$content = load_content();
$to = cfg('notify_email') ?: ($content['contact']['email'] ?? '');
if ($to && function_exists('mail')) {
    $subject = $type === 'application' ? 'New job application: ' . $msg['name'] : 'New website enquiry: ' . ($msg['topic'] ?: $msg['name']);
    $lines = [
        $type === 'application' ? 'A new job application arrived through the website.' : 'A new enquiry arrived through the website.',
        '',
        'Name: ' . $msg['name'],
        'Email: ' . $msg['email'],
        'Phone: ' . ($msg['phone'] ?: '—'),
        ($type === 'application' ? 'Role: ' : 'Area: ') . ($msg['topic'] ?: '—'),
        '',
        $msg['message'],
        '',
        isset($msg['file']) ? 'A CV is attached in the website dashboard (Inbox).' : '',
        'Reply directly to this email to answer ' . $msg['name'] . '.',
    ];
    $headers = [
        'From: Strichland Website <' . cfg('mail_from') . '>',
        'Reply-To: ' . str_replace(["\r", "\n"], '', $msg['email']),
        'Content-Type: text/plain; charset=UTF-8',
    ];
    @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', implode("\n", $lines), implode("\r\n", $headers));
}

json_out(['ok' => true]);
