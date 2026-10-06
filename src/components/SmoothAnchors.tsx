"use client";

import { useEffect } from "react";
import { smoothScrollTo, targetForHash } from "@/lib/smooth";

/**
 * Global async smooth-anchor handler. Intercepts all in-page `#…` clicks
 * and animates them on requestAnimationFrame instead of jumping, so every
 * nav / footer / CTA link glides. Async — never blocks interaction.
 */
export default function SmoothAnchors() {
  useEffect(() => {
    let cancelled = false;

    async function onClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement).closest?.('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = targetForHash(href);
      if (!target) return;

      e.preventDefault();
      // Let the event loop breathe so the UI stays responsive.
      await Promise.resolve();
      if (cancelled) return;
      await smoothScrollTo(target === document.body ? 0 : target);
      if (cancelled) return;
      // Keep keyboard focus + URL in sync without triggering a jump.
      try {
        history.replaceState(null, "", href);
      } catch {
        // Non-fatal — older embedded contexts may block history access.
      }
    }

    document.addEventListener("click", onClick);
    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
