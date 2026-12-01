import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const FALLBACK_CAT_IMG = '/menu/meals.jpg';

export default function PopularCategoriesSlider({ categories = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = categories.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeCat = categories[safeIndex];

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 4500);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (!activeCat) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="flex items-end justify-between mb-6">
        <div>
          <span className="text-xs font-bold text-primary tracking-widest uppercase">Browse menu</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1 text-cafeDark">Popular Categories</h2>
        </div>
        <Link
          to="/menu"
          className="flex items-center gap-1 text-sm font-semibold text-primary hover:text-cafeDark transition-colors"
        >
          Full Menu <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Rounded Banner Slider Card */}
      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className="relative overflow-hidden rounded-[28px] text-background shadow-2xl border border-primary/20 px-6 sm:px-14 py-10 sm:py-12 min-h-[300px] sm:min-h-[330px] flex items-center"
          style={{
            backgroundColor: '#1E2219',
            backgroundImage:
              'repeating-conic-gradient(from 0deg at 72% 50%, rgba(155,181,120,0.06) 0deg 10deg, transparent 10deg 20deg), linear-gradient(135deg, #171A13 0%, #1E2219 55%, #2B3323 100%)',
          }}
        >
          <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="md:col-span-7 space-y-4 text-center md:text-left z-10">
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-background/60">
                1312 Cafe · Category Spotlight
              </div>

              <p className="font-serif italic text-xl sm:text-2xl text-primary font-semibold -mb-2">
                Handcrafted Daily
              </p>

              <h3 className="font-sans text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-none text-background">
                {activeCat.name}
              </h3>

              <p className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-primary">
                Freshly Prepared · Dine-In &amp; Delivery
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4">
                <Link
                  to={`/menu?category=${activeCat.id}`}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-7 text-xs font-extrabold uppercase tracking-wider text-cafeDark hover:bg-background transition-colors shadow-lg shadow-primary/20"
                >
                  Order Now
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="text-xs font-semibold text-background/60">
                  {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Right Circular Category Plate + Dashed Ring + Stamp Badge */}
            <div className="md:col-span-5 flex items-center justify-center relative">
              <div className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
                {/* Dashed Orbit Ring */}
                <div className="absolute inset-0 rounded-full border border-dashed border-background/25 pointer-events-none" />

                {/* Circular Category Dish Photo */}
                <div className="w-44 h-44 sm:w-56 sm:h-56 rounded-full overflow-hidden border-4 border-[#EAE2D3] shadow-2xl bg-cafeDark">
                  <img
                    src={activeCat.image || FALLBACK_CAT_IMG}
                    alt={activeCat.name}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_CAT_IMG;
                    }}
                  />
                </div>

                {/* Circular Stamp Badge */}
                <div className="absolute -top-2 -right-2 sm:top-0 sm:-right-4 h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-cafeDark/95 border-2 border-dashed border-primary flex flex-col items-center justify-center text-center shadow-xl rotate-12">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-background/70">Fresh</span>
                  <span className="text-xs sm:text-sm font-black text-primary leading-tight">100%</span>
                  <span className="text-[8px] font-bold uppercase tracking-widest text-background/70">Cafe</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Left / Right Slider Arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous category"
              onClick={goPrev}
              className="absolute left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-cafeDark shadow-lg border border-cafeDark/10 hover:bg-primary transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next category"
              onClick={goNext}
              className="absolute right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white text-cafeDark shadow-lg border border-cafeDark/10 hover:bg-primary transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Pagination Dots */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              aria-label={`Show ${cat.name}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === safeIndex ? 'w-7 bg-cafeDark' : 'w-2 bg-cafeDark/25 hover:bg-cafeDark/50'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
