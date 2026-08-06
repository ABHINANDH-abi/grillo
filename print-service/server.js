import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const PORT = 9123;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure temp print directory exists
const TEMP_DIR = path.join(os.tmpdir(), 'grillo_print');
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// C# Win32 Raw Printer Script for PowerShell (Instant raw ESC/POS spooling)
const RAW_PRINT_PS_SCRIPT = `
param(
  [string]$PrinterName,
  [string]$FilePath
)

$code = @"
using System;
using System.Runtime.InteropServices;
public class RawPrinter {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Ansi)]
    public class DOCINFOA {
        [MarshalAs(UnmanagedType.LPStr)] public string pDocName;
        [MarshalAs(UnmanagedType.LPStr)] public string pOutputFile;
        [MarshalAs(UnmanagedType.LPStr)] public string pDataType;
    }
    [DllImport("winspool.drv", EntryPoint = "OpenPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool OpenPrinter([MarshalAs(UnmanagedType.LPStr)] string szPrinter, out IntPtr hPrinter, IntPtr pd);
    [DllImport("winspool.drv", EntryPoint = "ClosePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool ClosePrinter(IntPtr hPrinter);
    [DllImport("winspool.drv", EntryPoint = "StartDocPrinterA", SetLastError = true, CharSet = CharSet.Ansi, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool StartDocPrinter(IntPtr hPrinter, Int32 level, [In, MarshalAs(UnmanagedType.LPStruct)] DOCINFOA di);
    [DllImport("winspool.drv", EntryPoint = "EndDocPrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool EndDocPrinter(IntPtr hPrinter);
    [DllImport("winspool.drv", EntryPoint = "StartPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool StartPagePrinter(IntPtr hPrinter);
    [DllImport("winspool.drv", EntryPoint = "EndPagePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool EndPagePrinter(IntPtr hPrinter);
    [DllImport("winspool.drv", EntryPoint = "WritePrinter", SetLastError = true, ExactSpelling = true, CallingConvention = CallingConvention.StdCall)]
    public static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, Int32 dwCount, out Int32 dwWritten);

    public static bool SendBytesToPrinter(string szPrinterName, byte[] pBytes) {
        IntPtr hPrinter = new IntPtr(0);
        DOCINFOA di = new DOCINFOA();
        di.pDocName = "Grillo Thermal Direct Print";
        di.pDataType = "RAW";
        if (OpenPrinter(szPrinterName, out hPrinter, IntPtr.Zero)) {
            if (StartDocPrinter(hPrinter, 1, di)) {
                if (StartPagePrinter(hPrinter)) {
                    IntPtr pUnmanagedBytes = Marshal.AllocCoTaskMem(pBytes.Length);
                    Marshal.Copy(pBytes, 0, pUnmanagedBytes, pBytes.Length);
                    Int32 dwWritten = 0;
                    bool success = WritePrinter(hPrinter, pUnmanagedBytes, pBytes.Length, out dwWritten);
                    Marshal.FreeCoTaskMem(pUnmanagedBytes);
                    EndPagePrinter(hPrinter);
                    EndDocPrinter(hPrinter);
                    ClosePrinter(hPrinter);
                    return success;
                }
                EndDocPrinter(hPrinter);
            }
            ClosePrinter(hPrinter);
        }
        return false;
    }
}
"@

Add-Type -TypeDefinition $code -ErrorAction SilentlyContinue
$bytes = [System.IO.File]::ReadAllBytes($FilePath)
$res = [RawPrinter]::SendBytesToPrinter($PrinterName, $bytes)
if ($res) {
  Write-Output "SUCCESS"
} else {
  Write-Error "Failed to send bytes to printer $PrinterName"
}
`;

const PS_SCRIPT_PATH = path.join(TEMP_DIR, 'raw_print.ps1');
fs.writeFileSync(PS_SCRIPT_PATH, RAW_PRINT_PS_SCRIPT, 'utf8');

// Function to send ESC/POS Buffer to Windows Printer
function printBufferToPrinter(printerName, buffer) {
  return new Promise((resolve, reject) => {
    if (!printerName) {
      return reject(new Error('No printer configured. Please select a thermal printer in Printer Settings.'));
    }

    const fileId = `print_job_${Date.now()}_${Math.floor(Math.random()*1000)}.bin`;
    const tempFilePath = path.join(TEMP_DIR, fileId);

    fs.writeFileSync(tempFilePath, buffer);

    const command = `powershell -NoProfile -ExecutionPolicy Bypass -File "${PS_SCRIPT_PATH}" -PrinterName "${printerName}" -FilePath "${tempFilePath}"`;

    exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
      // Clean up temp binary file
      try { fs.unlinkSync(tempFilePath); } catch (e) {}

      if (error) {
        return reject(new Error(`Printing failed for "${printerName}": ${stderr || error.message}`));
      }

      if (stdout.includes('SUCCESS')) {
        resolve({ success: true, message: `Successfully printed to ${printerName}` });
      } else {
        reject(new Error(`Printer "${printerName}" returned error: ${stderr || stdout}`));
      }
    });
  });
}

// Function to get list of installed Windows Printers
function getWindowsPrinters() {
  return new Promise((resolve) => {
    const cmd = `powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Printer | Select-Object -ExpandProperty Name"`;
    exec(cmd, { timeout: 5000 }, (error, stdout) => {
      if (error || !stdout) {
        return resolve(['Citizen CT-D150', 'POS-80', 'Generic / Text Only']);
      }
      const printers = stdout
        .split('\r\n')
        .map(p => p.trim())
        .filter(p => p.length > 0);
      resolve(printers.length > 0 ? printers : ['Citizen CT-D150', 'POS-80']);
    });
  });
}

// ESC/POS Command Constants
const ESC = 0x1B;
const GS = 0x1D;

// Format Cash Receipt to ESC/POS bytes
function formatCashReceiptEscPos(order) {
  const bytes = [];

  // Helper push functions
  const addBytes = (...arr) => bytes.push(...arr);
  const addStr = (str) => {
    const buf = Buffer.from(str, 'ascii');
    for (let b of buf) bytes.push(b);
  };
  const addLine = (str = '') => {
    addStr(str + '\n');
  };

  // 1. Initialize Printer
  addBytes(ESC, 0x40); // ESC @
  addBytes(ESC, 0x74, 0); // Select codepage CP437

  // 2. Header - Logo + Branding
  addBytes(ESC, 0x61, 1);          // Center align
  addBytes(GS,  0x21, 0x00);       // Normal size

  // Logo circle (ASCII art - grill stripes + Grillo + RESTO CAFE)
  addLine("      .-------------------.");
  addLine("     | | | | | | | | | | |");
  addLine("     | | |   Grillo  | | |");
  addLine("     | | | | | | | | | | |");
  addLine("     |     RESTO  CAFE    |");
  addLine("      '-------------------'");
  addLine();

  // GRILLO'O - Bold, Double Width & Double Height (matches thick font)
  addBytes(GS,  0x21, 0x11);       // Double width & height
  addBytes(ESC, 0x45, 1);          // Bold on
  addStr("GRILLO'O\n");
  addBytes(GS,  0x21, 0x00);       // Normal size
  addBytes(ESC, 0x45, 0);          // Bold off

  // resto cafe - Bold
  addBytes(ESC, 0x45, 1);          // Bold on
  addStr("resto cafe\n");
  addBytes(ESC, 0x45, 0);          // Bold off
  addLine();

  addStr('Seaport-Airport Rd, Thrikkakara\n');
  addStr('near HP petrol pump, Kalamassery\n');
  addStr('Ernakulam, Kochi, Kerala - 682021\n');
  addLine("------------------------------------------------");

  // 3. Customer Info & Details
  addBytes(ESC, 0x61, 0); // Left align

  if (order.customerName) {
    addBytes(ESC, 0x45, 1);
    addStr(`Name: ${order.customerName}\n`);
    addBytes(ESC, 0x45, 0);
    addLine("------------------------------------------------");
  }

  const orderDate = new Date(order.createdAt || Date.now());
  const formattedDate = `${String(orderDate.getDate()).padStart(2,'0')}/${String(orderDate.getMonth()+1).padStart(2,'0')}/${String(orderDate.getFullYear()).slice(-2)} ${String(orderDate.getHours()).padStart(2,'0')}:${String(orderDate.getMinutes()).padStart(2,'0')}`;
  const tokenNum = order.tokenNumber || (order.kotNumber ? String(order.kotNumber).replace('KOT-', '') : '215');
  const cashierName = order.cashier || 'biller';

  addLine(`Date: ${formattedDate.padEnd(20)} ${order.orderMode || 'Takeaway'}`);
  addLine(`Cashier: ${cashierName.padEnd(17)} Bill No: ${order.orderNumber || ''}`);
  
  addBytes(GS, 0x21, 0x01); // Double height
  addBytes(ESC, 0x45, 1);
  addStr(`Token No.: ${tokenNum}\n`);
  addBytes(GS, 0x21, 0x00);
  addBytes(ESC, 0x45, 0);

  addLine("------------------------------------------------");

  // 4. Items Table Header
  addBytes(ESC, 0x45, 1);
  // Item (24 col) | Qty (5 col) | Price (8 col) | Amount (9 col) = 46 col
  addLine("Item                     Qty    Price    Amount");
  addBytes(ESC, 0x45, 0);
  addLine("------------------------------------------------");

  // 5. Item Rows
  let totalQty = 0;
  if (order.items && Array.isArray(order.items)) {
    for (let item of order.items) {
      const qty = item.quantity || 1;
      totalQty += qty;

      const qtyStr = String(qty).padStart(5);
      const priceStr = Number(item.price).toFixed(2).padStart(8);
      const amtStr = (Number(item.price) * qty).toFixed(2).padStart(9);

      // Word wrapping for item name (23 characters per column line)
      const nameLines = [];
      const words = (item.name || '').split(' ');
      let currLine = '';
      words.forEach(w => {
        if ((currLine + (currLine ? ' ' : '') + w).length <= 23) {
          currLine += (currLine ? ' ' : '') + w;
        } else {
          if (currLine) nameLines.push(currLine.padEnd(23));
          currLine = w;
          while (currLine.length > 23) {
            nameLines.push(currLine.substring(0, 23));
            currLine = currLine.substring(23);
          }
        }
      });
      if (currLine) nameLines.push(currLine.padEnd(23));

      // Line 1: first 23 chars of name + Qty + Price + Amount
      addLine(`${nameLines[0]} ${qtyStr} ${priceStr} ${amtStr}`);

      // Lines 2+: continuation of long item name
      for (let k = 1; k < nameLines.length; k++) {
        addLine(nameLines[k].trim());
      }

      if (item.notes) {
        addLine(`  * ${item.notes}`);
      }
    }
  }

  addLine("------------------------------------------------");

  // 6. Subtotal & Discount
  const subTotalStr = Number(order.subtotal || order.totalAmount || 0).toFixed(2);
  addLine(`Total Qty: ${String(totalQty).padEnd(10)} Sub Total: Rs. ${subTotalStr}`);

  if (order.discount && Number(order.discount) > 0) {
    const discStr = Number(order.discount).toFixed(2);
    const discTypeLabel = order.discountType === 'PERCENT' ? `Discount (${order.discountValue || ''}%):` : 'Discount (Flat):';
    addLine(`${discTypeLabel.padEnd(25)}  - Rs. ${discStr}`);
  }

  addLine("================================================");

  // 7. Grand Total (Centered & Large)
  addBytes(ESC, 0x61, 1); // Center align
  addBytes(GS, 0x21, 0x11); // Double width & height
  addBytes(ESC, 0x45, 1);
  addStr(`Grand Total Rs. ${Number(order.totalAmount || 0).toFixed(2)}\n`);
  addBytes(GS, 0x21, 0x00);
  addBytes(ESC, 0x45, 0);
  addLine("================================================");

  // 8. Footer
  addLine("Consume food with in 2hrs.");
  addLine("@grillo_restocafe");

  // Feed & Cut Paper (GS V 66 0)
  addStr("\n\n\n\n");
  addBytes(GS, 0x56, 66, 0);

  return Buffer.from(bytes);
}

// Format Kitchen KOT to ESC/POS bytes
function formatKotEscPos(kotTicket) {
  const bytes = [];

  const addBytes = (...arr) => bytes.push(...arr);
  const addStr = (str) => {
    const buf = Buffer.from(str, 'ascii');
    for (let b of buf) bytes.push(b);
  };
  const addLine = (str = '') => {
    addStr(str + '\n');
  };

  const type = kotTicket.type || 'KOT';
  let titleText = '*** KITCHEN ORDER TICKET ***';
  if (type === 'CANCEL_ORDER') titleText = '*** CANCELLED ORDER ***';
  if (type === 'CANCEL_ITEM') titleText = '*** ITEM CANCELLED ***';
  if (type === 'KOT_NEW_ITEMS') titleText = '*** REVISED KOT ***';

  // 1. Initialize
  addBytes(ESC, 0x40);
  addBytes(ESC, 0x74, 0);

  // 2. Header
  addBytes(ESC, 0x61, 1); // Center align
  addBytes(GS, 0x21, 0x11); // Double width & height
  addBytes(ESC, 0x45, 1);
  addStr(`${titleText}\n`);
  addBytes(GS, 0x21, 0x00);
  addBytes(ESC, 0x45, 0);

  addLine("------------------------------------------------");

  // 3. Meta
  addBytes(ESC, 0x61, 0); // Left align
  const kotNum = kotTicket.kotNumber || 'KOT-215';
  const tokenNum = kotTicket.tokenNumber || String(kotNum).replace('KOT-', '');
  const dateStr = new Date(kotTicket.createdAt || Date.now()).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });

  addLine(`KOT No.: ${kotNum}`);
  addLine(`Mode: ${kotTicket.orderMode || 'TAKEAWAY'}`);

  addBytes(GS, 0x21, 0x11); // Double size
  addBytes(ESC, 0x45, 1);
  addStr(`TOKEN NO.: ${tokenNum}\n`);
  addBytes(GS, 0x21, 0x00);
  addBytes(ESC, 0x45, 0);

  addLine(`Time: ${dateStr}`);
  addLine("------------------------------------------------");

  // 4. Items List (Large font for kitchen)
  addBytes(ESC, 0x45, 1);
  addLine("ITEMS TO PREPARE:");
  addBytes(ESC, 0x45, 0);
  addLine();

  let totalItemsCount = 0;
  if (kotTicket.items && Array.isArray(kotTicket.items)) {
    for (let item of kotTicket.items) {
      const qty = item.quantity || 1;
      totalItemsCount += qty;

      addBytes(GS, 0x21, 0x01); // Double height text for kitchen readability
      addBytes(ESC, 0x45, 1);
      addStr(`${qty}x  ${item.name}\n`);
      addBytes(GS, 0x21, 0x00);
      addBytes(ESC, 0x45, 0);

      if (item.notes) {
        addLine(`    * ${item.notes}`);
      }
      addLine();
    }
  }

  addLine("------------------------------------------------");
  addLine(`Total Items: ${totalItemsCount}`);
  addLine("------------------------------------------------");

  addBytes(ESC, 0x61, 1); // Center align
  addLine("GRILLO RESTO CAFE");

  // Feed & Cut Paper (GS V 66 0)
  addStr("\n\n\n\n");
  addBytes(GS, 0x56, 66, 0);

  return Buffer.from(bytes);
}

// HTTP Server Routing & CORS Handling
const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  const url = req.url;

  // 1. Health Status
  if (url === '/api/status' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'online', service: 'Grillo Thermal Print Service', port: PORT }));
  }

  // 2. Get Installed Windows Printers
  if (url === '/api/printers' && req.method === 'GET') {
    const printers = await getWindowsPrinters();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: true, printers }));
  }

  // Helper to parse JSON body
  const parseJsonBody = () => new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); } catch (e) { reject(e); }
    });
  });

  // 3. Print Cash Receipt
  if (url === '/api/print/receipt' && req.method === 'POST') {
    try {
      const { order, printerName } = await parseJsonBody();
      if (!order) throw new Error('Order payload missing.');
      if (!printerName) throw new Error('Printer name not specified.');

      const buffer = formatCashReceiptEscPos(order);
      const result = await printBufferToPrinter(printerName, buffer);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(result));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, error: err.message }));
    }
  }

  // 4. Print Kitchen KOT
  if (url === '/api/print/kot' && req.method === 'POST') {
    try {
      const { kotTicket, printerName } = await parseJsonBody();
      if (!kotTicket) throw new Error('KOT payload missing.');
      if (!printerName) throw new Error('Printer name not specified.');

      const buffer = formatKotEscPos(kotTicket);
      const result = await printBufferToPrinter(printerName, buffer);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify(result));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, error: err.message }));
    }
  }

  // 5. Batch Print (Sequential: Receipt first, then KOT)
  if (url === '/api/print/batch' && req.method === 'POST') {
    try {
      const { order, kotTicket, printerName } = await parseJsonBody();
      if (!order) throw new Error('Order payload missing.');
      if (!printerName) throw new Error('Printer name not specified.');

      // Step 1: Print Cash Receipt first
      const receiptBuffer = formatCashReceiptEscPos(order);
      await printBufferToPrinter(printerName, receiptBuffer);

      // Step 2: Print KOT second (if KOT ticket payload exists)
      let kotResult = null;
      if (kotTicket) {
        // Small 300ms pause between jobs to allow hardware cutter cycle
        await new Promise(r => setTimeout(r, 300));
        const kotBuffer = formatKotEscPos(kotTicket);
        kotResult = await printBufferToPrinter(printerName, kotBuffer);
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({
        success: true,
        message: 'Cash Receipt and Kitchen KOT sent to printer sequentially.',
        receiptPrinted: true,
        kotPrinted: !!kotResult
      }));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ success: false, error: err.message }));
    }
  }

  // 404 Route
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Endpoint not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`🖨️  GRILLO DIRECT THERMAL PRINT SERVICE ONLINE!`);
  console.log(`Listening on: http://localhost:${PORT}`);
  console.log(`=======================================================`);
});
