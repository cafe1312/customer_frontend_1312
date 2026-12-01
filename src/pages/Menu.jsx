import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import MenuBook from '../components/MenuBook';
import Spinner from '../components/Spinner';
import { CartContext } from '../context/CartContext';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/fallbackMenu';
import { Search, ShoppingBag, ArrowRight, LayoutGrid, BookOpen } from 'lucide-react';

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('ALL'); // ALL, VEG, NONVEG
  const [viewMode, setViewMode] = useState('book'); // 'book' | 'grid'
  
  const { cartCount, cartTotal } = useContext(CartContext);
  
  // Read category filter from URL params
  const activeCategoryId = searchParams.get('category');

  useEffect(() => {
    async function loadMenu() {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products')
        ]);
        
        if (catRes.success && catRes.categories?.length) {
          setCategories(catRes.categories);
        } else {
          setCategories(FALLBACK_CATEGORIES);
        }

        if (prodRes.success && prodRes.products?.length) {
          setProducts(prodRes.products);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
      } catch (err) {
        console.warn('API error loading menu, using seeds:', err);
        setCategories(FALLBACK_CATEGORIES);
        setProducts(FALLBACK_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
    const interval = setInterval(loadMenu, 10000);
    const onFocus = () => loadMenu();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const handleCategorySelect = (id) => {
    if (activeCategoryId === String(id)) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', id);
    }
    setSearchParams(searchParams);
  };

  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeCategoryId
      ? String(product.categoryId) === String(activeCategoryId)
      : true;
    const matchesSearch = searchQuery
      ? product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))
      : true;
    const matchesDiet = dietaryPreference === 'ALL'
      ? true
      : dietaryPreference === 'VEG'
      ? product.isVeg === true
      : product.isVeg === false;
    return matchesCategory && matchesSearch && matchesDiet;
  });

  if (loading) return <Spinner fullPage />;

  return (
    <div className="pb-24 pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page title & Search bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-primary/10 pb-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-cafeDark">1312 Artisanal Menu</h1>
            <p className="text-sm text-cafeDark/50 mt-1">Fresh ingredients, roasted daily, handcrafted with love.</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="inline-flex rounded-2xl border border-primary/20 bg-background p-1 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('book')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  viewMode === 'book' ? 'bg-cafeDark text-background' : 'text-cafeDark/60 hover:text-cafeDark'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Menu Book
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  viewMode === 'grid' ? 'bg-cafeDark text-background' : 'text-cafeDark/60 hover:text-cafeDark'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Grid
              </button>
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search coffee, burger, sweets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 pl-11 pr-4 bg-background border border-primary/20 rounded-2xl text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder:text-cafeDark/30"
              />
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-cafeDark/30" />
            </div>
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide">
          <button
            onClick={() => {
              searchParams.delete('category');
              setSearchParams(searchParams);
            }}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
              !activeCategoryId
                ? 'bg-primary text-cafeDark border-primary'
                : 'bg-background text-cafeDark/70 border-primary/10 hover:border-primary/30'
            }`}
          >
            All Items
          </button>
          {categories.map((category) => {
            const isAvailable = !category.availableFrom || !category.availableTo || (() => {
              const now = new Date();
              const currentVal = now.getHours() * 60 + now.getMinutes();
              const parseMin = (t) => {
                if (!t) return 0;
                const p = t.split(':');
                return p.length >= 2 ? parseInt(p[0]) * 60 + parseInt(p[1]) : 0;
              };
              const fromVal = parseMin(category.availableFrom);
              const toVal = parseMin(category.availableTo);
              return fromVal <= toVal 
                ? (currentVal >= fromVal && currentVal <= toVal)
                : (currentVal >= fromVal || currentVal <= toVal);
            })();

            return (
              <button
                key={category.id}
                onClick={() => handleCategorySelect(category.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  String(activeCategoryId) === String(category.id)
                    ? 'bg-primary text-cafeDark border-primary shadow-sm'
                    : isAvailable
                    ? 'bg-background text-cafeDark/70 border-primary/10 hover:border-primary/30'
                    : 'bg-cafeDark/5 text-cafeDark/35 border-primary/5 hover:border-primary/10'
                }`}
              >
                {category.name} {!isAvailable && '(Closed)'}
              </button>
            );
          })}
        </div>

        {/* Dietary preference filter buttons */}
        <div className="flex gap-2.5 pb-2 border-b border-primary/5 animate-fade-in">
          <button
            onClick={() => setDietaryPreference('ALL')}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
              dietaryPreference === 'ALL'
                ? 'bg-cafeDark text-background border-cafeDark shadow-sm'
                : 'bg-background text-cafeDark/60 border-primary/10 hover:border-primary/20'
            }`}
          >
            All Eats
          </button>
          <button
            onClick={() => setDietaryPreference('VEG')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
              dietaryPreference === 'VEG'
                ? 'bg-green-600 text-white border-green-600 shadow-sm'
                : 'bg-background text-green-600 border-green-200 hover:bg-green-50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-green-600 border border-white shrink-0"></span>
            Veg Only
          </button>
          <button
            onClick={() => setDietaryPreference('NONVEG')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold transition-all border ${
              dietaryPreference === 'NONVEG'
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-background text-red-650 border-red-200 hover:bg-red-50'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-white shrink-0"></span>
            Non-Veg Only
          </button>
        </div>

        {/* Products Grid or Menu Book */}
        {viewMode === 'book' ? (
          <MenuBook categories={categories} products={filteredProducts} />
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-primary/5 rounded-3xl border border-dashed border-primary/20">
            <p className="text-sm font-semibold text-cafeDark/50">No items match your search/filters.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                searchParams.delete('category');
                setSearchParams(searchParams);
              }}
              className="text-xs font-bold text-primary mt-2 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Sticky Bottom Cart Bar for Mobile Devices */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 p-4 bg-background/80 backdrop-blur-md border-t border-primary/10 md:hidden animate-fade-in">
          <Link
            to="/cart"
            className="flex items-center justify-between h-12 w-full bg-primary text-cafeDark rounded-2xl px-6 font-semibold shadow-lg shadow-primary/20 hover:bg-cafeDark hover:text-primary transition-all duration-300"
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-cafeDark text-[8px] font-bold text-primary">
                  {cartCount}
                </span>
              </div>
              <span>View Cart</span>
            </div>
            <div className="flex items-center gap-1">
              <span>₹{cartTotal.toFixed(2)}</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
