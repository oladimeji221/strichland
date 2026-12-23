<?php
// Public content for the website.
//   content.php            → everything published (contact, stats, team, jobs, articles with bodies)
//   content.php?lite=1     → the same, without article bodies (what pages load)
//   content.php?article=x  → one published article, with its body
require __DIR__ . '/_lib.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Method not allowed', 405);

$content = load_content();
$articles = array_values(array_filter($content['insights'] ?? [], function ($a) { return !empty($a['published']); }));
usort($articles, function ($a, $b) { return strcmp((string) $b['date'], (string) $a['date']); });

if (isset($_GET['article'])) {
    $slug = slugify((string) $_GET['article']);
    foreach ($articles as $a) if ($a['slug'] === $slug) json_out($a);
    fail('Article not found', 404);
}

if (!empty($_GET['lite'])) foreach ($articles as &$a) unset($a['body']);
unset($a);
$content['insights'] = $articles;
$content['team'] = array_values(array_filter($content['team'] ?? [], function ($m) { return empty($m['hidden']); }));
$content['jobs'] = array_values(array_filter($content['jobs'] ?? [], function ($j) { return !empty($j['open']); }));

$json = json_encode($content, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
$etag = '"' . substr(sha1($json), 0, 16) . '"';
header('ETag: ' . $etag);
header('Cache-Control: no-cache');
if (trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')) === $etag) {
    http_response_code(304);
    exit;
}
header('Content-Type: application/json; charset=utf-8');
echo $json;
