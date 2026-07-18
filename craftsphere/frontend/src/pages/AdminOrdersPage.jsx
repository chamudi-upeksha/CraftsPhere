/**
 * @fileoverview AdminOrdersPage component allows administrators to view all orders placed on the platform.
 */

import React, { useEffect, useState } from "react";
import api from "../services/api";

/**
 * AdminOrdersPage Component
 *
 * Retrieves and displays a list of all platform orders.
 * Shows details like Order ID, Date, Customer, Amount, and Status.
 *
 * @returns {JSX.Element} The rendered AdminOrdersPage component.
 */
const AdminOrdersPage = () => {
  // State to hold the list of all orders
  const [orders, setOrders] = useState([]);

  // State to track if data is currently being fetched
  const [loading, setLoading] = useState(true);

  /**
   * Fetches all orders on component mount.
   */
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/admin/orders");
        // If successful, update the orders state
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        // Mark loading as complete
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Show a loading spinner while fetching data
  if (loading)
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">
        All Platform Orders
      </h1>

      {/* Orders Table Container */}
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background border-b border-surface">
              <tr>
                <th className="p-4 font-medium">Order ID</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Amount</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Shipping Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {/* Render each order as a table row */}
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-background/30 transition-colors"
                >
                  <td className="p-4 font-medium">#{order.id}</td>
                  <td className="p-4 text-sm">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-text/80">
                    {order.buyer?.full_name || "Guest"}
                  </td>
                  <td className="p-4 font-medium text-primary">
                    LKR {parseFloat(order.total_amount).toLocaleString()}
                  </td>
                  <td className="p-4 capitalize">
                    {/* Status badge with color coding based on current status */}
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
                  <td
                    className="p-4 text-sm text-text/70 max-w-[200px] truncate"
                    title={order.delivery_address}
                  >
                    {order.delivery_address}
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

export default AdminOrdersPage;
