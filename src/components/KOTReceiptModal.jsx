import React, { useEffect } from 'react';
import { ChefHat, Printer, X, AlertTriangle, XCircle, PlusCircle } from 'lucide-react';

export default function KOTReceiptModal({
  kotTicket,
  isOpen,
  onClose
}) {
  // Auto-print KOT immediately as soon as modal opens
  useEffect(() => {
    if (!isOpen || !kotTicket) return;
    const timer = setTimeout(() => {
      window.print();
    }, 100);
    return () => clearTimeout(timer);
  }, [isOpen, kotTicket]);

  if (!isOpen || !kotTicket) return null;

  const type = kotTicket.type || 'KOT'; // 'KOT' | 'KOT_NEW_ITEMS' | 'CANCEL_ORDER' | 'CANCEL_ITEM'

  let titleText = '*** KITCHEN ORDER TICKET (KOT) ***';
  let badgeText = 'DISPATCH TO KITCHEN CHEF';
  let headerColor = 'var(--accent-amber)';
  let isCancellation = false;

  if (type === 'CANCEL_ORDER') {
    titleText = '*** CANCELLED ORDER TICKET ***';
    badgeText = '⚠️ FULL ORDER CANCELLED - STOP PREPARATION';
    headerColor = 'var(--accent-rose)';
    isCancellation = true;
  } else if (type === 'CANCEL_ITEM') {
    titleText = '*** ITEM CANCELLED TICKET ***';
    badgeText = '⚠️ ITEM CANCELLED - DO NOT PREPARE';
    headerColor = 'var(--accent-rose)';
    isCancellation = true;
  } else if (type === 'KOT_NEW_ITEMS') {
    titleText = '*** REVISED KOT (NEW ITEMS) ***';
    badgeText = '✨ NEW ADDED ITEMS ONLY';
    headerColor = 'var(--accent-amber)';
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* On-Screen Preview Modal */}
      <div className="modal-overlay no-print-interface">
        <div
          className="modal-card"
          style={{
            maxWidth: '420px',
            border: isCancellation ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(245, 158, 11, 0.4)',
            boxShadow: isCancellation
              ? '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 25px rgba(244, 63, 94, 0.3)'
              : '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 25px rgba(245, 158, 11, 0.3)'
          }}
        >
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: headerColor }}>
              {isCancellation ? <XCircle size={20} /> : <ChefHat size={20} />}
              <span>{isCancellation ? 'Cancellation Ticket' : 'Kitchen Order Ticket (KOT)'}</span>
            </div>
            <button className="close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body" style={{ background: '#ffffff', color: '#000000', padding: '24px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', overflowY: 'auto', flex: 1, maxHeight: 'calc(90vh - 130px)' }}>
            <div style={{ textAlign: 'center', marginBottom: '10px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', textTransform: 'uppercase', color: isCancellation ? '#dc2626' : '#000' }}>
                {titleText}
              </h2>
              <div style={{ fontSize: '1.35rem', fontWeight: '800', marginTop: '4px', color: '#000' }}>
                TOKEN: {kotTicket.kotNumber}
              </div>
            </div>

            <div style={{ borderTop: '2px solid #000', margin: '8px 0' }} />

            <div style={{ fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
              <div>Mode: <strong>{kotTicket.orderMode}</strong></div>
              <div>Time: {new Date(kotTicket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
            </div>

            {kotTicket.tableNumber && (
              <div style={{ fontSize: '0.9rem', fontWeight: 'bold', marginTop: '2px' }}>
                TABLE: {kotTicket.tableNumber}
              </div>
            )}
            {kotTicket.customerName && (
              <div style={{ fontSize: '0.8rem', marginTop: '2px' }}>
                Customer: {kotTicket.customerName}
              </div>
            )}

            <div style={{ borderTop: '2px solid #000', margin: '8px 0' }} />

            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', marginTop: '4px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #000' }}>
                  <th style={{ padding: '6px 0', fontSize: '0.9rem' }}>QTY</th>
                  <th style={{ padding: '6px 0', fontSize: '0.9rem' }}>ITEM NAME & NOTES</th>
                </tr>
              </thead>
              <tbody>
                {kotTicket.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px dashed #cbd5e1' }}>
                    <td style={{ padding: '8px 0', verticalAlign: 'top', fontWeight: 'bold', fontSize: '1.1rem', width: '45px', color: isCancellation ? '#dc2626' : '#000' }}>
                      {item.quantity}x
                    </td>
                    <td style={{ padding: '8px 0', verticalAlign: 'top', fontWeight: 'bold', fontSize: '1rem', color: isCancellation ? '#dc2626' : '#000' }}>
                      {isCancellation && <span style={{ textDecoration: 'line-through', marginRight: '6px' }}>[CANCELLED]</span>}
                      {item.name}
                      {item.notes && (
                        <div style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#dc2626', marginTop: '2px' }}>
                          * NOTE: {item.notes}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ borderTop: '2px solid #000', margin: '12px 0 8px 0' }} />

            <div style={{ textAlign: 'center', fontSize: '0.8rem', fontWeight: 'bold', color: isCancellation ? '#dc2626' : '#000' }}>
              <div>*** {badgeText} ***</div>
            </div>
          </div>

          <div style={{ padding: '16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
            <button
              className="btn-primary"
              style={{
                flex: 1,
                justifyContent: 'center',
                background: isCancellation ? 'var(--grad-rose)' : 'var(--grad-amber)',
                boxShadow: isCancellation ? '0 0 20px rgba(244, 63, 94, 0.4)' : '0 0 20px rgba(245, 158, 11, 0.4)'
              }}
              onClick={handlePrint}
            >
              <Printer size={18} />
              <span>Print 80mm {isCancellation ? 'Cancel Ticket' : 'KOT Ticket'}</span>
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
          <div className="thermal-title" style={{ color: '#000' }}>{titleText}</div>
          <div style={{ fontSize: '1.3rem', fontWeight: 'bold', marginTop: '4px' }}>
            TOKEN: {kotTicket.kotNumber}
          </div>
        </div>

        <div className="receipt-divider" />

        <div>Order Mode: {kotTicket.orderMode}</div>
        {kotTicket.tableNumber && <div>Table: {kotTicket.tableNumber}</div>}
        {kotTicket.customerName && <div>Customer: {kotTicket.customerName}</div>}
        <div>Time: {new Date(kotTicket.createdAt).toLocaleDateString()} {new Date(kotTicket.createdAt).toLocaleTimeString()}</div>

        <div className="receipt-divider" />

        <table className="receipt-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>Qty</th>
              <th>Item & Notes</th>
            </tr>
          </thead>
          <tbody>
            {kotTicket.items.map((item, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{item.quantity}x</td>
                <td style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>
                  {isCancellation && <span style={{ textDecoration: 'line-through', marginRight: '4px' }}>[CANCELLED] </span>}
                  {item.name}
                  {item.notes && <div style={{ fontSize: '0.85rem', color: '#000' }}>* NOTE: {item.notes}</div>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="receipt-divider" />

        <div className="thermal-footer">
          <div>*** {badgeText} ***</div>
        </div>
      </div>
    </>
  );
}
