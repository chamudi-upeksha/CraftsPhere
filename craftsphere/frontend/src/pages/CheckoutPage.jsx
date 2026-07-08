import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CheckCircle } from 'lucide-react';
import api from '../services/api';

const CheckoutPage = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shippingAddress, setShippingAddress] = useState('');

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/orders', {
        shipping_address: shippingAddress,
        total_amount: cartTotal + 500,
        items: cartItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.product.price
        }))
      });
      
      if (res.data.success) {
        clearCart();
        navigate(`/order-confirmation/${res.data.data.id}`);
      }
    } catch (err) {
      setError('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-serif text-text mb-8">Checkout</h1>
      
      {error && <div className="bg-error/10 text-error p-4 rounded-md mb-6">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4">Shipping Information</h2>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text/80 mb-1">Full Shipping Address</label>
              <textarea 
                required
                rows="4"
                className="w-full p-2 border border-surface rounded-md focus:outline-none focus:border-primary"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="123 Artisan Street, Colombo 03, Sri Lanka"
              ></textarea>
            </div>
            
            <h2 className="text-xl font-semibold mb-4 mt-8">Payment Method</h2>
            <div className="p-4 border border-surface rounded-md bg-background">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="payment" defaultChecked className="text-primary" />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-success text-white py-3 rounded-md font-medium hover:bg-success/90 transition-colors shadow-md disabled:opacity-70"
            >
              {loading ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>
        
        <div className="bg-background p-6 rounded-lg border border-secondary/20">
          <h2 className="text-xl font-serif text-text mb-4 border-b border-surface pb-2">Order Summary</h2>
          <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2">
            {cartItems.map(item => (
              <div key={item.id} className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="truncate max-w-[150px]">{item.product.name}</span>
                </div>
                <span>LKR {(parseFloat(item.product.price) * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-surface pt-4 space-y-2">
            <div className="flex justify-between text-text/80">
              <span>Subtotal</span>
              <span>LKR {cartTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-text/80">
              <span>Shipping</span>
              <span>LKR 500.00</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-text pt-2">
              <span>Total</span>
              <span className="text-primary">LKR {(cartTotal + 500).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
