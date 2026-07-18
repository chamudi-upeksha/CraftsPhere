import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { CheckCircle } from "lucide-react";
import api from "../services/api";

/**
 * CheckoutPage Component
 *
 * This page handles the final step of the purchasing process.
 * It displays an order summary, collects the user's shipping address,
 * and submits the order to the backend API.
 * 
 * Redirects empty carts back to the Cart Page.
 *
 * @component
 * @returns {JSX.Element|null} The rendered CheckoutPage component, or null if redirecting.
 */
const CheckoutPage = () => {
  // Access global cart state and methods
  const { cartItems, cartTotal, clearCart } = useCart();
  
  const navigate = useNavigate();
  
  // Local state for managing form submission status
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Local state for the shipping address input
  const [shippingAddress, setShippingAddress] = useState("");

  // Prevent users from accessing checkout with an empty cart
  if (cartItems.length === 0) {
    navigate("/cart");
    return null;
  }

  /**
   * Handles the final order placement.
   * Compiles the cart items and shipping details into an order payload.
   * 
   * @async
   * @param {React.FormEvent<HTMLFormElement>} e - Form submission event
   */
  const handleCheckout = async (e) => {
    e.preventDefault();
    
    // Set UI to loading state and clear any previous errors
    setLoading(true);
    setError(null);
    
    try {
      // POST request to create the order
      const res = await api.post("/orders", {
        delivery_address: shippingAddress,
        payment_method: "COD",
      });

      if (res.data.success) {
        // If successful, clear the global cart state
        clearCart();
        // Redirect to the order confirmation page using the new order ID
        navigate(`/order-confirmation/${res.data.data.id}`);
      }
    } catch (err) {
      // Handle network or validation errors
      setError(err.response?.data?.message || "Failed to place order. Please try again.");
    } finally {
      // Always stop the loading indicator
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-3xl font-serif text-text mb-8">Checkout</h1>

      {/* Display error message if the checkout fails */}
      {error && (
        <div className="bg-error/10 text-error p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Form Inputs */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Shipping Information</h2>
          <form onSubmit={handleCheckout} className="space-y-4">
            {/* Shipping Address Input */}
            <div>
              <label className="block text-sm font-medium text-text/80 mb-1">
                Full Shipping Address
              </label>
              <textarea
                required
                rows="4"
                className="w-full p-2 border border-surface rounded-md focus:outline-none focus:border-primary"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="123 Artisan Street, Colombo 03, Sri Lanka"
              ></textarea>
            </div>

            {/* Payment Method Selection (Currently hardcoded to COD) */}
            <h2 className="text-xl font-semibold mb-4 mt-8">Payment Method</h2>
            <div className="p-4 border border-surface rounded-md bg-background">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  defaultChecked
                  className="text-primary"
                />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-success text-white py-3 rounded-md font-medium hover:bg-success/90 transition-colors shadow-md disabled:opacity-70"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </form>
        </div>

        {/* Right Column: Order Summary */}
        <div className="bg-background p-6 rounded-lg border border-secondary/20">
          <h2 className="text-xl font-serif text-text mb-4 border-b border-surface pb-2">
            Order Summary
          </h2>
          
          {/* Scrollable list of items being purchased */}
          <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-center text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{item.quantity}x</span>
                  <span className="truncate max-w-[150px]">
                    {item.product.product_name}
                  </span>
                </div>
                {/* Calculate line item total */}
                <span>
                  LKR{" "}
                  {(
                    parseFloat(item.product.price) * item.quantity
                  ).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing Breakdown */}
          <div className="border-t border-surface pt-4 space-y-2">
            <div className="flex justify-between text-text/80">
              <span>Subtotal</span>
              <span>LKR {cartTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-text/80">
              <span>Shipping</span>
              <span>LKR 500.00</span>
            </div>
            
            {/* Final Total */}
            <div className="flex justify-between font-bold text-lg text-text pt-2">
              <span>Total</span>
              <span className="text-primary">
                {/* Hardcoded 500 LKR shipping added to subtotal */}
                LKR {(cartTotal + 500).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
