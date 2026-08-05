import React, { useState } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, User, Hash, ChefHat, Printer } from 'lucide-react';

export default function AtomicCart({
  cartItems,
  onUpdateQty,
  onUpdateNote,
  onRemoveItem,
  onClearCart,
  orderMode,
  setOrderMode,
  customerName,
  setCustomerName,
  tableNumber,
  setTableNumber,
  onCheckout,
  onSendToKitchen,
  isShiftOpen,
  onOpenShiftModal
}) {
  const [discountPercent, setDiscountPercent] = useState(0);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Cash'); // 'Cash' | 'UPI' | 'Card'

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = 0;
  const discount = (subtotal * discountPercent) / 100;
  const totalAmount = Math.max(0, subtotal - discount);

  return (
    <div className="cart-sidebar">
      {/* Header */}
      <div className="cart-header">
        <div className="cart-title">
          <ShoppingCart size={20} className="text-amber-500" />
          <span>Active Cart ({cartItems.reduce((a, b) => a + b.quantity, 0)})</span>
        </div>
        {cartItems.length > 0 && (
          <button className="close-btn" onClick={onClearCart} title="Clear Cart">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* Transactional Order Mode Selectors (Takeaway & Delivery) */}
      <div className="cart-mode-selector">
        {['Takeaway', 'Delivery'].map(mode => (
          <button
            key={mode}
            className={`mode-btn ${orderMode === mode ? 'active' : ''}`}
            onClick={() => setOrderMode(mode)}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Customer Name input */}
      <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-primary)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <User size={14} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Customer Name / Mobile (Optional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.85rem' }}
          />
        </div>
      </div>

      {/* Cart Items List */}
      <div className="cart-items-list">
        {cartItems.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', margin: 'auto' }}>
            <ShoppingCart size={48} style={{ opacity: 0.2, marginBottom: '12px' }} />
            <p style={{ fontWeight: 600 }}>Cart is Empty</p>
            <p style={{ fontSize: '0.8rem' }}>Tap any Shawarma item to add</p>
          </div>
        ) : (
          cartItems.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-header">
                <span className="cart-item-title">{item.name}</span>
                <span className="cart-item-price">₹{item.price * item.quantity}</span>
              </div>

              <input
                type="text"
                className="cart-item-note-input"
                placeholder="Special note (e.g. Extra Toum, No Pickles)"
                value={item.notes || ''}
                onChange={(e) => onUpdateNote(item.id, e.target.value)}
              />

              <div className="cart-item-controls">
                <div className="qty-controls">
                  <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.quantity - 1)}>
                    <Minus size={14} />
                  </button>
                  <span className="qty-val">{item.quantity}</span>
                  <button className="qty-btn" onClick={() => onUpdateQty(item.id, item.quantity + 1)}>
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  style={{ background: 'transparent', border: 'none', color: 'var(--status-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  onClick={() => onRemoveItem(item.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary Footer */}
      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>₹{subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="summary-row" style={{ color: 'var(--status-success)' }}>
            <span>Discount ({discountPercent}%)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>-₹{discount.toFixed(2)}</span>
          </div>
        )}

        <div className="summary-row total">
          <span>Total Payable</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-indigo)' }}>₹{totalAmount.toFixed(2)}</span>
        </div>

        {!isShiftOpen ? (
          <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ padding: '10px 12px', background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', textAlign: 'center', fontWeight: 600 }}>
              ⚠️ Shift is Closed! Please open shift to start billing.
            </div>
            <button
              className="checkout-btn"
              style={{ background: 'var(--grad-amber)', boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)' }}
              onClick={onOpenShiftModal}
            >
              <span>OPEN SHIFT TERMINAL</span>
            </button>
          </div>
        ) : (
          <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Payment Method Selector Pills */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'Cash', label: '💵 Cash' },
                { id: 'UPI', label: '📱 UPI' },
                { id: 'Card', label: '💳 Card' }
              ].map(method => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedPaymentMethod(method.id)}
                  style={{
                    flex: 1,
                    padding: '8px 4px',
                    fontSize: '0.82rem',
                    fontWeight: '800',
                    borderRadius: 'var(--radius-sm)',
                    border: selectedPaymentMethod === method.id ? '2px solid var(--accent-indigo)' : '1px solid var(--border-color)',
                    background: selectedPaymentMethod === method.id ? 'rgba(99, 102, 241, 0.25)' : 'var(--bg-primary)',
                    color: selectedPaymentMethod === method.id ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {method.label}
                </button>
              ))}
            </div>

            {/* Print Bill & KOT Button */}
            <button
              className="checkout-btn"
              disabled={cartItems.length === 0}
              onClick={() => onSendToKitchen(selectedPaymentMethod)}
              style={{ width: '100%', background: 'var(--grad-indigo)', boxShadow: '0 0 25px rgba(99, 102, 241, 0.45)', fontSize: '1.05rem', padding: '16px', fontWeight: 800, gap: '10px' }}
            >
              <Printer size={20} />
              <span>PRINT BILL & KOT ({selectedPaymentMethod.toUpperCase()})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
