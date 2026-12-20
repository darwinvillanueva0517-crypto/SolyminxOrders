export const LOYALTY_TARGET = 5;
export const EXCLUDED_LOYALTY_STATUSES = ['Canceled', 'Did Not Reply', 'Did Not Get'];

export const normalizeCustomerKey = (order = {}) => {
  const name = String(order.customer || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  return name;
};

export const getCustomerLoyaltyStatus = (order = {}, allOrders = [], claimsMap = {}) => {
  const customerKey = normalizeCustomerKey(order);
  const sourceOrders = Array.isArray(allOrders) && allOrders.length > 0 ? allOrders : [order];

  const qualifyingOrders = customerKey
    ? sourceOrders.filter(o =>
        o &&
        normalizeCustomerKey(o) === customerKey &&
        !EXCLUDED_LOYALTY_STATUSES.includes(o.status)
      )
    : [];

  const totalOrders = qualifyingOrders.length;
  const claimedRewards = customerKey ? Math.max(0, Number(claimsMap?.[customerKey] || 0)) : 0;
  const netStamps = Math.max(0, totalOrders - claimedRewards * LOYALTY_TARGET);
  const displayStamps = Math.min(LOYALTY_TARGET, netStamps);
  const isEligible = netStamps >= LOYALTY_TARGET;
  const remaining = Math.max(0, LOYALTY_TARGET - displayStamps);

  return {
    customerKey,
    customerName: (order.customer || 'Valued Customer').trim(),
    username: order.username ? String(order.username).replace(/^@+/, '').trim() : '',
    totalOrders,
    claimedRewards,
    netStamps,
    displayStamps,
    isEligible,
    remaining,
    target: LOYALTY_TARGET,
  };
};

export const buildLoyaltyMessage = (status) => {
  const name = status?.customerName || 'there';
  if (!status) return '';
  if (status.isEligible) {
    return [
      `Thank you for your payment, ${name}! 🌸`,
      `🎉 Your Solyminx Digital Loyalty Card is COMPLETE (${status.displayStamps}/${status.target} Blooms)!`,
      `🎁 You've unlocked a FREE Mini Bouquet on your next order! (Not valid on Feb 13–15 peak days.)`
    ].join('\n');
  }
  const moreLabel = status.remaining === 1 ? '1 more order' : `${status.remaining} more orders`;
  return [
    `Thank you for your payment, ${name}! 🌸`,
    `You now have ${status.displayStamps}/${status.target} Blooms on your Solyminx Digital Loyalty Card!`,
    `Only ${moreLabel} left to unlock a FREE Mini Bouquet! 💐`
  ].join('\n');
};
