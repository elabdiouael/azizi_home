import React from "react";
import { AbsoluteFill, Freeze, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Box, Globe2, Images, MessageCircle, PackageSearch, PlayCircle, Smartphone, Tag, Truck } from "lucide-react";
import { Callout } from "../components/Callout";
import { Footage } from "../components/Footage";
import { ArchEmblem, ArchReveal, Wordmark } from "../components/Brand";
import { CLIP_FPS, clip } from "../lib/clips";
import { Caption, Eyebrow, Kinetic } from "../components/Type";
import type { Cap, Shot } from "../lib/edl";
import { C, EASE, F, SPRING } from "../theme";

/** Renders a scene's shots (absolute comp frames) inside a sequence starting at seqFrom. */
export const Shots: React.FC<{
  shots: Shot[];
  seqFrom: number;
  width: number;
  xfade?: number;
  wrap?: (s: Shot, i: number, node: React.ReactNode) => React.ReactNode;
}> = ({ shots, seqFrom, width, xfade = 4, wrap }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      {shots.map((s, i) => {
        const local = frame + seqFrom - s.start;
        const next = shots[i + 1];
        const arch = i > 0 && s.enter?.type === "arch" ? s.enter.frames : 0;
        const fadeIn = i === 0 || arch ? 1 : interpolate(local, [0, xfade], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const vp = clip(s.clip).viewport;
        let node: React.ReactNode = (
          <Footage name={s.clip} from={s.from} width={width} cams={s.cams}>
            {({ cf }) =>
              s.hi?.map((h, k) => (
                <Callout key={k} rect={h.rect} cf={cf} from={h.from} to={h.to} radius={h.radius} spotlight={h.spotlight} dim={h.dim} />
              ))
            }
          </Footage>
        );
        if (s.hold !== undefined) {
          const holdLocal = Math.max(0, Math.floor((s.hold - s.from) / (CLIP_FPS / fps)));
          node = (
            <Freeze frame={holdLocal} active={local >= holdLocal}>
              {node}
            </Freeze>
          );
        }
        if (arch) {
          node = (
            <ArchReveal progress={local / arch} size={{ w: width, h: (width * vp.height) / vp.width }}>
              {node}
            </ArchReveal>
          );
        }
        const tail = next ? (next.enter?.type === "arch" ? next.enter.frames : xfade) : 0;
        return (
          <Sequence key={i} from={s.start - seqFrom} durationInFrames={s.dur + tail} layout="none">
            <AbsoluteFill style={{ opacity: fadeIn }}>{wrap ? wrap(s, i, node) : node}</AbsoluteFill>
          </Sequence>
        );
      })}
    </>
  );
};

/** Caption plates at corners (absolute comp frames → local). */
export const Captions: React.FC<{ caps: Cap[]; seqFrom: number; size?: number; margin?: number }> = ({ caps, seqFrom, size = 52, margin = 84 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {caps.map((c, i) => {
      const pos: React.CSSProperties =
        c.pos === "br"
          ? { right: margin, bottom: margin }
          : c.pos === "tl"
            ? { left: margin, top: margin }
            : c.pos === "tr"
              ? { right: margin, top: margin }
              : { left: margin, bottom: margin };
      return <Caption key={i} eyebrow={c.eyebrow} title={c.title} start={c.start - seqFrom} end={c.end - seqFrom} size={size} style={pos} />;
    })}
  </AbsoluteFill>
);

/* ---------------- Intro ---------------- */
export const Intro: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(frame, [0.2 * fps, 2.0 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lift = EASE(interpolate(frame, [1.3 * fps, 2.3 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const glow = interpolate(frame, [0, 2 * fps], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "absolute",
          width: 560 * scale,
          height: 560 * scale,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,163,106,0.22), rgba(201,163,106,0) 65%)",
          opacity: glow,
          transform: `translateY(${-70 * scale * lift}px)`,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - lift) * 70 * scale}px)` }}>
        <ArchEmblem size={150 * scale} progress={draw} />
        <div style={{ height: 34 * scale }} />
        <Wordmark size={118 * scale} start={1.35 * fps} />
        <div style={{ height: 30 * scale }} />
        <Eyebrow text="E-commerce · Meubles & Décoration · Maroc" start={2.1 * fps} size={17 * scale} align="center" />
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Hook ---------------- */
export const Hook: React.FC<{ beat: number; size?: number }> = ({ beat, size = 104 }) => {
  const b = beat;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Kinetic text="Vendre des meubles en ligne," size={size} start={2} end={3 * b} align="center" />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Kinetic text={"tout se joue sur\n*l'expérience.*"} size={size} start={3 * b + 4} end={6 * b} align="center" />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Kinetic text="Voici *Azizi Home.*" size={size * 1.12} start={6 * b + 4} align="center" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- Feature grid ---------------- */
const FEATURES: [string, React.FC<{ size?: number; color?: string; strokeWidth?: number }>][] = [
  ["Studio 3D 360°", Box],
  ["Vidéo produit", PlayCircle],
  ["Variantes & promos", Tag],
  ["Paiement à la livraison", Truck],
  ["Commande WhatsApp", MessageCircle],
  ["Suivi de commande", PackageSearch],
  ["FR / العربية", Globe2],
  ["100% mobile", Smartphone],
];
void Images;

export const FeatureGrid: React.FC<{ cols?: number; tileW?: number; tileH?: number; gap?: number; title?: boolean }> = ({
  cols = 4,
  tileW = 360,
  tileH = 190,
  gap = 26,
  title = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  void durationInFrames;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      {title && (
        <div style={{ marginBottom: 54 }}>
          <Eyebrow text="Tout est inclus" start={0} size={17} align="center" />
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${tileW}px)`, gap }}>
        {FEATURES.map(([label, Icon], i) => {
          const sp = spring({ frame: frame - 6 - i * 3.5 * (fps / 60), fps, config: SPRING, durationInFrames: Math.round(0.9 * fps) });
          const ar = /[\u0600-\u06FF]/.test(label);
          return (
            <div
              key={label}
              style={{
                width: tileW,
                height: tileH,
                borderRadius: 24,
                background: "linear-gradient(160deg, rgba(42,34,29,0.95), rgba(26,21,18,0.95))",
                boxShadow: "inset 0 0 0 1px rgba(201,163,106,0.22), 0 30px 60px -30px rgba(0,0,0,0.7)",
                padding: "30px 30px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: sp,
                transform: `translateY(${(1 - sp) * 60}px) scale(${0.92 + 0.08 * sp})`,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  display: "grid",
                  placeItems: "center",
                  background: i === 0 ? C.terracotta : "rgba(201,163,106,0.12)",
                  boxShadow: "inset 0 0 0 1px rgba(201,163,106,0.35)",
                }}
              >
                <Icon size={27} color={i === 0 ? C.cream : C.gold} strokeWidth={1.6} />
              </div>
              <div
                style={{
                  fontFamily: ar ? `${F.sans}, ${F.arabic}` : F.sans,
                  fontWeight: 600,
                  fontSize: 25,
                  color: C.cream,
                  letterSpacing: "-0.01em",
                }}
              >
                {label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- Outro ---------------- */
export const Outro: React.FC<{ scale?: number; contact?: string }> = ({ scale = 1, contact = "{{CONTACT}}" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pill = spring({ frame: frame - 1.5 * fps, fps, config: SPRING, durationInFrames: Math.round(1 * fps) });
  const shine = interpolate(frame, [2.4 * fps, 3.3 * fps], [-0.4, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const line = EASE(interpolate(frame, [2.3 * fps, 3.1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <ArchEmblem size={70 * scale} progress={interpolate(frame, [0, 1.2 * fps], [0, 1], { extrapolateRight: "clamp" })} />
      <div style={{ height: 34 * scale }} />
      <Kinetic text={"Votre magasin mérite une boutique\n*à sa hauteur.*"} size={86 * scale} start={6} align="center" lineHeight={1.08} />
      <div style={{ height: 56 * scale }} />
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: `${22 * scale}px ${46 * scale}px`,
          borderRadius: 999,
          background: `linear-gradient(180deg, #d06e47, ${C.terracotta})`,
          boxShadow: "0 24px 60px -18px rgba(196,98,60,0.65), inset 0 1px 0 rgba(255,255,255,0.25)",
          fontFamily: F.sans,
          fontWeight: 700,
          fontSize: 30 * scale,
          color: "#fff",
          letterSpacing: "0.01em",
          opacity: pill,
          transform: `translateY(${(1 - pill) * 30}px) scale(${0.9 + 0.1 * pill})`,
          display: "flex",
          alignItems: "center",
          gap: 16 * scale,
        }}
      >
        Demandez votre démo
        <span style={{ fontSize: 30 * scale }}>→</span>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            width: "40%",
            left: `${shine * 100}%`,
            transform: "skewX(-20deg)",
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.55), rgba(255,255,255,0))",
          }}
        />
      </div>
      <div style={{ height: 34 * scale }} />
      <div
        style={{
          fontFamily: F.sans,
          fontSize: 22 * scale,
          fontWeight: 500,
          letterSpacing: "0.06em",
          color: C.creamDim,
          opacity: line,
          transform: `translateY(${(1 - line) * 10}px)`,
        }}
      >
        {contact}
      </div>
    </AbsoluteFill>
  );
};
