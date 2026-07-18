/**
 * @file Footer.jsx
 * @description Footer component displayed at the bottom of the application.
 */

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Globe, Share2, Phone } from "lucide-react";
import api from "../services/api";

/**
 * Footer Component
 *
 * Provides links to various pages, social links, contact information,
 * and a newsletter subscription form.
 *
 * @returns {JSX.Element} The rendered Footer component.
 */
const Footer = () => {
  // State for the newsletter email input
  const [email, setEmail] = useState("");

  // State for the subscription process status and messages
  const [status, setStatus] = useState({
    loading: false,
    success: false,
    message: "",
  });

  /**
   * Handle the newsletter subscription submission.
   *
   * @param {React.FormEvent} e - The form submission event.
   */
  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    // Set loading state before making the request
    setStatus({ loading: true, success: false, message: "" });

    try {
      const response = await api.post("/newsletter/subscribe", { email });
      if (response.data.success) {
        // Handle successful subscription
        setStatus({
          loading: false,
          success: true,
          message: response.data.message,
        });
        setEmail("");
      }
    } catch (err) {
      // Handle subscription error
      setStatus({
        loading: false,
        success: false,
        message: err.response?.data?.message || "Subscription failed.",
      });
    }
  };

  return (
    <footer className="bg-background border-t border-surface border-opacity-50 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Main Footer Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Column 1: Brand Info and Social Links */}
          <div className="space-y-4">
            <h3 className="text-2xl font-serif font-bold text-text">
              CraftSphere
            </h3>
            <p className="text-secondary text-sm leading-relaxed">
              Empowering Sri Lankan artisans and bringing authentic traditional
              handcrafts to the world.
            </p>
            <div className="flex space-x-4 pt-2">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-secondary hover:text-primary hover:bg-opacity-80 transition"
              >
                <Globe size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-secondary hover:text-primary hover:bg-opacity-80 transition"
              >
                <Share2 size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-secondary hover:text-primary hover:bg-opacity-80 transition"
              >
                <Phone size={18} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-bold text-text mb-6">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/products"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Shop Catalog
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer Service Links */}
          <div>
            <h4 className="font-bold text-text mb-6">Customer Service</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/faq"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-secondary hover:text-primary transition text-sm"
                >
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Newsletter Subscription Form */}
          <div>
            <h4 className="font-bold text-text mb-6">Newsletter</h4>
            <p className="text-secondary text-sm mb-4">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>

            {status.success ? (
              // Success message after subscribing
              <div className="bg-primary bg-opacity-10 text-primary px-4 py-3 rounded-xl flex items-center space-x-2 text-sm border border-primary border-opacity-20">
                <CheckCircle size={16} />
                <span>{status.message}</span>
              </div>
            ) : (
              // Subscription input and button
              <form className="flex" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full bg-surface border-none rounded-l-xl px-4 py-3 text-sm text-text focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={status.loading}
                  className="bg-primary hover:bg-opacity-95 text-background px-4 py-3 rounded-r-xl transition font-bold text-sm disabled:opacity-50"
                >
                  {status.loading ? "..." : "Subscribe"}
                </button>
              </form>
            )}

            {/* Error message for subscription failures */}
            {status.message && !status.success && (
              <p className="text-error text-xs mt-2">{status.message}</p>
            )}
          </div>
        </div>

        {/* Footer Bottom Strip */}
        <div className="border-t border-surface pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p className="text-secondary text-sm">
            &copy; {new Date().getFullYear()} CraftSphere. All rights reserved.
          </p>
          <div className="flex items-center space-x-2 text-secondary text-sm">
            <span>Made with</span>
            <span className="text-error">&hearts;</span>
            <span>in Sri Lanka</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
