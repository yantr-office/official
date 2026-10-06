"use client";

import dynamic from "next/dynamic";
import StaticMind from "./StaticMind";

/**
 * Code-split wrapper for the neural-mind 3D scene. The heavy WebGL module
 * loads lazily; phones get a lite scene (fewer wires/particles, capped DPR)
 * and the animated SVG shows while streaming. Same position server/client
 * → identical hydration trees.
 */
const NeuralMindCanvas = dynamic(
  () => import("@/components/three/NeuralMindCanvas"),
  {
    ssr: false,
    loading: () => <StaticMind />,
  }
);

export default function NeuralMind3D({ className = "" }: { className?: string }) {
  return (
    <div className={`relative h-full w-full ${className}`}>
      <NeuralMindCanvas />
    </div>
  );
}
