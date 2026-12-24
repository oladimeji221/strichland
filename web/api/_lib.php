<?php
// Shared helpers for the Strichland API. Works on PHP 7.4+ with no database:
// content lives in storage/content.json, uploads in uploads/.
declare(strict_types=1);

error_reporting(E_ALL);
ini_set('display_errors', '0');

$GLOBALS['SL_CONFIG'] = require __DIR__ . '/_config.php';
// Site root = the folder holding index.html (one level above /api).
// In development scripts/dev.mjs points SL_ROOT at ./.dev-site instead.
define('SL_ROOT', rtrim(getenv('SL_ROOT') ?: dirname(__DIR__), '/'));
define('SL_STORAGE', SL_ROOT . '/storage');
define('SL_UPLOADS', SL_ROOT . '/uploads');

function cfg(string $key) { return $GLOBALS['SL_CONFIG'][$key] ?? null; }

function json_out($data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
function fail(string $message, int $status = 400): void { json_out(['error' => $message], $status); }

function body_json(): array {
    $raw = file_get_contents('php://input') ?: '';
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// ── storage ──────────────────────────────────────────────────────────────────
function ensure_storage(): void {
    foreach ([SL_STORAGE, SL_STORAGE . '/files', SL_UPLOADS] as $dir) {
        if (!is_dir($dir) && !@mkdir($dir, 0755, true)) fail('Storage folder is not writable: ' . basename($dir), 500);
    }
    // storage/ must never be reachable from the web; uploads/ must never run scripts.
    $deny = SL_STORAGE . '/.htaccess';
    if (!is_file($deny)) file_put_contents($deny, "Require all denied\nDeny from all\n");
    $up = SL_UPLOADS . '/.htaccess';
    if (!is_file($up)) file_put_contents($up, "Options -Indexes -ExecCGI\nRemoveHandler .php .phtml .php5 .php7 .phar\n<FilesMatch \"\\.(php|phtml|php5|php7|phar|pl|py|cgi|sh)$\">\n  Require all denied\n</FilesMatch>\n");
    foreach ([SL_STORAGE, SL_STORAGE . '/files'] as $dir) {
        if (!is_file($dir . '/index.html')) file_put_contents($dir . '/index.html', '');
    }
}

function read_json(string $name, $default) {
    $file = SL_STORAGE . '/' . $name;
    if (!is_file($file)) return $default;
    $data = json_decode((string) file_get_contents($file), true);
    return is_array($data) ? $data : $default;
}

function write_json(string $name, $data): void {
    ensure_storage();
    $file = SL_STORAGE . '/' . $name;
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    $json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($json === false || file_put_contents($tmp, $json, LOCK_EX) === false || !rename($tmp, $file)) {
        @unlink($tmp);
        fail('Could not save. Check that the storage folder is writable.', 500);
    }
}

/** First run: copy the content that shipped with the site into storage/. */
function seed_content(): array {
    foreach ([__DIR__ . '/_seed.json', dirname(__DIR__) . '/seed/content.json'] as $file) {
        if (is_file($file)) {
            $data = json_decode((string) file_get_contents($file), true);
            if (is_array($data)) return $data;
        }
    }
    return ['contact' => [], 'stats' => [], 'team' => [], 'insights' => []];
}

function load_content(): array {
    $content = read_json('content.json', null);
    if ($content === null) {
        $content = seed_content();
        ensure_storage();
        write_json('content.json', $content);
    }
    return $content;
}

/** Article comments: storage/comments.json, first filled from the comments migrated from WordPress. */
function load_comments(): array {
    $all = read_json('comments.json', null);
    if ($all === null) {
        $all = [];
        foreach ([__DIR__ . '/_seed-comments.json', dirname(__DIR__) . '/seed/comments.json'] as $file) {
            if (is_file($file)) { $all = json_decode((string) file_get_contents($file), true) ?: []; break; }
        }
        write_json('comments.json', $all);
    }
    return $all;
}

// ── request helpers ──────────────────────────────────────────────────────────
function client_ip(): string { return substr((string) ($_SERVER['REMOTE_ADDR'] ?? '0'), 0, 64); }

/** Simple per-IP rate limit kept in storage/limits.json. Returns false when over the limit. */
function rate_ok(string $bucket, int $max, int $window): bool {
    ensure_storage();
    $file = SL_STORAGE . '/limits.json';
    $fh = fopen($file, 'c+');
    if (!$fh) return true;
    flock($fh, LOCK_EX);
    $data = json_decode((string) stream_get_contents($fh), true) ?: [];
    $now = time();
    $key = $bucket . ':' . hash('sha256', client_ip());
    foreach ($data as $k => $hits) {
        $data[$k] = array_values(array_filter($hits, function ($t) use ($now, $window) { return $t > $now - max($window, 3600); }));
        if (!$data[$k]) unset($data[$k]);
    }
    $recent = array_filter($data[$key] ?? [], function ($t) use ($now, $window) { return $t > $now - $window; });
    $ok = count($recent) < $max;
    if ($ok) $data[$key][] = $now;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($data));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $ok;
}

function clean_text($value, int $max = 2000): string {
    $s = is_scalar($value) ? (string) $value : '';
    $s = str_replace("\0", '', $s);
    $s = preg_replace('/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    $s = trim($s);
    return function_exists('mb_substr') ? mb_substr($s, 0, $max) : substr($s, 0, $max);
}

function clean_url($value, bool $allowRelative = false): string {
    $s = clean_text($value, 500);
    if ($s === '') return '';
    if (preg_match('#^(https?:)?//#i', $s) || preg_match('#^(mailto|tel):#i', $s)) {
        return preg_match('#^//#', $s) ? 'https:' . $s : $s;
    }
    if ($allowRelative && preg_match('#^(/|\#|[a-z0-9_-]+/)#i', $s) && !preg_match('#^[a-z]+:#i', $s)) return $s;
    if (!preg_match('#^[a-z]+:#i', $s) && strpos($s, '.') !== false) return 'https://' . $s;
    return '';
}

function slugify(string $s): string {
    $s = strtolower(trim($s));
    if (function_exists('iconv')) $s = (string) @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s);
    $s = preg_replace('/[^a-z0-9]+/', '-', $s) ?? '';
    return trim(substr(trim($s, '-'), 0, 100), '-') ?: 'item';
}

/** Image path saved in content: our own media/ or uploads/ folders, or an https URL. */
function clean_image($value): string {
    $s = clean_text($value, 500);
    if (preg_match('#^(media|uploads)/[a-zA-Z0-9/_.-]+\.(webp|jpe?g|png|gif|avif)$#', $s) && strpos($s, '..') === false) return $s;
    if (preg_match('#^https://#i', $s)) return $s;
    return '';
}

/** Allow-list HTML sanitiser for article bodies written in the dashboard editor. */
function clean_html($html): string {
    $html = is_string($html) ? $html : '';
    if (trim($html) === '') return '';
    $allowed = [
        'p' => [], 'br' => [], 'hr' => [], 'h2' => [], 'h3' => [], 'h4' => [],
        'strong' => [], 'b' => [], 'em' => [], 'i' => [], 'u' => [], 's' => [], 'code' => [],
        'ul' => [], 'ol' => [], 'li' => [], 'blockquote' => [],
        'a' => ['href'], 'img' => ['src', 'alt'], 'figure' => [], 'figcaption' => [],
    ];
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="utf-8"?><div id="root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD);
    libxml_clear_errors();
    $root = $doc->getElementById('root');
    if (!$root) return '';

    $walk = function (DOMNode $node) use (&$walk, $allowed, $doc) {
        for ($i = $node->childNodes->length - 1; $i >= 0; $i--) {
            $child = $node->childNodes->item($i);
            if ($child instanceof DOMElement) {
                $tag = strtolower($child->tagName);
                if (in_array($tag, ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'textarea', 'select', 'button', 'svg', 'math', 'template'], true)) {
                    $node->removeChild($child);
                    continue;
                }
                $walk($child);
                if (!isset($allowed[$tag])) {
                    // unwrap unknown tags, keep their text
                    while ($child->firstChild) $node->insertBefore($child->firstChild, $child);
                    $node->removeChild($child);
                    continue;
                }
                foreach (iterator_to_array($child->attributes) as $attr) {
                    if (!in_array($attr->name, $allowed[$tag], true)) $child->removeAttribute($attr->name);
                }
                if ($tag === 'a') {
                    $href = clean_url($child->getAttribute('href'), true);
                    if ($href === '') $child->removeAttribute('href');
                    else {
                        $child->setAttribute('href', $href);
                        if (preg_match('#^https?://#i', $href)) {
                            $child->setAttribute('target', '_blank');
                            $child->setAttribute('rel', 'noopener noreferrer');
                        }
                    }
                }
                if ($tag === 'img') {
                    $src = clean_image($child->getAttribute('src'));
                    if ($src === '') { $node->removeChild($child); continue; }
                    $child->setAttribute('src', $src);
                    $child->setAttribute('loading', 'lazy');
                }
            } elseif ($child instanceof DOMComment || $child instanceof DOMProcessingInstruction) {
                $node->removeChild($child);
            }
        }
    };
    $walk($root);
    $out = '';
    foreach ($root->childNodes as $c) $out .= $doc->saveHTML($c);
    return trim($out);
}

// ── image uploads ────────────────────────────────────────────────────────────
/**
 * Validates an uploaded image, scales it down to $maxW wide and saves it as WebP
 * (or JPEG/PNG when the server's GD has no WebP). Returns the path relative to the site root.
 */
function save_image(array $file, string $folder, int $maxW = 1600): string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) fail(upload_error((int) ($file['error'] ?? 4)));
    if ($file['size'] > cfg('max_upload_mb') * 1024 * 1024) fail('That image is larger than ' . cfg('max_upload_mb') . ' MB.');
    $info = @getimagesize($file['tmp_name']);
    $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
    if (!$info || !isset($types[$info[2]])) fail('Please upload a JPG, PNG, WebP or GIF image.');

    $dir = SL_UPLOADS . '/' . $folder . '/' . date('Y/m');
    if (!is_dir($dir) && !@mkdir($dir, 0755, true)) fail('The uploads folder is not writable.', 500);
    $name = bin2hex(random_bytes(6));

    $canResize = function_exists('imagecreatetruecolor');
    if ($canResize) {
        $load = ['jpg' => 'imagecreatefromjpeg', 'png' => 'imagecreatefrompng', 'webp' => 'imagecreatefromwebp', 'gif' => 'imagecreatefromgif'][$types[$info[2]]];
        $src = function_exists($load) ? @$load($file['tmp_name']) : false;
        if ($src) {
            if ($types[$info[2]] === 'jpg' && function_exists('exif_read_data')) $src = fix_orientation($src, $file['tmp_name']);
            $w = imagesx($src); $h = imagesy($src);
            $nw = min($w, $maxW); $nh = (int) round($h * $nw / $w);
            $dst = imagecreatetruecolor($nw, $nh);
            imagealphablending($dst, false);
            imagesavealpha($dst, true);
            imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
            if (function_exists('imagewebp')) { $ext = 'webp'; $ok = imagewebp($dst, "$dir/$name.webp", 80); }
            elseif ($types[$info[2]] === 'png') { $ext = 'png'; $ok = imagepng($dst, "$dir/$name.png", 7); }
            else { $ext = 'jpg'; $ok = imagejpeg($dst, "$dir/$name.jpg", 82); }
            imagedestroy($src); imagedestroy($dst);
            if ($ok) return 'uploads/' . $folder . '/' . date('Y/m') . "/$name.$ext";
        }
    }
    // No GD: store the original as-is (already validated as a real image).
    $ext = $types[$info[2]];
    if (!move_uploaded_file($file['tmp_name'], "$dir/$name.$ext")) fail('Could not save the image.', 500);
    return 'uploads/' . $folder . '/' . date('Y/m') . "/$name.$ext";
}

function fix_orientation($img, string $path) {
    $exif = @exif_read_data($path);
    $o = (int) ($exif['Orientation'] ?? 1);
    $angle = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
    return $angle ? imagerotate($img, $angle, 0) : $img;
}

function upload_error(int $code): string {
    switch ($code) {
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE: return 'That file is too large for the server.';
        case UPLOAD_ERR_NO_FILE: return 'No file was received.';
        default: return 'The upload failed. Please try again.';
    }
}
