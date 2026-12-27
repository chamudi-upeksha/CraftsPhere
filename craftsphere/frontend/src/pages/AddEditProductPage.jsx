/**
 * @fileoverview AddEditProductPage component allows sellers to create new products or edit existing ones.
 * It manages the form state, handles multipart file uploads as well as manual image URLs/paths, and provides UI feedback.
 */

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { Save, ArrowLeft, Upload, FolderOpen } from "lucide-react";
import {
  resolveImageUrl,
  handleImageError,
  isLocalDiskPath,
  splitManualImageEntries,
} from "../utils/imageUrl";

const AddEditProductPage = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock_quantity: "",
    category_id: "",
    material: "",
    handmade_time: "",
    image_url: "",
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!isEditing) return;

      try {
        let res;
        try {
          res = await api.get(`/seller/products/${id}`);
        } catch {
          res = await api.get(`/products/${id}`);
        }

        if (res.data.success) {
          const p = res.data.data;
          const allExistingUrls = (p.images || [])
            .map((img) => img.image_url)
            .filter(Boolean)
            .join(", ");

          setFormData({
            name: p.product_name || "",
            description: p.description || "",
            price: p.price ?? "",
            stock_quantity: p.stock_qty ?? "",
            category_id: p.category_id ?? "",
            material: p.material || "",
            handmade_time: p.handmade_time || "",
            image_url: allExistingUrls,
          });
        }
      } catch (err) {
        setError("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEditing]);

  // Clean up object URLs on unmount or when previews change
  useEffect(() => {
    return () => {
      imagePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [imagePreviewUrls]);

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
      payload.append("handmade_time", formData.handmade_time || "");

      if (formData.image_url) {
        const urls = splitManualImageEntries(formData.image_url);
        urls.forEach((url) => payload.append("image_urls[]", url));
      }

      selectedImages.forEach((file) => payload.append("images[]", file));

      let res;
      if (isEditing) {
        // Laravel API requires POST with _method=PUT to handle multipart/form-data properly
        payload.append("_method", "PUT");
        res = await api.post(`/seller/products/${id}`, payload);
      } else {
        res = await api.post("/seller/products", payload);
      }

      if (res.data.success) {
        navigate("/seller/dashboard");
      }
    } catch (err) {
      const responseData = err.response?.data;
      let detailedError = responseData?.message || "Failed to save product.";

      if (responseData?.data && typeof responseData.data === "object") {
        const fieldMessages = Object.values(responseData.data)
          .flat()
          .filter(Boolean);
        if (
          fieldMessages.length > 0 &&
          !fieldMessages.includes(detailedError)
        ) {
          detailedError = fieldMessages.join(" ");
        }
      }

      setError(detailedError);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const manualEntries = splitManualImageEntries(formData.image_url);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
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

        {error && (
          <div className="bg-error/10 text-error p-4 rounded-md mb-6 text-sm">
            {error}
          </div>
        )}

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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Primary Material
              </label>
              <input
                type="text"
                name="material"
                value={formData.material}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="e.g., 100% Cotton Yarn"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">
                Handmade Time
              </label>
              <input
                type="text"
                name="handmade_time"
                value={formData.handmade_time}
                onChange={handleChange}
                className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
                placeholder="e.g., 4 days"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1 flex items-center gap-1.5">
              <Upload size={15} className="text-primary" />
              <span>Upload Product Images (From Computer)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelection}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
            />
            <p className="text-xs text-secondary mt-1">
              Recommended: Select one or more image files (JPG, PNG, WEBP up to
              10 MB each). Files are stored in Laravel public storage and saved
              in the database automatically.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">
              Or Image URLs / Local File Paths (comma separated)
            </label>
            <input
              type="text"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              className="w-full p-3 border border-surface rounded-md focus:outline-none focus:border-primary"
              placeholder="https://example.com/image.jpg or D:\Project\CraftSphere\Images\bag.jpg"
            />
            <p className="text-xs text-secondary mt-1">
              Paste web URLs (https://...) or an exact local image path on this
              PC (it will be copied into server storage when you click Save).
            </p>
          </div>

          {(manualEntries.length > 0 || imagePreviewUrls.length > 0) && (
            <div className="mt-2">
              <p className="text-sm text-text/70 mb-2">Image Preview:</p>
              <div className="flex flex-wrap gap-3">
                {imagePreviewUrls.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt="Selected upload preview"
                    className="w-24 h-24 object-cover rounded-md border border-surface"
                  />
                ))}
                {manualEntries.map((entry, idx) =>
                  isLocalDiskPath(entry) ? (
                    <div
                      key={`local-${idx}`}
                      className="px-3 py-2 rounded-md border border-surface bg-background text-xs text-text flex items-center gap-2 max-w-xs"
                      title={entry}
                    >
                      <FolderOpen
                        size={16}
                        className="text-primary flex-shrink-0"
                      />
                      <span className="truncate">
                        Local file (copied on Save):{" "}
                        <strong>{entry.split(/[\\/]/).pop()}</strong>
                      </span>
                    </div>
                  ) : (
                    <img
                      key={`url-${idx}`}
                      src={resolveImageUrl(entry)}
                      alt="Manual URL preview"
                      className="w-24 h-24 object-cover rounded-md border border-surface"
                      onError={handleImageError}
                    />
                  ),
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
