"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import StaticBrainOrbs from "./StaticBrainOrbs";
import { SOLUTIONS } from "@/lib/solutions";
import { SceneBoundary, useSceneVisibility } from "@/lib/useSceneVisibility";
import { useTheme } from "@/components/ThemeProvider";

/**
 * Code-split wrapper for the "one brain, solutions" scene. The heavy
 * WebGL module loads lazily behind a static SVG placeholder; users who ask
 * for reduced motion get a still composition with no pulses.
 *
 * Cost control: the canvas only mounts once the section is about to enter
 * the viewport, and its frameloop is switched to "never" whenever the
 * section is off-screen — so no GPU work happens while you read other
 * parts of the page.
 *
 * The hidden link list mirrors every orb as a real <a href>, so the solution
 * services stay reachable by keyboard, screen readers and crawlers.
 */
const BrainOrbsCanvas = dynamic(() => import("@/components/three/BrainOrbsCanvas"), {
  ssr: false,
  loading: () => <StaticBrainOrbs />,
});

export default function BrainOrbs3D({ className = "" }: { className?: string }) {
  const [reduce, setReduce] = useState(false);
  const [failed, setFailed] = useState(false);
  const [containerRef, { near, active }] = useSceneVisibility<HTMLDivElement>();
  const { theme } = useTheme();

  // Warm the heavy three.js chunk while the browser is idle, so the first
  // scroll toward this section doesn't pay for download/parse/compile.
  useEffect(() => {
    const warm = () => {
      import("@/components/three/BrainOrbsCanvas").catch(() => {});
    };
    const ric = window.requestIdleCallback?.bind(window);
    if (ric) {
      const id = ric(warm, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warm, 1200);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-near={near ? "1" : "0"}
      data-frameloop={active ? "always" : "never"}
      className={`relative h-full w-full ${className}`}
      style={{
        WebkitMaskImage:
          "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 96%, transparent)",
        maskImage:
          "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 96%, transparent)",
        WebkitMaskComposite: "intersect",
        maskComposite: "intersect",
      }}
    >
      {/* Static brain sits *behind* the canvas, so while the chunk loads, or
          while the loop is paused off-screen (blank first frame), the section
          still shows a brain that the wires are attached to. */}
      {(!near || !active || failed) && (
        <div className="absolute inset-0" aria-hidden={near && !failed ? "true" : undefined}>
          <StaticBrainOrbs />
        </div>
      )}

      {near && !failed && (
        <SceneBoundary fallback={<StaticBrainOrbs />}>
          <BrainOrbsCanvas
            reduce={reduce}
            compact={false}
            frameloop={active ? "always" : "never"}
            onFailed={() => setFailed(true)}
            theme={theme}
          />
        </SceneBoundary>
      )}

      <nav aria-label={`Our ${SOLUTIONS.length} solutions`} className="absolute left-0 top-0">
        <ul className="m-0 list-none p-0">
          {SOLUTIONS.map((solution) => (
            <li key={solution.slug} className="m-0 p-0">
              <a
                href={solution.url}
                className="sr-only rounded-full focus:not-sr-only focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-mist focus:shadow-card"
              >
                {solution.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
