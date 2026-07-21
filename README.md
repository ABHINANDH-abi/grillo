# Grillo Shawarma POS - High Performance Billing Application

> High-velocity, touch-optimized Point of Sale (POS) billing application engineered specifically for fast-casual Shawarma outlets. Built with React, Vite, Vanilla CSS, Thermal 80mm Receipt Printing, Real-Time Sales Analytics, and ZTNA Security Overlay.

---

## 🚀 Recommended GitHub Repository Details

* **Repository Name**: `shawarma-pos` (or `grillo-shawarma-pos`)
* **Short Description**: `High-performance, touch-optimized Shawarma Shop POS billing system with 80mm thermal printing, real-time sales graphs, multi-channel payments, and ZTNA security overlay.`
* **Topics**: `pos`, `react`, `vite`, `billing-system`, `shawarma-pos`, `thermal-printer`, `vercel`, `sales-analytics`, `zero-trust`

---

## ✨ Features Overview

- 🥙 **High-Velocity Touch Menu Grid**: Fast category filtering (*Wraps, Platters, Sides, Beverages*), real-time search, and item customizer.
- 🛒 **Atomic Cart Mechanics**: Inline quantity modifiers, item notes input, and order mode selectors (`Dine-In`, `Takeaway`, `Delivery`) with automatic 5% GST tax calculation.
- 💳 **Multi-Channel Payments**: Cash flow with change calculator, dynamic UPI QR code generator, and simulated Card terminal authorization.
- 🖨️ **Resilient 80mm Thermal Receipt Printing**: Dedicated `@media print` CSS layout for 80mm thermal paper with monospace formatting and one-click printing (`window.print()`).
- 📊 **Real-Time Executive Sales Analytics**: Dynamic 6-month monthly revenue trend bar chart, top 5 bestselling products leaderboard, category revenue breakdown, and 1-click CSV report export.
- 🔒 **ZTNA Security Overlay & Remote Diagnostics**: `127.0.0.1` localhost binding, WireGuard/Tailscale mesh status, device ACL profiles, event trace log stream, and JSON/SQL disaster recovery backups.
- 📦 **1-Click Admin PC Desktop Deployment**: Automated Windows shortcut generator (`create-desktop-shortcut.vbs`), Node production HTTP server (`server.js`), and standalone PWA desktop app installation.

---

## 🛠️ Local Development & Production Commands

### Development Server
```bash
npm install
npm run dev
```

### Production HTTP Server (Port 8080)
```bash
npm run build
node server.js
```

### 1-Click Windows Admin PC Launcher
Double-click `start-pos.bat` or run:
```cmd
setup-admin-pc.bat
```
