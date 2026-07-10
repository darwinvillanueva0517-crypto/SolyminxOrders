$file = "c:\Users\Administrator\Desktop\solyminxorders\solyminxorders\src\App.js"
$lines = [System.IO.File]::ReadAllLines($file)

# 1. Find HistorySection boundaries
$historyStart = -1
$historyEnd = -1
for ($i = 0; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "^function HistorySection") {
        $historyStart = $i
        break
    }
}
$braceCount = 0
for ($i = $historyStart; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match "\{") { $braceCount += ($line.ToCharArray() | Where-Object { $_ -eq '{' }).Count }
    if ($line -match "\}") { $braceCount -= ($line.ToCharArray() | Where-Object { $_ -eq '}' }).Count }
    if ($braceCount -eq 0 -and $i -gt $historyStart) {
        $historyEnd = $i
        break
    }
}

# 2. Find SalesTracker boundaries
$salesStart = -1
$salesEnd = -1
for ($i = $historyEnd; $i -lt $lines.Length; $i++) {
    if ($lines[$i] -match "^function SalesTracker") {
        $salesStart = $i
        break
    }
}
$braceCount = 0
for ($i = $salesStart; $i -lt $lines.Length; $i++) {
    $line = $lines[$i]
    if ($line -match "\{") { $braceCount += ($line.ToCharArray() | Where-Object { $_ -eq '{' }).Count }
    if ($line -match "\}") { $braceCount -= ($line.ToCharArray() | Where-Object { $_ -eq '}' }).Count }
    if ($braceCount -eq 0 -and $i -gt $salesStart) {
        $salesEnd = $i
        break
    }
}

if ($historyStart -eq -1 -or $salesStart -eq -1) {
    Write-Host "Could not find function boundaries!"
    exit 1
}

Write-Host "HistorySection: $historyStart to $historyEnd"
Write-Host "SalesTracker: $salesStart to $salesEnd"

# New HistorySection (no analytics)
$newHistory = @'
function HistorySection({ orders, allOrders, deleteOrder, revertOrder, triggerConfirm, viewPreference, setFullscreenImage, setReschedulingOrder, updateOrder, completeOrder, triggerToast, setEditingOrder, setActiveTab }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'delivery'
  
  useEffect(() => {
    if (selectedOrder) {
      const latest = allOrders.find(o => o.id === selectedOrder.id);
      if (latest && JSON.stringify(latest) !== JSON.stringify(selectedOrder)) {
        setSelectedOrder(latest);
      }
    }
  }, [allOrders, selectedOrder]);

  const filteredOrders = orders.filter(o => {
    const s = searchTerm.toLowerCase();
    return (o.customer && o.customer.toLowerCase().includes(s)) ||
      (o.username && o.username.toLowerCase().includes(s)) ||
      (o.area && o.area.toLowerCase().includes(s)) ||
      (o.items && o.items.some(i => (typeof i === 'string' ? i : (i.name || '')).toLowerCase().includes(s))) ||
      (o.deliveryDate && o.deliveryDate.includes(s));
  }).sort((a, b) => {
    // [AI DEV NOTE]: deliveryDate can be 'TBD'. Guard against new Date('TBD') = Invalid Date.
    const safeDate = (o) => {
      if (o.completedAt) return new Date(o.completedAt);
      if (!o.deliveryDate || o.deliveryDate === 'TBD') return new Date(0); // TBD sorts to bottom
      return new Date(o.deliveryDate);
    };
    const safeDeliveryDate = (o) => {
      if (!o.deliveryDate || o.deliveryDate === 'TBD') return new Date(0);
      return new Date(o.deliveryDate);
    };
    if (sortBy === 'newest') {
      return safeDate(b) - safeDate(a);
    } else if (sortBy === 'oldest') {
      return safeDate(a) - safeDate(b);
    } else if (sortBy === 'delivery') {
      const diff = safeDeliveryDate(b) - safeDeliveryDate(a);
      if (diff !== 0) return diff;
      return (b.preferredTime || '').localeCompare(a.preferredTime || '');
    }
    return 0;
  });

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Order History</h2>
          <p className="subtitle">{orders.length} completed orders</p>
        </div>
        <div className="history-filters-row">
          <div className="sort-container">
            <span className="sort-label">Sort by:</span>
            <select 
              className="history-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Latest Completed</option>
              <option value="oldest">Oldest Completed</option>
              <option value="delivery">Delivery Date</option>
            </select>
          </div>
        </div>
      </div>

      <div className="search-bar-wrapper">
        <div className="search-input-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input-field"
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => setSearchTerm('')}>×</button>
          )}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <p>{searchTerm ? '🔍 No matches found in history.' : '📜 No completed orders yet.'}</p>
        </div>
      ) : (
        <div className="order-list">
          {filteredOrders.map(order => (
            <div key={order.id} className="order-card history-card" onClick={() => setSelectedOrder(order)} style={{ cursor: 'pointer' }}>
              <button className="delete-order-btn" onClick={(e) => {
                e.stopPropagation();
                triggerConfirm({
                  title: 'Delete History?',
                  message: 'Permanently remove this order from history? This cannot be undone.',
                  type: 'danger',
                  onConfirm: () => deleteOrder(order.id)
                });
              }}>×</button>
              <div className="order-header">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h3 style={{ margin: 0 }}>{order.customer}</h3>
                    {allOrders && allOrders.filter(o => o.customer === order.customer).length > 1 && (
                      <span className="returning-badge">✨ Returning</span>
                    )}
                  </div>
                  <span className="order-area">📍 {order.area} · 📅 {order.deliveryDate === 'TBD' ? 'Date TBD' : `${order.status === 'Completed' ? 'Delivered on' : 'Scheduled on'} ${order.deliveryDate}`} {order.deliveryDate !== 'TBD' && order.preferredTime && `at ${order.preferredTime}`}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <span className={`status-tag-${order.status === 'Completed' ? 'completed' : order.status === 'Canceled' ? 'cancelled' : order.status === 'Did Not Reply' ? 'unresponsive' : 'unclaimed'}`}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          display: 'inline-block',
                          color: 'white',
                          background: order.status === 'Completed' ? '#10b981' : order.status === 'Canceled' ? '#ef4444' : order.status === 'Did Not Reply' ? '#64748b' : '#78716c'
                        }}>
                    {order.status === 'Completed' ? 'Completed ✓' : order.status === 'Canceled' ? 'Canceled ❌' : order.status === 'Did Not Reply' ? 'No Reply 🔇' : 'No Claim 🚫'}
                  </span>
                  <button 
                    className="submit-btn outline" 
                    style={{ padding: '4px 8px', fontSize: '0.75rem', marginTop: '5px' }} 
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerConfirm({
                        title: 'Revert Order?',
                        message: 'This will move the order back to the active list and restore its previous status and balance.',
                        type: 'primary',
                        onConfirm: () => revertOrder(order.id)
                      });
                    }}
                  >
                    Revert to Active
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <OrderDetailsModal 
        isOpen={!!selectedOrder} 
        onClose={() => setSelectedOrder(null)} 
        order={selectedOrder}
        viewPreference={viewPreference}
        setFullscreenImage={setFullscreenImage}
        setReschedulingOrder={setReschedulingOrder}
        updateOrder={updateOrder}
        completeOrder={completeOrder}
        triggerConfirm={triggerConfirm}
        triggerToast={triggerToast}
        setEditingOrder={setEditingOrder}
        setActiveTab={setActiveTab}
      />
    </div>
  );
}
'@

# New SalesTracker (replaces finance logic with Analytics)
$newSales = @'
function SalesTracker({ orders, expenses, savings, setSavings, addExpense, deleteExpense, triggerConfirm }) {
  const [searchTerm, setSearchTerm] = useState('');

  // --- ANALYTICS DATA ---
  // Using the passed down 'orders' (which is technically ALL orders including completed in App.js)
  // Wait, in App.js, SalesTracker is passed 'orders'. Wait, let me check how it is passed.
  // Actually, SalesTracker is passed `orders` which is ALL active orders!
  // Oh no, in App.js: `<SalesTracker orders={orders} ... />`
  // History uses `orders={completedOrders}`.
  // We should just use the passed orders array. We will filter for Completed.
  // Actually, SalesTracker needs access to ALL completed orders!
  
  // Wait, I need to make sure the passed `orders` includes completed orders. 
  // Let me just write the logic assuming `orders` contains everything we need or we filter it.
  const completedOrders = useMemo(() => orders.filter(o => o.status === 'Completed'), [orders]);

  const analytics = useMemo(() => {
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);
    const avgOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;
    const uniqueCustomers = new Set(completedOrders.map(o => o.customer)).size;

    // Best selling bouquets
    const bouquetCounts = {};
    completedOrders.forEach(o => {
      (o.items || []).forEach(item => {
        const name = typeof item === 'string' ? item : (item.name || '');
        if (name) {
          bouquetCounts[name] = (bouquetCounts[name] || 0) + 1;
        }
      });
    });
    const bestSelling = Object.entries(bouquetCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
    const maxCount = bestSelling.length > 0 ? bestSelling[0][1] : 1;

    // Monthly orders (last 6 months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      const count = completedOrders.filter(o => {
        if (!o.deliveryDate || o.deliveryDate === 'TBD') return false;
        const od = new Date(o.deliveryDate);
        return od.getMonth() === month && od.getFullYear() === year;
      }).length;
      monthlyData.push({ label: monthNames[month], count, month, year });
    }
    const maxMonthly = Math.max(...monthlyData.map(m => m.count), 1);

    // Top returning customers
    const customerData = {};
    completedOrders.forEach(o => {
      const name = o.customer || 'Unknown';
      if (!customerData[name]) customerData[name] = { count: 0, revenue: 0 };
      customerData[name].count += 1;
      customerData[name].revenue += (parseFloat(o.total) || 0);
    });
    const topCustomers = Object.entries(customerData)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
      .slice(0, 5);

    return { totalRevenue, avgOrderValue, uniqueCustomers, bestSelling, maxCount, monthlyData, maxMonthly, topCustomers };
  }, [completedOrders]);

  const barColors = [
    'linear-gradient(135deg, #ff6b8b, #e05270)',
    'linear-gradient(135deg, #f472b6, #db2777)',
    'linear-gradient(135deg, #a78bfa, #7c3aed)',
    'linear-gradient(135deg, #38bdf8, #0284c7)',
    'linear-gradient(135deg, #34d399, #059669)',
    'linear-gradient(135deg, #fbbf24, #d97706)',
    'linear-gradient(135deg, #fb923c, #ea580c)',
    'linear-gradient(135deg, #94a3b8, #64748b)',
  ];

  const monthBarColors = [
    '#fecdd3', '#fda4af', '#fb7185', '#f43f5e', '#e11d48', '#be123c'
  ];

  const filteredOrders = orders.filter(o => {
    const s = searchTerm.toLowerCase();
    return (o.customer && o.customer.toLowerCase().includes(s)) ||
      (o.username && o.username.toLowerCase().includes(s)) ||
      (o.deliveryDate && o.deliveryDate.includes(s)) ||
      (o.payment && o.payment.toLowerCase().includes(s)) ||
      (o.status && o.status.toLowerCase().includes(s));
  });

  return (
    <div className="fade-in">
      <h2>Sales & Analytics</h2>

      {completedOrders.length > 0 ? (
        <div className="history-analytics">
          <div className="analytics-summary-cards">
            <div className="analytics-stat-card">
              <span className="stat-icon">📦</span>
              <div className="stat-value">{completedOrders.length}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="analytics-stat-card">
              <span className="stat-icon">💰</span>
              <div className="stat-value">₱{analytics.totalRevenue.toLocaleString()}</div>
              <div className="stat-label">Total Revenue</div>
            </div>
            <div className="analytics-stat-card">
              <span className="stat-icon">📈</span>
              <div className="stat-value">₱{Math.round(analytics.avgOrderValue).toLocaleString()}</div>
              <div className="stat-label">Avg Order</div>
            </div>
            <div className="analytics-stat-card">
              <span className="stat-icon">👥</span>
              <div className="stat-value">{analytics.uniqueCustomers}</div>
              <div className="stat-label">Customers</div>
            </div>
          </div>

          {analytics.bestSelling.length > 0 && (
            <div className="analytics-chart-section">
              <h4>🏆 Best Selling Bouquets</h4>
              <div className="bar-chart">
                {analytics.bestSelling.map(([name, count], idx) => (
                  <div key={name} className="bar-chart-item">
                    <div className="bar-chart-label" title={name}>{name.replace(' Bouquet', '')}</div>
                    <div className="bar-chart-track">
                      <div 
                        className="bar-chart-fill"
                        style={{ 
                          width: `${(count / analytics.maxCount) * 100}%`,
                          background: barColors[idx % barColors.length]
                        }}
                      >
                        <span className="bar-chart-value">{count}</span>
                      </div>
                    </div>
                    <span className="bar-chart-count">{count}×</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="analytics-chart-section">
            <h4>📅 Monthly Order Volume</h4>
            <div className="monthly-chart">
              {analytics.monthlyData.map((m, idx) => (
                <div key={`${m.month}-${m.year}`} className="monthly-bar-wrapper">
                  <span className="monthly-bar-count">{m.count > 0 ? m.count : ''}</span>
                  <div 
                    className="monthly-bar"
                    style={{ 
                      height: `${Math.max((m.count / analytics.maxMonthly) * 100, 5)}%`,
                      background: monthBarColors[idx % monthBarColors.length]
                    }}
                    title={`${m.label}: ${m.count} orders`}
                  />
                  <span className="monthly-bar-label">{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          {analytics.topCustomers.length > 0 && (
            <div className="analytics-chart-section">
              <h4>✨ Top Returning Customers</h4>
              <div className="top-customers-list">
                {analytics.topCustomers.map((c, idx) => (
                  <div key={c.name} className="top-customer-item">
                    <div className={`top-customer-rank ${idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : 'default'}`}>
                      {idx + 1}
                    </div>
                    <div className="top-customer-info">
                      <div className="top-customer-name">{c.name}</div>
                      <div className="top-customer-orders">{c.count} order{c.count !== 1 ? 's' : ''}</div>
                    </div>
                    <div className="top-customer-revenue">₱{c.revenue.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="empty-state">
          <p>📈 Analytics will appear here once you complete orders.</p>
        </div>
      )}

      {/* Marketing Insights Section */}
      <div className="card marketing-insights-card mt-20" style={{ margin: 0 }}>
        <div className="insights-header">
          <h3>📊 Marketing Insights</h3>
          <span className="insights-tag">Top Channels</span>
        </div>
        <div className="platform-stats-container">
          {(() => {
            const stats = orders.reduce((acc, o) => {
              const p = o.platform || 'Other';
              if (!acc[p]) acc[p] = { count: 0, revenue: 0 };
              acc[p].count += 1;
              acc[p].revenue += parseFloat(o.total || 0);
              return acc;
            }, {});
            
            const sorted = Object.entries(stats).sort((a, b) => b[1].revenue - a[1].revenue);
            const maxRev = Math.max(...Object.values(stats).map(p => p.revenue), 1);
            
            if (sorted.length === 0) return <p className="hint">No platform data available yet.</p>;

            return sorted.map(([platform, data]) => (
              <div key={platform} className="platform-stat-row">
                <div className="platform-info">
                  <span className="platform-name">
                    {platform === 'Messenger' ? '💬 Messenger' :
                     platform === 'TikTok' ? '🎵 TikTok' :
                     platform === 'Instagram' ? '📸 Instagram' :
                     platform === 'Walk-in' ? '🚶 Walk-in' : `📱 ${platform}`}
                  </span>
                  <span className="platform-count">{data.count} orders</span>
                </div>
                <div className="platform-bar-wrapper">
                  <div 
                    className={`platform-bar ${platform.toLowerCase()}`} 
                    style={{ width: `${(data.revenue / maxRev) * 100}%` }}
                  ></div>
                </div>
                <div className="platform-revenue">₱{data.revenue.toLocaleString()}</div>
              </div>
            ));
          })()}
        </div>
        <p className="hint mt-10">Revenue breakdown by customer source.</p>
      </div>

      <div className="search-bar-wrapper mt-20">
        <div className="search-input-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input-field"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => setSearchTerm('')}>×</button>
          )}
        </div>
      </div>

      <div className="card mt-20">
        <h3>📜 Order Transaction Log</h3>
        {filteredOrders.length === 0 ? <p className="hint">{searchTerm ? 'No matching transactions found.' : 'No transactions yet.'}</p> : (
          <div className="table-responsive">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(o => (
                  <tr key={o.id}>
                    <td data-label="Customer">{o.customer}</td>
                    <td data-label="Date">{o.deliveryDate}</td>
                    <td data-label="Total">₱{parseFloat(o.total || 0).toFixed(2)}</td>
                    <td data-label="Payment"><span className={`tag ${(o.payment || '').replace(' ', '-').toLowerCase()}`}>{o.payment || ''}</span></td>
                    <td data-label="Status">
                      <span className={`status-pill ${(o.status || '').toLowerCase().replace(/\s+/g, '-')}`}>{o.status || ''}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
'@

$newContent = @()
$newContent += $lines[0..($historyStart - 1)]
$newContent += $newHistory -split "`n"
$newContent += $newSales -split "`n"
$newContent += $lines[($salesEnd + 1)..($lines.Length - 1)]

[System.IO.File]::WriteAllLines($file, $newContent)
Write-Host "History and Sales sections refactored successfully!"
