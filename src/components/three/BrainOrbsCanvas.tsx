"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefCallback,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Environment, Html, Lightformer, useGLTF } from "@react-three/drei";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { SOLUTIONS } from "@/lib/solutions";
import type { Theme } from "@/components/ThemeProvider";
import {
  createBrainAnchors,
  createWireRoutes,
  screenPointToLocal,
} from "./brainWireGeometry";
import "@/lib/three-clock-patch";

/* ── Palette ─────────────────────────────────────────── */
const WHITE = new THREE.Color("#ffffff");

/* ── Scene metrics ───────────────────────────────────── */
// Keep the lowest stem/cerebellum clear of the pedestal while the crown stays
// inside the half-dome.
const BRAIN_Y = 1.84;
const BRAIN_SCALE = 0.9;
const DOME_R = 1.28;
const DOME_Y = 1.15;
const ORB_R = 0.34;
const CABLE_R = 0.018;

type RippleState = { index: number; start: number };

/* ── Easing ──────────────────────────────────────────── */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);
/* ── Orb layouts ─────────────────────────────────────── */
/** Desktop: two fanned rows — three on top, three beneath. */
function fanPositions(): THREE.Vector3[] {
  return SOLUTIONS.map((_, i) => {
    const column = i % 3;
    const row = Math.floor(i / 3);
    return new THREE.Vector3((column - 1) * 1.1, -0.55 - row * 1.3, 0);
  });
}

/** Mobile: a tight three-column grid under the brain. */
function gridPositions(): THREE.Vector3[] {
  return SOLUTIONS.map((_, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return new THREE.Vector3((col - 1) * 1.3, -0.35 - row * 1.15, 0);
  });
}

/* ── Fiber-optic cables ──────────────────────────────── */
type Cable = {
  nodeIndex: number;
  start: THREE.Vector3;
  curve: THREE.CubicBezierCurve3;
  geometry: THREE.TubeGeometry;
  indexCount: number;
  base: THREE.Color;
  pulseTime: { value: number };
  material: THREE.MeshPhysicalMaterial;
};

function createCableMaterial(
  color: THREE.Color,
  offset: number
): { material: THREE.MeshPhysicalMaterial; pulseTime: { value: number } } {
  const pulseTime = { value: 0 };
  const material = new THREE.MeshPhysicalMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.94,
    roughness: 0.24,
    metalness: 0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWireTime = pulseTime;
    shader.uniforms.uWireOffset = { value: offset };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vWireT;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvWireT = uv.x;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uWireTime;\nuniform float uWireOffset;\nvarying float vWireT;"
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
         float pulseDistance = abs(fract(uWireTime * 0.22 + uWireOffset) - vWireT);
         float wirePulse = 1.0 - smoothstep(0.0, 0.1, pulseDistance);
         totalEmissiveRadiance += diffuseColor.rgb * wirePulse * 0.9;`
      );
  };
  return { material, pulseTime };
}

function buildCables(
  positions: THREE.Vector3[],
  brainGeometry: THREE.BufferGeometry
): Cable[] {
  const anchors = createBrainAnchors(brainGeometry, positions.length, BRAIN_Y, BRAIN_SCALE);
  const endpoints = positions.map((position) =>
    position.clone().add(new THREE.Vector3(0, ORB_R * 0.78 + 0.1, ORB_R * 0.78))
  );
  const routes = createWireRoutes(
    positions.map((position, index) => ({ index, position })),
    anchors,
    endpoints
  );

  return routes.map((route, index) => {
    const geometry = new THREE.TubeGeometry(route.curve, 48, CABLE_R, 8, false);
    const base = new THREE.Color(SOLUTIONS[route.nodeIndex].color);
    const cableShader = createCableMaterial(base, index / Math.max(routes.length, 1));
    return {
      nodeIndex: route.nodeIndex,
      start: route.start,
      curve: route.curve,
      geometry,
      indexCount: geometry.index?.count ?? 0,
      base,
      pulseTime: cableShader.pulseTime,
      material: cableShader.material,
    };
  });
}

function updateCablePulse(cable: Cable, time: number, reduced: boolean) {
  cable.pulseTime.value = reduced ? 0 : time;
}

/* ── Floating service orb ────────────────────────────── */
function Orb({
  index,
  position,
  ready,
  rippleRef,
  iconElementRef,
  onOver,
  onOut,
  onActivate,
}: {
  index: number;
  position: THREE.Vector3;
  ready: boolean;
  rippleRef: RefObject<RippleState | null>;
  iconElementRef: RefCallback<HTMLSpanElement>;
  onOver: () => void;
  onOut: () => void;
  onActivate: () => void;
}) {
  const rippleMesh = useRef<THREE.Mesh>(null);
  const solution = SOLUTIONS[index];
  const Icon = solution.icon;
  const color = solution.color;

  const stop = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.stopPropagation();

  useFrame(() => {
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
    <group name={`neural-node-${index}`} position={position}>
      {/* Frosted-glass shell — visual body */}
      <mesh scale={[1, 1, 0.62]}>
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

      {/* Generous touch hit target — keeps hover/click responsive */}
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
        <sphereGeometry args={[ORB_R * 1.35, 24, 18]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Neon ring */}
      <mesh>
        <torusGeometry args={[ORB_R, 0.02, 8, 48]} />
        <meshBasicMaterial color={color} toneMapped={false} />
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
          style={{ pointerEvents: "none" }}
          zIndexRange={[20, 0]}
        >
          <span
            ref={iconElementRef}
            className="block h-7 w-7"
            data-node-icon-index={index}
          >
            <Icon
              aria-hidden="true"
              className="h-7 w-7"
              fill="none"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color, filter: `drop-shadow(0 0 7px ${color})` }}
            />
          </span>
        </Html>
      )}
    </group>
  );
}

/* ── Scene root ──────────────────────────────────────── */
function Scene({
  reduce,
  compact,
  theme,
  hovered,
  setHovered,
  ready,
  rippleRef,
  onActivate,
}: {
  reduce: boolean;
  compact: boolean;
  theme: Theme;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  ready: boolean;
  rippleRef: RefObject<RippleState | null>;
  onActivate: (i: number) => void;
}) {
  const root = useRef<THREE.Group>(null);
  const wireMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const iconElements = useRef<(HTMLSpanElement | null)[]>([]);
  const endpointsMeasured = useRef(false);
  const shimmerLight = useRef<THREE.PointLight>(null);
  const fissureTime = useRef({ value: 0 });
  const { camera, gl, size, invalidate } = useThree();
  const isLight = theme === "light";

  const positions = useMemo(() => (compact ? gridPositions() : fanPositions()), [compact]);

  const brainAsset = useGLTF("/models/brain-hra-v1.3.glb");
  const brainGeometry = useMemo(() => {
    let geometry: THREE.BufferGeometry | undefined;
    brainAsset.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        if (geometry) throw new Error("The optimized brain asset must contain one mesh.");
        geometry = object.geometry;
      }
    });
    if (!geometry) throw new Error("The optimized brain asset contains no mesh.");
    return geometry;
  }, [brainAsset.scene]);
  const cables = useMemo(() => buildCables(positions, brainGeometry), [positions, brainGeometry]);

  // Shared clock uniform for the travelling wire pulse and the fresnel
  // breathing — a ref so useFrame can write it every frame without a React
  // re-render. It is only ever read inside onBeforeCompile/useFrame callbacks,
  // never during render.
  const pulseAmp = useRef({ value: 0.14 });
  // One shared brain material across all parts: fewer GPU state changes and a
  // single onBeforeCompile injection for the travelling activity pulse.
  const brainMat = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: "#aaa5b7",
      vertexColors: true,
      roughness: 0.52,
      metalness: 0,
      clearcoat: 0.24,
      clearcoatRoughness: 0.28,
      sheen: 0.14,
      sheenColor: new THREE.Color("#ddd6ee"),
      sheenRoughness: 0.65,
      envMapIntensity: isLight ? 0.3 : 0.58,
      wireframe: true,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = fissureTime.current;
      shader.uniforms.uPulseColor = { value: new THREE.Color("#b9a6ff") };
      shader.uniforms.uPulseAmp = pulseAmp.current;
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
           float medial = 1.0 - smoothstep(0.07, 0.2, abs(vBrainPos.x));
           float upper = smoothstep(-0.55, 0.12, vBrainPos.y);
           float fissure = medial * upper;
           vec3 seamColor = mix(
             vec3(0.24, 0.62, 1.0),
             vec3(0.92, 0.3, 0.72),
             smoothstep(-0.55, 0.72, vBrainPos.z)
           );
           float breathe = 0.75 + 0.25 * sin(uTime * 0.8);
           totalEmissiveRadiance += seamColor * fissure * (0.07 + uPulseAmp * breathe);`
        );
    };
    return m;
  }, [isLight]);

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
          vec3 uColor = vec3(0.68, 0.8, 1.0);
          float breathe = 0.82 + (sin(uTime * 1.1) * 0.5 + 0.5) * 0.48;
          float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
          f = pow(f, 2.2) * breathe;
          gl_FragColor = vec4(uColor * f, f);
        }`,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = fissureTime.current;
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

  const measureWireEndpoints = useCallback(() => {
    const sceneRoot = root.current;
    if (!ready || !sceneRoot || iconElements.current.length < positions.length) return;

    sceneRoot.updateMatrixWorld(true);
    const canvasRect = gl.domElement.getBoundingClientRect();
    if (canvasRect.width <= 0 || canvasRect.height <= 0) {
      return;
    }
    const endpoints: THREE.Vector3[] = [];

    for (let index = 0; index < positions.length; index++) {
      const element = iconElements.current[index];
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const depthReference = positions[index].clone().add(new THREE.Vector3(0, 0, ORB_R * 0.78));
      endpoints[index] = screenPointToLocal(
        rect.left + rect.width / 2,
        rect.top,
        canvasRect,
        camera,
        sceneRoot,
        depthReference
      );
    }

    const routes = createWireRoutes(
      positions.map((position, index) => ({ index, position })),
      cables.map((cable) => cable.start),
      endpoints
    );

    for (const route of routes) {
      const cable = cables.find((candidate) => candidate.nodeIndex === route.nodeIndex);
      const mesh = wireMeshes.current[route.nodeIndex];
      if (!cable || !mesh) continue;
      if (cable.curve.v3.distanceToSquared(route.end) < 1e-8) continue;

      const geometry = new THREE.TubeGeometry(route.curve, 48, CABLE_R, 8, false);
      geometry.setDrawRange(0, cable.indexCount);
      const previousGeometry = cable.geometry;
      cable.geometry = geometry;
      cable.curve = route.curve;
      cable.indexCount = geometry.index?.count ?? 0;
      mesh.geometry = geometry;
      mesh.userData.wireEndpoint = route.end.toArray();
      mesh.userData.wireControlPoints = [
        route.curve.v0.toArray(),
        route.curve.v1.toArray(),
        route.curve.v2.toArray(),
        route.curve.v3.toArray(),
      ];
      previousGeometry.dispose();
    }
    endpointsMeasured.current = true;
    invalidate();
  }, [camera, cables, gl, invalidate, positions, ready]);

  useEffect(() => {
    if (!ready) return;

    let frame = 0;
    let mounted = true;
    const scheduleMeasurement = () => {
      endpointsMeasured.current = false;
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (mounted) measureWireEndpoints();
      });
    };
    const observer = new ResizeObserver(scheduleMeasurement);
    observer.observe(gl.domElement);
    for (const element of iconElements.current) {
      if (element) observer.observe(element);
    }
    window.addEventListener("resize", scheduleMeasurement);
    window.addEventListener("scroll", scheduleMeasurement, true);
    window.addEventListener("load", scheduleMeasurement);
    document.addEventListener("load", scheduleMeasurement, true);
    void document.fonts?.ready.then(scheduleMeasurement);
    scheduleMeasurement();

    return () => {
      mounted = false;
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", scheduleMeasurement);
      window.removeEventListener("scroll", scheduleMeasurement, true);
      window.removeEventListener("load", scheduleMeasurement);
      document.removeEventListener("load", scheduleMeasurement, true);
    };
  }, [gl, measureWireEndpoints, ready, size.height, size.width]);

  useEffect(
    () => () => {
      for (const cable of cables) {
        cable.geometry.dispose();
        cable.material.dispose();
      }
      brainMat.dispose();
      fresnelMat.dispose();
    },
    [cables, brainMat, fresnelMat]
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (ready && !endpointsMeasured.current) measureWireEndpoints();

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

    fissureTime.current.value = reduce ? 0 : t;
    pulseAmp.current.value = reduce ? 0 : 0.14;

    // Wires draw out in node order; the traveling pulse is shader-only.
    for (let i = 0; i < cables.length; i++) {
      const cable = cables[i];
      const p = reduce ? 1 : easeOutCubic(clamp01((t - 0.3 - cable.nodeIndex * 0.09) / 0.75));
      cable.geometry.setDrawRange(0, Math.floor(cable.indexCount * p));
      updateCablePulse(cable, t, reduce);
      const boost = hovered === cable.nodeIndex ? 0.3 : 0;
      cable.material.color.copy(cable.base).lerp(WHITE, boost);
      cable.material.emissive.copy(cable.base).lerp(WHITE, boost);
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
    <group ref={root} name="neural-scene-root">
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
      <mesh position={[0, DOME_Y, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={1}>
        <torusGeometry args={[DOME_R, 0.035, 12, 72]} />
        <meshPhysicalMaterial
          color="#c6d6ef"
          metalness={0.08}
          roughness={0.18}
          transparent
          opacity={0.78}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.2}
          depthWrite={false}
        />
      </mesh>
      {/* Low glass plinth gives the cloche a visible seat without hiding the brain. */}
      <mesh position={[0, DOME_Y - 0.12, 0]} renderOrder={1}>
        <cylinderGeometry args={[DOME_R * 0.98, DOME_R * 0.94, 0.12, 64]} />
        <meshPhysicalMaterial
          color="#cfdef2"
          transparent
          opacity={0.2}
          transmission={0.82}
          thickness={0.18}
          ior={1.46}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.25}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, DOME_Y - 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={1}>
        <torusGeometry args={[DOME_R * 0.72, 0.012, 8, 64]} />
        <meshBasicMaterial
          color="#a6c8ff"
          toneMapped={false}
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>
      <pointLight ref={shimmerLight} intensity={2.8} color="#a9c4ff" distance={7} decay={2} />

      {/* Brain — opaque so the transmission pass can refract it through glass */}
      <group position={[0, BRAIN_Y, 0]} scale={BRAIN_SCALE}>
        <mesh geometry={brainGeometry} material={brainMat} />
      </group>

      {/* One measured, shader-pulsed tube per service node. */}
      {cables.map((cable) => (
        <mesh
          key={`neural-wire-${cable.nodeIndex}`}
          name={`neural-wire-${cable.nodeIndex}`}
          ref={(mesh) => {
            wireMeshes.current[cable.nodeIndex] = mesh;
            if (mesh) mesh.userData.nodeIndex = cable.nodeIndex;
          }}
          geometry={cable.geometry}
          material={cable.material}
          frustumCulled={false}
          raycast={() => null}
          renderOrder={2}
        />
      ))}

      {/* Service nodes; both the layout and wire count follow SOLUTIONS. */}
      {positions.map((pos, i) => (
        <Orb
          key={`orb-${i}`}
          index={i}
          position={pos}
          ready={ready}
          rippleRef={rippleRef}
          iconElementRef={(element) => {
            iconElements.current[i] = element;
          }}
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
          style={{ pointerEvents: "none" }}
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
  theme,
}: {
  reduce: boolean;
  compact: boolean;
  /** "never" when the section is off-screen — stops the render loop entirely. */
  frameloop?: "always" | "never";
  /** Called if the WebGL context is lost so the caller can show a fallback. */
  onFailed?: () => void;
  theme: Theme;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [iconsIn, setIconsIn] = useState(false);

  const isLight = theme === "light";
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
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
      frameloop={frameloop}
      dpr={mobile ? 1 : [1, 1.5]}
      camera={compact ? { position: [0, -0.2, 7.5], fov: 42 } : { position: [0, 0.1, 7.4], fov: 42 }}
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
      aria-label={`3D visualization of a glowing brain in a glass dome with ${SOLUTIONS.length} fiber-optic cables connected to service orbs`}
    >
      <ambientLight intensity={isLight ? 0.18 : 0.55} />
      <directionalLight position={[4, 6, 5]} intensity={isLight ? 0.45 : 1.25} />
      <directionalLight position={[-5, -2, 4]} intensity={isLight ? 0.2 : 0.55} color="#cfe0ff" />

      {/* Local studio environment (no network fetch) for glossy reflections */}
      <Environment resolution={128} frames={1}>
        <color attach="background" args={[isLight ? "#ffffff" : "#dbe4f7"]} />
        <Lightformer intensity={isLight ? 0.5 : 1.5} position={[0, 5, -9]} scale={[12, 12, 1]} />
        <Lightformer
          intensity={isLight ? 0.35 : 1}
          position={[-6, 1, -2]}
          scale={[8, 8, 1]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          intensity={isLight ? 0.35 : 1}
          position={[6, 1, -2]}
          scale={[8, 8, 1]}
          rotation-y={-Math.PI / 2}
        />
        <Lightformer intensity={isLight ? 0.4 : 1} position={[0, 3, 7]} scale={[9, 5, 1]} />
      </Environment>

      <Suspense fallback={null}>
        <Scene
          reduce={reduce}
          compact={compact}
          theme={theme}
          hovered={hovered}
          setHovered={setHovered}
          ready={ready}
          rippleRef={rippleRef}
          onActivate={activate}
        />
      </Suspense>

      {/* Bloom is gated by luminance so only the neon orbs/wires glow —
          low thresholds make the whole scene (and the brain) wash out.
          MSAA is off: Intel/ANGLE resolves multisampled render targets very
          slowly through the bloom chain; bloom already softens the edges. */}
      {!mobile && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={compact ? 0.5 : 0.7}
            luminanceThreshold={compact ? 0.55 : 0.5}
            luminanceSmoothing={0.3}
            mipmapBlur
            radius={0.65}
          />
        </EffectComposer>
      )}
    </Canvas>
  );
}
