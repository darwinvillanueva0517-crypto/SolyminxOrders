import { getTopReturningCustomers } from './analytics';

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
