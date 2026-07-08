import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Package } from 'lucide-react';

const SellerOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/seller/orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/seller/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div></div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Customer Orders</h1>
      
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background border-b border-surface">
              <tr>
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Products</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {orders.length === 0 ? (
                <tr><td colSpan="7" className="p-8 text-center text-text/60">No orders received yet.</td></tr>
              ) : (
                orders.map(order => (
                  <tr key={order.id} className="hover:bg-background/30 transition-colors">
                    <td className="p-4 font-medium">#{order.id}</td>
                    <td className="p-4 text-sm">{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="p-4">{order.user?.name || 'Guest'}</td>
                    <td className="p-4">
                      <div className="text-sm">
                        {order.items?.map(i => (
                          <div key={i.id}>{i.quantity}x {i.product?.name}</div>
                        ))}
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-primary">LKR {parseFloat(order.total_amount).toLocaleString()}</td>
                    <td className="p-4 capitalize">
                      <span className={`px-2 py-1 text-xs rounded-full ${order.status === 'pending' ? 'bg-secondary/20 text-text' : order.status === 'processing' ? 'bg-primary/20 text-primary' : order.status === 'shipped' ? 'bg-accent/20 text-accent' : 'bg-success/20 text-success'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className="p-1 text-sm border border-surface rounded focus:outline-none focus:border-primary"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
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

export default SellerOrdersPage;
