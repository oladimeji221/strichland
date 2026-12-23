<?php
// Serves /resources/<slug> for articles published from the dashboard after the last build
// (pre-rendered articles are plain .html files and never reach this script).
// It returns the app shell with that article's title, description and image in the <head>,
// so links shared on WhatsApp, LinkedIn and X show a proper preview; the browser then
// loads the article itself from content.php.
require __DIR__ . '/_lib.php';

$slug = slugify((string) ($_GET['slug'] ?? ''));
// _template.html is Nuxt's SPA shell (200.html), copied here by scripts/post-generate.mjs.
$template = @file_get_contents(__DIR__ . '/_template.html') ?: @file_get_contents(dirname(__DIR__) . '/200.html');
if ($template === false) { http_response_code(404); exit('Not found'); }

$article = null;
foreach (load_content()['insights'] ?? [] as $a) {
    if (($a['slug'] ?? '') === $slug && !empty($a['published'])) { $article = $a; break; }
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
if (!$article) {
    // the app shows its own "not found" page for this address
    http_response_code(404);
    echo $template;
    exit;
}

$e = function ($s) { return htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8'); };
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$origin = ($https ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost');
$base = rtrim(dirname(dirname((string) $_SERVER['SCRIPT_NAME'])), '/') . '/';
$url = $origin . $base . 'resources/' . $article['slug'];
$image = $article['image'] ? (preg_match('#^https://#', $article['image']) ? $article['image'] : $origin . $base . $article['image']) : $origin . $base . 'og-image.jpg';
$title = $article['title'] . ' | Strichland Law Practice';

$head = implode("\n", [
    '<title>' . $e($title) . '</title>',
    '<meta name="description" content="' . $e($article['excerpt']) . '">',
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<link rel="canonical" href="' . $e($url) . '">',
    '<meta property="og:site_name" content="Strichland Law Practice">',
    '<meta property="og:type" content="article">',
    '<meta property="og:locale" content="en_NG">',
    '<meta property="og:title" content="' . $e($title) . '">',
    '<meta property="og:description" content="' . $e($article['excerpt']) . '">',
    '<meta property="og:url" content="' . $e($url) . '">',
    '<meta property="og:image" content="' . $e($image) . '">',
    '<meta property="og:image:alt" content="' . $e($article['title']) . '">',
    '<meta property="article:published_time" content="' . $e($article['date']) . '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' . $e($title) . '">',
    '<meta name="twitter:description" content="' . $e($article['excerpt']) . '">',
    '<meta name="twitter:image" content="' . $e($image) . '">',
]);

// drop the shell's generic title/description/share tags, then add the article's
$out = preg_replace([
    '#<title>.*?</title>#s',
    '#<meta\s+(name|property)="(description|robots|og:[a-z:_]+|twitter:[a-z:_]+|article:[a-z:_]+)"[^>]*>#i',
    '#<link\s+rel="canonical"[^>]*>#i',
], '', $template);
$out = preg_replace('#</head>#i', $head . "\n</head>", (string) $out, 1);
echo $out ?: $template;
