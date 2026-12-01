import React, { useState, useContext, useMemo, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, BookOpen } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const FALLBACK_CAT_IMG = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop';

function LeftChapterPage({ chapter, index, total }) {
  if (!chapter) return null;
  return (
    <div className="relative h-full min-h-[240px] md:min-h-[480px] bg-cafeDark text-background overflow-hidden">
      <img
        src={chapter.category.image || FALLBACK_CAT_IMG}
        alt={chapter.category.name}
        className="absolute inset-0 h-full w-full object-cover opacity-75"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-cafeDark via-cafeDark/35 to-transparent" />
      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
        <span className="text-[11px] font-bold uppercase tracking-widest text-primary">
          Chapter {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">
            {chapter.category.name}
          </h2>
          <p className="text-xs sm:text-sm text-background/75 mt-2">
            {chapter.items.length} handcrafted{' '}
            {chapter.items.length === 1 ? 'selection' : 'selections'}
          </p>
        </div>
      </div>
    </div>
  );
}

function RightMenuList({ items, onAdd }) {
  return (
    <div className="space-y-4 max-h-[390px] overflow-y-auto pr-1 no-scrollbar">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-start justify-between gap-3 pb-3 border-b border-dashed border-cafeDark/10 last:border-b-0"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                title={item.isVeg !== false ? 'Vegetarian' : 'Non-Vegetarian'}
                className={`inline-block h-2.5 w-2.5 rounded-sm border shrink-0 ${
                  item.isVeg !== false
                    ? 'border-emerald-600 bg-emerald-500'
                    : 'border-rose-600 bg-rose-500'
                }`}
              />
              <h3 className="text-sm sm:text-base font-bold text-cafeDark truncate">
                {item.name}
              </h3>
            </div>
            {item.description && (
              <p className="text-xs text-cafeDark/60 mt-1 line-clamp-2">
                {item.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-sm font-bold text-cafeDark">
              ₹{Number(item.price).toFixed(0)}
            </span>
            <button
              type="button"
              aria-label={`Add ${item.name} to cart`}
              disabled={item.available === false}
              onClick={() => onAdd(item, 1)}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/15 text-cafeDark hover:bg-primary disabled:opacity-40 transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function MenuBook({ categories = [], products = [] }) {
  const { addToCart } = useContext(CartContext);

  const chapters = useMemo(() => {
    const grouped = categories
      .map((cat) => ({
        category: cat,
        items: products.filter((p) => String(p.categoryId) === String(cat.id)),
      }))
      .filter((ch) => ch.items.length > 0);

    if (grouped.length === 0 && products.length > 0) {
      return [{ category: { id: 'all', name: 'Menu' }, items: products }];
    }
    return grouped;
  }, [categories, products]);

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipState, setFlipState] = useState(null); // { dir: 'next'|'prev', fromIdx, toIdx, key }
  const touchStartXRef = useRef(null);
  const flipTimerRef = useRef(null);

  const safeIndex = Math.min(spreadIndex, Math.max(0, chapters.length - 1));
  const activeChapter = chapters[safeIndex] || chapters[0];

  // Preload adjacent chapter photos so page turns never wait on network/decode
  useEffect(() => {
    [chapters[safeIndex - 1], chapters[safeIndex + 1]].forEach((ch) => {
      const src = ch?.category?.image;
      if (!src) return;
      const img = new Image();
      img.src = src;
    });
  }, [safeIndex, chapters]);

  const turnTo = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= chapters.length || nextIdx === safeIndex) return;
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);

    const dir = nextIdx > safeIndex ? 'next' : 'prev';
    const fromIdx = safeIndex;
    setFlipState({ dir, fromIdx, toIdx: nextIdx, key: Date.now() });
    setSpreadIndex(nextIdx);

    flipTimerRef.current = setTimeout(() => {
      setFlipState(null);
    }, 730);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (dx < -45) turnTo(safeIndex + 1);
    if (dx > 45) turnTo(safeIndex - 1);
  };

  if (!activeChapter) return null;

  const fromChapter = flipState ? chapters[flipState.fromIdx] : null;
  const toChapter = flipState ? chapters[flipState.toIdx] : null;

  // Underlay pages during flip so the old half stays visible until the turning leaf covers/reveals it
  const leftBaseChapter = flipState?.dir === 'next' ? fromChapter : activeChapter;
  const leftBaseIdx = flipState?.dir === 'next' ? flipState.fromIdx : safeIndex;
  const rightBaseChapter = flipState?.dir === 'prev' ? fromChapter : activeChapter;

  return (
    <div className="space-y-6">
      {/* Chapter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary shrink-0 mr-1">
          <BookOpen className="h-3.5 w-3.5" />
          Chapters:
        </span>
        {chapters.map((ch, idx) => (
          <button
            key={ch.category.id}
            type="button"
            onClick={() => turnTo(idx)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              idx === safeIndex
                ? 'bg-cafeDark text-background'
                : 'bg-white border border-primary/15 text-cafeDark/70 hover:border-primary/40'
            }`}
          >
            {ch.category.name}
          </button>
        ))}
      </div>

      {/* Book Spread */}
      <div
        className="relative mx-auto max-w-5xl rounded-3xl bg-cafeDark p-2 sm:p-4 shadow-xl border border-primary/20"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden bg-[#FEFFFB]">
          {/* Center Book Spine Shadow (Desktop) */}
          <div
            className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-20 bg-gradient-to-r from-black/15 via-black/5 to-black/15"
            aria-hidden="true"
          />

          {/* GPU-composited fold shadow overlay during flip */}
          {flipState && (
            <div
              key={`shade-${flipState.key}`}
              className="pointer-events-none hidden md:block absolute inset-0 z-25 bg-black animate-page-shade"
              aria-hidden="true"
            />
          )}

          {/* 3D Double-Sided Turning Page Leaf (Desktop) */}
          {flipState && fromChapter && toChapter && flipState.dir === 'next' && (
            <div
              key={`flip-next-${flipState.key}`}
              className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-1/2 z-30 animate-page-next"
              aria-hidden="true"
            >
              {/* Front Face: Old Right Menu Page */}
              <div
                className="absolute inset-0 bg-[#FEFFFB] p-6 sm:p-8 border-l border-primary/15 overflow-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <RightMenuList items={fromChapter.items} onAdd={() => {}} />
              </div>
              {/* Back Face: New Left Photo Page */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <LeftChapterPage chapter={toChapter} index={flipState.toIdx} total={chapters.length} />
              </div>
            </div>
          )}

          {flipState && fromChapter && toChapter && flipState.dir === 'prev' && (
            <div
              key={`flip-prev-${flipState.key}`}
              className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-1/2 z-30 animate-page-prev"
              aria-hidden="true"
            >
              {/* Front Face: Old Left Photo Page */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <LeftChapterPage chapter={fromChapter} index={flipState.fromIdx} total={chapters.length} />
              </div>
              {/* Back Face: New Right Menu Page */}
              <div
                className="absolute inset-0 bg-[#FEFFFB] p-6 sm:p-8 border-r border-primary/15 overflow-hidden"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
              >
                <RightMenuList items={toChapter.items} onAdd={() => {}} />
              </div>
            </div>
          )}

          {/* Left Page */}
          <LeftChapterPage chapter={leftBaseChapter} index={leftBaseIdx} total={chapters.length} />

          {/* Right Page */}
          <div className="p-6 sm:p-8 flex flex-col justify-between bg-[#FEFFFB] border-t md:border-t-0 md:border-l border-primary/15">
            <RightMenuList items={rightBaseChapter.items} onAdd={addToCart} />

            {/* Page Turn Controls */}
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-primary/10">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => turnTo(safeIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-cafeDark hover:bg-primary/15 disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous Page
              </button>
              <span className="text-xs font-medium text-cafeDark/50">
                Page {safeIndex + 1} of {chapters.length}
              </span>
              <button
                type="button"
                disabled={safeIndex === chapters.length - 1}
                onClick={() => turnTo(safeIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-cafeDark hover:bg-primary/15 disabled:opacity-30 transition-colors"
              >
                Next Page
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
