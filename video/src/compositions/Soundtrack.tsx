import React from "react";
import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { buildEdl16 } from "../edl16";
import { buildEdl9 } from "../edl9";
import { compFrameOf, shotSfx, type Sfx } from "../lib/edl";
import { mark } from "../lib/clips";

/** all sound-design events for a variant (comp frames) */
export function sfxEvents(variant: "16x9" | "9x16", fps: number): { events: Sfx[]; total: number } {
  const ev: Sfx[] = [];
  const add = (frame: number, src: string, volume: number) => ev.push({ frame: Math.max(0, Math.round(frame)), src, volume });
  if (variant === "16x9") {
    const { scenes, total } = buildEdl16(fps);
    for (const s of scenes) {
      for (const sh of s.shots) {
        ev.push(...shotSfx(sh, fps));
        if (sh.enter?.type === "arch") {
          add(sh.start - 2, "sfx/whoosh2.wav", 0.45);
          add(sh.start + Math.round(0.35 * fps), "sfx/shine.wav", 0.22);
        }
      }
      if (s.enter) {
        const pre = Math.round((s.enterFrames ?? 0) / 2);
        if (s.enter === "whip" || s.enter === "whipV" || s.enter === "blurzoom" || s.enter === "match") add(s.start - pre - 4, s.enter === "whipV" ? "sfx/whoosh2.wav" : "sfx/whoosh.wav", 0.5);
        if (s.enter === "arch" || s.enter === "zoomout" || s.enter === "leak") add(s.start - pre, "sfx/whoosh2.wav", 0.35);
      }
      if (s.id === "studio") add(s.start - Math.round(2.6 * fps), "sfx/riser.wav", 0.55);
      if (s.id === "checkout") {
        const cart = s.shots[0];
        const a = compFrameOf(cart, mark("06-cart", "add", 60), fps);
        add(a + Math.round(0.12 * fps), "sfx/pop.wav", 0.45); // toast
        add(a + Math.round(0.3 * fps), "sfx/whoosh2.wav", 0.25); // drawer
      }
      if (s.id === "intro") {
        add(Math.round(1.6 * fps), "sfx/thud.wav", 0.35);
        add(Math.round(2.0 * fps), "sfx/shine.wav", 0.25);
      }
      if (s.id === "features") for (let i = 0; i < 8; i += 2) add(s.start + 6 + i * 3.5 * (fps / 60), "sfx/pop.wav", 0.14);
      if (s.id === "outro") add(s.start + Math.round(2.4 * fps), "sfx/shine.wav", 0.4);
    }
    return { events: ev.sort((a, b) => a.frame - b.frame), total };
  }
  const { scenes, total } = buildEdl9(fps);
  for (const s of scenes) {
    for (const sh of s.shots) ev.push(...shotSfx(sh, fps));
    if (s.start > 0) add(s.start - 6, "sfx/whoosh.wav", 0.42);
    if (s.id === "studio") add(s.start - Math.round(2.0 * fps), "sfx/riser.wav", 0.45);
    if (s.id === "outro") add(s.start + Math.round(2.4 * fps), "sfx/shine.wav", 0.4);
  }
  return { events: ev.sort((a, b) => a.frame - b.frame), total };
}

/** music gain: −6 dB under dense SFX (≥3 events within ±0.5 s), smooth ramps, tail fade */
export function musicVolume(frame: number, events: Sfx[], fps: number, total: number) {
  const dense = (f: number) => events.filter((e) => Math.abs(e.frame - f) <= 0.5 * fps).length >= 3;
  // ramp: average density over ±6 frames
  let acc = 0;
  for (let k = -6; k <= 6; k += 2) acc += dense(frame + k) ? 1 : 0;
  const d = acc / 7;
  const duck = 1 - 0.5 * d; // 0.5 = −6 dB
  const tail = interpolate(frame, [total - 1.4 * fps, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const head = interpolate(frame, [0, 0.3 * fps], [0.4, 1], { extrapolateRight: "clamp" });
  return 0.9 * duck * tail * head;
}

export const Soundtrack: React.FC<{ variant: "16x9" | "9x16"; musicOffset?: number }> = ({ variant, musicOffset = 0 }) => {
  const { fps } = useVideoConfig();
  const { events, total } = React.useMemo(() => sfxEvents(variant, fps), [variant, fps]);
  return (
    <>
      <Audio src={staticFile("music.mp3")} trimBefore={Math.round(musicOffset * fps)} volume={(f) => musicVolume(f, events, fps, total)} />
      {events.map((e, i) => (
        <Sequence key={i} from={e.frame} durationInFrames={Math.round(3 * fps)} layout="none">
          <Audio src={staticFile(e.src)} volume={e.volume} />
        </Sequence>
      ))}
    </>
  );
};
