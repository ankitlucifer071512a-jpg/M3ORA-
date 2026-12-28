-- Run once only if m3ora_reviews was created before the private email field was added.
ALTER TABLE `m3ora_reviews`
  ADD COLUMN `email` VARCHAR(254) NOT NULL DEFAULT '' AFTER `rating`,
  ADD KEY `idx_m3ora_reviews_duplicate_check` (`email`, `rating`, `created_at`);
