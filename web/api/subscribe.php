<?php
// Newsletter sign-up. Addresses are kept in storage/subscribers.json and can be
// exported as CSV from the dashboard.
require __DIR__ . '/_lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);
$in = $_POST ?: body_json();
if (!empty($in['website'])) json_out(['ok' => true]); // bot trap
if (!rate_ok('subscribe', 5, 900)) fail('Too many sign-ups from this connection. Please try again later.', 429);

$email = strtolower(clean_text($in['email'] ?? '', 160));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.');

ensure_storage();
$fh = fopen(SL_STORAGE . '/subscribers.json', 'c+');
flock($fh, LOCK_EX);
$all = json_decode((string) stream_get_contents($fh), true) ?: [];
$exists = false;
foreach ($all as $s) if (($s['email'] ?? '') === $email) { $exists = true; break; }
if (!$exists) {
    $all[] = ['email' => $email, 'date' => date('c')];
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($all, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}
flock($fh, LOCK_UN);
fclose($fh);
json_out(['ok' => true]);
