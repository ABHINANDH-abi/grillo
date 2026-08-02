import React from 'react';
import { Printer, X } from 'lucide-react';

export default function DayEndReceiptModal({
  summary,
  isOpen,
  onClose
}) {
  if (!isOpen || !summary) return null;

  const handlePrint = () => {
    window.print();
  };

  const openedAt  = summary.openedAt  ? new Date(summary.openedAt).toLocaleString('en-IN',  { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', year: 'numeric' }) : '-';
  const closedAt  = summary.closedAt  ? new Date(summary.closedAt).toLocaleString('en-IN',  { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', year: 'numeric' }) : '-';
  const reportDate = summary.closedAt ? new Date(summary.closedAt) : new Date();
  const formattedDate = `${String(reportDate.getDate()).padStart(2,'0')}/${String(reportDate.getMonth()+1).padStart(2,'0')}/${String(reportDate.getFullYear()).slice(-2)} ${String(reportDate.getHours()).padStart(2,'0')}:${String(reportDate.getMinutes()).padStart(2,'0')}`;

  return (
    <>
      {/* On-Screen Preview Modal */}
      <div className="modal-overlay no-print-interface">
        <div className="modal-card" style={{ maxWidth: '440px', border: '1px solid rgba(99,102,241,0.3)', boxShadow: '0 20px 50px rgba(0,0,0,0.8)' }}>
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-indigo)' }}>
              <Printer size={18} />
              <span>Day-End Z-Report (80mm)</span>
            </div>
            <button className="close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body" style={{ background: '#ffffff', color: '#000000', padding: '20px', fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.85rem', overflowY: 'auto', flex: 1, maxHeight: 'calc(90vh - 130px)' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <img src="/grillo-logo.svg" alt="Grillo Resto Cafe" style={{ height: '50px', margin: '0 auto 4px auto', display: 'block' }} />
              <h2 style={{ fontSize: '1.15rem', fontWeight: '900', textTransform: 'uppercase', margin: '2px 0 0 0', letterSpacing: '0.5px' }}>
                GRILLO RESTO CAFE
              </h2>
              <div style={{ fontSize: '0.72rem', fontWeight: 'bold', color: '#555' }}>SINCE 2015</div>
              <div style={{ fontSize: '0.72rem', fontWeight: '700', marginTop: '4px', letterSpacing: '0.5px' }}>
                *** DAY-END Z-REPORT ***
              </div>
            </div>

            <div style={{ borderTop: '1.5px solid #000', margin: '6px 0' }} />

            {/* Shift Info */}
            <div style={{ fontSize: '0.8rem', lineHeight: '1.45', fontWeight: '600' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shift ID:</span><span><strong>{summary.shiftId}</strong></span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Manager:</span><span>{summary.closedBy || 'admin'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Opened:</span><span>{openedAt}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Closed:</span><span>{closedAt}</span>
              </div>
            </div>

            <div style={{ borderTop: '1.5px solid #000', margin: '6px 0' }} />

            {/* Sales Summary */}
            <div style={{ fontSize: '0.82rem', fontWeight: '800', marginBottom: '4px' }}>SALES SUMMARY</div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Orders Billed:</span><span><strong>{summary.totalOrdersCount}</strong></span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                <span>Gross Sales:</span><span><strong>₹{Number(summary.totalGrossSales || 0).toFixed(2)}</strong></span>
              </div>
              {summary.totalDiscounts > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Discounts:</span><span>-₹{Number(summary.totalDiscounts || 0).toFixed(2)}</span>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1.5px solid #000', margin: '6px 0' }} />

            {/* Grand Total */}
            <div style={{ textAlign: 'center', fontSize: '1.2rem', fontWeight: '900', padding: '3px 0' }}>
              Net Sales &nbsp; ₹{Number(summary.totalGrossSales || 0).toFixed(2)}
            </div>

            <div style={{ borderTop: '1.5px solid #000', margin: '6px 0' }} />

            {/* Payment Breakdown */}
            <div style={{ fontSize: '0.82rem', fontWeight: '800', marginBottom: '4px' }}>PAYMENT CHANNELS</div>
            <div style={{ fontSize: '0.82rem', fontWeight: '600' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cash:</span><span>₹{Number(summary.cashSales || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>UPI / Digital:</span><span>₹{Number(summary.upiSales || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Card Terminal:</span><span>₹{Number(summary.cardSales || 0).toFixed(2)}</span>
              </div>
            </div>

            <div style={{ borderTop: '1.5px solid #000', margin: '6px 0' }} />

            {/* Footer */}
            <div style={{ textAlign: 'center', fontSize: '0.78rem', fontWeight: '700', marginTop: '6px' }}>
              <div>*** END OF SHIFT REPORT ***</div>
              <div style={{ fontSize: '0.7rem', marginTop: '2px', color: '#444' }}>
                Printed: {formattedDate}
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ padding: '14px 16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
            <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePrint}>
              <Printer size={18} />
              <span>Print 80mm Z-Report</span>
            </button>
            <button className="nav-tab-btn" onClick={onClose} style={{ border: '1px solid var(--border-color)' }}>
              Done
            </button>
          </div>
        </div>
      </div>

      {/* Hidden Thermal Print Wrapper for Citizen CT-D150 */}
      <div className="thermal-receipt-print-wrapper">
        <div className="thermal-header">
          <img src="/grillo-logo.svg" alt="Grillo Resto Cafe" className="thermal-logo" />
          <div className="thermal-title">GRILLO RESTO CAFE</div>
          <div className="thermal-since">SINCE 2015</div>
          <div className="thermal-subtitle" style={{ fontWeight: '800', marginTop: '3px', letterSpacing: '0.5px' }}>
            *** DAY-END Z-REPORT ***
          </div>
        </div>

        <div className="receipt-divider" />

        <div style={{ fontSize: '11px', fontWeight: '700', lineHeight: '1.4' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Shift ID:</span><span>{summary.shiftId}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Manager:</span><span>{summary.closedBy || 'admin'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Opened:</span><span>{openedAt}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Closed:</span><span>{closedAt}</span>
          </div>
        </div>

        <div className="receipt-divider" />

        <div style={{ fontSize: '12px', fontWeight: '900', marginBottom: '3px' }}>SALES SUMMARY</div>
        <div style={{ fontSize: '12px', fontWeight: '700', lineHeight: '1.5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Total Orders:</span><span>{summary.totalOrdersCount}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Gross Sales:</span><span>₹{Number(summary.totalGrossSales || 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="receipt-divider" />

        <div className="grand-total-banner">
          Net Sales &nbsp; ₹{Number(summary.totalGrossSales || 0).toFixed(2)}
        </div>

        <div className="receipt-divider" />

        <div style={{ fontSize: '12px', fontWeight: '900', marginBottom: '3px' }}>PAYMENT CHANNELS</div>
        <div style={{ fontSize: '12px', fontWeight: '700', lineHeight: '1.5' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Cash:</span><span>₹{Number(summary.cashSales || 0).toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>UPI / Digital:</span><span>₹{Number(summary.upiSales || 0).toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Card Terminal:</span><span>₹{Number(summary.cardSales || 0).toFixed(2)}</span>
          </div>
        </div>

        <div className="receipt-divider" />

        <div className="thermal-footer">
          <div>*** END OF SHIFT REPORT ***</div>
          <div style={{ fontSize: '10px', marginTop: '2px' }}>Printed: {formattedDate}</div>
        </div>
      </div>
    </>
  );
}
