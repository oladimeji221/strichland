<?php
// Article comments.
//   GET  comments.php?slug=x  → approved comments for that article (no email addresses)
//   POST comments.php         → new comment, held for approval in the dashboard
require __DIR__ . '/_lib.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $slug = slugify((string) ($_GET['slug'] ?? ''));
    $out = [];
    foreach (load_comments() as $c) {
        if (($c['slug'] ?? '') === $slug && ($c['status'] ?? '') === 'approved') {
            $out[] = ['id' => $c['id'], 'name' => $c['name'], 'message' => $c['message'], 'date' => $c['date']];
        }
    }
    usort($out, function ($a, $b) { return strcmp($a['date'], $b['date']); });
    header('Cache-Control: no-cache');
    json_out($out);
}

if ($method !== 'POST') fail('Method not allowed', 405);

$in = body_json();
if (!empty($in['website'])) json_out(['ok' => true]); // bot trap: pretend it worked
if (!rate_ok('comment', 4, 900)) fail('You have sent several comments in a short time. Please try again later.', 429);

$slug = slugify((string) ($in['slug'] ?? ''));
$name = clean_text($in['name'] ?? '', 80);
$email = clean_text($in['email'] ?? '', 160);
$message = clean_text($in['message'] ?? '', 3000);

$article = null;
foreach (load_content()['insights'] ?? [] as $a) {
    if (($a['slug'] ?? '') === $slug && !empty($a['published'])) { $article = $a; break; }
}
if (!$article) fail('This article is not accepting comments.', 404);
if ($name === '') fail('Please tell us your name.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address. It is not published.');
if (strlen($message) < 5) fail('Please write a comment first.');
// spam signals: link-stuffed comments, or a name that is a link
if (preg_match_all('#(https?://|www\.)#i', $message) > 1 || preg_match('#(https?://|www\.|\.[a-z]{2,4}/)#i', $name)) {
    fail('Comments can contain at most one link.');
}

$comment = [
    'id' => bin2hex(random_bytes(8)),
    'slug' => $slug,
    'name' => $name,
    'email' => $email,
    'message' => $message,
    'date' => date('c'),
    'status' => 'pending',
];
$all = load_comments();
array_unshift($all, $comment);
write_json('comments.json', $all);

// Email notification (best effort)
$content = load_content();
$to = cfg('notify_email') ?: ($content['contact']['email'] ?? '');
if ($to && function_exists('mail')) {
    $subject = 'New comment awaiting approval: ' . $article['title'];
    $body = implode("\n", [
        $name . ' commented on "' . $article['title'] . '":',
        '',
        $message,
        '',
        'Approve or delete it in the website dashboard (Comments).',
    ]);
    $headers = ['From: Strichland Website <' . cfg('mail_from') . '>', 'Content-Type: text/plain; charset=UTF-8'];
    @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers));
}

json_out(['ok' => true]);
