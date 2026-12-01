import React, { useState, useRef, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Plus, UtensilsCrossed } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import woodenDisk from '../assets/wooden-disk.jpg';
import diskLogoBlack from '../assets/disk-logo-black.jpg';

function ProgressiveDishImage({ src, alt, className }) {
  const [activeSrc, setActiveSrc] = useState(src || '');
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    if (!src) {
      setFailed(true);
      return;
    }
    setFailed(false);
    let cancelled = false;
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode()
        .then(() => {
          if (!cancelled) setActiveSrc(src);
        })
        .catch(() => {
          if (!cancelled) setActiveSrc(src);
        });
    } else {
      setActiveSrc(src);
    }
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (failed || !activeSrc) {
    return (
      <div className={`flex items-center justify-center bg-[#EFECE3] text-cafeDark/70 font-serif font-bold text-3xl ${className}`}>
        {alt ? alt.charAt(0).toUpperCase() : <UtensilsCrossed className="h-8 w-8" />}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

const FALLBACK_TICKER_DISHES = [
  'MINTY MOJITO · ₹59',
  'OREO SHAKE · ₹99',
  'CHICKEN MEAL · ₹199',
  'CHEESY FRIES · ₹139',
  'PANEER KURKURE MOMOS · ₹179',
  'BOMBAY MASALA SANDWICH · ₹119',
  'PANEER TIKKA PIZZA · ₹199',
  'JUMBO CHICKEN BURGER · ₹179',
  'CHICKEN POPCORN · ₹119',
  'FAMILY BUCKET · ₹899',
  'CLASSIC CHICKEN SHAWARMA · ₹69',
];

export default function RotatingTableHero({ dishes = [], tickerDishes = [] }) {
  const { addToCart } = useContext(CartContext);
  const items = dishes.slice(0, 8);
  const count = items.length || 1;
  const stepAngle = 360 / count;

  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartRef = useRef(null);

  const activeDish = items[activeIndex] || items[0];

  const marqueeSource = tickerDishes.length > 0 ? tickerDishes : items;
  const marqueeLabels = marqueeSource.length > 0
    ? marqueeSource.slice(0, 18).map((d) => `${d.name.toUpperCase()} · ₹${Number(d.price).toFixed(0)}`)
    : FALLBACK_TICKER_DISHES;

  const goTo = (nextIdx) => {
    const wrapped = ((nextIdx % count) + count) % count;
    setActiveIndex(wrapped);
    setDragOffset(0);
  };

  const handlePointerDown = (e) => {
    dragStartRef.current = { x: e.clientX };
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    setDragOffset(dx * 0.22);
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current) return;
    if (Math.abs(dragOffset) > 10) {
      const steps = Math.round(dragOffset / stepAngle) || (dragOffset > 0 ? 1 : -1);
      goTo(activeIndex - steps);
    } else {
      setDragOffset(0);
    }
    dragStartRef.current = null;
  };

  // Spotlight angle is ~205deg (upper-left arc of the oversized bottom-right table)
  const SPOTLIGHT_DEG = 205;
  const orbitOffset = SPOTLIGHT_DEG - activeIndex * stepAngle + dragOffset;

  // Split dish name into two dramatic lines when possible
  const nameWords = (activeDish?.name || '1312 Signature').trim().split(/\s+/);
  const splitIdx = nameWords.length > 1 ? Math.ceil(nameWords.length / 2) : 1;
  const titleLine1 = nameWords.slice(0, splitIdx).join(' ');
  const titleLine2 = nameWords.slice(splitIdx).join(' ');

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#171A13] via-[#1E2219] to-[#262C20] text-background select-none">
      {/* Main Hero Canvas */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 lg:py-20 min-h-[600px] lg:min-h-[680px] flex flex-col lg:flex-row items-center">
        {/* Left Editorial Column */}
        <div className="relative z-20 w-full lg:w-[46%] space-y-6">
          {activeDish && (
            <>
              <div className="min-h-[138px] sm:min-h-[174px] lg:min-h-[196px] flex flex-col justify-center">
                <h1 className="font-sans text-4xl sm:text-5xl lg:text-[4rem] font-black uppercase tracking-tight leading-[0.96]">
                  <span className="block text-background">{titleLine1}</span>
                  {titleLine2 && <span className="block text-primary">{titleLine2}</span>}
                </h1>
              </div>

              <div className="min-h-[44px] sm:min-h-[48px]">
                {activeDish.description && (
                  <p className="max-w-md text-sm sm:text-base text-background/70 font-light leading-relaxed line-clamp-2">
                    {activeDish.description}
                  </p>
                )}
              </div>

              {/* Price + Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="flex items-center gap-2.5">
                  <span
                    title={activeDish.isVeg !== false ? 'Vegetarian' : 'Non-Vegetarian'}
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${activeDish.isVeg !== false ? 'border-emerald-400' : 'border-rose-400'
                      }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${activeDish.isVeg !== false ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                    />
                  </span>
                  <span className="text-3xl font-black tracking-tight text-background">
                    ₹{Number(activeDish.price).toFixed(0)}
                  </span>
                </div>

                <Link
                  to={`/product/${activeDish.id}`}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-background px-6 text-xs font-bold uppercase tracking-wider text-cafeDark hover:bg-primary transition-colors shadow-lg"
                >
                  View the Dish
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => addToCart(activeDish, 1)}
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-primary/40 bg-primary/15 px-5 text-xs font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-cafeDark transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              {/* Navigation Arrows + Segmented Progress */}
              <div className="flex items-center gap-4 pt-3">
                <button
                  type="button"
                  aria-label="Previous signature dish"
                  onClick={() => goTo(activeIndex - 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-background/25 text-background hover:border-primary hover:text-primary transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-1.5">
                  {items.map((d, idx) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-label={`Jump to ${d.name}`}
                      onClick={() => goTo(idx)}
                      className={`h-1 rounded-full transition-all duration-300 ${idx === activeIndex
                        ? 'w-7 bg-primary'
                        : 'w-2.5 bg-background/25 hover:bg-background/50'
                        }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  aria-label="Next signature dish"
                  onClick={() => goTo(activeIndex + 1)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-background/25 text-background hover:border-primary hover:text-primary transition-colors"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Mobile/Tablet Rotating Wooden Disk with Stationary Black Center Logo */}
        <div className="lg:hidden mt-10 w-full flex justify-center">
          <div
            className="relative w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] cursor-grab active:cursor-grabbing touch-pan-y"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
          >
            {/* Stationary Black Center Logo */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-full overflow-hidden border-2 border-[#EAE2D3] shadow-2xl bg-black">
                <img src={diskLogoBlack} alt="1312 Cafe" className="h-full w-full object-cover scale-[1.18]" draggable={false} />
              </div>
            </div>

            <div
              className={`relative w-full h-full rounded-full shadow-2xl ${dragOffset === 0 ? 'transition-transform duration-700 ease-out' : ''
                }`}
              style={{ transform: `rotate(${orbitOffset}deg)` }}
            >
              <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                <img
                  src={woodenDisk}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover scale-[1.09]"
                  draggable={false}
                />
              </div>

              {items.map((dish, idx) => {
                const angleRad = (idx * stepAngle * Math.PI) / 180;
                const radiusPct = 36;
                const leftPct = 50 + radiusPct * Math.cos(angleRad);
                const topPct = 50 + radiusPct * Math.sin(angleRad);
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none"
                    style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  >
                    <div
                      className={`rounded-full overflow-hidden border-[3px] shadow-lg bg-[#EFE7E2] ${dragOffset === 0 ? 'transition-all duration-700 ease-out' : ''
                        } ${isActive
                          ? 'w-24 h-24 border-[#FEFFFB] ring-4 ring-[#1E2219]/35 scale-110'
                          : 'w-14 h-14 border-[#EAE2D3] opacity-90'
                        }`}
                      style={{ transform: `rotate(${-orbitOffset}deg)` }}
                    >
                      <ProgressiveDishImage src={dish.image} alt={dish.name} className="h-full w-full object-cover" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Oversized Rotating Wooden Disk with Stationary Black Center Logo */}
      <div
        className="hidden lg:block absolute -right-[280px] xl:-right-[260px] -bottom-[360px] xl:-bottom-[380px] w-[940px] h-[940px] xl:w-[1060px] xl:h-[1060px] z-10 cursor-grab active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Stationary Black Center Logo */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className="h-48 w-48 xl:h-56 xl:w-56 rounded-full overflow-hidden border-[4px] border-[#EAE2D3] shadow-2xl bg-black">
            <img src={diskLogoBlack} alt="1312 Cafe" className="h-full w-full object-cover scale-[1.18]" draggable={false} />
          </div>
        </div>

        <div
          className={`relative w-full h-full rounded-full shadow-[0_25px_80px_rgba(0,0,0,0.55)] ${dragOffset === 0 ? 'transition-transform duration-700 ease-out' : ''
            }`}
          style={{ transform: `rotate(${orbitOffset}deg)` }}
        >
          <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
            <img
              src={woodenDisk}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover scale-[1.09]"
              draggable={false}
            />
          </div>

          {/* Dishes placed in a ring */}
          {items.map((dish, idx) => {
            const angleRad = (idx * stepAngle * Math.PI) / 180;
            const radiusPct = 36;
            const leftPct = 50 + radiusPct * Math.cos(angleRad);
            const topPct = 50 + radiusPct * Math.sin(angleRad);
            const isActive = idx === activeIndex;

            return (
              <button
                key={dish.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Select ${dish.name}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none group"
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              >
                {isActive && (
                  <span
                    className="pointer-events-none absolute -inset-4 rounded-full border-[5px] border-[#FEFFFB]/65 ring-4 ring-[#1E2219]/30"
                    aria-hidden="true"
                  />
                )}
                <div
                  className={`relative rounded-full overflow-hidden border-4 shadow-2xl bg-[#EFE7E2] ${dragOffset === 0 ? 'transition-all duration-700 ease-out' : ''
                    } ${isActive
                      ? 'w-48 h-48 xl:w-56 xl:h-56 border-[#FEFFFB] scale-105'
                      : 'w-32 h-32 xl:w-36 xl:h-36 border-[#EAE2D3]/95 opacity-95 hover:opacity-100 hover:scale-105'
                    }`}
                  style={{ transform: `rotate(${-orbitOffset}deg)` }}
                >
                  <ProgressiveDishImage
                    src={dish.image}
                    alt={dish.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Announcement Ticker Strip */}
      <div className="relative z-20 w-full bg-primary text-cafeDark py-2.5 overflow-hidden border-t border-cafeDark/10">
        <div className="animate-marquee flex items-center gap-8 text-[11px] font-bold uppercase tracking-[0.2em]">
          {[...marqueeLabels, ...marqueeLabels].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-cafeDark/50">✦</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
