/**
 * @fileoverview AddEditProductPage component allows sellers to create new products or edit existing ones.
 * It manages the form state, handles API submissions, and provides UI feedback.
 */

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { Save, ArrowLeft } from "lucide-react";

/**
 * AddEditProductPage Component
 *
 * Renders a form for adding a new product or editing an existing product.
 * Differentiates between add/edit mode based on the presence of an `id` in the URL parameters.
 *
 * @returns {JSX.Element} The rendered AddEditProductPage component.
 */
const AddEditProductPage = () => {
  // Extract product ID from URL params, if present
  const { id } = useParams();

  // Determine if we are in edit mode based on the presence of an ID
  const isEditing = !!id;

  const navigate = useNavigate();

  // State for available categories
  const [categories, setCategories] = useState([]);

  // State to track if data is currently being loaded (only true initially if editing)
  const [loading, setLoading] = useState(isEditing);

  // State to track if the form is currently being submitted
  const [saving, setSaving] = useState(false);

  // State for error messages
  const [error, setError] = useState(null);

  // Form data state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    category_id: "",
    image_url: "",
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState([]);

  /**
   * Fetches the available product categories from the API.
   * Runs once on component mount.
   */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        // If successful, update the categories state
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };

    fetchCategories();
  }, []);

  /**
   * Fetches the details of the product being edited.
   * Runs when the `id` or `isEditing` flag changes.
   */
  useEffect(() => {
    const fetchProduct = async () => {
      // If we are not editing, there is no product to fetch
      if (!isEditing) return;

      try {
        const res = await api.get(`/products/${id}`);
        // If successful, populate the form data with the fetched product details
        if (res.data.success) {
          const p = res.data.data;
          setFormData({
            name: p.product_name, // Backend uses product_name
            description: p.description,
            price: p.price,
            stock_quantity: p.stock_qty, // Backend uses stock_qty
            category_id: p.category_id,
            image_url: p.images?.[0]?.image_url || "", // Backend uses images relation
          });
        }
      } catch (err) {
        // Set error message if the fetch fails
        setError("Failed to load product details.");
      } finally {
        // Mark loading as complete regardless of success or failure
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEditing]);

  /**
   * Handles changes to the form inputs.
   * Updates the corresponding field in the formData state.
   *
   * @param {React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>} e - The change event
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelection = (e) => {
    const files = Array.from(e.target.files || []);
    setSelectedImages(files);

    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviewUrls(previews);
  };

  /**
   * Handles form submission to save the product.
   * Creates a new product or updates an existing one based on `isEditing`.
   *
   * @param {React.FormEvent<HTMLFormElement>} e - The form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = new FormData();
      payload.append("category_id", formData.category_id);
      payload.append("product_name", formData.name);
      payload.append("description", formData.description);
      payload.append("price", formData.price);
      payload.append("stock_qty", formData.stock_quantity);
      payload.append("material", formData.material || "");
      payload.append("handmade_time", formData.handed_time || "");

      if (formData.image_url) {
        const urls = formData.image_url.split(',').map(url => url.trim()).filter(Boolean);
        urls.forEach(url => payload.append("image_urls[]", url));
      }

      selectedImages.forEach((file) => payload.append("images[]", file));

      let res;
      if (isEditing) {
        // Laravel API requires POST with _method=PUT to handle multipart/form-data properly
        payload.append("_method", "PUT");
        res = await api.post(`/seller/products/${id}`, payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await api.post("/seller/products", payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      // On success, navigate back to the seller dashboard
      if (res.data.success) {
        navigate("/seller/dashboard");
      }
    } catch (err) {
      // Extract error message from response or set a default error
      setError(err.response?.data?.message || "Failed to save product.");
    } finally {
      // Reset saving state
      setSaving(false);
    }
  };

  // Show a loading spinner while fetching initial data for editing
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Navigation button to go back to dashboard */}
      <button
        onClick={() => navigate("/seller/dashboard")}
        className="flex items-center gap-2 text-text/70 hover:text-primary transition-colors mb-6"
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div className="bg-white rounded-lg shadow-sm border border-surface p-6 md:p-8">
        <h1 className="text-2xl font-serif text-text mb-6 pb-4 border-b border-surface">
          {isEditing ? "Edit Product" : "Add New Product"}
        </h1>

        {/* Display error message if there is one */}
        {error && (
          <div className="bg-error/10 text-error p-4 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Product Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
              placeholder="e.g., Handwoven Dumbara Mat"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Description *
            </label>
            <textarea
              name="description"
              required
              rows="4"
              value={formData.description}
              onChange={handleChange}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
              placeholder="Describe the materials, origin, and craftsmanship..."
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Price (LKR) *
              </label>
              <input
                type="number"
                name="price"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                name="stock_quantity"
                required
                min="0"
                value={formData.stock_quantity}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Category *
              </label>
              <select
                name="category_id"
                required
                value={formData.category_id}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary bg-white"
              >
                <option value="">Select a category</option>
                {/* Render options for all available categories */}
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Image URLs (comma separated)
              </label>
              <input
                type="text"
                name="image_url"
                value={formData.image_url}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Product Images
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelection}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
            />
            <p className="text-xs text-secondary mt-1">
              You can upload multiple images for one product.
            </p>
          </div>

          {(formData.image_url || imagePreviewUrls.length > 0) && (
            <div className="mt-2">
              <p className="text-sm text-text/70 mb-2">Image Preview:</p>
              <div className="flex flex-wrap gap-3">
                {imagePreviewUrls.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt="Preview"
                    className="w-24 h-24 object-cover rounded-md border border-surface"
                  />
                ))}
                {formData.image_url && !imagePreviewUrls.length && (
                  formData.image_url.split(',').map(url => url.trim()).filter(Boolean).map((url, idx) => (
                    <img
                      key={`url-${idx}`}
                      src={url}
                      alt="Preview"
                      className="w-24 h-24 object-cover rounded-md border border-surface"
                      onError={(e) => {
                        e.target.src = "/placeholder.jpg";
                        e.target.onerror = null;
                      }}
                    />
                  ))
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-surface flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-primary text-white px-6 py-3 rounded-md font-medium hover:bg-text transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditProductPage;
