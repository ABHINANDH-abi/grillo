import React, { useState } from 'react';
import { History, Printer, Search, DollarSign, ShoppingBag, TrendingUp, Calendar, Trash2 } from 'lucide-react';

export default function OrderHistory({ orders, onSelectOrderToReprint, onDeleteOrder, onUpdatePaymentMethod }) {
  const [filterMode, setFilterMode] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter(o => {
    const matchesMode = filterMode === 'ALL' || o.orderMode === filterMode;
    const matchesQuery = o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (o.customerName && o.customerName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesMode && matchesQuery;
  });

  // Calculate analytics metrics
  const totalRevenue = orders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);
  const totalOrders = orders.length;

  const paymentBreakdown = orders.reduce((acc, o) => {
    acc[o.paymentMethod] = (acc[o.paymentMethod] || 0) + (o.totalAmount || 0);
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
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Payment Mix</span>
          <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '4px', fontFamily: 'var(--font-mono)' }}>
            <div>Cash: ₹{(paymentBreakdown['Cash'] || 0).toFixed(0)}</div>
            <div>UPI: ₹{(paymentBreakdown['UPI'] || 0).toFixed(0)}</div>
            <div>Card: ₹{(paymentBreakdown['Card'] || 0).toFixed(0)}</div>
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

          <div style={{ display: 'flex', gap: '8px' }}>
            {['ALL', 'Dine-In', 'Takeaway', 'Delivery'].map(mode => (
              <button
                key={mode}
                className={`nav-tab-btn ${filterMode === mode ? 'active' : ''}`}
                onClick={() => setFilterMode(mode)}
                style={{ padding: '4px 12px', fontSize: '0.8rem' }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="search-container">
          <Search className="search-icon" size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by Order # or Customer Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: '8px 12px 8px 38px', fontSize: '0.85rem' }}
          />
        </div>

        {/* Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '12px' }}>Order #</th>
                <th style={{ padding: '12px' }}>Time</th>
                <th style={{ padding: '12px' }}>Mode</th>
                <th style={{ padding: '12px' }}>Items Summary</th>
                <th style={{ padding: '12px' }}>Payment</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Total</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '12px', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
                      {order.orderNumber}
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="brand-badge">{order.orderMode}</span>
                    </td>
                    <td style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <select
                        value={order.paymentMethod || 'Cash'}
                        onChange={(e) => onUpdatePaymentMethod && onUpdatePaymentMethod(order.id, e.target.value)}
                        style={{
                          background: order.paymentMethod === 'Cash' ? 'rgba(34, 197, 94, 0.2)' : order.paymentMethod === 'UPI' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                          color: order.paymentMethod === 'Cash' ? '#4ade80' : order.paymentMethod === 'UPI' ? '#c084fc' : '#60a5fa',
                          border: order.paymentMethod === 'Cash' ? '1px solid rgba(74, 222, 128, 0.4)' : order.paymentMethod === 'UPI' ? '1px solid rgba(192, 132, 252, 0.4)' : '1px solid rgba(96, 165, 250, 0.4)',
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
                      </select>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold', fontFamily: 'var(--font-mono)' }}>
                      <div style={{ color: 'var(--accent-gold)' }}>₹{order.totalAmount.toFixed(2)}</div>
                      {order.discount > 0 && (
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
