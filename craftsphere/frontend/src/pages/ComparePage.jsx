import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Trash2, ShoppingCart, Plus } from "lucide-react";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

/**
 * ComparePage Component
 *
 * This page allows users to view multiple products side-by-side to compare
 * their features, prices, stock status, and descriptions.
 * It fetches the comparison list from the backend, displays it in a responsive table,
 * and allows users to remove items or directly add them to their shopping cart.
 *
 * @component
 * @returns {JSX.Element} The rendered ComparePage component.
 */
const ComparePage = () => {
  const location = useLocation();

  // State to store the list of products the user has selected to compare
  const [comparisons, setComparisons] = useState([]);

  // State to manage the loading spinner while fetching the data from the server
  const [loading, setLoading] = useState(true);

  // State to capture and display any errors that occur during the fetch
  const [error, setError] = useState(null);

  // Extract the addToCart function from the global CartContext
  const { addToCart } = useCart();

  const normalizeComparisons = (payload) => {
    if (!payload) return [];

    if (Array.isArray(payload)) {
      return payload.map((item) => {
        if (item?.product) {
          return item;
        }

        return {
          id: item?.id,
          product_id: item?.id,
          product: item,
        };
      });
    }

    if (Array.isArray(payload?.items)) {
      return payload.items.map((item) => {
        if (item?.product) {
          return item;
        }

        return {
          id: item?.id,
          product_id: item?.id,
          product: item,
        };
      });
    }

    return [];
  };

  /**
   * Fetches the user's saved comparison list from the backend API.
   *
   * @async
   * @function fetchComparisons
   * @returns {Promise<void>}
   */
  const fetchComparisons = async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams(location.search);
    const idsParam = params.get("ids") || localStorage.getItem("craftsphere_compare_ids") || "";

    if (!idsParam) {
      setComparisons([]);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get("/products/compare", { params: { ids: idsParam } });
      const payload = res?.data?.data;
      setComparisons(normalizeComparisons(payload));
    } catch (err) {
      console.error(err);
      setError("Failed to load comparison list.");
    } finally {
      // Ensure the loading spinner is removed whether the request succeeded or failed
      setLoading(false);
    }
  };

  /**
   * Effect hook to trigger the fetch when the component first mounts to the screen.
   */
  useEffect(() => {
    fetchComparisons();
  }, [location.search]);

  /**
   * Removes a specific item from the comparison list.
   *
   * @async
   * @function handleRemove
   * @param {number} itemId - The ID of the comparison item to remove.
   * @returns {Promise<void>}
   */
  const handleRemove = async (itemId) => {
    try {
      const stored = localStorage.getItem("craftsphere_compare_ids") || "";
      const ids = stored
        ? stored
            .split(",")
            .filter((id) => id !== itemId.toString())
        : [];

      if (ids.length > 0) {
        localStorage.setItem("craftsphere_compare_ids", ids.join(","));
      } else {
        localStorage.removeItem("craftsphere_compare_ids");
      }

      setComparisons((prev) => prev.filter((item) => item.product_id !== itemId && item.id !== itemId));
    } catch (err) {
      // Fallback alert if the network request fails
      alert("Failed to remove item from comparison.");
    }
  };

  // Render a loading spinner while the initial data is being fetched
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <h1 className="text-3xl font-serif text-text mb-8">Compare Products</h1>

      {/* Display error message if the API call failed */}
      {error && (
        <div className="bg-error/10 text-error p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      {/* Empty State: If there are no products to compare, prompt the user to add some */}
      {comparisons.length === 0 && !error ? (
        <div className="text-center py-16 bg-white rounded-lg border border-surface shadow-sm">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center">
              <Plus size={32} className="text-secondary opacity-50" />
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-2">No items to compare</h2>
          <p className="text-text/70 mb-6">
            Add products to your comparison list to see them side-by-side.
          </p>
          <Link
            to="/products"
            className="bg-primary text-white px-6 py-2 rounded-md hover:bg-text transition-colors shadow-sm"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        /* Comparison Table: Displays products side-by-side in a scrollable horizontal table */
        <div className="overflow-x-auto pb-4">
          <table className="w-full min-w-[800px] border-collapse bg-white shadow-sm border border-surface">
            <thead>
              {/* Product Headers Row: Shows Image, Name, Price, and Remove Button */}
              <tr className="bg-background">
                <th className="p-4 border border-surface text-left w-48 font-serif text-lg">
                  Features
                </th>
                {comparisons.map((item) => (
                  <th
                    key={item.id}
                    className="p-4 border border-surface text-center align-top w-64 relative"
                  >
                    {/* Delete button positioned at the top right of the table cell */}
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="absolute top-2 right-2 text-text/50 hover:text-error transition-colors p-1"
                      title="Remove from comparison"
                    >
                      <Trash2 size={18} />
                    </button>
                    
                    {/* Product Image */}
                    <img
                      src={resolveImageUrl(item.product?.images?.[0]?.image_url)}
                      alt={item.product?.product_name}
                      onError={handleImageError}
                      className="w-32 h-32 object-cover mx-auto mb-3 rounded shadow-sm border border-surface"
                    />
                    
                    {/* Product Name (Link to details page) */}
                    <Link
                      to={`/products/${item.product?.id}`}
                      className="block font-semibold text-text hover:text-primary transition-colors text-lg mb-1"
                    >
                      {item.product?.product_name}
                    </Link>
                    
                    {/* Formatted Price */}
                    <div className="text-primary font-bold">
                      LKR {parseFloat(item.product?.price).toLocaleString()}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Feature Row: Category */}
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">
                  Category
                </td>
                {comparisons.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border border-surface text-center text-text/80"
                  >
                    {item.product?.category?.category_name || item.product?.category?.name || "N/A"}
                  </td>
                ))}
              </tr>
              
              {/* Feature Row: Artisan / Seller Name */}
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">
                  Artisan / Seller
                </td>
                {comparisons.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border border-surface text-center text-text/80"
                  >
                    {item.product?.seller?.seller_profile?.shop_name || item.product?.seller?.full_name || item.product?.seller?.business_name || "N/A"}
                  </td>
                ))}
              </tr>
              
              {/* Feature Row: Stock Availability */}
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">
                  Stock Status
                </td>
                {comparisons.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border border-surface text-center"
                  >
                    {item.product?.stock_qty > 0 ? (
                      <span className="text-success font-medium">
                        In Stock ({item.product.stock_qty})
                      </span>
                    ) : (
                      <span className="text-error font-medium">
                        Out of Stock
                      </span>
                    )}
                  </td>
                ))}
              </tr>
              
              {/* Feature Row: Call to Action (Add to Cart) */}
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">
                  Action
                </td>
                {comparisons.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border border-surface text-center"
                  >
                    <button
                      onClick={() => addToCart(item.product_id, 1)}
                      disabled={item.product?.stock_qty <= 0}
                      className="bg-primary text-white px-4 py-2 rounded flex items-center justify-center gap-2 mx-auto hover:bg-text transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
              
              {/* Feature Row: Product Description */}
              <tr>
                <td className="p-4 border border-surface font-semibold bg-background/30">
                  Description
                </td>
                {comparisons.map((item) => (
                  <td
                    key={item.id}
                    className="p-4 border border-surface text-sm text-text/70 align-top"
                  >
                    {item.product?.description}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ComparePage;
