import React from "react";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArchReveal } from "../components/Brand";
import { DeviceShot } from "../components/DeviceShot";
import { PhoneFrame } from "../components/Devices";
import { Footage } from "../components/Footage";
import { Grain, LightLeak, Stage } from "../components/Stage";
import { Caption } from "../components/Type";
import { buildEdl16, type Scene16 } from "../edl16";
import { Captions, FeatureGrid, Hook, Intro, Outro, Shots } from "./parts";
import { Soundtrack } from "./Soundtrack";
import { C, EASE, EASE_IN_OUT, SPRING } from "../theme";
import { BEAT_SEC } from "../lib/timing";
import { mark } from "../lib/clips";

const half = (s: Scene16) => Math.round((s.enterFrames ?? 0) / 2);

/** per-scene enter/exit effect around its boundaries */
const Wrap: React.FC<{ scene: Scene16; next?: Scene16; seqFrom: number; children: React.ReactNode }> = ({ scene, next, seqFrom, children }) => {
  const frame = useCurrentFrame() + seqFrom; // absolute
  const { width, height } = useVideoConfig();
  let style: React.CSSProperties = {};
  let content = children;

  // entering
  if (scene.enter && scene.enterFrames) {
    const a = scene.start - half(scene);
    const q = Math.min(1, Math.max(0, (frame - a) / scene.enterFrames));
    if (q < 1) {
      const e = EASE_IN_OUT(q);
      switch (scene.enter) {
        case "leak":
          style = { opacity: e };
          break;
        case "blurzoom":
          style = { opacity: Math.min(1, e * 1.6), transform: `scale(${1.18 - 0.18 * EASE(q)})`, filter: `blur(${(1 - EASE(q)) * 22}px)` };
          break;
        case "whip":
          style = { transform: `translateX(${(1 - e) * width}px)` };
          break;
        case "whipV":
          style = { transform: `translateY(${(1 - e) * height}px)` };
          break;
        case "zoomout":
          style = { opacity: e };
          break;
        case "match": {
          // product imagery grows from the card photo into the full page
          const r0 = { x: 300, y: 250, w: 480, h: 600 };
          const p = EASE(q);
          const x = r0.x * (1 - p);
          const y = r0.y * (1 - p);
          const w = r0.w + (width - r0.w) * p;
          const h = r0.h + (height - r0.h) * p;
          style = { clipPath: `inset(${y}px ${width - x - w}px ${height - y - h}px ${x}px round ${28 * (1 - p)}px)` };
          break;
        }
        case "arch":
          content = <ArchReveal progress={q}>{children}</ArchReveal>;
          break;
      }
    }
  }
  // exiting (driven by the next scene's transition)
  if (next?.enter && next.enterFrames) {
    const a = next.start - half(next);
    const q = Math.min(1, Math.max(0, (frame - a) / next.enterFrames));
    if (q > 0) {
      const e = EASE_IN_OUT(q);
      switch (next.enter) {
        case "leak":
          style = { ...style, opacity: 1 - e * 0.6 };
          break;
        case "blurzoom":
          style = { ...style, transform: `scale(${1 + 0.12 * e})`, filter: `blur(${e * 16}px)`, opacity: 1 - e * 0.8 };
          break;
        case "whip":
          style = { ...style, transform: `translateX(${-e * width}px)` };
          break;
        case "whipV":
          style = { ...style, transform: `translateY(${-e * height}px)` };
          break;
        case "match":
          style = { ...style, transform: `scale(${1 + 0.35 * EASE(q)})`, transformOrigin: "30% 50%", filter: `brightness(${1 - 0.4 * e})` };
          break;
        case "arch":
          style = { ...style, transform: `scale(${1 - 0.05 * e})`, filter: `brightness(${1 - 0.5 * e})` };
          break;
        case "zoomout":
          style = { ...style, transform: `scale(${1 - 0.42 * EASE(q)})`, borderRadius: 40 * e, overflow: "hidden", opacity: 1 - e };
          break;
      }
    }
  }
  return <AbsoluteFill style={style}>{content}</AbsoluteFill>;
};

const SceneBody: React.FC<{ scene: Scene16; seqFrom: number }> = ({ scene, seqFrom }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const local = frame + seqFrom - scene.start;
  const beat = Math.round(BEAT_SEC * fps);
  switch (scene.id) {
    case "intro":
      return (
        <AbsoluteFill>
          <Stage />
          <Intro />
        </AbsoluteFill>
      );
    case "hook":
      return (
        <AbsoluteFill>
          <Stage glow={0.8} />
          <Sequence from={scene.start - seqFrom}>
            <Hook beat={beat} />
          </Sequence>
        </AbsoluteFill>
      );
    case "hero": {
      const flat = spring({ frame: local - 0.7 * fps, fps, config: { ...SPRING, damping: 200, stiffness: 38 }, durationInFrames: Math.round(2.8 * fps) });
      return (
        <AbsoluteFill>
          <Stage />
          <Shots
            shots={scene.shots}
            seqFrom={seqFrom}
            width={width}
            wrap={(s, i, node) =>
              i === 0 ? (
                <DeviceShot flat={flat}>
                  <Footage name={s.clip} from={s.from} width={1600} cams={s.cams} />
                </DeviceShot>
              ) : (
                node
              )
            }
          />
          <Captions caps={scene.caps} seqFrom={seqFrom} />
        </AbsoluteFill>
      );
    }
    case "mobile":
      return <MobilePair seqFrom={seqFrom} scene={scene} />;
    case "features":
      return (
        <AbsoluteFill>
          <Stage glow={0.9} />
          <Sequence from={scene.start - seqFrom}>
            <FeatureGrid />
          </Sequence>
        </AbsoluteFill>
      );
    case "outro":
      return (
        <AbsoluteFill>
          <Stage glow={1.1} />
          <Sequence from={scene.start - seqFrom}>
            <Outro />
          </Sequence>
        </AbsoluteFill>
      );
    default:
      return (
        <AbsoluteFill style={{ background: C.cream }}>
          <Shots shots={scene.shots} seqFrom={seqFrom} width={width} />
          <Captions caps={scene.caps} seqFrom={seqFrom} />
        </AbsoluteFill>
      );
  }
};

/** Two iPhones (FR + AR) rising with parallax over the stage */
const MobilePair: React.FC<{ seqFrom: number; scene: Scene16 }> = ({ seqFrom, scene }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const local = frame + seqFrom - scene.start;
  const t = local / fps;
  const rise = (d: number) => spring({ frame: local - d * fps, fps, config: { damping: 200, mass: 0.8, stiffness: 60 }, durationInFrames: Math.round(1.6 * fps) });
  const r1 = rise(0);
  const r2 = rise(0.18);
  const phoneW = 380;
  const frFrom = Math.max(0, mark("11-mobile-fr", "scroll", 84) - 40);
  const phone = (name: string, from: number, x: number, r: number, par: number, rot: number) => (
    <div
      style={{
        position: "absolute",
        left: x - phoneW / 2,
        top: height / 2 - 400 + (1 - r) * 700 + Math.sin(t * 0.7 + par) * 8 - t * par * 6,
        transform: `perspective(2000px) rotateY(${rot * (1 - 0.4 * r)}deg) rotateX(${4 * (1 - r)}deg)`,
        opacity: Math.min(1, r * 1.5),
      }}
    >
      <PhoneFrame width={phoneW}>
        <Sequence from={scene.start - seqFrom} layout="none">
          <Footage name={name} from={from} width={phoneW - 26 * (phoneW / 430)} />
        </Sequence>
      </PhoneFrame>
    </div>
  );
  return (
    <AbsoluteFill>
      <Stage glow={1.1} />
      {phone("11-mobile-fr", frFrom, width / 2 - 250, r1, 1, 9)}
      {phone("11-mobile-ar", 0, width / 2 + 250, r2, 2.2, -9)}
      <Caption
        eyebrow="Mobile"
        title={"Une expérience\n*d'application*"}
        start={scene.start - seqFrom + Math.round(0.9 * fps)}
        end={scene.end - seqFrom - Math.round(0.3 * fps)}
        size={50}
        style={{ left: 96, top: height / 2 - 90 }}
        plate={false}
      />
    </AbsoluteFill>
  );
};

export const Demo16x9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { scenes } = React.useMemo(() => buildEdl16(fps), [fps]);

  const whipWindows = scenes
    .filter((s) => s.enter === "whip" || s.enter === "whipV")
    .map((s) => [s.start - half(s), s.start - half(s) + (s.enterFrames ?? 0)] as const);
  const inWhip = whipWindows.some(([a, b]) => frame >= a - 1 && frame <= b + 1);

  const body = (
    <AbsoluteFill>
      {scenes.map((s, i) => {
        const next = scenes[i + 1];
        const seqFrom = s.start - half(s);
        const seqEnd = next ? next.start - half(next) + (next.enterFrames ?? 0) : s.end;
        return (
          <Sequence key={s.id} from={seqFrom} durationInFrames={seqEnd - seqFrom} name={s.id}>
            <Wrap scene={s} next={next} seqFrom={seqFrom}>
              <SceneBody scene={s} seqFrom={seqFrom} />
            </Wrap>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );

  // light leaks on the softer transitions
  const leaks = scenes
    .filter((s) => s.enter && ["leak", "arch", "zoomout", "blurzoom", "match"].includes(s.enter))
    .map((s, i) => {
      const a = s.start - half(s) - 6;
      const d = (s.enterFrames ?? 30) + 18;
      return frame >= a && frame <= a + d ? <LightLeak key={s.id} progress={(frame - a) / d} seed={i + 3} side={i % 2 ? "right" : "left"} /> : null;
    });

  return (
    <AbsoluteFill style={{ background: C.espresso }}>
      {inWhip ? (
        <CameraMotionBlur shutterAngle={200} samples={8}>
          {body}
        </CameraMotionBlur>
      ) : (
        body
      )}
      {leaks}
      <Grain opacity={0.03} />
      <Fade />
      <Soundtrack variant="16x9" />
    </AbsoluteFill>
  );
};

const Fade: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const o = interpolate(frame, [0, 0.35 * fps, durationInFrames - 0.6 * fps, durationInFrames - 1], [1, 0, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  return <AbsoluteFill style={{ background: "#000", opacity: o, pointerEvents: "none" }} />;
};
