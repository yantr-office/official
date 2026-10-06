"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Sparkles, Float } from "@react-three/drei";
import * as THREE from "three";
import "@/lib/three-clock-patch";
import { useReducedMotion } from "framer-motion";
import StaticLattice from "../StaticLattice";

/** Number of lattice nodes. Kept moderate — cheap instancing via Points. */
const NODE_COUNT = 220;

/** Atlassian-style palette: blues + dark navy. */
const BLUE = "#0052CC";
const BRIGHT_BLUE = "#0065FF";
const NAVY = "#172B4D";

/** Fibonacci-sphere point distribution — organic "growth lattice". */
function fibonacciSphere(count: number, radius: number) {
  const positions: number[] = [];
  const colors: number[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  const primary = new THREE.Color(BLUE);
  const bright = new THREE.Color(BRIGHT_BLUE);
  const dark = new THREE.Color(NAVY);

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = phi * i;
    positions.push(
      Math.cos(theta) * r * radius,
      y * radius,
      Math.sin(theta) * r * radius
    );

    const t = i / count;
    const c = t < 0.6 ? primary : t < 0.85 ? bright : dark;
    colors.push(c.r, c.g, c.b);
  }
  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
  };
}

/** k-nearest-neighbour edges between nearby nodes → connecting wires. */
function buildEdges(
  positions: Float32Array,
  k = 3,
  maxDistSq = 1.45 * 1.45
) {
  const n = positions.length / 3;
  const idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const ix = positions[i * 3];
    const iy = positions[i * 3 + 1];
    const iz = positions[i * 3 + 2];
    const dists: { d: number; j: number }[] = [];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const dx = ix - positions[j * 3];
      const dy = iy - positions[j * 3 + 1];
      const dz = iz - positions[j * 3 + 2];
      dists.push({ d: dx * dx + dy * dy + dz * dz, j });
    }
    dists.sort((a, b) => a.d - b.d);
    for (let t = 0; t < k; t++) {
      if (dists[t].d <= maxDistSq) idx.push(i, dists[t].j);
    }
  }
  return idx;
}

/** Procedurally generated soft round sprite so nodes glow, not square. */
function useGlowTexture() {
  return useMemo(() => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.3, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);
}

function LatticeScene() {
  const group = useRef<THREE.Group>(null);
  const shell = useRef<THREE.Mesh>(null);
  const reduce = useReducedMotion();
  const texture = useGlowTexture();
  // Scroll progress is sampled asynchronously (rAF-throttled) so useFrame
  // never touches the DOM — no layout thrash, steady 60fps.
  const scrollProgress = useRef(0);
  const visible = useRef(true);

  useEffect(() => {
    let ticking = false;
    const sample = () => {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.current = Math.min(1, Math.max(0, window.scrollY / max));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sample);
      }
    };
    sample();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const el = group.current?.parent?.parent as unknown as HTMLElement | null;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    // Observe the canvas container to pause rotation off-screen.
    const canvas = document.querySelector("canvas");
    if (canvas?.parentElement) observer.observe(canvas.parentElement);
    return () => observer.disconnect();
  }, []);

  const { points, colors, edges } = useMemo(() => {
    const nodeData = fibonacciSphere(NODE_COUNT, 2);
    const idx = buildEdges(nodeData.positions);
    const verts = new Float32Array(idx.length * 3);
    idx.forEach((vi, t) => {
      verts[t * 3] = nodeData.positions[vi * 3];
      verts[t * 3 + 1] = nodeData.positions[vi * 3 + 1];
      verts[t * 3 + 2] = nodeData.positions[vi * 3 + 2];
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    return {
      points: nodeData.positions,
      colors: nodeData.colors,
      edges: edgeGeo,
    };
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g || !visible.current) return;
    // Clamp delta so tab-switch spikes can't cause jumps.
    const dt = Math.min(delta, 0.05);

    if (!reduce) {
      g.rotation.y += dt * 0.14;
      const progress = scrollProgress.current;
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, state.pointer.y * 0.28 - progress * 0.5, 0.05);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, state.pointer.x * 0.18, 0.05);
      g.position.y = THREE.MathUtils.lerp(g.position.y, -progress * 1.4, 0.05);
    }
  });

  return (
    <group ref={group}>
      {/* Connecting wires */}
      <lineSegments geometry={edges} frustumCulled={false}>
        <lineBasicMaterial color={BLUE} transparent opacity={0.32} />
      </lineSegments>

      {/* Glowing nodes */}
      <Points
        positions={points}
        colors={colors}
        stride={3}
        frustumCulled={false}
      >
        <PointMaterial
          transparent
          vertexColors
          size={0.16}
          sizeAttenuation
          depthWrite={false}
          map={texture}
          blending={THREE.AdditiveBlending}
        />
      </Points>

      {/* Outer wireframe shell */}
      <mesh ref={shell}>
        <icosahedronGeometry args={[2.05, 1]} />
        <meshBasicMaterial wireframe color={BLUE} transparent opacity={0.14} />
      </mesh>

      {/* Inner core */}
      <Float speed={reduce ? 0 : 1.4} rotationIntensity={0.6} floatIntensity={0.8}>
        <mesh>
          <icosahedronGeometry args={[0.82, 1]} />
          <meshStandardMaterial
            color={BLUE}
            emissive={BLUE}
            emissiveIntensity={0.55}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
      </Float>

      <Sparkles
        count={120}
        scale={[7, 7, 7]}
        size={2.2}
        speed={reduce ? 0 : 0.3}
        opacity={0.45}
        color={BRIGHT_BLUE}
      />
    </group>
  );
}

/**
 * The hero's signature 3D element — "a growth lattice". Renders in a
 * transparent canvas so it layers over the section backdrop. On small
 * screens it swaps to the static SVG lattice so the WebGL cost never hits
 * mobile users. Mounted asynchronously via next/dynamic + Suspense.
 */
export default function LatticeCanvas() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (isMobile) return <StaticLattice />;

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      aria-label="Animated 3D lattice of connected nodes representing systems scaling together"
    >
      <ambientLight intensity={0.9} />
      <pointLight position={[6, 4, 6]} intensity={60} color={BLUE} />
      <pointLight position={[-6, -3, 4]} intensity={35} color={BRIGHT_BLUE} />
      <pointLight position={[0, 5, -6]} intensity={22} color={NAVY} />
      <LatticeScene />
    </Canvas>
  );
}
