// Server-only. Credentials must be a Cloudflare secret, never a REACT_APP_* variable.
const tokenCache = new Map();
const encode = value => btoa(typeof value === 'string' ? value : JSON.stringify(value))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export function authorizeManualRequest(request, env, method = 'POST') {
  if (!env.WORKER_ADMIN_TOKEN || request.headers.get('Authorization') !== `Bearer ${env.WORKER_ADMIN_TOKEN}`) {
    return privateResponse('Unauthorized', 401);
  }
  if (request.method !== method) return privateResponse('Method not allowed', 405, { Allow: method });
  return null;
}

export function privateResponse(body, status = 200, extra = {}) {
  return new Response(body, { status, headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extra
  } });
}

export async function firestoreClient(env) {
  if (!env.FIREBASE_SERVICE_ACCOUNT) throw new Error('FIREBASE_SERVICE_ACCOUNT secret is required.');
  const credentials = typeof env.FIREBASE_SERVICE_ACCOUNT === 'string'
    ? JSON.parse(env.FIREBASE_SERVICE_ACCOUNT) : env.FIREBASE_SERVICE_ACCOUNT;
  const project = env.FIREBASE_PROJECT_ID || credentials.project_id;
  if (!project || !credentials.client_email || !credentials.private_key) throw new Error('Invalid service account configuration.');
  // Do not retain private keys in the cache key.
  const cacheKey = credentials.client_email;
  let cached = tokenCache.get(cacheKey);
  if (!cached || cached.expires <= Date.now() + 60000) {
    const issued = Math.floor(Date.now() / 1000);
    const header = encode({ alg: 'RS256', typ: 'JWT' });
    const claims = encode({ iss: credentials.client_email, scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token', iat: issued, exp: issued + 3600 });
    const pem = credentials.private_key.replace(/-----[^-]+-----|\s/g, '');
    const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(atob(pem), char => char.charCodeAt(0)),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const unsigned = `${header}.${claims}`;
    const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
    const assertion = `${unsigned}.${encode(String.fromCharCode(...new Uint8Array(signature)))}`;
    const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }) });
    const token = await response.json();
    if (!response.ok || !token.access_token) throw new Error('Could not authenticate the worker service account.');
    cached = { token: token.access_token, expires: Date.now() + (Number(token.expires_in) || 3600) * 1000 };
    tokenCache.set(cacheKey, cached);
  }
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents`;
  const request = async (suffix, options = {}) => {
    const response = await fetch(base + suffix, { ...options, headers: {
      'Content-Type': 'application/json', ...options.headers, Authorization: `Bearer ${cached.token}`
    } });
    const raw = await response.text();
    const body = raw ? JSON.parse(raw) : {};
    if (!response.ok) {
      const error = new Error(`Firestore request failed (${response.status}).`);
      error.status = response.status;
      throw error;
    }
    return body;
  };
  return { request, base };
}
