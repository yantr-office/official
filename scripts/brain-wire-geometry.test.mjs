import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { SOLUTIONS } from "../src/lib/solutions.ts";
import {
  createBrainAnchors,
  createWireRoutes,
  screenPointToLocal,
} from "../src/components/three/brainWireGeometry.ts";

test("brain wire routes match the solution count and remain finite and ordered", () => {
  const brain = new THREE.SphereGeometry(1, 32, 24);
  const nodes = SOLUTIONS.map((_, index) => ({
    index,
    position: new THREE.Vector3((index % 3 - 1) * 1.1, index < 3 ? -0.55 : -1.85, 0),
  }));
  const anchors = createBrainAnchors(brain, SOLUTIONS.length, 1.82, 0.9);
  const endpoints = nodes.map(({ position }) => position.clone().add(new THREE.Vector3(0, 0.3, 0.25)));
  const routes = createWireRoutes(nodes, anchors, endpoints);

  assert.equal(routes.length, SOLUTIONS.length);
  assert.deepEqual(
    routes.map((route) => route.nodeIndex),
    [0, 3, 1, 4, 2, 5]
  );

  for (const route of routes) {
    const points = [route.curve.v0, route.curve.v1, route.curve.v2, route.curve.v3];
    assert.ok(points.every((point) => point.toArray().every(Number.isFinite)));
    assert.ok(route.start.distanceTo(route.curve.v0) < 1e-10);
    assert.ok(route.end.distanceTo(route.curve.v3) < 1e-10);
    assert.ok(route.curve.v0.y > route.curve.v1.y);
    assert.ok(route.curve.v1.y > route.curve.v2.y);
    assert.ok(route.curve.v2.y > route.curve.v3.y);
    const samples = route.curve.getPoints(32);
    assert.ok(samples.every((point, index) => index === 0 || point.y < samples[index - 1].y));
    assert.ok(
      samples.every(
        (point) =>
          point.x >= Math.min(route.start.x, route.end.x) - 0.3 &&
          point.x <= Math.max(route.start.x, route.end.x) + 0.3
      )
    );
  }

  brain.dispose();
});

test("measured icon top-centers map back to the same canvas pixels", () => {
  const camera = new THREE.PerspectiveCamera(42, 1.6, 0.1, 100);
  camera.position.set(0, 0, 7.4);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  const root = new THREE.Group();
  root.rotation.y = 0.12;
  const viewport = { left: 80, top: 40, width: 960, height: 600 };
  root.updateMatrixWorld(true);
  const nodes = SOLUTIONS.map((_, index) => ({
    index,
    position: new THREE.Vector3((index % 3 - 1) * 1.1, index < 3 ? -0.55 : -1.85, 0),
  }));
  const targetPixels = new Map();
  const endpoints = nodes.map(({ index, position }) => {
    const iconCenter = position.clone().add(new THREE.Vector3(0, 0, 0.265));
    const projectedCenter = iconCenter.applyMatrix4(root.matrixWorld).project(camera);
    const pixel = {
      x: viewport.left + ((projectedCenter.x + 1) / 2) * viewport.width,
      y: viewport.top + ((1 - projectedCenter.y) / 2) * viewport.height - 12,
    };
    targetPixels.set(index, pixel);
    return screenPointToLocal(
      pixel.x,
      pixel.y,
      viewport,
      camera,
      root,
      position.clone().add(new THREE.Vector3(0, 0, 0.265))
    );
  });
  const brain = new THREE.SphereGeometry(1, 32, 24);
  const routes = createWireRoutes(
    nodes,
    createBrainAnchors(brain, SOLUTIONS.length, 1.82, 0.9),
    endpoints
  );

  assert.equal(routes.length, SOLUTIONS.length);
  for (const route of routes) {
    const projected = route.end.clone().applyMatrix4(root.matrixWorld).project(camera);
    const actualPixel = {
      x: viewport.left + ((projected.x + 1) / 2) * viewport.width,
      y: viewport.top + ((1 - projected.y) / 2) * viewport.height,
    };
    const targetPixel = targetPixels.get(route.nodeIndex);
    assert.ok(Math.hypot(actualPixel.x - targetPixel.x, actualPixel.y - targetPixel.y) < 3);
    assert.ok(
      [route.curve.v0, route.curve.v1, route.curve.v2, route.curve.v3]
        .flatMap((point) => point.toArray())
        .every(Number.isFinite)
    );
  }

  brain.dispose();
});
