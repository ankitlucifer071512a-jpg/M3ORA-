const API_ROOT = 'https://graph.facebook.com';
const MEDIA_FIELDS = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,children{media_type,media_url,thumbnail_url}';
const TOKEN_KEY = 'instagram:facebook-user-token';
const FEED_KEY = 'instagram:latest-feed';
const OAUTH_STATE_PREFIX = 'instagram:oauth-state:';

const json = (body, status = 200, origin = '*') => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  }
});

const graphGet = async (path, params, version, token) => {
  const url = new URL(`${API_ROOT}/${version}/${path.replace(/^\//, '')}`);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  if (token) url.searchParams.set('access_token', token);
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  const payload = await response.json();
  if (!response.ok || payload.error) throw new Error(payload.error?.message || `Meta API request failed (${response.status})`);
  return payload;
};

const redirectUri = (env) => env.META_REDIRECT_URI;

async function refreshUserToken(env) {
  const saved = await env.FEED_CACHE.get(TOKEN_KEY, 'json');
  if (!saved?.accessToken) throw new Error('Instagram has not been connected yet. Open /auth/start to authorize the account.');
  const now = Date.now();
  if (saved.expiresAt - now > 14 * 24 * 60 * 60 * 1000) return saved.accessToken;
  const url = new URL(`${API_ROOT}/${env.INSTAGRAM_API_VERSION}/oauth/access_token`);
  url.search = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: env.META_APP_ID,
    client_secret: env.META_APP_SECRET,
    fb_exchange_token: saved.accessToken
  }).toString();
  const response = await fetch(url);
  const next = await response.json();
  if (!response.ok || !next.access_token) {
    if (saved.expiresAt > now) return saved.accessToken;
    throw new Error(next.error?.message || 'Instagram authorization expired. Connect the account again.');
  }
  const token = { accessToken: next.access_token, expiresAt: now + Number(next.expires_in || 0) * 1000 };
  await env.FEED_CACHE.put(TOKEN_KEY, JSON.stringify(token));
  return token.accessToken;
}

async function syncFeed(env) {
  const token = await refreshUserToken(env);
  const connection = await env.FEED_CACHE.get('instagram:account', 'json');
  if (!connection?.igUserId) throw new Error('No authorized Instagram professional account is stored. Reconnect via /auth/start.');
  const result = await graphGet(`${connection.igUserId}/media`, { fields: MEDIA_FIELDS, limit: '30' }, env.INSTAGRAM_API_VERSION, token);
  const posts = (Array.isArray(result.data) ? result.data : [])
    .filter((post) => post && post.id && post.permalink && ['IMAGE', 'VIDEO', 'CAROUSEL_ALBUM'].includes(post.media_type))
    .map((post) => ({
      id: post.id,
      caption: post.caption || '',
      media_type: post.media_type,
      media_url: post.media_url || '',
      thumbnail_url: post.thumbnail_url || '',
      permalink: post.permalink,
      timestamp: post.timestamp || '',
      children: Array.isArray(post.children?.data) ? post.children.data.map((child) => ({ media_type: child.media_type, media_url: child.media_url || '', thumbnail_url: child.thumbnail_url || '' })) : [],
      media_product_type: post.media_product_type || ''
    }))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const feed = { status: 'ok', username: connection.username, accountType: connection.accountType || 'Professional account', updatedAt: new Date().toISOString(), posts };
  await env.FEED_CACHE.put(FEED_KEY, JSON.stringify(feed));
  return feed;
}

async function beginAuthorization(request, env) {
  const state = crypto.randomUUID();
  await env.FEED_CACHE.put(`${OAUTH_STATE_PREFIX}${state}`, 'ok', { expirationTtl: 600 });
  const authorize = new URL(`https://www.facebook.com/${env.INSTAGRAM_API_VERSION}/dialog/oauth`);
  authorize.search = new URLSearchParams({
    client_id: env.META_APP_ID,
    redirect_uri: redirectUri(env),
    response_type: 'code',
    scope: 'instagram_basic,pages_show_list,pages_read_engagement',
    state
  }).toString();
  return Response.redirect(authorize.toString(), 302);
}

async function finishAuthorization(request, env) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (!code || !state || !(await env.FEED_CACHE.get(`${OAUTH_STATE_PREFIX}${state}`))) return new Response('Instagram authorization state expired. Start again at /auth/start.', { status: 400 });
  await env.FEED_CACHE.delete(`${OAUTH_STATE_PREFIX}${state}`);
  const shortToken = await graphGet('oauth/access_token', {
    client_id: env.META_APP_ID,
    client_secret: env.META_APP_SECRET,
    redirect_uri: redirectUri(env),
    code
  }, env.INSTAGRAM_API_VERSION, '');
  const longToken = await graphGet('oauth/access_token', {
    grant_type: 'fb_exchange_token',
    client_id: env.META_APP_ID,
    client_secret: env.META_APP_SECRET,
    fb_exchange_token: shortToken.access_token
  }, env.INSTAGRAM_API_VERSION, '');

  const pages = await graphGet('me/accounts', {
    fields: 'id,name,instagram_business_account{id,username}',
    limit: '100'
  }, env.INSTAGRAM_API_VERSION, longToken.access_token);
  const target = (pages.data || []).map((page) => page.instagram_business_account && ({ page, ig: page.instagram_business_account }))
    .find((entry) => entry?.ig?.username?.toLowerCase() === env.INSTAGRAM_TARGET_USERNAME.toLowerCase());
  if (!target) throw new Error(`The authorized Facebook user has no linked Instagram professional account named @${env.INSTAGRAM_TARGET_USERNAME}. Link the account to a Facebook Page and authorize again.`);

  let accountType = 'Professional account (Business or Creator)';
  try {
    const profile = await graphGet(target.ig.id, { fields: 'id,username,account_type' }, env.INSTAGRAM_API_VERSION, longToken.access_token);
    if (profile.account_type) accountType = profile.account_type;
  } catch (_) { /* The linked Instagram professional account itself confirms professional eligibility. */ }

  const now = Date.now();
  await env.FEED_CACHE.put(TOKEN_KEY, JSON.stringify({ accessToken: longToken.access_token, expiresAt: now + Number(longToken.expires_in || 0) * 1000 }));
  await env.FEED_CACHE.put('instagram:account', JSON.stringify({ igUserId: target.ig.id, username: target.ig.username, accountType }));
  const feed = await syncFeed(env);
  return new Response(`Instagram connected successfully as @${feed.username} (${feed.accountType}). ${feed.posts.length} recent posts synchronized. You can close this tab.`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = env.SITE_ORIGIN || '*';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } });
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, origin);
    if (url.pathname === '/auth/start') {
      try { return await beginAuthorization(request, env); }
      catch (error) { return new Response(`Could not start Instagram authorization: ${error.message}`, { status: 500 }); }
    }
    if (url.pathname === '/auth/callback') {
      try { return await finishAuthorization(request, env); }
      catch (error) { return new Response(`Instagram setup needs attention: ${error.message}`, { status: 400 }); }
    }
    if (url.pathname === '/feed') {
      const cached = await env.FEED_CACHE.get(FEED_KEY, 'json');
      if (cached?.posts) return json(cached, 200, origin);
      return json({ status: 'not_connected', posts: [] }, 200, origin);
    }
    if (url.pathname === '/health') {
      const account = await env.FEED_CACHE.get('instagram:account', 'json');
      const cached = await env.FEED_CACHE.get(FEED_KEY, 'json');
      return json({ connected: Boolean(account), username: account?.username || null, accountType: account?.accountType || null, lastSyncedAt: cached?.updatedAt || null }, 200, origin);
    }
    return new Response('Not found', { status: 404 });
  },

  async scheduled(_event, env, context) {
    context.waitUntil(syncFeed(env).catch(async (error) => {
      console.error('Instagram scheduled sync failed:', error.message);
      const cached = await env.FEED_CACHE.get(FEED_KEY, 'json');
      if (cached) {
        cached.lastSyncErrorAt = new Date().toISOString();
        cached.stale = true;
        await env.FEED_CACHE.put(FEED_KEY, JSON.stringify(cached));
      }
    }));
  }
};
