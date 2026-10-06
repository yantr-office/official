"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import "@/lib/three-clock-patch";
import { useReducedMotion } from "framer-motion";

/** Atlassian-style palette: blues + dark navy on white. */
const BLUE = "#0052CC";
const BRIGHT = "#0065FF";
const PULSE = "#7FB3FF";
const NAVY = "#172B4D";

const WIRE_COUNT_DESKTOP = 10;
const WIRE_COUNT_MOBILE = 6;

/* Landmarks in face-profile shape space (converted to world below). */
const BRAIN_SHAPE: [number, number] = [0.15, 0.7];
const BROW_SHAPE: [number, number] = [-0.57, 0.8];
const EAR_SHAPE: [number, number] = [0.32, 0.28];

/**
 * Human face + shoulders in side profile (chest → throat → jaw → chin →
 * lips → nose → brow → forehead → crown → skull → neck → shoulders).
 * Smoothed with a spline so the silhouette reads instantly as a person,
 * then extruded into a techy "bust".
 */
function headProfileGeometry() {
  const pts: [number, number][] = [
    [-0.55, -1.55], // chest front, base
    [-0.45, -1.15], // chest front
    [0.05, -0.9], // throat
    [0.18, -0.62], // under jaw
    [-0.35, -0.48], // jaw
    [-0.78, -0.36], // chin
    [-0.86, -0.18], // lower lip
    [-0.8, -0.04], // mouth
    [-0.9, 0.1], // upper lip
    [-0.82, 0.24], // under nose
    [-1.08, 0.4], // nose tip
    [-0.86, 0.6], // nose bridge
    [-0.9, 0.82], // brow
    [-0.78, 1.12], // forehead
    [-0.4, 1.46], // frontal skull
    [0.28, 1.6], // crown
    [0.95, 1.32], // back skull
    [1.18, 0.78], // occiput
    [1.12, 0.08], // back of head
    [0.95, -0.55], // neck back
    [1.15, -1.0], // trapezius
    [1.5, -1.35], // shoulder back
    [1.55, -1.55], // shoulder back, base
  ];
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  shape.splineThru(pts.slice(1).map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.95,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.center();
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const center = new THREE.Vector3();
  bb.getCenter(center);
  const halfDepth = (bb.max.z - bb.min.z) / 2;
  return { geo, center, halfDepth };
}

type HeadGeometry = ReturnType<typeof headProfileGeometry>;

/** Shape-space (x, y) landmark → world position on the centered bust. */
function landmark(head: HeadGeometry, x: number, y: number, z = 0): [number, number, number] {
  return [x - head.center.x, y - head.center.y, z];
}

type Wire = {
  curve: THREE.CatmullRomCurve3;
  line: THREE.Line;
  speed: number;
  offset: number;
};

/** Fan of "neuralink threads" from the brain out the back of the head. */
function useWires(count: number, brainPos: [number, number, number]) {
  return useMemo<Wire[]>(() => {
    const wires: Wire[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1); // 0 → 1 top to bottom
      const angle = THREE.MathUtils.lerp(-1.0, 1.0, t);
      // Start on the brain surface (right/back side, inside the skull).
      const start = new THREE.Vector3(
        brainPos[0] + 0.55 + Math.cos(angle * 0.6) * 0.3,
        brainPos[1] + Math.sin(angle) * 0.8,
        (i % 2 === 0 ? 1 : -1) * (0.2 + (i % 3) * 0.16)
      );
      const mid = new THREE.Vector3(
        start.x + 0.85,
        start.y * 0.9 + 0.1,
        start.z * 1.7
      );
      const end = new THREE.Vector3(
        2.55,
        0.35 + Math.sin(angle) * 1.35,
        (i % 2 === 0 ? 1 : -1) * (0.85 + (i % 3) * 0.3)
      );
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(
        curve.getPoints(48)
      );
      // Built as a THREE.Line object (rendered via <primitive />) so JSX
      // never confuses it with the SVG <line> element.
      const line = new THREE.Line(
        lineGeometry,
        new THREE.LineBasicMaterial({
          color: new THREE.Color(BRIGHT),
          transparent: true,
          opacity: 0.5,
        })
      );
      line.frustumCulled = false;
      wires.push({
        curve,
        line,
        speed: 0.35 + (i % 4) * 0.12,
        offset: (i * 0.37) % 1,
      });
    }
    return wires;
  }, [count, brainPos]);
}

/**
 * Human brain: two folded hemispheres with a longitudinal fissure, plus a
 * brainstem stub. Gyri (folds) come from ridged noise displaced along the
 * surface normal; sulci (crevices) are baked into vertex colors so the
 * folds read even in flat light.
 */
function hemisphereGeometry(side: 1 | -1) {
  const geo = new THREE.SphereGeometry(0.8, 72, 52);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const crown = new THREE.Color("#8FBEFF");
  const mid = new THREE.Color(BLUE);
  const crevice = new THREE.Color("#0A1F44");
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.8;
    const ny = v.y / 0.8;
    const nz = v.z / 0.8;

    // Ridged fold noise — winding gyri, sharper valleys.
    const f1 = 1 - Math.abs(Math.sin(nx * 7.3 + Math.sin(ny * 5.1 + nz * 3.7) * 1.4));
    const f2 = 1 - Math.abs(Math.sin(ny * 9.1 + nz * 6.3 + Math.sin(nx * 4.2) * 1.1));
    const f3 = 1 - Math.abs(Math.sin((nx + ny + nz) * 5.6 + 1.7));
    const fold = f1 * 0.5 + f2 * 0.32 + f3 * 0.18; // 0 = valley, 1 = crown

    const dir = v.clone().normalize();
    const radius = 0.8 + (fold - 0.45) * 0.13;
    let x = dir.x * radius;
    let y = dir.y * radius * 1.02;
    const z = dir.z * radius * 1.12;

    // Flatten the underside (temporal region).
    if (ny < -0.5) y *= 0.9;

    // Longitudinal fissure: flatten the inner wall near the mid-plane.
    const inner = side * nx; // < 0 means facing the other hemisphere
    if (inner < 0.05) {
      const wallPush = (0.05 - inner) * 0.5;
      x += side * wallPush * 0.4;
    }

    // Place the hemisphere left / right of centre.
    x += side * 0.3;

    pos.setXYZ(i, x, y, z);

    // Vertex color: dark valleys → blue slopes → bright crowns.
    if (fold < 0.45) c.lerpColors(crevice, mid, fold / 0.45);
    else c.lerpColors(mid, crown, (fold - 0.45) / 0.55);
    // Slightly shadow the fissure wall for depth.
    if (inner < 0.05) c.lerp(crevice, 0.35);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function useBrainGeometry() {
  return useMemo(
    () => ({ left: hemisphereGeometry(-1), right: hemisphereGeometry(1) }),
    []
  );
}

function useHeadGeometry() {
  return useMemo(() => headProfileGeometry(), []);
}

function MindScene({
  visibleRef,
  compact,
}: {
  visibleRef: RefObject<boolean>;
  compact: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const brain = useRef<THREE.Group>(null);
  const surge = useRef<THREE.PointLight>(null);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const brainMats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const reduce = useReducedMotion();
  const head = useHeadGeometry();
  const brainGeometry = useBrainGeometry();
  const brainPos = useMemo(
    (): [number, number, number] => [
      BRAIN_SHAPE[0] - head.center.x,
      BRAIN_SHAPE[1] - head.center.y,
      0,
    ],
    [head]
  );
  const wires = useWires(
    compact ? WIRE_COUNT_MOBILE : WIRE_COUNT_DESKTOP,
    brainPos
  );

  const browL = landmark(head, BROW_SHAPE[0], BROW_SHAPE[1], head.halfDepth + 0.02);
  const browR = landmark(head, BROW_SHAPE[0], BROW_SHAPE[1], -head.halfDepth - 0.02);
  const earL = landmark(head, EAR_SHAPE[0], EAR_SHAPE[1], head.halfDepth * 0.9);
  const earR = landmark(head, EAR_SHAPE[0], EAR_SHAPE[1], -head.halfDepth * 0.9);

  useFrame((state) => {
    if (!visibleRef.current) return;
    const time = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;

    if (reduce) {
      // Static composed frame — still face the camera nicely.
      g.rotation.y = -0.35;
      return;
    }

    // Slow orbital drift + pointer-follow, both lerped for buttery motion.
    // (Touch devices have no hover — pointer rests at centre, drift remains.)
    g.rotation.y = THREE.MathUtils.lerp(
      g.rotation.y,
      -0.35 + state.pointer.x * 0.3 + Math.sin(time * 0.18) * 0.06,
      0.04
    );
    g.rotation.x = THREE.MathUtils.lerp(
      g.rotation.x,
      state.pointer.y * 0.15 + Math.cos(time * 0.15) * 0.03,
      0.04
    );

    // Brain "breathes" — gentle scale + emissive surge like firing neurons.
    const breath = Math.sin(time * 1.8) * 0.5 + 0.5;
    if (brain.current) {
      const s = 0.85 + breath * 0.04;
      brain.current.scale.set(s, s, s);
    }
    for (const m of brainMats.current) {
      if (m) m.emissiveIntensity = 0.28 + breath * 0.4;
    }
    if (surge.current) {
      surge.current.intensity = 14 + breath * 16 + Math.sin(time * 7.3) * 4;
    }

    // Electricity pulses ride each wire brain → interface node.
    for (let i = 0; i < wires.length; i++) {
      const mesh = pulses.current[i];
      if (!mesh) continue;
      const w = wires[i];
      const t = (time * w.speed + w.offset) % 1;
      const p = w.curve.getPoint(t);
      mesh.position.copy(p);
      // Swell at the head of the pulse, shrink at the tail.
      const swell = 0.75 + Math.sin(t * Math.PI) * 0.6;
      mesh.scale.setScalar(swell);
    }
  });

  return (
    <group ref={group} rotation={[0, -0.35, 0]}>
      {/* Human bust — obsidian glass: dark, glossy, semi-transparent so the
          glowing brain reads through from inside */}
      <mesh geometry={head.geo}>
        <meshPhysicalMaterial
          color="#0b0e17"
          transparent
          opacity={0.72}
          roughness={0.28}
          metalness={0.55}
          clearcoat={1}
          clearcoatRoughness={0.25}
        />
      </mesh>
      <mesh geometry={head.geo}>
        <meshBasicMaterial color={BRIGHT} wireframe transparent opacity={0.22} />
      </mesh>

      {/* Eyebrow ridges */}
      {[browL, browR].map((pos, i) => (
        <mesh
          key={`brow-${i}`}
          position={pos}
          rotation={[0, 0, Math.PI / 2 - 1.2]}
        >
          <torusGeometry args={[0.11, 0.014, 8, 24, 2.4]} />
          <meshBasicMaterial color={NAVY} transparent opacity={0.7} />
        </mesh>
      ))}

      {/* Ears */}
      {[earL, earR].map((pos, i) => (
        <group key={`ear-${i}`} position={pos}>
          <mesh>
            <torusGeometry args={[0.13, 0.032, 10, 28]} />
            <meshBasicMaterial color={BLUE} transparent opacity={0.6} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.06, 0.016, 8, 20]} />
            <meshBasicMaterial color={BRIGHT} transparent opacity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Human brain — two folded hemispheres + brainstem, inside the skull */}
      <Float speed={reduce ? 0 : 1.6} rotationIntensity={0.4} floatIntensity={0.5}>
        <group ref={brain} position={brainPos} scale={0.85}>
          {[brainGeometry.left, brainGeometry.right].map((geo, i) => (
            <mesh key={`hemi-${i}`} geometry={geo}>
              <meshStandardMaterial
                ref={(m) => {
                  brainMats.current[i] = m;
                }}
                vertexColors
                emissive={BRIGHT}
                emissiveIntensity={0.35}
                metalness={0.35}
                roughness={0.45}
              />
            </mesh>
          ))}
          {/* Brainstem stub down toward the neck */}
          <mesh position={[0.05, -1.05, -0.1]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.09, 0.5, 20]} />
            <meshStandardMaterial color={NAVY} roughness={0.55} metalness={0.2} />
          </mesh>
        </group>
      </Float>

      {/* Interface band — the "chip" ring the threads plug into */}
      <mesh position={[2.55, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.5, 0.035, 12, 80]} />
        <meshBasicMaterial color={NAVY} transparent opacity={0.55} />
      </mesh>
      <mesh position={[2.55, 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[1.5, 0.012, 8, 80]} />
        <meshBasicMaterial color={BRIGHT} transparent opacity={0.9} />
      </mesh>

      {/* Neuralink threads */}
      {wires.map((w, i) => (
        <primitive key={`wire-${i}`} object={w.line} />
      ))}

      {/* Interface nodes where threads land */}
      {wires.map((w, i) => {
        const p = w.curve.getPoint(1);
        return (
          <mesh key={`node-${i}`} position={[p.x, p.y, p.z]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshBasicMaterial color={i % 3 === 0 ? NAVY : BRIGHT} transparent opacity={0.95} />
          </mesh>
        );
      })}

      {/* Electricity pulses travelling brain → chip */}
      {wires.map((w, i) => (
        <mesh
          key={`pulse-${i}`}
          ref={(m) => {
            pulses.current[i] = m;
          }}
        >
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshBasicMaterial color={PULSE} transparent opacity={0.95} />
        </mesh>
      ))}

      {/* Surge light — the visible "electricity" glow inside the head */}
      <pointLight ref={surge} position={[0.5, 0.6, 0.6]} intensity={20} color={BRIGHT} distance={7} />

      <Sparkles
        count={compact ? 50 : 90}
        scale={[8, 6, 6]}
        size={2.4}
        speed={reduce ? 0 : 0.35}
        opacity={0.5}
        color={BRIGHT}
      />
    </group>
  );
}

/**
 * "Neural mesh" — a human face with a folded brain inside the skull, wires
 * plugging the brain into an interface ring, electricity visibly flowing
 * outward. Transparent canvas so it layers over the section backdrop.
 * Async-loaded (see NeuralMind3D); renders on all screen sizes — a lite
 * scene (fewer wires/particles, capped DPR, pulled-back camera) on phones.
 */
export default function NeuralMindCanvas() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );
  const wrap = useRef<HTMLDivElement>(null);
  const visibleRef = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pause the scene while off-screen so scrolling stays smooth.
  useEffect(() => {
    const target = wrap.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" style={{ touchAction: "pan-y" }}>
    <Canvas
      dpr={isMobile ? [1, 1.5] : [1, 1.75]}
      camera={{ position: [0.4, 0.3, isMobile ? 8.6 : 8], fov: 42 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
      aria-label="3D visualization of a human face with a brain inside the skull, wires connecting the brain to an interface, electricity flowing through them"
    >
      <ambientLight intensity={0.9} />
      <pointLight position={[6, 4, 6]} intensity={50} color={BLUE} />
      <pointLight position={[-6, -3, 4]} intensity={30} color={BRIGHT} />
      <MindScene visibleRef={visibleRef} compact={isMobile} />
    </Canvas>
    </div>
  );
}
