// Emulator-only access tests. No production credentials, service account, or data.
import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDocFromServer,
  getDocs, collection, query, where, terminate, setLogLevel } from 'firebase/firestore';

const emulator = process.env.FIRESTORE_EMULATOR_HOST;
if (!/^(127\.0\.0\.1|localhost):\d+$/.test(emulator || '')) {
  throw new Error('This test requires a LOCAL Firestore emulator. Run npm run test:rules.');
}
const [host, port] = emulator.split(':');
const apps = [];
const clients = [];
const connect = (name, token) => {
  const app = initializeApp({ projectId: 'demo-solyminx-security', apiKey: 'emulator-only' }, name);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, host, Number(port), token ? { mockUserToken: token } : {});
  apps.push(app);
  clients.push(db);
  return db;
};
const owner = connect('owner', { sub: 'shop-1', email: 'solyminx2026@gmail.com', email_verified: true });
const teammate = connect('teammate', { sub: 'shop-2', email: 'loyminx2026@gmail.com', email_verified: true });
const outsider = connect('outsider', { sub: 'outsider', email: 'outsider@example.invalid', email_verified: true });
const unverified = connect('unverified', { sub: 'shop-1', email: 'solyminx2026@gmail.com', email_verified: false });
const anonymous = connect('anonymous');
const denied = operation => assert.rejects(operation, error => error.code === 'permission-denied');

before(async () => {
  setLogLevel('silent');
  // If the emulator is unavailable, fail rather than claiming successful security checks.
  await fetch(`http://${emulator}/`);
  await setDoc(doc(owner, 'orders', 'order-1'), { uid: 'shop-1', total: 1100, balance: 550 });
  await setDoc(doc(teammate, 'orders', 'order-2'), { uid: 'shop-2', total: 100 });
  await setDoc(doc(owner, 'bouquets', 'public'), { name: 'Public bouquet', price: 1000 });
  await setDoc(doc(owner, 'bouquets', '_catalog_status'), { isMaintenance: false });
  await setDoc(doc(owner, 'settings', 'shop-1'), { current: 1500 });
  await setDoc(doc(owner, 'sessions', 'session-1'), { userId: 'shop-1' });
});
after(async () => {
  await Promise.all(clients.map(db => terminate(db)));
  await Promise.all(apps.map(app => deleteApp(app)));
});

test('brochure can read catalog and catalog status without signing in', async () => {
  assert.equal((await getDocs(collection(anonymous, 'bouquets'))).size, 2);
  assert.equal((await getDocFromServer(doc(anonymous, 'bouquets', '_catalog_status'))).exists(), true);
});
test('public and unapproved accounts cannot read private orders', async () => {
  for (const db of [anonymous, outsider, unverified]) {
    await denied(getDocFromServer(doc(db, 'orders', 'order-1')));
    await denied(getDocs(collection(db, 'orders')));
  }
});
test('public catalog is read-only for visitors', async () => {
  await denied(setDoc(doc(anonymous, 'bouquets', 'public'), { name: 'tampered' }));
  await denied(setDoc(doc(outsider, 'bouquets', 'public'), { name: 'tampered' }));
});
test('both approved accounts can use their own orders but cannot spoof another owner', async () => {
  assert.equal((await getDocFromServer(doc(owner, 'orders', 'order-1'))).exists(), true);
  assert.equal((await getDocFromServer(doc(teammate, 'orders', 'order-2'))).exists(), true);
  await denied(getDocFromServer(doc(owner, 'orders', 'order-2')));
  await denied(setDoc(doc(owner, 'orders', 'spoof'), { uid: 'shop-2' }));
  await denied(setDoc(doc(owner, 'orders', 'order-1'), { uid: 'shop-2' }));
});
test('owner-filtered order queries work, unrestricted order listing does not', async () => {
  assert.equal((await getDocs(query(collection(owner, 'orders'), where('uid', '==', 'shop-1')))).size, 1);
  await denied(getDocs(collection(owner, 'orders')));
});
test('expenses require an owner, a positive number, and a description', async () => {
  await setDoc(doc(owner, 'expenses', 'valid'), { uid: 'shop-1', amount: 500, description: 'Flowers' });
  await denied(setDoc(doc(owner, 'expenses', 'invalid'), { uid: 'shop-1', amount: 'bad', description: 'Flowers' }));
  await denied(setDoc(doc(owner, 'expenses', 'invalid'), { uid: 'shop-1', amount: -1, description: 'Flowers' }));
  await denied(setDoc(doc(anonymous, 'expenses', 'spoof'), { uid: 'shop-1', amount: 500, description: 'Flowers' }));
});
test('settings, sessions and server-only reminder claims are not public', async () => {
  await denied(getDocFromServer(doc(anonymous, 'settings', 'shop-1')));
  await denied(getDocFromServer(doc(anonymous, 'sessions', 'session-1')));
  await denied(setDoc(doc(owner, 'notification_alerts', 'spoof'), { state: 'sent' }));
  await denied(getDocs(collection(owner, 'notification_alerts')));
});
test('unknown collections default to deny', async () => {
  await denied(setDoc(doc(owner, 'unknown', 'test'), { value: 'private' }));
});
