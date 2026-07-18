import React from "react";
import { Link } from "react-router-dom";
import StarRating from "./StarRating";
import { Scale, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";

const fallbackImage =
  "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&q=80&w=800";

/**
 * Displays a compact product summary with image, pricing, rating, and actions.
 */
const ProductCard = ({ product, onCompareToggle, isCompared }) => {
  const { addToCart } = useCart();
  const image = product.images?.[0]?.image_url || fallbackImage;
  const isOutOfStock = product.stock_qty <= 0;

  // Prevent navigation when the user adds the product to the cart.
  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product.id, 1).then((res) => {
      alert(res.message);
    });
  };

  return (
    <div className="bg-background rounded-2xl border border-surface border-opacity-60 shadow-sm overflow-hidden group hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Product image section */}
      <Link
        to={`/products/${product.id}`}
        className="relative block overflow-hidden aspect-square bg-[#FAF6F1]"
      >
        <img
          src={image}
          alt={product.product_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-background bg-opacity-70 flex items-center justify-center">
            <span className="bg-error text-background px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      {/* Product details and action controls */}
      <div className="p-4 flex flex-col flex-grow">
        <span className="text-xs text-secondary font-semibold uppercase tracking-wider mb-1">
          {product.category?.category_name || "Handcraft"}
        </span>
        <Link to={`/products/${product.id}`}>
          <h3 className="font-serif font-bold text-text group-hover:text-primary transition line-clamp-1 mb-1 text-lg">
            {product.product_name}
          </h3>
        </Link>
        <p className="text-xs text-secondary mb-3 italic">
          By{" "}
          {product.seller?.seller_profile?.shop_name ||
            product.seller?.full_name ||
            "Artisan"}
        </p>

        {/* Rating and material summary */}
        <div className="flex items-center justify-between mb-3 text-xs">
          <StarRating
            rating={product.seller?.seller_profile?.seller_rating || 4.5}
          />
          {product.material && (
            <span className="text-secondary bg-surface bg-opacity-40 px-2 py-0.5 rounded text-[10px] font-medium">
              {product.material}
            </span>
          )}
        </div>

        {/* Price and action buttons */}
        <div className="mt-auto pt-3 border-t border-surface border-opacity-40 flex items-center justify-between">
          <div>
            <span className="text-xs text-secondary block font-medium">
              Price
            </span>
            <span className="font-bold text-primary text-base">
              LKR {parseFloat(product.price).toLocaleString()}
            </span>
          </div>

          <div className="flex items-center space-x-1.5">
            {onCompareToggle && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onCompareToggle(product);
                }}
                className={`p-2 rounded-full border transition duration-300 ${
                  isCompared
                    ? "bg-accent border-accent text-primary"
                    : "border-surface text-secondary hover:text-primary hover:bg-surface"
                }`}
                title="Add to Compare"
              >
                <Scale size={16} />
              </button>
            )}

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="p-2 rounded-full bg-primary text-background hover:bg-opacity-90 disabled:opacity-50 transition duration-300 flex items-center justify-center"
              title="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
