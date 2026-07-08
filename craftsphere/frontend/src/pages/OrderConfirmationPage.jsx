import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, ShoppingBag } from 'lucide-react';
import api from '../services/api';

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch order details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-serif text-error mb-4">Order Not Found</h2>
        <Link to="/" className="text-primary hover:underline">Return to Home</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
      <CheckCircle size={64} className="text-success mx-auto mb-6" />
      <h1 className="text-4xl font-serif text-text mb-4">Thank You for Your Order!</h1>
      <p className="text-text/80 text-lg mb-8">
        Your order #{order.id} has been placed successfully and is currently being processed. 
        You will receive an update once it is shipped.
      </p>
      
      <div className="bg-background rounded-lg p-6 border border-surface text-left mb-8 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b border-surface pb-2">Order Details</h2>
        <p className="mb-2"><span className="font-medium">Order Status:</span> <span className="capitalize">{order.status}</span></p>
        <p className="mb-2"><span className="font-medium">Total Amount:</span> LKR {parseFloat(order.total_amount).toLocaleString()}</p>
        <p className="mb-2"><span className="font-medium">Shipping Address:</span> {order.shipping_address}</p>
      </div>
      
      <div className="flex gap-4 justify-center">
        <Link 
          to="/products"
          className="bg-primary text-white px-6 py-3 rounded-md hover:bg-text transition-colors shadow-md flex items-center gap-2"
        >
          <ShoppingBag size={18} /> Continue Shopping
        </Link>
        <Link 
          to="/order-history"
          className="bg-surface text-text px-6 py-3 rounded-md hover:bg-secondary/20 transition-colors border border-secondary/30"
        >
          View My Orders
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
