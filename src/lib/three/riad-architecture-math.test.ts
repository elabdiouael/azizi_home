import test from "node:test";
import assert from "node:assert/strict";
import {
  clampValue,
  computeRiadCameraTrajectory,
  expDamp,
  resolveRiadQuality,
  resolveRiadViewportFraming,
} from "./riad-architecture-math";

test("resolveRiadQuality keeps scene counts identical between GPU and software WebGL while capping cost", () => {
  const gpu = resolveRiadQuality({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: false,
    prefersReducedMotion: false,
  });
  const sw = resolveRiadQuality({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: true,
    prefersReducedMotion: false,
  });
  const reduced = resolveRiadQuality({
    viewportWidth: 390,
    devicePixelRatio: 3,
    isSoftwareGl: false,
    prefersReducedMotion: true,
  });

  assert.equal(gpu.bayPairs, sw.bayPairs);
  assert.equal(gpu.moteCount, sw.moteCount);
  assert.equal(gpu.sunbeamCount, sw.sunbeamCount);
  assert.equal(gpu.archCurveSegments, sw.archCurveSegments);

  assert.equal(gpu.pixelRatio, 1.75);
  assert.equal(gpu.continuousLoop, true);
  assert.equal(sw.pixelRatio, 1);
  assert.equal(sw.antialias, false);
  assert.equal(sw.continuousLoop, false);
  assert.equal(sw.enableShadows, false);
  assert.equal(reduced.pixelRatio, 1.5);
  assert.equal(reduced.continuousLoop, false);
});

test("resolveRiadViewportFraming keeps desktop colonnade wide and pulls portrait arches into mobile frustum", () => {
  const desktop = resolveRiadViewportFraming(1440 / 900);
  const mobile = resolveRiadViewportFraming(390 / 844);

  assert.equal(desktop.fov, 42);
  assert.equal(desktop.flankOffsetX, 6.05);
  assert.ok(mobile.fov > 55, "portrait mobile should widen vertical FOV so flanking arches stay visible");
  assert.ok(mobile.flankOffsetX < 4.3, "portrait mobile should pull colonnade flanks inward into frame");
  assert.ok(mobile.lanternOffsetX < desktop.lanternOffsetX);
});

test("computeRiadCameraTrajectory dollies forward through the colonnade on scroll and clamps extreme input", () => {
  const top = computeRiadCameraTrajectory({
    pointerX: 0,
    pointerY: 0,
    scrollProgress: 0,
    elapsed: 0,
    isMobile: false,
  });
  const bottom = computeRiadCameraTrajectory({
    pointerX: 1,
    pointerY: -1,
    scrollProgress: 1,
    elapsed: 4,
    isMobile: false,
  });
  const clamped = computeRiadCameraTrajectory({
    pointerX: 99,
    pointerY: -99,
    scrollProgress: 5,
    elapsed: 4,
    isMobile: false,
  });

  assert.ok(bottom.camZ < top.camZ - 5, "scrolling should glide camera deeper into colonnade");
  assert.ok(bottom.camX > top.camX, "positive pointerX should shift camera right");
  assert.equal(clamped.camZ, bottom.camZ);
  assert.equal(clamped.camX, bottom.camX);
});

test("expDamp and clampValue move smoothly and stay bounded", () => {
  assert.equal(clampValue(42, -1, 1), 1);
  assert.equal(clampValue(-12, -1, 1), -1);
  const next = expDamp(0, 10, 6, 0.016);
  assert.ok(next > 0 && next < 10);
});
