import React, { useState, useEffect, useRef } from 'react';
import { X, Banknote, QrCode, CreditCard, CheckCircle2, AlertCircle, RefreshCw, Clock } from 'lucide-react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';

export default function PaymentModal({
  isOpen,
  onClose,
  totals,
  onPaymentComplete
}) {
  if (!isOpen) return null;

  const [paymentMethod, setPaymentMethod] = useState('Cash'); // 'Cash' | 'UPI' | 'Card' | 'Not Paid'
  const [cashTendered, setCashTendered] = useState(totals.totalAmount);
  const [upiQrUrl, setUpiQrUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardState, setCardState] = useState('IDLE'); // 'IDLE' | 'READING' | 'PIN' | 'SUCCESS'
  const canvasRef = useRef(null);

  const cashChange = Math.max(0, cashTendered - totals.totalAmount);
  const isCashSufficient = cashTendered >= totals.totalAmount;

  // Generate UPI QR Code
  useEffect(() => {
    if (paymentMethod === 'UPI') {
      const upiString = `upi://pay?pa=shawarma.pos@icici&pn=Shawarma%20Shop%20POS&am=${totals.totalAmount.toFixed(2)}&cu=INR&tn=Order%20Payment`;
      QRCode.toDataURL(upiString, { width: 220, margin: 2, color: { dark: '#0f1117', light: '#ffffff' } })
        .then(url => setUpiQrUrl(url))
        .catch(err => console.error(err));
    }
  }, [paymentMethod, totals.totalAmount]);

  const handleCompletePayment = (methodDetails = {}) => {
    setIsProcessing(true);
    // Fire confetti for celebration
    try {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    } catch (e) {}

    setTimeout(() => {
      setIsProcessing(false);
      onPaymentComplete({
        paymentMethod,
        cashTendered: paymentMethod === 'Cash' ? Number(cashTendered) : null,
        cashChange: paymentMethod === 'Cash' ? Number(cashChange) : null,
        upiRef: paymentMethod === 'UPI' ? `UPI/${Math.floor(1000000000 + Math.random() * 9000000000)}/OK` : null,
        cardRef: paymentMethod === 'Card' ? `CARD/TXN-${Math.floor(100000 + Math.random() * 900000)}` : null,
        ...methodDetails
      });
    }, 600);
  };

  const handleSimulateCardAuth = () => {
    setCardState('READING');
    setTimeout(() => {
      setCardState('PIN');
      setTimeout(() => {
        setCardState('SUCCESS');
        handleCompletePayment();
      }, 1200);
    }, 1200);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title">Select Payment Execution Flow</div>
          <button className="close-btn" onClick={onClose} disabled={isProcessing}>
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* Payable Summary Banner */}
          <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Amount Payable</span>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)' }}>
                ₹{totals.totalAmount.toFixed(2)}
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <div>Subtotal: ₹{totals.subtotal.toFixed(2)}</div>
              <div>GST Tax: ₹{totals.tax.toFixed(2)}</div>
            </div>
          </div>

          {/* Payment Method Selector Tabs */}
          <div className="payment-tabs">
            <button
              className={`payment-tab-btn ${paymentMethod === 'Cash' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Cash')}
            >
              <Banknote size={22} />
              <span>Cash</span>
            </button>

            <button
              className={`payment-tab-btn ${paymentMethod === 'UPI' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('UPI')}
            >
              <QrCode size={22} />
              <span>UPI QR</span>
            </button>

            <button
              className={`payment-tab-btn ${paymentMethod === 'Card' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Card')}
            >
              <CreditCard size={22} />
              <span>Card Terminal</span>
            </button>

            <button
              className={`payment-tab-btn ${paymentMethod === 'Not Paid' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('Not Paid')}
              style={{ borderColor: paymentMethod === 'Not Paid' ? '#f43f5e' : undefined, color: paymentMethod === 'Not Paid' ? '#f43f5e' : undefined }}
            >
              <Clock size={22} />
              <span>Not Paid</span>
            </button>
          </div>

          {/* Cash Payment Mode Content */}
          {paymentMethod === 'Cash' && (
            <div className="cash-calculator">
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Cash Tendered Amount (₹)
              </label>

              <input
                type="number"
                value={cashTendered}
                onChange={(e) => setCashTendered(Number(e.target.value))}
                style={{ width: '100%', padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-gold)', fontSize: '1.25rem', fontFamily: 'var(--font-mono)', fontWeight: 800 }}
              />

              {/* Quick Preset Buttons */}
              <div className="tender-presets">
                <button className="preset-btn" onClick={() => setCashTendered(Math.ceil(totals.totalAmount))}>
                  Exact
                </button>
                <button className="preset-btn" onClick={() => setCashTendered(500)}>₹500</button>
                <button className="preset-btn" onClick={() => setCashTendered(1000)}>₹1000</button>
                <button className="preset-btn" onClick={() => setCashTendered(2000)}>₹2000</button>
              </div>

              {/* Change Calculation Box */}
              <div className="change-display">
                <span>Change Return:</span>
                <span>₹{cashChange.toFixed(2)}</span>
              </div>

              {!isCashSufficient && (
                <div style={{ color: 'var(--status-danger)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={14} /> Tendered cash is less than payable total.
                </div>
              )}

              <button
                className="checkout-btn"
                disabled={!isCashSufficient || isProcessing}
                onClick={() => handleCompletePayment()}
              >
                {isProcessing ? <RefreshCw className="spin" size={18} /> : <CheckCircle2 size={18} />}
                <span>Confirm Cash Tender & Print Receipt</span>
              </button>
            </div>
          )}

          {/* UPI Payment Mode Content */}
          {paymentMethod === 'UPI' && (
            <div className="upi-qr-box">
              <span className="upi-id-badge">UPI ID: shawarma.pos@icici</span>
              {upiQrUrl ? (
                <img src={upiQrUrl} alt="UPI QR Code" style={{ borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              ) : (
                <div style={{ height: '180px', display: 'flex', alignItems: 'center' }}>Generating QR...</div>
              )}
              <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: 600 }}>
                Scan with GPay, PhonePe, Paytm or BHIM UPI
              </div>

              <button
                className="checkout-btn"
                disabled={isProcessing}
                onClick={() => handleCompletePayment()}
                style={{ width: '100%', marginTop: '8px' }}
              >
                {isProcessing ? <RefreshCw className="spin" size={18} /> : <CheckCircle2 size={18} />}
                <span>Simulate UPI Payment Success</span>
              </button>
            </div>
          )}

          {/* Card Payment Mode Content */}
          {paymentMethod === 'Card' && (
            <div className="cash-calculator" style={{ textAlign: 'center' }}>
              <div style={{ padding: '20px 0' }}>
                <CreditCard size={48} style={{ color: 'var(--accent-gold)', marginBottom: '12px' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>POS Terminal Simulation</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {cardState === 'IDLE' && 'Tap, Dip, or Swipe Card on Pinpad terminal...'}
                  {cardState === 'READING' && 'Reading Smartchip Security Data...'}
                  {cardState === 'PIN' && 'Verifying Customer PIN Code...'}
                  {cardState === 'SUCCESS' && 'Card Transaction Authorized!'}
                </p>
              </div>

              {cardState === 'IDLE' ? (
                <button className="checkout-btn" onClick={handleSimulateCardAuth}>
                  <CreditCard size={18} />
                  <span>Authorize Card Payment (₹{totals.totalAmount.toFixed(2)})</span>
                </button>
              ) : (
                <div style={{ color: 'var(--accent-gold)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <RefreshCw className="spin" size={18} />
                  <span>Processing Card Authorization...</span>
                </div>
              )}
            </div>
          )}
          {/* Not Paid Mode Content */}
          {paymentMethod === 'Not Paid' && (
            <div className="cash-calculator" style={{ textAlign: 'center' }}>
              <div style={{
                padding: '24px',
                background: 'rgba(244, 63, 94, 0.08)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Clock size={40} style={{ color: '#f43f5e' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f43f5e' }}>Bill Without Payment</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  This will print the bill and save the order as <strong style={{ color: '#f43f5e' }}>Not Paid</strong>.<br />
                  You can later change the payment to Cash / UPI / Card from the <strong>Orders</strong> section.
                </p>
              </div>
              <button
                className="checkout-btn"
                disabled={isProcessing}
                onClick={() => handleCompletePayment()}
                style={{ marginTop: '12px', background: 'linear-gradient(135deg, #be123c, #f43f5e)' }}
              >
                {isProcessing ? <RefreshCw className="spin" size={18} /> : <Clock size={18} />}
                <span>Print Bill &amp; Mark as Not Paid</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
