import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle, ShoppingBag } from "lucide-react";
import api from "../services/api";

/**
 * OrderConfirmationPage Component
 *
 * This page is displayed immediately after a user successfully completes a checkout,
 * or when they click to view the details of a specific past order.
 * It fetches the order details by ID from the URL and displays a success message
 * along with the basic order summary.
 *
 * @component
 * @returns {JSX.Element} The rendered OrderConfirmationPage component.
 */
const OrderConfirmationPage = () => {
  // Extract the order 'id' parameter from the URL route (e.g., /order-confirmation/12)
  const { id } = useParams();
  
  // State to hold the specific order details fetched from the API
  const [order, setOrder] = useState(null);
  
  // State to show a loading spinner while fetching the data
  const [loading, setLoading] = useState(true);

  /**
   * Effect hook to fetch the specific order details from the backend
   * when the component mounts or when the 'id' parameter changes.
   */
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        // GET request to retrieve a single order by its ID
        const res = await api.get(`/orders/${id}`);
        if (res.data.success) {
          // Store the retrieved order in state
          setOrder(res.data.data);
        }
      } catch (err) {
        // Log errors (e.g., if the order doesn't exist or belongs to someone else)
        console.error("Failed to fetch order details", err);
      } finally {
        // Always stop the loading spinner once the request is done
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  // Display a full-screen loading spinner while waiting for the API response
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If the API finished but no order was found (or access was denied), show an error state
  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-serif text-error mb-4">Order Not Found</h2>
        <Link to="/" className="text-primary hover:underline">
          Return to Home
        </Link>
      </div>
    );
  }

  // Render the success confirmation and order details
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
      {/* Success Icon */}
      <CheckCircle size={64} className="text-success mx-auto mb-6" />
      
      {/* Main Success Heading */}
      <h1 className="text-4xl font-serif text-text mb-4">
        Thank You for Your Order!
      </h1>
      
      {/* Informative Subtext */}
      <p className="text-text/80 text-lg mb-8">
        Your order #{order.id} has been placed successfully and is currently
        being processed. You will receive an update once it is shipped.
      </p>

      {/* Order Details Summary Box */}
      <div className="bg-background rounded-lg p-6 border border-surface text-left mb-8 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 border-b border-surface pb-2">
          Order Details
        </h2>
        
        {/* Dynamic Order Status (e.g., pending, processing, shipped) */}
        <p className="mb-2">
          <span className="font-medium">Order Status:</span>{" "}
          <span className="capitalize">{order.status}</span>
        </p>
        
        {/* Formatted Total Amount */}
        <p className="mb-2">
          <span className="font-medium">Total Amount:</span> LKR{" "}
          {parseFloat(order.total_amount).toLocaleString()}
        </p>
        
        {/* Delivery Address */}
        <p className="mb-2">
          <span className="font-medium">Shipping Address:</span>{" "}
          {order.delivery_address}
        </p>
      </div>

      {/* Navigation Action Buttons */}
      <div className="flex gap-4 justify-center">
        {/* Button to go back to the catalog */}
        <Link
          to="/products"
          className="bg-primary text-white px-6 py-3 rounded-md hover:bg-text transition-colors shadow-md flex items-center gap-2"
        >
          <ShoppingBag size={18} /> Continue Shopping
        </Link>
        
        {/* Button to view all past orders */}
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
