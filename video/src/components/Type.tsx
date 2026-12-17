import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE, F } from "../theme";

type Word = { text: string; accent: boolean };

/** "Voici *Azizi Home*." → words, *…* = terracotta italic accent */
export function parse(s: string): Word[][] {
  return s.split("\n").map((line) => {
    const out: Word[] = [];
    let accent = false;
    for (const part of line.split(/(\*)/)) {
      if (part === "*") {
        accent = !accent;
        continue;
      }
      for (const w of part.split(" ")) if (w) out.push({ text: w, accent });
    }
    return out;
  });
}

/**
 * Words revealed through a mask (slide up 100%, 50 ms stagger), and leaving
 * the same way. `start`/`end` are local frames.
 */
export const Kinetic: React.FC<{
  text: string;
  size: number;
  start?: number;
  end?: number;
  color?: string;
  accent?: string;
  family?: string;
  weight?: number;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  letterSpacing?: string;
  dir?: "ltr" | "rtl";
}> = ({
  text,
  size,
  start = 0,
  end = Infinity,
  color = C.cream,
  accent = C.terracotta,
  family = F.serif,
  weight = 500,
  align = "left",
  lineHeight = 1.04,
  letterSpacing = "-0.015em",
  dir = "ltr",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stagger = 0.05 * fps;
  const dur = 0.62 * fps;
  const outDur = 0.38 * fps;
  let idx = 0;
  const lines = parse(text);
  return (
    <div style={{ textAlign: align, direction: dir }}>
      {lines.map((ws, li) => (
        <div key={li} style={{ lineHeight, whiteSpace: "nowrap" }}>
          {ws.map((w, wi) => {
            const i = idx++;
            const tIn = (frame - start - i * stagger) / dur;
            const tOut = (frame - end + (lines.flat().length - i) * stagger * 0.4) / outDur;
            const pin = EASE(Math.min(1, Math.max(0, tIn)));
            const pout = EASE(Math.min(1, Math.max(0, tOut)));
            const y = (1 - pin) * 135 - pout * 135;
            const hidden = pin <= 0.001 || pout >= 0.999;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  overflow: "hidden",
                  verticalAlign: "top",
                  paddingBottom: size * 0.14,
                  marginBottom: -size * 0.14,
                  paddingRight: w.accent ? size * 0.06 : 0,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    transform: `translateY(${y}%)`,
                    visibility: hidden ? "hidden" : "visible",
                    fontFamily: /[\u0600-\u06FF]/.test(w.text) ? F.arabic : family,
                    fontSize: /[\u0600-\u06FF]/.test(w.text) ? size * 0.86 : size,
                    fontWeight: /[\u0600-\u06FF]/.test(w.text) ? 700 : weight,
                    fontStyle: w.accent && family === F.serif && !/[\u0600-\u06FF]/.test(w.text) ? "italic" : "normal",
                    color: w.accent ? accent : color,
                    letterSpacing,
                  }}
                >
                  {w.text}
                  {wi < ws.length - 1 ? "\u00a0" : ""}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** letter-spaced gold caps eyebrow with a drawn rule */
export const Eyebrow: React.FC<{ text: string; start?: number; end?: number; size?: number; color?: string; rule?: boolean; align?: "left" | "center" }> = ({
  text,
  start = 0,
  end = Infinity,
  size = 15,
  color = C.gold,
  rule = true,
  align = "left",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = EASE(interpolate(frame - start, [0, 0.7 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pout = EASE(interpolate(frame - end, [0, 0.35 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const o = pin * (1 - pout);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.9, justifyContent: align === "center" ? "center" : "flex-start", opacity: o }}>
      {rule && <div style={{ width: size * 2.6 * pin, height: 1.5, background: color, opacity: 0.9 }} />}
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: size,
          letterSpacing: "0.32em",
          textTransform: "uppercase",
          color,
          transform: `translateY(${(1 - pin) * 10 - pout * 6}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      {rule && align === "center" && <div style={{ width: size * 2.6 * pin, height: 1.5, background: color, opacity: 0.9 }} />}
    </div>
  );
};

/** Caption card: eyebrow + headline, floating espresso plate with gold hairline. */
export const Caption: React.FC<{
  eyebrow?: string;
  title: string;
  start: number;
  end: number;
  size?: number;
  style?: React.CSSProperties;
  plate?: boolean;
}> = ({ eyebrow, title, start, end, size = 54, style, plate = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = EASE(interpolate(frame - start + 4, [0, 0.55 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const pout = EASE(interpolate(frame - end - 0.2 * fps, [0, 0.4 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  if (frame < start - 6 || frame > end + 0.8 * fps) return null;
  return (
    <div
      style={{
        position: "absolute",
        padding: plate ? `${size * 0.5}px ${size * 0.72}px ${size * 0.56}px` : 0,
        borderRadius: 22,
        background: plate ? "linear-gradient(160deg, rgba(30,24,20,0.93), rgba(21,17,15,0.9))" : "transparent",
        boxShadow: plate ? "0 30px 70px -20px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(201,163,106,0.28)" : "none",
        opacity: pin * (1 - pout),
        transform: `translateY(${(1 - pin) * 18}px) scale(${0.98 + 0.02 * pin})`,
        ...style,
      }}
    >
      {eyebrow && (
        <div style={{ marginBottom: size * 0.32 }}>
          <Eyebrow text={eyebrow} start={start} end={end} size={Math.max(12, size * 0.25)} />
        </div>
      )}
      <Kinetic text={title} size={size} start={start + 0.12 * fps} end={end} />
    </div>
  );
};
