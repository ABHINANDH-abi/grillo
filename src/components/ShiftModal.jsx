import React, { useState } from 'react';
import { X, PlayCircle, StopCircle, CheckCircle2, Clock } from 'lucide-react';
import { openShift, closeShift, getCurrentShift } from '../db/database';

export default function ShiftModal({ isOpen, onClose, mode, onShiftUpdated, onTriggerZReport }) {
  if (!isOpen) return null;

  const currentShift = getCurrentShift();
  const [error, setError] = useState('');

  // OPEN SHIFT — one click, no cash float input
  const handleOpenShiftSubmit = (e) => {
    e.preventDefault();
    const newShift = openShift({ openingFloat: 0, openedBy: 'admin' });
    onShiftUpdated(newShift);
    onClose();
  };

  // CLOSE SHIFT — no cash count input, auto-print Z-Report
  const handleCloseShiftSubmit = (e) => {
    e.preventDefault();
    const res = closeShift({ closingCashCounted: 0, closedBy: 'admin' });
    if (res.success) {
      onShiftUpdated(res.shift);
      onClose();
      onTriggerZReport(res.closingSummary);
    } else {
      setError(res.message);
    }
  };

  const openedAtStr = currentShift?.openedAt
    ? new Date(currentShift.openedAt).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {mode === 'OPEN'
              ? <PlayCircle size={20} className="text-amber-500" />
              : <StopCircle size={20} style={{ color: 'var(--accent-rose)' }} />}
            <span>{mode === 'OPEN' ? 'Open Shift Terminal' : 'Close Day Shift & Print Z-Report'}</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {mode === 'OPEN' ? (
          <form onSubmit={handleOpenShiftSubmit} className="modal-body" style={{ gap: '16px' }}>
            {/* Simple confirmation card */}
            <div style={{ background: 'var(--bg-primary)', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <CheckCircle2 size={40} style={{ color: 'var(--accent-emerald)', margin: '0 auto 10px auto', display: 'block' }} />
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                GRILLO RESTO CAFE
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Click below to activate the billing terminal and begin accepting orders.
              </div>
            </div>

            <div style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--accent-emerald)' }}>
              <Clock size={13} style={{ display: 'inline', marginRight: '6px' }} />
              Shift will be logged with the current timestamp automatically.
            </div>

            {error && (
              <div style={{ padding: '8px 12px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <button type="submit" className="checkout-btn" style={{ marginTop: '4px' }}>
              <PlayCircle size={18} />
              <span>ACTIVATE &amp; OPEN SHIFT</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleCloseShiftSubmit} className="modal-body" style={{ gap: '16px' }}>
            {/* Shift summary card */}
            <div style={{ background: 'var(--bg-primary)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Active Shift ID</div>
                  <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-indigo)', fontSize: '0.95rem' }}>
                    {currentShift?.shiftId || 'SFT-1001'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Opened At</div>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{openedAtStr}</div>
                </div>
              </div>
            </div>

            <div style={{ background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.25)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--accent-rose)' }}>
              Closing the shift will stop all billing and automatically print the Day-End Z-Report with total sales summary on the thermal printer.
            </div>

            {error && (
              <div style={{ padding: '8px 12px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <button type="submit" className="checkout-btn" style={{ marginTop: '4px', background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', boxShadow: '0 0 25px rgba(244, 63, 94, 0.4)' }}>
              <StopCircle size={18} />
              <span>CLOSE SHIFT &amp; PRINT Z-REPORT</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
