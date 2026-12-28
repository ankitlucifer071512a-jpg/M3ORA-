<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if (PHP_SAPI !== 'cli' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    m3oraJsonResponse(['status' => 'error', 'error' => 'Method not allowed.'], 405, ['Cache-Control' => 'no-store']);
}

function m3oraMetaGet(string $url): array
{
    if (!function_exists('curl_init')) {
        throw new RuntimeException('The PHP cURL extension is required.');
    }
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 25,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    $body = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
    $curlError = curl_errno($curl);
    curl_close($curl);
    if ($body === false || $curlError !== 0) {
        throw new RuntimeException('Instagram API request failed.');
    }
    $payload = json_decode((string)$body, true);
    if (!is_array($payload)) {
        throw new RuntimeException('Instagram API returned an invalid response.');
    }
    if ($status < 200 || $status >= 300 || isset($payload['error'])) {
        $errorCode = (int)($payload['error']['code'] ?? 0);
        throw new RuntimeException($errorCode === 190 ? 'instagram_token_expired_or_invalid' : 'instagram_api_request_failed');
    }
    return $payload;
}

try {
    $config = m3oraLoadConfig();
    if ($config['sync_secret'] === '') {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Instagram sync is not configured.'], 503, ['Cache-Control' => 'no-store']);
    }
    if (PHP_SAPI !== 'cli') {
        $authorization = trim((string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ''));
        $providedSecret = preg_match('/^Bearer\s+(.+)$/i', $authorization, $matches) ? trim($matches[1]) : '';
        if ($providedSecret === '' || !hash_equals($config['sync_secret'], $providedSecret)) {
            m3oraJsonResponse(['status' => 'error', 'error' => 'Unauthorized.'], 401, ['Cache-Control' => 'no-store']);
        }
    }
    if ($config['ig_user_id'] === '' || $config['ig_access_token'] === '') {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Instagram credentials are not configured.'], 503, ['Cache-Control' => 'no-store']);
    }

    $pdo = m3oraPdo();
    $state = $pdo->query('SELECT access_token, token_expires_at FROM instagram_sync_state WHERE id = 1')->fetch();
    $accessToken = is_array($state) && $state['access_token'] !== '' ? (string)$state['access_token'] : $config['ig_access_token'];
    $version = $config['meta_api_version'];
    $host = $config['ig_api_host'];
    $fieldsWithOptional = 'id,media_type,media_url,thumbnail_url,permalink,caption,timestamp,media_product_type,children{id,media_type,media_url,thumbnail_url}';
    $fieldsBasic = 'id,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}';
    $base = 'https://' . $host . '/' . rawurlencode($version) . '/' . rawurlencode($config['ig_user_id']) . '/media';
    $queryUrl = static function (string $url, string $fields) use ($accessToken): string {
        $separator = str_contains($url, '?') ? '&' : '?';
        return $url . $separator . http_build_query(['fields' => $fields, 'limit' => 100, 'access_token' => $accessToken], '', '&', PHP_QUERY_RFC3986);
    };

    $posts = [];
    $next = $queryUrl($base, $fieldsWithOptional);
    $paginationComplete = false;
    for ($page = 0; $page < 100 && $next !== ''; $page++) {
        try {
            $payload = m3oraMetaGet($next);
        } catch (RuntimeException $error) {
            if ($page === 0 && $error->getMessage() === 'instagram_api_request_failed') {
                $payload = m3oraMetaGet($queryUrl($base, $fieldsBasic));
            } else {
                throw $error;
            }
        }

        foreach (($payload['data'] ?? []) as $media) {
            if (!is_array($media) || empty($media['id']) || empty($media['media_type']) || empty($media['permalink']) || empty($media['timestamp'])) {
                continue;
            }
            $mediaType = (string)$media['media_type'];
            if (!in_array($mediaType, ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'], true)) {
                continue;
            }
            $publishedAt = (new DateTimeImmutable((string)$media['timestamp']))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s');
            $children = [];
            foreach (($media['children']['data'] ?? []) as $child) {
                if (!is_array($child) || empty($child['id']) || empty($child['media_type'])) {
                    continue;
                }
                $children[] = [
                    'id' => (string)$child['id'],
                    'media_type' => (string)$child['media_type'],
                    'media_url' => isset($child['media_url']) ? (string)$child['media_url'] : null,
                    'thumbnail_url' => isset($child['thumbnail_url']) ? (string)$child['thumbnail_url'] : null,
                ];
            }
            $posts[(string)$media['id']] = [
                'instagram_media_id' => (string)$media['id'],
                'media_type' => $mediaType,
                'media_product_type' => isset($media['media_product_type']) ? (string)$media['media_product_type'] : '',
                'media_url' => isset($media['media_url']) ? (string)$media['media_url'] : null,
                'thumbnail_url' => isset($media['thumbnail_url']) ? (string)$media['thumbnail_url'] : null,
                'permalink' => (string)$media['permalink'],
                'caption' => isset($media['caption']) ? (string)$media['caption'] : '',
                'timestamp' => $publishedAt,
                'children' => json_encode($children, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            ];
        }

        $nextUrl = $payload['paging']['next'] ?? '';
        if (!is_string($nextUrl) || $nextUrl === '') {
            $next = '';
            $paginationComplete = true;
            break;
        }
        $parsedNext = parse_url($nextUrl);
        if (!is_array($parsedNext) || ($parsedNext['scheme'] ?? '') !== 'https' || ($parsedNext['host'] ?? '') !== $host || !str_starts_with((string)($parsedNext['path'] ?? ''), '/' . $version . '/')) {
            throw new RuntimeException('Instagram pagination response was invalid.');
        }
        $next = $nextUrl;
        if ($page === 99) {
            throw new RuntimeException('Instagram pagination exceeded the safe sync limit.');
        }
    }

    $pdo->beginTransaction();
    $statement = $pdo->prepare('INSERT INTO instagram_posts (instagram_media_id, media_type, media_product_type, media_url, thumbnail_url, permalink, caption, `timestamp`, children) VALUES (:id, :type, :product_type, :media_url, :thumbnail_url, :permalink, :caption, :published_at, :children) ON DUPLICATE KEY UPDATE media_type = VALUES(media_type), media_product_type = VALUES(media_product_type), media_url = VALUES(media_url), thumbnail_url = VALUES(thumbnail_url), permalink = VALUES(permalink), caption = VALUES(caption), `timestamp` = VALUES(`timestamp`), children = VALUES(children), updated_at = CURRENT_TIMESTAMP');
    foreach ($posts as $post) {
        $statement->execute([
            ':id' => $post['instagram_media_id'], ':type' => $post['media_type'], ':product_type' => $post['media_product_type'], ':media_url' => $post['media_url'],
            ':thumbnail_url' => $post['thumbnail_url'], ':permalink' => $post['permalink'], ':caption' => $post['caption'],
            ':published_at' => $post['timestamp'], ':children' => $post['children'],
        ]);
    }
    $stateStatement = $pdo->prepare('INSERT INTO instagram_sync_state (id, access_token, token_expires_at, last_synced_at, last_sync_status, last_sync_error_code) VALUES (1, :token, :expires, UTC_TIMESTAMP(), :status, NULL) ON DUPLICATE KEY UPDATE access_token = VALUES(access_token), token_expires_at = VALUES(token_expires_at), last_synced_at = UTC_TIMESTAMP(), last_sync_status = VALUES(last_sync_status), last_sync_error_code = NULL');
    $stateStatement->execute([
        ':token' => $accessToken,
        ':expires' => $config['ig_token_expires_at'] !== '' ? (new DateTimeImmutable($config['ig_token_expires_at']))->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s') : null,
        ':status' => 'ok',
    ]);
    $pdo->commit();
    m3oraJsonResponse(['status' => 'ok', 'postsSynced' => count($posts), 'paginationComplete' => $paginationComplete], 200, ['Cache-Control' => 'no-store']);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    $safeCode = $error->getMessage() === 'instagram_token_expired_or_invalid' ? 'instagram_token_expired_or_invalid' : 'instagram_sync_failed';
    error_log('M3ORA Instagram sync failed: ' . $safeCode);
    m3oraJsonResponse(['status' => 'error', 'error' => $safeCode], 502, ['Cache-Control' => 'no-store']);
}
