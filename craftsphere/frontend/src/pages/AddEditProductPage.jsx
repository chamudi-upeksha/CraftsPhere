import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { Save, ArrowLeft } from 'lucide-react';

const AddEditProductPage = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    image_url: ''
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch categories', err);
      }
    };
    
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!isEditing) return;
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data.success) {
          const p = res.data.data;
          setFormData({
            name: p.name,
            description: p.description,
            price: p.price,
            stock_quantity: p.stock_quantity,
            category_id: p.category_id,
            image_url: p.image_url || ''
          });
        }
      } catch (err) {
        setError('Failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProduct();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    
    try {
      let res;
      if (isEditing) {
        res = await api.put(`/seller/products/${id}`, formData);
      } else {
        res = await api.post('/seller/products', formData);
      }
      
      if (res.data.success) {
        navigate('/seller/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <button 
        onClick={() => navigate('/seller/dashboard')}
        className="flex items-center gap-2 text-text/70 hover:text-primary transition-colors mb-6"
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>
      
      <div className="bg-white rounded-lg shadow-sm border border-surface p-6 md:p-8">
        <h1 className="text-2xl font-serif text-text mb-6 pb-4 border-b border-surface">
          {isEditing ? 'Edit Product' : 'Add New Product'}
        </h1>
        
        {error && <div className="bg-error/10 text-error p-4 rounded-md mb-6">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Product Name *</label>
            <input 
              type="text" 
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
              placeholder="e.g., Handwoven Dumbara Mat"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text mb-1">Description *</label>
            <textarea 
              name="description"
              required
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
              placeholder="Describe the materials, origin, and craftsmanship..."
            ></textarea>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Price (LKR) *</label>
              <input 
                type="number" 
                name="price"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="0.00"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text mb-1">Stock Quantity *</label>
              <input 
                type="number" 
                name="stock_quantity"
                required
                min="0"
                value={formData.stock_quantity}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="0"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Category *</label>
              <select 
                name="category_id"
                required
                value={formData.category_id}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary bg-white"
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text mb-1">Image URL</label>
              <input 
                type="url" 
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="https://example.com/image.jpg"
              />
            </div>
          </div>
          
          {formData.image_url && (
            <div className="mt-2">
              <p className="text-sm text-text/70 mb-2">Image Preview:</p>
              <img 
                src={formData.image_url} 
                alt="Preview" 
                className="w-32 h-32 object-cover rounded-md border border-surface"
                onError={(e) => { e.target.src = '/placeholder.jpg'; e.target.onerror = null; }}
              />
            </div>
          )}
          
          <div className="pt-4 border-t border-surface flex justify-end">
            <button 
              type="submit"
              disabled={saving}
              className="bg-primary text-white px-6 py-3 rounded-md font-medium hover:bg-text transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditProductPage;
