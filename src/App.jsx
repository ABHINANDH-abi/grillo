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

import {
  getProducts, getOrders, saveOrder, addProduct, deleteProduct, deleteOrder, initDB,
  getAuthUser, logoutAdmin, getCurrentShift, getNextKOTNumber,
  getPendingOrders, savePendingOrder, deletePendingOrder
} from './db/database';
import { Utensils, History, ShieldCheck, Flame, Plus, BarChart3, PlayCircle, StopCircle, LogOut, UserCheck, ChefHat, Clock } from 'lucide-react';
import './index.css';
import './print.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'pending' | 'history' | 'sales' | 'admin'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);

  // Auth & Shift States
  const [authUser, setAuthUser] = useState(null);
  const [shift, setShift] = useState({ isOpen: false });

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [orderMode, setOrderMode] = useState('Dine-In'); // 'Dine-In' | 'Takeaway' | 'Delivery'
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [activePendingId, setActivePendingId] = useState(null);
  const [originalItemsForKOT, setOriginalItemsForKOT] = useState([]);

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
    setActivePendingId(null);
    setOriginalItemsForKOT([]);
  };

  // KOT Flow (Send to Kitchen & Save Pending Order)
  const handleSendToKitchen = () => {
    if (!shift.isOpen) {
      alert('Shift is Closed! Please click "Open Shift" to start billing.');
      return;
    }
    if (cartItems.length === 0) {
      alert('Cart is empty. Please add items before sending to kitchen.');
      return;
    }

    // Determine if this is a modification with newly added items
    let ticketType = 'KOT';
    let printItems = cartItems;

    if (originalItemsForKOT.length > 0) {
      // Find only newly added items or increased quantities
      const newAdditions = [];
      cartItems.forEach(item => {
        const orig = originalItemsForKOT.find(o => o.id === item.id);
        if (!orig) {
          newAdditions.push({ ...item });
        } else if (item.quantity > orig.quantity) {
          newAdditions.push({ ...item, quantity: item.quantity - orig.quantity });
        }
      });

      if (newAdditions.length > 0) {
        ticketType = 'KOT_NEW_ITEMS';
        printItems = newAdditions;
      }
    }

    const kotNumber = getNextKOTNumber();
    const pendingPayload = {
      id: activePendingId || `PND-${Math.floor(1000 + Math.random() * 9000)}`,
      kotNumber,
      orderMode,
      customerName,
      tableNumber,
      items: cartItems
    };

    // Save to pending orders queue in DB
    const updatedPendingList = savePendingOrder(pendingPayload);
    setPendingOrders(updatedPendingList);

    // Open KOT Receipt modal for 80mm print (prints ONLY new items if modified)
    setKotTicket({
      ...pendingPayload,
      type: ticketType,
      items: printItems
    });
    setIsKOTOpen(true);

    // Clear active cart & reset pending states
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');
    setActivePendingId(null);
    setOriginalItemsForKOT([]);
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

  // Checkout Flow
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

    const orderData = {
      orderMode,
      customerName,
      tableNumber,
      items: cartItems,
      subtotal: checkoutTotals.subtotal,
      tax: checkoutTotals.tax,
      discount: checkoutTotals.discount,
      totalAmount: checkoutTotals.totalAmount,
      ...paymentDetails
    };

    const saved = saveOrder(orderData);
    setOrders(getOrders());

    // If settling a pending order, remove it from Pending Orders Queue
    if (activePendingId) {
      const updatedPendingList = deletePendingOrder(activePendingId);
      setPendingOrders(updatedPendingList);
      setActivePendingId(null);
    }

    // Reset cart
    setCartItems([]);
    setCustomerName('');
    setTableNumber('');

    // Open Receipt
    setCurrentOrderForReceipt(saved);
    setIsReceiptOpen(true);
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
          <span className="brand-badge">PRO EDITION v2.4</span>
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
            className={`nav-tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
            style={{ position: 'relative' }}
          >
            <ChefHat size={18} />
            <span>Pending Orders ({pendingOrders.length})</span>
            {pendingOrders.length > 0 && (
              <span className="dot-pulse" style={{ width: '6px', height: '6px', backgroundColor: 'var(--accent-amber)', boxShadow: '0 0 8px var(--accent-amber)' }} />
            )}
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

        {/* Header Status & Shift Control Pills */}
        <div className="header-status-pills">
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

      {activeTab === 'history' && (
        <OrderHistory
          orders={orders}
          onSelectOrderToReprint={(order) => {
            setCurrentOrderForReceipt(order);
            setIsReceiptOpen(true);
          }}
          onDeleteOrder={handleDeleteOrder}
        />
      )}

      {activeTab === 'sales' && (
        <SalesReportTab orders={orders} onDeleteOrder={handleDeleteOrder} />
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

      {/* Kitchen Order Ticket (KOT) Modal & 80mm Thermal Print Engine */}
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

      {/* Day-End Z-Report Thermal Receipt Modal (Without GSTIN) */}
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

      {/* Thermal 80mm Receipt Modal & Print Engine (Without GSTIN) */}
      <ReceiptModal
        order={currentOrderForReceipt}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}
