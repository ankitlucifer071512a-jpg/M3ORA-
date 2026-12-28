<?php
declare(strict_types=1);

/**
 * Private configuration loader. On Hostinger, keep private/m3ora.env beside
 * public_html and point M3ORA_PRIVATE_ENV at it if the default path differs.
 * For local development, the ignored project-root .env is also supported.
 */
function m3oraLoadConfig(): array
{
    static $config = null;
    if (is_array($config)) {
        return $config;
    }

    $projectRoot = dirname(__DIR__);
    $candidates = [
        getenv('M3ORA_PRIVATE_ENV') ?: '',
        dirname($projectRoot) . DIRECTORY_SEPARATOR . 'private' . DIRECTORY_SEPARATOR . 'm3ora.env',
        $projectRoot . DIRECTORY_SEPARATOR . '.env',
    ];
    $env = [];
    foreach ($candidates as $path) {
        if ($path !== '' && is_file($path) && is_readable($path)) {
            $lines = file($path, FILE_IGNORE_NEW_LINES);
            if (is_array($lines)) {
                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                        continue;
                    }
                    [$key, $value] = explode('=', $line, 2);
                    $key = trim($key);
                    $value = trim($value);
                    if ($key === '' || !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $key)) {
                        continue;
                    }
                    if (strlen($value) >= 2 && (($value[0] === '"' && substr($value, -1) === '"') || ($value[0] === "'" && substr($value, -1) === "'"))) {
                        $value = substr($value, 1, -1);
                    }
                    $env[$key] = $value;
                }
                break;
            }
        }
    }

    $read = static function (string $key, string $fallback = '') use ($env): string {
        $fromProcess = getenv($key);
        if ($fromProcess !== false && $fromProcess !== '') {
            return trim($fromProcess);
        }
        return trim((string)($env[$key] ?? $fallback));
    };

    $config = [
        'db_host' => $read('DB_HOST'),
        'db_name' => $read('DB_NAME'),
        'db_user' => $read('DB_USER'),
        'db_pass' => $read('DB_PASS'),
        'ig_user_id' => $read('IG_USER_ID'),
        'ig_access_token' => $read('IG_ACCESS_TOKEN'),
        'meta_api_version' => $read('META_API_VERSION', 'v27.0'),
        'ig_api_host' => $read('IG_API_HOST', 'graph.facebook.com'),
        'ig_token_expires_at' => $read('IG_TOKEN_EXPIRES_AT'),
        'sync_secret' => $read('INSTAGRAM_SYNC_SECRET'),
    ];

    if (!preg_match('/^v[0-9]+\\.[0-9]+$/', $config['meta_api_version'])) {
        throw new RuntimeException('Instagram API version is not configured correctly.');
    }
    if (!in_array($config['ig_api_host'], ['graph.facebook.com', 'graph.instagram.com'], true)) {
        throw new RuntimeException('Instagram API host is not configured correctly.');
    }

    return $config;
}
