import React, { useState, useEffect } from 'react';
import { Printer, Check, AlertCircle, RefreshCw, X } from 'lucide-react';
import {
  checkPrintServiceStatus,
  fetchInstalledPrinters,
  getConfiguredPrinter,
  setConfiguredPrinter,
  printDirectReceipt
} from '../utils/directPrint';

export default function PrinterSettingsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const [serviceStatus, setServiceStatus] = useState({ online: false, checking: true });
  const [printers, setPrinters] = useState([]);
  const [selectedPrinter, setSelectedPrinter] = useState(getConfiguredPrinter());
  const [isSaving, setIsSaving] = useState(false);
  const [testStatus, setTestStatus] = useState(null);

  const loadStatusAndPrinters = async () => {
    setServiceStatus({ online: false, checking: true });
    const status = await checkPrintServiceStatus();
    setServiceStatus({ online: status.online, checking: false, service: status.service });

    if (status.online) {
      const printerList = await fetchInstalledPrinters();
      setPrinters(printerList);
      if (printerList.length > 0 && !printerList.includes(selectedPrinter)) {
        setSelectedPrinter(printerList[0]);
      }
    }
  };

  useEffect(() => {
    loadStatusAndPrinters();
  }, [isOpen]);

  const handleSave = () => {
    setIsSaving(true);
    setConfiguredPrinter(selectedPrinter);
    setTimeout(() => {
      setIsSaving(false);
      onClose();
    }, 300);
  };

  const handleTestPrint = async () => {
    setTestStatus({ loading: true, message: 'Sending test print...' });
    try {
      const testOrder = {
        customerName: 'Test Print Customer',
        orderNumber: 'TEST-001',
        tokenNumber: '888',
        orderMode: 'Takeaway',
        cashier: 'admin',
        createdAt: new Date().toISOString(),
        items: [{ name: 'Test Shawarma Item', quantity: 1, price: 100 }],
        subtotal: 100,
        totalAmount: 100
      };
      await printDirectReceipt(testOrder);
      setTestStatus({ success: true, message: '✅ Test print sent successfully! Check thermal printer.' });
    } catch (err) {
      setTestStatus({ success: false, message: `❌ Test print failed: ${err.message}` });
    }
  };

  return (
    <div className="modal-overlay no-print-interface">
      <div className="modal-card" style={{ maxWidth: '440px' }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Printer size={20} className="text-amber-500" />
            <span>Thermal Printer Configuration</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ gap: '16px' }}>
          {/* Print Service Connection Banner */}
          <div style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            border: serviceStatus.online ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)',
            background: serviceStatus.online ? 'rgba(16, 185, 129, 0.08)' : 'rgba(244, 63, 94, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justify: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: serviceStatus.online ? '#10b981' : '#f43f5e',
                boxShadow: serviceStatus.online ? '0 0 10px #10b981' : '0 0 10px #f43f5e'
              }} />
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 'bold', color: '#fff' }}>
                  {serviceStatus.checking ? 'Checking Direct Print Service...' : serviceStatus.online ? 'Direct Print Service Online' : 'Print Service Offline'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {serviceStatus.online ? 'Connected to http://localhost:9123' : 'Run "npm run print-service" on billing PC'}
                </div>
              </div>
            </div>

            <button className="icon-btn" onClick={loadStatusAndPrinters} title="Refresh connection">
              <RefreshCw size={16} className={serviceStatus.checking ? 'spin' : ''} />
            </button>
          </div>

          {/* Printer Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 'bold', color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Select Windows Thermal Printer:
            </label>
            <select
              value={selectedPrinter}
              onChange={(e) => setSelectedPrinter(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            >
              {printers.length > 0 ? (
                printers.map((p, idx) => (
                  <option key={idx} value={p}>{p}</option>
                ))
              ) : (
                <>
                  <option value="Citizen CT-D150">Citizen CT-D150 (Default)</option>
                  <option value="POS-80">POS-80 Thermal Printer</option>
                  <option value="Generic / Text Only">Generic / Text Only</option>
                </>
              )}
            </select>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Both Cash Receipt and Kitchen KOT will automatically print directly to this printer without dialog popups.
            </div>
          </div>

          {/* Test Status Feedback */}
          {testStatus && (
            <div style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.82rem',
              background: testStatus.success ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)',
              color: testStatus.success ? 'var(--accent-emerald)' : 'var(--accent-rose)',
              border: testStatus.success ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(244, 63, 94, 0.3)'
            }}>
              {testStatus.message}
            </div>
          )}

          {/* Test Print Button */}
          <button
            type="button"
            className="nav-tab-btn"
            onClick={handleTestPrint}
            disabled={!serviceStatus.online || testStatus?.loading}
            style={{ width: '100%', justifyContent: 'center', border: '1px solid var(--border-color)' }}
          >
            <Printer size={16} />
            <span>{testStatus?.loading ? 'Printing Test...' : 'Send Test Print (ESC/POS Cut)'}</span>
          </button>
        </div>

        <div style={{ padding: '14px 16px', background: 'var(--bg-card)', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '10px' }}>
          <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSave}>
            <Check size={18} />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
          <button className="nav-tab-btn" onClick={onClose} style={{ border: '1px solid var(--border-color)' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
