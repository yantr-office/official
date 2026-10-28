"use client";

import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

/**
 * Viewport gating for the two WebGL scenes.
 *
 * - `near`   latches true the first time the element comes within
 *            `preloadMargin` of the viewport — that's when we download the
 *            three.js chunk and mount the canvas (once, never unmounted, so
 *            we never churn WebGL contexts).
 * - `active` tracks live visibility within `activeMargin` — driving
 *            `frameloop="always" | "never"` so an off-screen scene costs
 *            exactly zero GPU/CPU.
 *
 * Returns `[ref, { near, active }]`.
 */
export function useSceneVisibility<T extends HTMLElement>(
  preloadMargin = "700px",
  activeMargin = "200px"
): [RefObject<T | null>, { near: boolean; active: boolean }] {
  const ref = useRef<T | null>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      setActive(true);
      return;
    }

    const preload = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin: preloadMargin, threshold: 0 }
    );
    const live = new IntersectionObserver(
      (entries) => setActive(entries.some((e) => e.isIntersecting)),
      { rootMargin: activeMargin, threshold: 0 }
    );

    preload.observe(el);
    live.observe(el);
    return () => {
      preload.disconnect();
      live.disconnect();
    };
  }, [preloadMargin, activeMargin]);

  return [ref, { near, active }];
}

/** Swallows a failed WebGL mount and renders `fallback` instead. */
export class SceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("3D scene failed to start:", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
