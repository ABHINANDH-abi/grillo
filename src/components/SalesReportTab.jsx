import React, { useState } from 'react';
import {
  TrendingUp, Calendar, DollarSign, ShoppingBag, PieChart,
  BarChart3, Award, Download, Printer, Filter, ArrowUpRight, Trash2, Tag, AlertTriangle
} from 'lucide-react';

export default function SalesReportTab({ orders, onDeleteOrder, onUpdatePaymentMethod }) {
  const [timeRange, setTimeRange] = useState('SHIFT'); // 'SHIFT' | 'WEEK' | 'MONTH' | 'ALL'
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [selectedDate, setSelectedDate] = useState(''); // 'YYYY-MM-DD' — overrides timeRange when set

  // Attribute orders before 6AM to the previous day (handles late-night shifts crossing midnight)
  const getShiftDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  };

  // Filter orders based on selected date range & payment method
  const now = new Date();
  const filteredOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt);
    let inDateRange = true;

    if (selectedDate) {
      // Specific date selected — shift-aware (orders before 6AM count as previous day)
      inDateRange = getShiftDate(order.createdAt) === selectedDate;
    } else if (timeRange === 'SHIFT') {
      // Shift-aware filter: uses current open shift window, or last closed shift if no shift is open
      try {
        const shiftRaw = localStorage.getItem('shawarma_pos_current_shift');
        const activeShift = shiftRaw ? JSON.parse(shiftRaw) : null;
        if (activeShift && activeShift.openedAt) {
          const shiftStart = new Date(activeShift.openedAt);
          if (activeShift.isOpen) {
            inDateRange = orderDate >= shiftStart;
          } else if (activeShift.closedAt) {
            inDateRange = orderDate >= shiftStart && orderDate <= new Date(activeShift.closedAt);
          } else {
            inDateRange = orderDate >= shiftStart;
          }
        } else {
          inDateRange = orderDate.toDateString() === now.toDateString();
        }
      } catch {
        inDateRange = orderDate.toDateString() === now.toDateString();
      }
    } else if (timeRange === 'WEEK') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      inDateRange = orderDate >= oneWeekAgo;
    } else if (timeRange === 'MONTH') {
      inDateRange = orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
    }

    const inPaymentRange = paymentFilter === 'ALL' || order.paymentMethod === paymentFilter;

    return inDateRange && inPaymentRange;
  });

  const getNormalizedPaymentMethod = (pm) => {
    if (!pm) return 'Cash';
    const upper = pm.toString().toUpperCase();
    if (upper === 'CASH') return 'Cash';
    if (upper === 'UPI') return 'UPI';
    if (upper === 'CARD') return 'Card';
    if (upper === 'NOT PAID' || upper === 'NOTPAID') return 'Not Paid';
    return 'Cash';
  };

  const getNormalizedOrderMode = (mode) => {
    if (!mode) return 'Dine-In';
    const upper = mode.toString().toUpperCase();
    if (upper === 'DINE-IN' || upper === 'DINEIN' || upper === 'TAKEAWAY') return 'Dine-In';
    if (upper === 'DELIVERY') return 'Delivery';
    if (upper === 'SWIGGY') return 'Swiggy';
    if (upper === 'ZOMATO') return 'Zomato';
    return 'Dine-In';
  };

  // Split active and cancelled orders
  const activeOrders = filteredOrders.filter(o => !o.isCancelled);
  const cancelledOrders = filteredOrders.filter(o => o.isCancelled);

  // Real-Time Analytics Metrics (Calculated 100% dynamically from billed active orders)
  const totalRevenue = activeOrders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
  const totalOrders = activeOrders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const totalTaxCollected = activeOrders.reduce((acc, o) => acc + (o.tax || 0), 0);
  const totalDiscounts = activeOrders.reduce((acc, o) => acc + (o.discount || 0), 0);

  // Void/Cancelled metrics
  const voidedOrdersCount = cancelledOrders.length;
  const voidedRevenue = cancelledOrders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  // Payment Breakdown (100% Real-Time)
  const paymentStats = activeOrders.reduce((acc, o) => {
    const pm = getNormalizedPaymentMethod(o.paymentMethod);
    acc[pm] = (acc[pm] || 0) + (o.totalAmount || 0);
    return acc;
  }, { Cash: 0, UPI: 0, Card: 0, 'Not Paid': 0 });

  // Order Mode / Channel Breakdown (Dine-In, Delivery, Swiggy, Zomato)
  const ORDER_MODES = [
    { key: 'Dine-In',  label: 'Dine-In',  icon: '🍽️',  color: '#6366f1' },
    { key: 'Delivery', label: 'Delivery', icon: '🛵',  color: '#f59e0b' },
    { key: 'Swiggy',   label: 'Swiggy',   icon: '🟠',  color: '#fb923c' },
    { key: 'Zomato',   label: 'Zomato',   icon: '🔴',  color: '#f43f5e' },
  ];
  const orderModeStats = ORDER_MODES.map(m => ({
    ...m,
    count:   activeOrders.filter(o => getNormalizedOrderMode(o.orderMode) === m.key).length,
    revenue: activeOrders.filter(o => getNormalizedOrderMode(o.orderMode) === m.key).reduce((s, o) => s + (o.totalAmount || 0), 0),
  }));
  const maxModeRevenue = Math.max(...orderModeStats.map(m => m.revenue), 1);

  // Top Selling Items Breakdown (100% Real-Time)
  const itemStatsMap = {};
  activeOrders.forEach(o => {
    o.items?.forEach(item => {
      if (!itemStatsMap[item.name]) {
        itemStatsMap[item.name] = { name: item.name, qty: 0, total: 0 };
      }
      itemStatsMap[item.name].qty += item.quantity;
      itemStatsMap[item.name].total += item.price * item.quantity;
    });
  });

  const topSellingItems = Object.values(itemStatsMap)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const maxItemTotal = topSellingItems[0]?.total || 1;

  // Real-Time Monthly Revenue Trend Data (Calculated 100% dynamically per month from all orders)
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyChartData = [];

  for (let i = 5; i >= 0; i--) {
    const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const mIdx = targetDate.getMonth();
    const yr = targetDate.getFullYear();
    const isCurrent = i === 0;

    // Filter all active billed orders belonging strictly to this month & year
    const monthOrders = orders.filter(o => {
      const oDate = new Date(o.createdAt);
      return !o.isCancelled && oDate.getMonth() === mIdx && oDate.getFullYear() === yr;
    });

    const monthRevenue = monthOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const monthOrderCount = monthOrders.length;

    monthlyChartData.push({
      label: `${monthNames[mIdx]}${isCurrent ? ' (Now)' : ''}`,
      revenue: monthRevenue,
      count: monthOrderCount,
      active: isCurrent
    });
  }

  const maxChartRevenue = Math.max(...monthlyChartData.map(d => d.revenue), 1);

  // Dynamic Category Revenue Breakdown
  const categoryTotals = { Wraps: 0, Platters: 0, Sides: 0, Beverages: 0 };
  activeOrders.forEach(o => {
    o.items?.forEach(item => {
      const catKey = item.category === 'wraps' || item.id?.startsWith('sh') ? 'Wraps'
                   : item.category === 'plates' || item.id?.startsWith('pl') ? 'Platters'
                   : item.category === 'sides' || item.id?.startsWith('sd') ? 'Sides'
                   : 'Beverages';
      categoryTotals[catKey] = (categoryTotals[catKey] || 0) + (item.price * item.quantity);
    });
  });

  // Export Sales Report CSV
  const handleExportCSV = () => {
    let csv = "Order ID,Order Number,Date,Time,Order Mode,Payment Method,Subtotal,Tax (GST 5%),Discount,Total Amount (INR)\n";
    filteredOrders.forEach(o => {
      const d = new Date(o.createdAt);
      csv += `"${o.id}","${o.orderNumber}","${d.toLocaleDateString()}","${d.toLocaleTimeString()}","${o.orderMode}","${o.paymentMethod}",${o.subtotal},${o.tax},${o.discount},${o.totalAmount}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `Shawarma_POS_Realtime_Sales_Report_${timeRange}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="admin-layout">
      {/* Top Header Controls */}
      <div className="admin-card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <BarChart3 size={24} style={{ color: 'var(--accent-gold)' }} />
              <span>Real-Time Sales & Revenue Analytics Report</span>
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Analytics calculated 100% dynamically from live billed orders stored in IndexedDB.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Time Filter Buttons — disabled when a specific date is selected */}
            <div style={{ display: 'flex', background: 'var(--bg-primary)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', opacity: selectedDate ? 0.4 : 1, pointerEvents: selectedDate ? 'none' : 'auto' }}>
              {[
                { id: 'SHIFT', label: '⚡ This Shift' },
                { id: 'WEEK', label: '7 Days' },
                { id: 'MONTH', label: 'This Month' },
                { id: 'ALL', label: 'All Time' }
              ].map(t => (
                <button
                  key={t.id}
                  className={`nav-tab-btn ${timeRange === t.id ? 'active' : ''}`}
                  onClick={() => setTimeRange(t.id)}
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Date Picker — overrides time range when set */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} style={{ color: 'var(--text-muted)' }} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  background: selectedDate ? 'rgba(99,102,241,0.15)' : 'var(--bg-secondary)',
                  border: selectedDate ? '1px solid rgba(99,102,241,0.6)' : '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '6px 10px',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate('')}
                  style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.35)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', padding: '5px 10px', fontSize: '0.78rem', cursor: 'pointer', fontWeight: 600 }}
                >
                  ✕ Clear Date
                </button>
              )}
            </div>

            {/* Export CSV Button */}
            <button className="btn-primary" onClick={handleExportCSV} style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
              <Download size={16} />
              <span>Export Report CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Metrics Summary Bar */}
      <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="admin-card" style={{ gap: '6px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <DollarSign size={16} className="text-amber-500" /> Billed Revenue
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)' }}>
            ₹{totalRevenue.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>From {totalOrders} orders</span>
        </div>

        <div className="admin-card" style={{ gap: '6px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ShoppingBag size={16} /> Billed Orders
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {totalOrders}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg order: ₹{avgOrderValue.toFixed(0)}</span>
        </div>

        <div className="admin-card" style={{ gap: '6px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Tag size={16} style={{ color: 'var(--accent-rose)' }} /> Total Discounts
          </span>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-rose)', fontFamily: 'var(--font-mono)' }}>
            ₹{totalDiscounts.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Applied across orders</span>
        </div>

        <div className="admin-card" style={{ gap: '6px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PieChart size={16} style={{ color: 'var(--accent-emerald)' }} /> Payment Mix
          </span>
          <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '2px', fontFamily: 'var(--font-mono)' }}>
            <div>Cash: ₹{paymentStats.Cash.toFixed(0)}</div>
            <div>UPI: ₹{paymentStats.UPI.toFixed(0)}</div>
            <div>Card: ₹{paymentStats.Card.toFixed(0)}</div>
            {paymentStats['Not Paid'] > 0 && (
              <div style={{ color: '#f87171', fontWeight: 700 }}>Not Paid: ₹{paymentStats['Not Paid'].toFixed(0)}</div>
            )}
          </div>
        </div>

        <div className="admin-card" style={{ gap: '6px', borderLeft: '3px solid var(--accent-rose)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertTriangle size={16} style={{ color: 'var(--accent-rose)' }} /> Voided / Cancelled Sales
          </span>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent-rose)', fontFamily: 'var(--font-mono)' }}>
            ₹{voidedRevenue.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{voidedOrdersCount} voided orders</span>
        </div>
      </div>

      {/* Interactive Real-Time Visual Graphs Grid */}
      <div className="admin-grid" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Real-Time Monthly Revenue Trend Graph */}
        <div className="admin-card">
          <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <BarChart3 size={20} />
              <span>Real-Time Monthly Billed Sales Trend (6 Months)</span>
            </div>
            <span className="brand-badge">REAL-TIME</span>
          </div>

          <div style={{ height: '240px', padding: '20px 10px 10px 10px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: '16px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', position: 'relative' }}>
            {monthlyChartData.map((item, idx) => {
              const heightPercent = maxChartRevenue > 0 && item.revenue > 0
                ? Math.max(10, (item.revenue / maxChartRevenue) * 100)
                : 5;

              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: item.revenue > 0 ? '#a5b4fc' : 'var(--text-muted)' }}>
                    ₹{item.revenue.toFixed(0)}
                  </span>

                  {/* Bar Column */}
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '52px',
                      height: `${heightPercent}%`,
                      background: item.revenue > 0
                        ? item.active
                          ? 'linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%)'
                          : 'linear-gradient(180deg, #38bdf8 0%, #1e40af 100%)'
                        : 'rgba(255,255,255,0.04)',
                      borderRadius: '8px 8px 0 0',
                      boxShadow: item.revenue > 0 && item.active ? '0 0 20px rgba(99, 102, 241, 0.5)' : 'none',
                      transition: 'height 0.4s ease'
                    }}
                  />

                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: item.active ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-Time Top 5 Bestselling Products Leaderboard */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Award size={20} />
            <span>Top Bestselling Items (Real-Time)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {topSellingItems.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px' }}>
                No billed items recorded for this filter. Place an order in POS Billing to see live metrics update!
              </div>
            ) : (
              topSellingItems.map((item, idx) => {
                const widthPercent = (item.total / maxItemTotal) * 100;
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: 700 }}>#{idx + 1} {item.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)', fontWeight: 700 }}>
                        ₹{item.total} ({item.qty} sold)
                      </span>
                    </div>

                    <div style={{ height: '8px', background: 'var(--bg-primary)', borderRadius: '99px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                      <div
                        style={{
                          width: `${widthPercent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, var(--accent-gold), var(--accent-amber))',
                          borderRadius: '99px'
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Category Sales Breakdown Card */}
      <div className="admin-card">
        <div className="admin-card-title">
          <PieChart size={20} />
          <span>Category Sales Revenue Distribution (Real-Time)</span>
        </div>

        <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          {Object.entries(categoryTotals).map(([catName, amt]) => {
            const catPercent = totalRevenue > 0 ? ((amt / totalRevenue) * 100).toFixed(1) : '0';
            return (
              <div key={catName} style={{ background: 'var(--bg-primary)', padding: '12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{catName}</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)' }}>
                  ₹{amt.toFixed(2)}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{catPercent}% of total revenue</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Channel Breakdown Card */}
      <div className="admin-card">
        <div className="admin-card-title">
          <ShoppingBag size={20} />
          <span>Order Channel Breakdown (Real-Time)</span>
          <span className="brand-badge">LIVE</span>
        </div>

        <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          {orderModeStats.map(m => {
            const barWidth = maxModeRevenue > 0 ? (m.revenue / maxModeRevenue) * 100 : 0;
            const pct = totalRevenue > 0 ? ((m.revenue / totalRevenue) * 100).toFixed(1) : '0';
            return (
              <div key={m.key} style={{
                background: 'var(--bg-primary)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${m.color}44`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {m.icon} {m.label}
                  </span>
                  <span style={{
                    background: `${m.color}22`,
                    color: m.color,
                    border: `1px solid ${m.color}55`,
                    borderRadius: '12px',
                    padding: '2px 10px',
                    fontSize: '0.78rem',
                    fontWeight: 700
                  }}>
                    {m.count} orders
                  </span>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: m.color, fontFamily: 'var(--font-mono)' }}>
                  ₹{m.revenue.toFixed(0)}
                </div>
                {/* Progress bar */}
                <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${barWidth}%`,
                    height: '100%',
                    background: m.color,
                    borderRadius: '99px',
                    transition: 'width 0.4s ease'
                  }} />
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pct}% of total revenue</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filtered Sales Transaction History Table */}
      <div className="admin-card">
        <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={20} />
            <span>Real-Time Sales Order Ledger ({filteredOrders.length} records)</span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {['ALL', 'Cash', 'UPI', 'Card', 'Not Paid'].map(pm => (
              <button
                key={pm}
                className={`nav-tab-btn ${paymentFilter === pm ? 'active' : ''}`}
                onClick={() => setPaymentFilter(pm)}
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
              >
                {pm}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px' }}>Order #</th>
                <th style={{ padding: '12px' }}>Date & Time</th>
                <th style={{ padding: '12px' }}>Mode</th>
                <th style={{ padding: '12px' }}>Channel</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Subtotal</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Net Total</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No order transactions recorded for this filter. Place an order in POS Billing to see live records here!
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr 
                    key={order.id} 
                    style={{ 
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: order.isCancelled ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
                      opacity: order.isCancelled ? 0.75 : 1,
                      textDecoration: order.isCancelled ? 'line-through' : 'none'
                    }}
                  >
                    <td style={{ padding: '12px', fontWeight: 'bold', fontFamily: 'var(--font-mono)', color: order.isCancelled ? '#ef4444' : undefined }}>
                      {order.isCancelled && <span style={{ marginRight: '6px', background: '#ef4444', color: '#fff', fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', textDecoration: 'none', display: 'inline-block' }}>CANCELLED</span>}
                      {order.orderNumber}
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="brand-badge">{order.orderMode}</span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <select
                        value={order.paymentMethod || 'Cash'}
                        disabled={order.isCancelled}
                        onChange={(e) => onUpdatePaymentMethod && onUpdatePaymentMethod(order.id, e.target.value)}
                        style={{
                          background: order.paymentMethod === 'Cash' ? 'rgba(34, 197, 94, 0.2)'
                            : order.paymentMethod === 'UPI' ? 'rgba(168, 85, 247, 0.2)'
                            : order.paymentMethod === 'Card' ? 'rgba(59, 130, 246, 0.2)'
                            : 'rgba(244, 63, 94, 0.2)',
                          color: order.paymentMethod === 'Cash' ? '#4ade80'
                            : order.paymentMethod === 'UPI' ? '#c084fc'
                            : order.paymentMethod === 'Card' ? '#60a5fa'
                            : '#f87171',
                          border: order.paymentMethod === 'Cash' ? '1px solid rgba(74, 222, 128, 0.4)'
                            : order.paymentMethod === 'UPI' ? '1px solid rgba(192, 132, 252, 0.4)'
                            : order.paymentMethod === 'Card' ? '1px solid rgba(96, 165, 250, 0.4)'
                            : '1px solid rgba(244, 63, 94, 0.5)',
                          borderRadius: '6px',
                          padding: '4px 8px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          outline: 'none'
                        }}
                        title="Click to change payment mode"
                      >
                        <option value="Cash" style={{ background: '#1e293b', color: '#fff' }}>💵 Cash</option>
                        <option value="UPI" style={{ background: '#1e293b', color: '#fff' }}>📱 UPI</option>
                        <option value="Card" style={{ background: '#1e293b', color: '#fff' }}>💳 Card</option>
                        <option value="Not Paid" style={{ background: '#1e293b', color: '#f87171' }}>⏳ Not Paid</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                      ₹{order.subtotal?.toFixed(2)}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'var(--font-mono)', color: order.isCancelled ? '#ef4444' : 'var(--accent-indigo)' }}>
                      ₹{order.totalAmount?.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
