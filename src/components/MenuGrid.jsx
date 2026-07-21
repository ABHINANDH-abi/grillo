import React, { useState } from 'react';
import { CATEGORIES } from '../data/initialProducts';
import { Search, Plus, Utensils, UtensilsCrossed, Disc, Flame, Coffee, CheckCircle2, Trash2 } from 'lucide-react';

export default function MenuGrid({ products, onAddToCart, onOpenAddProduct, onDeleteProduct }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = products.filter(product => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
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
            placeholder="Search Shawarma wraps, platters, dips, cold drinks..."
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

      {/* Product Cards Grid */}
      <div className="products-grid">
        {filteredProducts.map(product => (
          <div
            key={product.id}
            className={`product-card ${!product.inStock ? 'out-of-stock' : ''}`}
            onClick={() => product.inStock && onAddToCart(product)}
          >
            <div className="product-img-wrapper">
              <img src={product.image} alt={product.name} className="product-img" />
              {product.badge && <span className="product-badge">{product.badge}</span>}
              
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
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    background: 'rgba(239, 68, 68, 0.85)',
                    backdropFilter: 'blur(4px)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '50%',
                    width: '30px',
                    height: '30px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div className="product-content">
              <div>
                <h3 className="product-title">{product.name}</h3>
                <p className="product-desc">{product.description}</p>
              </div>

              <div className="product-footer">
                <span className="product-price">₹{product.price}</span>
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
          </div>
        ))}
      </div>
    </div>
  );
}
