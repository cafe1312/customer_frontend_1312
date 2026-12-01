import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const FALLBACK_IMG = '/menu/meals.jpg';

export default function SignatureCreationsStrip({ products = [] }) {
  const { addToCart } = useContext(CartContext);
  const [activeKey, setActiveKey] = useState(null);

  if (!products || products.length === 0) return null;

  // Duplicate list for seamless infinite loop
  const loopItems = [...products, ...products];

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div
        className={`rounded-[32px] bg-cafeDark text-background py-10 sm:py-12 overflow-hidden shadow-xl border border-primary/15 ${
          activeKey ? 'signature-strip-paused' : ''
        }`}
      >
        {/* Header */}
        <div className="px-6 sm:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              Vibe Selections
            </span>
            <h2 className="font-sans text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none text-background">
              Signature Creations
            </h2>
          </div>
          <Link
            to="/menu"
            className="text-xs font-bold uppercase tracking-widest text-primary hover:text-background transition-colors shrink-0 self-start sm:self-end"
          >
            Explore All →
          </Link>
        </div>

        {/* Auto-scrolling tilted cards */}
        <div className="relative overflow-hidden py-4">
          <div className="animate-signature-marquee items-start gap-6 px-4">
            {loopItems.map((product, idx) => {
              const cardKey = `${product.id}-${idx}`;
              const isOpen = activeKey === cardKey;
              const tiltClass = idx % 2 === 0 ? '-rotate-2' : 'rotate-2';

              return (
                <div
                  key={cardKey}
                  onMouseEnter={() => setActiveKey(cardKey)}
                  onMouseLeave={() => setActiveKey((prev) => (prev === cardKey ? null : prev))}
                  onClick={() => setActiveKey((prev) => (prev === cardKey ? null : cardKey))}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveKey((prev) => (prev === cardKey ? null : cardKey));
                    }
                  }}
                  className={`w-[250px] sm:w-[270px] shrink-0 rounded-2xl bg-white text-cafeDark shadow-xl overflow-hidden transition-all duration-300 ease-out cursor-pointer select-none ${
                    isOpen
                      ? 'rotate-0 -translate-y-2 scale-[1.03] shadow-2xl ring-2 ring-primary'
                      : `${tiltClass} hover:rotate-0`
                  }`}
                >
                  {/* Card Photo */}
                  <div className="relative aspect-[4/3] bg-cafeDark/10 overflow-hidden">
                    <img
                      src={product.image || FALLBACK_IMG}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-primary px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cafeDark shadow">
                      {product.category?.name || 'Signature'}
                    </span>
                  </div>

                  {/* White Title Bar + Round Arrow */}
                  <div className="px-4 py-3.5 flex items-center justify-between gap-2 bg-white">
                    <h3 className="font-sans text-sm sm:text-base font-black uppercase tracking-tight text-cafeDark truncate">
                      {product.name}
                    </h3>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'bg-cafeDark border-cafeDark text-primary'
                          : 'border-cafeDark/15 text-cafeDark/50'
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Expandable Details Panel */}
                  <div
                    className={`overflow-hidden transition-all duration-300 bg-[#F8F9F6] ${
                      isOpen ? 'max-h-44 border-t border-cafeDark/10 px-4 py-3' : 'max-h-0 px-4 py-0'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-cafeDark/60 uppercase tracking-wider mb-1.5">
                      <span>{product.isVeg !== false ? 'Veg' : 'Non-Veg'}</span>
                      <span className="text-sm font-black text-cafeDark">
                        ₹{Number(product.price).toFixed(0)}
                      </span>
                    </div>
                    {product.description && (
                      <p className="text-xs text-cafeDark/70 line-clamp-2 mb-3">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(product, 1);
                        }}
                        className="flex-1 inline-flex h-8 items-center justify-center gap-1 rounded-xl bg-cafeDark text-background text-[11px] font-bold hover:bg-primary hover:text-cafeDark transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                      <Link
                        to={`/product/${product.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex h-8 items-center justify-center rounded-xl border border-cafeDark/20 px-3 text-[11px] font-bold text-cafeDark hover:bg-cafeDark/5 transition-colors"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
