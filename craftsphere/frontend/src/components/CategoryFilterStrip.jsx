/**
 * @file CategoryFilterStrip.jsx
 * @description Component that renders a horizontal, scrollable strip of category filter buttons.
 */

import React from "react";

/**
 * CategoryFilterStrip Component
 *
 * Displays a list of categories as selectable buttons, including an "All Categories" option.
 * Allows the user to filter items by a specific category.
 *
 * @param {Object} props - The component properties.
 * @param {Array} props.categories - Array of category objects to display.
 * @param {number|null} props.selectedCategory - The ID of the currently selected category, or null if "All" is selected.
 * @param {Function} props.onSelectCategory - Callback function triggered when a category is selected.
 * @returns {JSX.Element} The rendered CategoryFilterStrip component.
 */
const CategoryFilterStrip = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="w-full overflow-x-auto py-3 scrollbar-hide">
      <div className="flex space-x-2.5 px-4 min-w-max">
        {/* 'All Categories' Button */}
        <button
          onClick={() => onSelectCategory(null)}
          className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
            selectedCategory === null
              ? "bg-primary text-background shadow-md" // Active state styling
              : "bg-surface text-text hover:bg-opacity-80" // Inactive state styling
          }`}
        >
          All Categories
        </button>

        {/* Dynamically generated category buttons based on provided categories array */}
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              selectedCategory === category.id
                ? "bg-primary text-background shadow-md" // Active state styling for selected category
                : "bg-surface text-text hover:bg-opacity-80" // Inactive state styling
            }`}
          >
            {category.category_name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilterStrip;
