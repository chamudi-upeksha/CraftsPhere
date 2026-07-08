import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import CategoryFilterStrip from '../components/CategoryFilterStrip';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import AboutUs from '../components/AboutUs';
import Gallery from '../components/Gallery';
import ReviewsSection from '../components/ReviewsSection';
import ContactUs from '../components/ContactUs';
import Footer from '../components/Footer';
import { Scale, ArrowRight, Star, ShoppingBag, ShieldCheck, X } from 'lucide-react';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Comparison states
  const [comparedProducts, setComparedProducts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const catRes = await api.get('/categories');
        const prodRes = await api.get('/products');
        
        if (catRes.data.success) setCategories(catRes.data.data);
        if (prodRes.data.success) setProducts(prodRes.data.data);
      } catch (err) {
        console.error("Error fetching homepage data", err);
        setError('Failed to load marketplace catalog.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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

  const filteredProducts = selectedCategory
    ? products.filter(p => p.category_id === selectedCategory)
    : products;

  return (
    <div id="top" className="bg-background min-h-screen">
      {/* Hero Banner */}
      <header className="relative bg-surface bg-opacity-35 py-20 px-4 overflow-hidden border-b border-surface border-opacity-40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-block bg-accent bg-opacity-20 text-[#7D561A] text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full border border-accent border-opacity-30">
              100% Authentic Handcrafts
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black text-text leading-tight tracking-tight">
              Sri Lankan Heritage, <br />
              <span className="text-primary">Crafted by Hand.</span>
            </h1>
            <p className="text-secondary text-sm sm:text-base max-w-md leading-relaxed">
              Support local artisans across Sri Lanka. Discover unique, premium clay pottery, traditional masks, brassware, batik garments, and natural reed weaving.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <Link 
                to="/products" 
                className="bg-primary hover:bg-opacity-95 text-background px-8 py-4 rounded-full text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition duration-300 inline-flex items-center justify-center space-x-2"
              >
                <span>Shop Catalog</span>
                <ArrowRight size={16} />
              </Link>
              <Link 
                to="/register" 
                className="border border-secondary text-text hover:bg-surface px-8 py-4 rounded-full text-xs font-bold uppercase tracking-wider transition duration-300 inline-flex items-center justify-center"
              >
                Become a Seller
              </Link>
            </div>
          </div>
          
          <div className="relative flex justify-center">
            <div className="w-80 h-80 sm:w-96 sm:h-96 rounded-full overflow-hidden border-4 border-background shadow-2xl relative z-10">
              <img 
                src="/lion.jpeg" 
                alt="Sri Lankan Artisan Mask" 
                className="w-full h-full object-cover transform hover:scale-105 transition-all duration-500"
              />
            </div>
            {/* Background elements */}
            <div className="absolute -top-4 -left-4 w-40 h-40 rounded-full bg-accent bg-opacity-20 blur-xl"></div>
            <div className="absolute -bottom-4 -right-4 w-48 h-48 rounded-full bg-secondary bg-opacity-20 blur-xl"></div>
          </div>
        </div>
      </header>

      {/* Selling Highlights */}
      <section className="py-12 bg-background border-b border-surface border-opacity-30">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="flex items-start space-x-4">
            <div className="bg-surface p-3 rounded-2xl text-primary border border-surface">
              <Star size={24} className="fill-current text-primary" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-text">Premium Quality</h3>
              <p className="text-xs text-secondary mt-1">Directly sourced, curated pieces of high cultural values and master skill.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-surface p-3 rounded-2xl text-primary border border-surface">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-text">Cash on Delivery</h3>
              <p className="text-xs text-secondary mt-1">Convenient COD island-wide delivery on all orders for secure buying.</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-surface p-3 rounded-2xl text-primary border border-surface">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-text">Empowering Artisans</h3>
              <p className="text-xs text-secondary mt-1">100% of product values go directly to rural Sri Lankan families and artists.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Product Grid */}
      <main className="max-w-7xl mx-auto px-4 py-16 space-y-12">
        <div className="text-center max-w-xl mx-auto space-y-3">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-text">Explore Handcrafted Collections</h2>
          <p className="text-xs sm:text-sm text-secondary">
            Filter by authentic Sri Lankan handcraft categories and support home-based traditional cottage industries.
          </p>
        </div>

        {/* Category Filter Strip */}
        <CategoryFilterStrip 
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {error && <ErrorMessage message={error} />}

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="flex overflow-x-auto overflow-y-hidden snap-x flex-nowrap gap-6 pb-8 hide-scroll-bar">
            {filteredProducts.map(product => (
              <div key={product.id} className="min-w-[280px] w-[280px] sm:min-w-[320px] sm:w-[320px] snap-center shrink-0">
                <ProductCard 
                  product={product}
                  onCompareToggle={handleCompareToggle}
                  isCompared={comparedProducts.some(p => p.id === product.id)}
                />
              </div>
            ))}
            {filteredProducts.length === 0 && (
              <div className="w-full text-center py-12 text-secondary">
                No active products found in this category.
              </div>
            )}
          </div>
        )}
      </main>

      <div id="about"><AboutUs /></div>
      <div id="gallery"><Gallery /></div>
      <div id="reviews"><ReviewsSection /></div>
      <div id="contact"><ContactUs /></div>
      <Footer />

      {/* Floating Comparison Drawer */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-6 left-6 z-40 bg-background border border-surface rounded-2xl shadow-2xl p-4 max-w-sm w-full border-opacity-80 animate-slide-up">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-serif font-bold text-primary flex items-center space-x-1.5">
              <Scale size={16} />
              <span>Compare Crafts ({comparedProducts.length}/3)</span>
            </h4>
            <button 
              onClick={() => setComparedProducts([])}
              className="text-xs text-secondary hover:text-error transition font-bold"
            >
              Clear All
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
                  title="Remove"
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

export default HomePage;
