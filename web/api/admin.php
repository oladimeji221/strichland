<?php
// Dashboard API (/admin). One password-protected account for the firm.
require __DIR__ . '/_lib.php';

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('sl_admin');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();
header('Cache-Control: no-store');

$action = (string) ($_GET['action'] ?? '');
$method = $_SERVER['REQUEST_METHOD'];

// ── account ──────────────────────────────────────────────────────────────────
function account(): array {
    $acc = read_json('admin.json', null);
    if ($acc === null) {
        $acc = ['hash' => password_hash((string) cfg('initial_password'), PASSWORD_DEFAULT), 'mustChange' => true];
        write_json('admin.json', $acc);
    }
    return $acc;
}
function authed(): bool { return !empty($_SESSION['auth']) && ($_SESSION['exp'] ?? 0) > time(); }
function csrf(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
    return $_SESSION['csrf'];
}
function require_auth(bool $allowMustChange = false): void {
    if (!authed()) fail('Your session has ended. Please log in again.', 401);
    $_SESSION['exp'] = time() + 4 * 3600; // sliding 4-hour session
    if ($_SERVER['REQUEST_METHOD'] !== 'GET' && !hash_equals(csrf(), (string) ($_SERVER['HTTP_X_CSRF'] ?? ''))) fail('Security check failed. Reload the page and try again.', 403);
    if (!$allowMustChange && !empty(account()['mustChange'])) fail('Please set a new password first.', 403);
}
function state(): array {
    return ['auth' => authed(), 'mustChange' => authed() && !empty(account()['mustChange']), 'csrf' => csrf()];
}

if ($action === 'session') json_out(state());

if ($action === 'login' && $method === 'POST') {
    if (!rate_ok('login', 8, 900)) fail('Too many attempts. Wait 15 minutes and try again.', 429);
    $pw = (string) (body_json()['password'] ?? '');
    $acc = account();
    if ($pw === '' || !password_verify($pw, $acc['hash'])) {
        usleep(400000);
        fail('That password is not correct.', 401);
    }
    session_regenerate_id(true);
    $_SESSION['auth'] = true;
    $_SESSION['exp'] = time() + 4 * 3600;
    unset($_SESSION['csrf']);
    json_out(state());
}

if ($action === 'logout' && $method === 'POST') {
    $_SESSION = [];
    session_destroy();
    json_out(['auth' => false]);
}

if ($action === 'password' && $method === 'POST') {
    require_auth(true);
    $in = body_json();
    $acc = account();
    if (!password_verify((string) ($in['current'] ?? ''), $acc['hash'])) fail('Your current password is not correct.');
    $new = (string) ($in['new'] ?? '');
    if (strlen($new) < 10) fail('Use at least 10 characters for the new password.');
    if (password_verify($new, $acc['hash'])) fail('Choose a password different from the current one.');
    write_json('admin.json', ['hash' => password_hash($new, PASSWORD_DEFAULT), 'mustChange' => false, 'changed' => date('c')]);
    json_out(state());
}

// ── content ──────────────────────────────────────────────────────────────────
if ($action === 'content' && $method === 'GET') {
    require_auth();
    json_out(load_content());
}

if ($action === 'save' && $method === 'POST') {
    require_auth();
    $in = body_json();
    $section = (string) ($in['section'] ?? '');
    $data = $in['data'] ?? null;
    $content = load_content();
    switch ($section) {
        case 'contact': $content['contact'] = clean_contact(is_array($data) ? $data : []); break;
        case 'stats': $content['stats'] = clean_stats(is_array($data) ? $data : []); break;
        case 'team': $content['team'] = clean_team(is_array($data) ? $data : []); break;
        case 'insights': $content['insights'] = clean_insights(is_array($data) ? $data : []); break;
        case 'jobs': $content['jobs'] = clean_jobs(is_array($data) ? $data : []); break;
        default: fail('Unknown section.');
    }
    $content['updated'] = date('c');
    write_json('content.json', $content);
    json_out(['ok' => true, 'content' => $content]);
}

if ($action === 'upload' && $method === 'POST') {
    require_auth();
    $kind = in_array($_GET['kind'] ?? '', ['team', 'insights'], true) ? $_GET['kind'] : 'insights';
    if (empty($_FILES['file'])) fail('No file was received.');
    $path = save_image($_FILES['file'], $kind, $kind === 'team' ? 900 : 1800);
    json_out(['path' => $path]);
}

if ($action === 'export' && $method === 'GET') {
    require_auth();
    header('Content-Type: application/json; charset=utf-8');
    header('Content-Disposition: attachment; filename="strichland-content-' . date('Y-m-d') . '.json"');
    echo json_encode(load_content(), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($action === 'subscribers' && $method === 'GET') {
    require_auth();
    $list = read_json('subscribers.json', []);
    if (!empty($_GET['csv'])) {
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="strichland-subscribers-' . date('Y-m-d') . '.csv"');
        $out = fopen('php://output', 'w');
        fputcsv($out, ['email', 'signed_up']);
        foreach ($list as $s) fputcsv($out, [$s['email'], $s['date']]);
        exit;
    }
    json_out($list);
}

if ($action === 'unsubscribe' && $method === 'POST') {
    require_auth();
    $email = strtolower((string) (body_json()['email'] ?? ''));
    $list = array_values(array_filter(read_json('subscribers.json', []), function ($s) use ($email) { return $s['email'] !== $email; }));
    write_json('subscribers.json', $list);
    json_out($list);
}

// ── inbox ────────────────────────────────────────────────────────────────────
if ($action === 'messages' && $method === 'GET') {
    require_auth();
    json_out(read_json('messages.json', []));
}

if ($action === 'message' && $method === 'POST') {
    require_auth();
    $in = body_json();
    $id = (string) ($in['id'] ?? '');
    $all = read_json('messages.json', []);
    foreach ($all as $i => $m) {
        if (($m['id'] ?? '') !== $id) continue;
        if (!empty($in['delete'])) {
            if (!empty($m['file']['stored'])) @unlink(SL_STORAGE . '/files/' . basename($m['file']['stored']));
            array_splice($all, $i, 1);
        } else {
            $all[$i]['read'] = !empty($in['read']);
        }
        write_json('messages.json', array_values($all));
        json_out(['ok' => true, 'messages' => array_values($all)]);
    }
    fail('Message not found.', 404);
}

if ($action === 'file' && $method === 'GET') {
    require_auth();
    $id = (string) ($_GET['id'] ?? '');
    foreach (read_json('messages.json', []) as $m) {
        if (($m['id'] ?? '') === $id && !empty($m['file']['stored'])) {
            $path = SL_STORAGE . '/files/' . basename($m['file']['stored']);
            if (!is_file($path)) break;
            $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
            $types = ['pdf' => 'application/pdf', 'doc' => 'application/msword', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
            header('Content-Disposition: attachment; filename="' . preg_replace('/[^A-Za-z0-9._ -]/', '', $m['file']['name'] ?: 'cv.' . $ext) . '"');
            header('Content-Length: ' . filesize($path));
            readfile($path);
            exit;
        }
    }
    fail('File not found.', 404);
}

// ── comments ─────────────────────────────────────────────────────────────────
if ($action === 'comments' && $method === 'GET') {
    require_auth();
    json_out(load_comments());
}

if ($action === 'comment' && $method === 'POST') {
    require_auth();
    $in = body_json();
    $id = (string) ($in['id'] ?? '');
    $all = load_comments();
    foreach ($all as $i => $c) {
        if (($c['id'] ?? '') !== $id) continue;
        if (!empty($in['delete'])) array_splice($all, $i, 1);
        else $all[$i]['status'] = ($in['status'] ?? '') === 'approved' ? 'approved' : 'pending';
        write_json('comments.json', array_values($all));
        json_out(array_values($all));
    }
    fail('Comment not found.', 404);
}

fail('Unknown request.', 404);

// ── validation for each section ─────────────────────────────────────────────
function tel_link(string $display): string {
    $d = preg_replace('/[^0-9+]/', '', $display) ?? '';
    if ($d !== '' && $d[0] === '0') $d = '+234' . substr($d, 1); // local Nigerian format → international
    return $d;
}

function clean_contact(array $c): array {
    $offices = [];
    foreach (array_slice(is_array($c['offices'] ?? null) ? $c['offices'] : [], 0, 6) as $o) {
        $address = clean_text($o['address'] ?? '', 300);
        if ($address !== '') $offices[] = ['label' => clean_text($o['label'] ?? '', 60) ?: 'Office', 'address' => $address];
    }
    $phone = clean_text($c['phone'] ?? '', 40);
    $phone2 = clean_text($c['phone2'] ?? '', 40);
    $email = clean_text($c['email'] ?? '', 160);
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('The email address does not look right.');
    $wa = preg_replace('/\D/', '', clean_text($c['whatsapp'] ?? '', 40)) ?? '';
    if ($wa !== '' && $wa[0] === '0') $wa = '234' . substr($wa, 1);
    $s = is_array($c['socials'] ?? null) ? $c['socials'] : [];
    return [
        'phone' => $phone, 'phoneLink' => tel_link($phone),
        'phone2' => $phone2, 'phone2Link' => tel_link($phone2),
        'whatsapp' => $wa,
        'email' => $email,
        'offices' => $offices,
        'hours' => clean_text($c['hours'] ?? '', 120),
        'socials' => [
            'linkedin' => clean_url($s['linkedin'] ?? ''),
            'instagram' => clean_url($s['instagram'] ?? ''),
            'x' => clean_url($s['x'] ?? ''),
            'facebook' => clean_url($s['facebook'] ?? ''),
        ],
    ];
}

function clean_stats(array $list): array {
    $out = [];
    foreach (array_slice($list, 0, 6) as $s) {
        $label = clean_text($s['label'] ?? '', 60);
        if ($label === '') continue;
        $out[] = ['value' => max(0, min(1000000, (int) ($s['value'] ?? 0))), 'suffix' => clean_text($s['suffix'] ?? '', 4), 'label' => $label];
    }
    return $out;
}

function clean_team(array $list): array {
    $out = []; $ids = [];
    foreach (array_slice($list, 0, 200) as $m) {
        $name = clean_text($m['name'] ?? '', 120);
        if ($name === '') continue;
        $id = slugify((string) ($m['id'] ?? '') ?: $name);
        $base = $id; $n = 2;
        while (isset($ids[$id])) $id = $base . '-' . $n++;
        $ids[$id] = true;
        $email = clean_text($m['email'] ?? '', 160);
        $out[] = [
            'id' => $id,
            'name' => $name,
            'role' => clean_text($m['role'] ?? '', 80),
            'group' => in_array($m['group'] ?? '', ['Partners', 'Lawyers', 'Operations'], true) ? $m['group'] : 'Lawyers',
            'photo' => clean_image($m['photo'] ?? ''),
            'bio' => clean_text($m['bio'] ?? '', 8000),
            'focus' => array_values(array_filter(array_map(function ($f) { return clean_text($f, 60); }, array_slice(is_array($m['focus'] ?? null) ? $m['focus'] : explode(',', (string) ($m['focus'] ?? '')), 0, 8)))),
            'email' => filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : '',
            'linkedin' => clean_url($m['linkedin'] ?? ''),
            'hidden' => !empty($m['hidden']),
        ];
    }
    return $out;
}

function clean_jobs(array $list): array {
    $out = [];
    foreach (array_slice($list, 0, 50) as $j) {
        $title = clean_text($j['title'] ?? '', 120);
        if ($title === '') continue;
        $out[] = [
            'id' => slugify((string) ($j['id'] ?? '') ?: $title . '-' . bin2hex(random_bytes(2))),
            'title' => $title,
            'type' => clean_text($j['type'] ?? '', 40) ?: 'Full-time',
            'location' => clean_text($j['location'] ?? '', 80) ?: 'Ikeja GRA, Lagos',
            'summary' => clean_text($j['summary'] ?? '', 2000),
            'open' => !empty($j['open']),
        ];
    }
    return $out;
}

function clean_insights(array $list): array {
    $out = []; $slugs = [];
    foreach (array_slice($list, 0, 500) as $a) {
        $title = clean_text($a['title'] ?? '', 200);
        if ($title === '') continue;
        $slug = slugify((string) ($a['slug'] ?? '') ?: $title);
        $base = $slug; $n = 2;
        while (isset($slugs[$slug])) $slug = $base . '-' . $n++;
        $slugs[$slug] = true;
        $date = clean_text($a['date'] ?? '', 10);
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) $date = date('Y-m-d');
        $body = clean_html($a['body'] ?? '');
        $excerpt = clean_text($a['excerpt'] ?? '', 320);
        if ($excerpt === '') {
            $plain = trim(preg_replace('/\s+/', ' ', strip_tags(str_replace('</', ' </', $body))) ?? '');
            $excerpt = strlen($plain) > 220 ? substr($plain, 0, (int) strrpos(substr($plain, 0, 220), ' ')) . '…' : $plain;
        }
        $out[] = [
            'id' => (string) ($a['id'] ?? '') !== '' ? slugify((string) $a['id']) : bin2hex(random_bytes(6)),
            'slug' => $slug,
            'title' => $title,
            'date' => $date,
            'category' => clean_text($a['category'] ?? '', 40) ?: 'Insight',
            'image' => clean_image($a['image'] ?? ''),
            'excerpt' => $excerpt,
            'body' => $body,
            'author' => clean_text($a['author'] ?? '', 80) ?: 'Strichland Law Practice',
            'published' => !empty($a['published']),
        ];
    }
    return $out;
}
