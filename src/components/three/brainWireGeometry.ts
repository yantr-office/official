import * as THREE from "three";

export type WireRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type WireNode = {
  index: number;
  position: THREE.Vector3;
};

export type WireRoute = {
  nodeIndex: number;
  start: THREE.Vector3;
  end: THREE.Vector3;
  curve: THREE.CubicBezierCurve3;
};

export function createBrainAnchors(
  geometry: THREE.BufferGeometry,
  count: number,
  brainY: number,
  brainScale: number
): THREE.Vector3[] {
  if (count < 1) return [];

  const positions = geometry.getAttribute("position");
  const normals = geometry.getAttribute("normal");
  if (!positions || positions.count === 0) {
    throw new Error("Cannot create brain wire anchors without vertex positions.");
  }

  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox;
  if (!bounds) throw new Error("Cannot create brain wire anchors without geometry bounds.");

  const minX = bounds.min.x * 0.7;
  const maxX = bounds.max.x * 0.7;
  const step = count > 1 ? (maxX - minX) / (count - 1) : maxX - minX;
  const searchRadius = Math.max(step * 0.42, 0.04);

  return Array.from({ length: count }, (_, anchorIndex) => {
    const targetX = count > 1 ? minX + step * anchorIndex : (minX + maxX) / 2;
    let lowestY = Number.POSITIVE_INFINITY;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      if (Math.abs(x - targetX) > searchRadius) continue;

      const y = positions.getY(i);
      lowestY = Math.min(lowestY, y);
    }

    if (!Number.isFinite(lowestY)) {
      throw new Error(`No brain surface vertex found for wire anchor ${anchorIndex}.`);
    }

    let selectedIndex = -1;
    let frontmostZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      if (Math.abs(x - targetX) > searchRadius || y > lowestY + 0.3) continue;
      if (z > frontmostZ) {
        frontmostZ = z;
        selectedIndex = i;
      }
    }

    if (selectedIndex < 0) {
      throw new Error(`No visible lower brain surface found for wire anchor ${anchorIndex}.`);
    }

    const point = new THREE.Vector3(
      positions.getX(selectedIndex),
      positions.getY(selectedIndex),
      positions.getZ(selectedIndex)
    );
    if (normals && selectedIndex < normals.count) {
      point.add(
        new THREE.Vector3(
          normals.getX(selectedIndex),
          normals.getY(selectedIndex),
          normals.getZ(selectedIndex)
        )
          .normalize()
          .multiplyScalar(0.006)
      );
    }

    return new THREE.Vector3(point.x * brainScale, brainY + point.y * brainScale, point.z * brainScale);
  });
}

export function createWireCurve(
  start: THREE.Vector3,
  end: THREE.Vector3,
  laneOffset = 0
): THREE.CubicBezierCurve3 {
  const values = [...start.toArray(), ...end.toArray(), laneOffset];
  if (!values.every(Number.isFinite) || start.y <= end.y) {
    throw new Error("Brain wires require finite points with the brain anchor above the node.");
  }

  const drop = start.y - end.y;
  const controlOne = new THREE.Vector3(
    start.x + laneOffset * 0.55,
    start.y - drop * 0.28,
    start.z + 0.12
  );
  const controlTwo = new THREE.Vector3(end.x + laneOffset, end.y + drop * 0.25, end.z);
  return new THREE.CubicBezierCurve3(start.clone(), controlOne, controlTwo, end.clone());
}

export function createWireRoutes(
  nodes: WireNode[],
  anchors: THREE.Vector3[],
  endpoints: THREE.Vector3[]
): WireRoute[] {
  if (nodes.length !== anchors.length || nodes.length !== endpoints.length) {
    throw new Error("Brain wire anchors, endpoints, and nodes must have matching counts.");
  }

  const orderedNodes = [...nodes].sort(
    (a, b) => a.position.x - b.position.x || b.position.y - a.position.y || a.index - b.index
  );
  return orderedNodes.map((node, index) => {
    const start = anchors[index].clone();
    const end = endpoints[node.index]?.clone();
    if (!end) throw new Error(`Missing measured endpoint for node ${node.index}.`);
    const column = orderedNodes.filter(
      (candidate) => Math.abs(candidate.position.x - node.position.x) < 0.001
    );
    const row = column.findIndex((candidate) => candidate.index === node.index);
    const side = node.position.x < -0.001 ? -1 : 1;
    const laneOffset = row > 0 ? side * Math.min(row * 0.14, 0.28) : 0;
    return {
      nodeIndex: node.index,
      start,
      end,
      curve: createWireCurve(start, end, laneOffset),
    };
  });
}

export function screenPointToLocal(
  screenX: number,
  screenY: number,
  viewport: WireRect,
  camera: THREE.Camera,
  root: THREE.Object3D,
  depthReference: THREE.Vector3
): THREE.Vector3 {
  if (viewport.width <= 0 || viewport.height <= 0) {
    throw new Error("Cannot map a brain wire endpoint from an empty canvas.");
  }

  camera.updateMatrixWorld();
  root.updateMatrixWorld(true);
  const depth = depthReference.clone().applyMatrix4(root.matrixWorld).project(camera).z;
  const ndc = new THREE.Vector3(
    ((screenX - viewport.left) / viewport.width) * 2 - 1,
    1 - ((screenY - viewport.top) / viewport.height) * 2,
    depth
  );
  return root.worldToLocal(ndc.unproject(camera));
}
