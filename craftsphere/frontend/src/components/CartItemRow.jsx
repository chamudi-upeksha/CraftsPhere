/**
 * @file CartItemRow.jsx
 * @description Component that displays a single cart item, including product details, quantity controls, and removal functionality.
 */

import React from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { resolveImageUrl, handleImageError } from "../utils/imageUrl";

/**
 * CartItemRow Component
 *
 * Renders a row for an individual item inside the shopping cart.
 * Provides interactive controls to adjust the item quantity and to remove the item completely.
 *
 * @param {Object} props - The component properties.
 * @param {Object} props.item - The cart item object containing product and quantity details.
 * @param {Function} props.onUpdateQty - Callback function triggered to change the quantity of the item.
 * @param {Function} props.onRemove - Callback function triggered to remove the item from the cart.
 * @returns {JSX.Element} The rendered cart item row component.
 */
const CartItemRow = ({ item, onUpdateQty, onRemove }) => {
  // Destructure product details and current quantity from the item prop
  const { product, quantity } = item;

  // Extract the first product image, or use a default placeholder if none exists
  const image = resolveImageUrl(product.images?.[0]?.image_url);

  /**
   * Handle decreasing the quantity of the product.
   * Ensures the quantity does not drop below 1.
   */
  const handleMinus = () => {
    if (quantity > 1) {
      onUpdateQty(item.id, quantity - 1);
    }
  };

  /**
   * Handle increasing the quantity of the product.
   * Prevents adding more items than currently available in stock.
   */
  const handlePlus = () => {
    if (quantity < product.stock_qty) {
      onUpdateQty(item.id, quantity + 1);
    } else {
      // Alert the user if the maximum stock is reached
      alert(`Only ${product.stock_qty} items available in stock.`);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-surface border-opacity-60 bg-background rounded-2xl shadow-sm gap-4 transition hover:shadow-md">
      {/* Product Information Block */}
      <div className="flex items-center space-x-4 flex-1">
        <img
          src={image}
          alt={product.product_name}
          onError={handleImageError}
          className="h-16 w-16 rounded-xl object-cover border border-surface border-opacity-50"
        />
        <div>
          <h4 className="font-serif font-bold text-text text-base leading-tight mb-0.5">
            {product.product_name}
          </h4>
          <span className="text-xs text-secondary font-medium block uppercase tracking-wider mb-1">
            {product.category?.category_name || "Handcraft"}
          </span>
          <span className="text-xs text-secondary italic">
            LKR {parseFloat(product.price).toLocaleString()} each
          </span>
        </div>
      </div>

      {/* Quantity Control and Pricing Block */}
      <div className="flex items-center justify-between w-full sm:w-auto gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-surface border-opacity-35">
        {/* Interactive Quantity Controls */}
        <div className="flex items-center space-x-2 bg-surface bg-opacity-40 p-1 rounded-full border border-surface">
          <button
            onClick={handleMinus}
            disabled={quantity <= 1}
            className="p-1 rounded-full text-secondary hover:text-primary hover:bg-background disabled:opacity-30 transition"
          >
            <Minus size={14} />
          </button>

          <span className="w-8 text-center text-sm font-bold text-text">
            {quantity}
          </span>

          <button
            onClick={handlePlus}
            disabled={quantity >= product.stock_qty}
            className="p-1 rounded-full text-secondary hover:text-primary hover:bg-background disabled:opacity-30 transition"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Calculated Subtotal for the Item */}
        <div className="text-right min-w-[100px]">
          <span className="text-xs text-secondary block font-medium">
            Subtotal
          </span>
          <span className="font-bold text-primary text-base">
            LKR {parseFloat(product.price * quantity).toLocaleString()}
          </span>
        </div>

        {/* Delete Item Button */}
        <button
          onClick={() => onRemove(item.id)}
          className="p-2 rounded-full text-error hover:bg-surface hover:bg-opacity-80 transition"
          title="Remove from Cart"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default CartItemRow;
