import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

const ContactUs = () => {
  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', message: '' });
  const [status, setStatus] = useState({ loading: false, success: false, error: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, success: false, error: '' });
    
    try {
      const response = await api.post('/contact', formData);
      if (response.data.success) {
        setStatus({ loading: false, success: true, error: '' });
        setFormData({ first_name: '', last_name: '', email: '', message: '' });
      }
    } catch (err) {
      setStatus({ 
        loading: false, 
        success: false, 
        error: err.response?.data?.message || 'Something went wrong. Please try again.' 
      });
    }
  };
  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text mb-4">Get in Touch</h2>
              <p className="text-secondary text-sm sm:text-base leading-relaxed">
                Have questions about a product or want to inquire about bulk authentic Sri Lankan handcraft orders? Our team is here to help you.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Visit Us</h4>
                  <p className="text-secondary text-sm mt-1">123 Artisan Valley, Colombo 03, Sri Lanka</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Call Us</h4>
                  <p className="text-secondary text-sm mt-1">+94 11 234 5678</p>
                  <p className="text-secondary text-sm">Mon-Fri from 9am to 6pm</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="bg-surface p-3 rounded-xl text-primary">
                  <Mail size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-text">Email Us</h4>
                  <p className="text-secondary text-sm mt-1">hello@craftsphere.lk</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-surface bg-opacity-50 p-8 rounded-3xl border border-surface shadow-sm">
            {status.success ? (
              <div className="flex flex-col items-center justify-center text-center h-full py-12 space-y-4 animate-fade-in">
                <CheckCircle size={48} className="text-primary" />
                <h3 className="text-2xl font-serif font-bold text-text">Thank You!</h3>
                <p className="text-secondary text-sm">Your message has been sent successfully. We will get back to you shortly.</p>
                <button 
                  onClick={() => setStatus({ ...status, success: false })}
                  className="mt-4 px-6 py-2 bg-surface text-text rounded-full text-sm font-bold hover:bg-opacity-80 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form className="space-y-6" onSubmit={handleSubmit}>
                {status.error && (
                  <div className="bg-error bg-opacity-10 text-error px-4 py-3 rounded-xl flex items-center space-x-2 text-sm">
                    <AlertCircle size={16} />
                    <span>{status.error}</span>
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">First Name</label>
                    <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} required className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition" placeholder="Kamal" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">Last Name</label>
                    <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} required className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition" placeholder="Perera" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition" placeholder="kamal@example.com" />
                </div>

                <div>
                  <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">Message</label>
                  <textarea name="message" value={formData.message} onChange={handleChange} required rows="4" className="w-full bg-background border border-surface rounded-xl px-4 py-3 text-text focus:outline-none focus:border-primary transition resize-none" placeholder="How can we help you?"></textarea>
                </div>

                <button 
                  disabled={status.loading}
                  className="w-full bg-primary hover:bg-opacity-95 text-background font-bold uppercase tracking-widest text-sm py-4 rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {status.loading ? 'Sending...' : 'Send Message'}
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
