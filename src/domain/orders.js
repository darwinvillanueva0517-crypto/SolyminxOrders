import { money } from './money';

export const INCOMING_STATUSES = ['Incoming', 'Pending Orders'];
export const PREPARATION_STATUSES = [...INCOMING_STATUSES, 'Preparing'];
export const CLOSED_STATUSES = ['Completed', 'Canceled', 'Did Not Reply', 'Did Not Get'];

export const needsPreparation = order => PREPARATION_STATUSES.includes(order?.status);
export const occupiesSchedule = order => !CLOSED_STATUSES.includes(order?.status);
export const sessionIsActive = (session, now) => !session.endedAt &&
  now - new Date(session.lastActiveAt || session.startedAt).getTime() < 60000;

export const completeOrderUpdate = order => order.status === 'Completed' ? {} : ({
  status: 'Completed', balance: 0, payment: 'Fully Paid', amountReceived: money(order.total),
  previousBalance: order.balance ?? 0, previousPayment: order.payment || 'Downpayment',
  completedAt: new Date().toISOString()
});

export const restoreOrderUpdate = order => {
  const wasCompleted = order.status === 'Completed';
  const balance = money(wasCompleted ? order.previousBalance ?? order.balance : order.balance);
  const previousPayment = (wasCompleted ? order.previousPayment : order.payment) || order.payment || 'Downpayment';
  return { status: 'Incoming', balance,
    payment: balance > 0 && previousPayment === 'Fully Paid' ? 'Downpayment' : previousPayment,
    amountReceived: money(money(order.total) - balance), previousBalance: null, previousPayment: null };
};

export const getCatalogNames = (catalog = [], legacyNames = []) => {
  const counts = {};
  return [...legacyNames, ...catalog.flatMap(bouquet => {
    const base = (bouquet.name || '').trim();
    const key = base.replace(/\s*bouquet\s*$/i, '').toLowerCase().trim();
    counts[key] = (counts[key] || 0) + 1;
    const number = bouquet.number || counts[key];
    return [base, /\d/.test(base) ? base : `${base} (${number})`];
  })];
};

export const getOrderItems = order => {
  if (Array.isArray(order?.items) && order.items.length) return order.items;
  return [{ name: order?.bouquetName || order?.item || 'Custom Bouquet', quantity: order?.quantity || 1 }];
};

export const getItemQuantity = (item, catalogNames = []) => {
  const explicit = typeof item === 'object' && item ? item.quantity ?? item.qty : null;
  if (explicit != null && Number.isInteger(Number(explicit)) && Number(explicit) > 0) return Number(explicit);
  const name = (typeof item === 'string' ? item : item?.name || '').trim();
  const isCatalog = item?.catalogId || catalogNames.some(label => label.trim().toLowerCase() === name.toLowerCase());
  if (isCatalog) return 1;
  // Preserve legacy custom quantity suffixes, but catalog variants must not become quantities.
  const match = name.match(/\((\d+)\)\s*$/);
  return match && Number(match[1]) > 0 ? Number(match[1]) : 1;
};

export const countShoppingBouquets = (orders, catalogNames = []) => {
  const counts = {};
  orders.forEach(order => getOrderItems(order).forEach(item => {
    const name = (typeof item === 'string' ? item : item?.name || 'Custom Bouquet').trim() || 'Custom Bouquet';
    counts[name] = (counts[name] || 0) + getItemQuantity(item, catalogNames);
  }));
  return counts;
};

export const parseContactEntries = (contactStr) => {
  const raw = String(contactStr || '').trim();
  if (!raw) return [];

  const labeledMatches = [];
  const labeledPattern = /([+0-9][0-9\s-]{5,}[0-9])\s*\(([^)]+)\)/g;
  let match;
  while ((match = labeledPattern.exec(raw)) !== null) {
    const number = match[1].replace(/\s+/g, '');
    const rawLabel = match[2].trim();
    const lower = rawLabel.toLowerCase();
    let label = rawLabel;
    if (/receiver|recipient/.test(lower)) label = 'Receiver';
    else if (/customer|sender|buyer|order/.test(lower)) label = 'Customer';
    labeledMatches.push({ label, number });
  }
  if (labeledMatches.length > 0) return labeledMatches;

  const parts = raw.split(/\s*[/|,]\s*/).map(p => p.trim()).filter(Boolean);
  if (parts.length > 1) {
    return parts.map((number, idx) => ({
      label: idx === 0 ? 'Receiver' : idx === 1 ? 'Customer' : `Contact ${idx + 1}`,
      number
    }));
  }

  return [{ label: 'Contact', number: raw }];
};

const SKIPPED_CARD_STATUSES = ['Canceled', 'Did Not Reply', 'Did Not Get'];

export const extractCardMessages = (orders = []) => {
  const sorted = [...orders]
    .filter(o => o && !SKIPPED_CARD_STATUSES.includes(o.status))
    .sort((a, b) => {
      const dateCmp = String(a.deliveryDate || '9999-99-99').localeCompare(String(b.deliveryDate || '9999-99-99'));
      if (dateCmp !== 0) return dateCmp;
      return (a.preferredTime || '99:99').localeCompare(b.preferredTime || '99:99');
    });

  const entries = [];
  sorted.forEach(order => {
    const items = Array.isArray(order.items) ? order.items : [];
    const seenMessages = new Set();

    items.forEach((item, idx) => {
      const msg = typeof item === 'object' && item?.message ? String(item.message).trim() : '';
      if (!msg) return;
      seenMessages.add(msg);
      entries.push({
        key: `${order.id}-item-${idx}`,
        orderId: order.id,
        customer: order.customer || 'Unnamed Customer',
        deliveryDate: order.deliveryDate || '',
        preferredTime: order.preferredTime || '',
        bouquetName: (typeof item === 'string' ? item : item?.name) || 'Bouquet',
        message: msg,
        status: order.status || 'Incoming'
      });
    });

    const topMsg = order.message ? String(order.message).trim() : '';
    if (topMsg && !seenMessages.has(topMsg)) {
      const bouquetLabel = items
        .map(it => (typeof it === 'string' ? it : it?.name))
        .filter(Boolean)
        .join(', ') || order.bouquetName || 'Bouquet';
      entries.push({
        key: `${order.id}-main`,
        orderId: order.id,
        customer: order.customer || 'Unnamed Customer',
        deliveryDate: order.deliveryDate || '',
        preferredTime: order.preferredTime || '',
        bouquetName: bouquetLabel,
        message: topMsg,
        status: order.status || 'Incoming'
      });
    }
  });

  return entries;
};

export const buildReadyDispatchMessage = (order = {}, formattedTime = '') => {
  const buyerUsername = String(order.username || '').trim().replace(/^@+/, '');
  const buyerName = buyerUsername || String(order.customer || 'there').trim();
  const bouquetNames = getOrderItems(order)
    .map(it => (typeof it === 'string' ? it : it?.name))
    .filter(Boolean)
    .join(', ') || 'bouquet';
  const balance = money(order.balance);
  const method = order.deliveryMethod || 'Lalamove';

  const lines = [`Hi ${buyerName}! Ready na po ang ${bouquetNames} niyo.`];

  if (balance > 0) {
    const stageLabel = method === 'Home Pick-up' ? 'pick-up' : method === 'Meet-up' ? 'meet-up' : 'delivery';
    lines.push(`Remaining balance: ₱${balance.toFixed(2)} (before ${stageLabel}).`);
    lines.push('GCash: 09953811294 (Shaina C.)');
  } else {
    lines.push('Fully paid na po.');
  }

  if (method === 'Home Pick-up') {
    const timeNote = formattedTime && formattedTime !== '⏰ Time TBD' ? ` around ${formattedTime}` : '';
    lines.push(`Pwede na po i-pick up anytime${timeNote}.`);
  } else if (method === 'Meet-up') {
    const locNote = order.area ? ` sa ${order.area}` : '';
    lines.push(`Ready na po for meet-up${locNote}.`);
  } else if (order.deliveryPayer === 'Paid by Recipient') {
    lines.push('Ready na po for Lalamove booking (Lalamove fee to be paid by recipient).');
  } else {
    lines.push('Ready na po for Lalamove booking!');
  }

  return lines.join('\n');
};

export const getLalamoveCopyFields = (order = {}) => {
  const contactEntries = parseContactEntries(order.contact);
  const receiverEntry = contactEntries.find(e => e.label === 'Receiver') || contactEntries[0];
  const receiverPhone = receiverEntry?.number || '';

  const fields = [];
  if (order.landmark) fields.push({ id: 'maps', label: '📍 Maps Link', value: String(order.landmark).trim() });
  if (order.area) fields.push({ id: 'address', label: '🏠 Address', value: String(order.area).trim() });
  if (order.customer) fields.push({ id: 'name', label: '👤 Receiver', value: String(order.customer).trim() });
  if (receiverPhone) fields.push({ id: 'phone', label: '📞 Phone', value: receiverPhone });
  return fields;
};
