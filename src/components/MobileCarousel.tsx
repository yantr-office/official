"use client";

import { Children, isValidElement, useEffect, useRef, useState, type RefObject } from "react";

type MobileCarouselProps = {
  children: React.ReactNode;
  autoPlay?: boolean;
  interval?: number;
  className?: string;
  ariaLabel?: string;
  showDots?: boolean;
  scrollRef?: RefObject<HTMLDivElement | null>;
  observeInView?: boolean;
};

export default function MobileCarousel({
  children,
  autoPlay = true,
  interval = 6000,
  className = "",
  ariaLabel,
  showDots = true,
  scrollRef,
  observeInView = false,
}: MobileCarouselProps) {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const scroller = scrollRef ?? internalRef;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const reducedMotionRef = useRef(false);
  const reducedMotionLoggedRef = useRef(false);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotionRef.current = mql.matches;
    };
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const scrollToIndex = (index: number) => {
    const el = scroller.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const lastIndex = Math.max(0, el.children.length - 1);
    const next = index >= lastIndex && lastIndex > 0 ? 0 : Math.max(0, Math.min(index, lastIndex));
    el.scrollTo({ left: Math.min(next * el.clientWidth, maxScrollLeft), behavior: "smooth" });
  };

  useEffect(() => {
    if (!observeInView) return;
    const el = scroller.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "-20% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [observeInView, scroller]);

  useEffect(() => {
    if (!autoPlay || paused || !inView) return;
    if (reducedMotionRef.current) {
      if (!reducedMotionLoggedRef.current) {
        reducedMotionLoggedRef.current = true;
        console.debug("[MobileCarousel] Auto-play skipped: prefers-reduced-motion is enabled");
      }
      return;
    }
    const id = setInterval(() => {
      const el = scroller.current;
      if (!el) return;
      const maxScrollLeft = el.scrollWidth - el.clientWidth;
      const next = el.scrollLeft + el.clientWidth;
      el.scrollTo({ left: next >= maxScrollLeft ? 0 : next, behavior: "smooth" });
    }, interval);
    return () => clearInterval(id);
  }, [autoPlay, interval, paused, inView, scroller]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScrollEnd = () => setPaused(false);
    el.addEventListener("scrollend", onScrollEnd);
    return () => el.removeEventListener("scrollend", onScrollEnd);
  }, [scroller]);

  const handleScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const progress = maxScrollLeft > 0 ? el.scrollLeft / maxScrollLeft : 0;
    const lastIndex = Math.max(0, el.children.length - 1);
    const nextIndex = lastIndex > 0 ? Math.round(progress * lastIndex) : 0;
    setActiveIndex(Math.max(0, Math.min(nextIndex, lastIndex)));
    setPaused(true);
  };

  const cards = Children.toArray(children).filter(isValidElement);
  const count = cards.length;

  return (
    <div>
      <div
        ref={scroller}
        onScroll={handleScroll}
        onPointerDown={() => setPaused(true)}
        className={`flex snap-x snap-proximity gap-6 overflow-x-auto overscroll-x-contain pb-4 scroll-smooth no-scrollbar ${className}`}
        dir="ltr"
        role="region"
        aria-label={ariaLabel}
      >
        {children}
      </div>
      {autoPlay && showDots && count > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-1.5">
          {cards.map((card, i) => (
            <button
              key={i}
              type="button"
              onClick={() => scrollToIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${i === activeIndex ? "w-[18px] bg-ink" : "bg-mist/30"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
