import React, { useState, useEffect } from 'react';
import logoImg from '../assets/logo.png';

const PIECES = [
  { char: '1', tx: '-36px', ty: '-28px', rot: '-18deg', delay: '0.05s' },
  { char: '3', tx: '32px', ty: '-32px', rot: '14deg', delay: '0.14s' },
  { char: '1', tx: '-30px', ty: '32px', rot: '16deg', delay: '0.22s' },
  { char: '2', tx: '36px', ty: '28px', rot: '-14deg', delay: '0.30s' },
];

export default function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  const dismiss = () => {
    setExiting(true);
    setTimeout(() => setVisible(false), 500);
  };

  useEffect(() => {
    if (!visible) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const exitDelay = reduced ? 400 : 1850;

    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => setVisible(false), 500);
    }, exitDelay);

    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#171A13] text-background transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
      aria-label="1312 Cafe intro"
    >
      {/* Assembling Logo Emblem */}
      <div className="relative flex items-center justify-center w-48 h-48 sm:w-56 sm:h-56">
        {/* Outer SVG Ring Drawing In */}
        <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="#9BB578"
            strokeWidth="1.5"
            strokeOpacity="0.45"
            className="intro-ring"
          />
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="#C46353"
            strokeWidth="1"
            strokeDasharray="3 5"
            strokeOpacity="0.5"
          />
        </svg>

        {/* Center Crest + Assembling 1-3-1-2 Pieces */}
        <div className="relative flex flex-col items-center justify-center gap-2">
          <div className="intro-crest h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden border-2 border-primary/50 bg-[#1E2219] shadow-lg flex items-center justify-center">
            <img src={logoImg} alt="1312 Cafe" className="h-full w-full object-cover" />
          </div>

          <div className="flex items-center gap-1.5 font-sans text-3xl sm:text-4xl font-black tracking-tight">
            {PIECES.map((piece, idx) => (
              <span
                key={idx}
                className={`intro-piece inline-block ${
                  idx % 2 === 0 ? 'text-background' : 'text-primary'
                }`}
                style={{
                  '--tx': piece.tx,
                  '--ty': piece.ty,
                  '--rot': piece.rot,
                  animationDelay: piece.delay,
                }}
              >
                {piece.char}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Subtitle */}
      <p
        className="intro-piece mt-3 text-[11px] font-bold uppercase tracking-[0.28em] text-background/60"
        style={{ '--tx': '0px', '--ty': '10px', '--rot': '0deg', animationDelay: '0.65s' }}
      >
        Artisanal Coffee &amp; Kitchen
      </p>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-8 text-[11px] font-bold uppercase tracking-widest text-background/40 hover:text-primary transition-colors"
      >
        Skip →
      </button>
    </div>
  );
}
