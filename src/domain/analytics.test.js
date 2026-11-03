import { getMonthlyOrderVolume, getTopReturningCustomers } from './analytics';

test('returns January through December for the selected year', () => {
  const result = getMonthlyOrderVolume([
    { deliveryDate: '2026-01-31' },
    { deliveryDate: '2026-01-05' },
    { deliveryDate: '2026-12-01' },
    { deliveryDate: '2025-06-01' },
    { deliveryDate: 'TBD' }
  ], 2026);

  expect(result).toHaveLength(12);
  expect(result.map(month => month.label)).toEqual(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']);
  expect(result[0].count).toBe(2);
  expect(result[11].count).toBe(1);
  expect(result.slice(1, 11).every(month => month.count === 0)).toBe(true);
});

test('includes the latest TikTok username for a returning customer', () => {
  const result = getTopReturningCustomers([
    { customer: 'Ana Cruz', total: 500, platform: 'TikTok', username: '@old_name', createdAt: '2026-01-01' },
    { customer: 'ana cruz', total: 700, platform: 'TikTok', username: 'new_name', createdAt: '2026-02-01' }
  ]);

  expect(result).toEqual([{
    name: 'Ana Cruz',
    count: 2,
    revenue: 1200,
    tiktokUsername: 'new_name'
  }]);
});

test('does not show usernames saved for another platform', () => {
  const [customer] = getTopReturningCustomers([
    { customer: 'Ben', total: 400, platform: 'Messenger', username: 'ben_messages' }
  ]);

  expect(customer.tiktokUsername).toBe('');
});
