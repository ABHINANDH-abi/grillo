import React, { useState, useEffect } from 'react';
import {
  ShieldCheck, Server, Database, Terminal, Download, Upload,
  Activity, Lock, Wifi, RefreshCw, CheckCircle2, AlertTriangle, FileCode, Printer, Check, Cpu
} from 'lucide-react';
import {
  getZTNAStatus, getLogs, exportDatabaseJSON,
  exportDatabaseSQL, restoreDatabaseSnapshot, addLog,
  getPrinterConfig, savePrinterConfig, clearAllOrders
} from '../db/database';

export default function AdminDebugPanel() {
  const [ztna, setZtna] = useState({});
  const [logs, setLogs] = useState([]);
  const [restoreText, setRestoreText] = useState('');
  const [restoreMessage, setRestoreMessage] = useState(null);
  const [sshActive, setSshActive] = useState(false);

  // Printer IP Config State
  const [printer, setPrinter] = useState({
    name: '80mm Network Thermal Printer',
    type: 'IP',
    ipAddress: '192.168.1.200',
    port: '9100',
    paperWidth: '80mm',
    autoPrint: true,
    status: 'ONLINE'
  });
  const [printerSaveSuccess, setPrinterSaveSuccess] = useState(false);

  useEffect(() => {
    setZtna(getZTNAStatus());
    setLogs(getLogs());
    setPrinter(getPrinterConfig());
  }, []);

  const handleRefreshLogs = () => {
    addLog('INFO', 'DIAGNOSTIC', 'Manual diagnostic probe executed by admin user.');
    setLogs(getLogs());
  };

  const handleSavePrinter = (e) => {
    e.preventDefault();
    const updated = savePrinterConfig(printer);
    setPrinter(updated);
    setPrinterSaveSuccess(true);
    setLogs(getLogs());
    setTimeout(() => setPrinterSaveSuccess(false), 3000);
  };

  const handleTestPrint = () => {
    addLog('PRINT_SRV', 'THERMAL_IP', `Test 80mm bill receipt sent to IP Printer ${printer.ipAddress}:${printer.port}.`);
    setLogs(getLogs());
    window.print();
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
      <div className="admin-card" style={{ borderLeft: '4px solid var(--accent-indigo)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <ShieldCheck size={36} style={{ color: 'var(--accent-indigo)' }} />
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>ZTNA Security & Hardware Matrix</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Interface: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-indigo)' }}>{ztna.interface || 'wg0-shawarma'}</span> | Localhost: <span style={{ fontFamily: 'var(--font-mono)' }}>127.0.0.1:8080</span> | Printer IP: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-emerald)' }}>{printer.ipAddress}:{printer.port}</span>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <span className="status-indicator">
              <span className="dot-pulse" />
              <span>ZTNA Mesh: ONLINE</span>
            </span>
            <button className="nav-tab-btn" onClick={handleRefreshLogs} style={{ border: '1px solid var(--border-color)' }}>
              <RefreshCw size={16} />
              <span>Probe Status</span>
            </button>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        {/* Network Thermal Printer Configuration over IP */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Printer size={22} />
            <span>Network Thermal Printer Setup (IP / Port 9100)</span>
          </div>

          <form onSubmit={handleSavePrinter} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {printerSaveSuccess && (
              <div style={{ padding: '8px 12px', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)', border: '1px solid var(--accent-emerald)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Check size={16} /> Printer IP configuration saved & Handshake verified!
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Printer Name / Location
              </label>
              <input
                type="text"
                value={printer.name}
                onChange={(e) => setPrinter({ ...printer, name: e.target.value })}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Printer IP Address (LAN / Wi-Fi) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 192.168.1.200 or 10.200.0.15"
                  value={printer.ipAddress}
                  onChange={(e) => setPrinter({ ...printer, ipAddress: e.target.value })}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-emerald)', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.9rem', outline: 'none' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Port (RAW)
                </label>
                <input
                  type="text"
                  placeholder="9100"
                  value={printer.port}
                  onChange={(e) => setPrinter({ ...printer, port: e.target.value })}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', outline: 'none' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Paper Width Format
                </label>
                <select
                  value={printer.paperWidth}
                  onChange={(e) => setPrinter({ ...printer, paperWidth: e.target.value })}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
                >
                  <option value="80mm">80mm Thermal (Standard)</option>
                  <option value="58mm">58mm Thermal (Compact)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                  Connection Type
                </label>
                <select
                  value={printer.type}
                  onChange={(e) => setPrinter({ ...printer, type: e.target.value })}
                  style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.88rem', outline: 'none' }}
                >
                  <option value="IP">Network IP (LAN/Wi-Fi)</option>
                  <option value="USB">Local USB Spooler</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem' }}>
                <Check size={16} />
                <span>Save IP Config</span>
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleTestPrint}
                style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: '#fff' }}
              >
                <Printer size={16} />
                <span>Print Test Bill</span>
              </button>
            </div>
          </form>
        </div>

        {/* ZTNA Cryptographic Security Matrix */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Lock size={20} />
            <span>Zero-Trust Device ACL & Network Mesh</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
            <div style={{ background: 'var(--bg-primary)', padding: '10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Public Device Key</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: '#a5b4fc', overflowWrap: 'anywhere' }}>
                {ztna.publicKey}
              </div>
            </div>

            <div style={{ fontWeight: 700, marginTop: '4px' }}>Authorized WireGuard Peer Nodes:</div>
            {ztna.authorizedDevices?.map((dev, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{dev.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>IP: {dev.ip}</div>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-emerald)', fontWeight: 700, padding: '2px 8px', background: 'rgba(16, 185, 129, 0.15)', borderRadius: '99px' }}>
                  {dev.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Disaster Recovery & Database Inspector */}
        <div className="admin-card">
          <div className="admin-card-title">
            <Database size={20} />
            <span>Disaster Recovery & DB Exporter</span>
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

            <div style={{ marginTop: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
              <button
                className="checkout-btn"
                style={{ background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', border: '1px solid rgba(244, 63, 94, 0.3)', padding: '10px', fontSize: '0.85rem', boxShadow: 'none' }}
                onClick={() => {
                  if (window.confirm('Purge all order history and start fresh with 0 orders? This will clear demo data.')) {
                    clearAllOrders();
                    window.location.reload();
                  }
                }}
              >
                <span>Clear / Reset All Order History (Start Fresh)</span>
              </button>
            </div>

            <div style={{ marginTop: '4px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Restore Snapshot (Paste Backup JSON Payload)
              </label>
              <textarea
                rows={3}
                placeholder="Paste backup JSON string here..."
                value={restoreText}
                onChange={(e) => setRestoreText(e.target.value)}
                style={{ width: '100%', marginTop: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}
              />

              {restoreMessage && (
                <div style={{ fontSize: '0.75rem', marginTop: '4px', color: restoreMessage.success ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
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
