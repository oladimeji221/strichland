<?php
// Development only: routes the PHP built-in server (see scripts/dev.mjs).
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$root = dirname(__DIR__);
if (strpos($path, '/api/') === 0) {
    $file = realpath($root . $path);
    if ($file && strpos($file, $root . '/api/') === 0 && substr($file, -4) === '.php' && basename($file)[0] !== '_') {
        chdir(dirname($file));
        require $file;
        return true;
    }
} elseif (strpos($path, '/uploads/') === 0) {
    $base = realpath(getenv('SL_ROOT') . '/uploads');
    $file = $base ? realpath($base . substr($path, 8)) : false;
    if ($file && strpos($file, $base . '/') === 0 && is_file($file)) {
        header('Content-Type: ' . (mime_content_type($file) ?: 'application/octet-stream'));
        readfile($file);
        return true;
    }
}
http_response_code(404);
echo 'Not found';
