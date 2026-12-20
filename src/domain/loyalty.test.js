import { getCustomerLoyaltyStatus, buildLoyaltyMessage } from './loyalty';

test('getCustomerLoyaltyStatus counts qualifying orders per customer and excludes canceled orders', () => {
  const allOrders = [
    { id: '1', customer: 'Ana Santos', status: 'Completed' },
    { id: '2', customer: 'ana  santos', status: 'Incoming' },
    { id: '3', customer: 'Ana Santos', status: 'Canceled' },
    { id: '4', customer: 'Other', status: 'Completed' }
  ];
  const status = getCustomerLoyaltyStatus(allOrders[0], allOrders);
  expect(status.displayStamps).toBe(2);
  expect(status.remaining).toBe(3);
  expect(status.isEligible).toBe(false);

  const msg = buildLoyaltyMessage(status);
  expect(msg).toContain('2/5 Blooms');
  expect(msg).toContain('3 more orders');
});

test('getCustomerLoyaltyStatus unlocks FREE Mini Bouquet at 5 qualifying orders', () => {
  const allOrders = Array.from({ length: 5 }, (_, i) => ({
    id: String(i),
    customer: 'Maria',
    status: i === 4 ? 'Incoming' : 'Completed'
  }));
  const status = getCustomerLoyaltyStatus(allOrders[4], allOrders);
  expect(status.displayStamps).toBe(5);
  expect(status.isEligible).toBe(true);
  expect(buildLoyaltyMessage(status)).toContain('FREE Mini Bouquet');
});
