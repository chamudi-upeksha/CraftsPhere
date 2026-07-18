import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ErrorMessage from "../components/ErrorMessage";

/**
 * LoginPage Component
 *
 * This component handles user authentication. It collects the user's email
 * and password, submits them to the backend, and redirects the user
 * to the appropriate dashboard based on their role upon successful login.
 *
 * @component
 * @returns {JSX.Element} The rendered LoginPage component.
 */
const LoginPage = () => {
  // Local state for the email input
  const [email, setEmail] = useState("");
  
  // Local state for the password input
  const [password, setPassword] = useState("");
  
  // Local state for displaying validation or authentication errors
  const [error, setError] = useState("");
  
  // Access the login function and loading state from AuthContext
  const { login, loading } = useAuth();
  
  const navigate = useNavigate();

  /**
   * Handles the submission of the login form.
   * Prevents default form submission, validates input, and delegates
   * the actual authentication request to the AuthContext.
   *
   * @async
   * @param {React.FormEvent<HTMLFormElement>} e - The form submission event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    // Clear any previous error messages before attempting login
    setError("");

    // Client-side validation: Require both email and password.
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    const trimmedEmail = email.trim();

    // Call the login function from AuthContext
    const res = await login(trimmedEmail, password);
    
    // Check if the login request was successful
    if (res.success) {
      // After login, retrieve the newly set user object from localStorage
      // We parse it to check the user's role and route them accordingly
      const user = JSON.parse(localStorage.getItem("craftsphere_user"));
      
      // Role-based routing
      if (user.role === "seller") {
        navigate("/seller/dashboard"); // Sellers go to their management dashboard
      } else if (user.role === "admin") {
        navigate("/admin/dashboard"); // Admins go to the master control panel
      } else {
        navigate("/"); // Buyers are sent to the main storefront
      }
    } else {
      // If login failed (e.g., wrong password, user not found), display the error message
      setError(res.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 bg-background">
      <div className="bg-background border border-surface border-opacity-70 rounded-2xl shadow-xl p-8 max-w-md w-full transition hover:shadow-2xl">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="Logo"
            className="h-16 w-16 mx-auto rounded-full object-cover border border-accent border-opacity-40 mb-4"
          />
          <h2 className="font-serif font-bold text-3xl text-primary tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs text-secondary mt-1">
            Discover & support Sri Lankan artisans
          </p>
        </div>

        {/* Display Error Component if an error exists */}
        {error && <ErrorMessage message={error} />}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Input Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              required
            />
          </div>

          {/* Password Input Field */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
              required
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading} // Disable button while request is in flight to prevent double-clicks
            className="w-full bg-primary hover:bg-opacity-95 text-background py-3.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 transition duration-300"
          >
            {loading ? "Logging In..." : "Log In"}
          </button>
        </form>

        {/* Link to Registration Page */}
        <p className="text-center text-xs text-secondary mt-6">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-primary font-bold hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
