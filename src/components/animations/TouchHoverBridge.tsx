"use client";

import { useEffect } from "react";

const INTERACTIVE_MATCH =
  'a, button, [role="button"], article, [data-interactive], .btn, .link-underline';

function collectHoverTargets(node: EventTarget | Element | null): HTMLElement[] {
  const result: HTMLElement[] = [];
  let el: Element | null = node instanceof Element ? node : null;

  while (el && el !== document.body && el !== document.documentElement) {
    if (el instanceof HTMLElement) {
      const cls = typeof el.className === "string" ? el.className : "";
      if (cls.includes("group") || el.matches(INTERACTIVE_MATCH)) {
        result.push(el);
      }
    }
    el = el.parentElement;
  }
  return result;
}

/**
 * Bridges mobile finger contact & finger-glide to `[data-touch-hover="true"]`
 * so every `hover:*` and `group-hover/*:*` interaction responds natively to
 * touch on smartphones/tablets while releasing cleanly with zero sticky residue.
 */
export function TouchHoverBridge() {
  useEffect(() => {
    let activeSet = new Set<HTMLElement>();
    let clearTimer = 0;
    let startX = 0;
    let startY = 0;
    let moved = false;

    const applyTargets = (nextTargets: HTMLElement[]) => {
      const nextSet = new Set(nextTargets);
      for (const prev of activeSet) {
        if (!nextSet.has(prev)) {
          prev.removeAttribute("data-touch-hover");
        }
      }
      for (const next of nextSet) {
        if (!activeSet.has(next)) {
          next.setAttribute("data-touch-hover", "true");
        }
      }
      activeSet = nextSet;
    };

    const clearAll = () => {
      window.clearTimeout(clearTimer);
      for (const el of activeSet) {
        el.removeAttribute("data-touch-hover");
      }
      activeSet.clear();
    };

    const scheduleRelease = (delayMs: number) => {
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(clearAll, delayMs);
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      window.clearTimeout(clearTimer);
      startX = t.clientX;
      startY = t.clientY;
      moved = false;
      applyTargets(collectHoverTargets(e.target));
    };

    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      if (Math.hypot(t.clientX - startX, t.clientY - startY) > 10) {
        moved = true;
      }
      const underFinger = document.elementFromPoint(t.clientX, t.clientY);
      applyTargets(collectHoverTargets(underFinger));
    };

    const onTouchEnd = () => {
      scheduleRelease(moved ? 90 : 280);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      window.clearTimeout(clearTimer);
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      applyTargets(collectHoverTargets(e.target));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.buttons === 0) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        moved = true;
      }
      const underFinger = document.elementFromPoint(e.clientX, e.clientY);
      applyTargets(collectHoverTargets(underFinger));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      scheduleRelease(moved ? 90 : 280);
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", clearAll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("pointercancel", clearAll, { passive: true });
    window.addEventListener("blur", clearAll);

    return () => {
      clearAll();
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", clearAll);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", clearAll);
      window.removeEventListener("blur", clearAll);
    };
  }, []);

  return null;
}
