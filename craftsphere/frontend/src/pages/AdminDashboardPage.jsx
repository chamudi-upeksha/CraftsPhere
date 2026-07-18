/**
 * @fileoverview AdminDashboardPage component provides a high-level overview of platform statistics for administrators.
 */

import React, { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, FolderTree } from "lucide-react";
import api from "../services/api";

/**
 * AdminDashboardPage Component
 *
 * Displays key metrics such as total users, products, orders, and categories.
 * Fetches data from the admin stats API endpoint.
 *
 * @returns {JSX.Element} The rendered AdminDashboardPage component.
 */
const AdminDashboardPage = () => {
  // State to hold the platform statistics
  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    orders: 0,
    categories: 0,
  });

  // State to track if data is currently being fetched
  const [loading, setLoading] = useState(true);

  /**
   * Fetches the platform statistics on component mount.
   */
  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        // If successful, update the stats state
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        // Mark loading as complete
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  // Show a loading spinner while fetching data
  if (loading)
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Users Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-primary/10 text-primary rounded-full">
            <Users size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Total Users</div>
            <div className="text-2xl font-bold text-text">{stats.users}</div>
          </div>
        </div>

        {/* Total Products Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-secondary/10 text-secondary rounded-full">
            <Package size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Total Products</div>
            <div className="text-2xl font-bold text-text">{stats.products}</div>
          </div>
        </div>

        {/* Total Orders Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-success/10 text-success rounded-full">
            <ShoppingBag size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Total Orders</div>
            <div className="text-2xl font-bold text-text">{stats.orders}</div>
          </div>
        </div>

        {/* Total Categories Card */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-surface flex items-center gap-4">
          <div className="p-4 bg-accent/10 text-accent rounded-full">
            <FolderTree size={24} />
          </div>
          <div>
            <div className="text-sm text-text/70">Categories</div>
            <div className="text-2xl font-bold text-text">
              {stats.categories}
            </div>
          </div>
        </div>
      </div>

      {/* Overview Section */}
      <div className="mt-12 bg-white rounded-lg shadow-sm border border-surface p-6 text-center">
        <h2 className="text-xl font-semibold mb-4">Platform Overview</h2>
        <p className="text-text/80 mb-6 max-w-2xl mx-auto">
          Manage all aspects of the CraftSphere platform from the admin panel.
          Use the sidebar navigation to manage users, products, orders, and
          categories.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
