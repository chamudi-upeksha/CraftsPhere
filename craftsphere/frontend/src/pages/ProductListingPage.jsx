import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryFilterStrip from '../components/CategoryFilterStrip';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { SlidersHorizontal, Scale, X } from 'lucide-react';

const ProductListingPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search parameters
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchVal, setSearchVal] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category_id') ? parseInt(searchParams.get('category_id')) : null);
  const [sortVal, setSortVal] = useState(searchParams.get('sort') || 'newest');
  
  // Comparison
  const [comparedProducts, setComparedProducts] = useState([]);
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchVal) params.search = searchVal;
      if (selectedCategory) params.category_id = selectedCategory;
      if (sortVal) params.sort = sortVal;

      const res = await api.get('/products', { params });
      if (res.data.success) {
        setProducts(res.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch products matching the filters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success) setCategories(res.data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCats();
  }, []);

  useEffect(() => {
    fetchProducts();
    // Sync URL search params
    const newParams = {};
    if (searchVal) newParams.search = searchVal;
    if (selectedCategory) newParams.category_id = selectedCategory;
    if (sortVal) newParams.sort = sortVal;
    setSearchParams(newParams);
  }, [selectedCategory, sortVal]);

  const handleSearchSubmit = () => {
    fetchProducts();
    const newParams = {};
    if (searchVal) newParams.search = searchVal;
    if (selectedCategory) newParams.category_id = selectedCategory;
    if (sortVal) newParams.sort = sortVal;
    setSearchParams(newParams);
  };

  const handleCompareToggle = (product) => {
    setComparedProducts(prev => {
      const exists = prev.find(p => p.id === product.id);
      if (exists) {
        return prev.filter(p => p.id !== product.id);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 products at a time.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const handleGoToCompare = () => {
    const ids = comparedProducts.map(p => p.id).join(',');
    navigate(`/compare?ids=${ids}`);
  };

  return (
    <div className="bg-background min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Title and Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-6 border-b border-surface border-opacity-40">
          <div>
            <h1 className="text-3xl font-serif font-bold text-text">Browse Handcrafts</h1>
            <p className="text-xs text-secondary mt-1">Discover unique, high-quality Sri Lankan items.</p>
          </div>
          
          <SearchBar 
            value={searchVal}
            onChange={setSearchVal}
            onSubmit={handleSearchSubmit}
          />
        </div>

        {/* Filters and Sorting Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface bg-opacity-20 p-4 rounded-2xl border border-surface border-opacity-40">
          <div className="w-full sm:w-auto">
            <CategoryFilterStrip 
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>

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

        {error && <ErrorMessage message={error} />}

        {/* Products Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <ProductCard 
                key={product.id}
                product={product}
                onCompareToggle={handleCompareToggle}
                isCompared={comparedProducts.some(p => p.id === product.id)}
              />
            ))}
            {products.length === 0 && (
              <div className="col-span-full text-center py-16 text-secondary bg-surface bg-opacity-10 rounded-2xl border border-dashed border-surface">
                No products found matching your search.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Floating Comparison Drawer */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-6 left-6 z-45 bg-background border border-surface rounded-2xl shadow-2xl p-4 max-w-sm w-full border-opacity-80 animate-slide-up">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-serif font-bold text-primary flex items-center space-x-1.5">
              <Scale size={16} />
              <span>Compare Crafts ({comparedProducts.length}/3)</span>
            </h4>
            <button 
              onClick={() => setComparedProducts([])}
              className="text-xs text-secondary hover:text-error transition font-bold"
            >
              Clear
            </button>
          </div>
          
          <div className="grid grid-cols-3 gap-2 mb-4">
            {comparedProducts.map(p => (
              <div key={p.id} className="relative rounded-lg overflow-hidden border border-surface bg-[#FAF6F1] aspect-square">
                <img 
                  src={p.images?.[0]?.image_url} 
                  alt={p.product_name} 
                  className="w-full h-full object-cover" 
                />
                <button
                  onClick={() => handleCompareToggle(p)}
                  className="absolute top-1 right-1 bg-error text-background rounded-full p-0.5 hover:bg-opacity-90 transition"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>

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
