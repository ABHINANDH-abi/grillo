import React from 'react';
import { Printer, X, CheckCircle2 } from 'lucide-react';

export default function ReceiptModal({
  order,
  isOpen,
  onClose
}) {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* On-screen Preview Modal */}
      <div className="modal-overlay no-print-interface">
        <div className="modal-card" style={{ maxWidth: '420px' }}>
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Printer size={18} className="text-amber-500" />
              <span>Thermal Receipt Preview (80mm)</span>
            </div>
            <button className="close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body" style={{ background: '#f8fafc', color: '#0f1117', padding: '24px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
            {/* Thermal Receipt Visual Preview */}
            <div style={{ textAlignment: 'center', textAlign: 'center', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                GRILLO SHAWARMA SHOP
              </h2>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                100% Authentic Spit-Roasted Shawarma
              </div>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                GSTIN: 07AAAAA0000A1Z5 | Ph: +91 98765 00000
              </div>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span>Order #: {order.orderNumber}</span>
              <span>{order.orderMode}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span>Date: {new Date(order.createdAt).toLocaleDateString()}</span>
              <span>Time: {new Date(order.createdAt).toLocaleTimeString()}</span>
            </div>
            {order.customerName && <div style={{ fontSize: '0.75rem' }}>Cust: {order.customerName}</div>}
            {order.tableNumber && <div style={{ fontSize: '0.75rem' }}>Table: {order.tableNumber}</div>}

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            {/* Item Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px dashed #94a3b8' }}>
                  <th style={{ paddingBottom: '4px' }}>Item</th>
                  <th style={{ textAlign: 'center' }}>Qty</th>
                  <th style={{ textAlign: 'right' }}>Amt</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx}>
                    <td style={{ padding: '4px 0' }}>
                      {item.name}
                      {item.notes && <div style={{ fontSize: '0.7rem', color: '#64748b' }}>* {item.notes}</div>}
                    </td>
                    <td style={{ textAlign: 'center', padding: '4px 0' }}>{item.quantity}</td>
                    <td style={{ textAlign: 'right', padding: '4px 0' }}>₹{item.price * item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            {/* Totals Breakdown */}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Subtotal:</span>
              <span>₹{Number(order.subtotal).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>GST (5%):</span>
              <span>₹{Number(order.tax).toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Discount:</span>
                <span>-₹{Number(order.discount).toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.95rem', margin: '4px 0' }}>
              <span>NET TOTAL:</span>
              <span>₹{Number(order.totalAmount).toFixed(2)}</span>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ fontSize: '0.75rem' }}>
              <div>Payment Mode: <strong style={{ textTransform: 'uppercase' }}>{order.paymentMethod}</strong></div>
              {order.cashTendered && <div>Cash Paid: ₹{order.cashTendered} | Change: ₹{order.cashChange}</div>}
              {order.upiRef && <div>UPI Ref: {order.upiRef}</div>}
              {order.cardRef && <div>Card Auth: {order.cardRef}</div>}
            </div>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.75rem' }}>
              <div>*** Thank You! Visit Again ***</div>
              <div>Powered by Shawarma POS Engine</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ padding: '16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePrint}>
              <Printer size={18} />
              <span>Print 80mm Receipt</span>
            </button>
            <button className="nav-tab-btn" onClick={onClose} style={{ border: '1px solid var(--border-color)' }}>
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Hidden Thermal Print Container for Browser Print Pipeline */}
      <div className="thermal-receipt-print-wrapper">
        <div className="thermal-header">
          <div className="thermal-title">GRILLO SHAWARMA SHOP</div>
          <div className="thermal-subtitle">100% Authentic Spit-Roasted Shawarma</div>
          <div className="thermal-subtitle">GSTIN: 07AAAAA0000A1Z5</div>
        </div>

        <div className="receipt-divider" />

        <div>Order #: {order.orderNumber} ({order.orderMode})</div>
        <div>Date: {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString()}</div>
        {order.customerName && <div>Customer: {order.customerName}</div>}
        {order.tableNumber && <div>Table: {order.tableNumber}</div>}

        <div className="receipt-divider" />

        <table className="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th className="text-center">Qty</th>
              <th className="text-right">Amt</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx}>
                <td>
                  {item.name}
                  {item.notes && <div>* {item.notes}</div>}
                </td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">₹{item.price * item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-divider" />

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Subtotal:</span>
          <span>₹{Number(order.subtotal).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>GST (5%):</span>
          <span>₹{Number(order.tax).toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }} className="bold">
          <span>NET TOTAL:</span>
          <span>₹{Number(order.totalAmount).toFixed(2)}</span>
        </div>

        <div className="receipt-divider" />

        <div>Payment: {order.paymentMethod}</div>
        {order.cashTendered && <div>Paid: ₹{order.cashTendered} | Change: ₹{order.cashChange}</div>}

        <div className="thermal-footer">
          <div>*** Thank You! Visit Again ***</div>
        </div>
      </div>
    </>
  );
}
