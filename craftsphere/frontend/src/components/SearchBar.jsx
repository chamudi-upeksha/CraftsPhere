import React from 'react';
import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, onSubmit, placeholder = "Search handcrafted items..." }) => {
  const handleClear = () => {
    onChange('');
  };

  return (
    <form 
      onSubmit={(e) => {
        e.preventDefault();
        if (onSubmit) onSubmit();
      }}
      className="relative flex items-center w-full max-w-lg shadow-sm border border-surface border-opacity-70 rounded-full bg-background overflow-hidden"
    >
      <div className="pl-4 text-secondary">
        <Search size={18} />
      </div>
      
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 text-sm bg-transparent focus:outline-none text-text placeholder-secondary placeholder-opacity-70"
      />
      
      {value && (
        <button
          type="button"
          onClick={handleClear}
          className="p-1 mr-2 text-secondary hover:text-primary transition"
        >
          <X size={16} />
        </button>
      )}

      <button
        type="submit"
        className="bg-primary hover:bg-opacity-95 text-background px-5 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-r-full transition duration-300"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
