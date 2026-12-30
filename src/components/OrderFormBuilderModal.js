import React, { useState, useMemo } from 'react';
import { money } from '../domain/money';

const parsePriceValue = (raw) => {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const match = String(raw || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/);
  return match ? parseFloat(match[0]) : 0;
};

const formatDisplayTime = (timeStr) => {
  if (!timeStr) return '';
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return timeStr;
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${mStr} ${period}`;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
};

const DEFAULT_ADDONS = [
  { id: 'def-choco', name: 'Chocolates', price: 0, isAddOn: true },
  { id: 'def-bear', name: 'Teddy Bear', price: 0, isAddOn: true },
  { id: 'def-cake', name: 'Cake', price: 0, isAddOn: true },
  { id: 'def-bag', name: 'Paper Bag', price: 0, isAddOn: true }
];

export default function OrderFormBuilderModal({ isOpen, onClose, catalogBouquets = [], triggerToast }) {
  const [search, setSearch] = useState('');
  const [selectedBouquets, setSelectedBouquets] = useState([]); // [{ id, label, price, qty }]
  const [selectedAddOns, setSelectedAddOns] = useState([]); // [{ id, name, price, qty }]
  const [showCustomTotal, setShowCustomTotal] = useState(false);
  const [customItemLabel, setCustomItemLabel] = useState('');
  const [customTotalInput, setCustomTotalInput] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [timeMode, setTimeMode] = useState('booking'); // 'booking' | 'ready'
  const [shopBooksCourier, setShopBooksCourier] = useState(false);
  const [convenienceFee, setConvenienceFee] = useState('20');
  const [isCustomOrder, setIsCustomOrder] = useState(false);
  const [rushRate, setRushRate] = useState(0); // 0 | 10 | 15
  const [customExtraFee, setCustomExtraFee] = useState('');
  const [copied, setCopied] = useState(false);

  const bouquetOptions = useMemo(() => {
    const active = (catalogBouquets || []).filter(b => b && b.name && !b.isAddOn && !b.isNovemberFeatured && b.isAvailable !== false);
    const counts = {};
    return active.map((b) => {
      const base = b.name.trim();
      const key = base.replace(' Bouquet', '').toLowerCase().trim();
      counts[key] = (counts[key] || 0) + 1;
      const num = b.number || counts[key];
      const label = /\d/.test(base) ? base : `${base} (${num})`;
      const effectivePrice = parsePriceValue(b.salePrice || b.price);
      return {
        id: b.id || label,
        label,
        price: effectivePrice,
        image: b.image || ''
      };
    });
  }, [catalogBouquets]);

  const addOnOptions = useMemo(() => {
    const live = (catalogBouquets || []).filter(b => b && b.name && b.isAddOn && b.isAvailable !== false);
    if (live.length === 0) return DEFAULT_ADDONS;
    return live.map((a) => ({
      id: a.id || a.name,
      name: a.number ? `${a.name} (${a.number})` : a.name,
      price: parsePriceValue(a.salePrice || a.price)
    }));
  }, [catalogBouquets]);

  const filteredBouquets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bouquetOptions;
    return bouquetOptions.filter(b => b.label.toLowerCase().includes(q) || String(b.price).includes(q));
  }, [bouquetOptions, search]);

  const addBouquet = (opt) => {
    setSelectedBouquets((prev) => {
      const idx = prev.findIndex(item => item.id === opt.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { id: opt.id, label: opt.label, price: opt.price, qty: 1 }];
    });
  };

  const updateBouquetQty = (id, delta) => {
    setSelectedBouquets((prev) =>
      prev
        .map(item => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter(item => item.qty > 0)
    );
  };

  const toggleAddOn = (opt) => {
    setSelectedAddOns((prev) => {
      const exists = prev.some(item => item.id === opt.id);
      if (exists) return prev.filter(item => item.id !== opt.id);
      return [...prev, { id: opt.id, name: opt.name, price: opt.price, qty: 1 }];
    });
  };

  const updateAddOnPrice = (id, val) => {
    setSelectedAddOns((prev) =>
      prev.map(item => (item.id === id ? { ...item, price: parsePriceValue(val) } : item))
    );
  };

  const bouquetSubtotal = selectedBouquets.reduce((sum, item) => sum + money(item.price) * item.qty, 0);
  const addOnSubtotal = selectedAddOns.reduce((sum, item) => sum + money(item.price) * item.qty, 0);
  const customItemAmount = showCustomTotal ? money(parsePriceValue(customTotalInput)) : 0;
  const itemsSubtotal = money(bouquetSubtotal + addOnSubtotal + customItemAmount);
  const customFee = isCustomOrder ? money(itemsSubtotal * 0.2) : 0;
  const rushFee = rushRate > 0 ? money((itemsSubtotal + customFee) * (rushRate / 100)) : 0;
  const bookingFee = shopBooksCourier ? money(parsePriceValue(convenienceFee)) : 0;
  const extraFee = money(parsePriceValue(customExtraFee));
  const totalAmount = money(itemsSubtotal + customFee + rushFee + bookingFee + extraFee);
  const downpayment = money(totalAmount * 0.5);
  const remainingBalance = money(totalAmount - downpayment);

  const generatedForm = useMemo(() => {
    const timeNote = timeMode === 'ready'
      ? 'Right after bouquet is finished'
      : 'Booking time (set time)';
    const timeLine = preferredTime
      ? `${formatDisplayTime(preferredTime)} (${timeNote})`
      : `(${timeNote})`;

    const courierNote = shopBooksCourier
      ? `🛵 NOTE: Solyminx will book the courier for you (convenience fee of ₱${bookingFee.toFixed(0)} included). Delivery fee is shouldered by customer/recipient.`
      : '🛵 NOTE: No need to send your delivery address — you will book your own Lalamove/courier at the set preferred time (convenience fee applies if we book it for you).';

    return [
      '🌷 FLOWER ORDER FORM 🌷',
      '',
      'Thank you for choosing Solyminx Flowers! Please fill out the details below:',
      '',
      'Customer Name (Receiver):',
      'Contact Number (Receiver):',
      'Contact Number (customer):',
      `Date of Delivery / Pick-up: ${deliveryDate ? formatDisplayDate(deliveryDate) : ''}`.trimEnd(),
      `Preferred Time: ${timeLine}`,
      'Message for Card:',
      '',
      courierNote,
      '',
      '💰 MODE OF PAYMENT',
      'All payments are accepted ONLY via:',
      '• GCash',
      '• Maya',
      '• Bank Transfer',
      '',
      'NOTE: We do not accept cash, COD for DELIVERY.',
      '',
      'A 50% downpayment is required to secure your order. The remaining 50% balance must be fully paid before delivery or upon pickup.',
      '',
      '📌 ORDER & RESERVATION POLICY',
      '• A 50% downpayment is required to secure your order.',
      '• Reservation/booking is only confirmed upon receipt of the required downpayment.',
      '• Prices and availability may change for unpaid reservations.',
      '• No downpayment = No reservation.',
      '• Downpayments are non-refundable once flowers and materials have been purchased or prepared.',
      '• Orders without a confirmed downpayment may be declined, adjusted, or repriced without prior notice.',
      '• All payments must be made exclusively through GCash, Maya, or Bank Transfer.',
      '',
      '💳 PAYMENT DETAILS',
      'GCash:',
      'GCash Number: 09953811294',
      'Account Name: Shaina C.',
      '',
      'Maya:',
      'Maya Number: 09953811294',
      'Account Name: Shaina Cadlaon',
      '',
      'Bank Transfer:',
      'Bank: MariBank',
      'Account Name: Shaina Cadlaon',
      'Account Number: 18688247160',
      '',
      'Bank: GoTyme Bank',
      'Account Name: Shaina Malate Cadlaon',
      'Account Number: 011534184942',
      '',
      '📸 Please send a screenshot of your payment as proof of transaction.',
      '',
      ...(rushFee > 0 ? [`Rush Fee (+${rushRate}%): ₱ ${rushFee.toFixed(0)}`] : []),
      `Total Amount: ${totalAmount > 0 ? `₱ ${totalAmount.toFixed(0)}` : '₱'}`,
      `50% Downpayment: ${totalAmount > 0 ? `₱ ${downpayment.toFixed(0)}` : '₱'}`,
      `Remaining Balance: ${totalAmount > 0 ? `₱ ${remainingBalance.toFixed(0)}` : '₱'}`,
      '',
      'By placing an order, you acknowledge and agree to the payment, reservation, and cancellation policies stated above.',
      '',
      '🌷 Thank you for trusting Solyminx Flowers! We look forward to creating something beautiful for you! 💐🤍'
    ].join('\n');
  }, [bookingFee, deliveryDate, preferredTime, timeMode, shopBooksCourier, rushRate, rushFee, totalAmount, downpayment, remainingBalance]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedForm);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = generatedForm;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    triggerToast?.('📋 Auto Order Form copied!');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleReset = () => {
    setSelectedBouquets([]);
    setSelectedAddOns([]);
    setShowCustomTotal(false);
    setCustomItemLabel('');
    setCustomTotalInput('');
    setDeliveryDate('');
    setPreferredTime('');
    setTimeMode('booking');
    setShopBooksCourier(false);
    setConvenienceFee('20');
    setIsCustomOrder(false);
    setRushRate(0);
    setCustomExtraFee('');
  };

  return (
    <div className="confirm-modal-overlay fade-in" onClick={onClose} style={{ zIndex: 10030 }}>
      <div className="confirm-modal-content slide-up ofb-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ofb-header">
          <div>
            <h3>📝 Auto Order Form Builder</h3>
            <p>Click bouquet + add-ons → automatic total, 50% DP & ready-to-copy form.</p>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose} aria-label="Close form builder">×</button>
        </div>

        <div className="ofb-body">
          {/* 1. Pick Bouquets */}
          <div className="ofb-section">
            <div className="ofb-label-row">
              <span className="ofb-label">💐 1. Pick Bouquet(s)</span>
              {(selectedBouquets.length > 0 || showCustomTotal) && (
                <button type="button" className="ofb-link-btn" onClick={handleReset}>Reset</button>
              )}
            </div>
            <input
              type="text"
              className="ofb-input"
              placeholder="Type bouquet name or price to search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="ofb-chip-grid">
              <button
                type="button"
                className={`ofb-chip ${showCustomTotal ? 'active' : ''}`}
                onClick={() => setShowCustomTotal(v => !v)}
              >
                <span>{showCustomTotal ? '✓ Custom Total' : '+ Custom Total'}</span>
              </button>
              {search.trim().length > 0 && filteredBouquets.slice(0, 12).map((opt) => {
                const picked = selectedBouquets.find(s => s.id === opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ofb-chip ${picked ? 'active' : ''}`}
                    onClick={() => addBouquet(opt)}
                  >
                    <span>{picked ? `×${picked.qty} ` : '+ '}{opt.label}</span>
                    {opt.price > 0 && <small>₱{opt.price.toFixed(0)}</small>}
                  </button>
                );
              })}
            </div>
            {search.trim().length > 0 && filteredBouquets.length === 0 && (
              <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                No matching bouquet found — use <strong>+ Custom Total</strong> instead.
              </p>
            )}
            {showCustomTotal && (
              <div className="ofb-grid-2" style={{ marginTop: '4px' }}>
                <label className="ofb-field">
                  <span>Custom Description (Optional)</span>
                  <input
                    type="text"
                    className="ofb-input"
                    placeholder="Custom Bouquet"
                    value={customItemLabel}
                    onChange={(e) => setCustomItemLabel(e.target.value)}
                  />
                </label>
                <label className="ofb-field">
                  <span>Custom Total / Price (₱)</span>
                  <input
                    type="number"
                    className="ofb-input"
                    placeholder="e.g. 1500"
                    value={customTotalInput}
                    onChange={(e) => setCustomTotalInput(e.target.value)}
                  />
                </label>
              </div>
            )}
            {selectedBouquets.length > 0 && (
              <div className="ofb-picked-list">
                {selectedBouquets.map((item) => (
                  <div key={item.id} className="ofb-picked-row">
                    <span className="ofb-picked-name">{item.label} (₱{item.price.toFixed(0)})</span>
                    <div className="ofb-qty-ctrl">
                      <button type="button" onClick={() => updateBouquetQty(item.id, -1)}>−</button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => updateBouquetQty(item.id, 1)}>+</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Pick Add-ons */}
          <div className="ofb-section">
            <span className="ofb-label">🎁 2. Add-ons (Optional)</span>
            <div className="ofb-chip-grid">
              {addOnOptions.map((opt) => {
                const isPicked = selectedAddOns.some(a => a.id === opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`ofb-chip addon ${isPicked ? 'active' : ''}`}
                    onClick={() => toggleAddOn(opt)}
                  >
                    <span>{isPicked ? '✓ ' : '+ '}{opt.name}</span>
                    {opt.price > 0 && <small>₱{opt.price.toFixed(0)}</small>}
                  </button>
                );
              })}
            </div>
            {selectedAddOns.length > 0 && (
              <div className="ofb-picked-list">
                {selectedAddOns.map((a) => (
                  <div key={a.id} className="ofb-picked-row">
                    <span className="ofb-picked-name">{a.name}</span>
                    <input
                      type="number"
                      className="ofb-mini-price"
                      placeholder="₱0"
                      value={a.price || ''}
                      onChange={(e) => updateAddOnPrice(a.id, e.target.value)}
                      aria-label={`Price for ${a.name}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Date, Preferred Time & Options */}
          <div className="ofb-section">
            <span className="ofb-label">🕒 3. Date, Time & Fees</span>
            <div className="ofb-grid-2">
              <label className="ofb-field">
                <span>Date</span>
                <input type="date" className="ofb-input" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} />
              </label>
              <label className="ofb-field">
                <span>Preferred Time</span>
                <input type="time" className="ofb-input" value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} />
              </label>
            </div>
            <div className="ofb-chip-grid">
              <button type="button" className={`ofb-toggle ${timeMode === 'booking' ? 'active' : ''}`} onClick={() => setTimeMode('booking')}>
                Booking time
              </button>
              <button type="button" className={`ofb-toggle ${timeMode === 'ready' ? 'active' : ''}`} onClick={() => setTimeMode('ready')}>
                Right after bouquet is finished
              </button>
            </div>
            <div className="ofb-chip-grid">
              <button type="button" className={`ofb-toggle ${shopBooksCourier ? 'active' : ''}`} onClick={() => setShopBooksCourier(v => !v)}>
                🛵 Shop books Lalamove (+₱{convenienceFee || '20'})
              </button>
              <button type="button" className={`ofb-toggle ${isCustomOrder ? 'active' : ''}`} onClick={() => setIsCustomOrder(v => !v)}>
                ✨ Customize (+20%)
              </button>
              <button type="button" className={`ofb-toggle ${rushRate === 10 ? 'active' : ''}`} onClick={() => setRushRate(r => r === 10 ? 0 : 10)}>
                ⚡ Rush (+10%)
              </button>
              <button type="button" className={`ofb-toggle ${rushRate === 15 ? 'active' : ''}`} onClick={() => setRushRate(r => r === 15 ? 0 : 15)}>
                ⚡ Rush (+15%)
              </button>
            </div>
            <div className="ofb-grid-2">
              {shopBooksCourier && (
                <label className="ofb-field">
                  <span>Convenience Fee (₱)</span>
                  <input type="number" className="ofb-input" value={convenienceFee} onChange={(e) => setConvenienceFee(e.target.value)} />
                </label>
              )}
              <label className="ofb-field">
                <span>Other Fee (₱, Optional)</span>
                <input type="number" className="ofb-input" placeholder="0" value={customExtraFee} onChange={(e) => setCustomExtraFee(e.target.value)} />
              </label>
            </div>
          </div>

          {/* 4. Totals Summary */}
          <div className="ofb-totals-box">
            <div><span>Total Amount</span><strong>₱{totalAmount.toFixed(0)}</strong></div>
            <div><span>50% Downpayment</span><strong>₱{downpayment.toFixed(0)}</strong></div>
            <div><span>Remaining Balance</span><strong>₱{remainingBalance.toFixed(0)}</strong></div>
          </div>

          {/* 5. Preview */}
          <div className="ofb-section ofb-preview-section">
            <span className="ofb-label">👁 5. Preview</span>
            <textarea
              className="ofb-preview"
              readOnly
              value={generatedForm}
              rows={10}
              aria-label="Generated order form preview"
            />
          </div>
        </div>

        <div className="ofb-footer">
          <button type="button" className="ofb-copy-btn" onClick={handleCopy}>
            {copied ? '✅ Order Form Copied!' : '📋 Copy Order Form'}
          </button>
        </div>
      </div>
    </div>
  );
}
