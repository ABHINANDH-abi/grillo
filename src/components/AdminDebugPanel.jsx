import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Server, Database, Terminal, Download, Upload,
  Activity, Lock, Wifi, RefreshCw, CheckCircle2, AlertTriangle, FileCode
} from 'lucide-react';
import {
  getZTNAStatus, getLogs, exportDatabaseJSON,
  exportDatabaseSQL, restoreDatabaseSnapshot, addLog
} from '../db/database';

export default function AdminDebugPanel() {
  const [ztna, setZtna] = useState({});
  const [logs, setLogs] = useState([]);
  const [restoreText, setRestoreText] = useState('');
  const [restoreMessage, setRestoreMessage] = useState(null);
  const [sshActive, setSshActive] = useState(false);

  useEffect(() => {
    setZtna(getZTNAStatus());
    setLogs(getLogs());
  }, []);

  const handleRefreshLogs = () => {
    addLog('INFO', 'DIAGNOSTIC', 'Manual diagnostic probe executed by admin user.');
    setLogs(getLogs());
  };

  const handleDownloadJSONBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(exportDatabaseJSON());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `shawarma_pos_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addLog('SECURITY', 'DISASTER_RECOVERY', 'Binary JSON Database backup snapshot generated and exported.');
    setLogs(getLogs());
  };

  const handleDownloadSQLDump = () => {
    const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(exportDatabaseSQL());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `shawarma_pos_schema_dump_${new Date().toISOString().slice(0, 10)}.sql`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    addLog('SECURITY', 'DISASTER_RECOVERY', 'PostgreSQL Schema & Row SQL Dump file generated.');
    setLogs(getLogs());
  };

  const handleRestoreSnapshot = () => {
    if (!restoreText.trim()) return;
    const result = restoreDatabaseSnapshot(restoreText);
    setRestoreMessage(result);
    if (result.success) {
      setLogs(getLogs());
      setRestoreText('');
      setTimeout(() => alert('System database snapshot restored successfully! Page will refresh.'), 500);
    }
  };

  return (
    <div className="admin-layout">
      {/* Top Banner ZTNA Status Summary */}
      <div className="admin-card" style={{ borderLeft: '4px solid var(--accent-gold)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={32} style={{ color: 'var(--accent-gold)' }} />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>ZTNA Zero-Trust Mesh Overlay</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Interface: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)' }}>{ztna.interface || 'wg0-shawarma'}</span> | Localhost: <span style={{ fontFamily: 'var(--font-mono)' }}>127.0.0.1:8080</span> | Cryptographic Tunnel Active
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <span className="status-indicator">
              <span className="dot-pulse" />
              <span>Mesh State: HEALTHY</span>
            </span>
            <button className="nav-tab-btn" onClick={handleRefreshLogs} style={{ border: '1px solid var(--border-color)' }}>
              <RefreshCw size={16} />
              <span>Probe Health</span>
            </button>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        {/* ZTNA Cryptographic Security Matrix */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Lock size={20} />
            <span>Zero-Trust Device ACL & Keys</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
            <div style={{ background: 'var(--bg-primary)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Public Device Key</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--accent-gold)', overflowWrap: 'anywhere' }}>
                {ztna.publicKey}
              </div>
            </div>

            <div style={{ fontWeight: 700, marginTop: '6px' }}>Authorized WireGuard Peer Nodes:</div>
            {ztna.authorizedDevices?.map((dev, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{dev.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>IP: {dev.ip}</div>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--status-success)', fontWeight: 700, padding: '2px 8px', background: 'var(--status-success-bg)', borderRadius: '99px' }}>
                  {dev.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Remote Diagnostics & SSH/VNC Tunnel Simulator */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Terminal size={20} />
            <span>Remote Maintenance & SSH Tunnel</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontWeight: 700 }}>Reverse SSH Tunnel (Port 2222)</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status: {sshActive ? 'CONNECTED TO REMOTE NOC' : 'STANDBY (CLOSED)'}</div>
              </div>
              <button
                className={`nav-tab-btn ${sshActive ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={() => {
                  setSshActive(!sshActive);
                  addLog(sshActive ? 'INFO' : 'SECURITY', 'SSH_TUNNEL', sshActive ? 'SSH Session closed.' : 'Reverse SSH encrypted tunnel opened to HQ Admin.');
                  setLogs(getLogs());
                }}
              >
                {sshActive ? 'Disconnect' : 'Open Tunnel'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Thermal Printer Spooler Service</span>
                <span style={{ color: 'var(--status-success)', fontWeight: 700 }}>RUNNING</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                <span>IndexedDB Storage Engine</span>
                <span style={{ color: 'var(--status-success)', fontWeight: 700 }}>SYNCED</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                <span>Supabase Cloud Sync Relay</span>
                <span style={{ color: 'var(--status-info)', fontWeight: 700 }}>READY</span>
              </div>
            </div>
          </div>
        </div>

        {/* Disaster Recovery & Backup Exporter */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Database size={20} />
            <span>Disaster Recovery Engine</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Export full transactional DB state as encrypted binary JSON snapshots or PostgreSQL relational SQL script dumps.
            </p>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-primary" style={{ flex: 1, fontSize: '0.85rem', justifyContent: 'center' }} onClick={handleDownloadJSONBackup}>
                <Download size={16} />
                <span>JSON Backup</span>
              </button>
              <button className="btn-primary" style={{ flex: 1, fontSize: '0.85rem', justifyContent: 'center', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: '#fff' }} onClick={handleDownloadSQLDump}>
                <FileCode size={16} />
                <span>SQL Dump</span>
              </button>
            </div>

            <div style={{ marginTop: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Restore Snapshot (Paste Backup JSON Payload)
              </label>
              <textarea
                rows={3}
                placeholder="Paste backup JSON string here..."
                value={restoreText}
                onChange={(e) => setRestoreText(e.target.value)}
                style={{ width: '100%', marginTop: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', padding: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}
              />

              {restoreMessage && (
                <div style={{ fontSize: '0.75rem', marginTop: '4px', color: restoreMessage.success ? 'var(--status-success)' : 'var(--status-danger)' }}>
                  {restoreMessage.message}
                </div>
              )}

              <button
                className="checkout-btn"
                style={{ marginTop: '8px', padding: '8px', fontSize: '0.85rem' }}
                onClick={handleRestoreSnapshot}
                disabled={!restoreText.trim()}
              >
                <Upload size={16} />
                <span>Restore DB Snapshot</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Event Trace Log Console */}
      <div className="admin-card">
        <div className="admin-card-title" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Activity size={20} />
            <span>Live System Event Trace Log</span>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Showing last {logs.length} trace events</span>
        </div>

        <div className="log-console">
          {logs.map((log) => (
            <div key={log.id} className="log-line">
              <span className="log-time">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
              <span className={`log-level-${log.level}`} style={{ fontWeight: 'bold' }}>[{log.level}]</span>
              <span style={{ color: 'var(--text-secondary)' }}>[{log.module}]</span>
              <span>{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
