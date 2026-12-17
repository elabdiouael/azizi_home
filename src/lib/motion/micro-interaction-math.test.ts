import test from "node:test";
import assert from "node:assert/strict";
import { computeMagneticOffset, computeTilt3DPose } from "./micro-interaction-math";

test("computeMagneticOffset centers at zero and clamps extreme pointer distances", () => {
  const center = computeMagneticOffset({
    clientX: 150,
    clientY: 75,
    rectLeft: 100,
    rectTop: 50,
    rectWidth: 100,
    rectHeight: 50,
    maxShiftPx: 10,
  });
  assert.equal(center.x, 0);
  assert.equal(center.y, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);

  const far = computeMagneticOffset({
    clientX: 600,
    clientY: -200,
    rectLeft: 100,
    rectTop: 50,
    rectWidth: 100,
    rectHeight: 50,
    maxShiftPx: 10,
  });
  assert.ok(far.x > 0 && far.x <= 10);
  assert.ok(far.y < 0 && far.y >= -10);
  assert.equal(far.glareX, 100);
  assert.equal(far.glareY, 0);
});

test("computeTilt3DPose produces symmetric bounded 3D rotations", () => {
  const topLeft = computeTilt3DPose({
    clientX: 0,
    clientY: 0,
    rectLeft: 0,
    rectTop: 0,
    rectWidth: 200,
    rectHeight: 200,
    maxTiltDeg: 6,
  });
  const bottomRight = computeTilt3DPose({
    clientX: 200,
    clientY: 200,
    rectLeft: 0,
    rectTop: 0,
    rectWidth: 200,
    rectHeight: 200,
    maxTiltDeg: 6,
  });

  assert.equal(topLeft.rotateX, 6);
  assert.equal(topLeft.rotateY, -6);
  assert.equal(bottomRight.rotateX, -6);
  assert.equal(bottomRight.rotateY, 6);
  assert.equal(bottomRight.glareOpacity, 1);
});
