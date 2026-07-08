import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, TrendingUp, DollarSign, Plus, Edit, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const SellerDashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    activeProducts: 0
  });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, productsRes] = await Promise.all([
          api.get('/seller/stats'),
          api.get('/seller/products')
        ]);
        
        if (statsRes.data.success) {
          setStats(statsRes.data.data);
        }
        if (productsRes.data.success) {
          setProducts(productsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    
    if (user && user.role === 'seller') {
      fetchDashboardData();
    }
  }, [user]);

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const res = await api.delete(`/seller/products/${id}`);
        if (res.data.success) {
          setProducts(products.filter(p => p.id !== id));
        }
      } catch (err) {
        alert('Failed to delete product.');
      }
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
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-serif text-text">Seller Dashboard</h1>
          <p className="text-text/70 mt-1">Welcome back, {user?.name}</p>
        </div>
        <Link 
          to="/seller/products/new"
          className="bg-primary text-white px-4 py-2 rounded-md hover:bg-text transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus size={18} /> Add New Product
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-primary/10 text-primary rounded-full">
            <DollarSign size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Total Revenue</div>
            <div className="text-2xl font-bold text-text">LKR {parseFloat(stats.totalSales || 0).toLocaleString()}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-secondary/10 text-secondary rounded-full">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Total Orders</div>
            <div className="text-2xl font-bold text-text">{stats.totalOrders || 0}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-success/10 text-success rounded-full">
            <Package size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Active Products</div>
            <div className="text-2xl font-bold text-text">{stats.activeProducts || 0}</div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="p-4 border-b border-surface bg-background flex justify-between items-center">
          <h2 className="text-xl font-semibold text-text">My Products</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface/50 text-text/80 text-sm">
              <tr>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-text/60">
                    No products found. Start by adding a new product.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-background/50 transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <img 
                        src={product.image_url || '/placeholder.jpg'} 
                        alt={product.name} 
                        className="w-12 h-12 rounded object-cover border border-surface"
                      />
                      <span className="font-medium text-text">{product.name}</span>
                    </td>
                    <td className="p-4 text-text/80">{product.category?.name || 'Uncategorized'}</td>
                    <td className="p-4 text-text font-medium">LKR {parseFloat(product.price).toLocaleString()}</td>
                    <td className="p-4">
                      {product.stock_quantity > 0 ? (
                        <span className="bg-success/10 text-success px-2 py-1 rounded text-xs font-medium">
                          {product.stock_quantity} in stock
                        </span>
                      ) : (
                        <span className="bg-error/10 text-error px-2 py-1 rounded text-xs font-medium">
                          Out of stock
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          to={`/seller/products/edit/${product.id}`}
                          className="p-2 text-secondary hover:bg-secondary/10 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </Link>
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2 text-error hover:bg-error/10 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboardPage;
