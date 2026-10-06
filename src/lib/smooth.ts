/**
 * Shared async smoothness helpers.
 *
 * - All animation runs on requestAnimationFrame (GPU-friendly transforms only).
 * - Every helper is async/await based so callers never block the main thread.
 * - Honors prefers-reduced-motion: resolves immediately with an instant jump.
 */

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Async, cancellable-by-caller delay (wraps setTimeout in a Promise). */
export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Smoothly scroll to an element (or top) without jank. Resolves when the
 * animation completes. Falls back to native smooth scroll / instant jump.
 */
export function smoothScrollTo(target: Element | number, duration = 700): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }

    const startY = window.scrollY;
    const endY =
      typeof target === "number"
        ? target
        : startY + target.getBoundingClientRect().top - 88; // sticky header offset

    if (prefersReducedMotion() || Math.abs(endY - startY) < 2) {
      window.scrollTo(0, Math.max(0, endY));
      resolve();
      return;
    }

    // Prefer native smooth scrolling when available — it's compositor-driven.
    try {
      const el = typeof target === "number" ? null : target;
      if (el && "scrollIntoView" in el) {
        (el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "start" });
        // Resolve asynchronously once scrolling likely settled.
        window.setTimeout(resolve, Math.min(duration + 150, 1000));
        return;
      }
    } catch {
      // Fall through to the manual rAF animation below.
    }

    const start = performance.now();
    const distance = endY - startY;

    function frame(now: number) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = easeInOutCubic(elapsed);
      window.scrollTo(0, startY + distance * eased);
      if (elapsed < 1) {
        requestAnimationFrame(frame);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

/** Resolve an in-page href ("#about") to its target element, if any. */
export function targetForHash(hash: string): Element | null {
  if (!hash || !hash.startsWith("#")) return null;
  if (hash === "#top") return document.body;
  try {
    return document.querySelector(hash);
  } catch {
    return null;
  }
}
