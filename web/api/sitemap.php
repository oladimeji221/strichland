<?php
// /sitemap.xml — the pre-rendered pages (api/_pages.json, written at build time) plus every
// published article, including ones published from the dashboard since the last build.
require __DIR__ . '/_lib.php';

$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$base = ($https ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost') . rtrim(dirname(dirname((string) $_SERVER['SCRIPT_NAME'])), '/');
$built = json_decode((string) @file_get_contents(__DIR__ . '/_pages.json'), true) ?: ['date' => date('Y-m-d'), 'pages' => ['/']];

$urls = [];
foreach ($built['pages'] as $path) {
    if (strpos($path, '/resources/') === 0) continue; // articles come from the live list below
    $depth = substr_count(trim($path, '/'), '/');
    $urls[$path] = ['lastmod' => $built['date'], 'priority' => $path === '/' ? '1.0' : ($depth ? '0.7' : '0.8')];
}
foreach (load_content()['insights'] ?? [] as $a) {
    if (empty($a['published'])) continue;
    $urls['/resources/' . $a['slug']] = ['lastmod' => $a['date'], 'priority' => '0.6'];
}

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as $path => $u) {
    echo '  <url><loc>' . htmlspecialchars($base . ($path === '/' ? '/' : $path), ENT_XML1) . '</loc><lastmod>' . htmlspecialchars($u['lastmod'], ENT_XML1) . '</lastmod><priority>' . $u['priority'] . "</priority></url>\n";
}
echo "</urlset>\n";
