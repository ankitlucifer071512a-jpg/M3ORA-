<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    m3oraJsonResponse(['status' => 'error', 'error' => 'Method not allowed.'], 405);
}

try {
    $limitValue = filter_var($_GET['limit'] ?? '12', FILTER_VALIDATE_INT);
    $offsetValue = filter_var($_GET['offset'] ?? '0', FILTER_VALIDATE_INT);
    $limit = $limitValue === false ? 12 : max(1, min(50, $limitValue));
    $offset = $offsetValue === false ? 0 : max(0, min(1000000, $offsetValue));
    $pdo = m3oraPdo();
    $statement = $pdo->prepare('SELECT instagram_media_id, media_type, media_product_type, media_url, thumbnail_url, permalink, caption, `timestamp`, children FROM instagram_posts ORDER BY `timestamp` DESC, id DESC LIMIT :limit OFFSET :offset');
    $statement->bindValue(':limit', $limit, PDO::PARAM_INT);
    $statement->bindValue(':offset', $offset, PDO::PARAM_INT);
    $statement->execute();

    $posts = [];
    foreach ($statement->fetchAll() as $row) {
        $children = json_decode((string)($row['children'] ?? '[]'), true);
        $published = new DateTimeImmutable((string)$row['timestamp'], new DateTimeZone('UTC'));
        $posts[] = [
            'id' => (string)$row['instagram_media_id'],
            'media_type' => (string)$row['media_type'],
            'media_product_type' => (string)($row['media_product_type'] ?? ''),
            'media_url' => $row['media_url'] !== null ? (string)$row['media_url'] : null,
            'thumbnail_url' => $row['thumbnail_url'] !== null ? (string)$row['thumbnail_url'] : null,
            'permalink' => (string)$row['permalink'],
            'caption' => (string)($row['caption'] ?? ''),
            'timestamp' => $published->format(DateTimeInterface::ATOM),
            'children' => is_array($children) ? $children : [],
        ];
    }

    m3oraJsonResponse(['status' => 'ok', 'posts' => $posts, 'updatedAt' => gmdate(DateTimeInterface::ATOM), 'nextOffset' => count($posts) === $limit ? $offset + count($posts) : null]);
} catch (Throwable $error) {
    error_log('M3ORA Instagram feed failed: ' . get_class($error));
    m3oraJsonResponse(['status' => 'error', 'error' => 'Instagram posts are temporarily unavailable.'], 503, ['Cache-Control' => 'no-store']);
}
