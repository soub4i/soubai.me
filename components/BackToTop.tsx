'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronsUp } from 'lucide-react';

const SHOW_AFTER_PX = 120;
const EDGE_PADDING = 16; // px kept free at the top and bottom of its track
// Below this width there is no side gutter to ride in, so the button stays in the bottom corner.
const RIDE_MIN_WIDTH = 768;

/**
 * Back-to-top "scroll rider": on wide screens the button travels down the
 * right edge in step with the scroll position, like a scrollbar thumb. On
 * small screens it stays in the bottom-right corner so it doesn't sweep over content.
 */
export default function BackToTop() {
  const trackRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [offsetY, setOffsetY] = useState(EDGE_PADDING);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const track = trackRef.current;
      const button = buttonRef.current;
      if (!track || !button) return;

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      const travel = Math.max(0, track.clientHeight - button.offsetHeight - EDGE_PADDING * 2);

      const rides = window.innerWidth >= RIDE_MIN_WIDTH;
      setOffsetY(EDGE_PADDING + (rides ? progress : 1) * travel);
      setIsVisible(window.scrollY > SHOW_AFTER_PX);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Page height changes (infinite scroll, images loading) and the Hacker Mode terminal resizing the track
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    if (trackRef.current) observer.observe(trackRef.current);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div
      ref={trackRef}
      className={`scroll-rider fixed top-0 right-1.5 md:right-3 z-40 w-11 pointer-events-none transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!isVisible}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        tabIndex={isVisible ? 0 : -1}
        className={`back-to-top group absolute left-0 top-0 w-11 h-11 flex items-center justify-center rounded-lg border border-terminal-accent/50 bg-terminal-bg-secondary/90 backdrop-blur-sm text-terminal-accent shadow-lg transition-[transform,border-color,box-shadow] duration-150 ease-out hover:border-terminal-accent hover:shadow-[0_0_18px_var(--terminal-shadow)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terminal-accent ${
          isVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{ transform: `translateY(${offsetY}px)` }}
      >
        <ChevronsUp
          className="w-5 h-5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />

        {/* hover label */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-full mr-2 top-1/2 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded border border-terminal-accent/40 bg-black/90 px-2 py-1 font-mono text-[11px] text-terminal-accent opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
        >
          $ cd ~
        </span>
      </button>
    </div>
  );
}
