import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';

const STATIONS = [
  {
    id: 'pizza',
    label: 'Pizza Oven',
    prepImg: '/menu/prep/prep-pizza.gif',
    servedImg: '/menu/items/463-paneer-tikka-pizza-chef-s-special.jpg',
    prepCaption: 'Hand-stretched dough, San Marzano sauce & fresh mozzarella',
    servedCaption: 'Brick-oven blistered crust & bubbling cheese',
  },
  {
    id: 'momos',
    label: 'Momo Bar',
    prepImg: '/menu/prep/prep-momos.gif',
    servedImg: '/menu/items/441-chicken-kurkure-momos-10-pcs.jpg',
    prepCaption: 'Freshly minced filling, crisp veggies & rolled wrappers',
    servedCaption: 'Steamed, peri-peri tossed & golden kurkure momos',
  },
  {
    id: 'mocktails',
    label: 'Cooler Bar',
    prepImg: '/menu/prep/prep-mocktails.gif',
    servedImg: '/menu/items/419-ocean-breeze.jpg',
    prepCaption: 'Fresh mint, pressed citrus, crushed ice & curacao',
    servedCaption: 'Chilled, sparkling & served frost-cold',
  },
  {
    id: 'burgers',
    label: 'Burger Grill',
    prepImg: '/menu/prep/prep-burgers.gif',
    servedImg: '/menu/meals.jpg',
    prepCaption: 'Toasted brioche, seared patties & aged cheddar',
    servedCaption: 'Stacked hot with golden fries & mojito',
  },
];

function isVideoSrc(src) {
  return /\.(mp4|webm|ogg)$/i.test(src || '');
}

function isGifSrc(src) {
  return /\.gif$/i.test(src || '');
}

function PrepMotionCanvas({ stationId }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let isVisible = true;

    const particles = Array.from({ length: 22 }, (_, i) => ({
      x: (i * 47) % 400,
      y: 260 + ((i * 29) % 60),
      r: 2 + (i % 4) * 1.5,
      speed: 0.35 + (i % 5) * 0.14,
      drift: (i % 2 === 0 ? 1 : -1) * (0.15 + (i % 3) * 0.08),
      alpha: 0.12 + (i % 4) * 0.06,
    }));

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    observer.observe(canvas);

    const isCooler = stationId === 'mocktails';

    const draw = () => {
      if (isVisible) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) {
          p.y -= p.speed;
          p.x += p.drift;
          if (p.y < -10) {
            p.y = canvas.height + 10;
            p.x = (p.x + 73) % canvas.width;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = isCooler
            ? `rgba(210, 245, 255, ${p.alpha})`
            : `rgba(255, 220, 175, ${p.alpha})`;
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [stationId]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={300}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

export default function PrepToPlateWipe() {
  const [stationIdx, setStationIdx] = useState(0);
  const [wipePct, setWipePct] = useState(50);
  const [touched, setTouched] = useState(false);
  const frameRef = useRef(null);
  const draggingRef = useRef(false);

  const station = STATIONS[stationIdx] || STATIONS[0];

  // Continuous automatic scrolling across stations every 4s (only pauses while dragging)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!draggingRef.current) {
        setStationIdx((prev) => (prev + 1) % STATIONS.length);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Gentle auto-sweep until user interacts
  useEffect(() => {
    if (touched) return;
    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const pct = 50 + Math.sin(elapsed * 0.9) * 26;
      setWipePct(pct);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [touched]);

  const updateWipeFromClientX = (clientX) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(8, Math.min(92, raw));
    setWipePct(clamped);
  };

  const handlePointerDown = (e) => {
    setTouched(true);
    draggingRef.current = true;
    updateWipeFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateWipeFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section className="relative py-8 overflow-hidden">
      {/* Crisp Inline SVG Outlined Marquee Banner */}
      <div className="pointer-events-none select-none overflow-hidden -mb-5 sm:-mb-8">
        <div className="animate-marquee flex items-center">
          {[0, 1].map((dup) => (
            <svg
              key={dup}
              viewBox="0 0 1440 105"
              className="h-14 sm:h-20 lg:h-24 w-auto shrink-0"
              aria-hidden="true"
            >
              <text
                x="20"
                y="82"
                fill="none"
                stroke="#1E2219"
                strokeOpacity="0.22"
                strokeWidth="2"
                fontSize="84"
                fontWeight="900"
                letterSpacing="4"
                style={{ fontFamily: 'Outfit, Inter, sans-serif' }}
              >
                PREP &amp; PLATE · 1312 KITCHEN · FRESH DAILY ✦
              </text>
            </svg>
          ))}
        </div>
      </div>

      {/* Main Comparison Frame */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div
          ref={frameRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative h-[380px] sm:h-[480px] lg:h-[520px] rounded-[28px] overflow-hidden bg-cafeDark shadow-2xl border border-primary/20 select-none cursor-ew-resize touch-pan-y"
        >
          {/* Base Layer (Right Side: Horizontally Scrolling Served / Finished Dishes) */}
          <div
            className="absolute inset-0 flex h-full w-full transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${stationIdx * 100}%)` }}
          >
            {STATIONS.map((s) => (
              <div key={s.id} className="relative h-full w-full shrink-0">
                <img
                  src={s.servedImg}
                  alt={`${s.label} served`}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </div>
            ))}
          </div>

          {/* Clipped Animated Prep Layer (Left Side: Synchronized Scrolling Prep GIFs/Videos) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - wipePct}% 0 0)` }}
          >
            <div
              className="flex h-full w-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${stationIdx * 100}%)` }}
            >
              {STATIONS.map((s) => (
                <div key={s.id} className="relative h-full w-full shrink-0">
                  {isVideoSrc(s.prepImg) ? (
                    <video
                      src={s.prepImg}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={s.prepImg}
                      alt={`${s.label} prep`}
                      className={isGifSrc(s.prepImg) ? 'h-full w-full object-cover' : 'h-full w-full object-cover animate-prep-loop'}
                      draggable={false}
                    />
                  )}

                  {!isVideoSrc(s.prepImg) && !isGifSrc(s.prepImg) && (
                    <PrepMotionCanvas stationId={s.id} />
                  )}
                </div>
              ))}
            </div>

            {/* Live Prep Badge */}
            <div className="pointer-events-none absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
              <span>Prep Feed</span>
            </div>
          </div>

          {/* Dark Vignette for Readability */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/70" />

          {/* Auto-Scrolling Station Indicator & Controls (Top-Right) */}
          <div
            className="absolute top-4 right-4 z-30 flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-3 py-1.5"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setStationIdx((prev) => (prev - 1 + STATIONS.length) % STATIONS.length)}
              aria-label="Previous station"
              className="text-white/75 hover:text-white transition-colors"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
              0{stationIdx + 1}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-white">
              {station.label}
            </span>
            <div className="flex items-center gap-1 pl-1">
              {STATIONS.map((s, idx) => (
                <span
                  key={s.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === stationIdx ? 'w-4 bg-primary' : 'w-1.5 bg-white/35'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStationIdx((prev) => (prev + 1) % STATIONS.length)}
              aria-label="Next station"
              className="text-white/75 hover:text-white transition-colors"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Center Editorial Callout */}
          <div className="pointer-events-none absolute inset-x-0 top-14 sm:top-16 z-20 flex flex-col items-center text-center px-4 space-y-2.5">
            <h2 className="font-sans text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[0.95] text-white drop-shadow">
              Two Stations.
              <span className="block text-primary">One Kitchen.</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-md drop-shadow">
              Slide to compare raw ingredients with the finished plate.
            </p>
            <div className="pointer-events-auto pt-1" onPointerDown={(e) => e.stopPropagation()}>
              <Link
                to="/menu"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs font-extrabold uppercase tracking-wider text-cafeDark hover:bg-white transition-colors shadow-lg"
              >
                Explore Menu
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Bottom Station Labels */}
          <div className="pointer-events-none absolute inset-x-5 bottom-5 z-20 flex items-end justify-between gap-4">
            <div className="max-w-[44%]">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">01</span>
              <h3 className="font-sans text-xl sm:text-3xl font-black uppercase italic text-white leading-none">
                PREP
              </h3>
              <p className="text-[10px] sm:text-xs text-white/75 mt-1 line-clamp-1">
                {station.prepCaption}
              </p>
            </div>

            <div className="max-w-[44%] text-right">
              <span className="text-[10px] font-bold uppercase tracking-widest text-primary">02</span>
              <h3 className="font-sans text-xl sm:text-3xl font-black uppercase italic text-white leading-none">
                SERVED
              </h3>
              <p className="text-[10px] sm:text-xs text-white/75 mt-1 line-clamp-1">
                {station.servedCaption}
              </p>
            </div>
          </div>

          {/* Vertical Wipe Line & Circular Drag Handle */}
          <div
            className="pointer-events-none absolute inset-y-0 z-30 w-0.5 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.5)]"
            style={{ left: `${wipePct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white text-cafeDark shadow-xl flex items-center justify-center border border-cafeDark/15">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
