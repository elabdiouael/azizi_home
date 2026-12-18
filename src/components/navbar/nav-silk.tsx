"use client";

import { useEffect, useRef } from "react";

/**
 * "Soie gravée": a navy surface engraved with fine gold guilloche lines, drawn by a
 * single fragment shader. The lines bend around the pointer like a lens and a warm
 * gold light follows it; a slow sheen crosses the surface. Raw WebGL (no three.js),
 * a few hundred bytes of GPU work per pixel, paused when the tab is hidden.
 * Without WebGL the parent's CSS gradient simply shows through.
 */

const VERT = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;   // px, origin bottom-left
uniform float uHover;  // 0..1
uniform float uDensity;

float line(float v, float w) {
  float d = abs(fract(v) - 0.5);
  return smoothstep(w, 0.0, d);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes.y;            // y in 0..1, x scaled by aspect
  vec2 m = uMouse / uRes.y;

  // lens: push the engraving away from the pointer
  vec2 dm = uv - m;
  float dist = length(dm * vec2(0.6, 1.0));
  float lens = exp(-dist * dist * 9.0) * uHover;
  uv += normalize(dm + 1e-4) * lens * 0.06;

  float t = uTime;
  // two families of guilloche waves, crossing
  float a = uv.y * uDensity + sin(uv.x * 2.2 + t * 0.35) * 1.6 + sin(uv.x * 5.3 - t * 0.22) * 0.55;
  float b = uv.y * uDensity - sin(uv.x * 1.7 - t * 0.28 + 1.3) * 1.9 - sin(uv.x * 4.1 + t * 0.18) * 0.5;
  float w = 0.06 + lens * 0.05;
  float engraving = max(line(a, w), line(b, w) * 0.75);

  // base: midnight navy with a soft lift toward the center
  vec2 c = frag / uRes - 0.5;
  vec3 navyDeep = vec3(0.043, 0.102, 0.200);
  vec3 navy = vec3(0.098, 0.192, 0.345);
  vec3 col = mix(navy, navyDeep, smoothstep(0.0, 0.75, length(c * vec2(1.0, 2.2))));

  vec3 gold = vec3(0.831, 0.686, 0.353);
  vec3 goldHi = vec3(0.98, 0.88, 0.62);

  // slow sheen sweeping across
  float sheen = exp(-pow((frag.x / uRes.x) - fract(t * 0.045) * 1.6 + 0.3, 2.0) * 60.0);

  float glow = exp(-dist * dist * 14.0) * uHover;
  float lineAlpha = 0.11 + glow * 0.55 + sheen * 0.18;
  col = mix(col, gold, engraving * lineAlpha);
  col += goldHi * glow * 0.16;
  col += gold * sheen * 0.035;

  gl_FragColor = vec4(col, 1.0);
}
`;

export function NavSilk({ className = "", density = 7 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uHover = gl.getUniformLocation(prog, "uHover");
    gl.uniform1f(gl.getUniformLocation(prog, "uDensity"), density);

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let w = 1;
    let h = 1;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      draw(performance.now());
    };

    // pointer, eased
    let mx = -1000;
    let my = -1000;
    let tx = -1000;
    let ty = -1000;
    let hover = 0;
    let hoverTarget = 0;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= r.left - 40 && e.clientX <= r.right + 40 && e.clientY >= r.top - 30 && e.clientY <= r.bottom + 30;
      hoverTarget = inside ? 1 : 0;
      tx = (e.clientX - r.left) * dpr;
      ty = (r.bottom - e.clientY) * dpr;
      if (mx < -999) {
        mx = tx;
        my = ty;
      }
      kick();
    };
    const onLeave = () => {
      hoverTarget = 0;
      kick();
    };

    let raf = 0;
    let last = performance.now();
    let t0 = performance.now();
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(-dt * 10);
      mx += (tx - mx) * k;
      my += (ty - my) * k;
      hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 6));
      gl.uniform1f(uTime, reduced ? 12 : (now - t0) / 1000);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uHover, hover);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      const settling = Math.abs(hoverTarget - hover) > 0.002 || Math.abs(tx - mx) > 0.5;
      raf = !document.hidden && (!reduced || settling) ? requestAnimationFrame(loop) : 0;
    };
    function kick() {
      if (!raf && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    const onVis = () => {
      if (!document.hidden) {
        t0 = performance.now() - (last - t0);
        kick();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    resize();
    canvas.style.opacity = "1";
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 ${className}`}
    />
  );
}
