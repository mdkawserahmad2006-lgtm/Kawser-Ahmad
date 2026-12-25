import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CoverflowCarouselProps<T extends { id: string }> {
  items: T[];
  renderItem: (item: T, isCenter: boolean) => React.ReactNode;
  accentColor?: 'sky' | 'cyan' | 'emerald';
  autoPlayMs?: number;
  cardWidthClass?: string;
  heightClass?: string;
  ariaLabel: string;
}

export function CoverflowCarousel<T extends { id: string }>({
  items,
  renderItem,
  accentColor = 'sky',
  autoPlayMs = 2800,
  cardWidthClass = 'w-[82vw] max-w-[380px] sm:w-[400px] lg:w-[440px] xl:w-[470px]',
  heightClass = 'min-h-[520px] sm:min-h-[590px] lg:min-h-[640px]',
  ariaLabel,
}: CoverflowCarouselProps<T>) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const dragStartX = useRef<number | null>(null);
  const dragDeltaX = useRef(0);
  const didSwipe = useRef(false);
  const pauseUntilRef = useRef(0);

  const count = items.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goTo = useCallback(
    (idx: number) => {
      if (count <= 1) return;
      pauseUntilRef.current = Date.now() + 5000;
      setActiveIndex(((idx % count) + count) % count);
    },
    [count]
  );

  // Smooth circular auto-rotation on PC & mobile
  useEffect(() => {
    if (count <= 1 || autoPlayMs <= 0) return;
    const timer = setInterval(() => {
      if (document.hidden || isPaused || Date.now() < pauseUntilRef.current) return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [count, autoPlayMs, isPaused]);

  // Circular shortest signed distance from activeIndex (-floor(n/2) .. +floor(n/2))
  const getOffset = (index: number) => {
    if (count === 0) return 0;
    let diff = index - activeIndex;
    const half = count / 2;
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a')) return;
    dragStartX.current = e.clientX;
    dragDeltaX.current = 0;
    didSwipe.current = false;
    pauseUntilRef.current = Date.now() + 4500;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    dragDeltaX.current = e.clientX - dragStartX.current;
    if (Math.abs(dragDeltaX.current) > 12) {
      didSwipe.current = true;
    }
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    const delta = dragDeltaX.current;
    dragStartX.current = null;
    dragDeltaX.current = 0;
    if (delta < -40) {
      goNext();
    } else if (delta > 40) {
      goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      pauseUntilRef.current = Date.now() + 4500;
      goNext();
    } else if (e.key === 'ArrowLeft') {
      pauseUntilRef.current = Date.now() + 4500;
      goPrev();
    }
  };

  if (count === 0) return null;

  const accentClasses =
    accentColor === 'cyan'
      ? {
          dotActive: 'bg-cyan-300 w-7 shadow-[0_0_14px_rgba(34,211,238,0.65)]',
          btnHover: 'hover:border-cyan-300/70 hover:bg-cyan-500/15 hover:text-cyan-200',
          counter: 'text-cyan-200/90',
          glow: 'from-cyan-500/16 via-sky-500/8 to-transparent',
          floorLine: 'via-cyan-400/35',
        }
      : accentColor === 'emerald'
      ? {
          dotActive: 'bg-emerald-300 w-7 shadow-[0_0_14px_rgba(52,211,153,0.65)]',
          btnHover: 'hover:border-emerald-300/70 hover:bg-emerald-500/15 hover:text-emerald-200',
          counter: 'text-emerald-200/90',
          glow: 'from-emerald-500/16 via-teal-500/8 to-transparent',
          floorLine: 'via-emerald-400/35',
        }
      : {
          dotActive: 'bg-sky-300 w-7 shadow-[0_0_14px_rgba(56,189,248,0.65)]',
          btnHover: 'hover:border-sky-300/70 hover:bg-sky-500/15 hover:text-sky-200',
          counter: 'text-sky-200/90',
          glow: 'from-sky-500/16 via-blue-500/8 to-transparent',
          floorLine: 'via-sky-400/35',
        };

  return (
    <div
      className="relative w-full select-none focus:outline-none"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        handlePointerUp();
      }}
      onTouchStart={() => {
        setIsPaused(true);
        pauseUntilRef.current = Date.now() + 4500;
      }}
      onTouchEnd={() => {
        setTimeout(() => setIsPaused(false), 1200);
      }}
    >
      {/* Subtle Studio Spotlight Aura Behind Center Card */}
      <div
        className={`pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[600px] h-[420px] sm:h-[540px] rounded-full bg-radial ${accentClasses.glow} blur-3xl`}
        aria-hidden="true"
      />

      {/* Ambient Stage Horizon Reflection */}
      <div
        className={`pointer-events-none absolute left-1/2 bottom-10 -translate-x-1/2 w-[78%] max-w-[920px] h-px bg-gradient-to-r from-transparent ${accentClasses.floorLine} to-transparent`}
        aria-hidden="true"
      />

      {/* 3D Perspective Stage */}
      <div
        className={`relative w-full ${heightClass} flex items-center justify-center overflow-hidden touch-pan-y py-5`}
        style={{ perspective: '1400px' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {items.map((item, index) => {
          const offset = getOffset(index);
          const absOffset = Math.abs(offset);

          // Render only the center card and up to 2 flanking cards on each side
          if (absOffset > 2) return null;

          const isCenter = offset === 0;
          const sign = offset < 0 ? -1 : 1;

          // Luxury 3D depth arc tuned for larger editorial cards spanning the screen
          const translateXPercent =
            absOffset === 0 ? 0 : absOffset === 1 ? sign * 64 : sign * 114;
          const translateZ = absOffset === 0 ? 0 : absOffset === 1 ? -135 : -270;
          const rotateY = absOffset === 0 ? 0 : absOffset === 1 ? -sign * 20 : -sign * 32;
          const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.84 : 0.68;
          const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.78 : 0.38;
          const zIndex = absOffset === 0 ? 30 : absOffset === 1 ? 20 : 10;

          return (
            <div
              key={item.id}
              onClick={(e) => {
                if (!isCenter) {
                  e.stopPropagation();
                  e.preventDefault();
                  if (!didSwipe.current) {
                    goTo(index);
                  }
                }
              }}
              className={`absolute ${cardWidthClass} will-change-transform`}
              style={{
                transform: `translate3d(${translateXPercent}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms ease',
                transformStyle: 'preserve-3d',
                filter: isCenter ? 'none' : absOffset === 1 ? 'brightness(0.72) saturate(0.85)' : 'brightness(0.42) saturate(0.65)',
                cursor: isCenter ? 'default' : 'pointer',
              }}
              aria-hidden={!isCenter}
            >
              {/* Atmospheric depth veil over flanking cards to eliminate competing text clutter */}
              <div className="relative rounded-2xl overflow-hidden">
                <div className={isCenter ? 'pointer-events-auto' : 'pointer-events-none'}>
                  {renderItem(item, isCenter)}
                </div>
                {!isCenter && (
                  <div
                    className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ${
                      absOffset === 1
                        ? 'bg-gradient-to-b from-[#020912]/20 via-[#020912]/35 to-[#020912]/72'
                        : 'bg-[#020912]/72'
                    }`}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Floating Edge Previous Button */}
        {count > 1 && (
          <button
            type="button"
            onClick={() => {
              pauseUntilRef.current = Date.now() + 5000;
              goPrev();
            }}
            aria-label="Previous item"
            className={`absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#041122]/85 backdrop-blur-md border border-[#e8d5b5]/25 text-slate-200 flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all duration-200 cursor-pointer active:scale-95 ${accentClasses.btnHover}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* Floating Edge Next Button */}
        {count > 1 && (
          <button
            type="button"
            onClick={() => {
              pauseUntilRef.current = Date.now() + 5000;
              goNext();
            }}
            aria-label="Next item"
            className={`absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#041122]/85 backdrop-blur-md border border-[#e8d5b5]/25 text-slate-200 flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.55)] transition-all duration-200 cursor-pointer active:scale-95 ${accentClasses.btnHover}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Minimal Carousel Position Indicator & Counter */}
      {count > 1 && (
        <div className="flex items-center justify-center gap-3.5 mt-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide selector">
            {items.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Go to item ${idx + 1}`}
                  onClick={() => goTo(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? accentClasses.dotActive
                      : 'w-1.5 bg-slate-500/40 hover:bg-slate-300/70'
                  }`}
                />
              );
            })}
          </div>
          <span className={`text-[11px] font-semibold tracking-wider tabular-nums ${accentClasses.counter}`}>
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>
      )}
    </div>
  );
}
