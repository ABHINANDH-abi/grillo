import React, { useState, useEffect } from 'react';
import MenuGrid from './components/MenuGrid';
import AtomicCart from './components/AtomicCart';
import PaymentModal from './components/PaymentModal';
import ReceiptModal from './components/ReceiptModal';
import AddProductModal from './components/AddProductModal';
import OrderHistory from './components/OrderHistory';
import SalesReportTab from './components/SalesReportTab';
import AdminDebugPanel from './components/AdminDebugPanel';
import LoginModal from './components/LoginModal';
import ShiftModal from './components/ShiftModal';
import DayEndReceiptModal from './components/DayEndReceiptModal';
import KOTReceiptModal from './components/KOTReceiptModal';
import PendingOrdersTab from './components/PendingOrdersTab';
import PrinterSettingsModal from './components/PrinterSettingsModal';

import {
  getProducts, getOrders, saveOrder, addProduct, deleteProduct, deleteOrder, initDB,
  getAuthUser, logoutAdmin, getCurrentShift, getNextKOTNumber,
  getPendingOrders, savePendingOrder, deletePendingOrder, updateOrderPaymentMethod, updateOrderDeliveryStatus, cancelOrder
} from './db/database';
import {
  printDirectReceipt, printDirectKOT, printDirectBatchSequential, getConfiguredPrinter
} from './utils/directPrint';
import { Utensils, History, ShieldCheck, Flame, Plus, BarChart3, PlayCircle, StopCircle, LogOut, UserCheck, ChefHat, Clock, Printer, AlertTriangle, RefreshCw } from 'lucide-react';
import './index.css';
import './print.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'pending' | 'history' | 'sales' | 'admin'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);

  // Direct Print & Printer Settings State
  const [isPrinterSettingsOpen, setIsPrinterSettingsOpen] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [printError, setPrintError] = useState(null); // { message, receiptFailed, kotFailed, order, kotTicket }

  // Auth & Shift States
  const [authUser, setAuthUser] = useState(null);
  const [shift, setShift] = useState({ isOpen: false });

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [orderMode, setOrderMode] = useState('Dine-In'); // 'Dine-In' | 'Delivery' | 'Swiggy' | 'Zomato'
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [currentKotNumber, setCurrentKotNumber] = useState(null);
  const [activePendingId, setActivePendingId] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);

  // Modals state
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [shiftModalMode, setShiftModalMode] = useState('OPEN'); // 'OPEN' | 'CLOSE'
  const [zReportSummary, setZReportSummary] = useState(null);
  const [isZReportOpen, setIsZReportOpen] = useState(false);

  // KOT Ticket state
  const [kotTicket, setKotTicket] = useState(null);
  const [isKOTOpen, setIsKOTOpen] = useState(false);

  const [checkoutTotals, setCheckoutTotals] = useState({ subtotal: 0, tax: 0, discount: 0, totalAmount: 0 });
  const [currentOrderForReceipt, setCurrentOrderForReceipt] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  useEffect(() => {
    initDB();
    setProducts(getProducts());
    setOrders(getOrders());
    setPendingOrders(getPendingOrders());
    setAuthUser(getAuthUser());
    setShift(getCurrentShift());
  }, []);

  const handleLoginSuccess = (user) => {
    setAuthUser(user);
  };

  const handleLogout = () => {
    logoutAdmin();
    setAuthUser(null);
  };

  const handleOpenShiftModal = (mode) => {
    setShiftModalMode(mode);
    setIsShiftModalOpen(true);
  };

  const handleShiftUpdated = (updatedShift) => {
    setShift(updatedShift);
    // Refresh full orders history so SalesReportTab has all historical data
    setOrders(getOrders());
  };

  const handleTriggerZReport = (summary) => {
    setZReportSummary(summary);
    setIsZReportOpen(true);
  };

  const handleAddNewProduct = (productData) => {
    const updatedProducts = addProduct(productData);
    setProducts(updatedProducts);
  };

  const handleDeleteProduct = (productId) => {
    const updatedProducts = deleteProduct(productId);
    setProducts(updatedProducts);
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const handleDeleteOrder = (orderId) => {
    const updatedOrders = deleteOrder(orderId);
    setOrders(updatedOrders);
  };

  // Cart Handlers
  const handleAddToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1, notes: '' }];
    });
  };

  const handleUpdateQty = (productId, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(productId);
    } else {
      setCartItems(prev => prev.map(item => item.id === productId ? { ...item, quantity: newQty } : item));
    }
  };

  const handleUpdateNote = (productId, notes) => {
    setCartItems(prev => prev.map(item => item.id === productId ? { ...item, notes } : item));
  };

  const handleRemoveItem = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');
    setCurrentKotNumber(null);
  };

  // 1-Click Complete Billing & Dual Printing Flow: Cash Receipt FIRST -> Kitchen KOT SECOND
  const handleSendToKitchen = (selectedMethod = 'Cash', discountDetails = {}) => {
    if (!shift.isOpen) {
      alert('Shift is Closed! Please click "Open Shift" to start billing.');
      return;
    }
    if (cartItems.length === 0) {
      alert('Cart is empty. Please add items before printing bill.');
      return;
    }

    // 1. Calculate subtotal and discount
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = Number(discountDetails.discount || 0);
    const totalAmount = Math.max(0, subtotal - discount);
    const tax = 0;

    const kotNum = editingOrder?.kotNumber || currentKotNumber || getNextKOTNumber();
    const tokenNum = editingOrder?.tokenNumber || String(kotNum).replace('KOT-', '');

    const orderData = {
      id: editingOrder?.id,
      orderNumber: editingOrder?.orderNumber,
      createdAt: editingOrder?.createdAt,
      orderMode,
      customerName,
      tableNumber: '',
      items: cartItems.map(item => ({ ...item })),
      tokenNumber: tokenNum,
      kotNumber: kotNum,
      subtotal,
      tax: 0,
      discount,
      discountType: discountDetails.discountType || 'PERCENT',
      discountValue: discountDetails.discountValue || 0,
      totalAmount,
      paymentMethod: typeof selectedMethod === 'string' ? selectedMethod : 'Cash'
    };

    // 2. Save order to database
    const saved = saveOrder(orderData);
    setOrders(getOrders());

    const kotPayload = {
      type: 'KOT',
      kotNumber: kotNum,
      tokenNumber: tokenNum,
      orderMode,
      customerName,
      tableNumber: '',
      items: cartItems.map(item => ({ ...item })),
      createdAt: saved.createdAt || new Date().toISOString()
    };

    // 3. Reset active cart immediately
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');
    setCurrentKotNumber(null);
    setEditingOrder(null);

    if (activePendingId) {
      const updatedPendingList = deletePendingOrder(activePendingId);
      setPendingOrders(updatedPendingList);
      setActivePendingId(null);
    }

    // 4. Sequential Silent Direct Thermal Print: Cash Receipt FIRST -> Kitchen KOT SECOND
    printDirectReceipt(saved)
      .then(() => {
        // Cash Receipt printed! Send Kitchen KOT 300ms later
        setTimeout(() => {
          printDirectKOT(kotPayload).catch(err => {
            console.error('KOT print failed:', err);
          });
        }, 300);
      })
      .catch(err => {
        console.error('Receipt print failed, attempting KOT anyway:', err);
        printDirectKOT(kotPayload).catch(() => {});
      });
  };

  // Pending Orders Actions
  const handleSettlePendingOrder = (pendingOrder) => {
    setCartItems(pendingOrder.items);
    setOrderMode(pendingOrder.orderMode || 'Dine-In');
    setCustomerName(pendingOrder.customerName || '');
    setTableNumber(pendingOrder.tableNumber || '');
    setActivePendingId(pendingOrder.id);
    setOriginalItemsForKOT([]);
    setActiveTab('pos');
  };

  const handleModifyPendingOrder = (pendingOrder) => {
    setCartItems(pendingOrder.items);
    setOrderMode(pendingOrder.orderMode || 'Dine-In');
    setCustomerName(pendingOrder.customerName || '');
    setTableNumber(pendingOrder.tableNumber || '');
    setActivePendingId(pendingOrder.id);
    setOriginalItemsForKOT(pendingOrder.items);

    // Remove old pending record so updated items can be re-sent or settled
    const updatedPendingList = deletePendingOrder(pendingOrder.id);
    setPendingOrders(updatedPendingList);
    setActiveTab('pos');
  };

  const handleCancelPendingOrder = (pendingOrderId) => {
    const targetOrder = pendingOrders.find(o => o.id === pendingOrderId);
    if (!targetOrder) return;

    if (window.confirm(`Cancel full kitchen pending order ${targetOrder.kotNumber}? A Cancellation Ticket will be printed.`)) {
      // Print Full Cancel Ticket
      setKotTicket({
        type: 'CANCEL_ORDER',
        kotNumber: targetOrder.kotNumber || targetOrder.id,
        orderMode: targetOrder.orderMode || 'Dine-In',
        customerName: targetOrder.customerName,
        tableNumber: targetOrder.tableNumber,
        items: targetOrder.items,
        createdAt: new Date().toISOString()
      });
      setIsKOTOpen(true);

      // Remove from pending queue
      const updatedPendingList = deletePendingOrder(pendingOrderId);
      setPendingOrders(updatedPendingList);
    }
  };

  const handleCancelPendingItem = (pendingOrderId, itemIndex) => {
    const targetOrder = pendingOrders.find(o => o.id === pendingOrderId);
    if (!targetOrder || !targetOrder.items[itemIndex]) return;

    const itemToCancel = targetOrder.items[itemIndex];
    if (window.confirm(`Cancel 1x "${itemToCancel.name}" from ${targetOrder.kotNumber}? An Item Cancellation Ticket will be printed.`)) {
      // Print Single Item Cancel Ticket
      setKotTicket({
        type: 'CANCEL_ITEM',
        kotNumber: targetOrder.kotNumber || targetOrder.id,
        orderMode: targetOrder.orderMode || 'Dine-In',
        customerName: targetOrder.customerName,
        tableNumber: targetOrder.tableNumber,
        items: [itemToCancel],
        createdAt: new Date().toISOString()
      });
      setIsKOTOpen(true);

      const remainingItems = targetOrder.items.filter((_, idx) => idx !== itemIndex);
      if (remainingItems.length > 0) {
        // Update order in DB with remaining items
        const updatedList = savePendingOrder({ ...targetOrder, items: remainingItems });
        setPendingOrders(updatedList);
      } else {
        // No items left, purge order
        const updatedList = deletePendingOrder(pendingOrderId);
        setPendingOrders(updatedList);
      }
    }
  };

  // Checkout & Payment Flow (Sequential Direct Thermal Printing: Cash Receipt FIRST -> KOT SECOND)
  const handleOpenCheckout = (totals) => {
    if (!shift.isOpen) {
      alert('Shift is Closed! Please click "Open Shift" to start billing.');
      return;
    }
    setCheckoutTotals(totals);
    setIsPaymentOpen(true);
  };

  const handlePaymentComplete = (paymentDetails) => {
    setIsPaymentOpen(false);

    const tokenNum = editingOrder?.tokenNumber || (currentKotNumber ? String(currentKotNumber).replace('KOT-', '') : String(Math.floor(200 + Math.random() * 50)));
    const kotNum = editingOrder?.kotNumber || currentKotNumber || `KOT-${tokenNum}`;

    const orderData = {
      id: editingOrder?.id,
      orderNumber: editingOrder?.orderNumber,
      createdAt: editingOrder?.createdAt,
      orderMode,
      customerName,
      tableNumber: '',
      items: cartItems,
      tokenNumber: tokenNum,
      kotNumber: kotNum,
      subtotal: checkoutTotals.subtotal,
      tax: checkoutTotals.tax,
      discount: checkoutTotals.discount,
      totalAmount: checkoutTotals.totalAmount,
      ...paymentDetails
    };

    // 1. ALWAYS save order to database first
    const saved = saveOrder(orderData);
    setOrders(getOrders());

    const kotPayload = {
      type: 'KOT',
      kotNumber: kotNum,
      tokenNumber: tokenNum,
      orderMode,
      customerName,
      tableNumber: '',
      items: [...cartItems],
      createdAt: saved.createdAt || new Date().toISOString()
    };

    // 2. ALWAYS reset cart immediately (billing is complete)
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');
    setCurrentKotNumber(null);
    setEditingOrder(null);

    if (activePendingId) {
      const updatedPendingList = deletePendingOrder(activePendingId);
      setPendingOrders(updatedPendingList);
      setActivePendingId(null);
    }

    // 3. Execute Direct Thermal Silent Printing (Cash Receipt FIRST -> Kitchen KOT SECOND)
    // Matches Orders section reprint: prints silently to thermal printer with zero dialogs!
    printDirectReceipt(saved)
      .then(() => {
        // Silent print succeeded! Print Kitchen KOT 300ms after receipt
        setTimeout(() => {
          printDirectKOT(kotPayload).catch(() => {});
        }, 300);
      })
      .catch((err) => {
        // If direct thermal print service is offline, open receipt modal as fallback
        console.warn('Direct print service offline, opening browser print modal fallback:', err);
        setCurrentOrderForReceipt(saved);
        setIsReceiptOpen(true);
      });
  };

  // Independent Order Reprint Handlers (Does NOT alter sales data or create new bills!)
  const handleSelectOrderToReprint = (order, type = 'RECEIPT') => {
    if (type === 'KOT') {
      const tokenNum = order.tokenNumber || (order.kotNumber ? String(order.kotNumber).replace('KOT-', '') : '215');
      const kotPayload = {
        type: 'KOT',
        kotNumber: order.kotNumber || `KOT-${tokenNum}`,
        tokenNumber: tokenNum,
        orderMode: order.orderMode,
        customerName: order.customerName,
        items: order.items,
        createdAt: order.createdAt
      };
      // Try direct print; if offline, open KOT modal (browser print fallback)
      setKotTicket(kotPayload);
      printDirectKOT(kotPayload).catch(() => {
        setIsKOTOpen(true);
      });
    } else {
      // Try direct print; if offline, open receipt modal (browser print fallback)
      setCurrentOrderForReceipt(order);
      printDirectReceipt(order).catch(() => {
        setIsReceiptOpen(true);
        setTimeout(() => window.print(), 300);
      });
    }
  };

  const handleUpdatePaymentMethod = (orderId, newPaymentMethod) => {
    const updated = updateOrderPaymentMethod(orderId, newPaymentMethod);
    setOrders(updated);
  };

  const handleUpdateDeliveryStatus = (orderId, isDelivered) => {
    const updated = updateOrderDeliveryStatus(orderId, isDelivered);
    setOrders(updated);
  };

  const handleCancelOrder = (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order? It will be marked as CANCELLED and voided from sales totals.')) {
      const updated = cancelOrder(orderId);
      setOrders(updated);
    }
  };

  const handleEditOrder = (order) => {
    setCartItems(order.items || []);
    setOrderMode(order.orderMode || 'Dine-In');
    setCustomerName(order.customerName || '');
    setTableNumber(order.tableNumber || '');
    setCurrentKotNumber(order.kotNumber || null);
    setEditingOrder(order);
    setActiveTab('pos');
  };

  const handleCancelEdit = () => {
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');
    setCurrentKotNumber(null);
    setEditingOrder(null);
  };

  return (
    <div className="app-container">
      {/* Login Screen Overlay if not authenticated */}
      <LoginModal isOpen={!authUser} onLoginSuccess={handleLoginSuccess} />

      {/* App Header Navbar */}
      <header className="app-header no-print-interface">
        <div className="brand-logo">
          <div className="brand-icon">
            <Flame size={24} />
          </div>
          <div>
            <div className="brand-title">GRILLO SHAWARMA POS</div>
          </div>
          <span className="brand-badge" style={{ background: 'var(--grad-indigo)', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontWeight: 800 }}>
            v2.5 - ADDRESS & AUTO-PRINT READY
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="nav-tabs">
          <button
            className={`nav-tab-btn ${activeTab === 'pos' ? 'active' : ''}`}
            onClick={() => setActiveTab('pos')}
          >
            <Utensils size={18} />
            <span>POS Billing</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History size={18} />
            <span>Orders ({orders.length})</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'sales' ? 'active' : ''}`}
            onClick={() => setActiveTab('sales')}
          >
            <BarChart3 size={18} />
            <span>Sales Analytics</span>
          </button>

          <button
            className={`nav-tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <ShieldCheck size={18} />
            <span>ZTNA & Diagnostics</span>
          </button>
        </div>

        {/* Header Status & Control Pills */}
        <div className="header-status-pills">
          {/* Printer Configuration Button */}
          <button
            className="nav-tab-btn"
            onClick={() => setIsPrinterSettingsOpen(true)}
            style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--accent-indigo)', border: '1px solid rgba(99, 102, 241, 0.3)', fontWeight: 700 }}
            title="Configure Direct Thermal Printer (Citizen / POS-80)"
          >
            <Printer size={16} />
            <span>Printer Settings</span>
          </button>

          {/* Shift Status Button */}
          {shift.isOpen ? (
            <button
              className="nav-tab-btn"
              onClick={() => handleOpenShiftModal('CLOSE')}
              style={{ background: 'rgba(244, 63, 94, 0.15)', color: 'var(--accent-rose)', border: '1px solid rgba(244, 63, 94, 0.3)', fontWeight: 700 }}
              title="Click to Close Day Shift & Print Z-Report"
            >
              <StopCircle size={16} />
              <span>Close Shift ({shift.shiftId})</span>
            </button>
          ) : (
            <button
              className="nav-tab-btn"
              onClick={() => handleOpenShiftModal('OPEN')}
              style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--accent-amber)', border: '1px solid rgba(245, 158, 11, 0.3)', fontWeight: 700 }}
              title="Click to Open Shift for Billing"
            >
              <PlayCircle size={16} />
              <span>Open Shift</span>
            </button>
          )}

          {/* User Account Info */}
          {authUser && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="status-indicator" style={{ border: '1px solid rgba(99, 102, 241, 0.3)', background: 'rgba(99, 102, 241, 0.1)' }}>
                <UserCheck size={14} style={{ color: 'var(--accent-indigo)' }} />
                <span>Admin</span>
              </span>

              <button
                className="nav-tab-btn"
                onClick={handleLogout}
                title="Logout Admin"
                style={{ padding: '6px 10px', fontSize: '0.8rem' }}
              >
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Direct Thermal Printing Status / Retry Error Banner */}
      {printError && (
        <div style={{
          background: 'rgba(244, 63, 94, 0.15)',
          borderBottom: '1px solid rgba(244, 63, 94, 0.3)',
          padding: '10px 20px',
          color: '#ffffff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem'
        }} className="no-print-interface">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={18} style={{ color: 'var(--accent-rose)' }} />
            <div>
              <strong>Printing Alert:</strong> {printError.message}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {printError.order && printError.receiptFailed && (
              <button
                className="nav-tab-btn"
                disabled={isPrinting}
                onClick={async () => {
                  setIsPrinting(true);
                  try {
                    await printDirectReceipt(printError.order);
                    alert('Cash Receipt printed successfully!');
                    setPrintError(prev => ({ ...prev, receiptFailed: false }));
                  } catch (e) {
                    alert(`Receipt retry failed: ${e.message}`);
                  } finally {
                    setIsPrinting(false);
                  }
                }}
                style={{ background: 'var(--accent-indigo)', color: '#fff', padding: '4px 12px', fontSize: '0.8rem' }}
              >
                Retry Cash Receipt
              </button>
            )}

            {printError.kotTicket && printError.kotFailed && (
              <button
                className="nav-tab-btn"
                disabled={isPrinting}
                onClick={async () => {
                  setIsPrinting(true);
                  try {
                    await printDirectKOT(printError.kotTicket);
                    alert('Kitchen KOT printed successfully!');
                    setPrintError(prev => ({ ...prev, kotFailed: false }));
                  } catch (e) {
                    alert(`KOT retry failed: ${e.message}`);
                  } finally {
                    setIsPrinting(false);
                  }
                }}
                style={{ background: 'var(--grad-amber)', color: '#fff', padding: '4px 12px', fontSize: '0.8rem' }}
              >
                Retry Kitchen KOT
              </button>
            )}

            <button
              className="nav-tab-btn"
              onClick={() => setIsPrinterSettingsOpen(true)}
              style={{ border: '1px solid var(--border-color)', padding: '4px 10px', fontSize: '0.8rem' }}
            >
              Printer Settings
            </button>

            <button
              className="close-btn"
              onClick={() => setPrintError(null)}
              style={{ color: '#fff' }}
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      {activeTab === 'pos' && (
        <div className="pos-layout no-print-interface">
          <MenuGrid
            products={products}
            onAddToCart={handleAddToCart}
            onOpenAddProduct={() => setIsAddProductOpen(true)}
            onDeleteProduct={handleDeleteProduct}
          />
          <AtomicCart
            cartItems={cartItems}
            onUpdateQty={handleUpdateQty}
            onUpdateNote={handleUpdateNote}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            orderMode={orderMode}
            setOrderMode={setOrderMode}
            customerName={customerName}
            setCustomerName={setCustomerName}
            tableNumber={tableNumber}
            setTableNumber={setTableNumber}
            onCheckout={handleOpenCheckout}
            onSendToKitchen={handleSendToKitchen}
            isShiftOpen={shift.isOpen}
            onOpenShiftModal={() => handleOpenShiftModal('OPEN')}
            editingOrder={editingOrder}
            onCancelEdit={handleCancelEdit}
          />
        </div>
      )}

      {activeTab === 'pending' && (
        <PendingOrdersTab
          pendingOrders={pendingOrders}
          onSettleOrder={handleSettlePendingOrder}
          onModifyOrder={handleModifyPendingOrder}
          onCancelOrder={handleCancelPendingOrder}
          onCancelItem={handleCancelPendingItem}
        />
      )}

      {activeTab === 'history' && (() => {
        // Orders tab shows ONLY the current open shift's orders and resets when shift closes
        const currentShiftOrders = shift.isOpen && shift.openedAt
          ? orders.filter(o => new Date(o.createdAt) >= new Date(shift.openedAt))
          : [];
        return (
          <OrderHistory
            orders={currentShiftOrders}
            onSelectOrderToReprint={handleSelectOrderToReprint}
            onDeleteOrder={handleDeleteOrder}
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
            onEditOrder={handleEditOrder}
            onCancelOrder={handleCancelOrder}
          />
        );
      })()}

      {activeTab === 'sales' && (
        <SalesReportTab
          orders={orders}
          onDeleteOrder={handleDeleteOrder}
          onUpdatePaymentMethod={handleUpdatePaymentMethod}
        />
      )}

      {activeTab === 'admin' && (
        <AdminDebugPanel />
      )}

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAddProduct={handleAddNewProduct}
      />

      {/* Direct Thermal Printer Settings Modal */}
      <PrinterSettingsModal
        isOpen={isPrinterSettingsOpen}
        onClose={() => setIsPrinterSettingsOpen(false)}
      />

      {/* Kitchen Order Ticket (KOT) Modal & Thermal Print Container */}
      <KOTReceiptModal
        isOpen={isKOTOpen}
        onClose={() => setIsKOTOpen(false)}
        kotTicket={kotTicket}
      />

      {/* Shift Management Modal (Open / Close Shift) */}
      <ShiftModal
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
        mode={shiftModalMode}
        onShiftUpdated={handleShiftUpdated}
        onTriggerZReport={handleTriggerZReport}
      />

      {/* Day-End Z-Report Thermal Receipt Modal */}
      <DayEndReceiptModal
        isOpen={isZReportOpen}
        onClose={() => setIsZReportOpen(false)}
        summary={zReportSummary}
      />

      {/* Payment Processing Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        totals={checkoutTotals}
        onPaymentComplete={handlePaymentComplete}
      />

      {/* Thermal 80mm Receipt Modal */}
      <ReceiptModal
        order={currentOrderForReceipt}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}

