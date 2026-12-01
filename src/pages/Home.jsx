import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { SettingsContext } from '../context/SettingsContext';
import Spinner from '../components/Spinner';
import RotatingTableHero from '../components/RotatingTableHero';
import SetYourTable from '../components/SetYourTable';
import CraftStrips from '../components/CraftStrips';
import SignatureCreationsStrip from '../components/SignatureCreationsStrip';
import PopularCategoriesSlider from '../components/PopularCategoriesSlider';
import PrepToPlateWipe from '../components/PrepToPlateWipe';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/fallbackMenu';
import { Coffee, Heart, Compass } from 'lucide-react';

export default function Home() {
  const { settings } = useContext(SettingsContext);
  const [allCategories, setAllCategories] = useState([]);
  const [popularCategories, setPopularCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [diskProducts, setDiskProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, prodRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products'),
        ]);

        const cats = catRes.success && catRes.categories?.length ? catRes.categories : FALLBACK_CATEGORIES;
        const prods = prodRes.success && prodRes.products?.length ? prodRes.products : FALLBACK_PRODUCTS;

        setAllCategories(cats);
        setAllProducts(prods);

        let popCats = [];
        if (settings?.popularCategoryIds?.length) {
          const popIds = settings.popularCategoryIds.map(Number);
          popCats = popIds.map((id) => cats.find((c) => Number(c.id) === id)).filter(Boolean);
        }
        setPopularCategories(popCats.length > 0 ? popCats : cats.slice(0, 4));

        let sigProds = [];
        if (settings?.signatureProductIds?.length) {
          const sigIds = settings.signatureProductIds.map(Number);
          sigProds = prods.filter((p) => sigIds.includes(Number(p.id)));
        }
        const finalSig = sigProds.length > 0 ? sigProds : prods.slice(0, 8);
        setFeaturedProducts(finalSig);

        let diskProds = [];
        if (settings?.diskProductIds?.length) {
          const dIds = settings.diskProductIds.map(Number);
          diskProds = dIds.map((id) => prods.find((p) => Number(p.id) === id)).filter(Boolean);
        }
        setDiskProducts(diskProds.length > 0 ? diskProds : finalSig);
      } catch (err) {
        console.warn('API error, falling back to mock data:', err);
        setAllCategories(FALLBACK_CATEGORIES);
        setPopularCategories(FALLBACK_CATEGORIES.slice(0, 4));
        setAllProducts(FALLBACK_PRODUCTS);
        setFeaturedProducts(FALLBACK_PRODUCTS);
        setDiskProducts(FALLBACK_PRODUCTS);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 10000);
    const onFocus = () => fetchData();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [settings]);

  if (loading) return <Spinner fullPage />;

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Interactive Rotating Signature Table Hero */}
      <RotatingTableHero dishes={diskProducts} tickerDishes={allProducts} />

      {/* 2. Interactive Set Your Own Table Builder */}
      <SetYourTable categories={allCategories} products={allProducts} />

      {/* 3. Expanding Craft & Space Strips (Inside Our Kitchen) */}
      <CraftStrips strips={settings?.kitchenStrips?.length ? settings.kitchenStrips : undefined} />

      {/* 4. Popular Categories Banner Slider */}
      <PopularCategoriesSlider categories={popularCategories} />

      {/* 5. Signature Creations Auto-Scrolling Strip */}
      <SignatureCreationsStrip products={featuredProducts} />

      {/* 6. Prep-to-Plate Split Wipe Comparison */}
      <PrepToPlateWipe />

      {/* 6. Community Promo Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-fade-in">
        <div className="rounded-3xl overflow-hidden bg-primary/10 border border-primary/20 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-lg">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-cafeDark">
              {settings?.homeCommunityTitle || 'Join the 1312 Community'}
            </h3>
            <p className="text-sm text-cafeDark/70 leading-relaxed">
              {settings?.homeCommunityDescription ||
                'We brew artisanal coffee and curate fresh culinary snacks with one simple mission: providing a clean, aesthetic, and welcoming space for creators, thinkers, and coffee connoisseurs.'}
            </p>
            <div className="flex items-center gap-6 text-xs font-semibold text-cafeDark/60 pt-2">
              <div className="flex items-center gap-1"><Coffee className="h-4 w-4 text-primary" /> Local Roasts</div>
              <div className="flex items-center gap-1"><Heart className="h-4 w-4 text-primary" /> Made with Care</div>
              <div className="flex items-center gap-1"><Compass className="h-4 w-4 text-primary" /> Daily Vibes</div>
            </div>
          </div>
          <div className="w-full md:w-auto shrink-0">
            <Link
              to="/about"
              className="inline-flex h-12 w-full md:w-auto items-center justify-center rounded-2xl bg-cafeDark px-8 text-sm font-semibold text-background hover:bg-primary hover:text-cafeDark transition-all"
            >
              Discover More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
