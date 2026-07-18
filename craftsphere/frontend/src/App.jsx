import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

// Components
import Navbar from "./components/Navbar";
import ChatbotWidget from "./components/ChatbotWidget";
import ProtectedRoute from "./components/ProtectedRoute";

// Buyer Pages
import HomePage from "./pages/HomePage";
import ProductListingPage from "./pages/ProductListingPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import ComparePage from "./pages/ComparePage";

// Auth Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Profile from "./components/Profile";

// Seller Pages
import SellerDashboardPage from "./pages/SellerDashboardPage";
import AddEditProductPage from "./pages/AddEditProductPage";
import SellerOrdersPage from "./pages/SellerOrdersPage";

// Admin Pages
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminProductsPage from "./pages/AdminProductsPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminCategoriesPage from "./pages/AdminCategoriesPage";

/**
 * Main application component.
 * It sets up authentication state, cart state, routing, and the app layout.
 */
function App() {
  return (
    // AuthProvider gives login state to all pages.
    <AuthProvider>
      {/* CartProvider saves shopping cart data for buyer pages. */}
      <CartProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-background font-sans text-text">
            <Navbar />

            <main className="flex-grow">
              <Routes>
                {/* Public routes: anyone can visit without login. */}
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductListingPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Buyer Protected Routes: only buyer can use checkout and orders. */}
                <Route path="/cart" element={<CartPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute allowedRoles={["buyer"]}>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/order-confirmation/:id"
                  element={
                    <ProtectedRoute allowedRoles={["buyer"]}>
                      <OrderConfirmationPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/order-history"
                  element={
                    <ProtectedRoute allowedRoles={["buyer"]}>
                      <OrderHistoryPage />
                    </ProtectedRoute>
                  }
                />

                {/* Shared Protected Routes */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute allowedRoles={["buyer", "seller", "admin"]}>
                      <Profile />
                    </ProtectedRoute>
                  }
                />

                {/* Seller Protected Routes: only seller can manage products and orders. */}
                <Route
                  path="/seller/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={["seller"]}>
                      <SellerDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/products/new"
                  element={
                    <ProtectedRoute allowedRoles={["seller"]}>
                      <AddEditProductPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/products/edit/:id"
                  element={
                    <ProtectedRoute allowedRoles={["seller"]}>
                      <AddEditProductPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/seller/orders"
                  element={
                    <ProtectedRoute allowedRoles={["seller"]}>
                      <SellerOrdersPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Routes: only admin can see these pages. */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminUsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminProductsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminOrdersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/categories"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminCategoriesPage />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>

            {/* ChatbotWidget appears on every page for user help. */}
            <ChatbotWidget />

            {/* Footer shown on all screens. */}
            <footer className="bg-primary text-surface py-8 text-center border-t border-secondary/20">
              <p>
                &copy; {new Date().getFullYear()} CraftSphere - Authentic Sri
                Lankan Handcrafts.
              </p>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
