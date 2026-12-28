<?php
declare(strict_types=1);

require_once __DIR__ . '/db.php';

function m3oraReviewText(mixed $value, int $maxLength, string $fallback = ''): string
{
    $text = trim(is_string($value) ? $value : $fallback);
    if (preg_match_all('/./us', $text, $matches) === false) {
        return $fallback;
    }
    return implode('', array_slice($matches[0], 0, $maxLength));
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $pdo = m3oraPdo();
        $statement = $pdo->query('SELECT id, rating, name, project, feedback, created_at FROM m3ora_reviews WHERE public_approval = 1 ORDER BY created_at DESC, id DESC LIMIT 30');
        m3oraJsonResponse(['status' => 'ok', 'reviews' => $statement->fetchAll(), 'updatedAt' => gmdate(DateTimeInterface::ATOM)]);
    } catch (Throwable $error) {
        error_log('M3ORA review read failed: ' . get_class($error));
        m3oraJsonResponse(['status' => 'error', 'error' => 'Client reviews are temporarily unavailable.'], 503, ['Cache-Control' => 'no-store']);
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    m3oraJsonResponse(['status' => 'error', 'error' => 'Method not allowed.'], 405, ['Cache-Control' => 'no-store']);
}

try {
    $origin = trim((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
    $requestHost = strtolower((string)(parse_url('https://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST) ?: ''));
    $originHost = strtolower((string)(parse_url($origin, PHP_URL_HOST) ?: ''));
    if ($origin !== '' && ($requestHost === '' || !hash_equals($requestHost, $originHost))) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Request origin is not allowed.'], 403, ['Cache-Control' => 'no-store']);
    }

    $body = (string)file_get_contents('php://input');
    $contentLength = max((int)($_SERVER['CONTENT_LENGTH'] ?? 0), strlen($body));
    if ($contentLength > 16384) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Review is too large.'], 413, ['Cache-Control' => 'no-store']);
    }
    $payload = json_decode($body, true);
    if (!is_array($payload)) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Invalid review data.'], 400, ['Cache-Control' => 'no-store']);
    }
    if (m3oraReviewText($payload['website'] ?? '', 200) !== '') {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Review could not be submitted.'], 400, ['Cache-Control' => 'no-store']);
    }

    $rating = filter_var($payload['rating'] ?? null, FILTER_VALIDATE_INT);
    $email = strtolower(trim(is_string($payload['email'] ?? null) ? $payload['email'] : ''));
    $consent = ($payload['public_approval'] ?? false) === true;
    if ($rating === false || $rating < 1 || $rating > 5 || !$consent || strlen($email) > 254 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Enter a valid email, choose a rating, and approve public display.'], 422, ['Cache-Control' => 'no-store']);
    }

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_name('M3ORA_REVIEW_SESSION');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/api/',
            'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https',
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }
    $now = time();
    $recent = array_values(array_filter($_SESSION['review_submissions'] ?? [], static fn($time) => is_int($time) && $time > $now - 3600));
    if (count($recent) >= 5) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'Please wait before sending another review.'], 429, ['Cache-Control' => 'no-store']);
    }
    $recent[] = $now;
    $_SESSION['review_submissions'] = $recent;

    $review = [
        'rating' => $rating,
        'email' => $email,
        'name' => m3oraReviewText($payload['name'] ?? '', 80, 'M3ORA Client') ?: 'M3ORA Client',
        'project' => m3oraReviewText($payload['project'] ?? '', 100),
        'feedback' => m3oraReviewText($payload['feedback'] ?? '', 1000),
        'public_approval' => 1,
    ];
    $pdo = m3oraPdo();
    $duplicate = $pdo->prepare('SELECT id FROM m3ora_reviews WHERE email = :email AND rating = :rating AND project = :project AND feedback = :feedback AND created_at >= NOW() - INTERVAL 10 MINUTE LIMIT 1');
    $duplicate->execute([
        ':email' => $review['email'],
        ':rating' => $review['rating'],
        ':project' => $review['project'],
        ':feedback' => $review['feedback'],
    ]);
    if ($duplicate->fetchColumn() !== false) {
        m3oraJsonResponse(['status' => 'error', 'error' => 'This review was already submitted recently.'], 409, ['Cache-Control' => 'no-store']);
    }
    $statement = $pdo->prepare('INSERT INTO m3ora_reviews (rating, email, name, project, feedback, public_approval) VALUES (:rating, :email, :name, :project, :feedback, :public_approval)');
    $statement->execute($review);
    $review['id'] = (int)$pdo->lastInsertId();
    $review['created_at'] = gmdate('Y-m-d H:i:s');
    unset($review['email']);
    m3oraJsonResponse(['status' => 'ok', 'review' => $review], 201, ['Cache-Control' => 'no-store']);
} catch (Throwable $error) {
    error_log('M3ORA review submit failed: ' . get_class($error));
    m3oraJsonResponse(['status' => 'error', 'error' => 'We could not save your review right now. Please try again.'], 503, ['Cache-Control' => 'no-store']);
}
