import { Easing } from "remotion";
import { continueRender, delayRender, staticFile } from "remotion";
import faces from "./data/fonts.json";

// Brand fonts are vendored in public/fonts (scripts/fetch_fonts.py) so a
// render never depends on network access.
if (typeof document !== "undefined") {
  const handle = delayRender("brand fonts");
  Promise.all(
    (faces as { family: string; style: string; weight: string; file: string; unicodeRange: string }[]).map((f) => {
      const face = new FontFace(f.family, `url(${staticFile(f.file)}) format('woff2')`, {
        style: f.style,
        weight: f.weight,
        unicodeRange: f.unicodeRange,
        display: "block",
      });
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(face);
      return face.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

export const C = {
  espresso: "#15110F",
  espresso2: "#1E1814",
  espresso3: "#2A221D",
  cream: "#F4EEE4",
  creamDim: "rgba(244,238,228,0.66)",
  terracotta: "#C4623C",
  gold: "#C9A36A",
  goldSoft: "rgba(201,163,106,0.35)",
};

export const F = {
  serif: "'Cormorant Garamond', Georgia, serif",
  sans: "Manrope, 'Helvetica Neue', Arial, sans-serif",
  arabic: "Tajawal, 'Noto Sans Arabic', sans-serif",
};

/** the house curve: cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const SPRING = { damping: 200, mass: 0.8, stiffness: 100 } as const;
