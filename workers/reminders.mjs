export const REMINDER_STATUSES = ['Incoming', 'Pending Orders', 'Preparing'];
export const philippinesDate = date => new Date(date.getTime() + 8 * 3600000).toISOString().slice(0, 10);

export const reminderMinutes = (fields, now) => {
  const date = fields.deliveryDate?.stringValue;
  const time = fields.preferredTime?.stringValue;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || '')) return null;
  const target = new Date(`${date}T${time}:00+08:00`);
  if (!Number.isFinite(target.getTime()) || philippinesDate(target) !== date) return null;
  return (target - now) / 60000;
};

export const shouldRemind = (fields, now) => {
  const minutes = reminderMinutes(fields, now);
  // Two cron opportunities around the one-hour mark; the atomic claim prevents repeats.
  return REMINDER_STATUSES.includes(fields.status?.stringValue) && minutes !== null && minutes >= 45 && minutes < 75;
};

export async function claimReminder(client, document, now) {
  const fields = document.fields || {};
  const identity = `${document.name}|${fields.deliveryDate?.stringValue}|${fields.preferredTime?.stringValue}`;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
  const id = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  try {
    await client.request(`/notification_alerts?documentId=${id}`, { method: 'POST', body: JSON.stringify({ fields: {
      state: { stringValue: 'claimed' },
      claimedAt: { timestampValue: now.toISOString() },
      orderPath: { stringValue: document.name }
    } }) });
    return id;
  } catch (error) {
    if (error.status === 409) return null; // Atomic create: only one runner can send this reminder.
    throw error; // Fail closed if deduplication cannot be confirmed.
  }
}
