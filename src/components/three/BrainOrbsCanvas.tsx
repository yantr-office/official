"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Environment, Html, Lightformer } from "@react-three/drei";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { SOLUTIONS } from "@/lib/solutions";
import { buildHemisphere, buildCerebellum, buildBrainStem } from "@/components/three/brainGeometry";
import "@/lib/three-clock-patch";

/* ── Palette ─────────────────────────────────────────── */
const WHITE = new THREE.Color("#ffffff");

/* ── Scene metrics ───────────────────────────────────── */
// Brain seat: sized to fill the dome (≈70% of its radius at the brain's mid
// height) with the crown just clearing the apex, and the stem descending
// through the ring plane where the cables converge.
const BRAIN_Y = 1.72;
const BRAIN_SCALE = 0.96;
const DOME_R = 1.28;
const DOME_Y = 1.15;
const ORB_R = 0.34;
const CABLE_R = 0.022;

type RippleState = { index: number; start: number };

/* ── Easing ──────────────────────────────────────────── */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
function easeOutBack(p: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
}

/* ── Orb layouts ─────────────────────────────────────── */
/** Desktop: two fanned rows — five on top, four beneath. */
function fanPositions(): THREE.Vector3[] {
  return SOLUTIONS.map((_, i) =>
    i < 5
      ? new THREE.Vector3((i - 2) * 1.1, -0.55, 0)
      : new THREE.Vector3((i - 6.5) * 1.1, -1.85, 0)
  );
}

/** Mobile: a tight 3×3 grid under the brain. */
function gridPositions(): THREE.Vector3[] {
  return SOLUTIONS.map((_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return new THREE.Vector3((col - 1) * 1.3, -0.35 - row * 1.15, 0);
  });
}

/* ── Fiber-optic cables ──────────────────────────────── */
type Cable = {
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.TubeGeometry;
  indexCount: number;
  base: THREE.Color;
  pulse: THREE.Color;
  speed: number;
  offset: number;
};

function buildCables(positions: THREE.Vector3[]): Cable[] {
  const n = positions.length;
  return positions.map((orb, i) => {
    const angle = (i / n) * Math.PI * 2 + Math.PI / 2;
    const start = new THREE.Vector3(
      Math.cos(angle) * 0.5,
      BRAIN_Y - BRAIN_SCALE * 0.78,
      Math.sin(angle) * 0.36
    );
    const elbow = new THREE.Vector3(start.x * 2.2, 0.5, start.z * 2.8);
    const knee = new THREE.Vector3(orb.x * 0.5, orb.y + 1.05, start.z * 1.5);
    const end = new THREE.Vector3(orb.x, orb.y + ORB_R - 0.07, orb.z);
    const curve = new THREE.CatmullRomCurve3([start, elbow, knee, end], false, "catmullrom", 0.45);
    const geometry = new THREE.TubeGeometry(curve, 64, CABLE_R, 6, false);
    const base = new THREE.Color(SOLUTIONS[i].color);
    return {
      curve,
      geometry,
      indexCount: geometry.index ? geometry.index.count : 0,
      base,
      pulse: base.clone().lerp(WHITE, 0.72),
      speed: 0.32 + (i % 5) * 0.06,
      offset: (i * 0.137) % 1,
    };
  });
}

/* ── Floating service orb ────────────────────────────── */
function Orb({
  index,
  position,
  reduce,
  hovered,
  ready,
  rippleRef,
  onOver,
  onOut,
  onActivate,
}: {
  index: number;
  position: THREE.Vector3;
  reduce: boolean;
  hovered: boolean;
  ready: boolean;
  rippleRef: RefObject<RippleState | null>;
  onOver: () => void;
  onOut: () => void;
  onActivate: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const rippleMesh = useRef<THREE.Mesh>(null);
  const solution = SOLUTIONS[index];
  const Icon = solution.icon;
  const color = solution.color;

  const stop = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.stopPropagation();

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = reduce ? 999 : state.clock.elapsedTime;

    const intro = reduce ? 1 : easeOutBack(clamp01((t - 0.55 - index * 0.1) / 0.5));
    const bob = reduce ? 0 : Math.sin(t * 1.15 + index * 0.73) * 0.05;
    g.position.set(position.x, position.y + bob, position.z);

    const target = intro * (hovered ? 1.15 : 1);
    const k = 1 - Math.exp(-14 * Math.min(delta, 0.05));
    const s = THREE.MathUtils.lerp(g.scale.x, target, k);
    g.scale.setScalar(s);

    // 300ms ripple/flash fired on click.
    const mesh = rippleMesh.current;
    if (mesh) {
      const ripple = rippleRef.current;
      if (ripple && ripple.index === index) {
        const p = (performance.now() - ripple.start) / 300;
        if (p >= 1) {
          mesh.visible = false;
        } else {
          const mat = mesh.material as THREE.MeshBasicMaterial;
          mesh.visible = true;
          mesh.scale.setScalar(1 + p * 2.4);
          mat.opacity = 0.9 * (1 - p);
        }
      } else if (mesh.visible) {
        mesh.visible = false;
      }
    }
  });

  return (
    <group ref={group} position={position} scale={0}>
      {/* Frosted-glass shell — the raycast target for hover + click */}
      <mesh
        scale={[1, 1, 0.62]}
        onPointerOver={(e) => {
          stop(e);
          onOver();
        }}
        onPointerOut={(e) => {
          stop(e);
          onOut();
        }}
        onClick={(e) => {
          stop(e);
          onActivate();
        }}
      >
        <sphereGeometry args={[ORB_R, 32, 24]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.5}
          roughness={0.4}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.35}
          envMapIntensity={1.2}
          depthWrite={false}
        />
      </mesh>

      {/* Neon ring */}
      <mesh>
        <torusGeometry args={[ORB_R, 0.02, 8, 48]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>

      {/* Glowing core */}
      <mesh scale={[1, 1, 0.62]}>
        <sphereGeometry args={[ORB_R * 0.6, 24, 18]} />
        <meshBasicMaterial
          color={color}
          toneMapped={false}
          transparent
          opacity={hovered ? 1 : 0.85}
        />
      </mesh>

      {/* Click ripple */}
      <mesh ref={rippleMesh} visible={false} scale={0}>
        <torusGeometry args={[ORB_R, 0.025, 8, 40]} />
        <meshBasicMaterial
          color={color}
          toneMapped={false}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Neon-lit icon (DOM overlay, non-interactive — clicks hit the mesh) */}
      {ready && (
        <Html
          position={[0, 0, ORB_R * 0.78]}
          center
          pointerEvents="none"
          zIndexRange={[20, 0]}
        >
          <Icon
            aria-hidden="true"
            className="h-6 w-6"
            strokeWidth={1.75}
            style={{ color, filter: `drop-shadow(0 0 7px ${color})` }}
          />
        </Html>
      )}
    </group>
  );
}

/* ── Scene root ──────────────────────────────────────── */
function Scene({
  reduce,
  compact,
  hovered,
  setHovered,
  ready,
  rippleRef,
  onActivate,
}: {
  reduce: boolean;
  compact: boolean;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  ready: boolean;
  rippleRef: RefObject<RippleState | null>;
  onActivate: (i: number) => void;
}) {
  const root = useRef<THREE.Group>(null);
  const brain = useRef<THREE.Group>(null);
  const cableMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const shimmerLight = useRef<THREE.PointLight>(null);

  const positions = useMemo(() => (compact ? gridPositions() : fanPositions()), [compact]);
  const cables = useMemo(() => buildCables(positions), [positions]);

  // Full brain assembly: two folded hemispheres + cerebellum + stem.
  const brainParts = useMemo(
    () => ({
      hemiR: buildHemisphere(1),
      hemiL: buildHemisphere(-1),
      cerebellum: buildCerebellum(),
      stem: buildBrainStem(),
    }),
    []
  );

  // Shared clock uniform for the travelling emissive pulse and the fresnel
  // breathing — a ref so useFrame can write it every frame without a React
  // re-render. It is only ever read inside onBeforeCompile/useFrame callbacks,
  // never during render.
  const pulseTime = useRef({ value: 0 });

  // One shared brain material across all parts: fewer GPU state changes and a
  // single onBeforeCompile injection for the travelling activity pulse.
  const brainMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.55,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = pulseTime.current;
      shader.uniforms.uPulseColor = { value: new THREE.Color("#b9a6ff") };
      shader.uniforms.uPulseAmp = { value: reduce ? 0 : 0.5 };
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vBrainPos;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvBrainPos = position;");
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uTime;\nuniform vec3 uPulseColor;\nuniform float uPulseAmp;\nvarying vec3 vBrainPos;"
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
           // Travelling band front→back along local z; a soft leading edge keeps
           // it reading as a pulse of activity rather than a hard stripe.
           float sweep = mod(uTime * 0.55, 2.6) - 1.3;
           float band = smoothstep(0.22, 0.0, abs(vBrainPos.z - sweep));
           totalEmissiveRadiance += uPulseColor * band * uPulseAmp;`
        );
    };
    return m;
  }, [reduce]);

  // Fresnel rim — the dome silhouette, guaranteed to read on the white page
  // even where transmission is switched off on weaker GPUs. The rim intensity
  // breathes via the same shared uTime uniform (wired in onBeforeCompile, a
  // lazily-invoked callback), so nothing about the material is mutated after
  // creation and no ref is read during render.
  const fresnelMat = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec3 uColor = vec3(0.561, 0.698, 1.0);
          float breathe = 0.7 + (sin(uTime * 1.1) * 0.5 + 0.5) * 0.45;
          float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
          f = pow(f, 2.6) * breathe;
          gl_FragColor = vec4(uColor * f, f);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = pulseTime.current;
    };
    return m;
  }, []);

  // Glass quality: full (refractive transmission) on capable hardware, cheap
  // (Fresnel silhouette only) elsewhere. Seeded from static signals, then
  // downgraded at runtime if the measured frame rate sags.
  const [domeFull, setDomeFull] = useState(() => {
    if (typeof navigator === "undefined") return false;
    const cores = navigator.hardwareConcurrency ?? 4;
    const dpr = window.devicePixelRatio || 1;
    return cores >= 8 && dpr <= 1.5;
  });
  const fpsProbe = useRef({ frames: 0, time: 0, done: false });

  useEffect(
    () => () => {
      for (const c of cables) c.geometry.dispose();
      brainParts.hemiR.dispose();
      brainParts.hemiL.dispose();
      brainParts.cerebellum.dispose();
      brainParts.stem.dispose();
      brainMat.dispose();
      fresnelMat.dispose();
    },
    [cables, brainParts, brainMat, fresnelMat]
  );

  useFrame((state, delta) => {
    const t = reduce ? 999 : state.clock.elapsedTime;

    // Runtime glass-quality probe: if the full refractive dome can't hold ~50fps
    // over the first ~1.6s of active rendering, drop to the cheap silhouette.
    if (domeFull && !fpsProbe.current.done) {
      const p = fpsProbe.current;
      p.frames += 1;
      p.time += delta;
      if (p.time >= 1.6) {
        p.done = true;
        if (p.frames / p.time < 50) setDomeFull(false);
      }
    }

    // Mouse parallax — the whole scene tilts toward the cursor.
    if (root.current) {
      const k = 1 - Math.exp(-4 * Math.min(delta, 0.05));
      root.current.rotation.y = THREE.MathUtils.lerp(
        root.current.rotation.y,
        reduce ? 0 : state.pointer.x * 0.22,
        k
      );
      root.current.rotation.x = THREE.MathUtils.lerp(
        root.current.rotation.x,
        reduce ? 0 : -state.pointer.y * 0.12,
        k
      );
    }

    // Brain scales in (opaque now — transmission needs it solid), then floats
    // and turns slowly at ~12°/s so the folds catch the light.
    const bp = reduce ? 1 : easeOutCubic(clamp01(t / 0.9));
    if (brain.current) {
      brain.current.scale.setScalar(BRAIN_SCALE * (0.55 + 0.45 * bp));
      brain.current.position.set(0, BRAIN_Y + (reduce ? 0 : Math.sin(t * 0.9) * 0.05), 0);
      brain.current.rotation.set(
        reduce ? 0 : Math.sin(t * 0.4) * 0.06,
        reduce ? 0 : t * 0.21,
        reduce ? 0 : Math.sin(t * 0.55) * 0.05
      );
    }
    pulseTime.current.value = t;

    // Cables draw outward one by one; hovered cable brightens.
    for (let i = 0; i < cables.length; i++) {
      const cable = cables[i];
      const p = reduce ? 1 : easeOutCubic(clamp01((t - 0.3 - i * 0.09) / 0.75));
      cable.geometry.setDrawRange(0, Math.floor(cable.indexCount * p));

      const mat = cableMats.current[i];
      if (mat) {
        const boost = hovered === i ? 0.65 : 0.12;
        mat.color.copy(cable.base).lerp(WHITE, boost);
      }

      // Light pulses travel brain → orb once the cable is fully drawn.
      const pulse = pulses.current[i];
      if (pulse) {
        if (reduce || p < 1) {
          pulse.visible = false;
        } else {
          const speed = cable.speed * (hovered === i ? 2.6 : 1);
          const pt = (t * speed + cable.offset) % 1;
          pulse.visible = true;
          pulse.position.copy(cable.curve.getPoint(pt));
          pulse.scale.setScalar((0.7 + Math.sin(pt * Math.PI) * 0.7) * (hovered === i ? 1.5 : 1));
        }
      }
    }

    // Orbiting rim light sweeps highlights across the glass (and the brain
    // inside it). The fresnel rim breathing is driven by the shared uTime
    // uniform, so nothing here mutates the material.
    if (shimmerLight.current) {
      if (reduce) shimmerLight.current.position.set(2.4, 2.6, 2.4);
      else
        shimmerLight.current.position.set(
          Math.cos(t * 0.5) * 2.7,
          1.9 + Math.sin(t * 0.7) * 0.5,
          Math.sin(t * 0.5) * 2.7
        );
    }
  });

  return (
    <group ref={root}>
      {/* Glass dome — refractive shell on capable GPUs; the Fresnel rim below
          carries the silhouette everywhere so it never vanishes on white. */}
      {domeFull && (
        <mesh position={[0, DOME_Y, 0]}>
          <sphereGeometry args={[DOME_R, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            transmission={1}
            thickness={0.45}
            ior={1.46}
            roughness={0.06}
            metalness={0}
            color="#eef3ff"
            attenuationColor="#cdddfb"
            attenuationDistance={2.4}
            clearcoat={1}
            clearcoatRoughness={0.05}
            envMapIntensity={1.15}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      {/* Fresnel rim — the dome silhouette, additive so it reads on white */}
      <mesh position={[0, DOME_Y, 0]} material={fresnelMat}>
        <sphereGeometry args={[DOME_R * 1.004, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* Dome base ring */}
      <mesh position={[0, DOME_Y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[DOME_R, 0.035, 12, 72]} />
        <meshStandardMaterial color="#93a7d4" metalness={0.55} roughness={0.35} />
      </mesh>
      <pointLight ref={shimmerLight} intensity={5} color="#a9c4ff" distance={7} decay={2} />

      {/* Brain — opaque so the transmission pass can refract it through glass */}
      <group ref={brain} position={[0, BRAIN_Y, 0]} scale={BRAIN_SCALE}>
        <mesh geometry={brainParts.hemiR} material={brainMat} />
        <mesh geometry={brainParts.hemiL} material={brainMat} />
        <mesh geometry={brainParts.cerebellum} material={brainMat} />
        <mesh geometry={brainParts.stem} material={brainMat} />
      </group>

      {/* Fiber-optic cables */}
      {cables.map((cable, i) => (
        <mesh key={`cable-${i}`} geometry={cable.geometry} frustumCulled={false}>
          <meshBasicMaterial
            ref={(m) => {
              cableMats.current[i] = m;
            }}
            color={cable.base}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Travelling light pulses */}
      {cables.map((cable, i) => (
        <mesh
          key={`pulse-${i}`}
          visible={false}
          frustumCulled={false}
          ref={(m) => {
            pulses.current[i] = m;
          }}
        >
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial
            color={cable.pulse}
            toneMapped={false}
            transparent
            opacity={0.95}
            depthWrite={false}
          />
        </mesh>
      ))}

      {/* Nine service orbs */}
      {positions.map((pos, i) => (
        <Orb
          key={`orb-${i}`}
          index={i}
          position={pos}
          reduce={reduce}
          hovered={hovered === i}
          ready={ready}
          rippleRef={rippleRef}
          onOver={() => setHovered(i)}
          onOut={() => setHovered(null)}
          onActivate={() => onActivate(i)}
        />
      ))}

      {/* Hover tooltip */}
      {hovered !== null && (
        <Html
          position={[positions[hovered].x, positions[hovered].y + 0.62, 0]}
          center
          pointerEvents="none"
          zIndexRange={[40, 30]}
        >
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-900/10 bg-white/95 px-3.5 py-1.5 text-xs font-semibold shadow-[0_10px_30px_-12px_rgba(9,30,66,0.45)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ background: SOLUTIONS[hovered].color }}
            />
            <span style={{ color: "#0B1B4D" }}>{SOLUTIONS[hovered].title}</span>
          </div>
        </Html>
      )}
    </group>
  );
}

/* ── Canvas ──────────────────────────────────────────── */
export default function BrainOrbsCanvas({
  reduce,
  compact,
  frameloop = "always",
  onFailed,
}: {
  reduce: boolean;
  compact: boolean;
  /** "never" when the section is off-screen — stops the render loop entirely. */
  frameloop?: "always" | "never";
  /** Called if the WebGL context is lost so the caller can show a fallback. */
  onFailed?: () => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [iconsIn, setIconsIn] = useState(false);
  const rippleRef = useRef<RippleState | null>(null);
  const navTimer = useRef<number | null>(null);
  const lastNav = useRef(0);
  const router = useRouter();

  // Icons and tooltip appear only once every orb has finished popping in.
  useEffect(() => {
    if (reduce) return;
    const id = window.setTimeout(() => setIconsIn(true), 1900);
    return () => window.clearTimeout(id);
  }, [reduce]);
  const ready = reduce || iconsIn;

  useEffect(() => {
    if (hovered === null) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useEffect(
    () => () => {
      if (navTimer.current) window.clearTimeout(navTimer.current);
    },
    []
  );

  const activate = useCallback(
    (i: number) => {
      const now = performance.now();
      if (now - lastNav.current < 700) return;
      lastNav.current = now;
      rippleRef.current = { index: i, start: now };
      const url = SOLUTIONS[i].url;
      if (navTimer.current) window.clearTimeout(navTimer.current);
      navTimer.current = window.setTimeout(() => router.push(url), 300);
    },
    [router]
  );

  return (
    <Canvas
      key={compact ? "grid" : "fan"}
      frameloop={frameloop}
      dpr={[1, 1.5]}
      camera={compact ? { position: [0, -0.2, 9.6], fov: 42 } : { position: [0, 0.1, 9.2], fov: 40 }}
      gl={{ antialias: false, alpha: true, powerPreference: "default" }}
      style={{ background: "transparent" }}
      onPointerMissed={() => setHovered(null)}
      onCreated={(state) => {
        (window as unknown as Record<string, unknown>).__yantr3d = state;
        state.gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onFailed?.();
          },
          { once: true }
        );
      }}
      aria-label="3D visualization of a glowing brain in a glass dome with nine fibre-optic cables fanning out to service orbs"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 5]} intensity={1.25} />
      <directionalLight position={[-5, -2, 4]} intensity={0.55} color="#cfe0ff" />

      {/* Local studio environment (no network fetch) for glossy reflections */}
      <Environment resolution={128} frames={1}>
        <color attach="background" args={["#dbe4f7"]} />
        <Lightformer intensity={1.5} position={[0, 5, -9]} scale={[12, 12, 1]} />
        <Lightformer
          intensity={1}
          position={[-6, 1, -2]}
          scale={[8, 8, 1]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          intensity={1}
          position={[6, 1, -2]}
          scale={[8, 8, 1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer intensity={1} position={[0, 3, 7]} scale={[9, 5, 1]} />
      </Environment>

      <Scene
        reduce={reduce}
        compact={compact}
        hovered={hovered}
        setHovered={setHovered}
        ready={ready}
        rippleRef={rippleRef}
        onActivate={activate}
      />

      {/* Bloom is gated by luminance so only the neon orbs/wires glow —
          low thresholds make the whole scene (and the brain) wash out.
          MSAA is off: Intel/ANGLE resolves multisampled render targets very
          slowly through the bloom chain; bloom already softens the edges. */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={compact ? 0.5 : 0.7}
          luminanceThreshold={compact ? 0.55 : 0.5}
          luminanceSmoothing={0.3}
          mipmapBlur
          radius={0.65}
        />
      </EffectComposer>
    </Canvas>
  );
}
