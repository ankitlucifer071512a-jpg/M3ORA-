# M3ORA on Hostinger shared hosting

The Instagram feed and client reviews use the same PHP 8+/Hostinger MySQL backend. The existing carousel, review form, and rotating review wall keep their current visual layout and interactions.

## Files and public_html layout

Upload the website files to `public_html`, keeping their current relative paths. The new backend files are:

```text
public_html/
  api/
    .htaccess
    config.php
    db.php
    instagram-feed.php
    instagram-sync.php
    reviews.php
    reviews.php
  .htaccess
  instagram-config.js
  instagram-feed.js
  instagram-posts.mysql.sql
  m3ora-reviews.mysql.sql
  ...existing website files...
../private/m3ora.env
```

Do not upload the real `.env` to `public_html`. The PHP config loader checks `../private/m3ora.env` first, then a local project-root `.env` for development. Change the private path using the server environment variable `M3ORA_PRIVATE_ENV` if your Hostinger account uses a different directory. `api/config.php` and `api/db.php` are denied direct web access by `api/.htaccess`.

## Create the database

1. In Hostinger hPanel, open **Websites → Manage site → Databases**, create a MySQL database and user, and note the exact connection details Hostinger shows.
2. Import `instagram-posts.mysql.sql` and `m3ora-reviews.mysql.sql` using the database's **Import data** action or phpMyAdmin. They create the Instagram tables and the reviews table. If you imported an earlier reviews schema, run `m3ora-reviews-email-migration.mysql.sql` once.
3. Add the real `DB_HOST`, `DB_NAME`, `DB_USER`, and `DB_PASS` values to the private `m3ora.env` file. Hostinger commonly shows the database host and prefixed database/user names in the database panel; copy the exact values shown there.

## Meta configuration and token handling

The PHP backend reads the existing setting names `IG_USER_ID`, `IG_ACCESS_TOKEN`, and `META_API_VERSION`. It defaults to `graph.facebook.com`, matching a Facebook Login/Page-token setup. If the token was issued by Instagram Login, set `IG_API_HOST=graph.instagram.com`. The backend tries the caption/Reel fields first and retries with basic media fields if that login type does not support them.

The access token shown in the recent conversation must be treated as exposed. Revoke/rotate it in Meta before using this backend. Put the replacement only in the private file and never paste it into chat or browser code. Set an `INSTAGRAM_SYNC_SECRET` to a long random value; the sync endpoint accepts only a POST with `Authorization: Bearer <secret>`. The API never includes a token or database credential in JSON responses or log messages.

Instagram Login tokens can be refreshed through Meta's supported refresh endpoint. Facebook Login/Page tokens require the corresponding Facebook token exchange/renewal flow and may need a newly issued token. This PHP implementation reports an invalid/expired token with a safe error code and leaves stored posts available; it does not guess token expiry or attempt an unsupported refresh. After rotating a token, update the private file and run `DELETE FROM instagram_sync_state WHERE id = 1;` once in phpMyAdmin so the new token is loaded.

## Upload and verify

1. Set the website domain's PHP version to PHP 8 or later in hPanel.
2. Upload existing site files, the new `api/` folder, and the root `.htaccess` into `public_html`. If the hosting account already has `.htaccess` rules, merge these deny/index rules instead of replacing existing rules.
3. Put `m3ora.env` outside `public_html` and enter the database and rotated Meta values there.
4. Confirm the host enables PDO MySQL and PHP cURL.
5. Run the first sync from a trusted terminal (replace the placeholders locally; do not save the secret in website JavaScript):

   ```sh
   curl -fsS -X POST \
     -H 'Authorization: Bearer YOUR_INSTAGRAM_SYNC_SECRET' \
     https://YOUR_DOMAIN/api/instagram-sync.php
   ```

6. Open `https://YOUR_DOMAIN/api/instagram-feed.php`. It should return JSON with `status: "ok"` and `posts`.
7. Open the homepage and confirm the existing carousel displays posts. If the feed request fails, the carousel keeps its local cached posts when available.
8. Submit a consenting test review and confirm it appears in the review wall. The reviews API returns only publicly approved entries.

The review form uses `POST api/reviews.php`; the rotating review wall uses `GET api/reviews.php`. Reviews require a valid email, a 1–5 rating and public-display consent. Email is stored privately and omitted from all public feed responses; no email is sent. Inputs are validated, submissions are limited to five per PHP session per hour, and identical reviews from the same email are rejected for ten minutes.

Import the `.mysql.sql` files into Hostinger MySQL/phpMyAdmin, not a SQL Server/MSSQL connection in VS Code. The MSSQL extension may still underline MySQL syntax because it validates T-SQL instead of MySQL.

## Automatic updates

In hPanel **Websites → Manage site → Cron Jobs**, create a PHP cron job that runs every 30 minutes and points to `public_html/api/instagram-sync.php`. Hostinger runs the script through PHP CLI; this trusted local invocation does not need an HTTP bearer header. Web requests to the same endpoint still require `INSTAGRAM_SYNC_SECRET`.

Hostinger documents PHP and custom cron job types, with schedules in UTC. If you prefer a custom command instead, this authenticated POST is also supported:

```sh
curl -fsS -X POST -H 'Authorization: Bearer YOUR_INSTAGRAM_SYNC_SECRET' https://YOUR_DOMAIN/api/instagram-sync.php >/dev/null 2>&1
```

Cron availability depends on the selected plan. Check the hPanel plan feature list. Do not put the secret in a public URL query string.

## Local validation limits

This workspace does not currently have PHP/MySQL installed and Hostinger credentials have not been supplied, so PHP syntax, PDO connectivity, Meta authorization, and Cron execution still need verification after PHP 8+, database access, and a rotated Meta token are available. Do not infer a successful live sync until the first authenticated request returns `status: "ok"`.
