import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Package } from "lucide-react";

/**
 * SellerOrdersPage Component
 *
 * This page allows sellers to view and manage all orders placed for their products.
 * Sellers can see the customer details, products ordered, and update the order status
 * (e.g., pending -> processing -> shipped).
 *
 * @component
 * @returns {JSX.Element} The rendered SellerOrdersPage component.
 */
const SellerOrdersPage = () => {
  // State to hold the list of orders belonging to this seller
  const [orders, setOrders] = useState([]);
  
  // State to track if the initial data fetch is in progress
  const [loading, setLoading] = useState(true);

  /**
   * Effect hook to fetch the seller's specific orders when the component mounts.
   */
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // GET request to the seller-protected orders endpoint
        const res = await api.get("/seller/orders");
        if (res.data.success) {
          // Update the orders state with the fetched data
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load seller orders", err);
      } finally {
        // Stop the loading spinner
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  /**
   * Updates the delivery status of a specific order.
   * 
   * @async
   * @param {number} orderId - The ID of the order to update
   * @param {string} newStatus - The new status (e.g., 'shipped', 'delivered')
   */
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      // PATCH request to update only the status field
      const res = await api.patch(`/seller/orders/${orderId}/status`, {
        status: newStatus,
      });
      if (res.data.success) {
        // Optimistically update the UI to reflect the new status
        setOrders(
          orders.map((o) =>
            o.id === orderId ? { ...o, status: newStatus } : o,
          ),
        );
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // Render a loading spinner while fetching initial data
  if (loading)
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Customer Orders</h1>

      {/* Orders Table Container */}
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
              {/* Empty State: If no orders exist yet */}
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-text/60">
                    No orders received yet.
                  </td>
                </tr>
              ) : (
                /* Map over the orders array to render rows */
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-background/30 transition-colors"
                  >
                    <td className="p-4 font-medium">#{order.id}</td>
                    
                    {/* Format the date for readability */}
                    <td className="p-4 text-sm">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    
                    <td className="p-4">{order.buyer?.full_name || "Guest"}</td>
                    
                    {/* List out the individual items purchased in this order */}
                    <td className="p-4">
                      <div className="text-sm">
                        {order.items?.map((i) => (
                          <div key={i.id}>
                            {i.quantity}x {i.product?.product_name}
                          </div>
                        ))}
                      </div>
                    </td>
                    
                    {/* Format the currency */}
                    <td className="p-4 font-semibold text-primary">
                      LKR {parseFloat(order.total_amount).toLocaleString()}
                    </td>
                    
                    <td className="p-4 capitalize">
                      {/* Status badge with color coding */}
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          order.status === "pending" 
                            ? "bg-secondary/20 text-text" 
                            : order.status === "confirmed" 
                              ? "bg-primary/20 text-primary" 
                              : order.status === "delivered" 
                                ? "bg-success/20 text-success" 
                                : "bg-error/20 text-error"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    
                    {/* Dropdown to change the status of the order */}
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                        className="p-1 text-sm border border-surface rounded focus:outline-none focus:border-primary"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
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
