/**
 * @file ContactUs.jsx
 * @description Component providing a contact form and information for users to get in touch.
 */

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle, AlertCircle } from "lucide-react";
import api from "../services/api";

/**
 * ContactUs Component
 *
 * Renders contact details (address, phone, email) and a form that allows users
 * to send messages to the backend API.
 *
 * @returns {JSX.Element} The rendered ContactUs component.
 */
const ContactUs = () => {
  // State holding form inputs
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    message: "",
  });

  // State holding submission status flags and error messages
  const [status, setStatus] = useState({
    loading: false,
    success: false,
    error: "",
  });

  /**
   * Handle changes to form fields.
   *
   * @param {React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>} e - The change event.
   */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /**
   * Handle the submission of the contact form.
   *
   * @param {React.FormEvent} e - The form submission event.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Reset status and start loading indicator
    setStatus({ loading: true, success: false, error: "" });

    try {
      // Post the form data to the contact API endpoint
      const response = await api.post("/contact", formData);

      if (response.data.success) {
        // Show success state and clear the form fields on successful submission
        setStatus({ loading: false, success: true, error: "" });
        setFormData({ first_name: "", last_name: "", email: "", message: "" });
      }
    } catch (err) {
      // Handle submission errors
      setStatus({
        loading: false,
        success: false,
        error:
          err.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    }
  };

  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Contact Information */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text mb-4">
                Get in Touch
              </h2>
              <p className="text-secondary text-sm sm:text-base leading-relaxed">
                Have questions about a product or want to inquire about bulk
                authentic Sri Lankan handcraft orders? Our team is here to help
                you.
              </p>
            </div>

            <div className="space-y-6">
              {/* Address Details */}
              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Visit Us</h4>
                  <p className="text-secondary text-sm mt-1">
                    123 Artisan Valley, Colombo 03, Sri Lanka
                  </p>
                </div>
              </div>

              {/* Phone Details */}
              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Call Us</h4>
                  <p className="text-secondary text-sm mt-1">+94 11 234 5678</p>
                  <p className="text-secondary text-sm">
                    Mon-Fri from 9am to 6pm
                  </p>
                </div>
              </div>

              {/* Email Details */}
              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Email Us</h4>
                  <p className="text-secondary text-sm mt-1">
                    hello@craftsphere.lk
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="bg-surface bg-opacity-50 p-8 rounded-3xl border border-surface shadow-sm">
            {status.success ? (
              // Success View: Rendered after a successful form submission
              <div className="flex flex-col items-center justify-center text-center h-full py-12 space-y-4 animate-fade-in">
                <CheckCircle size={48} className="text-primary" />
                <h3 className="text-2xl font-serif font-bold text-text">
                  Thank You!
                </h3>
                <p className="text-secondary text-sm">
                  Your message has been sent successfully. We will get back to
                  you shortly.
                </p>
                <button
                  onClick={() => setStatus({ ...status, success: false })}
                  className="mt-4 px-6 py-2 bg-surface text-text rounded-full text-sm font-bold hover:bg-opacity-80 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              // Form View: Rendered initially and after submission errors
              <form className="space-y-6" onSubmit={handleSubmit}>
                {/* Error message alert box */}
                {status.error && (
                  <div className="bg-error bg-opacity-10 text-error px-4 py-3 rounded-xl flex items-center space-x-2 text-sm">
                    <AlertCircle size={16} />
                    <span>{status.error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* First Name Input */}
                  <div>
                    <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                      className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition"
                      placeholder="Kamal"
                    />
                  </div>

                  {/* Last Name Input */}
                  <div>
                    <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                      className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition"
                      placeholder="Perera"
                    />
                  </div>
                </div>

                {/* Email Address Input */}
                <div>
                  <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition"
                    placeholder="kamal@example.com"
                  />
                </div>

                {/* Message Input */}
                <div>
                  <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows="4"
                    className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition resize-none"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button
                  disabled={status.loading}
                  className="w-full bg-primary hover:bg-opacity-95 text-background font-bold uppercase tracking-widest text-sm py-4 rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {status.loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;
