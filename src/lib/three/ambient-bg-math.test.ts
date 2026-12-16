import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  computeParallaxPose,
  dampScalar,
  resolveAmbientQuality,
} from "./ambient-bg-math";

test("resolveAmbientQuality enforces FPS and software-WebGL budgets while keeping scene counts consistent", () => {
  const sw = resolveAmbientQuality({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: true,
    prefersReducedMotion: false,
  });
  assert.equal(sw.pixelRatio, 1);
  assert.equal(sw.antialias, false);
  assert.equal(sw.continuousLoop, false);

  const mobile = resolveAmbientQuality({
    viewportWidth: 390,
    devicePixelRatio: 3,
    isSoftwareGl: false,
    prefersReducedMotion: false,
  });
  assert.equal(mobile.pixelRatio, 1.25);
  assert.equal(mobile.particleCount, sw.particleCount);
  assert.equal(mobile.continuousLoop, true);

  const desktop = resolveAmbientQuality({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: false,
    prefersReducedMotion: false,
  });
  assert.equal(desktop.pixelRatio, 1.5);
  assert.equal(desktop.antialias, true);

  const reduced = resolveAmbientQuality({
    viewportWidth: 1440,
    devicePixelRatio: 2,
    isSoftwareGl: false,
    prefersReducedMotion: true,
  });
  assert.equal(reduced.continuousLoop, false);
});

test("computeParallaxPose responds smoothly to pointer, scroll, and clamps out-of-range inputs", () => {
  const center = computeParallaxPose({
    pointerX: 0,
    pointerY: 0,
    scrollProgress: 0,
    elapsed: 0,
    isMobile: false,
  });
  const rightDown = computeParallaxPose({
    pointerX: 1,
    pointerY: 1,
    scrollProgress: 1,
    elapsed: 0,
    isMobile: false,
  });
  const clamped = computeParallaxPose({
    pointerX: 99,
    pointerY: -99,
    scrollProgress: 5,
    elapsed: 0,
    isMobile: false,
  });

  assert.ok(rightDown.camX > center.camX);
  assert.ok(rightDown.camY < center.camY);
  assert.ok(rightDown.groupRotY > center.groupRotY);
  assert.equal(clamped.camX, rightDown.camX);
  assert.equal(clamped.scrollLiftY, 1.35);
});

test("dampScalar and clamp remain bounded and move monotonically toward target", () => {
  assert.equal(clamp(NaN, 0, 1), 0);
  assert.equal(clamp(12, 0, 1), 1);

  const step1 = dampScalar(0, 10, 6, 0.016);
  const step2 = dampScalar(step1, 10, 6, 0.016);
  assert.ok(step1 > 0 && step1 < 10);
  assert.ok(step2 > step1 && step2 < 10);
});
