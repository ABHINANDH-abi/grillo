import React from 'react';
import { Printer, X, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function DayEndReceiptModal({
  summary,
  isOpen,
  onClose
}) {
  if (!isOpen || !summary) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* On-Screen Preview Modal */}
      <div className="modal-overlay no-print-interface">
        <div className="modal-card" style={{ maxWidth: '440px' }}>
          <div className="modal-header">
            <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Printer size={18} className="text-amber-500" />
              <span>Day-End Z-Report Receipt (80mm)</span>
            </div>
            <button className="close-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="modal-body" style={{ background: '#f8fafc', color: '#0f1117', padding: '24px', fontFamily: 'var(--font-mono)', fontSize: '0.82rem', overflowY: 'auto', flex: 1, maxHeight: 'calc(90vh - 130px)' }}>
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', textTransform: 'uppercase' }}>
                GRILLO SHAWARMA SHOP
              </h2>
              <div style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '2px' }}>
                *** DAY-END Z-REPORT SHIFT SUMMARY ***
              </div>
              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                Mandshi Mini Spec Operations
              </div>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ fontSize: '0.75rem' }}>
              <div>Shift ID: <strong>{summary.shiftId}</strong></div>
              <div>Manager: {summary.closedBy || 'Admin'}</div>
              <div>Opened: {new Date(summary.openedAt).toLocaleString()}</div>
              <div>Closed: {new Date(summary.closedAt).toLocaleString()}</div>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px' }}>SALES BREAKDOWN</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Total Orders Billed:</span>
              <span>{summary.totalOrdersCount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.95rem', margin: '4px 0' }}>
              <span>GROSS SALES:</span>
              <span>₹{summary.totalGrossSales?.toFixed(2)}</span>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px' }}>PAYMENT METHOD BREAKDOWN</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Cash Sales:</span>
              <span>₹{summary.cashSales?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>UPI Digital:</span>
              <span>₹{summary.upiSales?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Card Terminal:</span>
              <span>₹{summary.cardSales?.toFixed(2)}</span>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '8px 0' }} />

            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px' }}>CASH DRAWER RECONCILIATION</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Opening Cash Float:</span>
              <span>₹{summary.openingFloat?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>(+) Cash Sales:</span>
              <span>₹{summary.cashSales?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
              <span>Expected Drawer Cash:</span>
              <span>₹{summary.expectedCashInDrawer?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: '#059669' }}>
              <span>Actual Counted Cash:</span>
              <span>₹{summary.actualCashCounted?.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: summary.cashVariance < 0 ? '#dc2626' : '#059669', fontSize: '0.9rem', marginTop: '4px' }}>
              <span>CASH VARIANCE:</span>
              <span>₹{summary.cashVariance?.toFixed(2)} {summary.cashVariance < 0 ? '(SHORT)' : summary.cashVariance > 0 ? '(OVER)' : '(MATCH)'}</span>
            </div>

            <div style={{ borderTop: '1px dashed #94a3b8', margin: '12px 0 8px 0' }} />

            <div style={{ textAlign: 'center', fontSize: '0.75rem' }}>
              <div>*** END OF SHIFT Z-REPORT ***</div>
              <div>Grillo POS Operations</div>
            </div>
          </div>

          <div style={{ padding: '16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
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

      {/* Hidden Print Container for 80mm Printer Spooler */}
      <div className="thermal-receipt-print-wrapper">
        <div className="thermal-header">
          <div className="thermal-title">GRILLO SHAWARMA SHOP</div>
          <div className="thermal-subtitle">*** DAY-END Z-REPORT SHIFT SUMMARY ***</div>
        </div>

        <div className="receipt-divider" />

        <div>Shift ID: {summary.shiftId}</div>
        <div>Manager: {summary.closedBy || 'Admin'}</div>
        <div>Opened: {new Date(summary.openedAt).toLocaleString()}</div>
        <div>Closed: {new Date(summary.closedAt).toLocaleString()}</div>

        <div className="receipt-divider" />

        <div className="bold">SALES SUMMARY</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Total Orders:</span>
          <span>{summary.totalOrdersCount}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }} className="bold">
          <span>GROSS SALES:</span>
          <span>₹{summary.totalGrossSales?.toFixed(2)}</span>
        </div>

        <div className="receipt-divider" />

        <div className="bold">PAYMENT CHANNELS</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Cash Sales:</span>
          <span>₹{summary.cashSales?.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>UPI Sales:</span>
          <span>₹{summary.upiSales?.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Card Sales:</span>
          <span>₹{summary.cardSales?.toFixed(2)}</span>
        </div>

        <div className="receipt-divider" />

        <div className="bold">CASH RECONCILIATION</div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Opening Float:</span>
          <span>₹{summary.openingFloat?.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Expected Cash:</span>
          <span>₹{summary.expectedCashInDrawer?.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }} className="bold">
          <span>Counted Cash:</span>
          <span>₹{summary.actualCashCounted?.toFixed(2)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }} className="bold">
          <span>Variance:</span>
          <span>₹{summary.cashVariance?.toFixed(2)}</span>
        </div>

        <div className="thermal-footer">
          <div>*** END OF SHIFT Z-REPORT ***</div>
        </div>
      </div>
    </>
  );
}
