import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchReveal } from "../components/Brand";
import { BAR, BrowserFrame, PhoneFrame } from "../components/Devices";
import { Footage } from "../components/Footage";
import { Grain, LightLeak, Stage } from "../components/Stage";
import { Caption } from "../components/Type";
import { buildEdl9, type Scene9 } from "../edl9";
import { Intro, Outro } from "./parts";
import { Soundtrack } from "./Soundtrack";
import { C, EASE, EASE_IN_OUT, SPRING } from "../theme";

const SAFE_TOP = 250;
const SAFE_BOTTOM = 350;
const XF = 12; // transition overlap (frames @30fps)

const PhoneScene: React.FC<{ scene: Scene9; seqFrom: number }> = ({ scene, seqFrom }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const r = spring({ frame, fps, config: { damping: 200, mass: 0.8, stiffness: 70 }, durationInFrames: Math.round(1.2 * fps) });
  const phoneW = 500; // frame ≈ 1108 px tall: fits between the caption and the bottom safe zone
  const s = scene.shots[0];
  return (
    <AbsoluteFill>
      <Stage glow={1.1} />
      <div
        style={{
          position: "absolute",
          left: width / 2 - phoneW / 2,
          top: SAFE_TOP + 225 + (1 - r) * 500 + Math.sin(t * 0.8) * 6,
          transform: `perspective(2200px) rotateY(${Math.sin(t * 0.5) * 4}deg) rotateX(${3 * (1 - r)}deg)`,
          opacity: Math.min(1, r * 1.4),
        }}
      >
        <PhoneFrame width={phoneW}>
          <Footage name={s.clip} from={Math.max(0, s.from - (scene.start - seqFrom) * (60 / fps))} width={phoneW - 26 * (phoneW / 430)} />
        </PhoneFrame>
      </div>
      {scene.caps.map((c, i) => (
        <Caption key={i} eyebrow={c.eyebrow} title={c.title} start={c.start - seqFrom} end={c.end - seqFrom} size={62} style={{ left: 70, top: SAFE_TOP + 10 }} />
      ))}
    </AbsoluteFill>
  );
};

const BrowserScene: React.FC<{ scene: Scene9; seqFrom: number }> = ({ scene, seqFrom }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const r = spring({ frame, fps, config: SPRING, durationInFrames: Math.round(1.2 * fps) });
  const bw = 1600;
  // the whole window stays inside the frame (≈ 1000 px wide); the camera inside does the framing
  const scale = 0.93 * (width / bw) * (0.9 + 0.1 * r);
  return (
    <AbsoluteFill>
      <Stage glow={1} />
      <AbsoluteFill style={{ perspective: 2600 }}>
        <div
          style={{
            position: "absolute",
            left: width / 2 - bw / 2,
            top: height / 2 - (900 + BAR) / 2 + 60,
            transform: `scale(${scale}) rotateX(${8 + Math.sin(t * 0.6) * 1.2}deg) rotateY(${-10 + Math.sin(t * 0.4) * 3}deg) translateY(${(1 - r) * 200}px)`,
            transformOrigin: "50% 50%",
          }}
        >
          <BrowserFrame>
            {scene.shots.map((s, i) => (
              <Sequence key={i} from={s.start - seqFrom} durationInFrames={s.dur} layout="none">
                <AbsoluteFill>
                  <Footage name={s.clip} from={s.from} width={1600} cams={s.cams} />
                </AbsoluteFill>
              </Sequence>
            ))}
          </BrowserFrame>
        </div>
      </AbsoluteFill>
      {scene.caps.map((c, i) => (
        <Caption key={i} eyebrow={c.eyebrow} title={c.title} start={c.start - seqFrom} end={c.end - seqFrom} size={62} style={{ left: 70, top: SAFE_TOP + 10 }} />
      ))}
    </AbsoluteFill>
  );
};

export const Demo9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { scenes } = React.useMemo(() => buildEdl9(fps), [fps]);
  void SAFE_BOTTOM;
  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      {scenes.map((s, i) => {
        const from = Math.max(0, s.start - (i ? XF / 2 : 0));
        const next = scenes[i + 1];
        const to = next ? next.start + XF / 2 : s.end;
        const q = Math.min(1, Math.max(0, (frame - from) / XF));
        const enter = i === 0 ? 1 : q;
        const body =
          s.kind === "intro" ? (
            <AbsoluteFill>
              <Stage />
              <Intro scale={0.78} />
            </AbsoluteFill>
          ) : s.kind === "outro" ? (
            <AbsoluteFill>
              <Stage glow={1.1} />
              <Outro scale={0.7} />
            </AbsoluteFill>
          ) : s.kind === "browser" ? (
            <BrowserScene scene={s} seqFrom={from} />
          ) : (
            <PhoneScene scene={s} seqFrom={from} />
          );
        // vary transitions: arch into the RTL scene, blur-zoom elsewhere
        let content: React.ReactNode = body;
        let style: React.CSSProperties = {};
        if (enter < 1) {
          if (s.id === "rtl" || s.id === "outro") content = <ArchReveal progress={enter}>{body}</ArchReveal>;
          else style = { opacity: EASE_IN_OUT(enter), transform: `scale(${1.12 - 0.12 * EASE(enter)})`, filter: `blur(${(1 - EASE(enter)) * 18}px)` };
        }
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from}>
            <AbsoluteFill style={style}>{content}</AbsoluteFill>
          </Sequence>
        );
      })}
      {scenes.slice(1).map((s, i) => {
        const a = s.start - XF;
        const d = XF * 2.2;
        return frame >= a && frame <= a + d ? <LightLeak key={s.id} progress={(frame - a) / d} seed={i + 9} side={i % 2 ? "left" : "right"} /> : null;
      })}
      <Grain opacity={0.03} />
      <AbsoluteFill
        style={{
          background: "#000",
          pointerEvents: "none",
          opacity: interpolate(frame, [0, 8, durationInFrames - 18, durationInFrames - 1], [1, 0, 0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.inOut(Easing.quad),
          }),
        }}
      />
      <Soundtrack variant="9x16" />
    </AbsoluteFill>
  );
};
