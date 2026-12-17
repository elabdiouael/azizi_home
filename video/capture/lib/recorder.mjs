/**
 * Deterministic recorder: drives a real Chrome page with real input events
 * while stepping the page's virtual clock exactly 1/60 s per captured frame.
 * Frames are piped straight into ffmpeg (H.264, CRF 12) and the cursor path,
 * clicks, key presses and named marks are written next to the clip as JSON
 * (the cursor itself is drawn later in Remotion).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
export const VIDEO_ROOT = path.resolve(here, "../..");
export const CLIP_DIR = path.join(VIDEO_ROOT, "public/clips");
export const BASE_URL = process.env.AZIZI_URL ?? "http://localhost:3100";
const SHIM = fs.readFileSync(path.join(here, "virtual-time.js"), "utf8");

export const FPS = 60;

/* ---------- small math helpers ---------- */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** minimum-jerk profile: how a hand actually accelerates/decelerates */
export const minJerk = (t) => t * t * t * (10 - 15 * t + 6 * t * t);
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- browser ---------- */
export async function launch() {
  const args = [
    "--disable-smooth-scrolling", // wheel deltas apply instantly => deterministic scroll
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
    "--ignore-gpu-blocklist",
    "--enable-webgl",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--autoplay-policy=no-user-gesture-required",
    "--hide-scrollbars",
    "--force-color-profile=srgb",
    "--font-render-hinting=none",
  ];
  try {
    return await chromium.launch({ channel: "chrome", args });
  } catch (e) {
    console.warn("[capture] channel 'chrome' unavailable, using /usr/bin/google-chrome:", e.message.split("\n")[0]);
    return chromium.launch({ executablePath: "/usr/bin/google-chrome", args });
  }
}

export async function newContext(browser, { mobile = false } = {}) {
  const opts = mobile
    ? {
        ...devices["iPhone 13"], // 390x844, touch, isMobile; DPR overridden below
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        locale: "fr-MA",
      }
    : { viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, locale: "fr-MA" };
  const ctx = await browser.newContext({ ...opts, reducedMotion: "no-preference", colorScheme: "light" });
  await ctx.addInitScript(SHIM);
  return ctx;
}

/** Checks that WebGL is really there (not just our spoofed string). */
export async function assertWebGL(page) {
  const info = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    if (!gl) return null;
    return { version: gl.getParameter(gl.VERSION), canvases: document.querySelectorAll("canvas").length };
  });
  if (!info) throw new Error("WebGL is NOT available in this browser — stop: the 3D background cannot be captured.");
  return info;
}

/* ---------- the recorder ---------- */
export class Clip {
  constructor(page, name, { mobile = false, seed = 7, quality = 94 } = {}) {
    this.page = page;
    this.name = name;
    this.mobile = mobile;
    this.quality = quality;
    this.rand = mulberry(seed);
    this.vp = page.viewportSize();
    this.frameIndex = 0;
    this.cursor = { x: this.vp.width * 0.62, y: this.vp.height * 0.55, down: false };
    this.track = [];
    this.clicks = [];
    this.keys = [];
    this.scrolls = [];
    this.marks = {};
    this.t0 = Date.now();
    this.stepTimes = [];
  }

  async start() {
    this.cdp = await this.page.context().newCDPSession(this.page);
    fs.mkdirSync(CLIP_DIR, { recursive: true });
    this.outFile = path.join(CLIP_DIR, `${this.name}.mp4`);
    // write to a private temp file, renamed on finish(): a failed or killed take
    // can never clobber a good clip
    this.tmpFile = path.join(CLIP_DIR, `_${this.name}.${process.pid}.mp4`);
    Clip.active = this;
    this.ff = spawn(
      "ffmpeg",
      [
        "-y", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
        "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p",
        "-g", "30", "-bf", "0", "-movflags", "+faststart",
        this.tmpFile,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    this.ffDone = new Promise((res, rej) => this.ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c)))));
    if (!this.mobile) await this.page.mouse.move(this.cursor.x, this.cursor.y);
    return this;
  }

  /** Advance virtual time without capturing (page warm-up). */
  async settle(ms, dt = 1000 / FPS) {
    const n = Math.round(ms / dt);
    for (let i = 0; i < n; i++) await this.page.evaluate((d) => window.__vt.step(d), dt);
  }

  /** step the page's virtual clock; survives full-page navigations (form GET, etc.) */
  async step() {
    for (let attempt = 0; attempt < 40; attempt++) {
      try {
        await this.page.evaluate((dt) => window.__vt.step(dt), 1000 / FPS);
        return;
      } catch (e) {
        if (!/context was destroyed|navigation|__vt|Cannot read properties of undefined/i.test(e.message)) throw e;
        await this.page.waitForLoadState("domcontentloaded").catch(() => {});
        await this.page.waitForTimeout(150);
      }
    }
    throw new Error("page never came back after navigation");
  }

  /** capture frames until fn() is true in the page (max seconds) */
  async framesUntil(fn, maxSeconds = 6) {
    for (let i = 0; i < maxSeconds * FPS; i++) {
      const ok = await this.page.evaluate(fn).catch(() => false);
      if (ok) return true;
      await this.frame();
    }
    return false;
  }

  async frame() {
    const s = Date.now();
    await this.step();
    // Without an explicit clip+scale Chrome hands back CSS-pixel frames
    // (downsampled). The clip is in document coordinates, so it follows the
    // visual viewport; scale = DPR keeps the native device-pixel render.
    const { cssVisualViewport: v } = await this.cdp.send("Page.getLayoutMetrics");
    const { data } = await this.cdp.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: this.quality,
      optimizeForSpeed: false,
      clip: { x: v.pageX, y: v.pageY, width: this.vp.width, height: this.vp.height, scale: this.mobile ? 3 : 2 },
    });
    const buf = Buffer.from(data, "base64");
    if (!this.ff.stdin.write(buf)) await new Promise((r) => this.ff.stdin.once("drain", r));
    this.track.push([+this.cursor.x.toFixed(2), +this.cursor.y.toFixed(2), this.cursor.down ? 1 : 0]);
    this.frameIndex++;
    this.stepTimes.push(Date.now() - s);
    if (this.frameIndex % 60 === 0) {
      const avg = this.stepTimes.slice(-60).reduce((a, b) => a + b, 0) / 60;
      process.stdout.write(`  [${this.name}] ${this.frameIndex} frames (${(this.frameIndex / FPS).toFixed(1)}s) ~${avg.toFixed(0)}ms/frame\n`);
    }
  }

  mark(label) {
    this.marks[label] = this.frameIndex;
  }

  async hold(seconds) {
    const n = Math.round(seconds * FPS);
    for (let i = 0; i < n; i++) await this.frame();
  }

  /** Hold while the cursor drifts slowly (hand resting on the mouse). */
  async drift(seconds, { radius = 18, dx = 0, dy = 0 } = {}) {
    const n = Math.round(seconds * FPS);
    const ox = this.cursor.x;
    const oy = this.cursor.y;
    const ph = this.rand() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const e = easeInOutCubic(t);
      const x = ox + dx * e + Math.sin(ph + t * Math.PI * 1.3) * radius * Math.sin(Math.PI * t);
      const y = oy + dy * e + Math.cos(ph + t * Math.PI * 0.9) * radius * 0.6 * Math.sin(Math.PI * t);
      await this._mouse(x, y);
      await this.frame();
    }
  }

  async _mouse(x, y) {
    this.cursor.x = x;
    this.cursor.y = y;
    if (!this.mobile) await this.page.mouse.move(x, y);
  }

  /**
   * Eased, slightly curved, human-looking move. Duration scales with distance
   * (Fitts-like) unless given.
   */
  async moveTo(x, y, { seconds, curve = 0.14, overshoot = true } = {}) {
    const x0 = this.cursor.x;
    const y0 = this.cursor.y;
    const dist = Math.hypot(x - x0, y - y0);
    if (dist < 1) return;
    const dur = seconds ?? clamp(0.32 + Math.log2(1 + dist / 60) * 0.16, 0.35, 1.1);
    const n = Math.max(6, Math.round(dur * FPS));
    // perpendicular bow
    const nx = -(y - y0) / dist;
    const ny = (x - x0) / dist;
    const bow = dist * curve * (this.rand() < 0.5 ? -1 : 1) * (0.6 + this.rand() * 0.6);
    const c1 = { x: lerp(x0, x, 0.3) + nx * bow, y: lerp(y0, y, 0.3) + ny * bow };
    const c2 = { x: lerp(x0, x, 0.75) + nx * bow * 0.45, y: lerp(y0, y, 0.75) + ny * bow * 0.45 };
    // small overshoot past the target then settle (only for longer moves)
    const os = overshoot && dist > 160 ? Math.min(7, dist * 0.018) : 0;
    const ux = (x - x0) / dist;
    const uy = (y - y0) / dist;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      let e = minJerk(t);
      const bx =
        (1 - e) ** 3 * x0 + 3 * (1 - e) ** 2 * e * c1.x + 3 * (1 - e) * e * e * c2.x + e ** 3 * x;
      const by =
        (1 - e) ** 3 * y0 + 3 * (1 - e) ** 2 * e * c1.y + 3 * (1 - e) * e * e * c2.y + e ** 3 * y;
      const o = os * Math.sin(Math.PI * clamp((t - 0.55) / 0.45, 0, 1));
      await this._mouse(bx + ux * o, by + uy * o);
      await this.frame();
    }
  }

  async box(target) {
    const loc = typeof target === "string" ? this.page.locator(target).first() : target;
    await loc.waitFor({ state: "visible", timeout: 15000 });
    const b = await loc.boundingBox();
    if (!b) throw new Error("no box for " + target);
    return b;
  }

  /** Move to an element (fx/fy = relative point inside its box). */
  async moveToEl(target, { fx = 0.5, fy = 0.5, ...o } = {}) {
    const b = await this.box(target);
    await this.moveTo(b.x + b.width * fx, b.y + b.height * fy, o);
    return b;
  }

  async click({ holdFrames = 5, after = 0.25, label } = {}) {
    this.clicks.push({ f: this.frameIndex, x: this.cursor.x, y: this.cursor.y, label });
    if (this.mobile) {
      this.cursor.down = true;
      await this.page.touchscreen.tap(this.cursor.x, this.cursor.y);
      for (let i = 0; i < holdFrames; i++) await this.frame();
      this.cursor.down = false;
    } else {
      this.cursor.down = true;
      await this.page.mouse.down();
      for (let i = 0; i < holdFrames; i++) await this.frame();
      await this.page.mouse.up();
      this.cursor.down = false;
    }
    await this.hold(after);
  }

  /** press without release (for the WhatsApp "press state" shot) */
  async press(seconds) {
    this.clicks.push({ f: this.frameIndex, x: this.cursor.x, y: this.cursor.y, label: "press" });
    this.cursor.down = true;
    await this.page.mouse.down();
    await this.hold(seconds);
  }
  async release() {
    this.cursor.down = false;
    // move off the element first so releasing does not activate the link
    await this.page.mouse.move(this.cursor.x, this.cursor.y + 140);
    await this.page.mouse.up();
    await this.page.mouse.move(this.cursor.x, this.cursor.y);
  }

  /**
   * Real wheel scrolling with a smooth velocity profile (deltas per frame
   * follow a raised-cosine bell). Smooth scrolling is disabled in Chrome so
   * each delta lands on the frame it is sent.
   */
  async wheel(totalDy, seconds, { follow = true } = {}) {
    const n = Math.max(2, Math.round(seconds * FPS));
    this.scrolls.push({ f: this.frameIndex, frames: n, dy: totalDy });
    let sent = 0;
    for (let i = 1; i <= n; i++) {
      const target = totalDy * easeInOutCubic(i / n);
      const d = Math.round(target - sent);
      if (d !== 0) {
        if (this.mobile) {
          await this.cdp.send("Input.dispatchMouseEvent", {
            type: "mouseWheel",
            x: this.cursor.x,
            y: this.cursor.y,
            deltaX: 0,
            deltaY: d,
          });
        } else {
          await this.page.mouse.wheel(0, d);
        }
        sent += d;
      }
      if (follow && !this.mobile && i % 7 === 0) {
        // hand slightly moves while scrolling
        await this._mouse(this.cursor.x + (this.rand() - 0.5) * 1.2, this.cursor.y + (this.rand() - 0.5) * 0.8);
      }
      await this.frame();
    }
  }

  /** Human typing: variable inter-key delays, small pauses at word gaps. */
  async type(text, { cps = 9 } = {}) {
    for (const ch of text) {
      this.keys.push({ f: this.frameIndex, ch });
      await this.page.keyboard.type(ch);
      let gap = 1 / cps;
      gap *= 0.55 + this.rand() * 0.9;
      if (ch === " ") gap *= 1.6;
      if (this.rand() < 0.08) gap += 0.18;
      await this.hold(gap);
    }
  }

  /** Drag (mouse down → eased path → up), used for the 360° rotation. */
  async drag(points, seconds) {
    this.cursor.down = true;
    this.clicks.push({ f: this.frameIndex, x: this.cursor.x, y: this.cursor.y, label: "drag" });
    await this.page.mouse.down();
    await this.hold(0.08);
    const n = Math.round(seconds * FPS);
    const pts = [{ x: this.cursor.x, y: this.cursor.y }, ...points];
    // Catmull-Rom through the points, arc parametrised, eased globally
    const segs = pts.length - 1;
    for (let i = 1; i <= n; i++) {
      const g = easeInOutCubic(i / n) * segs;
      const k = Math.min(segs - 1, Math.floor(g));
      const t = g - k;
      const p0 = pts[Math.max(0, k - 1)];
      const p1 = pts[k];
      const p2 = pts[k + 1];
      const p3 = pts[Math.min(pts.length - 1, k + 2)];
      const cr = (a, b, c, d) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      await this._mouse(cr(p0.x, p1.x, p2.x, p3.x), cr(p0.y, p1.y, p2.y, p3.y));
      await this.frame();
    }
    await this.page.mouse.up();
    this.cursor.down = false;
  }

  /** a failed take: stop its encoder and drop the temp file */
  abort() {
    try { this.ff?.kill("SIGKILL"); } catch {}
    try { fs.rmSync(this.tmpFile, { force: true }); } catch {}
    if (Clip.active === this) Clip.active = null;
  }

  async finish(extra = {}) {
    this.ff.stdin.end();
    await this.ffDone;
    fs.renameSync(this.tmpFile, this.outFile);
    const meta = {
      name: this.name,
      fps: FPS,
      frames: this.frameIndex,
      seconds: +(this.frameIndex / FPS).toFixed(3),
      viewport: this.vp,
      dpr: this.mobile ? 3 : 2,
      mobile: this.mobile,
      capture: "deterministic-virtual-time",
      cursor: this.track,
      clicks: this.clicks,
      keys: this.keys,
      scrolls: this.scrolls,
      marks: this.marks,
      wallSeconds: Math.round((Date.now() - this.t0) / 1000),
      ...extra,
    };
    fs.writeFileSync(path.join(CLIP_DIR, `${this.name}.json`), JSON.stringify(meta));
    console.log(`✓ ${this.name}: ${meta.frames} frames (${meta.seconds}s) in ${meta.wallSeconds}s wall`);
    return meta;
  }
}

/** goto + wait for the 3D backdrop to have mounted and painted. */
export async function openPage(page, urlPath, { needCanvas = true } = {}) {
  await page.goto(BASE_URL + urlPath, { waitUntil: "networkidle", timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  if (needCanvas) await stepUntil(page, () => !!document.querySelector('[data-testid="riad-3d-bg"] canvas'));
}

/** Step virtual time (uncaptured) until a predicate is true in the page. */
export async function stepUntil(page, fn, { maxFrames = 600, arg } = {}) {
  for (let i = 0; i < maxFrames; i++) {
    if (await page.evaluate(fn, arg)) return i;
    await page.evaluate((dt) => window.__vt.step(dt), 1000 / FPS);
    if (i % 30 === 29) await page.waitForTimeout(50); // let network / chunk loads land
  }
  throw new Error("stepUntil timed out: " + fn.toString().slice(0, 120));
}
