/*
 * Virtual-time shim injected into every page before any app script runs
 * (Playwright addInitScript). It makes the page deterministic so it can be
 * captured frame by frame, timesnap/timeweb style:
 *
 *  - performance.now / Date / Date.now return a virtual clock that only moves
 *    when the recorder calls window.__vt.step(ms).
 *  - requestAnimationFrame callbacks are queued and flushed once per step.
 *  - setTimeout / setInterval fire on the virtual clock (zero-delay timers run
 *    immediately, as they would at that virtual instant).
 *  - CSS animations, CSS transitions and WAAPI animations (framer-motion uses
 *    WAAPI) are paused and their currentTime is driven from the virtual clock;
 *    finite ones are finish()ed so transitionend/onfinish still fire.
 *  - <video> playback is virtualised: play() is intercepted and every step the
 *    element is seeked by exactly one frame, so reels play at true speed.
 *  - Math.random is seeded so particle layouts are identical on every take.
 *  - The WebGL renderer string is reported as a desktop GPU: the cloud capture
 *    box only has SwiftShader, and the app downgrades its 3D scenes (static
 *    background, no damping, no shadows) when it sees a software renderer.
 *    Since every frame is rendered offline, render speed does not matter and
 *    we capture exactly what a visitor with a real GPU sees.
 */
(() => {
  const W = window;
  if (W.__vt) return;

  const EPOCH = 1797508800000; // fixed wall clock (2026-12-17 10:40 UTC)
  let now = 0;

  const realSetTimeout = W.setTimeout.bind(W);
  const realClearTimeout = W.clearTimeout.bind(W);
  const realRAF = W.requestAnimationFrame.bind(W);
  const RealDate = W.Date;

  /* ---------------- clock ---------------- */
  try {
    Object.defineProperty(W.performance, "now", {
      value: () => now,
      configurable: true,
      writable: true,
    });
  } catch {}

  function FakeDate(...args) {
    if (!new.target) return new RealDate(EPOCH + now).toString();
    return args.length
      ? Reflect.construct(RealDate, args, new.target)
      : Reflect.construct(RealDate, [EPOCH + now], new.target);
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = () => EPOCH + Math.floor(now);
  FakeDate.parse = RealDate.parse;
  FakeDate.UTC = RealDate.UTC;
  W.Date = FakeDate;

  /* ---------------- seeded random ---------------- */
  let seed = 0x2f6b1a3d;
  Math.random = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------------- timers ---------------- */
  let nextTimerId = 1_000_000;
  const timers = new Map();
  let zeroFlushQueued = false;

  function queueZeroFlush() {
    if (zeroFlushQueued) return;
    zeroFlushQueued = true;
    realSetTimeout(() => {
      zeroFlushQueued = false;
      runDueTimers();
    }, 0);
  }

  function addTimer(fn, delay, args, repeat) {
    const id = nextTimerId++;
    const d = Math.max(0, Number(delay) || 0);
    timers.set(id, { fn, args, due: now + d, every: repeat ? Math.max(1, d) : 0, seq: id });
    if (d === 0 && !repeat) queueZeroFlush();
    return id;
  }

  W.setTimeout = (fn, delay, ...args) => addTimer(fn, delay, args, false);
  W.setInterval = (fn, delay, ...args) => addTimer(fn, delay, args, true);
  W.clearTimeout = W.clearInterval = (id) => {
    if (timers.has(id)) timers.delete(id);
    else realClearTimeout(id);
  };

  function runDueTimers() {
    for (let guard = 0; guard < 20000; guard++) {
      let pick = null;
      for (const [id, t] of timers) {
        if (t.due <= now && (!pick || t.due < pick[1].due || (t.due === pick[1].due && t.seq < pick[1].seq))) {
          pick = [id, t];
        }
      }
      if (!pick) return;
      const [id, t] = pick;
      if (t.every) {
        t.due += t.every;
        t.seq = nextTimerId++;
      } else {
        timers.delete(id);
      }
      try {
        if (typeof t.fn === "function") t.fn(...t.args);
        else (0, eval)(String(t.fn));
      } catch (e) {
        console.error("[vt] timer error", e);
      }
    }
  }

  /* ---------------- requestAnimationFrame ---------------- */
  let rafQueue = new Map();
  let rafId = 1;
  W.requestAnimationFrame = (cb) => {
    const id = rafId++;
    rafQueue.set(id, cb);
    return id;
  };
  W.cancelAnimationFrame = (id) => {
    rafQueue.delete(id);
  };

  /* ---------------- WebGL renderer string ---------------- */
  const SPOOF_RENDERER = "ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Pro, Unspecified Version)";
  const SPOOF_VENDOR = "Google Inc. (Apple)";
  for (const Ctx of [W.WebGLRenderingContext, W.WebGL2RenderingContext]) {
    if (!Ctx) continue;
    const real = Ctx.prototype.getParameter;
    Ctx.prototype.getParameter = function (p) {
      if (p === 0x9246) return SPOOF_RENDERER; // UNMASKED_RENDERER_WEBGL
      if (p === 0x9245) return SPOOF_VENDOR; // UNMASKED_VENDOR_WEBGL
      return real.call(this, p);
    };
  }

  /* ---------------- Web Animations (CSS + WAAPI) ---------------- */
  const managed = new WeakMap();
  const AP = W.Animation && W.Animation.prototype;
  let internal = false;
  if (AP) {
    const realPause = AP.pause;
    const realPlay = AP.play;
    const ctDesc = Object.getOwnPropertyDescriptor(AP, "currentTime");
    AP.pause = function () {
      if (!internal) {
        const st = managed.get(this);
        if (st) st.userPaused = true;
      }
      return realPause.call(this);
    };
    AP.play = function () {
      const r = realPlay.call(this);
      if (!internal) {
        const st = managed.get(this);
        if (st) {
          st.userPaused = false;
          st.offset = Number(ctDesc.get.call(this)) || 0;
          st.base = now;
        }
      }
      return r;
    };
    Object.defineProperty(AP, "currentTime", {
      configurable: true,
      enumerable: ctDesc.enumerable,
      get() {
        return ctDesc.get.call(this);
      },
      set(v) {
        ctDesc.set.call(this, v);
        if (!internal) {
          const st = managed.get(this);
          if (st) {
            st.offset = Number(v) || 0;
            st.base = now;
          }
        }
      },
    });

    W.__vtDriveAnimations = function driveAnimations() {
      let list;
      try {
        list = document.getAnimations();
      } catch {
        return;
      }
      internal = true;
      try {
        for (const a of list) {
          if (a.timeline && a.timeline !== document.timeline) continue; // scroll-driven
          let st = managed.get(a);
          if (!st) {
            if (a.playState !== "running") continue;
            const ct = Number(ctDesc.get.call(a)) || 0;
            const rate = a.playbackRate || 1;
            // freshly started (within real ms of the last step) => starts at virtual "now"
            const offset = rate > 0 && ct < 250 ? 0 : ct;
            st = { base: now, offset, userPaused: false };
            managed.set(a, st);
            a.pause();
          }
          if (st.userPaused || a.playState === "idle" || a.playState === "finished") continue;
          if (a.playState === "running") a.pause();
          const rate = a.playbackRate || 1;
          let t = st.offset + (now - st.base) * rate;
          const timing = a.effect ? a.effect.getComputedTiming() : null;
          const end = timing ? Number(timing.endTime) : Infinity;
          if (Number.isFinite(end) && ((rate > 0 && t >= end) || (rate < 0 && t <= 0))) {
            try {
              a.finish();
            } catch {}
            managed.delete(a);
            continue;
          }
          if (t < 0) t = 0;
          ctDesc.set.call(a, t);
        }
      } finally {
        internal = false;
      }
    };
  } else {
    W.__vtDriveAnimations = () => {};
  }

  // Catch CSS animations/transitions the instant they start (even during the
  // initial page load, before the recorder steps), so intro reveals are not
  // lost in real time.
  for (const ev of ["animationstart", "transitionrun"]) {
    W.addEventListener(ev, () => W.__vtDriveAnimations(), true);
  }

  /* ---------------- media ---------------- */
  const MP = W.HTMLMediaElement.prototype;
  const realMPlay = MP.play;
  const realMPause = MP.pause;
  const pausedDesc = Object.getOwnPropertyDescriptor(MP, "paused");
  const vplaying = new Set();

  function fire(el, type) {
    try {
      el.dispatchEvent(new Event(type));
    } catch {}
  }

  MP.play = function () {
    this.__vtManaged = true;
    if (this.__vtTime == null) this.__vtTime = this.currentTime || 0;
    const wasPlaying = vplaying.has(this);
    vplaying.add(this);
    realMPause.call(this);
    if (!wasPlaying) {
      queueMicrotask(() => {
        fire(this, "play");
        fire(this, "playing");
      });
    }
    return Promise.resolve();
  };
  MP.pause = function () {
    const was = vplaying.delete(this);
    realMPause.call(this);
    if (this.__vtManaged && was) queueMicrotask(() => fire(this, "pause"));
  };
  Object.defineProperty(MP, "paused", {
    configurable: true,
    get() {
      if (this.__vtManaged) return !vplaying.has(this);
      return pausedDesc.get.call(this);
    },
  });

  function adoptAutoplay() {
    for (const el of document.querySelectorAll("video, audio")) {
      if (el.__vtManaged) continue;
      if (!pausedDesc.get.call(el)) {
        el.__vtManaged = true;
        el.__vtTime = el.currentTime || 0;
        vplaying.add(el);
        realMPause.call(el);
      }
    }
  }

  async function driveMedia(dtMs) {
    adoptAutoplay();
    const waits = [];
    for (const el of [...vplaying]) {
      if (!el.isConnected) {
        vplaying.delete(el);
        continue;
      }
      if (el.readyState < 1 || !Number.isFinite(el.duration)) continue;
      const dur = el.duration;
      let t = (el.__vtTime ?? el.currentTime) + (dtMs / 1000) * (el.playbackRate || 1);
      // off-screen media keep their virtual time but are only seeked when visible
      const r = el.getBoundingClientRect();
      const visible =
        r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth &&
        getComputedStyle(el).visibility !== "hidden";
      if (!visible) {
        el.__vtTime = el.loop && t >= dur ? t % dur : Math.min(t, dur);
        continue;
      }
      let ended = false;
      if (t >= dur) {
        if (el.loop) t = t % dur;
        else {
          t = dur;
          ended = true;
        }
      }
      el.__vtTime = t;
      waits.push(
        new Promise((res) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            el.removeEventListener("seeked", finish);
            res();
          };
          el.addEventListener("seeked", finish);
          realSetTimeout(finish, 4000);
          el.currentTime = t;
        }),
      );
      if (ended) {
        vplaying.delete(el);
        queueMicrotask(() => fire(el, "ended"));
      }
    }
    await Promise.all(waits);
    // make sure seeked frames are decoded
    const pending = [...vplaying].filter((v) => v.tagName === "VIDEO" && v.readyState < 2);
    if (pending.length) {
      await Promise.race([
        Promise.all(pending.map((v) => new Promise((r) => v.addEventListener("loadeddata", r, { once: true })))),
        new Promise((r) => realSetTimeout(r, 4000)),
      ]);
    }
  }

  /* ---------------- public API ---------------- */
  const nextPaint = () => new Promise((r) => realRAF(() => realRAF(r)));

  W.__vt = {
    get now() {
      return now;
    },
    /** advance the virtual clock by dtMs and render one frame */
    async step(dtMs) {
      now += dtMs;
      runDueTimers();
      W.__vtDriveAnimations();
      await driveMedia(dtMs);
      const q = rafQueue;
      rafQueue = new Map();
      for (const cb of q.values()) {
        try {
          cb(now);
        } catch (e) {
          console.error("[vt] raf error", e);
        }
      }
      // transitions/animations created by this frame's callbacks start at "now"
      W.__vtDriveAnimations();
      await nextPaint();
      return now;
    },
    /** flush zero-delay work without advancing time */
    async idle() {
      runDueTimers();
      await nextPaint();
    },
    stats() {
      return { now, timers: timers.size, raf: rafQueue.size, media: vplaying.size };
    },
  };
})();
