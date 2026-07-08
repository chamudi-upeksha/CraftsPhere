import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingCart, Plus } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';

const ComparePage = () => {
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart } = useCart();

  const fetchComparisons = async () => {
    setLoading(true);
    try {
      const res = await api.get('/comparisons');
      if (res.data.success) {
        setComparisons(res.data.data?.items || []);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load comparison list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparisons();
  }, []);

  const handleRemove = async (itemId) => {
    try {
      const res = await api.delete(`/comparisons/items/${itemId}`);
      if (res.data.success) {
        setComparisons(prev => prev.filter(item => item.id !== itemId));
      }
    } catch (err) {
      alert('Failed to remove item from comparison.');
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
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Compare Products</h1>
      
      {error && <div className="bg-error/10 text-error p-4 rounded-md mb-6">{error}</div>}

      {comparisons.length === 0 && !error ? (
        <div className="text-center py-16 bg-white rounded-lg border border-surface shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center">
              <Plus size={32} className="text-secondary opacity-50" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">No items to compare</h2>
          <p className="text-text/70 mb-6">Add products to your comparison list to see them side-by-side.</p>
          <Link to="/products" className="bg-primary text-white px-6 py-2 rounded-md hover:bg-text transition-colors shadow-sm">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <table className="w-full min-w-[800px] border-collapse bg-white shadow-sm border border-surface">
            <thead>
              <tr className="bg-background">
                <th className="p-4 border border-surface text-left w-48 font-serif text-lg">Features</th>
                {comparisons.map((item) => (
                  <th key={item.id} className="p-4 border border-surface text-center align-top w-64 relative">
                    <button 
                      onClick={() => handleRemove(item.id)}
                      className="absolute top-2 right-2 text-text/50 hover:text-error transition-colors p-1"
                      title="Remove from comparison"
                    >
                      <Trash2 size={18} />
                    </button>
                    <img 
                      src={item.product?.image_url || '/placeholder.jpg'} 
                      alt={item.product?.name} 
                      className="w-32 h-32 object-cover mx-auto mb-3 rounded shadow-sm border border-surface"
                    />
                    <Link to={`/products/${item.product?.id}`} className="block font-semibold text-text hover:text-primary transition-colors text-lg mb-1">
                      {item.product?.name}
                    </Link>
                    <div className="text-primary font-bold">LKR {parseFloat(item.product?.price).toLocaleString()}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">Category</td>
                {comparisons.map(item => (
                  <td key={item.id} className="p-4 border border-surface text-center text-text/80">
                    {item.product?.category?.name || 'N/A'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">Artisan / Seller</td>
                {comparisons.map(item => (
                  <td key={item.id} className="p-4 border border-surface text-center text-text/80">
                    {item.product?.seller?.business_name || 'N/A'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">Stock Status</td>
                {comparisons.map(item => (
                  <td key={item.id} className="p-4 border border-surface text-center">
                    {item.product?.stock_quantity > 0 ? (
                      <span className="text-success font-medium">In Stock ({item.product.stock_quantity})</span>
                    ) : (
                      <span className="text-error font-medium">Out of Stock</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">Action</td>
                {comparisons.map(item => (
                  <td key={item.id} className="p-4 border border-surface text-center">
                    <button
                      onClick={() => addToCart(item.product_id, 1)}
                      disabled={item.product?.stock_quantity <= 0}
                      className="bg-primary text-white px-4 py-2 rounded flex items-center justify-center gap-2 mx-auto hover:bg-text transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">Description</td>
                {comparisons.map(item => (
                  <td key={item.id} className="p-4 border border-surface text-sm text-text/70 align-top">
                    {item.product?.description}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ComparePage;
