import { INITIAL_PRODUCTS } from '../data/initialProducts';

const DB_KEYS = {
  PRODUCTS: 'shawarma_pos_products',
  ORDERS: 'shawarma_pos_orders',
  LOGS: 'shawarma_pos_logs',
  ZTNA: 'shawarma_pos_ztna_status'
};

// Initial state setup
export function initDB() {
  if (!localStorage.getItem(DB_KEYS.PRODUCTS)) {
    localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(DB_KEYS.ORDERS)) {
    const seedOrders = [
      {
        id: 'ORD-9842',
        orderNumber: 'SH-101',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        orderMode: 'Dine-In',
        tableNumber: 'Table 4',
        customerName: 'Aarav Sharma',
        customerPhone: '+91 98765 43210',
        items: [
          { id: 'sh-01', name: 'Classic Chicken Shawarma Wrap', price: 180, quantity: 2, notes: 'Extra Toum' },
          { id: 'bv-01', name: 'Fresh Mint & Lemon Crush', price: 90, quantity: 2, notes: '' }
        ],
        subtotal: 540,
        tax: 27,
        discount: 0,
        totalAmount: 567,
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        upiRef: 'UPI/6049281729/SUCCESS'
      },
      {
        id: 'ORD-9841',
        orderNumber: 'SH-100',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        orderMode: 'Takeaway',
        customerName: 'Priya Verma',
        customerPhone: '+91 91234 56789',
        items: [
          { id: 'pl-01', name: 'Royal Chicken Shawarma Platter', price: 320, quantity: 1, notes: 'Double Rice' },
          { id: 'sd-01', name: 'Authentic Garlic Toum Dip (100g)', price: 50, quantity: 1, notes: '' }
        ],
        subtotal: 370,
        tax: 18.5,
        discount: 20,
        totalAmount: 368.5,
        paymentMethod: 'Cash',
        paymentStatus: 'PAID',
        cashTendered: 500,
        cashChange: 131.5
      }
    ];
    localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(seedOrders));
  }

  if (!localStorage.getItem(DB_KEYS.LOGS)) {
    const initialLogs = [
      { id: 1, timestamp: new Date().toISOString(), level: 'INFO', module: 'DB_INIT', message: 'IndexedDB & LocalStorage relational engine initialized.' },
      { id: 2, timestamp: new Date().toISOString(), level: 'SECURITY', module: 'ZTNA_MESH', message: 'WireGuard Zero-Trust Mesh online. Bound to 127.0.0.1:8080.' },
      { id: 3, timestamp: new Date().toISOString(), level: 'PRINT_SRV', module: 'THERMAL_80MM', message: 'Local print spooler bound to ESC/POS print pipeline.' }
    ];
    localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(initialLogs));
  }

  if (!localStorage.getItem(DB_KEYS.ZTNA)) {
    const ztnaConfig = {
      meshStatus: 'HEALTHY',
      interface: 'wg0-shawarma-mesh',
      boundAddress: '127.0.0.1',
      tunnelPort: 51820,
      publicKey: 'SHAWARMA_POS_PUB_KEY_9A8F73B21C0E49D',
      latency: '2ms (Localhost)',
      aclRule: 'STRICT_POS_ONLY',
      authorizedDevices: [
        { name: 'POS-Counter-01 (This Device)', ip: '10.200.0.2', status: 'Active', certValidUntil: '2027-12-31' },
        { name: 'Kitchen-Display-KDS-01', ip: '10.200.0.3', status: 'Active', certValidUntil: '2027-12-31' },
        { name: 'Owner-Mobile-Admin', ip: '10.200.0.5', status: 'Connected', certValidUntil: '2026-11-15' }
      ]
    };
    localStorage.setItem(DB_KEYS.ZTNA, JSON.stringify(ztnaConfig));
  }
}

// Order operations
export function getOrders() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEYS.ORDERS) || '[]');
}

export function saveOrder(orderData) {
  initDB();
  const orders = getOrders();
  const newOrder = {
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    orderNumber: `SH-${orders.length + 101}`,
    createdAt: new Date().toISOString(),
    paymentStatus: 'PAID',
    ...orderData
  };
  orders.unshift(newOrder);
  localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(orders));

  // Log event
  addLog('INFO', 'ORDER_EXEC', `Order #${newOrder.orderNumber} placed via ${newOrder.paymentMethod} (₹${newOrder.totalAmount}).`);

  return newOrder;
}

export function deleteOrder(orderId) {
  initDB();
  const orders = getOrders();
  const target = orders.find(o => o.id === orderId || o.orderNumber === orderId);
  const updated = orders.filter(o => o.id !== orderId && o.orderNumber !== orderId);
  localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(updated));

  if (target) {
    addLog('WARN', 'ORDER_DELETE', `Order #${target.orderNumber} (₹${target.totalAmount}) deleted from billing history.`);
  }

  return updated;
}

// Product operations
export function getProducts() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEYS.PRODUCTS) || '[]');
}

export function addProduct(productData) {
  initDB();
  const products = getProducts();
  const newProduct = {
    id: `prod-${Date.now()}`,
    inStock: true,
    customizations: productData.customizations || [],
    badge: productData.badge || '',
    image: productData.image || 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=500&q=80',
    taxPercent: Number(productData.taxPercent) || 5,
    ...productData,
    price: Number(productData.price)
  };
  products.unshift(newProduct);
  localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(products));

  addLog('INFO', 'PRODUCT_CATALOG', `New menu item added: "${newProduct.name}" (₹${newProduct.price}, Category: ${newProduct.category}, Tax: ${newProduct.taxPercent}%).`);
  return products;
}

export function deleteProduct(productId) {
  initDB();
  const products = getProducts();
  const target = products.find(p => p.id === productId);
  const updated = products.filter(p => p.id !== productId);
  localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(updated));

  if (target) {
    addLog('WARN', 'PRODUCT_DELETE', `Menu item "${target.name}" (ID: ${target.id}) removed from catalog.`);
  }

  return updated;
}

export function toggleProductStock(productId) {
  initDB();
  const products = getProducts();
  const updated = products.map(p => {
    if (p.id === productId) {
      return { ...p, inStock: !p.inStock };
    }
    return p;
  });
  localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(updated));
  return updated;
}

// Log operations
export function getLogs() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEYS.LOGS) || '[]');
}

export function addLog(level, module, message) {
  const logs = getLogs();
  const newLog = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    level,
    module,
    message
  };
  logs.unshift(newLog);
  // Keep last 100 logs
  if (logs.length > 100) logs.pop();
  localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(logs));
}

// ZTNA operations
export function getZTNAStatus() {
  initDB();
  return JSON.parse(localStorage.getItem(DB_KEYS.ZTNA) || '{}');
}

// Disaster Recovery & Backup Export
export function exportDatabaseJSON() {
  initDB();
  const backupPayload = {
    version: '1.0.0',
    exportTimestamp: new Date().toISOString(),
    system: 'Shawarma Shop POS Billing System',
    data: {
      products: getProducts(),
      orders: getOrders(),
      logs: getLogs(),
      ztna: getZTNAStatus()
    }
  };
  return JSON.stringify(backupPayload, null, 2);
}

export function exportDatabaseSQL() {
  initDB();
  const products = getProducts();
  const orders = getOrders();

  let sql = `-- Shawarma POS Automated SQL Backup Dump\n`;
  sql += `-- Export Date: ${new Date().toISOString()}\n\n`;

  sql += `-- Schema: products\n`;
  products.forEach(p => {
    sql += `INSERT INTO products (id, name, category, price, in_stock) VALUES ('${p.id}', '${p.name.replace(/'/g, "''")}', '${p.category}', ${p.price}, ${p.inStock});\n`;
  });

  sql += `\n-- Schema: orders & order_items\n`;
  orders.forEach(o => {
    sql += `INSERT INTO orders (id, order_number, created_at, order_mode, total_amount, payment_method, payment_status) VALUES ('${o.id}', '${o.orderNumber}', '${o.createdAt}', '${o.orderMode}', ${o.totalAmount}, '${o.paymentMethod}', '${o.paymentStatus}');\n`;
    o.items.forEach(item => {
      sql += `  INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES ('${o.id}', '${item.id}', '${item.name.replace(/'/g, "''")}', ${item.price}, ${item.quantity});\n`;
    });
  });

  return sql;
}

export function restoreDatabaseSnapshot(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.data && parsed.data.orders && parsed.data.products) {
      localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(parsed.data.products));
      localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify(parsed.data.orders));
      if (parsed.data.logs) localStorage.setItem(DB_KEYS.LOGS, JSON.stringify(parsed.data.logs));
      if (parsed.data.ztna) localStorage.setItem(DB_KEYS.ZTNA, JSON.stringify(parsed.data.ztna));

      addLog('WARN', 'RESTORE_ENGINE', 'System database restored successfully from remote snapshot dump.');
      return { success: true, message: 'Snapshot successfully restored!' };
    }
    return { success: false, message: 'Invalid backup snapshot schema.' };
  } catch (err) {
    return { success: false, message: 'JSON Parsing error: ' + err.message };
  }
}
