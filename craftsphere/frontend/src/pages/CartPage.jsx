import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';

const CartPage = () => {
  const { cartItems, loading, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[60vh]">
        <ShoppingBag size={64} className="text-secondary mb-4 opacity-50" />
        <h2 className="text-2xl font-serif text-text mb-4">Your cart is empty</h2>
        <p className="text-text/70 mb-8">Looks like you haven't added any handcrafted items yet.</p>
        <Link 
          to="/products" 
          className="bg-primary text-white px-8 py-3 rounded-md hover:bg-text transition-colors duration-300 shadow-md"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Shopping Cart</h1>
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-2/3">
          <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-surface bg-background/50 text-sm font-semibold text-text/80">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>
            
            <div className="divide-y divide-surface">
              {cartItems.map((item) => (
                <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 items-center">
                  <div className="col-span-1 md:col-span-6 flex gap-4">
                    <img 
                      src={item.product.image_url || '/placeholder.jpg'} 
                      alt={item.product.name} 
                      className="w-24 h-24 object-cover rounded-md border border-surface"
                    />
                    <div className="flex flex-col justify-center">
                      <Link to={`/products/${item.product.id}`} className="font-semibold text-text hover:text-primary transition-colors">
                        {item.product.name}
                      </Link>
                      <span className="text-sm text-text/70 mt-1">Seller: {item.product.seller?.business_name || 'Artisan'}</span>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="text-error text-sm flex items-center gap-1 mt-2 hover:underline w-fit"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                  
                  <div className="col-span-1 md:col-span-2 text-center text-text md:mt-0 mt-2">
                    LKR {parseFloat(item.product.price).toLocaleString()}
                  </div>
                  
                  <div className="col-span-1 md:col-span-2 flex justify-center items-center gap-2">
                    <button 
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className="p-1 rounded-md bg-surface text-text hover:bg-secondary/20 transition-colors"
                      disabled={item.quantity <= 1}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, Math.min(item.product.stock_quantity, item.quantity + 1))}
                      className="p-1 rounded-md bg-surface text-text hover:bg-secondary/20 transition-colors"
                      disabled={item.quantity >= item.product.stock_quantity}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  
                  <div className="col-span-1 md:col-span-2 text-right font-semibold text-primary">
                    LKR {(parseFloat(item.product.price) * item.quantity).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="lg:w-1/3">
          <div className="bg-background rounded-lg p-6 border border-secondary/20 sticky top-24">
            <h2 className="text-xl font-serif text-text mb-6 pb-4 border-b border-surface">Order Summary</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-text/80">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>LKR {cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-text/80">
                <span>Shipping Estimate</span>
                <span>LKR 500.00</span>
              </div>
              <div className="border-t border-surface pt-4 flex justify-between font-semibold text-lg text-text">
                <span>Total</span>
                <span className="text-primary">LKR {(cartTotal + 500).toLocaleString()}</span>
              </div>
            </div>
            
            <button 
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary text-white py-3 rounded-md font-medium hover:bg-text transition-colors shadow-md"
            >
              Proceed to Checkout
            </button>
            
            <div className="mt-4 text-center">
              <Link to="/products" className="text-secondary text-sm hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
