import React, { useState } from 'react';
import { CATEGORIES } from '../data/initialProducts';
import { Search, Plus, Utensils, UtensilsCrossed, Disc, Flame, Coffee, CheckCircle2, Trash2 } from 'lucide-react';

export default function MenuGrid({ products, onAddToCart, onOpenAddProduct, onDeleteProduct }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (iconName) => {
    switch (iconName) {
      case 'Wrap': return <UtensilsCrossed size={18} />;
      case 'Disc': return <Disc size={18} />;
      case 'FryingPan': return <Flame size={18} />;
      case 'Coffee': return <Coffee size={18} />;
      default: return <Utensils size={18} />;
    }
  };

  return (
    <div className="menu-section">
      {/* Search Input Bar & Add Product Button */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <div className="search-container" style={{ flex: 1 }}>
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search Kuboos roll, Rumali, Al Faham, Chicken Pollichath..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button
          className="btn-primary"
          onClick={onOpenAddProduct}
          style={{ whiteSpace: 'nowrap', padding: '12px 18px', height: '45px', fontSize: '0.9rem', cursor: 'pointer' }}
        >
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Category Tabs Bar */}
      <div className="category-bar">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
            type="button"
          >
            {getCategoryIcon(cat.icon)}
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Product Cards Grid - Clean Touch Cards (No Images) */}
      <div className="products-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))' }}>
        {filteredProducts.map(product => (
          <div
            key={product.id}
            className={`product-card ${!product.inStock ? 'out-of-stock' : ''}`}
            onClick={() => product.inStock && onAddToCart(product)}
            style={{ minHeight: '160px', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative' }}
          >
            {/* Header: Badge & Delete Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
              {product.badge ? (
                <span className="product-badge" style={{ position: 'static', background: 'rgba(99, 102, 241, 0.15)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                  {product.badge}
                </span>
              ) : (
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                  {product.category}
                </span>
              )}

              {/* Quick Delete Product Button */}
              {onDeleteProduct && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`Delete "${product.name}" from catalog?`)) {
                      onDeleteProduct(product.id);
                    }
                  }}
                  title="Delete Item"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: 'var(--accent-rose)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '8px',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>

            {/* Product Title & Description */}
            <div style={{ margin: '10px 0 14px 0' }}>
              <h3 className="product-title" style={{ fontSize: '1.05rem', fontWeight: 800, lineHeight: 1.3, color: 'var(--text-primary)' }}>
                {product.name}
              </h3>
              {product.description && (
                <p className="product-desc" style={{ marginTop: '4px', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {product.description}
                </p>
              )}
            </div>

            {/* Footer: Price & Add Button */}
            <div className="product-footer" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: 'auto' }}>
              <span className="product-price" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-indigo)', fontFamily: 'var(--font-mono)' }}>
                ₹{product.price}
              </span>
              <button
                className="add-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  if (product.inStock) onAddToCart(product);
                }}
              >
                <Plus size={16} />
                <span>ADD</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
