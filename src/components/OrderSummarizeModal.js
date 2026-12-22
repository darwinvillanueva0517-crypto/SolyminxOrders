import React, { useState, useMemo } from 'react';
import { needsPreparation } from '../domain/orders';
import {
  buildFlowerShoppingList,
  formatShoppingListText,
  getMarketBundleSettings
} from '../domain/shoppingList';

const STORAGE_KEY = 'solyminx_inventory';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const toDateStr = (year, monthIndex, day) =>
  `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const getOffsetDateStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toDateStr(d.getFullYear(), d.getMonth(), d.getDate());
};

const formatSelectedDatesLabel = (dates) => {
  if (!dates || dates.length === 0) return '';
  const sorted = [...dates].sort();
  if (sorted.length === 1) {
    const [y, m, d] = sorted[0].split('-').map(Number);
    return `${MONTHS[m - 1]?.slice(0, 3)} ${d}, ${y}`;
  }
  return sorted
    .map((ds) => {
      const [, m, d] = ds.split('-').map(Number);
      return `${MONTHS[m - 1]?.slice(0, 3)} ${d}`;
    })
    .join(', ');
};

export default function OrderSummarizeModal({
  isOpen,
  onClose,
  orders = [],
  catalogBouquets = [],
  triggerToast,
  onGoToMarketList,
  onOpenOrder,
  initialDates = null,
  initialStep = 'pick'
}) {
  const today = new Date();
  const todayStr = getOffsetDateStr(0);
  const tomorrowStr = getOffsetDateStr(1);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDates, setSelectedDates] = useState(() =>
    Array.isArray(initialDates) && initialDates.length > 0 ? [...initialDates].sort() : [tomorrowStr]
  );
  const [step, setStep] = useState(initialStep); // 'pick' | 'summary'
  const [bundleOverrides, setBundleOverrides] = useState({});

  React.useEffect(() => {
    if (!isOpen) return;
    if (Array.isArray(initialDates) && initialDates.length > 0) {
      setSelectedDates([...initialDates].sort());
    }
    setStep(initialStep);
    setBundleOverrides({});
  }, [isOpen, initialDates, initialStep]);

  const bundleSettings = getMarketBundleSettings();
  const activeOrders = useMemo(() => orders.filter(needsPreparation), [orders]);

  const ordersByDate = useMemo(() => {
    const map = {};
    activeOrders.forEach((o) => {
      if (o.deliveryDate && o.deliveryDate !== 'TBD') {
        map[o.deliveryDate] = (map[o.deliveryDate] || 0) + 1;
      }
    });
    return map;
  }, [activeOrders]);

  const selectedSet = useMemo(() => new Set(selectedDates), [selectedDates]);

  const matchedOrders = useMemo(
    () => activeOrders.filter((o) => o.deliveryDate && selectedSet.has(o.deliveryDate)),
    [activeOrders, selectedSet]
  );

  const tally = useMemo(
    () => buildFlowerShoppingList(matchedOrders, catalogBouquets, bundleSettings),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [matchedOrders, catalogBouquets, bundleSettings.bouquetsPerBundle, bundleSettings.roseBunchSize, bundleSettings.carnationBunchSize, bundleSettings.sunflowerBunchSize]
  );

  if (!isOpen) return null;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const calendarCells = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  const toggleDate = (dateStr) => {
    setSelectedDates((prev) =>
      prev.includes(dateStr) ? prev.filter((d) => d !== dateStr) : [...prev, dateStr].sort()
    );
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectNext3Days = () => {
    setSelectedDates([getOffsetDateStr(1), getOffsetDateStr(2), getOffsetDateStr(3)]);
  };

  const selectAllActiveDates = () => {
    setSelectedDates(Object.keys(ordersByDate).sort());
  };

  const getChosenBundles = (key, fallback) => {
    const v = bundleOverrides[key];
    return Number.isFinite(v) ? v : fallback;
  };

  const adjustBundles = (key, fallback, delta) => {
    const next = Math.max(0, getChosenBundles(key, fallback) + delta);
    setBundleOverrides((prev) => ({ ...prev, [key]: next }));
  };

  const dateLabel = formatSelectedDatesLabel(selectedDates);

  const buildCustomSummaryText = () => {
    const lines = [];
    lines.push(`🛒 SOLYMINX FLOWER MARKET LIST (${dateLabel})`);
    lines.push(`📦 ${tally.totalOrders} order(s) • ${tally.totalBouquets} bouquet(s)`);
    lines.push('');

    if (tally.mainFlowers.length > 0) {
      lines.push('🌻 MAIN FLOWERS:');
      tally.mainFlowers.forEach((f) => {
        const key = `main::${f.name}::${f.unit}`;
        const bundles = getChosenBundles(key, f.suggestedBundles);
        const bundlePart = f.bunchSize ? ` → ${bundles} bundle${bundles === 1 ? '' : 's'}` : '';
        lines.push(`• ${f.name}: ${f.totalQty} ${f.unit}${bundlePart} (${f.orderCount} order${f.orderCount === 1 ? '' : 's'})`);
      });
      lines.push('');
    }

    if (tally.fillers.length > 0) {
      lines.push('🌿 FILLERS & MUMS:');
      tally.fillers.forEach((f) => {
        const key = `filler::${f.name}`;
        const bundles = getChosenBundles(key, f.suggestedBundles);
        lines.push(`• ${f.name}: ${bundles} bundle${bundles === 1 ? '' : 's'} (${f.orderCount} order${f.orderCount === 1 ? '' : 's'} · ${f.bouquetCount} bouquet${f.bouquetCount === 1 ? '' : 's'})`);
      });
      lines.push('');
    }

    if (tally.manualCheck.length > 0) {
      lines.push('⚠️ NEEDS MANUAL CHECK:');
      tally.manualCheck.forEach((m) => {
        lines.push(`• ${m.bouquetName} (×${m.qty}) — ${m.customer} [${m.reason}]`);
      });
    }

    return lines.join('\n').trim() || formatShoppingListText(tally, dateLabel);
  };

  const handleCopySummary = async () => {
    const text = buildCustomSummaryText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    triggerToast?.('📋 Flower Summary copied!');
  };

  const handleSendToMarketList = () => {
    if (matchedOrders.length === 0) return;
    let existing = [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      existing = saved ? JSON.parse(saved) : [];
    } catch {
      existing = [];
    }

    const baseId = Date.now();
    let seq = 0;
    const generated = [];

    tally.mainFlowers.forEach((f) => {
      const key = `main::${f.name}::${f.unit}`;
      const bundles = getChosenBundles(key, f.suggestedBundles);
      if (bundles === 0 && f.bunchSize) return;
      const qtyText = f.bunchSize
        ? `${bundles} bundle${bundles === 1 ? '' : 's'} (${f.totalQty} ${f.unit} • ${f.orderCount} order${f.orderCount === 1 ? '' : 's'})`
        : `${f.totalQty} ${f.unit} (${f.orderCount} order${f.orderCount === 1 ? '' : 's'})`;
      generated.push({
        id: baseId + (++seq),
        name: `🌻 ${f.name}`,
        qty: qtyText,
        neededDate: dateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: f.orderRefs.map((r) => r.orderId)
      });
    });

    tally.fillers.forEach((f) => {
      const key = `filler::${f.name}`;
      const bundles = getChosenBundles(key, f.suggestedBundles);
      if (bundles === 0) return;
      generated.push({
        id: baseId + (++seq),
        name: `🌿 ${f.name}`,
        qty: `${bundles} bundle${bundles === 1 ? '' : 's'} (${f.orderCount} order${f.orderCount === 1 ? '' : 's'} · ${f.bouquetCount} bouquet${f.bouquetCount === 1 ? '' : 's'})`,
        neededDate: dateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: f.orderRefs.map((r) => r.orderId)
      });
    });

    tally.manualCheck.forEach((m) => {
      generated.push({
        id: baseId + (++seq),
        name: `⚠️ ${m.bouquetName} (${m.customer})`,
        qty: `${m.qty} bouquet${m.qty > 1 ? 's' : ''} • ${m.reason}`,
        neededDate: dateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: m.orderId ? [m.orderId] : []
      });
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...generated, ...existing]));
    } catch {}

    triggerToast?.(`🛒 Added ${generated.length} items to Market List (${dateLabel})!`);
    onClose();
    onGoToMarketList?.();
  };

  return (
    <div className="confirm-modal-overlay fade-in" onClick={onClose} style={{ zIndex: 10025 }}>
      <div className="confirm-modal-content slide-up osm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="osm-header">
          <div>
            <h3>{step === 'pick' ? '🗓️ Select Dates to Summarize' : '🛒 Flower Shopping Summary'}</h3>
            <p>
              {step === 'pick'
                ? 'Piliin ang mga petsa (pwede marami, hal. Dec 23, 24, 25)'
                : `${dateLabel} • ${tally.totalOrders} order${tally.totalOrders === 1 ? '' : 's'} · ${tally.totalBouquets} bouquet${tally.totalBouquets === 1 ? '' : 's'}`}
            </p>
          </div>
          <button type="button" className="close-modal-btn" onClick={onClose} aria-label="Close summarize modal">
            ×
          </button>
        </div>

        {step === 'pick' ? (
          <div className="osm-body">
            <div className="osm-shortcuts">
              <button type="button" className="osm-chip" onClick={() => setSelectedDates([tomorrowStr])}>
                Tomorrow
              </button>
              <button type="button" className="osm-chip" onClick={selectNext3Days}>
                Next 3 Days
              </button>
              <button type="button" className="osm-chip" onClick={selectAllActiveDates}>
                All Active ({Object.keys(ordersByDate).length})
              </button>
              {selectedDates.length > 0 && (
                <button type="button" className="osm-chip ghost" onClick={() => setSelectedDates([])}>
                  Clear
                </button>
              )}
            </div>

            <div className="osm-calendar">
              <div className="osm-cal-nav">
                <button type="button" className="osm-nav-btn" onClick={prevMonth} aria-label="Previous month">‹</button>
                <span className="osm-cal-month">{MONTHS[viewMonth]} {viewYear}</span>
                <button type="button" className="osm-nav-btn" onClick={nextMonth} aria-label="Next month">›</button>
              </div>

              <div className="osm-cal-grid osm-cal-weekdays">
                {WEEKDAYS.map((w) => <div key={w} className="osm-weekday">{w}</div>)}
              </div>

              <div className="osm-cal-grid">
                {calendarCells.map((day, idx) => {
                  if (!day) return <div key={`empty-${idx}`} className="osm-day empty" />;
                  const ds = toDateStr(viewYear, viewMonth, day);
                  const count = ordersByDate[ds] || 0;
                  const isSelected = selectedSet.has(ds);
                  const isToday = ds === todayStr;

                  return (
                    <button
                      key={ds}
                      type="button"
                      className={`osm-day ${isSelected ? 'selected' : ''} ${count > 0 ? 'has-orders' : ''} ${isToday ? 'today' : ''}`}
                      onClick={() => toggleDate(ds)}
                    >
                      <span className="osm-day-num">{day}</span>
                      {count > 0 && <span className="osm-day-count">{count}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="osm-selection-bar">
              {selectedDates.length === 0 ? (
                <span>Walang napiling date. Mag-tap ng date sa calendar.</span>
              ) : (
                <span>
                  <strong>{selectedDates.length} date{selectedDates.length > 1 ? 's' : ''}:</strong> {dateLabel} ({matchedOrders.length} order{matchedOrders.length === 1 ? '' : 's'})
                </span>
              )}
            </div>

            <button
              type="button"
              className="osm-primary-btn"
              disabled={selectedDates.length === 0}
              onClick={() => setStep('summary')}
            >
              ✨ Make a List / Summarize ({matchedOrders.length} Order{matchedOrders.length === 1 ? '' : 's'})
            </button>
          </div>
        ) : (
          <div className="osm-body">
            <div className="osm-summary-controls">
              <button
                type="button"
                className="osm-chip"
                onClick={() => (initialStep === 'summary' ? onClose() : setStep('pick'))}
              >
                ← Change Dates
              </button>
              <span className="osm-rule-hint">
                ⚙️ Bundle rules editable in Settings
              </span>
            </div>

            {matchedOrders.length === 0 ? (
              <div className="osm-empty">
                Walang active orders sa napiling petsa ({dateLabel}).
              </div>
            ) : (
              <div className="osm-results">
                {/* 🌻 Main Flowers */}
                {tally.mainFlowers.length > 0 && (
                  <div className="osm-group">
                    <div className="osm-group-title main">🌻 Main Flowers (Exact Stems / Per Bunch)</div>
                    <div className="osm-rows">
                      {tally.mainFlowers.map((f, idx) => {
                        const prevFamily = idx > 0 ? tally.mainFlowers[idx - 1].family : null;
                        const key = `main::${f.name}::${f.unit}`;
                        const bundles = getChosenBundles(key, f.suggestedBundles);
                        return (
                          <div
                            key={key}
                            className={`osm-row-card main ${prevFamily && prevFamily !== f.family ? 'new-family' : ''}`}
                          >
                            <div className="osm-row-top">
                              <div className="osm-row-left">
                                <span className="osm-row-name">{f.name}</span>
                                <span className="osm-row-sub">
                                  {f.totalQty} {f.unit} • {f.orderCount} order{f.orderCount === 1 ? '' : 's'} ({f.bouquetCount} bouquet{f.bouquetCount === 1 ? '' : 's'})
                                </span>
                              </div>
                              {f.bunchSize ? (
                                <div className="osm-stepper" aria-label={`Bundles for ${f.name}`}>
                                  <button type="button" onClick={() => adjustBundles(key, f.suggestedBundles, -1)}>−</button>
                                  <span>{bundles} {bundles === 1 ? 'bundle' : 'bundles'}</span>
                                  <button type="button" onClick={() => adjustBundles(key, f.suggestedBundles, 1)}>+</button>
                                </div>
                              ) : (
                                <span className="osm-row-qty main">{f.totalQty} {f.unit}</span>
                              )}
                            </div>
                            <div className="osm-order-chips">
                              {f.orderRefs.map((ref, rIdx) => (
                                <button
                                  key={`${ref.orderId}-${rIdx}`}
                                  type="button"
                                  className="osm-order-chip"
                                  onClick={() => ref.order && onOpenOrder?.(ref.order)}
                                  title="Tap to inspect full order"
                                >
                                  👤 {ref.customer} · {ref.bouquetName} ({ref.stems})
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 🌿 Fillers & Mums */}
                {tally.fillers.length > 0 && (
                  <div className="osm-group">
                    <div className="osm-group-title filler">🌿 Fillers & Mums (Per Bundle)</div>
                    <div className="osm-rows">
                      {tally.fillers.map((f, idx) => {
                        const prevFamily = idx > 0 ? tally.fillers[idx - 1].family : null;
                        const key = `filler::${f.name}`;
                        const bundles = getChosenBundles(key, f.suggestedBundles);
                        return (
                          <div
                            key={key}
                            className={`osm-row-card filler ${prevFamily && prevFamily !== f.family ? 'new-family' : ''}`}
                          >
                            <div className="osm-row-top">
                              <div className="osm-row-left">
                                <span className="osm-row-name">{f.name}</span>
                                <span className="osm-row-sub">
                                  {f.orderCount} order{f.orderCount === 1 ? '' : 's'} · {f.bouquetCount} bouquet{f.bouquetCount === 1 ? '' : 's'}
                                </span>
                              </div>
                              <div className="osm-stepper filler" aria-label={`Bundles for ${f.name}`}>
                                <button type="button" onClick={() => adjustBundles(key, f.suggestedBundles, -1)}>−</button>
                                <span>{bundles} {bundles === 1 ? 'bundle' : 'bundles'}</span>
                                <button type="button" onClick={() => adjustBundles(key, f.suggestedBundles, 1)}>+</button>
                              </div>
                            </div>
                            <div className="osm-order-chips">
                              {f.orderRefs.map((ref, rIdx) => (
                                <button
                                  key={`${ref.orderId}-${rIdx}`}
                                  type="button"
                                  className="osm-order-chip"
                                  onClick={() => ref.order && onOpenOrder?.(ref.order)}
                                  title="Tap to inspect full order"
                                >
                                  👤 {ref.customer} · {ref.bouquetName}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ⚠️ Needs Manual Check */}
                {tally.manualCheck.length > 0 && (
                  <div className="osm-group">
                    <div className="osm-group-title warn">⚠️ Needs Manual Check ({tally.manualCheck.length})</div>
                    <div className="osm-rows">
                      {tally.manualCheck.map((m, idx) => (
                        <button
                          key={`${m.customer}-${m.bouquetName}-${idx}`}
                          type="button"
                          className="osm-warn-row clickable"
                          onClick={() => m.order && onOpenOrder?.(m.order)}
                          title="Tap to open full order details"
                        >
                          <div>
                            <strong>{m.bouquetName}</strong> (×{m.qty}) — {m.customer} • <span>{m.reason}</span>
                          </div>
                          <span className="osm-open-hint">Open ›</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {matchedOrders.length > 0 && (
              <div className="osm-footer-actions">
                {onGoToMarketList ? (
                  <>
                    <button type="button" className="osm-primary-btn" onClick={handleSendToMarketList}>
                      🛒 Send to Market List
                    </button>
                    <button type="button" className="osm-secondary-btn" onClick={handleCopySummary}>
                      📋 Copy List
                    </button>
                  </>
                ) : (
                  <button type="button" className="osm-primary-btn" onClick={handleCopySummary}>
                    📋 Copy Shopping List
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
