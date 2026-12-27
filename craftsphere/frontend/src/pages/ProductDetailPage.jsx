import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import StarRating from "../components/StarRating";
import ReviewCard from "../components/ReviewCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";
import {
  Scale,
  ShoppingBag,
  Heart,
  ArrowLeft,
  PenTool,
  CheckCircle,
  Package,
  Clock,
  Info,
} from "lucide-react";

/**
 * ProductDetailPage Component
 *
 * This page displays the full details of a single product.
 * It shows images, specs, descriptions, seller details, and reviews.
 * It also provides actions to add the item to the cart or comparison list,
 * and allows logged-in buyers to submit reviews.
 *
 * @component
 * @returns {JSX.Element} The rendered ProductDetailPage component.
 */
const ProductDetailPage = () => {
  // Extract the product ID from the URL path
  const { id } = useParams();
  
  // Context hooks for global cart and authentication state
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // --- Main Product Data State ---
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --- Image Gallery State ---
  const [selectedImage, setSelectedImage] = useState("");

  // --- Write Review Form State ---
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [reviewError, setReviewError] = useState("");

  /**
   * Effect hook to fetch the product's full details and reviews
   * whenever the component mounts or the URL 'id' parameter changes.
   */
  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get(`/products/${id}`);
        if (res.data.success) {
          const prodData = res.data.data;
          setProduct(prodData);
          
          // Default to the first image in the array, or a fallback placeholder if none exist
          setSelectedImage(resolveImageUrl(prodData.images?.[0]?.image_url));
          setReviews(prodData.reviews || []);
        }
      } catch (err) {
        console.error(err);
        setError(
          "Failed to retrieve product details. The item might not be active.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetails();
  }, [id]);

  /**
   * Handles adding the current product to the global shopping cart.
   * Prompts an alert with the success message from the API.
   */
  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product.id, 1).then((res) => {
      alert(res.message);
    });
  };

  /**
   * Handles adding the current product to the comparison list in localStorage.
   * Restricts the user to a maximum of 3 items to prevent layout breakage.
   */
  const handleAddToCompare = () => {
    if (!product) return;
    // Add to local storage comparisons array
    const stored = localStorage.getItem("craftsphere_compare_ids") || "";
    const ids = stored ? stored.split(",") : [];
    
    // Prevent duplicates
    if (ids.includes(product.id.toString())) {
      alert("Product already in comparison list!");
      return;
    }
    
    // Prevent exceeding limits
    if (ids.length >= 3) {
      alert(
        "Comparison limit reached! You can compare a maximum of 3 products.",
      );
      return;
    }
    
    // Add the ID and save back to storage
    ids.push(product.id);
    localStorage.setItem("craftsphere_compare_ids", ids.join(","));
    alert("Product added to comparison. Go to Compare page to view.");
  };

  /**
   * Submits a new review for the product.
   * Validates input, posts to the backend, and then re-fetches the reviews.
   * 
   * @async
   * @param {React.FormEvent} e - Form submission event.
   */
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!comment.trim()) {
      setReviewError("Please provide a comment.");
      return;
    }

    setReviewLoading(true);
    try {
      // POST the review to the backend
      const res = await api.post("/reviews", {
        product_id: product.id,
        rating,
        comment,
      });
      
      if (res.data.success) {
        setReviewSuccess("Thank you! Your review has been submitted.");
        setComment("");
        
        // Re-fetch reviews to show the new one immediately without full page reload
        const reviewsRes = await api.get(`/products/${product.id}/reviews`);
        if (reviewsRes.data.success) {
          setReviews(reviewsRes.data.data);
        }
      }
    } catch (err) {
      setReviewError(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setReviewLoading(false);
    }
  };

  // --- Render Conditional States ---
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!product) return <ErrorMessage message="Product not found" />;

  // Safely extract nested relation data
  const artisan = product.seller;
  const shop = artisan?.seller_profile;

  return (
    <div className="bg-background min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* --- Back Link --- */}
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 text-secondary hover:text-primary transition font-bold text-xs uppercase tracking-wider"
        >
          <ArrowLeft size={16} />
          <span>Back to Catalog</span>
        </Link>

        {/* --- Top Section: Images and Details --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          
          {/* Left Side: Image Gallery */}
          <div className="space-y-4">
            {/* Main Featured Image */}
            <div className="rounded-2xl overflow-hidden border border-surface bg-[#FAF6F1] aspect-square shadow-sm">
              <img
                src={resolveImageUrl(selectedImage)}
                alt={product.product_name}
                onError={handleImageError}
                className="w-full h-full object-cover transition duration-300"
              />
            </div>

            {/* Thumbnail Navigation (Only show if >1 image exists) */}
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-2">
                {product.images.map((img, idx) => {
                  const thumbUrl = resolveImageUrl(img.image_url);
                  return (
                    <button
                      key={img.id || idx}
                      onClick={() => setSelectedImage(thumbUrl)}
                      className={`h-16 w-16 rounded-xl overflow-hidden border-2 transition ${
                        selectedImage === thumbUrl
                          ? "border-primary"
                          : "border-surface border-opacity-60 hover:border-secondary"
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt="thumbnail"
                        onError={handleImageError}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Side: Product Details & Specs */}
          <div className="space-y-6">
            
            {/* Category Label and Title */}
            <div className="space-y-2">
              <span className="inline-block bg-surface text-primary px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                {product.category?.category_name || "Handcraft"}
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-text leading-tight">
                {product.product_name}
              </h1>

              {/* High-level Rating Summary */}
              <div className="flex items-center space-x-4 py-1">
                <StarRating rating={shop?.seller_rating || 4.5} size={16} />
                <span className="text-xs text-secondary font-medium">
                  ({reviews.length} customer reviews)
                </span>
              </div>
            </div>

            {/* Price and Availability Card */}
            <div className="bg-surface bg-opacity-25 border border-surface border-opacity-50 p-5 rounded-2xl">
              <span className="text-xs text-secondary block font-medium">
                Retail Price
              </span>
              <span className="text-3xl font-bold text-primary">
                LKR {parseFloat(product.price).toLocaleString()}
              </span>
              
              {/* Dynamic Stock Indicator */}
              {product.stock_qty <= 0 ? (
                <span className="block text-xs font-bold text-error mt-2 uppercase tracking-wider">
                  Sold Out
                </span>
              ) : (
                <span className="block text-xs font-semibold text-success mt-2 flex items-center space-x-1">
                  <CheckCircle size={14} />
                  <span>In Stock ({product.stock_qty} pieces available)</span>
                </span>
              )}
            </div>

            {/* Description Paragraph */}
            <div className="space-y-2">
              <h3 className="font-serif font-bold text-lg text-text">
                Product Description
              </h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>

            {/* Technical Specifications / Craft Details Box */}
            <div className="bg-background border border-surface border-opacity-70 rounded-2xl p-5 space-y-4">
              <h3 className="font-serif font-bold text-lg text-text border-b border-surface border-opacity-40 pb-2">
                Craft Details
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-secondary block">
                    Primary Material
                  </span>
                  <span className="font-bold text-text flex items-center space-x-1.5 mt-0.5">
                    <Package size={14} className="text-primary" />
                    <span>{product.material || "Natural / Organic"}</span>
                  </span>
                </div>
                <div>
                  <span className="text-xs text-secondary block">
                    Handmade Time
                  </span>
                  <span className="font-bold text-text flex items-center space-x-1.5 mt-0.5">
                    <Clock size={14} className="text-primary" />
                    <span>{product.handmade_time || "2-3 days"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Call To Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-surface border-opacity-40">
              
              {/* Add to Cart - disabled if out of stock or user is an admin/seller */}
              <button
                onClick={handleAddToCart}
                disabled={
                  product.stock_qty <= 0 || (user && user.role !== "buyer")
                }
                className="flex-1 bg-primary hover:bg-opacity-95 text-background py-4 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center space-x-2"
              >
                <ShoppingBag size={16} />
                <span>Add to Shopping Cart</span>
              </button>

              {/* Add to Compare */}
              <button
                onClick={handleAddToCompare}
                disabled={product.stock_qty <= 0}
                className="border border-secondary text-text hover:bg-surface py-4 px-6 rounded-full text-xs font-bold uppercase tracking-wider transition duration-300 flex items-center justify-center space-x-2"
              >
                <Scale size={16} />
                <span>Compare Craft</span>
              </button>
            </div>
          </div>
        </div>

        {/* --- Middle Section: Artisan / Seller Profile --- */}
        {artisan && (
          <section className="bg-surface bg-opacity-20 border border-surface rounded-3xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8 items-center border-opacity-60">
            <div className="md:col-span-2 space-y-4">
              <span className="bg-accent bg-opacity-25 text-primary text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-accent border-opacity-40">
                Meet the Creator
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-text leading-tight">
                {shop?.shop_name || artisan.full_name}
              </h2>
              <p className="text-xs text-secondary font-medium">
                📍 Based in: {shop?.location || artisan.address || "Sri Lanka"}{" "}
                | 🛠️ Experience: {shop?.experience_years || 5} years
              </p>
              <p className="text-sm text-secondary leading-relaxed">
                {shop?.description ||
                  "Authentic Sri Lankan artisan dedicated to conserving traditional handcraft techniques passed down through generations."}
              </p>
            </div>

            <div className="bg-background border border-surface border-opacity-60 p-6 rounded-2xl text-center space-y-2">
              <span className="text-xs text-secondary block font-medium">
                Creator Rating
              </span>
              <span className="text-4xl font-serif font-black text-primary block">
                {shop?.seller_rating || "4.5"} / 5.0
              </span>
              <div className="flex justify-center py-1">
                <StarRating rating={shop?.seller_rating || 4.5} size={18} />
              </div>
              <span className="inline-block text-[10px] bg-success bg-opacity-15 text-success border border-success border-opacity-35 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                Verified artisan
              </span>
            </div>
          </section>
        )}

        {/* --- Bottom Section: Reviews --- */}
        <section className="space-y-8 pt-8 border-t border-surface border-opacity-50">
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-text">
            Customer Feedback ({reviews.length})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            
            {/* List of Existing Reviews */}
            <div className="space-y-4">
              {reviews.map((rev) => (
                <ReviewCard key={rev.id} review={rev} />
              ))}
              
              {/* Empty state if no reviews */}
              {reviews.length === 0 && (
                <div className="text-center py-12 bg-surface bg-opacity-10 rounded-2xl text-secondary text-sm border border-dashed border-surface">
                  No reviews submitted yet for this product. Be the first to buy
                  and review!
                </div>
              )}
            </div>

            {/* Review Submission Form */}
            <div>
              {/* Security check: Only allow buyers to write reviews */}
              {user && user.role === "buyer" ? (
                <div className="bg-background border border-surface border-opacity-70 p-6 rounded-2xl space-y-4">
                  <h3 className="font-serif font-bold text-lg text-text flex items-center space-x-2">
                    <PenTool size={18} className="text-primary" />
                    <span>Write a Product Review</span>
                  </h3>

                  {/* Feedback banners for the form */}
                  {reviewSuccess && (
                    <div className="bg-success bg-opacity-10 border border-success border-opacity-30 rounded-xl p-3 text-xs text-success font-bold flex items-center space-x-2">
                      <CheckCircle size={16} />
                      <span>{reviewSuccess}</span>
                    </div>
                  )}
                  {reviewError && <ErrorMessage message={reviewError} />}

                  <form onSubmit={handleReviewSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                        Rating (1 to 5 Stars)
                      </label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(parseInt(e.target.value))}
                        className="bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm font-semibold text-text focus:outline-none focus:border-primary transition"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (Excellent)</option>
                        <option value="4">⭐⭐⭐⭐ (Very Good)</option>
                        <option value="3">⭐⭐⭐ (Average)</option>
                        <option value="2">⭐⭐ (Fair)</option>
                        <option value="1">⭐ (Poor)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                        Your Review Comment
                      </label>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        placeholder="Share your experience with the craftsmanship, packaging, and look..."
                        className="w-full bg-surface bg-opacity-30 border border-surface rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:bg-background transition text-text"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reviewLoading}
                      className="w-full bg-primary hover:bg-opacity-95 text-background py-3 rounded-full text-xs font-bold uppercase tracking-wider transition shadow-md"
                    >
                      {reviewLoading ? "Submitting..." : "Submit Feedback"}
                    </button>
                  </form>
                </div>
              ) : (
                /* Fallback state if the user is not logged in or not a buyer */
                <div className="bg-surface bg-opacity-25 border border-surface border-opacity-50 p-6 rounded-2xl text-center space-y-3">
                  <Info size={24} className="mx-auto text-secondary" />
                  <h4 className="font-serif font-bold text-text">
                    Write a Review
                  </h4>
                  <p className="text-xs text-secondary leading-relaxed max-w-xs mx-auto">
                    Only registered buyers logged into their customer account
                    are eligible to post reviews on CraftSphere.
                  </p>
                  <Link
                    to="/login"
                    className="inline-block bg-primary text-background px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-opacity-90 transition mt-2"
                  >
                    Login to Review
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProductDetailPage;
