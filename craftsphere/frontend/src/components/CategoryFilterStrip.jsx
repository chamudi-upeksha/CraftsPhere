import React from 'react';

const CategoryFilterStrip = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <div className="w-full overflow-x-auto py-3 scrollbar-hide">
      <div className="flex space-x-2.5 px-4 min-w-max">
        {/* 'All' category button */}
        <button
          onClick={() => onSelectCategory(null)}
          className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
            selectedCategory === null
              ? 'bg-primary text-background shadow-md'
              : 'bg-surface text-text hover:bg-opacity-80'
          }`}
        >
          All Categories
        </button>

        {/* Dynamic categories */}
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
              selectedCategory === category.id
                ? 'bg-primary text-background shadow-md'
                : 'bg-surface text-text hover:bg-opacity-80'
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
