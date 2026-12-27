import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronRight, Eye } from "lucide-react";
import api from "../services/api";
import OrderStatusBadge from "../components/OrderStatusBadge";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

/**
 * OrderHistoryPage Component
 *
 * This page allows buyers to view a complete history of the orders they have placed.
 * It fetches the user's past orders from the backend and displays them in a 
 * list format, including order date, total amount, status, and individual items.
 *
 * @component
 * @returns {JSX.Element} The rendered OrderHistoryPage component.
 */
const OrderHistoryPage = () => {
  // State to hold the array of order objects retrieved from the API
  const [orders, setOrders] = useState([]);
  
  // State to control the loading spinner visibility during initial data fetch
  const [loading, setLoading] = useState(true);
  
  // State to hold any error messages if the API request fails
  const [error, setError] = useState(null);

  /**
   * Effect hook to fetch the user's order history when the page loads.
   */
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        // Send a GET request to the authenticated /orders endpoint
        const res = await api.get("/orders");
        if (res.data.success) {
          // Update the orders state with the retrieved data
          setOrders(res.data.data);
        }
      } catch (err) {
        // Capture network or server errors to display a user-friendly message
        setError("Failed to load order history.");
        console.error(err);
      } finally {
        // Remove the loading spinner regardless of success or failure
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Display a full-screen loading spinner while waiting for the API response
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-serif text-text mb-8">My Orders</h1>

      {/* Render error banner if the API request failed */}
      {error && (
        <div className="bg-error/10 text-error p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      {/* Empty State: Prompt the user to shop if they have no order history */}
      {orders.length === 0 && !error ? (
        <div className="text-center py-16 bg-white rounded-lg border border-surface shadow-sm">
          <Package
            size={48}
            className="mx-auto text-secondary mb-4 opacity-50"
          />
          <h2 className="text-xl font-semibold mb-2">No Orders Yet</h2>
          <p className="text-text/70 mb-6">
            You haven't placed any orders. Start exploring our handcraft
            collection!
          </p>
          <Link
            to="/products"
            className="bg-primary text-white px-6 py-2 rounded-md hover:bg-text transition-colors shadow-sm"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        /* Order List: Render each order as a separate card */
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg border border-surface shadow-sm overflow-hidden"
            >
              {/* Order Header: Contains Date, Total Amount, Order ID, and Action Buttons */}
              <div className="bg-background/50 p-4 border-b border-surface flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <div className="text-sm text-text/70">Order Placed</div>
                  <div className="font-semibold text-text">
                    {/* Format the database timestamp into a readable locale date */}
                    {new Date(order.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-text/70">Total</div>
                  <div className="font-semibold text-primary">
                    LKR {parseFloat(order.total_amount).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-text/70">Order #</div>
                  <div className="font-semibold">{order.id}</div>
                </div>
                
                {/* Status Badge and Detailed View Link */}
                <div className="flex gap-4 items-center">
                  <OrderStatusBadge status={order.status} />
                  <Link
                    to={`/order-confirmation/${order.id}`}
                    className="flex items-center gap-1 text-sm text-secondary hover:text-primary transition-colors border border-secondary px-3 py-1 rounded hover:bg-secondary/10"
                  >
                    <Eye size={16} /> Details
                  </Link>
                </div>
              </div>

              {/* Order Items List: Displays the individual products purchased in this order */}
              <div className="p-4">
                <div className="space-y-4">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex gap-4 items-center">
                        <img
                          src={resolveImageUrl(item.product?.images?.[0]?.image_url)}
                          alt={item.product?.product_name}
                          onError={handleImageError}
                          className="w-16 h-16 object-cover rounded border border-surface"
                        />
                      <div className="flex-1">
                        <Link
                          to={`/products/${item.product?.id}`}
                          className="font-medium hover:text-primary transition-colors"
                        >
                            {item.product?.product_name || "Unknown Product"}
                        </Link>
                        <div className="text-sm text-text/70 mt-1">
                          Qty: {item.quantity} | LKR{" "}
                          {parseFloat(item.price).toLocaleString()} each
                        </div>
                      </div>
                      
                      {/* Review Prompt: Only allow reviewing if the product has been delivered */}
                      {order.status === "delivered" && (
                        <button className="text-sm text-primary hover:underline font-medium">
                          Write Review
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
