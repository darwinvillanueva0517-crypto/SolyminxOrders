const cleanTikTokUsername = (value) => String(value || '').trim().replace(/^@+/, '');

const getOrderTimestamp = (order) => {
  const value = order.updatedAt || order.createdAt || order.deliveryDate || '';
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

export const getTopReturningCustomers = (completedOrders = [], limit = 5) => {
  const customers = new Map();

  completedOrders.forEach(order => {
    const displayName = String(order.customer || 'Unknown').trim() || 'Unknown';
    const key = displayName.toLowerCase();
    const current = customers.get(key) || {
      name: displayName,
      count: 0,
      revenue: 0,
      tiktokUsername: '',
      tiktokUsernameUpdatedAt: -1
    };

    current.count += 1;
    current.revenue += parseFloat(order.total) || 0;

    const tiktokUsername = order.platform?.toLowerCase() === 'tiktok'
      ? cleanTikTokUsername(order.username)
      : '';
    const timestamp = getOrderTimestamp(order);
    if (tiktokUsername && timestamp >= current.tiktokUsernameUpdatedAt) {
      current.tiktokUsername = tiktokUsername;
      current.tiktokUsernameUpdatedAt = timestamp;
    }

    customers.set(key, current);
  });

  return [...customers.values()]
    .map(({ tiktokUsernameUpdatedAt, ...customer }) => customer)
    .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
    .slice(0, limit);
};
