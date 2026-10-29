import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MeshoptEncoder } from "meshoptimizer";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const [, , sourcePath, outputPath] = process.argv;

if (!sourcePath || !outputPath) {
  throw new Error("Usage: node scripts/optimize-brain-model.mjs <source.glb> <output.glb>");
}

const source = await readFile(sourcePath);
if (source.toString("utf8", 0, 4) !== "glTF") {
  throw new Error("The source file is not a binary glTF (GLB).");
}

const sourceBuffer = source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
const gltf = await new Promise((resolve, reject) => {
  new GLTFLoader().parse(sourceBuffer, "", resolve, reject);
});
gltf.scene.updateMatrixWorld(true);

const geometries = [];
const bounds = new THREE.Box3();
let vertexCount = 0;
let indexCount = 0;

gltf.scene.traverse((object) => {
  if (!object.isMesh) return;

  const geometry = object.geometry.clone();
  geometry.applyMatrix4(object.matrixWorld);
  if (!geometry.attributes.normal) geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  bounds.union(geometry.boundingBox);
  geometries.push(geometry);
  vertexCount += geometry.attributes.position.count;
  indexCount += geometry.index?.count ?? geometry.attributes.position.count;
});

if (geometries.length === 0 || !Number.isFinite(bounds.min.x)) {
  throw new Error("The source GLB did not contain any mesh geometry.");
}

const center = bounds.getCenter(new THREE.Vector3());
const size = bounds.getSize(new THREE.Vector3());
const targetSize = new THREE.Vector3(1.6, 1.3, 1.96);
const scale = new THREE.Vector3(
  targetSize.x / size.x,
  targetSize.y / size.y,
  targetSize.z / size.z
);
const positions = new Float32Array(vertexCount * 3);
const normals = new Float32Array(vertexCount * 3);
const indices = new Uint32Array(indexCount);
let vertexOffset = 0;
let indexOffset = 0;

for (const geometry of geometries) {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  for (let i = 0; i < position.count; i++) {
    const offset = (vertexOffset + i) * 3;
    positions[offset] = (position.getX(i) - center.x) * scale.x;
    positions[offset + 1] = (position.getY(i) - center.y) * scale.y;
    positions[offset + 2] = (position.getZ(i) - center.z) * scale.z;

    let nx = normal.getX(i) / scale.x;
    let ny = normal.getY(i) / scale.y;
    let nz = normal.getZ(i) / scale.z;
    const inverseLength = 1 / Math.hypot(nx, ny, nz);
    normals[offset] = nx * inverseLength;
    normals[offset + 1] = ny * inverseLength;
    normals[offset + 2] = nz * inverseLength;
  }

  const geometryIndex = geometry.index;
  const count = geometryIndex?.count ?? position.count;
  for (let i = 0; i < count; i++) {
    indices[indexOffset + i] = vertexOffset + (geometryIndex ? geometryIndex.getX(i) : i);
  }
  vertexOffset += position.count;
  indexOffset += count;
  geometry.dispose();
}

const neighborSums = new Float32Array(vertexCount * 3);
const neighborCounts = new Uint16Array(vertexCount);
for (let i = 0; i < indices.length; i += 3) {
  const a = indices[i];
  const b = indices[i + 1];
  const c = indices[i + 2];
  for (const [vertex, first, second] of [
    [a, b, c],
    [b, c, a],
    [c, a, b],
  ]) {
    const offset = vertex * 3;
    neighborSums[offset] += positions[first * 3] + positions[second * 3];
    neighborSums[offset + 1] += positions[first * 3 + 1] + positions[second * 3 + 1];
    neighborSums[offset + 2] += positions[first * 3 + 2] + positions[second * 3 + 2];
    neighborCounts[vertex] += 2;
  }
}

const cavity = new Float32Array(vertexCount);
for (let i = 0; i < vertexCount; i++) {
  if (neighborCounts[i] < 8) {
    cavity[i] = 1;
    continue;
  }
  const offset = i * 3;
  const averageX = neighborSums[offset] / neighborCounts[i] - positions[offset];
  const averageY = neighborSums[offset + 1] / neighborCounts[i] - positions[offset + 1];
  const averageZ = neighborSums[offset + 2] / neighborCounts[i] - positions[offset + 2];
  const concavity = Math.max(
    0,
    averageX * normals[offset] +
      averageY * normals[offset + 1] +
      averageZ * normals[offset + 2]
  );
  cavity[i] = 1 - Math.min(0.42, concavity * 220);
}

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const requestedTriangles = 58_500;
const targetIndexCount = Math.min(
  indices.length,
  Math.floor((requestedTriangles * 3) / 3) * 3
);
const [simplifiedIndices, simplificationError] = MeshoptSimplifier.simplifySloppy(
  indices,
  positions,
  3,
  null,
  targetIndexCount,
  0.1
);
const triangleCount = simplifiedIndices.length / 3;

if (triangleCount < 40_000 || triangleCount > 60_000) {
  throw new Error(`Simplification produced ${triangleCount} triangles, outside the 40k-60k target.`);
}

const remap = new Int32Array(vertexCount).fill(-1);
const compactPositions = [];
const compactNormals = [];
const compactColors = [];
const compactIndices = new Uint32Array(simplifiedIndices.length);

for (let i = 0; i < simplifiedIndices.length; i++) {
  const sourceIndex = simplifiedIndices[i];
  let targetIndex = remap[sourceIndex];
  if (targetIndex === -1) {
    targetIndex = compactPositions.length / 3;
    remap[sourceIndex] = targetIndex;
    const offset = sourceIndex * 3;
    compactPositions.push(positions[offset], positions[offset + 1], positions[offset + 2]);
    compactNormals.push(normals[offset], normals[offset + 1], normals[offset + 2]);
    compactColors.push(cavity[sourceIndex], cavity[sourceIndex], cavity[sourceIndex]);
  }
  compactIndices[i] = targetIndex;
}

const positionArray = new Float32Array(compactPositions);
const normalArray = new Float32Array(compactNormals);
const colorArray = new Float32Array(compactColors);
const indexArray =
  positionArray.length / 3 <= 65_535
    ? new Uint16Array(compactIndices)
    : compactIndices;
const outputChunks = [];
const bufferViews = [];
const accessors = [];
let binaryLength = 0;

function addBufferView(array, target, mode, count, stride) {
  const padding = (4 - (binaryLength % 4)) % 4;
  if (padding) {
    outputChunks.push(Buffer.alloc(padding));
    binaryLength += padding;
  }
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
  const bufferView = { buffer: 0, byteOffset: binaryLength, byteLength: bytes.length, target };
  bufferViews.push(bufferView);
  outputChunks.push(bytes);
  binaryLength += bytes.length;
  const compressed = MeshoptEncoder.encodeGltfBuffer(bytes, count, stride, mode);
  const compressedPadding = (4 - (binaryLength % 4)) % 4;
  if (compressedPadding) {
    outputChunks.push(Buffer.alloc(compressedPadding));
    binaryLength += compressedPadding;
  }
  bufferView.extensions = {
    EXT_meshopt_compression: {
      buffer: 0,
      byteOffset: binaryLength,
      byteLength: compressed.byteLength,
      byteStride: stride,
      count,
      mode,
    },
  };
  outputChunks.push(Buffer.from(compressed.buffer, compressed.byteOffset, compressed.byteLength));
  binaryLength += compressed.byteLength;
  return bufferViews.length - 1;
}

function addAccessor(bufferView, componentType, count, type, min, max) {
  const accessor = { bufferView, componentType, count, type };
  if (min) accessor.min = min;
  if (max) accessor.max = max;
  accessors.push(accessor);
  return accessors.length - 1;
}

const positionView = addBufferView(positionArray, 34962, "ATTRIBUTES", positionArray.length / 3, 12);
const normalView = addBufferView(normalArray, 34962, "ATTRIBUTES", normalArray.length / 3, 12);
const colorView = addBufferView(colorArray, 34962, "ATTRIBUTES", colorArray.length / 3, 12);
const indexView = addBufferView(
  indexArray,
  34963,
  "TRIANGLES",
  indexArray.length,
  indexArray.BYTES_PER_ELEMENT
);
const positionValues = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
for (let i = 0; i < positionArray.length; i += 3) {
  for (let axis = 0; axis < 3; axis++) {
    positionValues.min[axis] = Math.min(positionValues.min[axis], positionArray[i + axis]);
    positionValues.max[axis] = Math.max(positionValues.max[axis], positionArray[i + axis]);
  }
}

const positionAccessor = addAccessor(
  positionView,
  5126,
  positionArray.length / 3,
  "VEC3",
  positionValues.min,
  positionValues.max
);
const normalAccessor = addAccessor(normalView, 5126, normalArray.length / 3, "VEC3");
const colorAccessor = addAccessor(colorView, 5126, colorArray.length / 3, "VEC3");
const indexAccessor = addAccessor(indexView, indexArray.BYTES_PER_ELEMENT === 2 ? 5123 : 5125, indexArray.length, "SCALAR");

const document = {
  asset: { version: "2.0", generator: "Yantr brain model optimizer" },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: "HRA Brain", mesh: 0 }],
  meshes: [
    {
      name: "HRA Brain",
      primitives: [
        {
          attributes: {
            POSITION: positionAccessor,
            NORMAL: normalAccessor,
            COLOR_0: colorAccessor,
          },
          indices: indexAccessor,
          material: 0,
        },
      ],
    },
  ],
  materials: [
    {
      name: "Pale lavender-grey brain",
      pbrMetallicRoughness: {
        baseColorFactor: [0.78, 0.76, 0.82, 1],
        metallicFactor: 0,
        roughnessFactor: 0.52,
      },
    },
  ],
  extensionsUsed: ["EXT_meshopt_compression"],
  buffers: [{ byteLength: binaryLength }],
  bufferViews,
  accessors,
};

const binary = Buffer.concat(outputChunks);
const jsonBytes = Buffer.from(JSON.stringify(document));
const jsonPadding = (4 - (jsonBytes.length % 4)) % 4;
const paddedJson = Buffer.concat([jsonBytes, Buffer.alloc(jsonPadding, 0x20)]);
const binaryPadding = (4 - (binary.length % 4)) % 4;
const paddedBinary = Buffer.concat([binary, Buffer.alloc(binaryPadding)]);
const totalLength = 12 + 8 + paddedJson.length + 8 + paddedBinary.length;
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(totalLength, 8);
const jsonHeader = Buffer.alloc(8);
jsonHeader.writeUInt32LE(paddedJson.length, 0);
jsonHeader.writeUInt32LE(0x4e4f534a, 4);
const binaryHeader = Buffer.alloc(8);
binaryHeader.writeUInt32LE(paddedBinary.length, 0);
binaryHeader.writeUInt32LE(0x004e4942, 4);
const output = Buffer.concat([header, jsonHeader, paddedJson, binaryHeader, paddedBinary]);

await mkdir(path.dirname(path.resolve(outputPath)), { recursive: true });
await writeFile(outputPath, output);
console.log(
  JSON.stringify(
    {
      triangles: triangleCount,
      vertices: positionArray.length / 3,
      sourceBytes: source.length,
      outputBytes: output.length,
      simplificationError,
    },
    null,
    2
  )
);
