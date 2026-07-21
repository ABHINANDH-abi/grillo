import React, { useState, useEffect } from 'react';
import MenuGrid from './components/MenuGrid';
import AtomicCart from './components/AtomicCart';
import PaymentModal from './components/PaymentModal';
import ReceiptModal from './components/ReceiptModal';
import AddProductModal from './components/AddProductModal';
import OrderHistory from './components/OrderHistory';
import SalesReportTab from './components/SalesReportTab';
import AdminDebugPanel from './components/AdminDebugPanel';
import { getProducts, getOrders, saveOrder, addProduct, deleteProduct, deleteOrder, initDB } from './db/database';
import { Utensils, History, ShieldCheck, ShoppingCart, Flame, Plus, BarChart3 } from 'lucide-react';
import './index.css';
import './print.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' | 'history' | 'sales' | 'admin'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [orderMode, setOrderMode] = useState('Dine-In'); // 'Dine-In' | 'Takeaway' | 'Delivery'
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  // Modals state
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [checkoutTotals, setCheckoutTotals] = useState({ subtotal: 0, tax: 0, discount: 0, totalAmount: 0 });
  const [currentOrderForReceipt, setCurrentOrderForReceipt] = useState(null);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);

  useEffect(() => {
    initDB();
    setProducts(getProducts());
    setOrders(getOrders());
  }, []);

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
  };

  // Checkout Flow
  const handleOpenCheckout = (totals) => {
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

        {/* Status Indicators */}
        <div className="header-status-pills">
          <div className="status-indicator">
            <span className="dot-pulse" />
            <span>127.0.0.1 (ZTNA Mesh)</span>
          </div>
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
          />
        </div>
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

      {/* Payment Processing Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        totals={checkoutTotals}
        onPaymentComplete={handlePaymentComplete}
      />

      {/* Thermal 80mm Receipt Modal & Print Engine */}
      <ReceiptModal
        order={currentOrderForReceipt}
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
    </div>
  );
}
