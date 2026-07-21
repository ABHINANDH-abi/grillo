import React, { useState } from 'react';
import { X, Plus, Image as ImageIcon, Tag, DollarSign, Percent, Flame } from 'lucide-react';
import { CATEGORIES } from '../data/initialProducts';

export default function AddProductModal({ isOpen, onClose, onAddProduct }) {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    name: '',
    category: 'wraps',
    price: '',
    taxPercent: '5',
    calories: '400 kcal',
    description: '',
    badge: 'New',
    image: '',
    customizationsInput: 'Extra Toum, Extra Spicy'
  });

  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please enter item name.');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setError('Please enter a valid price greater than 0.');
      return;
    }

    const customizations = formData.customizationsInput
      .split(',')
      .map(c => c.trim())
      .filter(Boolean);

    onAddProduct({
      name: formData.name.trim(),
      category: formData.category,
      price: Number(formData.price),
      taxPercent: Number(formData.taxPercent) || 5,
      calories: formData.calories.trim() || '400 kcal',
      description: formData.description.trim() || `${formData.name.trim()} prepared fresh to order.`,
      badge: formData.badge.trim(),
      image: formData.image.trim() || 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=500&q=80',
      customizations
    });

    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={20} className="text-amber-500" />
            <span>Add New Menu Product</span>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && (
            <div style={{ padding: '8px 12px', background: 'var(--status-danger-bg)', color: 'var(--status-danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          {/* Item Name */}
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Product / Item Name *
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Garlic Butter Chicken Roll"
              value={formData.name}
              onChange={handleChange}
              style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
              required
            />
          </div>

          {/* Category & Badge */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
              >
                {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Badge / Tag
              </label>
              <input
                type="text"
                name="badge"
                placeholder="e.g. Bestseller, New, Chef Special"
                value={formData.badge}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>
          </div>

          {/* Price, Tax Rate, Calories */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Price (₹) *
              </label>
              <input
                type="number"
                name="price"
                placeholder="190"
                value={formData.price}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--accent-gold)', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.95rem', outline: 'none' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                GST Tax Rate (%)
              </label>
              <input
                type="number"
                name="taxPercent"
                placeholder="5"
                value={formData.taxPercent}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.9rem', outline: 'none' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                Calories
              </label>
              <input
                type="text"
                name="calories"
                placeholder="450 kcal"
                value={formData.calories}
                onChange={handleChange}
                style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
              />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Image URL (Optional)
            </label>
            <input
              type="text"
              name="image"
              placeholder="https://images.unsplash.com/..."
              value={formData.image}
              onChange={handleChange}
              style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          {/* Customization Options */}
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Customization Presets (Comma separated)
            </label>
            <input
              type="text"
              name="customizationsInput"
              placeholder="Extra Toum, No Pickles, Extra Spicy"
              value={formData.customizationsInput}
              onChange={handleChange}
              style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
              Description
            </label>
            <textarea
              name="description"
              rows={2}
              placeholder="Fresh roasted chicken, garlic toum, and pickles wrapped in warm toasted pita..."
              value={formData.description}
              onChange={handleChange}
              style={{ width: '100%', padding: '10px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.85rem', outline: 'none' }}
            />
          </div>

          <button type="submit" className="checkout-btn" style={{ marginTop: '8px' }}>
            <Plus size={18} />
            <span>Save & Add Product to POS Menu</span>
          </button>
        </form>
      </div>
    </div>
  );
}
