"use client";

import dynamic from "next/dynamic";
import StaticLattice from "./StaticLattice";

/**
 * Code-split wrapper for the hero's signature 3D element. The heavy
 * WebGL module (three.js / react-three-fiber) is loaded lazily on desktop
 * only; the canvas itself swaps to a lightweight static lattice on small
 * screens. Keeping the dynamic import in the same position across server
 * and client keeps hydration trees identical.
 */
const LatticeCanvas = dynamic(() => import("@/components/three/LatticeCanvas"), {
  ssr: false,
  loading: () => <StaticLattice />,
});

export default function Hero3D({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-full w-full ${className}`}>
      <LatticeCanvas />
    </div>
  );
}
