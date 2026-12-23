# M3ORA Instagram feed setup

The homepage feed is intentionally not described as live until this Worker has been deployed and the official Meta authorization succeeds. The website only receives public post metadata from `/feed`; Instagram/Facebook tokens stay inside the Worker and its private KV namespace.

## Why this uses Instagram API with Facebook Login

The current Meta `IG Media` reference lists `caption` as available with Instagram API with Facebook Login, while it marks caption unavailable for Instagram Login. This feed needs captions, so the Worker uses Facebook Login, with the professional Instagram account linked to a Facebook Page. Read-only scopes: `instagram_basic`, `pages_show_list`, `pages_read_engagement`.

Meta documents Business and Creator as Instagram professional account types. This repository cannot inspect the account before its owner authorizes the Meta app. During connection, the Worker checks for the exact username `m3ora_creative_studio` on the linked professional account and records the account type when Meta returns it.

## Setup

1. In Instagram, confirm the account is set to **Business** or **Creator** under account type/tools. If it is Personal, switch it to a professional account.
2. Link that Instagram account to a Facebook Page you administer. The Facebook Login version of Meta's API requires the connected Page.
3. At [Meta for Developers](https://developers.facebook.com/apps/), create a **Business** app and add the Instagram API with Facebook Login. Add the permissions `instagram_basic`, `pages_show_list`, and `pages_read_engagement`. In development mode, the authorizing Facebook user must be an app role/tester. Public use by people outside app roles may require Meta App Review/Advanced Access.
4. Install Wrangler and sign into Cloudflare:

   ```powershell
   npm install --global wrangler
   npx wrangler login
   ```

5. From this directory, create a KV namespace and copy its ID into `wrangler.toml` in place of `REPLACE_WITH_CLOUDFLARE_KV_NAMESPACE_ID`:

   ```powershell
   cd workers/instagram-feed
   npx wrangler kv namespace create FEED_CACHE
   ```

6. Deploy once to get the Worker URL:

   ```powershell
   npx wrangler deploy
   ```

7. Set the Meta values as Worker secrets. `META_REDIRECT_URI` must be exactly `https://<worker-name>.<account-subdomain>.workers.dev/auth/callback`:

   ```powershell
   npx wrangler secret put META_APP_ID
   npx wrangler secret put META_APP_SECRET
   npx wrangler secret put META_REDIRECT_URI
   npx wrangler deploy
   ```

   `META_APP_ID` is an identifier, but it is kept in Worker secrets alongside the app secret for one consistent setup. Never add a Meta app secret or access token to site JavaScript or Git.
8. In the Meta app's Facebook Login settings, add the exact Worker callback URL to **Valid OAuth Redirect URIs**. Save the app settings.
9. Deploy again, then visit `https://<worker-url>/auth/start` while logged into the Facebook account that administers the Page. Approve the requested scopes. The callback checks the linked Instagram username, stores the long-lived token server-side, and fetches the first feed. A successful response identifies the connected account and reports its type when supplied by Meta.
10. Check `https://<worker-url>/health` and `https://<worker-url>/feed`. Then set the public endpoint in the root `instagram-config.js`:

   ```js
   window.M3ORA_INSTAGRAM = {
     feedEndpoint: 'https://<worker-url>/feed'
   };
   ```

11. Deploy the website. The Worker refreshes the feed every six hours. It replaces the cache only after a successful Meta response; if Meta is unavailable, `/feed` keeps serving the last good snapshot. Posts are deduplicated by media ID and sorted newest first. Deleted posts disappear on the next successful sync.

## Manual checks after authorization

- `/health` should report `connected: true`, username `m3ora_creative_studio`, and the account type if Meta returns it.
- `/feed` should contain newest-first IMAGE, VIDEO/REELS and CAROUSEL_ALBUM objects, captions, dates, permalinks and media thumbnails.
- Publish a new Instagram post, then run a Worker sync from Cloudflare or wait for the scheduled run and reload the homepage.
- Use both desktop arrow buttons and drag; swipe the feed on a phone. Video previews only start after a click and use the browser's native mute control.
- Turn off Worker connectivity after a successful sync to confirm the last KV snapshot remains available.

No Instagram password is used, and no Instagram page is scraped. The account owner authorizes the Meta app through the official login flow.
