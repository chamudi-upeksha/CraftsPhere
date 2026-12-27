import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import CategoryFilterStrip from "../components/CategoryFilterStrip";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { SlidersHorizontal, Scale, X } from "lucide-react";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

/**
 * ProductListingPage Component
 *
 * This is the main catalog page where buyers can browse all available products.
 * It includes functionality for searching, filtering by category, and sorting products.
 * It also includes a mini-drawer for the product comparison feature.
 *
 * @component
 * @returns {JSX.Element} The rendered ProductListingPage component.
 */
const ProductListingPage = () => {
  // --- Product & Category State ---
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // --- UI State ---
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --- Search & Filter Parameters (Synced with URL) ---
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize state from URL query parameters (if they exist) so filters persist on refresh
  const [searchVal, setSearchVal] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category_id")
      ? parseInt(searchParams.get("category_id"))
      : null,
  );
  const [sortVal, setSortVal] = useState(searchParams.get("sort") || "newest");

  // --- Comparison Feature State ---
  // Stores up to 3 products the user wants to compare side-by-side
  const [comparedProducts, setComparedProducts] = useState([]);
  const navigate = useNavigate();

  /**
   * Fetches products from the backend API based on the active search, category, and sort filters.
   * 
   * @async
   * @function fetchProducts
   */
  const fetchProducts = async () => {
    setLoading(true);
    setError("");
    try {
      // Build the query parameters object to send to the backend
      const params = {};
      if (searchVal) params.search = searchVal;
      if (selectedCategory) params.category_id = selectedCategory;
      if (sortVal) params.sort = sortVal;

      // Hit the products endpoint with query params
      const res = await api.get("/products", { params });
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch products matching the filters.");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Effect hook to fetch the list of available categories for the filter strip
   * when the component first mounts.
   */
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get("/categories");
        if (res.data.success) setCategories(res.data.data);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
      }
    };
    fetchCats();
  }, []);

  /**
   * Effect hook to re-fetch products whenever the selected category or sort option changes.
   * Also updates the URL search params so the URL reflects the current filters.
   */
  useEffect(() => {
    fetchProducts();
    
    // Sync URL search params
    const newParams = {};
    if (searchVal) newParams.search = searchVal;
    if (selectedCategory) newParams.category_id = selectedCategory;
    if (sortVal) newParams.sort = sortVal;
    setSearchParams(newParams);
  }, [selectedCategory, sortVal]);

  /**
   * Handles the text search submission.
   * Triggers a fetch and updates the URL parameters.
   */
  const handleSearchSubmit = () => {
    fetchProducts();
    
    const newParams = {};
    if (searchVal) newParams.search = searchVal;
    if (selectedCategory) newParams.category_id = selectedCategory;
    if (sortVal) newParams.sort = sortVal;
    setSearchParams(newParams);
  };

  /**
   * Toggles a product in or out of the comparison tray.
   * Enforces a maximum limit of 3 products for comparison.
   * 
   * @param {Object} product - The product object to add/remove.
   */
  const handleCompareToggle = (product) => {
    setComparedProducts((prev) => {
      // Check if product is already in the comparison list
      const exists = prev.find((p) => p.id === product.id);
      
      // If it exists, remove it
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      
      // Enforce maximum 3 items
      if (prev.length >= 3) {
        alert("You can compare a maximum of 3 products at a time.");
        return prev;
      }
      
      // Add new product
      return [...prev, product];
    });
  };

  /**
   * Navigates the user to the dedicated Compare page, passing the selected
   * product IDs in the URL query string.
   */
  const handleGoToCompare = () => {
    const ids = comparedProducts.map((p) => p.id).join(",");
    navigate(`/compare?ids=${ids}`);
  };

  return (
    <div className="bg-background min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* --- Page Header & Search --- */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-surface border-opacity-40">
          <div>
            <h1 className="text-3xl font-serif font-bold text-text">
              Browse Handcrafts
            </h1>
            <p className="text-xs text-secondary mt-1">
              Discover unique, high-quality Sri Lankan items.
            </p>
          </div>

          <SearchBar
            value={searchVal}
            onChange={setSearchVal}
            onSubmit={handleSearchSubmit}
          />
        </div>

        {/* --- Filters and Sorting Bar --- */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface bg-opacity-20 p-4 rounded-2xl border border-surface border-opacity-40">
          
          {/* Category Filter Component */}
          <div className="w-full sm:w-auto">
            <CategoryFilterStrip
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <span className="text-xs font-semibold text-secondary flex items-center space-x-1">
              <SlidersHorizontal size={14} />
              <span>Sort By</span>
            </span>
            <select
              value={sortVal}
              onChange={(e) => setSortVal(e.target.value)}
              className="bg-background border border-surface rounded-full px-4 py-2 text-xs font-bold text-text focus:outline-none focus:border-primary transition"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* --- Error Display --- */}
        {error && <ErrorMessage message={error} />}

        {/* --- Products Grid --- */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onCompareToggle={handleCompareToggle}
                isCompared={comparedProducts.some((p) => p.id === product.id)}
              />
            ))}
            
            {/* Empty State */}
            {products.length === 0 && (
              <div className="col-span-full text-center py-16 text-secondary bg-surface bg-opacity-10 rounded-2xl border border-dashed border-surface">
                No products found matching your search.
              </div>
            )}
          </div>
        )}
      </div>

      {/* --- Floating Comparison Drawer --- */}
      {/* Appears fixed at the bottom left when the user selects at least one product to compare */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-6 left-6 z-45 bg-background border border-surface rounded-2xl shadow-2xl p-4 max-w-sm w-full border-opacity-80 animate-slide-up">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-serif font-bold text-primary flex items-center space-x-1.5">
              <Scale size={16} />
              <span>Compare Crafts ({comparedProducts.length}/3)</span>
            </h4>
            
            {/* Clear All Button */}
            <button
              onClick={() => setComparedProducts([])}
              className="text-xs text-secondary hover:text-error transition font-bold"
            >
              Clear
            </button>
          </div>

          {/* Thumbnails of selected products */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {comparedProducts.map((p) => (
              <div
                key={p.id}
                className="relative rounded-lg overflow-hidden border border-surface bg-[#FAF6F1] aspect-square"
              >
                <img
                  src={resolveImageUrl(p.images?.[0]?.image_url)}
                  alt={p.product_name}
                  onError={handleImageError}
                  className="w-full h-full object-cover"
                />
                
                {/* Remove single item button */}
                <button
                  onClick={() => handleCompareToggle(p)}
                  className="absolute top-1 right-1 bg-error text-background rounded-full p-0.5 hover:bg-opacity-90 transition"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>

          {/* Action to navigate to full Compare page */}
          <button
            onClick={handleGoToCompare}
            className="w-full bg-primary hover:bg-opacity-95 text-background py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition"
          >
            Compare Side-by-Side
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductListingPage;
