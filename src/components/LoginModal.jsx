import React, { useState } from 'react';
import { Lock, User, KeyRound, Flame, LogIn, AlertCircle } from 'lucide-react';
import { loginAdmin } from '../db/database';

export default function LoginModal({ isOpen, onLoginSuccess }) {
  if (!isOpen) return null;

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = loginAdmin(username, password);
    if (res.success) {
      onLoginSuccess(res.user);
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(11, 15, 25, 0.92)' }}>
      <div className="modal-card" style={{ maxWidth: '420px', border: '1px solid rgba(99, 102, 241, 0.3)', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(99, 102, 241, 0.25)' }}>
        {/* Brand Banner */}
        <div style={{ padding: '32px 24px 20px 24px', textAlign: 'center', background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.15) 0%, transparent 100%)', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ width: '56px', height: '56px', background: 'var(--grad-primary)', borderRadius: '16px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 0 25px rgba(99, 102, 241, 0.5)', marginBottom: '12px' }}>
            <Flame size={32} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem', fontWeight: 800 }}>GRILLO SHAWARMA POS</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Admin Terminal Sign In
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error && (
            <div style={{ padding: '10px 14px', background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Admin Username
            </label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.92rem', outline: 'none' }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <KeyRound size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', padding: '12px 14px 12px 42px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.92rem', outline: 'none' }}
                required
              />
            </div>
          </div>

          <button type="submit" className="checkout-btn" style={{ marginTop: '8px' }}>
            <LogIn size={18} />
            <span>Sign In to POS Admin Terminal</span>
          </button>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '4px' }}>
            Admin Credentials: Username: <strong style={{ color: '#fff' }}>admin</strong> | Password: <strong style={{ color: '#fff' }}>admingrillo@5955</strong>
          </div>
        </form>
      </div>
    </div>
  );
}
