import * as THREE from "three";

/**
 * Procedural brain geometry for the Yantr "one brain" scene.
 *
 * Built as separate meshes so the pieces read anatomically from the front and
 * the side at ~300px on screen:
 *
 *  - Two cerebral hemispheres (lobes) with a real longitudinal fissure between
 *    them along the centre line (x = 0).
 *  - Gyri/sulci come from *domain-warped ridged noise* — the warping is what
 *    makes the folds long and winding instead of a field of random bumps. Fold
 *    height is displaced along the surface normal; the same field is baked into
 *    vertex colours so the grooves stay legible even in flat light.
 *  - A smaller cerebellum at the rear-bottom with finer horizontal grooves.
 *  - A short tapered brain stem going down from the rear-bottom.
 *
 * The overall profile is tuned to read as a brain: wider toward the rear,
 * a slightly flattened base, a gently domed top, and symmetric-but-not-identical
 * hemispheres (the left lobe mirrors the fold field but carries a small seed
 * offset so the two are never perfectly identical).
 *
 * Everything here runs once (in a useMemo) and disposes in the caller.
 */

/* ── Noise ───────────────────────────────────────────── */
/** Cheap smooth 3D value noise in [0,1]. Deterministic, no deps. */
function hash3(x: number, y: number, z: number): number {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = smooth(xf);
  const v = smooth(yf);
  const w = smooth(zf);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const c000 = hash3(xi, yi, zi);
  const c100 = hash3(xi + 1, yi, zi);
  const c010 = hash3(xi, yi + 1, zi);
  const c110 = hash3(xi + 1, yi + 1, zi);
  const c001 = hash3(xi, yi, zi + 1);
  const c101 = hash3(xi + 1, yi, zi + 1);
  const c011 = hash3(xi, yi + 1, zi + 1);
  const c111 = hash3(xi + 1, yi + 1, zi + 1);

  const x00 = lerp(c000, c100, u);
  const x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u);
  const x11 = lerp(c011, c111, u);
  const y0 = lerp(x00, x10, v);
  const y1 = lerp(x01, x11, v);
  return lerp(y0, y1, w);
}

/** Fractal Brownian motion over valueNoise. */
function fbm(x: number, y: number, z: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, z * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/** Create compact periodic surface maps for subtle fine relief and groove shading. */
export function createBrainDetailMaps(): {
  normal: THREE.DataTexture;
  ao: THREE.DataTexture;
} {
  const width = 512;
  const height = 256;
  const tau = Math.PI * 2;
  const reliefAt = (u: number, v: number) => {
    const angle = u * tau;
    const latitude = (v - 0.5) * Math.PI;
    const warp = 3.1 * Math.sin(angle * 5 + latitude * 6);
    const major = 1 - Math.abs(Math.sin(latitude * 42 + warp + angle * 2.4));
    const minor =
      1 -
      Math.abs(
        Math.sin(latitude * 73 + 1.25 * Math.sin(angle * 9 - latitude * 7) + angle * 5.2)
      );
    return Math.pow(major, 1.5) * 0.72 + Math.pow(minor, 1.25) * 0.28;
  };
  const normalData = new Uint8Array(width * height * 4);
  const aoData = new Uint8Array(width * height * 4);
  const du = 1 / width;
  const dv = 1 / height;

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const h = reliefAt(u, v);
      const dx = (reliefAt(u + du, v) - reliefAt(u - du, v)) / (2 * du);
      const dy =
        (reliefAt(u, Math.min(1, v + dv)) - reliefAt(u, Math.max(0, v - dv))) /
        (2 * dv);
      const nx = -dx * 0.0026;
      const ny = -dy * 0.0026;
      const inverseLength = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const offset = (y * width + x) * 4;

      normalData[offset] = Math.round((nx * inverseLength * 0.5 + 0.5) * 255);
      normalData[offset + 1] = Math.round((ny * inverseLength * 0.5 + 0.5) * 255);
      normalData[offset + 2] = Math.round((inverseLength * 0.5 + 0.5) * 255);
      normalData[offset + 3] = 255;

      const occlusion = Math.round((0.72 + h * 0.28) * 255);
      aoData[offset] = occlusion;
      aoData[offset + 1] = occlusion;
      aoData[offset + 2] = occlusion;
      aoData[offset + 3] = 255;
    }
  }

  const normal = new THREE.DataTexture(normalData, width, height, THREE.RGBAFormat);
  normal.colorSpace = THREE.NoColorSpace;
  normal.wrapS = THREE.RepeatWrapping;
  normal.needsUpdate = true;

  const ao = new THREE.DataTexture(aoData, width, height, THREE.RGBAFormat);
  ao.colorSpace = THREE.NoColorSpace;
  ao.wrapS = THREE.RepeatWrapping;
  ao.needsUpdate = true;

  return { normal, ao };
}

/**
 * Domain-warped ridged fold field in [0,1], ~1.0 on ridge crests.
 *
 * The trick that turns "noisy bumps" into "long winding gyri" is the domain
 * warp: we sample the ridged noise at coordinates that are themselves pushed
 * around by a slower fbm, so the ridge isolines meander instead of running
 * straight. A second, finer octave adds sulcal detail.
 */
function foldField(x: number, y: number, z: number, warpAmt: number, ridgeFreq: number): number {
  // Warp the sample position with a low-frequency fbm.
  const qx = x + warpAmt * (fbm(x * 0.9 + 5.2, y * 0.9, z * 0.9, 2) - 0.5);
  const qy = y + warpAmt * (fbm(x * 0.9, y * 0.9 + 1.3, z * 0.9 + 7.7, 2) - 0.5);
  const qz = z + warpAmt * (fbm(x * 0.9 + 9.1, y * 0.9 + 3.4, z * 0.9, 2) - 0.5);

  // Ridged noise at the warped coordinates: 1 - |2n-1| puts sharp crests.
  const r1 = 1 - Math.abs(2 * valueNoise(qx * ridgeFreq, qy * ridgeFreq, qz * ridgeFreq) - 1);
  const r2 =
    1 -
    Math.abs(
      2 * valueNoise(qx * ridgeFreq * 2.1 + 11, qy * ridgeFreq * 2.1, qz * ridgeFreq * 2.1 + 4) - 1
    );
  // Weight the coarse ridges higher; fine octave only softens the surface.
  return r1 * 0.72 + r2 * 0.28;
}

/* ── Palette (baked into vertex colours) ────────────── */
// Authored for the WHITE page background and a bright studio rig. Crests stay
// light lavender, but the flanks drop to a saturated violet and the sulci to a
// deep indigo so the folds keep real contrast under bloom + clearcoat instead
// of washing out to a pale blob.
const C_CREST = new THREE.Color("#d6d2df");
const C_MID = new THREE.Color("#958da3");
const C_SULCUS = new THREE.Color("#514a60");
const C_DEEP = new THREE.Color("#302a39");

const tmpColor = new THREE.Color();

/* ── Shared displacement helper ─────────────────────── */
type LobeParams = {
  side: 1 | -1;
  cx: number; // hemisphere centre offset in x
  ax: number; // x semi-axis of the lobe
  ay: number; // y semi-axis
  az: number; // z semi-axis
  seed: number; // per-lobe offset so folds are symmetric-but-not-identical
  foldAmp: number;
  warpAmt: number;
  ridgeFreq: number;
  wallX: number; // medial wall position (fissure gap edge)
};

/**
 * Reshape a unit-sphere vertex into a folded cerebral lobe.
 *
 * Stages (in order):
 *  1. Ellipsoid reshape + offset to the lobe's side.
 *  2. Medial squeeze — softly flatten the inner face toward the fissure wall so
 *     the two lobes never cross x = 0, leaving a clean longitudinal gap.
 *  3. Whole-brain envelope — widen the rear, flatten the base, dome the top.
 *  4. Fissure groove — carve a deeper valley along the top medial edge.
 *  5. Gyri — displace along the (approximate) normal by the fold field.
 */
function shapeLobe(dx: number, dy: number, dz: number, p: LobeParams): THREE.Vector3 {
  // 1. Ellipsoid reshape, then move to this lobe's side.
  let x = p.cx + p.ax * dx;
  let y = p.ay * dy;
  let z = p.az * dz;

  // 2. Medial squeeze: soften (don't hard-clamp) anything that crosses the
  //    fissure wall, producing a flattened inner face.
  const wall = p.side * p.wallX;
  if (p.side * x < p.side * wall) {
    x = wall + (x - wall) * 0.18;
  }

  // 3. Whole-brain envelope (applied in the shared, side-agnostic frame).
  //    Wider rear (z<0), flatter base (y<0), gently domed top (y>0).
  const rear = THREE.MathUtils.clamp(-dz, 0, 1); // 1 at the occipital pole
  const front = THREE.MathUtils.clamp(dz, 0, 1);
  x *= 1 + 0.1 * rear - 0.05 * front; // occiput flares, frontal narrows a touch
  if (y < 0) y *= 0.86; // flatten the underside
  const dome = THREE.MathUtils.clamp(dy, 0, 1);
  y *= 1 + 0.06 * dome; // lift the crown into a soft dome

  // Temporal lobe: a slight lateral bulge low-and-forward on each side.
  const temporal = THREE.MathUtils.clamp(-dy * 0.5 + dz * 0.4 + 0.35, 0, 1);
  x += p.side * 0.05 * temporal * (1 - Math.abs(dz));

  // 4. Longitudinal fissure: deepen the groove along the top medial edge so
  //    the two hemispheres read as distinct lobes, not one merged mass.
  const medial = THREE.MathUtils.clamp(1 - Math.abs(x) / (p.wallX + 0.32), 0, 1);
  const top = THREE.MathUtils.clamp(dy, 0, 1);
  const fissure = medial * top * top;
  y -= fissure * 0.26; // push the top-medial edge down into a deep valley
  x += p.side * fissure * 0.09; // and apart, opening a visible gap on top

  // 5. Gyri: displace outward/inward along the radial direction by the folds.
  //    Mirror x for the left lobe so the pattern is symmetric, then add the
  //    per-lobe seed so it isn't a perfect reflection.
  const fx = p.side * x + p.seed;
  const fy = y + p.seed * 0.5;
  const fz = z;
  const fold = foldField(fx, fy, fz, p.warpAmt, p.ridgeFreq);

  // Baseline radius so crests rise and sulci sink around the neutral surface.
  const r = 1 + (fold - 0.5) * p.foldAmp;
  // Sulci (low fold) bite a little deeper than crests rise — reads as grooves.
  const bite = fold < 0.5 ? (0.5 - fold) * p.foldAmp * 0.5 : 0;
  const cxp = p.cx + p.ax * dx;
  const cyp = p.ay * dy;
  const czp = p.az * dz;
  x = cxp + (x - cxp) * r - p.side * bite;
  y = cyp + (y - cyp) * r;
  z = czp + (z - czp) * r;

  return new THREE.Vector3(x, y, z);
}

/** Bake vertex colours from fold height + position (darker in crevices). */
function lobeColor(v: THREE.Vector3, fold: number, p: LobeParams): THREE.Color {
  // The ridged fold field is biased high (crests dominate). Remap it so the
  // mid-tones and sulci take back their share of the surface — this is what
  // keeps the folds legible instead of washing out to a pale blob. A gentle
  // exponent keeps the contrast reading as winding gyri, not isolated spots.
  const t = Math.pow(THREE.MathUtils.clamp(fold, 0, 1), 1.28);

  // Fold height → crest/mid/sulcus ramp.
  if (t < 0.5) tmpColor.lerpColors(C_SULCUS, C_MID, t / 0.5);
  else tmpColor.lerpColors(C_MID, C_CREST, (t - 0.5) / 0.5);

  // Extra darkening deep in the fissure and on the underside.
  const medial = THREE.MathUtils.clamp(1 - Math.abs(v.x) / (p.wallX + 0.3), 0, 1);
  const top = THREE.MathUtils.clamp(v.y / p.ay, 0, 1);
  const fissureDark = medial * top * 0.55;
  const under = THREE.MathUtils.clamp(-v.y / p.ay, 0, 1) * 0.35;
  tmpColor.lerp(C_DEEP, Math.min(0.8, fissureDark + under));

  return tmpColor.clone();
}

/* ── Public builders ─────────────────────────────────── */

/**
 * One cerebral hemisphere. `side` = +1 (right) or -1 (left).
 * Returns an indexed, smooth-shaded BufferGeometry with a `color` attribute.
 */
export function buildHemisphere(side: 1 | -1): THREE.BufferGeometry {
  // Resolution chosen so the winding gyri resolve cleanly while both lobes
  // together stay comfortably under the ~60k-triangle budget.
  const geo = new THREE.SphereGeometry(1, 116, 86);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  const p: LobeParams = {
    side,
    cx: side * 0.36,
    ax: 0.44,
    ay: 0.66,
    az: 0.98,
    // Mirror the field across x, then nudge so lobes are symmetric but never
    // identical (spec: "symmetrical across the two hemispheres, but not
    // identical").
    seed: side === 1 ? 0.0 : 13.7,
    foldAmp: 0.09,
    warpAmt: 0.72,
    ridgeFreq: 8.2,
    // Inner face of each lobe is squeezed back to about ±0.06 so the two
    // hemispheres never cross the centre line — that gap is the fissure.
    wallX: 0.06,
  };

  const d = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    v.copy(shapeLobe(d.x, d.y, d.z, p));
    pos.setXYZ(i, v.x, v.y, v.z);

    // Recompute the fold value at the *final* position for a stable colour.
    const fx = p.side * v.x + p.seed;
    const fold = foldField(fx, v.y + p.seed * 0.5, v.z, p.warpAmt, p.ridgeFreq);
    const c = lobeColor(v, fold, p);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("uv2", geo.attributes.uv.clone());
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Cerebellum — a smaller lobe tucked at the rear-bottom with fine *horizontal*
 * grooves (high frequency across y, low across x/z so the ridges band
 * left-to-right like real cerebellar folia).
 */
export function buildCerebellum(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const colors = new Float32Array(count * 3);

  const AX = 0.52;
  const AY = 0.28;
  const AZ = 0.4;
  const cx = 0;
  const cy = -0.42;
  const cz = -0.72; // rear + below

  const d = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    let x = cx + AX * d.x;
    let y = cy + AY * d.y;
    let z = cz + AZ * d.z;

    // Horizontal folia: ridged noise that varies fast in y, slow in x/z.
    const band = valueNoise(x * 2.2 + 3.1, y * 15.0, z * 2.2 + 8.4);
    const fine = valueNoise(x * 5.0, y * 26.0, z * 5.0 + 2.0);
    const ridged = (1 - Math.abs(2 * band - 1)) * 0.7 + (1 - Math.abs(2 * fine - 1)) * 0.3;
    const r = 1 + (ridged - 0.5) * 0.16;
    x = cx + (x - cx) * r;
    y = cy + (y - cy) * r;
    z = cz + (z - cz) * r;

    pos.setXYZ(i, x, y, z);

    if (ridged < 0.5) tmpColor.lerpColors(C_SULCUS, C_MID, ridged / 0.5);
    else tmpColor.lerpColors(C_MID, C_CREST, (ridged - 0.5) / 0.5);
    const under = THREE.MathUtils.clamp(-d.y, 0, 1) * 0.3;
    tmpColor.lerp(C_DEEP, under);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("uv2", geo.attributes.uv.clone());
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/** Short tapered brain stem descending from the rear-bottom. */
export function buildBrainStem(): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const seg = 10;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    // Taper: thick at the top (connects to brain), thinner going down.
    const r = THREE.MathUtils.lerp(0.15, 0.075, t) * (1 + 0.12 * Math.sin(t * Math.PI));
    points.push(new THREE.Vector2(r, -t * 0.46));
  }
  const geo = new THREE.LatheGeometry(points, 20);
  geo.translate(0, -0.3, -0.5);
  geo.rotateX(-0.35); // lean the stem back a touch

  const count = geo.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = THREE.MathUtils.clamp((-v.y - 0.34) / -0.6, 0, 1);
    tmpColor.lerpColors(C_MID, C_SULCUS, 0.3 + t * 0.4);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("uv2", geo.attributes.uv.clone());
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/** Rough world-space underside Y of the assembled brain (local units). */
export const BRAIN_LOCAL_BOTTOM = -0.72;
/** Lateral +Z extent (occipital pole) — used to seat the stem/cerebellum. */
export const BRAIN_LOCAL_REAR = -1.05;
