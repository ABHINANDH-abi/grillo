import React, { useState } from 'react';
import { History, Printer, Search, DollarSign, ShoppingBag, TrendingUp, Calendar, Trash2, Truck, CheckCircle2, Clock, Edit3 } from 'lucide-react';

export default function OrderHistory({ orders, onSelectOrderToReprint, onDeleteOrder, onUpdatePaymentMethod, onUpdateDeliveryStatus, onEditOrder, onCancelOrder }) {
  const [filterMode, setFilterMode] = useState('ALL');
  const [deliveryFilter, setDeliveryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(''); // 'YYYY-MM-DD' or '' for all

  // Attribute orders before 6AM to the previous day (handles late-night shifts crossing midnight)
  const getShiftDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (d.getHours() < 6) d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  };

  const filteredOrders = (orders || []).filter(o => {
    if (!o) return false;
    const matchesMode = filterMode === 'ALL' || o.orderMode === filterMode;
    const matchesDelivery = deliveryFilter === 'ALL' ||
      (deliveryFilter === 'DELIVERED' && o.isDelivered) ||
      (deliveryFilter === 'PENDING' && !o.isDelivered);
    const matchesDate = !selectedDate || getShiftDate(o.createdAt) === selectedDate;
    const orderNo = (o.orderNumber || '').toString().toLowerCase();
    const kotNo = (o.kotNumber || '').toString().toLowerCase();
    const custName = (o.customerName || '').toString().toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q || orderNo.includes(q) || kotNo.includes(q) || custName.includes(q);
    return matchesMode && matchesDelivery && matchesDate && matchesQuery;
  });

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Calculate analytics metrics
  const totalRevenue = (orders || []).reduce((acc, o) => acc + (Number(o?.totalAmount) || 0), 0);
  const totalOrders = (orders || []).length;
  const deliveredCount = (orders || []).filter(o => o?.isDelivered).length;
  const pendingCount = totalOrders - deliveredCount;

  const paymentBreakdown = (orders || []).reduce((acc, o) => {
    if (!o) return acc;
    const pm = o.paymentMethod || 'Cash';
    acc[pm] = (acc[pm] || 0) + (Number(o.totalAmount) || 0);
    return acc;
  }, {});

  return (
    <div className="admin-layout">
      {/* Transactional Metrics Cards Bar */}
      <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="admin-card" style={{ gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Sales Revenue</span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)' }}>
            ₹{totalRevenue.toFixed(2)}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--status-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingUp size={14} /> +14.2% today
          </span>
        </div>

        <div className="admin-card" style={{ gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Orders Completed</span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {totalOrders}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg ₹{(totalRevenue / (totalOrders || 1)).toFixed(0)} / order</span>
        </div>

        <div className="admin-card" style={{ gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Delivery Status</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={14} color="#4ade80" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4ade80', fontFamily: 'var(--font-mono)' }}>{deliveredCount} Delivered</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={14} color="#fb923c" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fb923c', fontFamily: 'var(--font-mono)' }}>{pendingCount} Pending</span>
            </div>
          </div>
        </div>
      </div>

      {/* Orders Filter & History Table */}
      <div className="admin-card">
        <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <History size={20} />
            <span>Completed Orders Log</span>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Order Mode Filter */}
            {['ALL', 'Dine-In', 'Delivery', 'Swiggy', 'Zomato'].map(mode => (
              <button
                key={mode}
                className={`nav-tab-btn ${filterMode === mode ? 'active' : ''}`}
                onClick={() => setFilterMode(mode)}
                style={{ padding: '4px 12px', fontSize: '0.8rem' }}
              >
                {mode}
              </button>
            ))}
            <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />
            {/* Delivery Status Filter */}
            {[['ALL', '📋 All'], ['PENDING', '🕐 Pending'], ['DELIVERED', '✅ Delivered']].map(([val, label]) => (
              <button
                key={val}
                className={`nav-tab-btn ${deliveryFilter === val ? 'active' : ''}`}
                onClick={() => setDeliveryFilter(val)}
                style={{ padding: '4px 12px', fontSize: '0.8rem' }}
              >
                {label}
              </button>
            ))}
            <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />
            {/* Date Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  background: selectedDate ? 'rgba(99,102,241,0.15)' : 'var(--bg-primary)',
                  border: selectedDate ? '1px solid rgba(99,102,241,0.5)' : '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 8px',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate('')}
                  style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', padding: '3px 8px', fontSize: '0.75rem', cursor: 'pointer' }}
                >
                  ✕ Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Search + Active Date Badge */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div className="search-container" style={{ flex: 1 }}>
            <Search className="search-icon" size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by Bill #, KOT #, Customer Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ padding: '8px 12px 8px 38px', fontSize: '0.85rem' }}
            />
          </div>
          {selectedDate && (
            <div style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', color: 'var(--accent-indigo)', borderRadius: 'var(--radius-sm)', padding: '6px 12px', fontSize: '0.82rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
              📅 {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} — {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px' }}>Bill #</th>
                <th style={{ padding: '12px' }}>KOT #</th>
                <th style={{ padding: '12px' }}>Date &amp; Time</th>
                <th style={{ padding: '12px' }}>Mode</th>
                <th style={{ padding: '12px' }}>Items Summary</th>
                <th style={{ padding: '12px' }}>Payment</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Delivered</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Total</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr
                    key={order.id}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: order.isCancelled 
                        ? 'rgba(239, 68, 68, 0.05)' 
                        : order.isDelivered ? 'rgba(74, 222, 128, 0.03)' : 'transparent',
                      opacity: order.isCancelled ? 0.75 : 1,
                      textDecoration: order.isCancelled ? 'line-through' : 'none',
                      transition: 'background 0.3s'
                    }}
                  >
                    <td style={{ padding: '12px', fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: '1rem', color: order.isCancelled ? '#ef4444' : 'var(--accent-gold)' }}>
                      {order.isCancelled && <span style={{ display: 'block', background: '#ef4444', color: '#fff', fontSize: '0.6rem', padding: '2px 5px', borderRadius: '4px', textDecoration: 'none', marginBottom: '3px', width: 'fit-content' }}>CANCELLED</span>}
                      #{order.orderNumber}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 'bold', fontFamily: 'var(--font-mono)', fontSize: '1rem', color: order.isCancelled ? '#ef4444' : 'var(--accent-indigo)' }}>
                      {order.kotNumber ? order.kotNumber.toString().replace(/^KOT-/i, 'KOT-') : '—'}
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : ''}
                      </div>
                      <div style={{ marginTop: '2px' }}>{formatTime(order.createdAt)}</div>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="brand-badge">{order.orderMode || 'Dine-In'}</span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {(order.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ')}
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
                        title="Click to change payment mode for this bill"
                      >
                        <option value="Cash" style={{ background: '#1e293b', color: '#fff' }}>💵 Cash</option>
                        <option value="UPI" style={{ background: '#1e293b', color: '#fff' }}>📱 UPI</option>
                        <option value="Card" style={{ background: '#1e293b', color: '#fff' }}>💳 Card</option>
                        <option value="Not Paid" style={{ background: '#1e293b', color: '#f87171' }}>⏳ Not Paid</option>
                      </select>
                    </td>

                    {/* ── Delivery Toggle ── */}
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <button
                        onClick={() => onUpdateDeliveryStatus && onUpdateDeliveryStatus(order.id, !order.isDelivered)}
                        disabled={order.isCancelled}
                        title={order.isCancelled ? 'Cancelled order' : (order.isDelivered ? 'Mark as Not Delivered' : 'Mark as Delivered')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '5px 12px',
                          borderRadius: '20px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          transition: 'all 0.25s ease',
                          background: order.isDelivered
                            ? 'rgba(74, 222, 128, 0.15)'
                            : 'rgba(251, 146, 60, 0.15)',
                          color: order.isDelivered ? '#4ade80' : '#fb923c',
                          border: order.isDelivered
                            ? '1px solid rgba(74, 222, 128, 0.4)'
                            : '1px solid rgba(251, 146, 60, 0.4)',
                        }}
                      >
                        {order.isDelivered
                          ? <><CheckCircle2 size={13} /> Delivered</>
                          : <><Truck size={13} /> Not Delivered</>}
                      </button>
                      {order.isDelivered && order.deliveredAt && (
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                          {formatTime(order.deliveredAt)}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
                      <div style={{ color: 'var(--accent-gold)' }}>₹{Number(order.totalAmount || 0).toFixed(2)}</div>
                      {Number(order.discount || 0) > 0 && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--accent-rose)', fontWeight: 600 }}>
                          Disc: -₹{Number(order.discount).toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <button
                          className="add-btn"
                          style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          onClick={() => onSelectOrderToReprint(order, 'RECEIPT')}
                          title="Reprint Cash Receipt ONLY"
                        >
                          <Printer size={13} />
                          <span>Bill</span>
                        </button>

                        <button
                          className="add-btn"
                          style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--grad-amber)' }}
                          onClick={() => onSelectOrderToReprint(order, 'KOT')}
                          title="Reprint Kitchen KOT ONLY"
                        >
                          <Printer size={13} />
                          <span>KOT</span>
                        </button>

                        {!order.isCancelled ? (
                          <>
                            <button
                              className="add-btn"
                              style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #4f46e5, #6366f1)' }}
                              onClick={() => onEditOrder && onEditOrder(order)}
                              title="Edit Items / Payments for this Bill"
                            >
                              <Edit3 size={13} />
                              <span>Edit</span>
                            </button>

                            <button
                              className="add-btn"
                              style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'linear-gradient(135deg, #be123c, #ef4444)' }}
                              onClick={() => onCancelOrder && onCancelOrder(order.id)}
                              title="Cancel/Void this Bill"
                            >
                              <Trash2 size={13} />
                              <span>Cancel</span>
                            </button>
                          </>
                        ) : (
                          <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: 'bold', padding: '4px 10px' }}>VOID</span>
                        )}
                      </div>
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
