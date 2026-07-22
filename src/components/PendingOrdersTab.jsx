import React from 'react';
import { ChefHat, Clock, CreditCard, Edit3, Trash2, Utensils, CheckCircle2, User, Hash, X } from 'lucide-react';

export default function PendingOrdersTab({
  pendingOrders,
  onSettleOrder,
  onModifyOrder,
  onCancelOrder,
  onCancelItem
}) {
  return (
    <div className="admin-layout">
      {/* Header Banner */}
      <div className="admin-card" style={{ borderLeft: '4px solid var(--accent-amber)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <ChefHat size={36} style={{ color: 'var(--accent-amber)' }} />
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Kitchen Pending Orders Queue</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Orders dispatched to kitchen awaiting food preparation & settlement
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <span className="status-indicator" style={{ border: '1px solid rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.12)', color: 'var(--accent-amber)' }}>
              <span className="dot-pulse" style={{ backgroundColor: 'var(--accent-amber)', boxShadow: '0 0 10px var(--accent-amber)' }} />
              <span style={{ fontWeight: 800 }}>{pendingOrders.length} ORDERS PREPARING</span>
            </span>
          </div>
        </div>
      </div>

      {/* Pending Orders Cards Grid */}
      {pendingOrders.length === 0 ? (
        <div className="admin-card" style={{ textAlign: 'center', padding: '60px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
          <CheckCircle2 size={48} style={{ color: 'var(--accent-emerald)', opacity: 0.6 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>No Pending Kitchen Orders!</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '400px' }}>
            All kitchen orders have been prepared and settled. Send new orders from POS Billing using "SEND TO KITCHEN".
          </p>
        </div>
      ) : (
        <div className="admin-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))' }}>
          {pendingOrders.map((order) => {
            const subtotal = order.items.reduce((acc, item) => acc + item.price * item.quantity, 0);

            return (
              <div
                key={order.id}
                className="admin-card"
                style={{ border: '1px solid rgba(245, 158, 11, 0.3)', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  {/* Card Header: KOT Number & Mode */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
                    <div>
                      <span className="brand-badge" style={{ background: 'var(--grad-amber)', color: '#fff', fontSize: '0.85rem', padding: '4px 10px' }}>
                        {order.kotNumber || order.id}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <Clock size={14} />
                      <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {/* Customer / Table Info */}
                  <div style={{ margin: '12px 0', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', background: 'var(--bg-primary)', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Order Mode</span>
                      <strong style={{ color: '#fff' }}>{order.orderMode}</strong>
                    </div>
                    {order.tableNumber && (
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Table</span>
                        <strong style={{ color: 'var(--accent-indigo)' }}>{order.tableNumber}</strong>
                      </div>
                    )}
                    {order.customerName && (
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Customer</span>
                        <strong style={{ color: '#fff' }}>{order.customerName}</strong>
                      </div>
                    )}
                  </div>

                  {/* Items List with Individual Item Cancel Action */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '12px 0' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Items ({order.items.reduce((a, b) => a + b.quantity, 0)})</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Click ✖ to cancel single item</span>
                    </div>

                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justify: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.88rem',
                          padding: '6px 8px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid rgba(255, 255, 255, 0.04)'
                        }}
                      >
                        <div style={{ flex: 1, paddingRight: '8px' }}>
                          <strong style={{ color: 'var(--accent-amber)', marginRight: '6px' }}>{item.quantity}x</strong>
                          <span>{item.name}</span>
                          {item.notes && (
                            <div style={{ fontSize: '0.75rem', color: 'var(--accent-rose)', fontWeight: 600, marginTop: '2px' }}>
                              * {item.notes}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            ₹{item.price * item.quantity}
                          </span>

                          <button
                            onClick={() => onCancelItem(order.id, idx)}
                            title={`Cancel ${item.name} from kitchen order`}
                            style={{
                              background: 'rgba(244, 63, 94, 0.15)',
                              color: 'var(--accent-rose)',
                              border: '1px solid rgba(244, 63, 94, 0.3)',
                              borderRadius: '4px',
                              padding: '3px 6px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justify: 'center'
                            }}
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Footer: Subtotal & Action Buttons */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Payable Amount</span>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-indigo)' }}>
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 40px', gap: '8px' }}>
                    <button
                      className="btn-primary"
                      onClick={() => onSettleOrder(order)}
                      style={{ padding: '10px', fontSize: '0.82rem', justifyContent: 'center' }}
                      title="Settle & Pay this order"
                    >
                      <CreditCard size={15} />
                      <span>Settle & Pay</span>
                    </button>

                    <button
                      className="nav-tab-btn"
                      onClick={() => onModifyOrder(order)}
                      style={{ padding: '10px', fontSize: '0.82rem', justifyContent: 'center', border: '1px solid var(--border-color)', background: 'var(--bg-primary)' }}
                      title="Modify items or notes in this order"
                    >
                      <Edit3 size={15} />
                      <span>Modify</span>
                    </button>

                    <button
                      className="nav-tab-btn"
                      onClick={() => onCancelOrder(order.id)}
                      style={{ padding: '10px', color: 'var(--accent-rose)', border: '1px solid rgba(244, 63, 94, 0.3)', background: 'rgba(244, 63, 94, 0.1)', justifyContent: 'center' }}
                      title="Cancel Entire Pending Order & Print Cancel Ticket"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
