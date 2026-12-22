import React, { useState, useRef, useMemo } from 'react';
import { needsPreparation } from '../domain/orders';
import { buildFlowerShoppingList, formatShoppingListText, getMarketBundleSettings } from '../domain/shoppingList';

export default function InventorySection({ orders = [], addExpense, triggerToast, catalogBouquets = [], onSavingChanged, onOpenOrder }) {
  const STORAGE_KEY = 'solyminx_inventory';
  const CATEGORIES = ['All', 'Flowers', 'Packaging', 'Supplies', 'Others'];

  // Quick 1-tap market presets
  const MARKET_PRESETS = [
    { name: '🌹 Red Roses', qty: '1 bunch (24s)', category: 'Flowers' },
    { name: '🌸 Carnations (Pink)', qty: '1 bunch (10s)', category: 'Flowers' },
    { name: '🌻 Sunflowers', qty: '3 stems', category: 'Flowers' },
    { name: '☁️ Baby\'s Breath', qty: '1 bundle', category: 'Flowers' },
    { name: '📜 Korean Wrap (White/Pink)', qty: '5 sheets', category: 'Packaging' },
    { name: '🎀 Satin Ribbon (Pink)', qty: '1 roll', category: 'Packaging' },
    { name: '🧱 Floral Foam (Oasis)', qty: '2 pcs', category: 'Supplies' },
    { name: '💌 Message Cards', qty: '1 pack', category: 'Packaging' },
    { name: '🛍️ Clear Bouquet Bag', qty: '5 pcs', category: 'Packaging' },
  ];

  const defaultItems = [
    { id: 1, name: 'Red Roses', qty: '2 bunches', category: 'Flowers', neededDate: '', checked: false },
    { id: 2, name: 'Baby\'s Breath', qty: '1 bundle', category: 'Flowers', neededDate: '', checked: false },
    { id: 3, name: 'Korean Wrap (Pink)', qty: '5 sheets', category: 'Packaging', neededDate: '', checked: false },
    { id: 4, name: 'Satin Ribbon (Gold/Pink)', qty: '1 roll', category: 'Packaging', neededDate: '', checked: false },
  ];

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultItems;
    } catch { return defaultItems; }
  });
  const [filter, setFilter] = useState('All');
  const [dateViewFilter, setDateViewFilter] = useState('All'); // 'All', 'Urgent', 'ThisWeek'
  const [newName, setNewName] = useState('');
  const [newQty, setNewQty] = useState('');
  const [newNeededDate, setNewNeededDate] = useState('');
  const [newCat, setNewCat] = useState('Flowers');
  const [isAdding, setIsAdding] = useState(false);
  const [isConvertingExpense, setIsConvertingExpense] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [isSavingExpense, setIsSavingExpense] = useState(false);
  const savingExpenseRef = useRef(false);
  const confirmedExpenseRef = useRef(null);

  // Auto-generation date scope states
  const [autoScope, setAutoScope] = useState('tomorrow'); // 'today', 'tomorrow', 'next3days', 'thisweek', 'specific', 'all'
  const [customAutoDate, setCustomAutoDate] = useState('');
  const [showAutoDrawer, setShowAutoDrawer] = useState(true);
  const [bundleOverrides, setBundleOverrides] = useState({});
  const bundleSettings = getMarketBundleSettings();

  const save = (updated) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setItems(updated);
  };

  const toggle = (id) => save(items.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  const deleteItem = (id) => {
    save(items.filter(i => i.id !== id));
    if (triggerToast) triggerToast('🗑️ Item removed');
  };

  const addItem = () => {
    if (!newName.trim()) return;
    const newItem = {
      id: Date.now(),
      name: newName.trim(),
      qty: newQty.trim(),
      neededDate: newNeededDate.trim(),
      category: newCat,
      checked: false
    };
    save([...items, newItem]);
    setNewName(''); setNewQty(''); setNewNeededDate(''); setIsAdding(false);
    if (triggerToast) triggerToast('✅ Item added to shopping list!');
  };

  const addPreset = (preset) => {
    const exists = items.some(i => i.name.toLowerCase() === preset.name.toLowerCase() && !i.checked);
    if (exists) {
      if (triggerToast) triggerToast('⚠️ Item is already in your shopping list!');
      return;
    }
    const newItem = {
      id: Date.now(),
      name: preset.name,
      qty: preset.qty,
      neededDate: '',
      category: preset.category,
      checked: false
    };
    save([...items, newItem]);
    if (triggerToast) triggerToast(`⚡ Added ${preset.name}!`);
  };

  // Helper date functions
  const getTodayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getTomorrowStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const getDateAfterDaysStr = (days) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  // Filter orders matching scope
  const getOrdersInScope = () => {
    const active = orders.filter(needsPreparation);
    const today = getTodayStr();
    const tomorrow = getTomorrowStr();
    const in3Days = getDateAfterDaysStr(3);
    const in7Days = getDateAfterDaysStr(7);

    if (autoScope === 'today') {
      return active.filter(o => o.deliveryDate === today);
    }
    if (autoScope === 'tomorrow') {
      return active.filter(o => o.deliveryDate === tomorrow);
    }
    if (autoScope === 'next3days') {
      return active.filter(o => o.deliveryDate && o.deliveryDate >= today && o.deliveryDate <= in3Days);
    }
    if (autoScope === 'thisweek') {
      return active.filter(o => o.deliveryDate && o.deliveryDate >= today && o.deliveryDate <= in7Days);
    }
    if (autoScope === 'specific' && customAutoDate) {
      return active.filter(o => o.deliveryDate === customAutoDate);
    }
    return active; // 'all'
  };

  const scopedOrders = getOrdersInScope();

  const scopeDateLabel =
    autoScope === 'today' ? 'Today'
    : autoScope === 'tomorrow' ? 'Bukas (Tomorrow)'
    : autoScope === 'next3days' ? 'Susunod na 3 Araw'
    : autoScope === 'thisweek' ? 'Ngayong Linggo'
    : autoScope === 'specific' ? (customAutoDate || 'Specific Date')
    : 'All Pending';

  const flowerTally = useMemo(
    () => buildFlowerShoppingList(scopedOrders, catalogBouquets, bundleSettings),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scopedOrders, catalogBouquets, bundleSettings.bouquetsPerBundle, bundleSettings.roseBunchSize, bundleSettings.carnationBunchSize, bundleSettings.sunflowerBunchSize]
  );

  const getChosenBundles = (key, fallback) => {
    const v = bundleOverrides[key];
    return Number.isFinite(v) ? v : fallback;
  };

  const adjustBundles = (key, fallback, delta) => {
    const next = Math.max(0, getChosenBundles(key, fallback) + delta);
    setBundleOverrides((prev) => ({ ...prev, [key]: next }));
  };

  const copyMarketList = async () => {
    if (scopedOrders.length === 0) {
      if (triggerToast) triggerToast('ℹ️ Walang active orders sa napiling delivery date!');
      return;
    }
    const text = formatShoppingListText(flowerTally, scopeDateLabel);
    try {
      await navigator.clipboard.writeText(text);
      if (triggerToast) triggerToast('📋 Flower Market List copied!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      if (triggerToast) triggerToast('📋 Flower Market List copied!');
    }
  };

  // Smart Auto-Generate shopping items from scoped orders using real catalog flower recipes
  const autoGenerateFromOrders = () => {
    if (scopedOrders.length === 0) {
      if (triggerToast) triggerToast('ℹ️ Walang active orders sa napiling delivery date!');
      return;
    }

    const generated = [];
    const baseId = Date.now();
    let seq = 0;

    flowerTally.mainFlowers.forEach((f) => {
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
        neededDate: scopeDateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: f.orderRefs.map((r) => r.orderId)
      });
    });

    flowerTally.fillers.forEach((f) => {
      const key = `filler::${f.name}`;
      const bundles = getChosenBundles(key, f.suggestedBundles);
      if (bundles === 0) return;
      generated.push({
        id: baseId + (++seq),
        name: `🌿 ${f.name}`,
        qty: `${bundles} bundle${bundles === 1 ? '' : 's'} (${f.orderCount} order${f.orderCount === 1 ? '' : 's'} · ${f.bouquetCount} bouquet${f.bouquetCount === 1 ? '' : 's'})`,
        neededDate: scopeDateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: f.orderRefs.map((r) => r.orderId)
      });
    });

    flowerTally.manualCheck.forEach((m) => {
      generated.push({
        id: baseId + (++seq),
        name: `⚠️ Check recipe: ${m.bouquetName} (${m.customer})`,
        qty: `${m.qty} bouquet${m.qty > 1 ? 's' : ''} • ${m.reason}`,
        neededDate: scopeDateLabel,
        category: 'Flowers',
        checked: false,
        orderIds: m.orderId ? [m.orderId] : []
      });
    });

    if (flowerTally.totalBouquets > 0) {
      generated.push({
        id: baseId + (++seq),
        name: `📜 Wrappers & Ribbon`,
        qty: `~${flowerTally.totalBouquets * 3} sheets (${flowerTally.totalBouquets} bouquets)`,
        neededDate: scopeDateLabel,
        category: 'Packaging',
        checked: false
      });
      generated.push({
        id: baseId + (++seq),
        name: `💌 Message Cards & Floral Foam`,
        qty: `${flowerTally.totalBouquets} sets`,
        neededDate: scopeDateLabel,
        category: 'Supplies',
        checked: false
      });
    }

    save([...items, ...generated]);
    if (triggerToast) triggerToast(`✨ Added ${generated.length} flower market items (${scopeDateLabel})!`);
  };

  const clearChecked = () => {
    save(items.filter(i => !i.checked));
    if (triggerToast) triggerToast('🧹 Checked items cleared!');
  };

  const handlePushToExpenses = async () => {
    if (savingExpenseRef.current) return;
    const bought = items.filter(i => i.checked);
    if (bought.length === 0) {
      if (triggerToast) triggerToast('⚠️ Check/tick off the items you bought first!');
      return;
    }
    const cost = parseFloat(expenseAmount);
    if (!cost || isNaN(cost) || cost <= 0) {
      if (triggerToast) triggerToast('⚠️ Please enter a valid total shopping expense amount!');
      return;
    }

    if (addExpense) {
      savingExpenseRef.current = true;
      setIsSavingExpense(true);
      onSavingChanged?.(true);
      try {
        const desc = `Flower Market: ${bought.map(b => b.name).slice(0, 3).join(', ')}${bought.length > 3 ? ` (+${bought.length - 3} more)` : ''}`;
        if (!confirmedExpenseRef.current) {
          const expenseId = await addExpense(cost, desc);
          if (!expenseId) throw new Error('Expense save was not confirmed.');
          confirmedExpenseRef.current = { id: expenseId, cost, boughtIds: new Set(bought.map(item => item.id)) };
        }
        const recorded = confirmedExpenseRef.current;
        save(items.filter(item => !recorded.boughtIds.has(item.id)));
        confirmedExpenseRef.current = null;
        if (triggerToast) triggerToast(`💸 Saved ₱${recorded.cost.toLocaleString()} as an expense!`);
        setIsConvertingExpense(false);
        setExpenseAmount('');
      } catch (error) {
        if (triggerToast) triggerToast(confirmedExpenseRef.current
          ? '⚠️ Expense saved, but checklist could not clear. Retry to clear it without recording another expense.'
          : '❌ Expense not saved. Your items and amount are kept—please retry.');
      } finally {
        savingExpenseRef.current = false;
        setIsSavingExpense(false);
        onSavingChanged?.(false);
      }
    }
  };

  // Filter items by category & date
  let filtered = filter === 'All' ? items : items.filter(i => i.category === filter);
  if (dateViewFilter === 'Urgent') {
    filtered = filtered.filter(i => {
      const nd = (i.neededDate || '').toLowerCase();
      return nd.includes('bukas') || nd.includes('urgent') || nd.includes('today') || nd.includes('tomorrow');
    });
  } else if (dateViewFilter === 'ThisWeek') {
    filtered = filtered.filter(i => i.neededDate && i.neededDate.length > 0);
  }

  const checkedCount = items.filter(i => i.checked).length;
  const pendingCount = items.length - checkedCount;

  return (
    <fieldset disabled={isSavingExpense} className="fade-in market-list-root" style={{ border: 0, minWidth: 0, width: '100%', boxSizing: 'border-box', padding: '0 4px 88px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '1.4rem', fontWeight: '900', color: 'var(--text)' }}>
            🛒 Flower Market Shopping List
          </h2>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Auto-generate materials by delivery date or tick off items at Dangwa / Market.
          </p>
        </div>

        {/* Action button: Toggle Auto-Generate Drawer */}
        <button
          onClick={() => setShowAutoDrawer(v => !v)}
          style={{
            background: 'linear-gradient(135deg, #ec4899, #db2777)',
            color: '#fff',
            border: 'none',
            borderRadius: '14px',
            padding: '10px 16px',
            fontSize: '0.82rem',
            fontWeight: '800',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(219,39,119,0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <span>✨</span>
          <span>Auto-Fill from Orders</span>
          <span style={{ fontSize: '0.75rem' }}>{showAutoDrawer ? '▲' : '▼'}</span>
        </button>
      </div>

      {/* Auto-Generate Date Scoping Drawer */}
      {showAutoDrawer && (
        <div style={{
          background: 'linear-gradient(135deg, #fdf2f8, #fce7f3)',
          border: '1.5px solid #f472b6',
          borderRadius: '20px',
          padding: '16px',
          marginBottom: '18px',
          boxShadow: '0 6px 20px rgba(244,114,182,0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#831843', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📅</span>
              <span>Filter by Delivery Date para hindi malanta ang bulaklak</span>
            </h4>
            <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#be185d', background: '#fff', padding: '2px 10px', borderRadius: '10px' }}>
              {scopedOrders.length} Order(s) matched
            </span>
          </div>
          <p style={{ margin: '0 0 12px 0', fontSize: '0.78rem', color: '#9d174d', lineHeight: '1.4' }}>
            Piliin kung anong delivery date ang bibilhin sa market para sariwa pa ang bulaklak pagdating ng delivery!
          </p>

          {/* Quick Date Scope Chips */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
            {[
              { id: 'today', label: '📍 Today' },
              { id: 'tomorrow', label: '⚡ Tomorrow' },
              { id: 'next3days', label: '📆 Next 3 Days' },
              { id: 'thisweek', label: '🗓️ This Week' },
              { id: 'specific', label: '🎯 Specific Date' },
              { id: 'all', label: '🌟 All Pending' }
            ].map(s => (
              <button
                key={s.id}
                onClick={() => setAutoScope(s.id)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '800',
                  fontSize: '0.78rem',
                  background: autoScope === s.id ? '#be185d' : '#fff',
                  color: autoScope === s.id ? '#fff' : '#831843',
                  boxShadow: autoScope === s.id ? '0 2px 8px rgba(190,24,93,0.3)' : '0 1px 4px rgba(0,0,0,0.05)',
                  transition: 'all 0.2s'
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Specific Date input if selected */}
          {autoScope === 'specific' && (
            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#831843' }}>Target Delivery Date:</span>
              <input
                type="date"
                value={customAutoDate}
                onChange={e => setCustomAutoDate(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  border: '1.5px solid #f472b6',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  background: '#fff',
                  color: '#831843',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {/* Bundle Rules Note (configured in Settings) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px', fontSize: '0.76rem', color: '#831843', fontWeight: '700' }}>
            <span>⚙️ Bundle rule: 1 bundle / {bundleSettings.bouquetsPerBundle} bouquets (edit in Settings)</span>
            <span style={{ opacity: 0.85 }}>Tap any customer to inspect order</span>
          </div>

          {/* Live Flower Stem & Filler Breakdown Preview */}
          <div style={{
            background: '#fff',
            borderRadius: '14px',
            padding: '12px 14px',
            marginBottom: '12px',
            border: '1px solid #fbcfe8',
            color: '#1e293b'
          }}>
            {scopedOrders.length === 0 ? (
              <div style={{ fontSize: '0.82rem', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                Walang active orders para sa <strong>{scopeDateLabel}</strong>.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: '#9d174d', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px' }}>
                  <span>📋 LIVE TALLY — {scopeDateLabel}</span>
                  <span>{flowerTally.totalOrders} order(s) • {flowerTally.totalBouquets} bouquet(s)</span>
                </div>

                {flowerTally.mainFlowers.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#be185d', textTransform: 'uppercase', marginBottom: '6px' }}>
                      🌻 Main Flowers (Exact Stems / Per Bunch)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {flowerTally.mainFlowers.map((f, idx) => {
                        const prevFamily = idx > 0 ? flowerTally.mainFlowers[idx - 1].family : null;
                        const isNewFamily = prevFamily && prevFamily !== f.family;
                        const key = `main::${f.name}::${f.unit}`;
                        const bundles = getChosenBundles(key, f.suggestedBundles);
                        return (
                          <div
                            key={key}
                            className={`osm-row-card main ${isNewFamily ? 'new-family' : ''}`}
                          >
                            <div className="osm-row-top">
                              <div className="osm-row-left">
                                <span className="osm-row-name">{f.name}</span>
                                <span className="osm-row-sub">
                                  {f.totalQty} {f.unit} • {f.orderCount} order{f.orderCount === 1 ? '' : 's'} ({f.bouquetCount} bouquet{f.bouquetCount === 1 ? '' : 's'})
                                </span>
                              </div>
                              {f.bunchSize ? (
                                <div className="osm-stepper">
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

                {flowerTally.fillers.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#047857', textTransform: 'uppercase', marginBottom: '6px' }}>
                      🌿 Fillers & Mums (Per Bundle)
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {flowerTally.fillers.map((f, idx) => {
                        const prevFamily = idx > 0 ? flowerTally.fillers[idx - 1].family : null;
                        const isNewFamily = prevFamily && prevFamily !== f.family;
                        const key = `filler::${f.name}`;
                        const bundles = getChosenBundles(key, f.suggestedBundles);
                        return (
                          <div
                            key={key}
                            className={`osm-row-card filler ${isNewFamily ? 'new-family' : ''}`}
                          >
                            <div className="osm-row-top">
                              <div className="osm-row-left">
                                <span className="osm-row-name">{f.name}</span>
                                <span className="osm-row-sub">
                                  {f.orderCount} order{f.orderCount === 1 ? '' : 's'} · {f.bouquetCount} bouquet{f.bouquetCount === 1 ? '' : 's'}
                                </span>
                              </div>
                              <div className="osm-stepper filler">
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

                {flowerTally.manualCheck.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#b45309', textTransform: 'uppercase', marginBottom: '6px' }}>
                      ⚠️ Needs Manual Check ({flowerTally.manualCheck.length})
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {flowerTally.manualCheck.map((m, idx) => (
                        <button
                          key={`${m.customer}-${m.bouquetName}-${idx}`}
                          type="button"
                          className="osm-warn-row clickable"
                          onClick={() => m.order && onOpenOrder?.(m.order)}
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
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              onClick={autoGenerateFromOrders}
              style={{
                flex: '1 1 180px',
                padding: '11px',
                background: 'linear-gradient(135deg, #ec4899, #db2777)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.84rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(219,39,119,0.3)'
              }}
            >
              ✨ Add Tally to Checklist
            </button>
            <button
              onClick={copyMarketList}
              style={{
                padding: '11px 14px',
                background: '#fff',
                border: '1.5px solid #f472b6',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.82rem',
                cursor: 'pointer',
                color: '#be185d'
              }}
            >
              📋 Copy List
            </button>
            <button
              onClick={() => setShowAutoDrawer(false)}
              style={{
                padding: '11px 14px',
                background: '#fff',
                border: '1px solid #fbcfe8',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                color: '#831843'
              }}
            >
              Hide
            </button>
          </div>
        </div>
      )}

      {/* Stats Bar */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '100px', background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)', borderRadius: '16px', padding: '12px 16px', color: '#fff', boxShadow: '0 4px 12px rgba(236,72,153,0.2)' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: '900' }}>{items.length}</div>
          <div style={{ fontSize: '0.7rem', opacity: 0.9, fontWeight: '700', letterSpacing: '0.5px' }}>TOTAL ITEMS</div>
        </div>
        <div style={{ flex: 1, minWidth: '100px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '16px', padding: '12px 16px', color: '#fff', boxShadow: '0 4px 12px rgba(16,185,129,0.2)' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: '900' }}>{checkedCount}</div>
          <div style={{ fontSize: '0.7rem', opacity: 0.9, fontWeight: '700', letterSpacing: '0.5px' }}>NABILI NA (BOUGHT)</div>
        </div>
        <div style={{ flex: 1, minWidth: '100px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', borderRadius: '16px', padding: '12px 16px', color: '#fff', boxShadow: '0 4px 12px rgba(245,158,11,0.2)' }}>
          <div style={{ fontSize: '1.6rem', fontWeight: '900' }}>{pendingCount}</div>
          <div style={{ fontSize: '0.7rem', opacity: 0.9, fontWeight: '700', letterSpacing: '0.5px' }}>BIBILHIN PA</div>
        </div>
      </div>

      {/* Quick Market Preset Chips */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          ⚡ 1-Tap Quick Add Market Presets:
        </div>
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '6px', scrollbarWidth: 'none' }}>
          {MARKET_PRESETS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => addPreset(p)}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                border: '1px solid rgba(244,114,182,0.3)',
                background: 'var(--card-bg)',
                color: 'var(--text)',
                fontSize: '0.75rem',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}
            >
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs & Actions */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', overflowX: 'auto', paddingBottom: '4px', alignItems: 'center' }}>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.78rem', whiteSpace: 'nowrap',
              background: filter === cat ? 'var(--primary)' : 'var(--card-bg)',
              color: filter === cat ? '#fff' : 'var(--text-muted)',
              boxShadow: filter === cat ? '0 3px 10px rgba(244,114,182,0.3)' : 'none',
              transition: 'all 0.2s'
            }}
          >
            {cat}
          </button>
        ))}

        {checkedCount > 0 && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setIsConvertingExpense(v => !v)}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '0.76rem',
                whiteSpace: 'nowrap',
                background: '#dcfce7',
                color: '#15803d'
              }}
            >
              💸 Add to Expenses
            </button>
            <button
              onClick={clearChecked}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.76rem',
                whiteSpace: 'nowrap',
                background: '#fee2e2',
                color: '#ef4444'
              }}
            >
              🧹 Clear
            </button>
          </div>
        )}
      </div>

      {/* Date-specific Quick Filter Chips */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', overflowX: 'auto', alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: '800', color: 'var(--text-muted)' }}>Date Filter:</span>
        {[
          { id: 'All', label: 'All Dates' },
          { id: 'Urgent', label: '⚡ Urgent / Bukas' },
          { id: 'ThisWeek', label: '🗓️ Has Target Date' }
        ].map(df => (
          <button
            key={df.id}
            onClick={() => setDateViewFilter(df.id)}
            style={{
              padding: '4px 10px',
              borderRadius: '12px',
              border: dateViewFilter === df.id ? '1.5px solid var(--primary)' : '1px solid var(--border)',
              background: dateViewFilter === df.id ? 'rgba(244,114,182,0.12)' : 'var(--card-bg)',
              color: dateViewFilter === df.id ? 'var(--primary)' : 'var(--text-muted)',
              fontSize: '0.72rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            {df.label}
          </button>
        ))}
      </div>

      {/* Convert to Expense Drawer */}
      {isConvertingExpense && (
        <div style={{
          background: '#f0fdf4',
          border: '1.5px solid #86efac',
          borderRadius: '18px',
          padding: '16px',
          marginBottom: '16px',
          boxShadow: '0 4px 14px rgba(34,197,94,0.12)'
        }}>
          <h4 style={{ margin: '0 0 6px 0', fontSize: '0.92rem', color: '#166534', fontWeight: '800' }}>
            💸 Convert {checkedCount} Bought Item(s) to Sales Expense
          </h4>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.78rem', color: '#15803d' }}>
            Enter the total amount you spent at the market. This will automatically be logged in Sales Tracker under Expenses!
          </p>
          <div className="shopping-expense-controls" style={{ display: 'flex', gap: '8px' }}>
            <div className="shopping-expense-amount" style={{ position: 'relative', flex: 1, minWidth: 0 }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: '800', color: '#15803d' }}>₱</span>
              <input
                type="number"
                value={expenseAmount}
                disabled={isSavingExpense}
                onChange={e => setExpenseAmount(e.target.value)}
                placeholder="Total Spent (e.g. 1500)"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px 10px 28px',
                  borderRadius: '10px',
                  border: '1.5px solid #86efac',
                  fontSize: '0.88rem',
                  fontWeight: '800',
                  background: '#fff',
                  color: '#166534',
                  outline: 'none'
                }}
              />
            </div>
            <button
              onClick={handlePushToExpenses}
              disabled={isSavingExpense}
              style={{
                padding: '10px 18px',
                background: '#16a34a',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: '800',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              {isSavingExpense ? 'Saving…' : '✓ Save to Expenses'}
            </button>
            <button
              onClick={() => setIsConvertingExpense(false)}
              style={{
                padding: '10px 14px',
                background: '#fff',
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.8rem',
                cursor: 'pointer',
                color: '#64748b'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Items List */}
      <div style={{
        background: 'var(--card-bg)',
        borderRadius: '22px',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        marginBottom: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)'
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🛒</div>
            <div style={{ fontWeight: '800', fontSize: '0.95rem', color: 'var(--text)' }}>Walang laman ang shopping list!</div>
            <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
              I-click ang "Auto-Fill from Orders" o "+ Add Custom Item" para maglagay ng bibilhin.
            </div>
          </div>
        ) : (
          filtered.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => toggle(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '14px 18px',
                borderBottom: idx < filtered.length - 1 ? '1px solid var(--border)' : 'none',
                background: item.checked ? 'rgba(16,185,129,0.05)' : 'transparent',
                transition: 'background 0.2s',
                cursor: 'pointer'
              }}
            >
              {/* Checkbox */}
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '9px',
                  border: `2px solid ${item.checked ? '#10b981' : 'var(--border)'}`,
                  background: item.checked ? '#10b981' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.2s',
                  color: '#fff',
                  fontSize: '0.9rem',
                  fontWeight: '900'
                }}
              >
                {item.checked ? '✓' : ''}
              </div>

              {/* Item Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontWeight: '800',
                  fontSize: '0.92rem',
                  color: item.checked ? 'var(--text-muted)' : 'var(--text)',
                  textDecoration: item.checked ? 'line-through' : 'none',
                  opacity: item.checked ? 0.6 : 1,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {item.name}
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '3px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {item.qty && (
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: '700' }}>
                      Qty: {item.qty}
                    </span>
                  )}
                  {item.neededDate && (
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      background: '#fef3c7',
                      color: '#b45309',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}>
                      <span>📅</span>
                      <span>{item.neededDate}</span>
                    </span>
                  )}
                  <span style={{
                    fontSize: '0.68rem',
                    fontWeight: '800',
                    padding: '2px 8px',
                    borderRadius: '20px',
                    background: item.category === 'Flowers' ? 'rgba(244,114,182,0.15)' :
                      item.category === 'Packaging' ? 'rgba(59,130,246,0.12)' :
                      item.category === 'Supplies' ? 'rgba(245,158,11,0.12)' : 'rgba(107,114,128,0.12)',
                    color: item.category === 'Flowers' ? '#be185d' :
                      item.category === 'Packaging' ? '#1d4ed8' :
                      item.category === 'Supplies' ? '#b45309' : '#4b5563'
                  }}>
                    {item.category}
                  </span>
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={(e) => { e.stopPropagation(); deleteItem(item.id); }}
                style={{
                  padding: '6px 8px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#ef4444',
                  fontSize: '0.9rem',
                  opacity: 0.6,
                  flexShrink: 0
                }}
                title="Remove"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>

      {/* Add Custom Item Form */}
      {isAdding ? (
        <div style={{
          background: 'var(--card-bg)',
          borderRadius: '20px',
          border: '1.5px solid var(--primary)',
          padding: '16px',
          boxShadow: '0 4px 20px rgba(244,114,182,0.1)',
          marginBottom: '14px'
        }}>
          <div style={{ fontWeight: '800', fontSize: '0.9rem', color: 'var(--primary)', marginBottom: '12px' }}>
            ➕ Add Item to Shopping List
          </div>
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="Item name (e.g. Red Ecuadorian Roses, Baby Pink Ribbons)"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              marginBottom: '10px',
              padding: '11px 12px',
              borderRadius: '10px',
              border: '1.5px solid var(--border)',
              fontSize: '0.85rem',
              background: 'var(--bg)',
              color: 'var(--text)',
              outline: 'none'
            }}
            autoFocus
            onKeyDown={e => e.key === 'Enter' && addItem()}
          />
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <input
              value={newQty}
              onChange={e => setNewQty(e.target.value)}
              placeholder="Quantity (e.g. 2 bundles)"
              style={{
                flex: 1,
                padding: '11px 12px',
                borderRadius: '10px',
                border: '1.5px solid var(--border)',
                fontSize: '0.82rem',
                background: 'var(--bg)',
                color: 'var(--text)',
                outline: 'none'
              }}
            />
            <input
              value={newNeededDate}
              onChange={e => setNewNeededDate(e.target.value)}
              placeholder="Needed Date (e.g. Bukas, Sep 14)"
              style={{
                flex: 1,
                padding: '11px 12px',
                borderRadius: '10px',
                border: '1.5px solid var(--border)',
                fontSize: '0.82rem',
                background: 'var(--bg)',
                color: 'var(--text)',
                outline: 'none'
              }}
            />
            <select
              value={newCat}
              onChange={e => setNewCat(e.target.value)}
              style={{
                flex: 1,
                padding: '11px 8px',
                borderRadius: '10px',
                border: '1.5px solid var(--border)',
                fontSize: '0.82rem',
                background: 'var(--bg)',
                color: 'var(--text)',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={addItem}
              style={{
                flex: 1,
                padding: '11px',
                background: 'var(--primary)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '800',
                fontSize: '0.85rem',
                cursor: 'pointer'
              }}
            >
              ✓ Add to List
            </button>
            <button
              onClick={() => { setIsAdding(false); setNewName(''); setNewQty(''); setNewNeededDate(''); }}
              style={{
                padding: '11px 18px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.82rem',
                cursor: 'pointer',
                color: 'var(--text-muted)'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          style={{
            width: '100%',
            padding: '14px',
            border: '2px dashed var(--primary)',
            borderRadius: '16px',
            background: 'rgba(244,114,182,0.04)',
            color: 'var(--primary)',
            fontWeight: '800',
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 0.2s'
          }}
        >
          ➕ Add Custom Item
        </button>
      )}
    </fieldset>
  );
}
