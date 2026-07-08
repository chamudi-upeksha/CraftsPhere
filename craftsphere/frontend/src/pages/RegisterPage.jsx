import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'buyer', // buyer or seller
    phone: '',
    address: '',
    shop_name: '',
    experience_years: '',
    description: '',
    location: ''
  });
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  // Update form values on user input.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit registration form to backend.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Common validations for required fields.
    if (!formData.full_name || !formData.email || !formData.password || !formData.role) {
      setError('Please fill in all required fields.');
      return;
    }

    // If user chooses seller, require shop name.
    if (formData.role === 'seller' && !formData.shop_name) {
      setError('Sellers must provide a Shop Name.');
      return;
    }

    // Build payload - only include seller fields if role is seller
    const payload = {
      full_name: formData.full_name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      phone: formData.phone || undefined,
      address: formData.address || undefined
    };

    // Add seller-specific fields only for seller registration
    if (formData.role === 'seller') {
      payload.shop_name = formData.shop_name;
      payload.experience_years = formData.experience_years ? parseInt(formData.experience_years) : 0;
      payload.description = formData.description || undefined;
      payload.location = formData.location || undefined;
    }

    const res = await register(payload);
    if (res.success) {
      if (formData.role === 'seller') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen py-12 flex items-center justify-center px-4 bg-background">
      <div className="bg-background border border-surface border-opacity-70 rounded-2xl shadow-xl p-8 max-w-lg w-full transition hover:shadow-2xl">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="h-16 w-16 mx-auto rounded-full object-cover border border-accent border-opacity-40 mb-4" />
          <h2 className="font-serif font-bold text-3xl text-primary tracking-tight">Create Account</h2>
          <p className="text-xs text-secondary mt-1">Join the Sri Lankan Handcraft Marketplace</p>
        </div>

        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Full Name *</label>
              <input
                type="text"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Ex: Kusal Silva"
                className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="kusal@mail.com"
                className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Password *</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Select Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full bg-surface bg-opacity-35 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text font-medium"
              >
                <option value="buyer">Buyer (Shopping only)</option>
                <option value="seller">Seller (Artisan Creator)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Ex: +94771234567"
                className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Location / Province</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Ex: Galle, Southern Province"
                className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Home / Delivery Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
              placeholder="Your complete address..."
              className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
            />
          </div>

          {/* Seller form shows only when the selected role is seller. */}
          {formData.role === 'seller' && (
            <div className="pt-4 border-t border-surface border-opacity-65 space-y-4 animate-fade-in">
              <h3 className="font-serif font-bold text-lg text-primary">Artisan Shop Profile</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Artisan Shop Name *</label>
                  <input
                    type="text"
                    name="shop_name"
                    value={formData.shop_name}
                    onChange={handleChange}
                    placeholder="Ex: Ruhuna Woodcarvers"
                    className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Crafting Experience (Years)</label>
                  <input
                    type="number"
                    name="experience_years"
                    value={formData.experience_years}
                    onChange={handleChange}
                    placeholder="Ex: 5"
                    className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Shop Description & Craft Details</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe your craft methods, heritage, and items..."
                  className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-opacity-95 text-background py-3.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 transition duration-300"
          >
            {loading ? 'Registering Account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-xs text-secondary mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-bold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
