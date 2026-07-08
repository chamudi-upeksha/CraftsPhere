import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Trash2, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/admin/products');
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const deleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product? This will remove it from the platform entirely.')) {
      try {
        const res = await api.delete(`/admin/products/${productId}`);
        if (res.data.success) {
          setProducts(products.filter(p => p.id !== productId));
        }
      } catch (err) {
        alert('Failed to delete product');
      }
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Manage Products</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background border-b border-surface">
              <tr>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Seller</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-background/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <img 
                      src={product.image_url || '/placeholder.jpg'} 
                      alt={product.name} 
                      className="w-12 h-12 rounded object-cover border border-surface"
                    />
                    <div>
                      <div className="font-medium text-text">{product.name}</div>
                      <div className="text-xs text-text/50">ID: {product.id} | Stock: {product.stock_quantity}</div>
                    </div>
                  </td>
                  <td className="p-4 text-text/80">{product.seller?.business_name || product.seller?.name || 'Unknown'}</td>
                  <td className="p-4 text-text/80">{product.category?.name || 'N/A'}</td>
                  <td className="p-4 font-medium text-primary">LKR {parseFloat(product.price).toLocaleString()}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link 
                        to={`/products/${product.id}`}
                        className="p-1.5 text-secondary hover:bg-secondary/10 rounded transition-colors"
                        title="View Product"
                        target="_blank"
                      >
                        <LinkIcon size={16} />
                      </Link>
                      <button 
                        onClick={() => deleteProduct(product.id)}
                        className="p-1.5 text-error hover:bg-error/10 rounded transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProductsPage;
