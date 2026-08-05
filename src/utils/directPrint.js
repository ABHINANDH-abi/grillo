const PRINT_SERVICE_URL = 'http://localhost:9123';

/**
 * Get stored printer name from localStorage
 */
export function getConfiguredPrinter() {
  return localStorage.getItem('grillo_configured_printer') || 'Citizen CT-D150';
}

/**
 * Set configured printer name in localStorage
 */
export function setConfiguredPrinter(printerName) {
  if (printerName) {
    localStorage.setItem('grillo_configured_printer', printerName);
  }
}

/**
 * Check if the local print service is running
 */
export async function checkPrintServiceStatus() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`${PRINT_SERVICE_URL}/api/status`, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return { online: true, service: data.service, port: data.port };
    }
  } catch (err) {
    // Service offline
  }
  return { online: false };
}

/**
 * Fetch installed Windows printers from local print service
 */
export async function fetchInstalledPrinters() {
  try {
    const res = await fetch(`${PRINT_SERVICE_URL}/api/printers`);
    if (res.ok) {
      const data = await res.json();
      return data.printers || [];
    }
  } catch (err) {
    console.warn('Could not fetch printers from local print service:', err);
  }
  return ['Citizen CT-D150', 'POS-80', 'Generic / Text Only'];
}

/**
 * Print Cash Receipt directly via ESC/POS without browser print dialog
 */
export async function printDirectReceipt(order) {
  const printerName = getConfiguredPrinter();
  if (!printerName) {
    throw new Error('No printer configured. Please select your printer in Printer Settings.');
  }

  const res = await fetch(`${PRINT_SERVICE_URL}/api/print/receipt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order, printerName })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to print Cash Receipt.');
  }
  return data;
}

/**
 * Print Kitchen KOT directly via ESC/POS without browser print dialog
 */
export async function printDirectKOT(kotTicket) {
  const printerName = getConfiguredPrinter();
  if (!printerName) {
    throw new Error('No printer configured. Please select your printer in Printer Settings.');
  }

  const res = await fetch(`${PRINT_SERVICE_URL}/api/print/kot`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kotTicket, printerName })
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to print Kitchen KOT.');
  }
  return data;
}

/**
 * Sequential Batch Print: Cash Receipt FIRST -> Kitchen KOT SECOND
 */
export async function printDirectBatchSequential(order, kotTicket) {
  const printerName = getConfiguredPrinter();
  if (!printerName) {
    throw new Error('No thermal printer configured. Please select your printer in Printer Settings.');
  }

  // 1. Print Cash Receipt FIRST
  const receiptResult = await printDirectReceipt(order);

  // 2. If Cash Receipt succeeded, print Kitchen KOT SECOND
  let kotResult = null;
  if (kotTicket) {
    try {
      // 300ms pause to ensure paper cut completion
      await new Promise(r => setTimeout(r, 300));
      kotResult = await printDirectKOT(kotTicket);
    } catch (kotErr) {
      // Cash receipt succeeded, but KOT failed!
      const error = new Error(`Cash Receipt printed successfully, but KOT failed: ${kotErr.message}`);
      error.code = 'KOT_ONLY_FAILED';
      error.receiptPrinted = true;
      error.kotTicket = kotTicket;
      throw error;
    }
  }

  return {
    success: true,
    receiptPrinted: true,
    kotPrinted: !!kotResult
  };
}
