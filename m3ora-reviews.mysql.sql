CREATE TABLE IF NOT EXISTS `m3ora_reviews` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `rating` TINYINT UNSIGNED NOT NULL,
  `email` VARCHAR(254) NOT NULL,
  `name` VARCHAR(80) NOT NULL DEFAULT 'M3ORA Client',
  `project` VARCHAR(100) NOT NULL DEFAULT '',
  `feedback` VARCHAR(1000) NOT NULL DEFAULT '',
  `public_approval` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_m3ora_reviews_duplicate_check` (`email`, `rating`, `created_at`),
  KEY `idx_m3ora_reviews_public_created` (`public_approval`, `created_at`, `id`),
  CONSTRAINT `chk_m3ora_reviews_rating` CHECK (`rating` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
