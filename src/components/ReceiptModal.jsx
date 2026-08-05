import React, { useEffect } from 'react';
import { Printer, X } from 'lucide-react';

export default function ReceiptModal({
  order,
  isOpen,
  onClose
}) {
  // ⚠️ All hooks MUST be before any early returns (Rules of Hooks)
  // Auto-print as soon as the receipt modal opens after payment
  useEffect(() => {
    if (!isOpen || !order) return;
    const timer = setTimeout(() => {
      window.print();
    }, 100);
    return () => clearTimeout(timer);
  }, [isOpen, order]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const totalQty = order.items ? order.items.reduce((sum, item) => sum + (item.quantity || 1), 0) : 0;
  const orderDate = new Date(order.createdAt || Date.now());
  const formattedDate = `${String(orderDate.getDate()).padStart(2, '0')}/${String(orderDate.getMonth() + 1).padStart(2, '0')}/${String(orderDate.getFullYear()).slice(-2)} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(2, '0')}`;

  const tokenNumber = order.tokenNumber || (order.kotNumber ? String(order.kotNumber).replace('KOT-', '') : '215');
  const cashierName = order.cashier || 'biller';

  return (
    <>
      {/* On-screen Preview Modal */}
      <div className="modal-overlay no-print-interface">
        <div className="modal-card" style={{ maxWidth: '420px', border: '1px solid rgba(99, 102, 241, 0.3)', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)' }}>
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-indigo)' }}>
              <Printer size={18} />
              <span>Customer Cash Bill Receipt (80mm)</span>
            </div>
            <button className="close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body" style={{ background: '#ffffff', color: '#000000', padding: '20px', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.85rem', overflowY: 'auto', flex: 1, maxHeight: 'calc(90vh - 130px)' }}>
            {/* Header & Logo: 5x3 Logo on top, 8x3 GRILL'O text under */}
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" style={{ width: '100%', maxWidth: '280px', height: 'auto', display: 'block', margin: '0 auto' }}>
                {/* 5x3 CIRCULAR EMBLEM LOGO (TOP) */}
                <g transform="translate(50, 0)">
                  <circle cx="150" cy="58" r="52" fill="none" stroke="#000000" strokeWidth="6"/>
                  <circle cx="150" cy="58" r="44" fill="none" stroke="#000000" strokeWidth="2.5"/>
                  <line x1="122" y1="36" x2="122" y2="80" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <line x1="133" y1="25" x2="133" y2="91" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <line x1="144" y1="20" x2="144" y2="96" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <line x1="156" y1="20" x2="156" y2="96" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <line x1="167" y1="25" x2="167" y2="91" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <line x1="178" y1="36" x2="178" y2="80" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
                  <text x="150" y="66" fontFamily="'Brush Script MT', 'Comic Sans MS', cursive, sans-serif" fontSize="38" fontWeight="900" fontStyle="italic" fill="#000000" textAnchor="middle">Grillo</text>
                  <rect x="98" y="98" width="104" height="20" rx="10" fill="#000000"/>
                  <text x="150" y="112" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="1.2">SINCE 2015</text>
                </g>
                {/* 8x3 GRILL'O TEXT (BELOW LOGO) */}
                <text x="200" y="186" fontFamily="'Arial Black', 'Impact', sans-serif" fontSize="58" fontWeight="900" fontStyle="italic" fill="#000000" textAnchor="middle" letterSpacing="2">GRILL'O</text>
                <g transform="translate(0, 204)">
                  <rect x="20" y="0" width="112" height="24" rx="12" fill="#000000"/>
                  <text x="76" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">POLLICHATHU</text>
                  <rect x="144" y="0" width="112" height="24" rx="12" fill="#000000"/>
                  <text x="200" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">AL FAHAM</text>
                  <rect x="268" y="0" width="112" height="24" rx="12" fill="#000000"/>
                  <text x="324" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">SHAWARMA</text>
                </g>
              </svg>
            </div>

            <div style={{ borderTop: '2px solid #000000', margin: '6px 0' }} />

            {/* Customer Name */}
            <div style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
              Name: <span style={{ fontWeight: 'normal' }}>{order.customerName || ''}</span>
            </div>

            <div style={{ borderTop: '1.5px solid #000000', margin: '6px 0' }} />

            {/* Details Grid */}
            <div style={{ fontSize: '0.8rem', lineHeight: '1.45', fontWeight: '600' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Date: {formattedDate}</span>
                <span><strong>{order.orderMode}</strong>{order.tableNumber ? `: ${order.tableNumber}` : ''}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cashier: {cashierName}</span>
                <span>Bill No.: {order.orderNumber}</span>
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: '900', marginTop: '2px' }}>
                Token No.: {tokenNumber}
              </div>
            </div>

            <div style={{ borderTop: '1.5px solid #000000', margin: '6px 0' }} />

            {/* Items Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #000000' }}>
                  <th style={{ padding: '4px 0', fontWeight: '800' }}>Item</th>
                  <th style={{ textAlign: 'center', padding: '4px 0', fontWeight: '800', width: '38px' }}>Qty.</th>
                  <th style={{ textAlign: 'right', padding: '4px 0', fontWeight: '800', width: '52px' }}>Price</th>
                  <th style={{ textAlign: 'right', padding: '4px 0', fontWeight: '800', width: '58px' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px dashed #e2e8f0' }}>
                    <td style={{ padding: '4px 0', verticalAlign: 'top', fontWeight: '600' }}>
                      {item.name}
                      {item.notes && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>* {item.notes}</div>}
                    </td>
                    <td style={{ textAlign: 'center', padding: '4px 0', verticalAlign: 'top', fontWeight: '600' }}>
                      {item.quantity}
                    </td>
                    <td style={{ textAlign: 'right', padding: '4px 0', verticalAlign: 'top', fontWeight: '600' }}>
                      {Number(item.price).toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'right', padding: '4px 0', verticalAlign: 'top', fontWeight: '700' }}>
                      {(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ borderTop: '1.5px solid #000000', margin: '6px 0' }} />

            {/* Total Qty & Sub Total */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700' }}>
              <span>Total Qty: {totalQty}</span>
              <span>Sub Total &nbsp; {Number(order.subtotal || order.totalAmount).toFixed(2)}</span>
            </div>

            <div style={{ borderTop: '1.5px solid #000000', margin: '6px 0' }} />

            {/* Grand Total */}
            <div style={{ textAlign: 'center', fontSize: '1.2rem', fontWeight: '900', padding: '3px 0' }}>
              Grand Total &nbsp; ₹{Number(order.totalAmount).toFixed(2)}
            </div>

            <div style={{ borderTop: '1.5px solid #000000', margin: '6px 0' }} />

            {/* Footer */}
            <div style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: '700', marginTop: '6px' }}>
              <div>Consume food with in 2hrs.</div>
              <div style={{ fontSize: '0.72rem', marginTop: '2px', color: '#444' }}>Follow us: @grillo_restocafe</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ padding: '14px 16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePrint}>
              <Printer size={18} />
              <span>Print 80mm Cash Bill</span>
            </button>
            <button className="nav-tab-btn" onClick={onClose} style={{ border: '1px solid var(--border-color)' }}>
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Hidden Thermal Print Container for Citizen CT-D150 Windows Direct Print Pipeline */}
      <div className="thermal-receipt-print-wrapper">
        <div className="thermal-header">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260" style={{ width: '100%', maxWidth: '60mm', height: 'auto', display: 'block', margin: '0 auto' }}>
            {/* 5x3 CIRCULAR EMBLEM LOGO (TOP) */}
            <g transform="translate(50, 0)">
              <circle cx="150" cy="58" r="52" fill="none" stroke="#000000" strokeWidth="6"/>
              <circle cx="150" cy="58" r="44" fill="none" stroke="#000000" strokeWidth="2.5"/>
              <line x1="122" y1="36" x2="122" y2="80" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <line x1="133" y1="25" x2="133" y2="91" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <line x1="144" y1="20" x2="144" y2="96" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <line x1="156" y1="20" x2="156" y2="96" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <line x1="167" y1="25" x2="167" y2="91" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <line x1="178" y1="36" x2="178" y2="80" stroke="#000000" strokeWidth="3" strokeLinecap="round"/>
              <text x="150" y="66" fontFamily="'Brush Script MT', 'Comic Sans MS', cursive, sans-serif" fontSize="38" fontWeight="900" fontStyle="italic" fill="#000000" textAnchor="middle">Grillo</text>
              <rect x="98" y="98" width="104" height="20" rx="10" fill="#000000"/>
              <text x="150" y="112" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="1.2">SINCE 2015</text>
            </g>
            {/* 8x3 GRILL'O TEXT (BELOW LOGO) */}
            <text x="200" y="186" fontFamily="'Arial Black', 'Impact', sans-serif" fontSize="58" fontWeight="900" fontStyle="italic" fill="#000000" textAnchor="middle" letterSpacing="2">GRILL'O</text>
            <g transform="translate(0, 204)">
              <rect x="20" y="0" width="112" height="24" rx="12" fill="#000000"/>
              <text x="76" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">POLLICHATHU</text>
              <rect x="144" y="0" width="112" height="24" rx="12" fill="#000000"/>
              <text x="200" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">AL FAHAM</text>
              <rect x="268" y="0" width="112" height="24" rx="12" fill="#000000"/>
              <text x="324" y="16" fontFamily="'Arial Black', sans-serif" fontSize="10" fontWeight="900" fill="#ffffff" textAnchor="middle" letterSpacing="0.5">SHAWARMA</text>
            </g>
          </svg>
        </div>

        <div className="receipt-divider" />

        <div style={{ fontSize: '12px', fontWeight: 'bold' }}>
          Name: {order.customerName || ''}
        </div>

        <div className="receipt-divider" />

        <div className="receipt-info-grid">
          <div>Date: {formattedDate}</div>
          <div style={{ textAlign: 'right' }}><strong>{order.orderMode}</strong>{order.tableNumber ? `: ${order.tableNumber}` : ''}</div>
          <div>Cashier: {cashierName}</div>
          <div style={{ textAlign: 'right' }}>Bill No.: {order.orderNumber}</div>
        </div>
        <div style={{ fontSize: '14px', fontWeight: '900', marginTop: '3px' }}>
          Token No.: {tokenNumber}
        </div>

        <div className="receipt-divider" />

        <table className="receipt-table">
          <thead>
            <tr>
              <th>Item</th>
              <th className="text-center" style={{ width: '32px' }}>Qty.</th>
              <th className="text-right" style={{ width: '50px' }}>Price</th>
              <th className="text-right" style={{ width: '55px' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx}>
                <td>
                  {item.name}
                  {item.notes && <div style={{ fontSize: '10px' }}>* {item.notes}</div>}
                </td>
                <td className="text-center">{item.quantity}</td>
                <td className="text-right">{Number(item.price).toFixed(2)}</td>
                <td className="text-right">{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-divider" />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 'bold' }}>
          <span>Total Qty: {totalQty}</span>
          <span>Sub Total &nbsp; {Number(order.subtotal || order.totalAmount).toFixed(2)}</span>
        </div>

        <div className="receipt-divider" />

        <div className="grand-total-banner">
          Grand Total &nbsp; ₹{Number(order.totalAmount).toFixed(2)}
        </div>

        <div className="receipt-divider" />

        <div className="thermal-footer">
          <div>Consume food with in 2hrs.</div>
          <div style={{ fontSize: '10px', marginTop: '2px' }}>@grillo_restocafe</div>
        </div>
      </div>
    </>
  );
}
