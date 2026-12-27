import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { resolveImageUrl } from "../utils/imageUrl";
import {
  ShoppingBag,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

/**
 * Navbar Component
 *
 * Provides the main navigation header for the application.
 * It conditionally renders navigation links based on the user's authentication
 * status and their role (e.g., guest, buyer, seller, admin).
 * It also handles a responsive mobile menu and a user profile dropdown.
 *
 * @component
 * @returns {JSX.Element} The rendered Navbar component.
 */
const Navbar = () => {
  // Destructure context state and functions for authentication and cart
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  // Hook for programmatic navigation
  const navigate = useNavigate();

  // Local state to manage the visibility of the mobile menu
  const [isOpen, setIsOpen] = useState(false);

  // Local state to manage the visibility of the desktop profile dropdown
  const [profileDropdown, setProfileDropdown] = useState(false);

  /**
   * Handles user logout process.
   * Calls the logout method from AuthContext, then redirects to the login page.
   *
   * @async
   * @function handleLogout
   * @returns {Promise<void>}
   */
  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  /**
   * Generates navigation links based on the current user's role.
   * Renders different links for guests, buyers, sellers, and admins.
   *
   * @function navLinks
   * @returns {JSX.Element} A fragment containing the appropriate navigation links.
   */
  const navLinks = () => {
    // Render links for unauthenticated guest users
    if (!user) {
      return (
        <>
          <a
            href="/#top"
            className="text-text hover:text-primary transition font-medium"
          >
            Home
          </a>
          <a
            href="/#about"
            className="text-text hover:text-primary transition font-medium"
          >
            About
          </a>
          <a
            href="/#gallery"
            className="text-text hover:text-primary transition font-medium"
          >
            Gallery
          </a>
          <Link
            to="/products"
            className="text-text hover:text-primary transition font-medium"
          >
            Shop
          </Link>
          <a
            href="/#contact"
            className="text-text hover:text-primary transition font-medium"
          >
            Contact
          </a>
          <Link
            to="/login"
            className="text-text hover:text-primary transition font-medium"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="bg-primary text-background px-4 py-2 rounded-full hover:bg-opacity-90 transition font-medium"
          >
            Register
          </Link>
        </>
      );
    }

    // Render links specifically for buyers
    if (user.role === "buyer") {
      return (
        <>
          <a
            href="/#top"
            className="text-text hover:text-primary transition font-medium"
          >
            Home
          </a>
          <a
            href="/#about"
            className="text-text hover:text-primary transition font-medium"
          >
            About
          </a>
          <a
            href="/#gallery"
            className="text-text hover:text-primary transition font-medium"
          >
            Gallery
          </a>
          <Link
            to="/products"
            className="text-text hover:text-primary transition font-medium"
          >
            Shop
          </Link>
          <a
            href="/#contact"
            className="text-text hover:text-primary transition font-medium"
          >
            Contact
          </a>
          <Link
            to="/cart"
            className="text-text hover:text-primary transition font-medium"
          >
            Cart
          </Link>
          <Link
            to="/compare"
            className="text-text hover:text-primary transition font-medium"
          >
            Compare
          </Link>
          <Link
            to="/order-history"
            className="text-text hover:text-primary transition font-medium"
          >
            My Orders
          </Link>
          <Link
            to="/profile"
            className="text-text hover:text-primary transition font-medium"
          >
            My Profile
          </Link>
        </>
      );
    }

    // Render links specifically for sellers
    if (user.role === "seller") {
      return (
        <>
          <Link
            to="/seller/dashboard"
            className="text-text hover:text-primary transition font-medium"
          >
            Dashboard
          </Link>
          <Link
            to="/seller/orders"
            className="text-text hover:text-primary transition font-medium"
          >
            Manage Orders
          </Link>
          <Link
            to="/products"
            className="text-text hover:text-primary transition font-medium"
          >
            View Storefront
          </Link>
          <Link
            to="/profile"
            className="text-text hover:text-primary transition font-medium"
          >
            My Profile
          </Link>
        </>
      );
    }

    // Render links specifically for administrators
    if (user.role === "admin") {
      return (
        <>
          <Link
            to="/admin/dashboard"
            className="text-text hover:text-primary transition font-medium"
          >
            Dashboard
          </Link>
          <Link
            to="/admin/users"
            className="text-text hover:text-primary transition font-medium"
          >
            Users
          </Link>
          <Link
            to="/admin/products"
            className="text-text hover:text-primary transition font-medium"
          >
            Products
          </Link>
          <Link
            to="/admin/orders"
            className="text-text hover:text-primary transition font-medium"
          >
            Orders
          </Link>
          <Link
            to="/admin/categories"
            className="text-text hover:text-primary transition font-medium"
          >
            Categories
          </Link>
        </>
      );
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-background bg-opacity-80 backdrop-blur-md border-b border-surface border-opacity-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Logo and Application Title */}
            <Link to="/" className="flex items-center space-x-2">
              <img
                src="/logo.jpg"
                alt="CraftSphere Logo"
                className="h-10 w-10 rounded-full object-cover border border-accent border-opacity-50"
              />
              <span className="text-2xl font-serif font-bold text-primary tracking-tight">
                CraftSphere
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Inject dynamic role-based navigation links */}
            {navLinks()}

            {/* Render user-specific controls if a user is authenticated */}
            {user && (
              <div className="flex items-center space-x-4">
                {/* Cart Icon - Only visible for buyers */}
                {user.role === "buyer" && (
                  <Link
                    to="/cart"
                    className="relative p-2 text-text hover:text-primary transition"
                  >
                    <ShoppingBag size={22} />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-accent text-primary text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* Profile Dropdown Container */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdown(!profileDropdown)}
                    className="flex items-center space-x-2 p-2 text-text hover:text-primary transition focus:outline-none"
                  >
                    {/* Render uploaded profile picture or a fallback icon */}
                    {user.profile_picture ? (
                      <img
                        src={resolveImageUrl(user.profile_picture, "")}
                        alt={user.full_name}
                        className="w-8 h-8 rounded-full object-cover border border-surface"
                      />
                    ) : (
                      <UserIcon size={20} />
                    )}
                    <span className="text-sm font-medium">
                      {user.full_name.split(" ")[0]}
                    </span>
                    <ChevronDown size={14} />
                  </button>

                  {/* Dropdown Menu Content */}
                  {profileDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-background border border-surface rounded-lg shadow-lg py-1 z-50">
                      <div className="px-4 py-2 border-b border-surface border-opacity-50">
                        <p className="text-xs text-secondary font-medium">
                          Signed in as
                        </p>
                        <p className="text-sm text-text font-bold truncate">
                          {user.email}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-surface text-primary">
                          {user.role}
                        </span>
                      </div>
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-text hover:bg-surface transition"
                        onClick={() => setProfileDropdown(false)}
                      >
                        My Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-2 px-4 py-2 text-sm text-error hover:bg-surface transition text-left"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center md:hidden">
            {/* Mobile Cart Icon - Only visible for buyers */}
            {user && user.role === "buyer" && (
              <Link
                to="/cart"
                className="relative p-2 mr-2 text-text hover:text-primary transition"
              >
                <ShoppingBag size={22} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 bg-accent text-primary text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* Hamburger / Close Icon */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-text hover:text-primary transition focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="md:hidden bg-background border-b border-surface border-opacity-50 px-4 pt-2 pb-4 space-y-3 flex flex-col">
          {/* Mobile User Info Display */}
          {user && (
            <div className="pb-2 border-b border-surface border-opacity-50">
              <p className="text-sm font-bold text-text">{user.full_name}</p>
              <p className="text-xs text-secondary">
                {user.email} ({user.role})
              </p>
            </div>
          )}

          {/* Inject dynamic role-based navigation links for mobile */}
          {navLinks()}

          {/* Mobile Logout Button */}
          {user && (
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-error font-medium py-2 transition"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
