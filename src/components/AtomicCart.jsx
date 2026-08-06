import React, { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, User, Hash, ChefHat, Printer, Tag } from 'lucide-react';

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
  onOpenShiftModal,
  editingOrder,
  onCancelEdit
}) {
  const [discountType, setDiscountType] = useState('PERCENT'); // 'PERCENT' | 'FLAT'
  const [discountInput, setDiscountInput] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('Cash'); // 'Cash' | 'UPI' | 'Card' | 'Not Paid'

  // Pre-fill state when editing an existing order
  useEffect(() => {
    if (editingOrder) {
      setDiscountType(editingOrder.discountType || 'PERCENT');
      setDiscountInput(editingOrder.discountValue ? String(editingOrder.discountValue) : '');
      setSelectedPaymentMethod(editingOrder.paymentMethod || 'Cash');
    } else {
      setDiscountInput('');
      setSelectedPaymentMethod('Cash');
    }
  }, [editingOrder]);

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = 0;

  const numVal = Math.max(0, parseFloat(discountInput) || 0);
  let discountAmount = 0;
  if (discountType === 'PERCENT') {
    discountAmount = (subtotal * numVal) / 100;
  } else {
    discountAmount = numVal;
  }
  discountAmount = Math.min(subtotal, Math.max(0, discountAmount));
  const totalAmount = Math.max(0, subtotal - discountAmount);

  return (
    <div className="cart-sidebar">
      {/* Header */}
      <div 
        className="cart-header" 
        style={{
          background: editingOrder ? 'linear-gradient(135deg, #be123c, #881337)' : undefined,
          borderBottom: editingOrder ? '1px solid rgba(239, 68, 68, 0.4)' : undefined,
          transition: 'all 0.3s ease'
        }}
      >
        <div className="cart-title">
          <ShoppingCart size={20} className={editingOrder ? "text-white" : "text-amber-500"} />
          <span style={{ color: editingOrder ? '#fff' : undefined }}>
            {editingOrder ? `Editing Bill #${editingOrder.orderNumber}` : `Active Cart (${cartItems.reduce((a, b) => a + b.quantity, 0)})`}
          </span>
        </div>
        {editingOrder ? (
          <button 
            type="button"
            onClick={onCancelEdit}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '4px',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 800,
              padding: '4px 10px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Cancel Edit
          </button>
        ) : (
          cartItems.length > 0 && (
            <button className="close-btn" onClick={onClearCart} title="Clear Cart">
              <Trash2 size={18} />
            </button>
          )
        )}
      </div>

      {/* Transactional Order Mode Selectors */}
      <div className="cart-mode-selector">
        {['Dine-In', 'Delivery', 'Swiggy', 'Zomato'].map(mode => (
          <button
            key={mode}
            className={`mode-btn ${orderMode === mode ? 'active' : ''}`}
            onClick={() => setOrderMode(mode)}
          >
            {mode === 'Swiggy' ? '🟠 Swiggy' : mode === 'Zomato' ? '🔴 Zomato' : mode}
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
        {/* Interactive Discount Control Panel */}
        <div style={{ background: 'var(--bg-primary)', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Tag size={14} className="text-amber-500" /> Apply Discount
            </span>
            {discountAmount > 0 && (
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--accent-rose)' }}>
                -₹{discountAmount.toFixed(2)} ({discountType === 'PERCENT' ? `${numVal}%` : 'Flat ₹'})
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setDiscountType('PERCENT')}
              style={{
                padding: '6px 10px',
                fontSize: '0.78rem',
                fontWeight: '800',
                borderRadius: 'var(--radius-sm)',
                border: discountType === 'PERCENT' ? '2px solid var(--accent-indigo)' : '1px solid var(--border-color)',
                background: discountType === 'PERCENT' ? 'rgba(99, 102, 241, 0.25)' : 'var(--bg-card)',
                color: discountType === 'PERCENT' ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              % Off
            </button>

            <button
              type="button"
              onClick={() => setDiscountType('FLAT')}
              style={{
                padding: '6px 10px',
                fontSize: '0.78rem',
                fontWeight: '800',
                borderRadius: 'var(--radius-sm)',
                border: discountType === 'FLAT' ? '2px solid var(--accent-indigo)' : '1px solid var(--border-color)',
                background: discountType === 'FLAT' ? 'rgba(99, 102, 241, 0.25)' : 'var(--bg-card)',
                color: discountType === 'FLAT' ? '#ffffff' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              ₹ Off
            </button>

            <input
              type="number"
              min="0"
              placeholder={discountType === 'PERCENT' ? 'Discount %' : 'Discount ₹'}
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              style={{
                flex: 1,
                padding: '6px 10px',
                fontSize: '0.85rem',
                fontWeight: '700',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                color: '#ffffff',
                outline: 'none'
              }}
            />

            {discountInput && (
              <button
                type="button"
                onClick={() => setDiscountInput('')}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1rem', padding: '0 4px' }}
                title="Clear discount"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        <div className="summary-row">
          <span>Subtotal</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>₹{subtotal.toFixed(2)}</span>
        </div>
        {discountAmount > 0 && (
          <div className="summary-row" style={{ color: 'var(--accent-rose)' }}>
            <span>Discount ({discountType === 'PERCENT' ? `${numVal}%` : 'Flat ₹'})</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>-₹{discountAmount.toFixed(2)}</span>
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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
              {[
                { id: 'Cash', label: '💵 Cash' },
                { id: 'UPI', label: '📱 UPI' },
                { id: 'Card', label: '💳 Card' },
                { id: 'Not Paid', label: '⏳ Not Paid' }
              ].map(method => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setSelectedPaymentMethod(method.id)}
                  style={{
                    padding: '8px 2px',
                    fontSize: '0.74rem',
                    fontWeight: '800',
                    borderRadius: 'var(--radius-sm)',
                    border: selectedPaymentMethod === method.id 
                      ? (method.id === 'Not Paid' ? '2px solid #ef4444' : '2px solid var(--accent-indigo)')
                      : '1px solid var(--border-color)',
                    background: selectedPaymentMethod === method.id 
                      ? (method.id === 'Not Paid' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(99, 102, 241, 0.25)')
                      : 'var(--bg-primary)',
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
              onClick={() => onSendToKitchen(selectedPaymentMethod, {
                discount: discountAmount,
                discountType,
                discountValue: numVal
              })}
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
