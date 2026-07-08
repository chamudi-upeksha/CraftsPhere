import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ErrorMessage from '../components/ErrorMessage';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  // Handle login form submit.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Require both email and password.
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      // After login, read user role and send user to the right page.
      const user = JSON.parse(localStorage.getItem('craftsphere_user'));
      if (user.role === 'seller') {
        navigate('/seller/dashboard');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-background">
      <div className="bg-background border border-surface border-opacity-70 rounded-2xl shadow-xl p-8 max-w-md w-full transition hover:shadow-2xl">
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Logo" className="h-16 w-16 mx-auto rounded-full object-cover border border-accent border-opacity-40 mb-4" />
          <h2 className="font-serif font-bold text-3xl text-primary tracking-tight">Welcome Back</h2>
          <p className="text-xs text-secondary mt-1">Discover & support Sri Lankan artisans</p>
        </div>

        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-opacity-95 text-background py-3.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 transition duration-300"
          >
            {loading ? 'Logging In...' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-xs text-secondary mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary font-bold hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
