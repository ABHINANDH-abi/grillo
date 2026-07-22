import React, { useState, useEffect } from 'react';
import { X, PlayCircle, StopCircle, Banknote, Printer, Check, AlertTriangle, ShieldCheck } from 'lucide-react';
import { openShift, closeShift, getCurrentShift } from '../db/database';

export default function ShiftModal({ isOpen, onClose, mode, onShiftUpdated, onTriggerZReport }) {
  if (!isOpen) return null;

  const currentShift = getCurrentShift();
  const [openingFloat, setOpeningFloat] = useState('1000');
  const [closingCashCounted, setClosingCashCounted] = useState('');
  const [error, setError] = useState('');

  const handleOpenShiftSubmit = (e) => {
    e.preventDefault();
    if (Number(openingFloat) < 0) {
      setError('Opening float cannot be negative.');
      return;
    }
    const newShift = openShift({ openingFloat: Number(openingFloat), openedBy: 'admin' });
    onShiftUpdated(newShift);
    onClose();
  };

  const handleCloseShiftSubmit = (e) => {
    e.preventDefault();
    if (closingCashCounted === '' || Number(closingCashCounted) < 0) {
      setError('Please enter valid counted cash amount in drawer.');
      return;
    }
    const res = closeShift({ closingCashCounted: Number(closingCashCounted), closedBy: 'admin' });
    if (res.success) {
      onShiftUpdated(res.shift);
      onClose();
      // Trigger Day-End Z-Report print modal
      onTriggerZReport(res.closingSummary);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {mode === 'OPEN' ? <PlayCircle size={20} className="text-amber-500" /> : <StopCircle size={20} className="text-rose-500" />}
            <span>{mode === 'OPEN' ? 'Open New Shift Terminal' : 'Close Day Shift & Print Z-Report'}</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {mode === 'OPEN' ? (
          <form onSubmit={handleOpenShiftSubmit} className="modal-body">
            {error && (
              <div style={{ padding: '8px 12px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <div style={{ background: 'var(--bg-primary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Shift Manager</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>System Admin (Mandshi Mini Spec)</div>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Opening Cash Float in Drawer (₹) *
              </label>
              <input
                type="number"
                value={openingFloat}
                onChange={(e) => setOpeningFloat(e.target.value)}
                placeholder="1000"
                style={{ width: '100%', padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-indigo)', fontSize: '1.3rem', fontFamily: 'var(--font-mono)', fontWeight: 800, outline: 'none' }}
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Enter initial cash balance in register before starting sales.
              </span>
            </div>

            <button type="submit" className="checkout-btn" style={{ marginTop: '8px' }}>
              <PlayCircle size={18} />
              <span>START & OPEN SHIFT TERMINAL</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleCloseShiftSubmit} className="modal-body">
            {error && (
              <div style={{ padding: '8px 12px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <div style={{ background: 'var(--bg-primary)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Active Shift ID</div>
                <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-indigo)' }}>{currentShift.shiftId || 'SFT-1001'}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Opening Float</div>
                <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)' }}>₹{currentShift.openingFloat || 0}</div>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Closing Cash Counted in Drawer (₹) *
              </label>
              <input
                type="number"
                value={closingCashCounted}
                onChange={(e) => setClosingCashCounted(e.target.value)}
                placeholder="Enter total physical cash counted..."
                style={{ width: '100%', padding: '12px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-emerald)', fontSize: '1.3rem', fontFamily: 'var(--font-mono)', fontWeight: 800, outline: 'none' }}
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Count physical cash bills in register drawer before closing.
              </span>
            </div>

            <button type="submit" className="checkout-btn" style={{ marginTop: '8px', background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', boxShadow: '0 0 25px rgba(244, 63, 94, 0.4)' }}>
              <StopCircle size={18} />
              <span>CLOSE SHIFT & PRINT DAY-END Z-REPORT</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
