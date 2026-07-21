import React, { useState } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, User, Hash } from 'lucide-react';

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
  onCheckout
}) {
  const [discountPercent, setDiscountPercent] = useState(0);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const taxRate = 0.05; // 5% GST
  const tax = subtotal * taxRate;
  const discount = (subtotal * discountPercent) / 100;
  const totalAmount = Math.max(0, subtotal + tax - discount);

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

      {/* Transactional Order Mode Selectors */}
      <div className="cart-mode-selector">
        {['Dine-In', 'Takeaway', 'Delivery'].map(mode => (
          <button
            key={mode}
            className={`mode-btn ${orderMode === mode ? 'active' : ''}`}
            onClick={() => setOrderMode(mode)}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Customer & Table details */}
      <div style={{ padding: '10px 20px', display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)' }}>
        {orderMode === 'Dine-In' ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-primary)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <Hash size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Table No. (e.g. T-4)"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.85rem' }}
            />
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-primary)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <User size={14} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Customer Name / Phone"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: '#fff', outline: 'none', width: '100%', fontSize: '0.85rem' }}
            />
          </div>
        )}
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
        <div className="summary-row">
          <span>GST (5%)</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>₹{tax.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="summary-row" style={{ color: 'var(--status-success)' }}>
            <span>Discount ({discountPercent}%)</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>-₹{discount.toFixed(2)}</span>
          </div>
        )}

        <div className="summary-row total">
          <span>Total Payable</span>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)' }}>₹{totalAmount.toFixed(2)}</span>
        </div>

        <button
          className="checkout-btn"
          disabled={cartItems.length === 0}
          onClick={() => onCheckout({ subtotal, tax, discount, totalAmount })}
        >
          <CreditCard size={20} />
          <span>PAY ₹{totalAmount.toFixed(2)}</span>
        </button>
      </div>
    </div>
  );
}
