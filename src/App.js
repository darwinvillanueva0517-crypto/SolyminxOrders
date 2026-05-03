import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import imageCompression from 'browser-image-compression';
import { collection, onSnapshot, doc, setDoc, deleteDoc, updateDoc, addDoc, getDoc, query, where, deleteField } from "firebase/firestore";
import { signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { db, auth, googleProvider } from "./firebase";

const bouquetImages = {
  "Mallows Bouquet (1)": "Mallows bouquet (1).jfif",
  "Mallows Bouquet (2)": "Mallows Bouquet (2).jfif",
  "Mochi Bouquet (1)": "Mochi Bouquet (1).jfif",
  "Mochi Bouquet (2)": "Mochi Bouquet (2).jfif",
  "Mochi Bouquet (3)": "Mochi Bouquet (3).jfif",
  "Mochi Bouquet (4)": "Mochi Bouquet (4).jfif",
  "Mochi Bouquet (5)": "Mochi Bouquet (5).jfif",
  "Mochi Bouquet (6)": "Mochi bouquet (6).jfif",
  "Munchkin Bouquet (1)": "Munchkin Bouquet (1).jfif",
  "Munchkin Bouquet (2)": "Munchkin bouquet (2).jfif",
  "Munchkin Bouquet (3)": "Munchkin Bouquet (3).jfif",
  "Munchkin Bouquet (4)": "Munchkin bouquet (4).jfif",
  "Munchkin Bouquet (5)": "Munchkin Bouquet (5).jfif",
  "Munchkin Bouquet (6)": "Munchkin Bouquet (6).jfif",
  "Munchkin Bouquet (7)": "Munchkin Bouquet (7).jfif",
  "Munchkin Bouquet (8)": "Munchkin Bouquet (8).jfif",
  "Munchkin Bouquet (9)": "Munchkin Bouquet (9).jfif",
  "Nala Bouquet": "Nala bouquet.jfif",
  "Nami Bouquet (1)": "Nami Bouquet (1).jfif",
  "Nami Bouquet (2)": "Nami Bouquet (2).jfif",
  "Nami Bouquet (3)": "Nami Bouquet (3).jfif",
  "Nami Bouquet (4)": "Nami Bouquet (4).jfif",
  "Nami Bouquet (5)": "Nami Bouquet (5).jfif",
  "Nami Bouquet (6)": "Nami Bouquet (6).jfif",
  "Nami Bouquet (7)": "Nami Bouquet (7).jfif",
  "Soft Thumbelina Bouquet (1)": "Soft Thumbelina Bouquet (1).jfif",
  "Soft Thumbelina Bouquet (2)": "Soft Thumbelina bouquet (2).jfif",
  "Soft Thumbelina Bouquet (3)": "Soft Thumbelina bouquet (3).jfif",
  "Soft Thumbelina Bouquet (4)": "Soft Thumbelina Bouquet (4).jfif",
  "Veto (1)": "Veto (1).jfif",
  "Veto (2)": "Veto (2.jfif",
  "Veto (3)": "Veto (3.jfif",
  "Veto (4)": "Veto (4).jfif",
  "Spring Thumbelina Bouquet (1)": "Spring Thumbelina bouquet (1).jfif"
};

const bouquetPrices = {
  "Soft Thumbelina Bouquet (1)": 500,
  "Soft Thumbelina Bouquet (2)": 600,
  "Soft Thumbelina Bouquet (3)": 1000,
  "Soft Thumbelina Bouquet (4)": 1200,
  "Veto (1)": 300,
  "Veto (2)": 400,
  "Veto (3)": 600,
  "Veto (4)": 1000,
  "Munchkin Bouquet (1)": 350,
  "Munchkin Bouquet (2)": 500,
  "Munchkin Bouquet (3)": 600,
  "Munchkin Bouquet (4)": 600,
  "Munchkin Bouquet (5)": 600,
  "Munchkin Bouquet (6)": 600,
  "Munchkin Bouquet (7)": 1200,
  "Munchkin Bouquet (8)": 1500,
  "Munchkin Bouquet (9)": 1500,
  "Mallows Bouquet (1)": 500,
  "Mallows Bouquet (2)": 599,
  "Mochi Bouquet (1)": 250,
  "Mochi Bouquet (2)": 199,
  "Mochi Bouquet (3)": 500,
  "Mochi Bouquet (4)": 699,
  "Mochi Bouquet (5)": 799,
  "Mochi Bouquet (6)": 999,
  "Nala Bouquet": 999,
  "Nami Bouquet (1)": 999,
  "Nami Bouquet (2)": 1299,
  "Nami Bouquet (3)": 500,
  "Nami Bouquet (4)": 500,
  "Nami Bouquet (5)": 500,
  "Nami Bouquet (6)": 299,
  "Nami Bouquet (7)": 399,
  "Spring Thumbelina Bouquet (1)": 1000,
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [savings, setSavings] = useState({ current: 0, target: 5000 });
  const [editingOrder, setEditingOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login Error:", error);
      if (error.code !== 'auth/popup-closed-by-user') {
        alert("Login failed: " + error.message);
      }
    }
  };
  const logout = () => signOut(auth);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setExpenses([]);
      setSavings({ current: 0, target: 5000 });
      return;
    }

    const qOrders = query(collection(db, "orders"), where("uid", "==", user.uid));
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setOrders(ordersData);
    });

    const qExpenses = query(collection(db, "expenses"), where("uid", "==", user.uid));
    const unsubExpenses = onSnapshot(qExpenses, (snapshot) => {
      const expensesData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setExpenses(expensesData);
    });

    const unsubSavings = onSnapshot(doc(db, "settings", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setSavings(docSnap.data());
      } else {
        setDoc(doc(db, "settings", user.uid), { current: 1500, target: 5000, notes: {} });
      }
    });

    return () => {
      unsubOrders();
      unsubExpenses();
      unsubSavings();
    };
  }, [user]);



  const notifiedOrders = useRef(new Set());

  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const checkNotifications = () => {
      const now = new Date();
      const currentTodayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

      orders.forEach(o => {
        if (o.status === 'Pending Orders' && o.deliveryDate === currentTodayStr && o.preferredTime) {
          const [h, m] = o.preferredTime.split(':').map(Number);
          const orderTime = new Date();
          orderTime.setHours(h, m, 0, 0);

          const diffInMins = (orderTime - now) / (1000 * 60);

          // Trigger notification 30 minutes before
          if (diffInMins > 25 && diffInMins <= 30 && !notifiedOrders.current.has(o.id)) {
            new Notification(`🔔 Upcoming Order: ${o.customer}`, {
              body: `Delivery at ${formatTime(o.preferredTime)} to ${o.area}.`,
              icon: user.photoURL
            });
            notifiedOrders.current.add(o.id);
          }
        }
      });
    };

    const interval = setInterval(checkNotifications, 60000);
    return () => clearInterval(interval);
  }, [orders, user]);

  const getButtonClass = (tab) => `nav-button ${activeTab === tab ? 'active' : ''}`;

  const addOrder = async (newOrder) => {
    if (!user) return;
    try {
      const docRef = await addDoc(collection(db, "orders"), {
        ...newOrder,
        status: 'Pending Orders',
        createdAt: new Date().toISOString(),
        uid: user.uid
      });
      return docRef.id;
    } catch (e) {
      console.error("Error adding document: ", e);
      throw e; 
    }
  };

  const deleteOrder = async (id) => {
    if (window.confirm('Delete this order?')) {
      await deleteDoc(doc(db, "orders", id));
    }
  };

  const updateOrder = async (id, updates) => {
    await updateDoc(doc(db, "orders", id), updates);
  };

  const completeOrder = async (id) => {
    const orderSnap = await getDoc(doc(db, "orders", id));
    if (orderSnap.exists()) {
      const data = orderSnap.data();
      await updateDoc(doc(db, "orders", id), {
        status: 'Completed',
        balance: 0,
        payment: 'Fully Paid',
        previousBalance: data.balance,
        previousPayment: data.payment
      });
    }
  };

  const revertOrder = async (id) => {
    if (window.confirm('Are you sure you want to revert this order to Pending?')) {
      const orderSnap = await getDoc(doc(db, "orders", id));
      if (orderSnap.exists()) {
        const data = orderSnap.data();
        await updateDoc(doc(db, "orders", id), {
          status: 'Pending Orders',
          balance: data.previousBalance !== undefined ? data.previousBalance : 0,
          payment: data.previousPayment !== undefined ? data.previousPayment : 'Downpayment',
          previousBalance: null,
          previousPayment: null
        });
      }
    }
  };

  const addExpense = async (amount, description) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "expenses"), {
        amount: parseFloat(amount),
        description,
        date: new Date().toISOString(),
        uid: user.uid
      });
    } catch (e) {
      console.error("Error adding expense: ", e);
    }
  };

  const deleteExpense = async (id) => {
    if (window.confirm('Delete this expense?')) {
      await deleteDoc(doc(db, "expenses", id));
    }
  };

  const updateSavings = async (newSavings) => {
    if (!user) return;
    await setDoc(doc(db, "settings", user.uid), newSavings);
  };

  const saveCalendarNote = async (dateStr, text) => {
    if (!user) return;
    try {
      if (!text.trim()) {
        await setDoc(doc(db, "settings", user.uid), {
          notes: { [dateStr]: deleteField() }
        }, { merge: true });
      } else {
        await setDoc(doc(db, "settings", user.uid), {
          notes: { [dateStr]: text }
        }, { merge: true });
      }
    } catch (e) {
      console.error("Error saving calendar note: ", e);
      alert("Error saving note. Please try again.");
    }
  };

  if (loading) return (
    <div className="loading-screen">
      <div className="loading-spinner"></div>
      <p>Initializing Solyminx...</p>
    </div>
  );

  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-container">
          <div className="login-branding">
            <img src="/Logo.png" alt="Solyminx Logo" className="login-logo-img" />
            <h1 className="login-title">Solyminx</h1>
            <p className="login-tagline">Bloom your business with ease. 🌸</p>
            <div className="login-features">
              <div className="feature-item"><span>✨</span> Real-time Order Tracking</div>
              <div className="feature-item"><span>💰</span> Smart Sales Analytics</div>
              <div className="feature-item"><span>📋</span> Easy Inventory Management</div>
              <div className="feature-item"><span>📱</span> Multi-device Syncing</div>
            </div>
          </div>
          <div className="login-card fade-in">
            <h2>Welcome Back</h2>
            <p>Access your dashboard and manage your flower shop from anywhere.</p>
            <button className="google-login-btn" onClick={login}>
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" />
              Sign in with Google
            </button>
            <p className="login-footer">By signing in, you agree to manage your floral business efficiently.</p>
          </div>
        </div>
      </div>
    );
  }

  const getTabTitle = () => {
    switch(activeTab) {
      case 'home': return 'Home';
      case 'dashboard': return 'Orders';
      case 'orders': return 'New Order';
      case 'history': return 'History';
      case 'sales': return 'Sales & Finance';
      case 'calendar': return 'Calendar';
      case 'settings': return 'Settings';
      default: return 'Solyminx';
    }
  };

  return (
    <div className="app-container">
      <div className="mobile-header">
        <div className="mobile-user-info">
          <img src={user.photoURL} alt={user.displayName} className="mobile-avatar" />
          <div className="mobile-user-details">
            <p className="user-name">{user.displayName}</p>
            <p className="user-email">{user.email}</p>
          </div>
        </div>
        <h1>{getTabTitle()}</h1>
        <button className="mobile-settings" onClick={() => setActiveTab('settings')}>⚙️</button>
      </div>
      <div className="sidebar">
        <h1 className="desktop-title">Solyminx</h1>
        <div className="user-profile">
          <img src={user.photoURL} alt={user.displayName} />
          <div>
            <p className="user-name">{user.displayName}</p>
            <p className="user-email">{user.email}</p>
          </div>
        </div>
        <button className={getButtonClass('home')} onClick={() => setActiveTab('home')}>
          <span>🏠</span> Home
        </button>
        <button className={getButtonClass('dashboard')} onClick={() => setActiveTab('dashboard')}>
          <span>📋</span> Orders
        </button>
        <button className={getButtonClass('calendar')} onClick={() => setActiveTab('calendar')}>
          <span>📅</span> Calendar
        </button>

        <button className={getButtonClass('history')} onClick={() => setActiveTab('history')}>
          <span>📜</span> History
        </button>
        <button className={getButtonClass('sales')} onClick={() => setActiveTab('sales')}>
          <span>💰</span> Sales
        </button>

        <button className={`${getButtonClass('settings')} settings-nav`} onClick={() => setActiveTab('settings')} style={{ marginTop: 'auto' }}>
          <span>⚙️</span> Settings
        </button>
      </div>

      <div className="main-content">
        {activeTab === 'home' && <Home orders={orders} updateOrder={updateOrder} completeOrder={completeOrder} deleteOrder={deleteOrder} setActiveTab={setActiveTab} />}
        {activeTab === 'dashboard' && (
          <Dashboard
            orders={orders.filter(o => o.status !== 'Completed')}
            updateOrder={updateOrder}
            completeOrder={completeOrder}
            deleteOrder={deleteOrder}
            setActiveTab={setActiveTab}
            setEditingOrder={setEditingOrder}
          />
        )}
        {activeTab === 'orders' && (
          <OrderForm
            onAdd={addOrder}
            onUpdate={updateOrder}
            setActiveTab={setActiveTab}
            activeTab={activeTab}
            editingOrder={editingOrder}
            setEditingOrder={setEditingOrder}
          />
        )}
        {activeTab === 'history' && <HistorySection orders={orders.filter(o => o.status === 'Completed')} deleteOrder={deleteOrder} revertOrder={revertOrder} />}
        {activeTab === 'sales' && (
          <SalesTracker
            orders={orders}
            expenses={expenses}
            savings={savings}
            setSavings={updateSavings}
            addExpense={addExpense}
            deleteExpense={deleteExpense}
          />
        )}
        {activeTab === 'list' && <OrderTable orders={orders} updateOrder={updateOrder} deleteOrder={deleteOrder} />}
        {activeTab === 'calendar' && <ScheduleView orders={orders} updateOrder={updateOrder} calendarNotes={savings?.notes || {}} saveCalendarNote={saveCalendarNote} />}
        {activeTab === 'settings' && <SettingsSection user={user} logout={logout} savings={savings} setSavings={updateSavings} orders={orders} expenses={expenses} />}

      </div>
    </div>
  );
}

// --- Home Component (Landing Page) ---
function Home({ orders, updateOrder, completeOrder, deleteOrder, setActiveTab }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const pendingOrders = orders.filter(o => o.status === 'Pending Orders');
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const todaysOrders = orders.filter(o => o.deliveryDate === todayStr);

  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthSales = orders.filter(o => {
    if (o.status !== 'Completed') return false;
    const [y, m] = o.deliveryDate.split('-').map(Number);
    return y === currentYear && (m - 1) === currentMonth;
  });
  const bouquetsSoldThisMonth = monthSales.reduce((sum, o) => sum + (o.items?.length || 0), 0);
  const bouquetsSoldToday = todaysOrders.filter(o => o.status === 'Completed').reduce((sum, o) => sum + (o.items?.length || 0), 0);

  // This week (Mon - Sun)
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
  startOfWeek.setHours(0, 0, 0, 0);
  const bouquetsSoldThisWeek = orders
    .filter(o => o.status === 'Completed' && new Date(o.deliveryDate) >= startOfWeek)
    .reduce((sum, o) => sum + (o.items?.length || 0), 0);

  const sortedPending = [...pendingOrders].sort((a, b) => {
    const dateDiff = new Date(a.deliveryDate) - new Date(b.deliveryDate);
    if (dateDiff !== 0) return dateDiff;
    const timeA = a.preferredTime || "99:99";
    const timeB = b.preferredTime || "99:99";
    return timeA.localeCompare(timeB);
  });
  const nextOrder = sortedPending.length > 0 ? sortedPending[0] : null;
  const nextOrderDate = nextOrder ? nextOrder.deliveryDate : null;
  const nextOrderTime = nextOrder ? nextOrder.preferredTime : null;

  return (
    <div className="fade-in home-container">
      <div className="home-hero">
        <div>
          <h2>Welcome Back! 🌸</h2>
          <p className="subtitle">Here's your schedule and business overview.</p>
        </div>
      </div>

      {/* TODAY'S ORDERS - Big Featured Card */}
      <div className="featured-stat-container mb-20" onClick={() => setActiveTab('dashboard')} style={{ cursor: 'pointer' }}>
        <div className="stat-box featured" style={{ padding: '24px', borderRadius: '20px' }}>
          <span className="stat-label" style={{ fontSize: '0.7rem', letterSpacing: '2px', opacity: 0.85 }}>TODAY'S ORDERS</span>
          <span className="stat-value" style={{ fontSize: '3.5rem', lineHeight: 1.1 }}>{todaysOrders.length}</span>

          {/* Done / Left split bar */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', marginBottom: '10px' }}>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '10px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: '800' }}>{todaysOrders.filter(o => o.status === 'Completed').length}</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.85, letterSpacing: '1px', marginTop: '2px' }}>✅ DONE</div>
            </div>
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '10px 12px', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: '800' }}>{todaysOrders.filter(o => o.status !== 'Completed').length}</div>
              <div style={{ fontSize: '0.65rem', opacity: 0.85, letterSpacing: '1px', marginTop: '2px' }}>⏳ LEFT</div>
            </div>
          </div>

          {/* Today's Progress Bar */}
          <div style={{ marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.9, marginBottom: '5px' }}>
              <span>Daily Progress</span>
              <span>{todaysOrders.length > 0 ? Math.round((todaysOrders.filter(o => o.status === 'Completed').length / todaysOrders.length) * 100) : 0}%</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.2)', height: '8px', borderRadius: '10px', overflow: 'hidden' }}>
              <div style={{ 
                width: `${todaysOrders.length > 0 ? (todaysOrders.filter(o => o.status === 'Completed').length / todaysOrders.length) * 100 : 0}%`, 
                background: 'white', 
                height: '100%', 
                borderRadius: '10px',
                transition: 'width 0.5s ease-out',
                boxShadow: '0 0 10px rgba(255,255,255,0.5)'
              }}></div>
            </div>
          </div>

          {nextOrderDate && (
            <div style={{ fontSize: '0.78rem', opacity: 0.9, background: 'rgba(255,255,255,0.12)', borderRadius: '8px', padding: '6px 12px', display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
              📅 Next: <strong>{nextOrderDate === todayStr ? 'Today' : new Date(nextOrderDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</strong>
              {nextOrderTime && <span>· ⏰ {formatTime(nextOrderTime)}</span>}
            </div>
          )}
        </div>
      </div>

      {/* STATS ROW */}
      <div className="stats-row mb-30" style={{ marginTop: '16px' }}>
        {/* All Upcoming */}
        <div className="stat-box clickable" onClick={() => setActiveTab('calendar')} style={{ position: 'relative', overflow: 'hidden' }}>
          <span className="stat-label" style={{ fontSize: '0.65rem', letterSpacing: '1.5px' }}>ALL UPCOMING</span>
          <span className="stat-value amber" style={{ fontSize: '2.5rem' }}>{pendingOrders.length}</span>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>orders still pending</p>
          <div style={{ position: 'absolute', bottom: '10px', right: '12px', fontSize: '1.4rem', opacity: 0.12 }}>🗂️</div>
        </div>

        {/* Bouquets Sold */}
        <div className="stat-box">
          <span className="stat-label" style={{ fontSize: '0.65rem', letterSpacing: '1.5px' }}>BOUQUETS SOLD THIS:</span>
          <div className="dual-stat" style={{ marginTop: '8px' }}>
            <div className="stat-mini">
              <span className="mini-label">Day</span>
              <span className="stat-value blue" style={{ fontSize: '1.6rem' }}>{bouquetsSoldToday}</span>
            </div>
            <div className="stat-mini">
              <span className="mini-label">Week</span>
              <span className="stat-value green" style={{ fontSize: '1.6rem' }}>{bouquetsSoldThisWeek}</span>
            </div>
            <div className="stat-mini">
              <span className="mini-label">Month</span>
              <span className="stat-value" style={{ fontSize: '1.6rem', color: 'var(--primary)' }}>{bouquetsSoldThisMonth}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="timeline-section card mt-20">
        <h3>📅 Today's Timeline</h3>
        {todaysOrders.length === 0 ? (
          <div className="empty-timeline">
            <p>No orders scheduled for today yet. ✨</p>
          </div>
        ) : (
          <div className="timeline-wrapper">
            {todaysOrders
              .sort((a, b) => (a.preferredTime || '99:99').localeCompare(b.preferredTime || '99:99'))
              .map((o, idx) => (
                <div key={idx} className={`timeline-card ${o.status === 'Completed' ? 'completed' : ''}`} onClick={() => setSelectedOrder(o)} style={{ cursor: 'pointer' }}>
                  <div className="timeline-dot"></div>
                  <div className="timeline-time-col">
                    <span className="time">{o.preferredTime ? formatTime(o.preferredTime) : 'Anytime'}</span>
                  </div>
                  <div className="timeline-info-col">
                    <div className="customer-name">
                      <span className="customer-name-text">{o.customer}</span>
                      {o.username && <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'normal' }}> ({o.username})</span>}
                      {o.status === 'Completed' && (
                        <span className="done-badge">✓ Done</span>
                      )}
                    </div>
                    <div className="items-summary">{o.items?.join(', ')}</div>
                    <div className="area-label">📍 {o.area}</div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Timeline Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay fade-in" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order Details</h3>
              <button className="close-modal" onClick={() => setSelectedOrder(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="detail-row"><strong>Customer:</strong> {selectedOrder.customer}</div>
              {selectedOrder.username && (
                <div className="detail-row">
                  <strong>Username:</strong>{' '}
                  <span style={{ color: 'var(--primary)', fontWeight: '700' }}>@{selectedOrder.username}</span>
                </div>
              )}
              <div className="detail-row">
                <strong>Contacted via:</strong>{' '}
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: '#f0f4ff',
                  color: '#3b5998',
                  padding: '2px 10px',
                  borderRadius: '20px',
                  fontWeight: '700',
                  fontSize: '0.85rem'
                }}>
                  {selectedOrder.platform === 'Facebook' ? '📘' :
                   selectedOrder.platform === 'Instagram' ? '📸' :
                   selectedOrder.platform === 'Walk-in' ? '🚶' :
                   selectedOrder.platform === 'Shopee' ? '🛍️' :
                   selectedOrder.platform === 'TikTok' ? '🎵' : '💬'}
                  {' '}{selectedOrder.platform || 'Messenger'}
                </span>
              </div>
              {selectedOrder.contact && (
                <div className="detail-row"><strong>Contact #:</strong> {selectedOrder.contact}</div>
              )}

              <div className="detail-row"><strong>Area:</strong> {selectedOrder.area} {selectedOrder.landmark && `(${selectedOrder.landmark})`}</div>
              {selectedOrder.customDescription && (
                <div style={{ marginTop: '10px', padding: '10px', background: 'rgba(244,114,182,0.05)', border: '1px dashed var(--primary)', borderRadius: '10px', fontSize: '0.9rem' }}>
                  <strong>🎨 Flowers:</strong> {selectedOrder.customDescription}
                </div>
              )}
              <div className="detail-row"><strong>🚚 Delivery:</strong> {selectedOrder.deliveryMethod || 'Not specified'}</div>

              <div className="detail-row">
                <strong>Items:</strong>
                <ul style={{ paddingLeft: '20px', margin: '5px 0' }}>
                  {selectedOrder.items?.map((item, idx) => {
                    const imageFilename = bouquetImages[item];
                    return (
                      <li key={idx} style={{ marginBottom: '4px' }}>
                        {item}
                        {imageFilename && (
                          <div style={{ marginTop: '8px', marginBottom: '8px' }}>
                            <img 
                              src={`/flowers/${imageFilename}`} 
                              alt={item} 
                              style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '12px', cursor: 'pointer', border: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }} 
                              onClick={(e) => { e.stopPropagation(); setFullscreenImage(`/flowers/${imageFilename}`); }}
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="detail-row"><strong>Time:</strong> {selectedOrder.preferredTime ? formatTime(selectedOrder.preferredTime) : 'Anytime'}</div>
              {selectedOrder.notes && (
                <div style={{
                  marginTop: '12px',
                  padding: '12px 14px',
                  background: '#fffbeb',
                  border: '1.5px solid #fde68a',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  color: '#92400e',
                  lineHeight: '1.5'
                }}>
                  <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#b45309' }}>📝 Notes</strong>
                  {selectedOrder.notes}
                </div>
              )}
              <div className="detail-row"><strong>Payment:</strong> {selectedOrder.payment}</div>

              <div className="detail-row"><strong>Total:</strong> ₱{parseFloat(selectedOrder.total).toFixed(2)}</div>
              <div className="detail-row"><strong>Amount Received:</strong> ₱{parseFloat(selectedOrder.amountReceived || (selectedOrder.total - selectedOrder.balance) || 0).toFixed(2)}</div>
              <div className="detail-row"><strong>Balance:</strong> ₱{parseFloat(selectedOrder.balance).toFixed(2)}</div>
              {selectedOrder.message && <div className="detail-row"><strong>Message:</strong> "{selectedOrder.message}"</div>}

              {selectedOrder.referenceImage && (
                <div className="mt-20">
                  <strong>Reference Image:</strong>
                  <img 
                    src={selectedOrder.referenceImage} 
                    alt="Reference" 
                    style={{ width: '100%', borderRadius: '12px', marginTop: '10px', cursor: 'pointer' }} 
                    onClick={(e) => { e.stopPropagation(); setFullscreenImage(selectedOrder.referenceImage); }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer">
              {selectedOrder.status === 'Pending Orders' && (
                <button
                  className="submit-btn"
                  style={{ background: '#22c55e', color: 'white', marginRight: '10px' }}
                  onClick={() => {
                    completeOrder(selectedOrder.id);
                    setSelectedOrder(null);
                  }}
                >
                  ✓ Mark as Completed
                </button>
              )}
              <button className="submit-btn" style={{ background: '#f1f2f6', color: 'var(--text)' }} onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {fullscreenImage && (
        <div className="lightbox-overlay fade-in" onClick={() => setFullscreenImage(null)}>
          <button className="close-lightbox-btn" onClick={() => setFullscreenImage(null)}>×</button>
          <img src={fullscreenImage} alt="Fullscreen preview" className="lightbox-img" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

// --- Schedule View (Calendar) ---
function ScheduleView({ orders, updateOrder, calendarNotes = {}, saveCalendarNote }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Fix: Use local date instead of UTC to avoid "wrong day" issues
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [filter, setFilter] = useState('All');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [fullscreenImage, setFullscreenImage] = useState(null);
  const [dayNote, setDayNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Swipe handling
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

  const onTouchEndHandler = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) changeMonth(1);
    if (distance < -minSwipeDistance) changeMonth(-1);
  };

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const days = [];
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);

  // Fill in blank days
  for (let i = 0; i < startOffset; i++) days.push(null);
  // Fill in actual days
  for (let i = 1; i <= totalDays; i++) days.push(i);

  const getOrdersForDay = (day) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return orders.filter(o => o.deliveryDate === dateStr);
  };

  const selectedDayOrders = getOrdersForDay(parseInt(selectedDate.split('-')[2]));

  const handleDayClick = (day, dateStr) => {
    if (!day) return;
    setSelectedDate(dateStr);
    const existingNote = calendarNotes[dateStr];
    setDayNote(existingNote ? existingNote : '');
    setShowModal(true);
  };

  const changeMonth = (offset) => {
    const newDate = new Date(year, month + offset, 1);
    setCurrentDate(newDate);
  };

  return (
    <div className="fade-in schedule-container">
      <div className="schedule-header">
        <div className="schedule-header-top">
          <h2>Calendar</h2>
          <div className="month-nav">
            <button className="nav-arrow" onClick={() => changeMonth(-1)} title="Previous Month">‹</button>
            <h3>{monthNames[month]} {year}</h3>
            <button className="nav-arrow" onClick={() => changeMonth(1)} title="Next Month">›</button>
          </div>
        </div>
        <div className="filter-chips">
          {['All', 'Pending Orders', 'Completed', 'Unpaid'].map(f => (
            <button
              key={f}
              className={`filter-chip ${filter === f ? 'active' : filter !== 'All' ? 'inactive' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'Unpaid' ? '💰 Unpaid' : f}
            </button>
          ))}
        </div>
      </div>

      <div
        className="calendar-grid"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEndHandler}
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
          <div key={day} className="calendar-day-label">{day}</div>
        ))}
        {days.map((day, idx) => {
          const dayOrders = getOrdersForDay(day);
          const isToday = day === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
          const dateStr = day ? `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : null;
          const isSelected = selectedDate === dateStr;

          const hasMatching = filter === 'All' || dayOrders.some(o =>
            (filter === 'Pending Orders' && o.status === 'Pending Orders') ||
            (filter === 'Completed' && o.status === 'Completed') ||
            (filter === 'Unpaid' && o.balance > 0)
          );
          const isDimmedCell = filter !== 'All' && !hasMatching;

          return (
            <div
              key={idx}
              className={`calendar-cell ${!day ? 'empty' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isDimmedCell ? 'dimmed-cell' : ''}`}
              onClick={() => handleDayClick(day, dateStr)}
            >
              {day && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', position: 'relative' }}>
                    <span className="day-number">{day}</span>
                    {isToday && <span className="today-label">TODAY</span>}
                    {calendarNotes[dateStr] && (
                      <>
                        <div className="calendar-full-note">
                          📝 {calendarNotes[dateStr]}
                        </div>
                        <span className="calendar-note-icon">📝</span>
                      </>
                    )}
                  </div>
                  {dayOrders.length > 0 && (
                    <div className="day-indicators">
                      <span className="day-count-badge" style={{
                        color: dayOrders.every(o => o.status === 'Completed') ? '#22c55e' : 'var(--primary)',
                        background: dayOrders.every(o => o.status === 'Completed') ? 'rgba(34,197,94,0.12)' : 'rgba(244,114,182,0.12)',
                      }}>
                        {dayOrders.filter(o => o.status !== 'Completed').length > 0
                          ? `${dayOrders.filter(o => o.status !== 'Completed').length}↑`
                          : `✓${dayOrders.length}`}
                      </span>
                      {dayOrders.some(o => o.balance > 0) && <span className="unpaid-alert">💰</span>}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>


      {showModal && (
        <div className="day-modal-overlay fade-in" onClick={() => setShowModal(false)}>
          <div className="day-modal-content slide-up" onClick={e => e.stopPropagation()}>
            <div className="day-modal-header">
              <h4>Orders for {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</h4>
              <button className="close-modal-btn" onClick={() => setShowModal(false)}>×</button>
            </div>

            <div className="day-modal-body">
              <div className="day-note-section mb-20" style={{ background: '#fff', borderRadius: '12px', padding: '15px', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text)' }}>📝 Day Notes</label>
                  <button 
                    onClick={async () => {
                      setIsSavingNote(true);
                      await saveCalendarNote(selectedDate, dayNote);
                      setIsSavingNote(false);
                    }}
                    style={{ 
                      background: isSavingNote ? '#ccc' : 'var(--primary)', 
                      color: 'white', 
                      border: 'none', 
                      padding: '4px 12px', 
                      borderRadius: '8px', 
                      fontSize: '0.75rem',
                      cursor: 'pointer'
                    }}
                    disabled={isSavingNote}
                  >
                    {isSavingNote ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
                <textarea
                  value={dayNote}
                  onChange={e => setDayNote(e.target.value)}
                  placeholder="Add a reminder or note for this day..."
                  style={{ width: '100%', minHeight: '60px', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.9rem', resize: 'vertical' }}
                />
              </div>

              {selectedDayOrders.length === 0 ? (
                <p className="hint" style={{ fontSize: '1rem', color: 'var(--primary)', fontWeight: '600', textAlign: 'center', padding: '40px 20px' }}>✨ Open for Bookings! Perfect time to accept new orders.</p>
              ) : (
                <div className="scheduled-list">
                  {selectedDayOrders.map(o => {
                    const isExpanded = expandedOrderId === o.id;
                    const isDimmedCard = filter !== 'All' && !(
                      (filter === 'Pending Orders' && o.status === 'Pending Orders') ||
                      (filter === 'Completed' && o.status === 'Completed') ||
                      (filter === 'Unpaid' && o.balance > 0)
                    );

                    return (
                      <div key={o.id} className={`scheduled-item-card ${isDimmedCard ? 'dimmed-card' : ''}`} onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}>
                        <div className="scheduled-item-header">
                          <div className="item-info">
                            <span className="item-customer">{o.customer}</span>
                            <span className="item-flowers">💐 {o.items?.join(', ')}</span>
                          </div>
                          <div className="item-status" onClick={e => e.stopPropagation()}>
                            <span className={`status-pill ${o.status.toLowerCase().replace(/\s+/g, '-')}`} style={{ padding: '4px 8px', fontSize: '0.75rem' }}>
                              {o.status === 'Completed' ? '✓ Completed' : 'Pending'}
                            </span>
                          </div>
                        </div>
                        {isExpanded && (
                          <div className="scheduled-item-details fade-in">
                            <div className="detail-row"><span className="detail-label">Area:</span> {o.area} {o.landmark && <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>· {o.landmark}</span>}</div>
                            <div className="detail-row"><span className="detail-label">Contact:</span> {o.contact || 'N/A'}</div>
                            <div className="detail-row">
                              <span className="detail-label">Contacted via:</span>{' '}
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                background: '#f0f4ff',
                                color: '#3b5998',
                                padding: '2px 10px',
                                borderRadius: '20px',
                                fontWeight: '700',
                                fontSize: '0.85rem'
                              }}>
                                {o.platform === 'Facebook' ? '📘' :
                                 o.platform === 'Instagram' ? '📸' :
                                 o.platform === 'Walk-in' ? '🚶' :
                                 o.platform === 'Shopee' ? '🛍️' :
                                 o.platform === 'TikTok' ? '🎵' : '💬'}
                                {' '}{o.platform || 'Messenger'}
                              </span>
                            </div>
                            <div className="detail-row"><span className="detail-label">Preferred Time:</span> {o.preferredTime ? formatTime(o.preferredTime) : 'Anytime'}</div>
                            <div className="detail-row"><span className="detail-label">Balance:</span> ₱{parseFloat(o.balance).toFixed(2)} {o.balance > 0 && '⚠️'}</div>
                            <div className="detail-row"><span className="detail-label">Delivery Fee:</span> ₱{parseFloat(o.deliveryFee || 0).toFixed(2)}</div>
                            <div className="detail-row"><span className="detail-label">Placed:</span> {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'N/A'}</div>
                            {o.addOns && o.addOns !== 'None' && <div className="detail-row"><span className="detail-label">Add-ons:</span> {o.addOns}</div>}
                            {o.message && <div className="detail-quote">"{o.message}"</div>}
                            {o.customDescription && <div className="detail-row"><span className="detail-label">🎨 Flowers:</span> {o.customDescription}</div>}
                            {o.notes && (
                              <div className="detail-row" style={{ marginTop: '5px', padding: '8px', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a', color: '#92400e' }}>
                                <span className="detail-label">📝 Notes:</span> {o.notes}
                              </div>
                            )}
                            {o.referenceImage && (
                              <div className="detail-row mt-10" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                                <span className="detail-label" style={{ width: 'auto' }}>Client Reference Image:</span>
                                <img
                                  src={o.referenceImage}
                                  alt="Reference"
                                  className="reference-preview"
                                  onClick={(e) => { e.stopPropagation(); setFullscreenImage(o.referenceImage); }}
                                  style={{ cursor: 'pointer' }}
                                />
                              </div>
                            )}

                            {/* Catalogue Images Grid */}
                            {o.items?.some(item => bouquetImages[item]) && (
                              <div className="catalogue-images-grid">
                                {o.items.map((item, idx) => {
                                  const imgFilename = bouquetImages[item];
                                  if (!imgFilename) return null;
                                  return (
                                    <div key={idx} className="catalogue-item-preview">
                                      <img
                                        src={`/flowers/${imgFilename}`}
                                        alt={item}
                                        className="catalogue-preview-img"
                                        onClick={(e) => { e.stopPropagation(); setFullscreenImage(`/flowers/${imgFilename}`); }}
                                        style={{ cursor: 'pointer' }}
                                      />
                                      <span className="catalogue-item-name">{item}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {fullscreenImage && (
        <div className="lightbox-overlay fade-in" onClick={() => setFullscreenImage(null)}>
          <button className="close-lightbox-btn" onClick={() => setFullscreenImage(null)}>×</button>
          <img src={fullscreenImage} alt="Fullscreen preview" className="lightbox-img" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

// --- Dashboard ---
function Dashboard({ orders, updateOrder, completeOrder, deleteOrder, setActiveTab, setEditingOrder }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [fullscreenImage, setFullscreenImage] = useState(null);

  const sortedOrders = [...orders].sort((a, b) => {
    const dateA = new Date(a.deliveryDate);
    const dateB = new Date(b.deliveryDate);
    if (dateA - dateB !== 0) return dateA - dateB;

    // Secondary sort by preferredTime (24h format string)
    const timeA = a.preferredTime || "99:99"; // Put items without time at the end
    const timeB = b.preferredTime || "99:99";
    return timeA.localeCompare(timeB);
  });

  const filteredOrders = sortedOrders.filter(o => {
    const s = searchTerm.toLowerCase();
    return o.customer.toLowerCase().includes(s) ||
      (o.username && o.username.toLowerCase().includes(s)) ||
      (o.area && o.area.toLowerCase().includes(s)) ||
      (o.items && o.items.some(i => i.toLowerCase().includes(s))) ||
      (o.landmark && o.landmark.toLowerCase().includes(s)) ||
      (o.contact && o.contact.toLowerCase().includes(s)) ||
      (o.deliveryDate && o.deliveryDate.includes(s));
  });

  const pendingCount = sortedOrders.length;

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Active Orders</h2>
          <p className="subtitle">{pendingCount} orders in progress</p>
        </div>
        <button className="new-order-btn" onClick={() => setActiveTab('orders')}>+ New Order</button>
      </div>

      <div className="search-bar-wrapper">
        <div className="search-input-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input-field"
            placeholder="Search customers, items, or areas..."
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
          <p>{searchTerm ? '🔍 No matches found for your search.' : '🌸 All caught up! No active orders.'}</p>
        </div>
      ) : (
        <>
          <div className="order-list">
            {filteredOrders.map(order => (
              <div key={order.id} className="order-card" onClick={() => setSelectedOrder(order)} style={{ cursor: 'pointer' }}>
                <div className="order-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                      <h3 style={{ margin: 0 }}>{order.customer}</h3>
                      {order.payment === 'Fully Paid' ? (
                        <span className="payment-badge-mini paid-mini" style={{ padding: '2px 8px', fontSize: '0.65rem' }}>✅ Fully Paid</span>
                      ) : (
                        <div className="payment-badges-group" style={{ margin: 0 }}>
                          <span className="payment-badge-mini paid-mini" style={{ padding: '2px 8px', fontSize: '0.65rem' }}>💰 Paid: ₱{(order.total - order.balance).toFixed(2)}</span>
                          <span className="payment-badge-mini balance-mini" style={{ padding: '2px 8px', fontSize: '0.65rem' }}>⚠️ Bal: ₱{parseFloat(order.balance).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    <span className="order-area">📍 {order.area} {order.landmark && `(${order.landmark})`} · 📞 {order.contact || 'N/A'} · 📱 {order.platform || 'Messenger'}</span>
                  </div>
                  <div className="delivery-date-badge">
                    📅 {order.deliveryDate} {order.preferredTime && <span style={{ display: 'block', fontSize: '0.7rem', opacity: 0.9 }}>⏰ {formatTime(order.preferredTime)}</span>}
                  </div>
                </div>
                <div className="order-details">
                  {order.items?.map((item, idx) => (
                    <span key={idx} className="detail-chip">💐 {item}</span>
                  ))}
                  {order.addOns && order.addOns !== 'None' && <span className="detail-chip">🎁 {order.addOns}</span>}
                  {order.deliveryFee > 0 && <span className="detail-chip">🚚 Fee ₱{parseFloat(order.deliveryFee).toFixed(2)}</span>}
                  <span className="detail-chip price">₱{parseFloat(order.total).toFixed(2)}</span>
                </div>
                {order.message && <p className="order-message">"{order.message}"</p>}

                <div className="card-footer-actions">
                  <button className="complete-btn-action" onClick={(e) => { e.stopPropagation(); completeOrder(order.id); }}>
                    ✓ Mark as Completed
                  </button>
                  <div className="secondary-actions">
                    <button className="edit-btn-footer" onClick={(e) => { e.stopPropagation(); setEditingOrder(order); setActiveTab('orders'); }}>✏️ Edit</button>
                    <button className="delete-btn-footer" onClick={(e) => { e.stopPropagation(); deleteOrder(order.id); }}>🗑️ Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-30">
            <h3>Detailed List View</h3>
            <OrderTable orders={filteredOrders} updateOrder={updateOrder} deleteOrder={deleteOrder} />
          </div>
        </>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay fade-in" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order Details</h3>
              <button className="close-modal" onClick={() => setSelectedOrder(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="detail-row"><strong>Customer:</strong> {selectedOrder.customer} {selectedOrder.username && <span style={{ color: 'var(--primary)' }}>({selectedOrder.username})</span>}</div>
              <div className="detail-row"><strong>Area:</strong> {selectedOrder.area} {selectedOrder.landmark && `(${selectedOrder.landmark})`}</div>
              <div className="detail-row"><strong>🚚 Delivery:</strong> {selectedOrder.deliveryMethod || 'Not specified'}</div>
              <div className="detail-row"><strong>Contact:</strong> {selectedOrder.contact || 'N/A'}</div>
              <div className="detail-row">
                <strong>Contacted via:</strong>{' '}
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: '#f0f4ff',
                  color: '#3b5998',
                  padding: '2px 10px',
                  borderRadius: '20px',
                  fontWeight: '700',
                  fontSize: '0.85rem'
                }}>
                  {selectedOrder.platform === 'Facebook' ? '📘' :
                   selectedOrder.platform === 'Instagram' ? '📸' :
                   selectedOrder.platform === 'Walk-in' ? '🚶' :
                   selectedOrder.platform === 'Shopee' ? '🛍️' :
                   selectedOrder.platform === 'TikTok' ? '🎵' : '💬'}
                  {' '}{selectedOrder.platform || 'Messenger'}
                </span>
              </div>
              {selectedOrder.username && <div className="detail-row"><strong>Username:</strong> <span style={{ color: 'var(--primary)', fontWeight: '700' }}>@{selectedOrder.username}</span></div>}
              <div className="detail-row">
                <strong>Items:</strong>
                <ul style={{ paddingLeft: '20px', margin: '5px 0' }}>
                  {selectedOrder.items?.map((item, idx) => {
                    const imageFilename = bouquetImages[item];
                    return (
                      <li key={idx} style={{ marginBottom: '4px' }}>
                        {item}
                        {imageFilename && (
                          <div style={{ marginTop: '8px', marginBottom: '8px' }}>
                            <img 
                              src={`/flowers/${imageFilename}`} 
                              alt={item} 
                              style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '12px', cursor: 'pointer', border: '1px solid #f0f0f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }} 
                              onClick={(e) => { e.stopPropagation(); setFullscreenImage(`/flowers/${imageFilename}`); }}
                            />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="detail-row"><strong>Delivery Date:</strong> {selectedOrder.deliveryDate}</div>
              <div className="detail-row"><strong>Preferred Time:</strong> {selectedOrder.preferredTime ? formatTime(selectedOrder.preferredTime) : 'Anytime'}</div>
              <div className="detail-row"><strong>Payment Status:</strong> {selectedOrder.payment}</div>
              <div className="detail-row"><strong>Total Amount:</strong> ₱{parseFloat(selectedOrder.total).toFixed(2)}</div>
              <div className="detail-row"><strong>Amount Received:</strong> ₱{parseFloat(selectedOrder.amountReceived || (selectedOrder.total - selectedOrder.balance) || 0).toFixed(2)}</div>
              <div className="detail-row"><strong>Remaining Balance:</strong> ₱{parseFloat(selectedOrder.balance).toFixed(2)}</div>
              
              {selectedOrder.customDescription && (
                <div style={{ marginTop: '15px', padding: '12px', background: 'rgba(244,114,182,0.05)', border: '1px dashed var(--primary)', borderRadius: '10px' }}>
                  <strong>🎨 Flowers Description:</strong><br />
                  <span style={{ fontSize: '0.9rem' }}>{selectedOrder.customDescription}</span>
                </div>
              )}

              {selectedOrder.notes && (
                <div style={{ marginTop: '12px', padding: '12px', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', color: '#92400e' }}>
                  <strong>📝 Notes:</strong><br />
                  <span style={{ fontSize: '0.9rem' }}>{selectedOrder.notes}</span>
                </div>
              )}

              <div className="detail-row" style={{ marginTop: '10px', padding: '8px', background: '#f9fafb', borderRadius: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                📅 <strong>Order Placed On:</strong> {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}
              </div>
              {selectedOrder.message && <div className="detail-row" style={{ marginTop: '15px' }}><strong>Card Message:</strong><br /><em>"{selectedOrder.message}"</em></div>}

              {selectedOrder.referenceImage && (
                <div className="mt-20">
                  <strong>Reference Image:</strong>
                  <img 
                    src={selectedOrder.referenceImage} 
                    alt="Reference" 
                    style={{ width: '100%', borderRadius: '12px', marginTop: '10px', cursor: 'pointer' }} 
                    onClick={(e) => { e.stopPropagation(); setFullscreenImage(selectedOrder.referenceImage); }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="submit-btn" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      {fullscreenImage && (
        <div className="lightbox-overlay fade-in" onClick={() => setFullscreenImage(null)}>
          <button className="close-lightbox-btn" onClick={() => setFullscreenImage(null)}>×</button>
          <img src={fullscreenImage} alt="Fullscreen preview" className="lightbox-img" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

const createDefaultForm = () => {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return {
    customer: '',
    contact: '',
    username: '',
    area: '',
    landmark: '',
    deliveryMethod: 'Lalamove',
    platform: 'Messenger',
    items: [''],
    isCustomized: false,
    customDescription: '',
    addOns: '',
    payment: 'Downpayment',
    amountReceived: '',
    balance: '',
    total: '',
    message: '',
    deliveryDate: todayStr,
    preferredTime: '',
    notes: '',
    deliveryFee: '',
    referenceImageFile: null,
    referenceImagePreview: null
  };
};

// --- Order Form ---
function OrderForm({ onAdd, onUpdate, setActiveTab, activeTab, editingOrder, setEditingOrder }) {
  const [formData, setFormData] = useState(createDefaultForm());

  useEffect(() => {
    if (editingOrder) {
      setFormData({
        ...editingOrder,
        referenceImageFile: null,
        referenceImagePreview: editingOrder.referenceImage || null
      });
    } else {
      setFormData(createDefaultForm());
    }
  }, [editingOrder]);

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedItemIdx, setFocusedItemIdx] = useState(null);
  const isSubmittingRef = useRef(false);
  
  const [magicPasteText, setMagicPasteText] = useState('');

  const handleMagicPaste = (e) => {
    e.preventDefault();
    const text = magicPasteText;
    if (!text) return;

    const parsed = { ...formData };
    
    const extract = (regex) => {
      const match = text.match(regex);
      return match ? match[1].trim() : null;
    };

    const cleanText = text.split(/💰 MODE OF PAYMENT/i)[0].trim();

    let name = extract(/(?:Customer )?Name:\s*([^\n]+)/i);
    if (name) parsed.customer = name;

    let contact = extract(/Contact (?:Number|No):?\s*([^\n]+)/i);
    if (contact) parsed.contact = contact;

    let address = extract(/(?:Delivery Address|Meet-up Location|Meetup Location|Pickup\/delivery|Delivery Address Location)[^:]*:\s*([^\n]+)/i);
    if (address) {
      if (address.toLowerCase().includes('pick up') || address.toLowerCase() === 'pickup') {
        parsed.deliveryMethod = 'Home Pick-up';
        parsed.area = '';
      } else {
        parsed.area = address;
        parsed.deliveryMethod = 'Lalamove';
      }
    }

    let dateStr = extract(/(?:Date|Date of Delivery|Preferred time & date)[^:]*:\s*([^\n]+)/i);
    if (dateStr) {
      dateStr = dateStr.replace(/\.$/, ''); 
      if (dateStr.toLowerCase().includes('tomorrow')) {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        parsed.deliveryDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      } else {
        let toParse = dateStr.split(/ at /i)[0]; 
        if (!/\d{4}/.test(toParse)) {
          toParse += `, ${new Date().getFullYear()}`;
        }
        try {
          const d = new Date(toParse);
          if (!isNaN(d.getTime())) {
            parsed.deliveryDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          }
        } catch(err) {}
      }
    }

    let time = extract(/(?:Preferred )?Time(?: & date)?[^:]*:\s*([^\n]+)/i);
    if (!time && dateStr && dateStr.toLowerCase().includes(' at ')) {
       time = dateStr.split(/ at /i)[1];
    }
    
    if (time) {
      const timeStr = time.toLowerCase();
      if (timeStr.includes('anytime')) {
        parsed.preferredTime = '';
      } else {
        let hrs = 0;
        let mins = 0;
        let isPM = timeStr.includes('pm') || timeStr.includes('p.m') || timeStr.includes('afternoon') || timeStr.includes('evening');
        let isAM = timeStr.includes('am') || timeStr.includes('a.m') || timeStr.includes('morning');
        let isNN = timeStr.includes('nn') || timeStr.includes('noon');
        
        const numMatch = timeStr.match(/(\d+)(?::(\d+))?/);
        if (numMatch) {
          hrs = parseInt(numMatch[1], 10);
          mins = numMatch[2] ? parseInt(numMatch[2], 10) : 0;
          
          if ((isPM || isNN) && hrs < 12) hrs += 12;
          if (isAM && hrs === 12) hrs = 0;
          if (isNN && hrs === 12) hrs = 12;
          
          parsed.preferredTime = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
        }
      }
    }

    const msgMatch = cleanText.match(/Message for Card:\s*(.*)/is);
    if (msgMatch) {
      let msgPart = msgMatch[1].trim();
      if (msgPart.toLowerCase().includes('ako nalang') || msgPart === '') {
        parsed.message = '';
      } else {
        parsed.message = msgPart;
      }
    }

    if (!name && !contact && !address) {
      const lines = cleanText.split('\n').map(l => l.trim()).filter(l => l !== '');
      if (lines.length >= 4 && !cleanText.toLowerCase().includes('customer name')) {
        parsed.customer = lines[0];
        parsed.contact = lines[1];
        parsed.area = lines[2];
        
        let toParse = lines[3];
        if (!/\d{4}/.test(toParse) && !toParse.toLowerCase().includes('tomorrow')) {
          toParse += `, ${new Date().getFullYear()}`;
        }
        if (lines[3].toLowerCase().includes('tomorrow')) {
          const d = new Date();
          d.setDate(d.getDate() + 1);
          parsed.deliveryDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        } else {
          try {
            const d = new Date(toParse);
            if (!isNaN(d.getTime())) {
               parsed.deliveryDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            }
          } catch(err) {}
        }

        if (lines[4]) {
          const tStr = lines[4].toLowerCase();
          let hrs = 0;
          let mins = 0;
          let isPM = tStr.includes('pm') || tStr.includes('p.m') || tStr.includes('afternoon') || tStr.includes('evening');
          let isAM = tStr.includes('am') || tStr.includes('a.m') || tStr.includes('morning');
          let isNN = tStr.includes('nn') || tStr.includes('noon');
          const tMatch = tStr.match(/(\d+)(?::(\d+))?/);
          if (tMatch) {
            hrs = parseInt(tMatch[1], 10);
            mins = tMatch[2] ? parseInt(tMatch[2], 10) : 0;
            if ((isPM || isNN) && hrs < 12) hrs += 12;
            if (isAM && hrs === 12) hrs = 0;
            if (isNN && hrs === 12) hrs = 12;
            parsed.preferredTime = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
          }
        }
      }
    }

    setFormData(parsed);
    setMagicPasteText('');
  };



  const allBouquets = [
    "Mallows Bouquet (1)", "Mallows Bouquet (2)",
    "Mochi Bouquet (1)", "Mochi Bouquet (2)", "Mochi Bouquet (3)", "Mochi Bouquet (4)", "Mochi Bouquet (5)", "Mochi Bouquet (6)",
    "Munchkin Bouquet (1)", "Munchkin Bouquet (2)", "Munchkin Bouquet (3)", "Munchkin Bouquet (4)", "Munchkin Bouquet (5)", "Munchkin Bouquet (6)", "Munchkin Bouquet (7)", "Munchkin Bouquet (8)", "Munchkin Bouquet (9)",
    "Nala Bouquet",
    "Nami Bouquet (1)", "Nami Bouquet (2)", "Nami Bouquet (3)", "Nami Bouquet (4)", "Nami Bouquet (5)", "Nami Bouquet (6)", "Nami Bouquet (7)",
    "Soft Thumbelina Bouquet (1)", "Soft Thumbelina Bouquet (2)", "Soft Thumbelina Bouquet (3)", "Soft Thumbelina Bouquet (4)",
    "Spring Thumbelina Bouquet (1)",
    "Veto (1)", "Veto (2)", "Veto (3)", "Veto (4)"
  ];

  const getSuggestions = (input) => {
    if (!input) return [];
    const exactMatch = allBouquets.find(b => b.toLowerCase() === input.toLowerCase());
    if (exactMatch) return [];

    return allBouquets.filter(b => b.toLowerCase().includes(input.toLowerCase())).slice(0, 10);
  };

  useEffect(() => {
    const total = parseFloat(formData.total) || 0;
    // If amountReceived is empty, default to 50% of total for calculation
    const received = formData.amountReceived === '' ? (total * 0.5) : (parseFloat(formData.amountReceived) || 0);

    if (formData.payment === 'Fully Paid') {
      setFormData(prev => ({ ...prev, balance: 0 }));
    } else {
      setFormData(prev => ({ ...prev, balance: Math.max(0, total - received) }));
    }
  }, [formData.payment, formData.total, formData.amountReceived]);

  const calcTotalFromItems = (items) => {
    return items.reduce((sum, item) => sum + (bouquetPrices[item] || 0), 0);
  };

  const handleItemChange = (idx, value) => {
    const newItems = [...formData.items];
    newItems[idx] = value;
    const newTotal = calcTotalFromItems(newItems);
    setFormData(prev => ({ 
      ...prev, 
      items: newItems,
      total: newTotal > 0 ? newTotal : prev.total
    }));
  };

  const addItem = () => setFormData({ ...formData, items: [...formData.items, ''] });
  const removeItem = (idx) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== idx);
      const newTotal = calcTotalFromItems(newItems);
      setFormData(prev => ({ 
        ...prev, 
        items: newItems,
        total: newTotal > 0 ? newTotal : prev.total
      }));
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const options = {
          maxSizeMB: 0.5,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
        };
        const compressedFile = await imageCompression(file, options);
        const previewUrl = URL.createObjectURL(compressedFile);
        setFormData({ ...formData, referenceImageFile: compressedFile, referenceImagePreview: previewUrl });
      } catch (error) {
        console.error('Error compressing image:', error);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // 1. Instant UI Feedback (Zero Delay)
    setIsSubmitting(true);
    isSubmittingRef.current = true;
    
    // Capture data immediately
    const { referenceImageFile, ...orderData } = formData;
    const isEditing = !!editingOrder;
    const orderId = editingOrder?.id;

    // 2. Prepare for background work
    // Sanitize numeric values
    orderData.total = parseFloat(orderData.total) || 0;
    orderData.balance = parseFloat(orderData.balance) || 0;
    orderData.deliveryFee = parseFloat(orderData.deliveryFee) || 0;
    
    // Create a unified timestamp for automated notifications
    if (orderData.deliveryDate && orderData.preferredTime) {
      orderData.dueTimestamp = new Date(`${orderData.deliveryDate}T${orderData.preferredTime}`).toISOString();
    } else {
      orderData.dueTimestamp = null;
    }

    delete orderData.referenceImagePreview; // Clean up

    // 3. Update UI state to "Saved" instantly
    setSubmitted(true);
    setFormData(createDefaultForm());
    if (isEditing) setEditingOrder(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;

    // 4. Redirect immediately
    setTimeout(() => {
      setSubmitted(false);
      setActiveTab('dashboard');
    }, 200);

    // 5. Fire off the actual saving in the background (Non-blocking)
    setTimeout(async () => {
      try {
        const savePromise = isEditing 
          ? onUpdate(orderId, orderData).then(() => orderId)
          : onAdd(orderData);

        if (referenceImageFile) {
          const docId = await savePromise;
          if (!docId) return;

            console.log("Uploading image to Cloudinary in background...");
            // Use env variables if available, otherwise fallback to hardcoded values
            const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME || "duplirojs";
            const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || "solyminx_preset";
          
            const fd = new FormData();
            fd.append('file', referenceImageFile);
            fd.append('upload_preset', uploadPreset);

            const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
              method: 'POST',
              body: fd
            });

            const data = await response.json();
            if (data.secure_url) {
              await onUpdate(docId, { referenceImage: data.secure_url });
              console.log("Background upload complete!");
            } else {
              console.error("Cloudinary Error Details:", data.error?.message || data);
              alert("Cloudinary Error: " + (data.error?.message || JSON.stringify(data)));
            }
        }
      } catch (err) {
        console.error("Background save/upload error:", err);
      }
    }, 0);
  };

  return (
    <div className="fade-in">
      <h2>{editingOrder ? 'Edit Order' : 'New Order'}</h2>
      
      {!editingOrder && (
        <div className="card magic-paste-section mb-20" style={{ background: '#fdf4ff', border: '1px dashed #f472b6', padding: '15px' }}>
          <h4 style={{ color: '#be185d', marginBottom: '10px' }}>✨ Magic Paste</h4>
          <p style={{ fontSize: '0.85rem', color: '#831843', marginBottom: '10px' }}>
            Paste the customer's order form here, then click "Extract" to auto-fill the boxes!
          </p>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <textarea
              style={{ flex: 1, minHeight: '80px', padding: '10px', borderRadius: '8px', border: '1px solid #fbcfe8', outline: 'none' }}
              placeholder="Paste the order form text here..."
              value={magicPasteText}
              onChange={(e) => setMagicPasteText(e.target.value)}
            />
            <button
              onClick={handleMagicPaste}
              disabled={!magicPasteText.trim()}
              style={{
                background: magicPasteText.trim() ? '#db2777' : '#f9a8d4',
                color: 'white',
                border: 'none',
                padding: '10px 15px',
                borderRadius: '8px',
                cursor: magicPasteText.trim() ? 'pointer' : 'not-allowed',
                fontWeight: 'bold',
                whiteSpace: 'nowrap'
              }}
            >
              Extract ✨
            </button>
          </div>
        </div>
      )}

      <form className="card order-form" onSubmit={handleSubmit}>

        <section className="form-section">
          <h4>👤 Customer Info</h4>
          <div className="form-grid">
            <div className="input-group">
              <label>Name</label>
              <input required type="text" placeholder="e.g. Wey" value={formData.customer} onChange={e => setFormData({ ...formData, customer: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Contact (Optional)</label>
              <input type="text" placeholder="09XXXXXXXXX" value={formData.contact} onChange={e => setFormData({ ...formData, contact: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Contacted via</label>
              <select value={formData.platform} onChange={e => setFormData({ ...formData, platform: e.target.value })}>
                <option value="Messenger">Messenger</option>
                <option value="TikTok">TikTok</option>
                <option value="Instagram">Instagram</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="input-group">
              <label>Username / Handle (Optional)</label>
              <input type="text" placeholder="@tiktok_user" value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} />
            </div>
            <div className="input-group">
              <label>🚚 Delivery Method</label>
              <select value={formData.deliveryMethod} onChange={e => setFormData({ ...formData, deliveryMethod: e.target.value })}>
                <option value="Lalamove">🛵 Lalamove</option>
                <option value="Home Pick-up">🏠 Home Pick-up</option>
                <option value="Meet-up">🤝 Meet-up</option>
                <option value="Own Delivery">🚗 Own Delivery</option>
              </select>
            </div>

            <div className="input-group">
              <label>Delivery Area {formData.deliveryMethod === 'Home Pick-up' && <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: '0.8rem' }}>(Optional)</span>}</label>
              <input
                required={formData.deliveryMethod !== 'Home Pick-up'}
                type="text"
                placeholder={formData.deliveryMethod === 'Home Pick-up' ? 'Leave blank for pick-up at shop' : 'Enter delivery address...'}
                value={formData.area}
                onChange={e => setFormData({ ...formData, area: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label>Landmark (Optional)</label>
              <input type="text" placeholder="e.g. Near church, red gate" value={formData.landmark} onChange={e => setFormData({ ...formData, landmark: e.target.value })} />
            </div>

            <div className="input-group">
              <label>Delivery Date</label>
              <input required type="date" value={formData.deliveryDate} onChange={e => setFormData({ ...formData, deliveryDate: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Preferred Time (Optional)</label>
              <input type="time" value={formData.preferredTime} onChange={e => setFormData({ ...formData, preferredTime: e.target.value })} />
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label>📝 Notes (Optional)</label>
              <textarea
                placeholder="e.g. Handle with care, fragile. Customer will call before delivery..."
                value={formData.notes || ''}
                onChange={e => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  border: '1.5px solid #eee',
                  borderRadius: '10px',
                  fontFamily: 'Outfit, sans-serif',
                  fontSize: '0.95rem',
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  color: 'var(--text)',
                  background: '#fafafa'
                }}
                onFocus={e => e.target.style.borderColor = 'var(--primary-light)'}
                onBlur={e => e.target.style.borderColor = '#eee'}
              />
            </div>
          </div>
        </section>

        <section className="form-section">
          <h4>💐 Bouquets Selection</h4>

          {/* Customized toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', padding: '12px 16px', background: formData.isCustomized ? 'rgba(244,114,182,0.1)' : '#f9fafb', borderRadius: '12px', border: `2px solid ${formData.isCustomized ? 'var(--primary)' : 'transparent'}`, cursor: 'pointer' }}
            onClick={() => setFormData({ ...formData, isCustomized: !formData.isCustomized })}
          >
            <input
              type="checkbox"
              id="isCustomized"
              checked={formData.isCustomized}
              onChange={e => setFormData({ ...formData, isCustomized: e.target.checked })}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)', cursor: 'pointer' }}
              onClick={e => e.stopPropagation()}
            />
            <label htmlFor="isCustomized" style={{ cursor: 'pointer', fontWeight: '600', color: formData.isCustomized ? 'var(--primary)' : 'var(--text)' }}>
              🎨 Customized Bouquet
            </label>
            {formData.isCustomized && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No need to choose a bouquet name</span>}
          </div>

          {formData.isCustomized && (
            <div className="input-group" style={{ marginBottom: '12px' }}>
              <label>Custom Bouquet Description</label>
              <input
                type="text"
                placeholder="e.g. Pink and white mix, sunflowers, dried flowers..."
                value={formData.customDescription || ''}
                onChange={e => setFormData({ ...formData, customDescription: e.target.value })}
              />
            </div>
          )}

          {/* Always show bouquet list — optional when customized */}
          <div className="items-list">
            {formData.items.map((item, idx) => (
              <div key={idx} className="item-row">
                <div className="input-group flex-1" style={{ position: 'relative' }}>
                  <label>
                    {formData.isCustomized ? `Additional Bouquet #${idx + 1} (Optional)` : `Bouquet Name ${formData.items.length > 1 ? `#${idx + 1}` : ''}`}
                  </label>
                  <input
                    required={!formData.isCustomized}
                    type="text"
                    placeholder={formData.isCustomized ? 'Add extra bouquet (optional)' : 'e.g. Mochi Bouquet (2)'}
                    value={item}
                    onChange={e => handleItemChange(idx, e.target.value)}
                    onFocus={() => setFocusedItemIdx(idx)}
                    onBlur={() => setTimeout(() => setFocusedItemIdx(null), 200)}
                  />
                  {focusedItemIdx === idx && getSuggestions(item).length > 0 && (
                    <div className="suggestions-dropdown fade-in">
                      {getSuggestions(item).map(s => (
                        <div
                          key={s}
                          className="suggestion-item"
                          onClick={() => handleItemChange(idx, s)}
                        >
                          {s}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {formData.items.length > 1 && (
                  <button type="button" className="remove-item-btn" onClick={() => removeItem(idx)}>×</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" className="add-item-btn" onClick={addItem}>+ Add Another Bouquet</button>

          <div className="input-group mt-20">
            <label>Add-ons (Optional)</label>
            <input type="text" placeholder="e.g. Ferrero, Blue Balloon" value={formData.addOns} onChange={e => setFormData({ ...formData, addOns: e.target.value })} />
          </div>
        </section>

        <section className="form-section card-message-section">
          <h4>💌 Card Message</h4>
          <textarea
            className="card-message-textarea"
            value={formData.message}
            onChange={e => setFormData({ ...formData, message: e.target.value })}
            placeholder="Write a sweet message for the recipient..."
          />

        </section>

        <section className="form-section">
          <h4>📸 Reference Image (Optional)</h4>
          <div className="image-upload-zone">
            {formData.referenceImagePreview ? (
              <div className="image-preview-container">
                <img src={formData.referenceImagePreview} alt="Reference" className="reference-preview" />
                <button type="button" className="remove-image-btn" onClick={() => setFormData({ ...formData, referenceImageFile: null, referenceImagePreview: null })}>Remove Image</button>
              </div>
            ) : (
              <div className="custom-file-wrapper">
                <label className="custom-file-label">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden-file-input" />
                  <span>📸 Click to Choose Reference Image</span>
                </label>

              </div>
            )}
          </div>
        </section>

        <section className="form-section">
          <h4>💳 Payment</h4>
          <div className="form-grid">
            <div className="input-group">
              <label>Payment Status</label>
              <select value={formData.payment} onChange={e => setFormData({ ...formData, payment: e.target.value })}>
                <option>Downpayment</option>
                <option>Fully Paid</option>
                <option>Other</option>
              </select>
            </div>
            <div className="input-group">
              <label>Total Price (₱)</label>
              <input type="number" min="0" value={formData.total} onChange={e => setFormData({ ...formData, total: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Delivery Fee (₱) (Optional)</label>
              <input type="number" min="0" value={formData.deliveryFee} onChange={e => setFormData({ ...formData, deliveryFee: e.target.value })} />
            </div>
            <div className="input-group">
              <label>Amount Received / Downpayment (₱)</label>
              <input 
                type="number" 
                step="0.01" 
                min="0" 
                placeholder="Optional (Defaults to 50%)" 
                value={formData.amountReceived} 
                onChange={e => setFormData({ ...formData, amountReceived: e.target.value })} 
              />
              {formData.amountReceived === '' && formData.total > 0 && <span className="hint">Using 50% default: ₱{(parseFloat(formData.total) * 0.5).toFixed(2)}</span>}
            </div>
            <div className="input-group">
              <label>Remaining Balance (₱)</label>
              <input
                readOnly
                type="number"
                step="0.01"
                min="0"
                value={formData.balance}
                style={{ background: '#f8fafc', color: '#64748b' }}
              />
              <span className="hint">Auto-computed (Total - Received)</span>
            </div>
          </div>
        </section>

        <button type="submit" disabled={isSubmitting} className={`submit-btn ${submitted ? 'success' : ''}`}>
          {isSubmitting ? 'Saving Order...' : submitted ? '✅ Order Saved!' : 'Save Order'}
        </button>
      </form>
    </div>
  );
}

// --- History Section ---
function HistorySection({ orders, deleteOrder, revertOrder }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(o => {
    const s = searchTerm.toLowerCase();
    return o.customer.toLowerCase().includes(s) ||
      (o.username && o.username.toLowerCase().includes(s)) ||
      (o.area && o.area.toLowerCase().includes(s)) ||
      (o.items && o.items.some(i => i.toLowerCase().includes(s))) ||
      (o.deliveryDate && o.deliveryDate.includes(s));
  });

  return (
    <div className="fade-in">
      <h2>Order History</h2>
      <p className="subtitle">{orders.length} completed orders</p>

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
            <div key={order.id} className="order-card history-card">
              <button className="delete-order-btn" onClick={() => deleteOrder(order.id)}>×</button>
              <div className="order-header">
                <div>
                  <h3>{order.customer}</h3>
                  <span className="order-area">📍 {order.area} · 📅 Delivered on {order.deliveryDate} {order.preferredTime && `at ${order.preferredTime}`}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                  <span className="status-tag-completed">Completed ✓</span>
                  <button 
                    className="submit-btn outline" 
                    style={{ padding: '4px 8px', fontSize: '0.75rem', marginTop: '5px' }} 
                    onClick={() => revertOrder(order.id)}
                  >
                    ↩ Revert to Pending
                  </button>
                </div>
              </div>
              <div className="order-details">
                {order.items?.map((item, idx) => (
                  <span key={idx} className="detail-chip">💐 {item}</span>
                ))}
                {order.deliveryFee > 0 && <span className="detail-chip">🚚 Fee ₱{parseFloat(order.deliveryFee).toFixed(2)}</span>}
                <span className="detail-chip price">₱{parseFloat(order.total).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// --- Sales Tracker ---
function SalesTracker({ orders, expenses, savings, setSavings, addExpense, deleteExpense }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders.filter(o => {
    const s = searchTerm.toLowerCase();
    return o.customer.toLowerCase().includes(s) ||
      (o.username && o.username.toLowerCase().includes(s)) ||
      o.deliveryDate.includes(s) ||
      o.payment.toLowerCase().includes(s) ||
      o.status.toLowerCase().includes(s);
  });

  const filteredExpenses = expenses.filter(e => {
    const s = searchTerm.toLowerCase();
    return e.description.toLowerCase().includes(s) ||
      new Date(e.date).toLocaleDateString().includes(s) ||
      e.amount.toString().includes(s);
  });

  // Gross Earned is the sum of what has been paid so far for ALL orders
  const grossEarned = orders.reduce((sum, o) => sum + (parseFloat(o.total || 0) - parseFloat(o.balance || 0)), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  const netEarnings = grossEarned - totalExpenses;
  const pendingRevenue = orders.reduce((sum, o) => sum + parseFloat(o.balance || 0), 0);
  const progress = Math.min(100, (netEarnings / savings.target) * 100);

  const [expenseForm, setExpenseForm] = useState({ amount: '', description: '' });

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseForm.amount || !expenseForm.description) return;
    addExpense(expenseForm.amount, expenseForm.description);
    setExpenseForm({ amount: '', description: '' });
  };

  return (
    <div className="fade-in">
      <h2>Sales & Finance</h2>

      <div className="search-bar-wrapper">
        <div className="search-input-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input-field"
            placeholder="Search transactions or expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => setSearchTerm('')}>×</button>
          )}
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-box">
          <span className="stat-label">Gross Earned</span>
          <span className="stat-value green">₱{grossEarned.toFixed(2)}</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Total Expenses</span>
          <span className="stat-value red">₱{totalExpenses.toFixed(2)}</span>
        </div>
        <div className="stat-box featured" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', padding: '20px' }}>
          <span className="stat-label" style={{ color: 'rgba(255,255,255,0.9)' }}>NET EARNINGS</span>
          <span className="stat-value" style={{ fontSize: '2.2rem' }}>₱{netEarnings.toFixed(2)}</span>
        </div>
        <div className="stat-box">
          <span className="stat-label">Pending Balance</span>
          <span className="stat-value amber">₱{pendingRevenue.toFixed(2)}</span>
        </div>
      </div>

      <div className="form-grid mt-20 sales-tracker-grid">
        <div className="card savings-card" style={{ margin: 0 }}>
          <div className="savings-header">
            <h3>🎯 Savings Goal</h3>
            <button className="set-goal-btn" onClick={() => {
              const newGoal = prompt('Set your savings goal (₱):', savings.target);
              if (newGoal && !isNaN(newGoal)) setSavings({ ...savings, target: parseInt(newGoal) });
            }}>Change Goal</button>
          </div>
          <p className="savings-amounts">₱{netEarnings.toLocaleString()} <span>/ ₱{savings.target.toLocaleString()}</span></p>
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="progress-label">{Math.round(progress)}% of goal reached</p>
          <div className="savings-hint">
            <small style={{ color: '#6b7280', fontSize: '0.8rem' }}>* This is automatically updated based on your Net Earnings.</small>
          </div>
        </div>

        <div className="card">
          <h3>💸 Add Expense / Withdrawal</h3>
          <form onSubmit={handleAddExpense} className="expense-form" style={{ marginTop: '15px' }}>
            <div className="input-group">
              <label>Amount (₱)</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={expenseForm.amount}
                onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
              />
            </div>
            <div className="input-group mt-10">
              <label>Description / Where did it go?</label>
              <input
                type="text"
                placeholder="e.g. Fare, Flower Supplies, Personal Use"
                value={expenseForm.description}
                onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })}
              />
            </div>
            <button type="submit" className="submit-btn mt-10" style={{ background: '#ef4444' }}>Record Withdrawal</button>
          </form>
        </div>
      </div>

      <div className="card mt-20">
        <h3>💸 Expense History</h3>
        {filteredExpenses.length === 0 ? <p className="hint">{searchTerm ? 'No matching expenses found.' : 'No expenses recorded yet.'}</p> : (
          <div className="table-responsive">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).map(e => (
                  <tr key={e.id}>
                    <td data-label="Description">{e.description}</td>
                    <td data-label="Date">{new Date(e.date).toLocaleDateString()}</td>
                    <td data-label="Amount" className="red">-₱{parseFloat(e.amount).toFixed(2)}</td>
                    <td data-label="Action">
                      <button onClick={() => deleteExpense(e.id)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
                    <td data-label="Total">₱{parseFloat(o.total).toFixed(2)}</td>
                    <td data-label="Payment"><span className={`tag ${o.payment.replace(' ', '-').toLowerCase()}`}>{o.payment}</span></td>
                    <td data-label="Status">
                      <span className={`status-pill ${o.status.toLowerCase().replace(/\s+/g, '-')}`}>{o.status}</span>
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

// --- Order Table Component ---
function OrderTable({ orders, updateOrder, deleteOrder }) {
  const [fullscreenImage, setFullscreenImage] = useState(null);

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h2>Full Order List</h2>
          <p className="subtitle">All transactions in table format</p>
        </div>
      </div>

      <div className="card mt-20">
        <div className="table-responsive">
          <table className="sales-table">
            <thead>
              <tr>
                <th>Date Placed</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Delivery Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Fee</th>
                <th>Total</th>
                <th>Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="10" style={{ textAlign: 'center', padding: '20px' }}>No orders found.</td></tr>
              ) : (
                orders.slice().sort((a, b) => {
                  const dateDiff = new Date(a.deliveryDate) - new Date(b.deliveryDate);
                  if (dateDiff !== 0) return dateDiff;
                  const timeA = a.preferredTime || "99:99";
                  const timeB = b.preferredTime || "99:99";
                  return timeA.localeCompare(timeB);
                }).map(o => (
                  <tr key={o.id}>
                    <td data-label="Placed" style={{ fontSize: '0.8rem' }}>{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : 'N/A'}</td>
                    <td data-label="Customer">
                      <div style={{ fontWeight: '600' }}>{o.customer}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{o.contact} · {o.platform || 'Messenger'} {o.username && `· @${o.username}`}</div>
                    </td>
                    <td data-label="Items">
                      <div style={{ maxWidth: '200px', fontSize: '0.8rem' }}>{o.items?.join(', ')}</div>
                      {o.referenceImage && (
                        <div 
                          style={{ fontSize: '0.75rem', color: '#0ea5e9', cursor: 'pointer', marginTop: '4px', fontWeight: '600' }}
                          onClick={() => setFullscreenImage(o.referenceImage)}
                        >
                          📸 View Image
                        </div>
                      )}
                    </td>
                    <td data-label="Delivery">{o.deliveryDate}</td>
                    <td data-label="Time">{o.preferredTime ? formatTime(o.preferredTime) : 'Anytime'}</td>
                    <td data-label="Status">
                      <select
                        className={`status-select ${o.status.toLowerCase().replace(/\s+/g, '-')}`}
                        value={o.status}
                        onChange={(e) => {
                          const newStatus = e.target.value;
                          const updates = { status: newStatus };
                          if (newStatus === 'Completed') {
                            updates.balance = 0;
                            updates.payment = 'Fully Paid';
                            updates.previousBalance = o.balance;
                            updates.previousPayment = o.payment;
                          } else if (newStatus === 'Pending Orders' && o.status === 'Completed') {
                            updates.balance = o.previousBalance !== undefined ? o.previousBalance : (o.total / 2);
                            updates.payment = o.previousPayment || 'Downpayment';
                          }
                          updateOrder(o.id, updates);
                        }}
                        style={{ padding: '4px 8px' }}
                      >
                        <option value="Pending Orders">Pending Orders</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td data-label="Fee">₱{parseFloat(o.deliveryFee || 0).toFixed(2)}</td>
                    <td data-label="Total">₱{parseFloat(o.total).toFixed(2)}</td>
                    <td data-label="Balance" style={{ color: o.balance > 0 ? '#e05270' : 'inherit' }}>
                      ₱{parseFloat(o.balance).toFixed(2)}
                    </td>
                    <td data-label="Action">
                      <button className="delete-order-btn" style={{ position: 'static', fontSize: '1.2rem' }} onClick={() => deleteOrder(o.id)}>×</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {fullscreenImage && (
        <div className="lightbox-overlay fade-in" onClick={() => setFullscreenImage(null)}>
          <button className="close-lightbox-btn" onClick={() => setFullscreenImage(null)}>×</button>
          <img src={fullscreenImage} alt="Fullscreen preview" className="lightbox-img" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

// --- Settings Section ---
function SettingsSection({ user, logout, savings, setSavings, orders, expenses }) {
  const [shopName, setShopName] = useState(() => localStorage.getItem('shopName') || 'Solyminx');
  const [shopAddress, setShopAddress] = useState(() => localStorage.getItem('shopAddress') || '');
  const [shopContact, setShopContact] = useState(() => localStorage.getItem('shopContact') || '');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(savings?.target || 5000);
  const [saved, setSaved] = useState(false);

  const saveShopInfo = () => {
    localStorage.setItem('shopName', shopName);
    localStorage.setItem('shopAddress', shopAddress);
    localStorage.setItem('shopContact', shopContact);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const saveGoal = () => {
    if (!isNaN(goalInput) && goalInput > 0) {
      setSavings({ ...savings, target: parseInt(goalInput) });
      setEditingGoal(false);
    }
  };

  const totalOrders = orders?.length || 0;
  const pendingOrders = orders?.filter(o => o.status === 'Pending Orders').length || 0;
  const completedOrders = orders?.filter(o => o.status === 'Completed').length || 0;
  const totalExpenses = expenses?.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0) || 0;
  const grossEarned = orders?.reduce((sum, o) => sum + (parseFloat(o.total || 0) - parseFloat(o.balance || 0)), 0) || 0;

  return (
    <div className="fade-in settings-container">
      <div className="settings-header">
        <h2>Settings</h2>
        <p className="subtitle">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <div className="card settings-card">
        <div className="settings-user-info">
          <img src={user.photoURL} alt={user.displayName} />
          <div>
            <h3>{user.displayName}</h3>
            <p>{user.email}</p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Google Account</span>
          </div>
        </div>
        <div className="settings-group" style={{ marginTop: '15px' }}>
          <button className="settings-btn logout-action" onClick={logout}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </div>

      {/* Shop Info */}
      <div className="card settings-card">
        <div className="settings-group">
          <h4>🏪 Shop Information</h4>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
            This info appears in your app header and order summaries.
          </p>
          <div className="input-group" style={{ marginBottom: '12px' }}>
            <label>Shop Name</label>
            <input
              type="text"
              value={shopName}
              onChange={e => setShopName(e.target.value)}
              placeholder="e.g. Solyminx Flowers"
            />
          </div>
          <div className="input-group" style={{ marginBottom: '12px' }}>
            <label>Address / Location</label>
            <input
              type="text"
              value={shopAddress}
              onChange={e => setShopAddress(e.target.value)}
              placeholder="e.g. Caloocan City"
            />
          </div>
          <div className="input-group" style={{ marginBottom: '15px' }}>
            <label>Contact Number</label>
            <input
              type="text"
              value={shopContact}
              onChange={e => setShopContact(e.target.value)}
              placeholder="e.g. 09XXXXXXXXX"
            />
          </div>
          <button
            className="settings-btn"
            style={{ background: saved ? '#22c55e' : 'var(--primary)', color: 'white' }}
            onClick={saveShopInfo}
          >
            {saved ? '✓ Saved!' : '💾 Save Shop Info'}
          </button>
        </div>
      </div>

      {/* Savings Goal */}
      <div className="card settings-card">
        <div className="settings-group">
          <h4>🎯 Savings Goal</h4>
          <div className="info-row" style={{ marginBottom: '10px' }}>
            <span>Current Goal</span>
            <strong style={{ color: 'var(--primary)' }}>₱{(savings?.target || 0).toLocaleString()}</strong>
          </div>
          <div className="info-row" style={{ marginBottom: '15px' }}>
            <span>Net Earnings (Progress)</span>
            <strong style={{ color: '#22c55e' }}>₱{grossEarned.toFixed(2)}</strong>
          </div>
          <div style={{ background: '#f1f2f6', borderRadius: '10px', height: '10px', marginBottom: '10px', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(100, (grossEarned / (savings?.target || 5000)) * 100)}%`,
              background: 'linear-gradient(90deg, var(--primary), #a855f7)',
              height: '100%',
              borderRadius: '10px',
              transition: 'width 0.5s ease'
            }} />
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '15px' }}>
            {Math.round(Math.min(100, (grossEarned / (savings?.target || 5000)) * 100))}% of your goal reached
          </p>
          {editingGoal ? (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="number"
                value={goalInput}
                onChange={e => setGoalInput(e.target.value)}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', border: '2px solid var(--primary)', fontSize: '1rem' }}
                placeholder="Enter new goal"
              />
              <button className="settings-btn" style={{ background: 'var(--primary)', color: 'white', whiteSpace: 'nowrap' }} onClick={saveGoal}>Save</button>
              <button className="settings-btn" style={{ background: '#f1f2f6' }} onClick={() => setEditingGoal(false)}>Cancel</button>
            </div>
          ) : (
            <button className="settings-btn" onClick={() => { setGoalInput(savings?.target || 5000); setEditingGoal(true); }}>
              ✏️ Change Goal
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="card settings-card">
        <div className="settings-group">
          <h4>🔔 Notifications</h4>
          <div className="info-row">
            <span>Browser Alerts</span>
            <span style={{
              color: Notification.permission === 'granted' ? '#22c55e' : '#f59e0b',
              fontWeight: '700',
              fontSize: '0.9rem'
            }}>
              {Notification.permission === 'granted' ? '🟢 ENABLED' : '🟠 DISABLED'}
            </span>
          </div>
          <p className="hint" style={{ marginTop: '8px', textAlign: 'left', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Get notified 30 minutes before every upcoming delivery.
          </p>
          {Notification.permission !== 'granted' && (
            <button className="settings-btn mt-10" onClick={() => {
              Notification.requestPermission().then(permission => {
                if (permission === 'granted') window.location.reload();
              });
            }}>
              Enable Notifications
            </button>
          )}
        </div>
      </div>

      {/* Data Summary */}
      <div className="card settings-card">
        <div className="settings-group">
          <h4>📊 Data Summary</h4>
          <div className="info-row"><span>Total Orders</span><strong>{totalOrders}</strong></div>
          <div className="info-row"><span>Pending Orders</span><strong style={{ color: '#f59e0b' }}>{pendingOrders}</strong></div>
          <div className="info-row"><span>Completed Orders</span><strong style={{ color: '#22c55e' }}>{completedOrders}</strong></div>
          <div className="info-row"><span>Total Expenses Logged</span><strong style={{ color: '#ef4444' }}>₱{totalExpenses.toFixed(2)}</strong></div>
          <div className="info-row"><span>Gross Earned</span><strong style={{ color: '#22c55e' }}>₱{grossEarned.toFixed(2)}</strong></div>
          <div className="info-row"><span>Net Earnings</span><strong style={{ color: 'var(--primary)' }}>₱{(grossEarned - totalExpenses).toFixed(2)}</strong></div>
        </div>
      </div>

      {/* App Info */}
      <div className="card settings-card">
        <div className="settings-group">
          <h4>ℹ️ App Info</h4>
          <div className="info-row"><span>App Name</span><span>Solyminx</span></div>
          <div className="info-row"><span>Version</span><span>1.0.0-beta</span></div>
          <div className="info-row"><span>Platform</span><span>Responsive Web App</span></div>
          <div className="info-row"><span>Image Hosting</span><span>Cloudinary</span></div>
          <div className="info-row"><span>Database</span><span>Firebase Firestore</span></div>
          <div className="info-row"><span>Developer</span><span style={{ fontWeight: '700', color: 'var(--primary)' }}>Darwin Jr. C. Villanueva</span></div>
        </div>
      </div>
    </div>
  );
}

export default App;