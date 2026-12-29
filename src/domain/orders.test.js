import { countShoppingBouquets, getItemQuantity, getCatalogNames, needsPreparation, occupiesSchedule, sessionIsActive, completeOrderUpdate, restoreOrderUpdate, parseContactEntries, extractCardMessages, buildReadyDispatchMessage, getLalamoveCopyFields } from './orders';

test('shopping list reads every item and explicit quantities', () => {
  expect(countShoppingBouquets([{ items: [{ name: 'A', qty: 2 }, { name: 'B' }] }, { items: ['A'] }]))
    .toEqual({ A: 3, B: 1 });
});

test('catalog variant numbers do not become bouquet quantities', () => {
  expect(getItemQuantity('Nami Bouquet (4)', ['Nami Bouquet (4)'])).toBe(1);
  expect(getItemQuantity({ name: 'New Bouquet (8)', catalogId: 'new-id' })).toBe(1);
  expect(getItemQuantity({ name: 'Custom Bouquet (3)' })).toBe(3);
});

test('computed live catalog names protect new variants without hardcoded prices', () => {
  const names = getCatalogNames([{ name: 'New Bouquet' }, { name: 'New Bouquet' }]);
  expect(getItemQuantity('New Bouquet (2)', names)).toBe(1);
});

test('legacy order fields are supported', () => {
  expect(countShoppingBouquets([{ bouquetName: 'Legacy', quantity: 3 }, { item: 'Other' }])).toEqual({ Legacy: 3, Other: 1 });
});

test.each(['Incoming', 'Pending Orders', 'Preparing'])('%s needs preparation', status => {
  expect(needsPreparation({ status })).toBe(true);
});

test.each(['Completed', 'Canceled', 'Did Not Reply', 'Did Not Get'])('%s does not occupy a slot', status => {
  expect(needsPreparation({ status })).toBe(false);
  expect(occupiesSchedule({ status })).toBe(false);
});

test('session status expires on clock updates, even without a new database snapshot', () => {
  const session = { lastActiveAt: '2026-10-12T01:00:00Z' };
  expect(sessionIsActive(session, Date.parse('2026-10-12T01:00:30Z'))).toBe(true);
  expect(sessionIsActive(session, Date.parse('2026-10-12T01:01:00Z'))).toBe(false);
  expect(sessionIsActive({ ...session, endedAt: session.lastActiveAt }, Date.parse(session.lastActiveAt))).toBe(false);
});

test('completion and reversal restore the exact previous payment and balance', () => {
  const order = { total: 1100, balance: 350, payment: 'Downpayment' };
  const completed = { ...order, ...completeOrderUpdate(order) };
  expect(completed).toMatchObject({ status: 'Completed', balance: 0, amountReceived: 1100, previousBalance: 350 });
  expect(restoreOrderUpdate(completed)).toMatchObject({ status: 'Incoming', balance: 350, payment: 'Downpayment', amountReceived: 750 });
  expect(completeOrderUpdate(completed)).toEqual({});
});

test('restoring a canceled order without completion history preserves its actual balance', () => {
  expect(restoreOrderUpdate({ status: 'Canceled', total: 1100, balance: 900, payment: 'Downpayment', previousBalance: null }))
    .toMatchObject({ balance: 900, amountReceived: 200, payment: 'Downpayment' });
});

test('restoring a canceled order does not undo its last partial payment', () => {
  expect(restoreOrderUpdate({ status: 'Canceled', total: 1100, balance: 350, payment: 'Downpayment', previousBalance: 550 }))
    .toMatchObject({ balance: 350, amountReceived: 750 });
});

test('parseContactEntries separates labeled and slash-delimited receiver and customer numbers', () => {
  expect(parseContactEntries('09171234567 (Receiver) / 09987654321 (Customer)')).toEqual([
    { label: 'Receiver', number: '09171234567' },
    { label: 'Customer', number: '09987654321' }
  ]);
  expect(parseContactEntries('09171234567 / 09987654321')).toEqual([
    { label: 'Receiver', number: '09171234567' },
    { label: 'Customer', number: '09987654321' }
  ]);
  expect(parseContactEntries('09171234567')).toEqual([
    { label: 'Contact', number: '09171234567' }
  ]);
});

test('extractCardMessages collects non-empty card messages sorted by time and skips canceled orders', () => {
  const entries = extractCardMessages([
    { id: 'c1', status: 'Canceled', customer: 'Skip', preferredTime: '09:00', message: 'Ignore me' },
    { id: 'o2', status: 'Incoming', customer: 'Late', preferredTime: '17:00', message: 'Happy Vday!', items: [{ name: 'Nami' }] },
    { id: 'o1', status: 'Preparing', customer: 'Early', preferredTime: '10:00', items: [{ name: 'Mochi', message: 'Love you!' }] }
  ]);
  expect(entries).toHaveLength(2);
  expect(entries[0]).toMatchObject({ customer: 'Early', bouquetName: 'Mochi', message: 'Love you!' });
  expect(entries[1]).toMatchObject({ customer: 'Late', bouquetName: 'Nami', message: 'Happy Vday!' });
});

test('buildReadyDispatchMessage formats unpaid Lalamove and paid pickup messages cleanly without emojis', () => {
  const unpaidMsg = buildReadyDispatchMessage({
    customer: 'Roger Campit III',
    username: '@Tinnnnn',
    items: [{ name: 'Nami Bouquet (4)' }],
    balance: 450,
    deliveryMethod: 'Lalamove',
    deliveryPayer: 'Paid by Recipient'
  });
  expect(unpaidMsg).toContain('Hi Tinnnnn! Ready na po ang Nami Bouquet (4) niyo.');
  expect(unpaidMsg).toContain('Remaining balance: ₱450.00 (before delivery).');
  expect(unpaidMsg).toContain('GCash: 09953811294 (Shaina C.)');
  expect(unpaidMsg).toContain('Lalamove fee to be paid by recipient');
  expect(unpaidMsg).not.toMatch(/[🌸✅💐🛵]/);

  const paidPickupMsg = buildReadyDispatchMessage({
    customer: 'Ben',
    items: [{ name: 'Mochi Bouquet' }],
    balance: 0,
    deliveryMethod: 'Home Pick-up'
  }, '3:00 PM');
  expect(paidPickupMsg).toContain('Hi Ben! Ready na po ang Mochi Bouquet niyo.');
  expect(paidPickupMsg).toContain('Fully paid na po.');
  expect(paidPickupMsg).toContain('around 3:00 PM');
  expect(paidPickupMsg).not.toMatch(/[🌸✅💐🛵]/);
});

test('getLalamoveCopyFields returns separate Lalamove fields with clean receiver phone', () => {
  const fields = getLalamoveCopyFields({
    customer: 'Guiselda Vicente',
    contact: '09551943947 (Receiver) / 09511326388 (Customer)',
    area: 'Santa Maria, Bulacan',
    landmark: 'https://maps.app.goo.gl/wKBarPZo8TxsWqRg8'
  });
  expect(fields).toEqual([
    { id: 'maps', label: '📍 Maps Link', value: 'https://maps.app.goo.gl/wKBarPZo8TxsWqRg8' },
    { id: 'address', label: '🏠 Address', value: 'Santa Maria, Bulacan' },
    { id: 'name', label: '👤 Receiver', value: 'Guiselda Vicente' },
    { id: 'phone', label: '📞 Phone', value: '09551943947' }
  ]);
});
