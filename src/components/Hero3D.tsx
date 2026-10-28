"use client";

import dynamic from "next/dynamic";
import StaticLattice from "./StaticLattice";
import { SceneBoundary, useSceneVisibility } from "@/lib/useSceneVisibility";

/**
 * Code-split wrapper for the hero's signature 3D element. The heavy
 * WebGL module (three.js / react-three-fiber) is loaded lazily once the
 * hero nears the viewport; the canvas pauses its frameloop whenever the
 * hero is scrolled out of view so it never burns GPU while you read the
 * rest of the page. On small screens it swaps to a static lattice SVG.
 */
const LatticeCanvas = dynamic(() => import("@/components/three/LatticeCanvas"), {
  ssr: false,
  loading: () => <StaticLattice />,
});

export default function Hero3D({ className = "" }: { className?: string }) {
  const [containerRef, { near, active }] = useSceneVisibility<HTMLDivElement>();

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      {/* Static lattice behind the canvas: visible while the chunk loads and
          while the loop is paused, so the hero never renders as an empty box. */}
      {!active && (
        <div className="absolute inset-0">
          <StaticLattice />
        </div>
      )}

      {near && (
        <SceneBoundary fallback={<StaticLattice />}>
          <LatticeCanvas frameloop={active ? "always" : "never"} />
        </SceneBoundary>
      )}
    </div>
  );
}
