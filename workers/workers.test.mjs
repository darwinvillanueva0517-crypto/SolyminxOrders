import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeManualRequest, firestoreClient } from './firestore.mjs';
import { philippinesDate, reminderMinutes, shouldRemind, claimReminder } from './reminders.mjs';
import notificationWorker from '../cloudflare-solyminx-notification.js';
import dumpWorker from '../cloudflare-db-test-worker.js';
import { onRequest as firebaseAuthProxy } from '../functions/__/[[path]].js';

const fields = (date = '2026-10-12', time = '10:00', status = 'Incoming') => ({
  deliveryDate: { stringValue: date }, preferredTime: { stringValue: time }, status: { stringValue: status }
});

test('manual endpoints fail closed without a configured token', async () => {
  const request = new Request('https://worker.invalid/');
  assert.equal(authorizeManualRequest(request, {}).status, 401);
  assert.equal((await dumpWorker.fetch(request, {})).status, 401);
  assert.equal((await notificationWorker.fetch(request, {})).status, 401);
});

test('wrong token, query-string tokens, and browser visits cannot send messages', () => {
  const env = { WORKER_ADMIN_TOKEN: 'test-only-secret' };
  assert.equal(authorizeManualRequest(new Request('https://worker.invalid/?token=test-only-secret'), env).status, 401);
  assert.equal(authorizeManualRequest(new Request('https://worker.invalid/', { headers: { Authorization: 'Bearer wrong' } }), env).status, 401);
  assert.equal(authorizeManualRequest(new Request('https://worker.invalid/', { headers: { Authorization: 'Bearer test-only-secret' } }), env).status, 405);
  assert.equal(authorizeManualRequest(new Request('https://worker.invalid/', { method: 'POST', headers: { Authorization: 'Bearer test-only-secret' } }), env), null);
});

test('private responses cannot be cached', () => {
  assert.equal(authorizeManualRequest(new Request('https://worker.invalid/'), {}).headers.get('Cache-Control'), 'no-store');
});

test('current and legacy statuses receive reminders, completed/canceled/ready orders do not', () => {
  const now = new Date('2026-10-12T01:00:00Z'); // 09:00 PH
  for (const status of ['Incoming', 'Pending Orders', 'Preparing']) assert.equal(shouldRemind(fields(undefined, undefined, status), now), true);
  for (const status of ['Completed', 'Canceled', 'Did Not Reply', 'Did Not Get', 'Bouquet Done']) assert.equal(shouldRemind(fields(undefined, undefined, status), now), false);
});

test('Philippine date and target time work across UTC and local midnight', () => {
  const now = new Date('2026-10-12T15:15:00Z'); // 23:15 PH
  assert.equal(philippinesDate(now), '2026-10-12');
  assert.equal(reminderMinutes(fields('2026-10-13', '00:15'), now), 60);
  assert.equal(shouldRemind(fields('2026-10-13', '00:15'), now), true);
  assert.equal(reminderMinutes(fields('2026-10-12', '00:15'), now), -1380);
});

test('invalid dates, TBD times, and malformed times are skipped', () => {
  const now = new Date('2026-10-12T01:00:00Z');
  for (const time of ['TBD', '', '25:00', '09:60', 'abc']) assert.equal(reminderMinutes(fields('2026-10-12', time), now), null);
  assert.equal(reminderMinutes(fields('2026-02-30', '10:00'), now), null);
});

test('reminder window is bounded and leaves two cron opportunities', () => {
  const now = new Date('2026-10-12T01:00:00Z');
  assert.equal(shouldRemind(fields('2026-10-12', '09:44'), now), false);
  assert.equal(shouldRemind(fields('2026-10-12', '09:45'), now), true);
  assert.equal(shouldRemind(fields('2026-10-12', '10:14'), now), true);
  assert.equal(shouldRemind(fields('2026-10-12', '10:15'), now), false);
});

test('atomic claims prevent concurrent and repeated sends; rescheduling creates a new identity', async () => {
  const claimed = new Set();
  const client = { request: async suffix => {
    if (claimed.has(suffix)) throw Object.assign(new Error('exists'), { status: 409 });
    claimed.add(suffix);
    return {};
  } };
  const doc = { name: 'projects/demo/databases/(default)/documents/orders/1', fields: fields() };
  const result = await Promise.all([claimReminder(client, doc, new Date()), claimReminder(client, doc, new Date())]);
  assert.equal(result.filter(Boolean).length, 1);
  const rescheduled = await claimReminder(client, { ...doc, fields: fields('2026-10-12', '11:00') }, new Date());
  assert.ok(rescheduled);
  assert.notEqual(rescheduled, result.find(Boolean));
});

test('dedup failure fails closed rather than sending untracked alerts', async () => {
  await assert.rejects(claimReminder({ request: async () => { throw Object.assign(new Error('denied'), { status: 403 }); } }, { name: 'order-1', fields: fields() }, new Date()), /denied/);
});

test('worker requires server credentials, never falls back to a public API key', async () => {
  await assert.rejects(firestoreClient({ FIREBASE_API_KEY: 'public-key' }), /SERVICE_ACCOUNT/);
});

test('service-account JWT is signed correctly, Firestore uses Bearer auth, empty DELETE works', async () => {
  const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pkcs8 = await crypto.subtle.exportKey('pkcs8', keys.privateKey);
  const credentials = { project_id: 'demo-solyminx', client_email: 'test-unique@example.invalid',
    private_key: `-----BEGIN PRIVATE KEY-----\n${Buffer.from(pkcs8).toString('base64')}\n-----END PRIVATE KEY-----` };
  const originalFetch = globalThis.fetch;
  let jwt;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url, options });
    if (url === 'https://oauth2.googleapis.com/token') {
      jwt = options.body.get('assertion');
      return new Response(JSON.stringify({ access_token: 'test-token', expires_in: 3600 }));
    }
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    assert.ok(url.startsWith('https://firestore.googleapis.com/v1/projects/demo-solyminx/'));
    return new Response('', { status: 200 });
  };
  try {
    const client = await firestoreClient({ FIREBASE_SERVICE_ACCOUNT: JSON.stringify(credentials) });
    assert.deepEqual(await client.request('/notification_alerts/test', { method: 'DELETE' }), {});
    const [header, claims, signature] = jwt.split('.');
    assert.equal(JSON.parse(Buffer.from(header, 'base64url')).alg, 'RS256');
    assert.equal(JSON.parse(Buffer.from(claims, 'base64url')).scope, 'https://www.googleapis.com/auth/datastore');
    assert.equal(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', keys.publicKey, Buffer.from(signature, 'base64url'), new TextEncoder().encode(`${header}.${claims}`)), true);
    await firestoreClient({ FIREBASE_SERVICE_ACCOUNT: credentials });
    assert.equal(requests.filter(entry => entry.url === 'https://oauth2.googleapis.com/token').length, 1);
  } finally { globalThis.fetch = originalFetch; }
});

test('Messenger uses header auth and distinguishes explicit failure from uncertain delivery', async () => {
  const originalFetch = globalThis.fetch;
  const env = { FB_ACCESS_TOKEN: 'test-only-token', USER_PSID: 'test-only-psid', FB_GRAPH_VERSION: 'v25.0' };
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://graph.facebook.com/v25.0/me/messages');
      assert.equal(options.headers.Authorization, 'Bearer test-only-token');
      return new Response(JSON.stringify({ message_id: 'test-message' }));
    };
    assert.equal(await notificationWorker.sendMessengerAlert(env, 'test'), true);
    globalThis.fetch = async () => new Response(JSON.stringify({ error: {} }), { status: 400 });
    assert.equal(await notificationWorker.sendMessengerAlert(env, 'test'), false);
    globalThis.fetch = async () => { throw new Error('network timeout'); };
    assert.equal(await notificationWorker.sendMessengerAlert(env, 'test'), null);
  } finally { globalThis.fetch = originalFetch; }
});

test('full worker runs query current dates, send once, deduplicate reruns, and paginate the protected dump', async () => {
  const keys = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pkcs8 = await crypto.subtle.exportKey('pkcs8', keys.privateKey);
  const env = { WORKER_ADMIN_TOKEN: 'test-only-secret', FB_ACCESS_TOKEN: 'test-token', USER_PSID: 'test-psid', FB_GRAPH_VERSION: 'v25.0',
    FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ project_id: 'demo-worker-integration', client_email: 'integration@example.invalid',
      private_key: `-----BEGIN PRIVATE KEY-----\n${Buffer.from(pkcs8).toString('base64')}\n-----END PRIVATE KEY-----` }) };
  const target = new Date(Date.now() + 60 * 60000);
  const time = new Date(target.getTime() + 8 * 3600000).toISOString().slice(11, 16);
  const document = { name: 'projects/demo-worker-integration/databases/(default)/documents/orders/order-1',
    fields: { ...fields(philippinesDate(target), time), customer: { stringValue: 'Test customer' } } };
  const originalFetch = globalThis.fetch;
  const claims = new Set();
  let messages = 0, queries = 0, pages = 0;
  const json = (value, status = 200) => new Response(JSON.stringify(value), { status });
  globalThis.fetch = async (url, options) => {
    if (url === 'https://oauth2.googleapis.com/token') return json({ access_token: 'fake-access', expires_in: 3600 });
    if (url.startsWith('https://graph.facebook.com/')) { messages++; return json({ message_id: 'fake-message' }); }
    assert.ok(url.startsWith('https://firestore.googleapis.com/v1/projects/demo-worker-integration/'));
    assert.equal(options.headers.Authorization, 'Bearer fake-access');
    if (url.endsWith(':runQuery')) {
      queries++;
      const body = JSON.parse(options.body);
      const filter = body.structuredQuery.where.compositeFilter.filters[0].fieldFilter;
      assert.equal(filter.field.fieldPath, 'deliveryDate');
      assert.equal(filter.op, 'IN');
      assert.equal(filter.value.arrayValue.values.length, 2);
      return json([{ document }]);
    }
    if (options.method === 'POST' && url.includes('/notification_alerts?')) {
      const id = new URL(url).searchParams.get('documentId');
      if (claims.has(id)) return json({ error: { code: 409 } }, 409);
      claims.add(id);
      return json({});
    }
    if (options.method === 'PATCH' && url.includes('/notification_alerts/')) return json({});
    if (url.includes('/orders?pageSize=')) {
      pages++;
      return pages === 1 ? json({ documents: [document], nextPageToken: 'page 2' }) : json({ documents: [{ ...document, name: document.name + '-2' }] });
    }
    throw new Error('Unexpected test-only URL: ' + url);
  };
  try {
    const headers = { Authorization: 'Bearer test-only-secret' };
    const response = await notificationWorker.fetch(new Request('https://worker.invalid/', { method: 'POST', headers }), env);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /1 alert\(s\) sent/);
    const repeat = await notificationWorker.fetch(new Request('https://worker.invalid/', { method: 'POST', headers }), env);
    assert.match(await repeat.text(), /already claimed/);
    assert.equal(messages, 1);
    assert.equal(queries, 2);
    const dump = await dumpWorker.fetch(new Request('https://worker.invalid/', { headers }), env);
    assert.equal(dump.status, 200);
    assert.equal(dump.headers.get('Cache-Control'), 'no-store');
    assert.match(await dump.text(), /Found 2 order/);
    assert.equal(pages, 2);
  } finally { globalThis.fetch = originalFetch; }
});

test('Cloudflare Pages Firebase Auth proxy forwards /__/auth/* and /__/firebase/* cleanly and blocks unknown /__/ paths', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = null;
  let capturedOptions = null;
  globalThis.fetch = async (url, options) => {
    capturedUrl = url;
    capturedOptions = options;
    return new Response('<html>auth handler</html>', {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Frame-Options': 'SAMEORIGIN',
      },
    });
  };

  try {
    const blocked = await firebaseAuthProxy({
      request: new Request('https://solyminxorders.pages.dev/__/other/secret'),
    });
    assert.equal(blocked.status, 404);

    const proxied = await firebaseAuthProxy({
      request: new Request('https://solyminxorders.pages.dev/__/auth/handler?apiKey=test&providerId=google.com', {
        headers: {
          Host: 'solyminxorders.pages.dev',
          'x-fh-requested-host': 'solyminxorders.pages.dev',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
        },
      }),
    });

    assert.equal(proxied.status, 200);
    assert.equal(capturedUrl, 'https://solyminxorders.firebaseapp.com/__/auth/handler?apiKey=test&providerId=google.com');
    assert.equal(capturedOptions.headers.get('host'), null);
    assert.equal(capturedOptions.headers.get('x-fh-requested-host'), null);
    assert.match(capturedOptions.headers.get('user-agent'), /iPhone/);
    assert.equal(proxied.headers.get('x-frame-options'), null);
    assert.match(await proxied.text(), /auth handler/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
