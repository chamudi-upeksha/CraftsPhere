import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * ProfilePage Component
 *
 * This component displays the authenticated user's profile information.
 * It also renders a dynamic list of "Quick Links" based on the user's role 
 * (Buyer, Seller, or Admin), providing fast navigation to relevant areas.
 *
 * @component
 * @returns {JSX.Element|null} The rendered ProfilePage component, or null if unauthenticated.
 */
const ProfilePage = () => {
  // Access the currently authenticated user object from AuthContext
  const { user } = useAuth();

  // Guard clause: If there is no user (e.g., logged out or still loading), render nothing
  // Note: App routing usually handles this via PrivateRoutes, but this is a fallback.
  if (!user) {
    return null;
  }

  // Determine the set of quick links to display based on the user's role
  const quickLinks =
    user.role === "buyer"
      ? [
          { label: "Shop", to: "/products" },
          { label: "My Cart", to: "/cart" },
          { label: "Compare", to: "/compare" },
          { label: "My Orders", to: "/order-history" },
        ]
      : user.role === "seller"
        ? [
            { label: "Dashboard", to: "/seller/dashboard" },
            { label: "My Orders", to: "/seller/orders" },
            { label: "Storefront", to: "/products" },
          ]
        : [
            // Assuming the remaining role is "admin"
            { label: "Admin Dashboard", to: "/admin/dashboard" },
            { label: "Manage Products", to: "/admin/products" },
            { label: "Manage Users", to: "/admin/users" },
          ];

  return (
    <div className="min-h-screen bg-background px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          
          {/* Left Column: Profile Details */}
          <div className="rounded-3xl border border-primary/10 bg-surface p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-secondary">
              My Profile
            </p>
            
            {/* User Name and Email */}
            <h1 className="mt-3 text-3xl font-serif font-bold text-text">
              {user.full_name}
            </h1>
            <p className="mt-2 text-secondary">{user.email}</p>

            {/* Badges indicating Role and Membership */}
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-primary px-3 py-1 text-sm font-semibold uppercase text-background">
                {user.role}
              </span>
              <span className="rounded-full border border-primary/20 px-3 py-1 text-sm text-primary">
                Member since CraftSphere
              </span>
            </div>

            {/* General Info Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-background p-4">
                <p className="text-sm font-semibold text-text">Account</p>
                <p className="mt-2 text-sm text-secondary">
                  Manage your personal account and continue shopping with ease.
                </p>
              </div>
              <div className="rounded-2xl bg-background p-4">
                <p className="text-sm font-semibold text-text">Fast access</p>
                <p className="mt-2 text-sm text-secondary">
                  Jump straight to your favorites, orders, and recent activity.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Quick Links */}
          <div className="rounded-3xl border border-surface bg-white p-8 shadow-sm">
            <h2 className="text-xl font-serif font-bold text-text">
              Quick Links
            </h2>
            <div className="mt-6 space-y-3">
              {/* Map through the role-specific links array and render a Link component for each */}
              {quickLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="flex items-center justify-between rounded-2xl border border-surface bg-background px-4 py-3 text-sm font-medium text-text transition hover:border-primary/20 hover:text-primary"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
