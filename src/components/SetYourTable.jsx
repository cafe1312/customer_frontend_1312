import React, { useState, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Minus, ShoppingBag, ArrowRight, UtensilsCrossed } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import woodenDisk from '../assets/wooden-disk.jpg';

/**
 * Computes symmetric radial positions on the table so plates stay well inside the border.
 */
function getTableSpot(index, totalShown) {
  if (totalShown === 1) return { left: '50%', top: '50%' };
  if (index === 7) return { left: '50%', top: '50%' };
  const ringCount = Math.min(totalShown, 7);
  const angleRad = ((index * (360 / ringCount) - 90) * Math.PI) / 180;
  const radiusPct = 29;
  return {
    left: `${50 + radiusPct * Math.cos(angleRad)}%`,
    top: `${50 + radiusPct * Math.sin(angleRad)}%`,
  };
}

function DishThumb({ src, name, className = '' }) {
  const [failed, setFailed] = useState(!src);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F2E4E1] text-[#7A3227] font-serif font-bold text-sm select-none ${className}`}
        title={name}
      >
        {name ? name.charAt(0).toUpperCase() : <UtensilsCrossed className="h-4 w-4" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export default function SetYourTable({ categories = [], products = [] }) {
  const { cartItems, addToCart, updateQuantity, subTotal, cartCount } = useContext(CartContext);
  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL');

  const availableProducts = useMemo(
    () => products.filter((p) => p.available !== false),
    [products]
  );

  const visibleProducts = useMemo(() => {
    if (selectedCategoryId === 'ALL') return availableProducts.slice(0, 8);
    return availableProducts.filter((p) => String(p.categoryId) === String(selectedCategoryId));
  }, [availableProducts, selectedCategoryId]);

  const getQty = (productId) => {
    const found = cartItems.find((i) => i.product.id === productId);
    return found ? found.quantity : 0;
  };

  const shownPlates = cartItems.slice(0, 8);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-white border border-primary/15 shadow-sm p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-primary tracking-widest uppercase">
              Interactive Pre-Order
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1 text-cafeDark">
              Set Your Own Table
            </h2>
            <p className="text-sm text-cafeDark/60 mt-1">
              Tap + to drop items onto your table. Your live ticket carries straight to checkout.
            </p>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-cafeDark transition-colors"
          >
            Browse Full Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Visual Round Table + Live Ticket */}
          <div className="lg:col-span-5 space-y-5">
            <div className="relative mx-auto w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] rounded-full shadow-xl flex items-center justify-center">
              <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
                <img
                  src={woodenDisk}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-cover scale-[1.09]"
                  draggable={false}
                />
              </div>

              {shownPlates.length === 0 ? (
                <div className="relative z-10 text-center mx-8 px-4 py-3 rounded-2xl bg-[#FEFFFB]/85 backdrop-blur-sm shadow-sm space-y-1.5">
                  <UtensilsCrossed className="h-6 w-6 text-cafeDark/70 mx-auto" />
                  <p className="text-xs font-semibold text-cafeDark/80">
                    Your table is empty. Add a drink or bite to set it!
                  </p>
                </div>
              ) : (
                shownPlates.map((entry, idx) => {
                  const spot = getTableSpot(idx, shownPlates.length);
                  return (
                    <div
                      key={entry.product.id}
                      className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
                      style={{ left: spot.left, top: spot.top }}
                      title={entry.product.name}
                    >
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-[#C46353]/70 shadow-md overflow-hidden bg-[#F5EFEC]">
                        <DishThumb
                          src={entry.product.image}
                          name={entry.product.name}
                          className="h-full w-full"
                        />
                      </div>
                      {entry.quantity > 1 && (
                        <span className="absolute -top-1 -right-1 rounded-full bg-[#8E3B2E] px-1.5 py-0.5 text-[10px] font-bold text-[#FDF8F5] shadow leading-none">
                          ×{entry.quantity}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Live Ticket */}
            <div className="rounded-2xl bg-[#F8F9F6] border border-primary/20 p-4 space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-cafeDark">
                <span className="flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4 text-primary" />
                  Your Table ({cartCount} {cartCount === 1 ? 'item' : 'items'})
                </span>
                <span>₹{subTotal.toFixed(2)}</span>
              </div>

              {cartItems.length > 0 && (
                <div className="max-h-28 overflow-y-auto space-y-1 text-xs text-cafeDark/70 border-t border-primary/10 pt-2 pr-1">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex justify-between">
                      <span className="truncate pr-2">
                        {item.quantity}× {item.product.name}
                      </span>
                      <span className="font-medium shrink-0">
                        ₹{(item.product.price * item.quantity).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <Link
                to="/cart"
                className={`w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all ${
                  cartCount > 0
                    ? 'bg-cafeDark text-background hover:bg-primary hover:text-cafeDark'
                    : 'bg-cafeDark/10 text-cafeDark/40 pointer-events-none'
                }`}
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right: Category Tabs + Dish Selector */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('ALL')}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategoryId === 'ALL'
                    ? 'bg-cafeDark text-background'
                    : 'bg-[#F8F9F6] text-cafeDark/70 hover:bg-primary/15'
                }`}
              >
                All Picks
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    String(selectedCategoryId) === String(cat.id)
                      ? 'bg-cafeDark text-background'
                      : 'bg-[#F8F9F6] text-cafeDark/70 hover:bg-primary/15'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1 no-scrollbar">
              {visibleProducts.map((product) => {
                const qty = getQty(product.id);
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-[#FEFFFB] p-3 hover:border-primary/40 transition-colors"
                  >
                    <DishThumb
                      src={product.image}
                      name={product.name}
                      className="h-14 w-14 rounded-xl shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-cafeDark truncate">{product.name}</h3>
                      <p className="text-xs font-bold text-primary mt-0.5">
                        ₹{Number(product.price).toFixed(0)}
                      </p>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        aria-label={`Add ${product.name}`}
                        onClick={() => addToCart(product, 1)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-cafeDark hover:bg-primary transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name}`}
                          onClick={() => updateQuantity(product.id, qty - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/20 text-cafeDark hover:bg-primary/15"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-cafeDark">{qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name}`}
                          onClick={() => addToCart(product, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-cafeDark text-background hover:bg-primary hover:text-cafeDark"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
