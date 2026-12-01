import React, { useState, useEffect, useRef } from 'react';
import { CRAFT_STRIPS } from '../data/fallbackMenu';

export default function CraftStrips({ strips = CRAFT_STRIPS }) {
  const [activeId, setActiveId] = useState(strips[0]?.id);
  const stripRefs = useRef({});
  const tapLockScrollYRef = useRef(null);

  const handleTap = (id) => {
    setActiveId(id);
    tapLockScrollYRef.current = window.scrollY;
  };

  // Mobile scroll-driven opening with tap-wins-over-scroll arbitration
  useEffect(() => {
    let rafId = null;

    const onScroll = () => {
      if (window.innerWidth >= 768) return; // Desktop uses hover
      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (tapLockScrollYRef.current !== null) {
          const delta = Math.abs(window.scrollY - tapLockScrollYRef.current);
          if (delta < window.innerHeight / 3) return;
          tapLockScrollYRef.current = null;
        }

        const targetY = window.innerHeight * 0.55;
        let closestId = null;
        let closestDist = Infinity;

        for (const strip of strips) {
          const el = stripRefs.current[strip.id];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const center = rect.top + rect.height / 2;
          const dist = Math.abs(center - targetY);
          if (dist < closestDist) {
            closestDist = dist;
            closestId = strip.id;
          }
        }

        if (closestId) {
          setActiveId((prev) => (prev === closestId ? prev : closestId));
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [strips]);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold text-primary tracking-widest uppercase">
          Crafted at 1312
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1 text-cafeDark">
          Inside Our Kitchen
        </h2>
      </div>

      {/* Desktop: Horizontal expanding strips | Mobile: Vertical stacked strips */}
      <div className="flex flex-col md:flex-row gap-3 md:h-[420px]">
        {strips.map((strip) => {
          const isOpen = activeId === strip.id;
          return (
            <div
              key={strip.id}
              ref={(el) => {
                stripRefs.current[strip.id] = el;
              }}
              onMouseEnter={() => {
                if (window.innerWidth >= 768) setActiveId(strip.id);
              }}
              onClick={() => handleTap(strip.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTap(strip.id);
                }
              }}
              className={`relative overflow-hidden rounded-3xl cursor-pointer transition-all duration-500 ease-out select-none ${
                isOpen
                  ? 'h-64 md:h-full md:flex-[3.2]'
                  : 'h-20 md:h-full md:flex-1'
              }`}
            >
              <img
                src={strip.image}
                alt={strip.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700"
              />
              <div
                className={`absolute inset-0 transition-colors duration-500 ${
                  isOpen
                    ? 'bg-gradient-to-t from-cafeDark/85 via-cafeDark/30 to-transparent'
                    : 'bg-cafeDark/60 hover:bg-cafeDark/45'
                }`}
              />

              {/* Collapsed Vertical Label (Desktop) */}
              {!isOpen && (
                <div className="hidden md:flex absolute inset-0 items-center justify-center p-2">
                  <span className="text-xs font-bold tracking-widest uppercase text-background/90 [writing-mode:vertical-rl] rotate-180">
                    {strip.label}
                  </span>
                </div>
              )}

              {/* Collapsed Horizontal Label (Mobile) */}
              {!isOpen && (
                <div className="md:hidden absolute inset-0 flex items-center justify-between px-5">
                  <span className="text-sm font-bold tracking-wide text-background">
                    {strip.label}
                  </span>
                  <span className="text-xs text-primary font-semibold">Tap</span>
                </div>
              )}

              {/* Expanded Content */}
              {isOpen && (
                <div className="absolute inset-x-0 bottom-0 p-6 text-background space-y-1.5">
                  <span className="inline-block rounded-full bg-primary/90 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-cafeDark">
                    {strip.label}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold">{strip.title}</h3>
                  <p className="text-xs sm:text-sm text-background/80 max-w-md">{strip.caption}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
