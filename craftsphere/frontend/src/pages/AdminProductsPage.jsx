/**
 * @fileoverview AdminProductsPage component allows administrators to manage all products on the platform.
 */

import React, { useEffect, useState } from "react";
import api from "../services/api";
import { Trash2, Link as LinkIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

/**
 * AdminProductsPage Component
 *
 * Displays a list of all products across the platform.
 * Allows admins to view product details or delete products globally.
 *
 * @returns {JSX.Element} The rendered AdminProductsPage component.
 */
const AdminProductsPage = () => {
  // State to hold the list of products
  const [products, setProducts] = useState([]);

  // State to track if data is currently being fetched
  const [loading, setLoading] = useState(true);

  /**
   * Fetches all products on component mount.
   */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/admin/products");
        // If successful, update the products state
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        // Mark loading as complete
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  /**
   * Deletes a product from the platform after confirmation.
   *
   * @param {number} productId - The ID of the product to delete
   */
  const deleteProduct = async (productId) => {
    // Confirm before deletion as this is a destructive platform-wide action
    if (
      window.confirm(
        "Are you sure you want to delete this product? This will remove it from the platform entirely.",
      )
    ) {
      try {
        const res = await api.delete(`/admin/products/${productId}`);
        // If successful, remove the product from the local state to update the UI
        if (res.data.success) {
          setProducts(products.filter((p) => p.id !== productId));
        }
      } catch (err) {
        alert("Failed to delete product");
      }
    }
  };

  // Show a loading spinner while fetching data
  if (loading)
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
      </div>
    );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Manage Products</h1>

      {/* Products Table Container */}
      <div className="bg-white rounded-lg shadow-sm border border-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-background border-b border-surface">
              <tr>
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Seller</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {/* Render each product as a table row */}
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="hover:bg-background/30 transition-colors"
                >
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={resolveImageUrl(product.images?.[0]?.image_url)}
                      alt={product.product_name}
                      onError={handleImageError}
                      className="w-12 h-12 rounded object-cover border border-surface"
                    />
                    <div>
                      <div className="font-medium text-text">
                        {product.product_name}
                      </div>
                      <div className="text-xs text-text/50">
                        ID: {product.id} | Stock: {product.stock_qty}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-text/80">
                    {product.seller?.seller_profile?.shop_name ||
                      product.seller?.full_name ||
                      "Unknown"}
                  </td>
                  <td className="p-4 text-text/80">
                    {product.category?.category_name || product.category?.name || "N/A"}
                  </td>
                  <td className="p-4 font-medium text-primary">
                    LKR {parseFloat(product.price).toLocaleString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {/* Link to view the product detail page */}
                      <Link
                        to={`/products/${product.id}`}
                        className="p-1.5 text-secondary hover:bg-secondary/10 rounded transition-colors"
                        title="View Product"
                        target="_blank"
                      >
                        <LinkIcon size={16} />
                      </Link>
                      {/* Button to delete the product */}
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="p-1.5 text-error hover:bg-error/10 rounded transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminProductsPage;
