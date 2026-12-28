CREATE TABLE IF NOT EXISTS `instagram_posts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `instagram_media_id` VARCHAR(64) NOT NULL,
  `media_type` VARCHAR(24) NOT NULL,
  `media_product_type` VARCHAR(24) NOT NULL DEFAULT '',
  `media_url` TEXT NULL,
  `thumbnail_url` TEXT NULL,
  `permalink` VARCHAR(2048) NOT NULL,
  `caption` TEXT NOT NULL,
  `timestamp` DATETIME NOT NULL,
  `children` JSON NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_instagram_media_id` (`instagram_media_id`),
  KEY `idx_instagram_posts_timestamp` (`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `instagram_sync_state` (
  `id` TINYINT UNSIGNED NOT NULL,
  `access_token` TEXT NOT NULL,
  `token_expires_at` DATETIME NULL,
  `last_synced_at` DATETIME NULL,
  `last_sync_status` VARCHAR(24) NOT NULL DEFAULT 'not_synced',
  `last_sync_error_code` VARCHAR(80) NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
