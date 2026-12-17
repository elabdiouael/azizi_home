export type MagneticOffset = {
  x: number;
  y: number;
  glareX: number;
  glareY: number;
};

export type Tilt3DPose = {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  glareOpacity: number;
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes spring-target magnetic cursor offset (in px) and normalized glare %
 * for interactive luxury CTAs and controls.
 */
export function computeMagneticOffset(input: {
  clientX: number;
  clientY: number;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  strength?: number;
  maxShiftPx?: number;
}): MagneticOffset {
  const width = Math.max(1, input.rectWidth);
  const height = Math.max(1, input.rectHeight);
  const strength = input.strength ?? 0.28;
  const maxShift = input.maxShiftPx ?? 12;

  const relX = clamp((input.clientX - input.rectLeft) / width, 0, 1);
  const relY = clamp((input.clientY - input.rectTop) / height, 0, 1);

  const centeredX = (relX - 0.5) * 2;
  const centeredY = (relY - 0.5) * 2;

  return {
    x: clamp(centeredX * width * 0.5 * strength, -maxShift, maxShift),
    y: clamp(centeredY * height * 0.5 * strength, -maxShift, maxShift),
    glareX: Math.round(relX * 1000) / 10,
    glareY: Math.round(relY * 1000) / 10,
  };
}

/**
 * Computes hardware-composited 3D perspective tilt angles (deg) and cursor
 * specular glare coordinates for showcase cards and media stages.
 */
export function computeTilt3DPose(input: {
  clientX: number;
  clientY: number;
  rectLeft: number;
  rectTop: number;
  rectWidth: number;
  rectHeight: number;
  maxTiltDeg?: number;
}): Tilt3DPose {
  const width = Math.max(1, input.rectWidth);
  const height = Math.max(1, input.rectHeight);
  const maxTilt = clamp(input.maxTiltDeg ?? 6.5, 0, 14);

  const relX = clamp((input.clientX - input.rectLeft) / width, 0, 1);
  const relY = clamp((input.clientY - input.rectTop) / height, 0, 1);

  const rotateY = (relX - 0.5) * 2 * maxTilt;
  const rotateX = -(relY - 0.5) * 2 * maxTilt;

  return {
    rotateX: Math.round(rotateX * 100) / 100,
    rotateY: Math.round(rotateY * 100) / 100,
    glareX: Math.round(relX * 1000) / 10,
    glareY: Math.round(relY * 1000) / 10,
    glareOpacity: 1,
  };
}
