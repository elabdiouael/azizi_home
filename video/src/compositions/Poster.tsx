import React from "react";
import { AbsoluteFill } from "remotion";
import { ArchEmblem, Wordmark } from "../components/Brand";
import { BrowserFrame } from "../components/Devices";
import { Footage } from "../components/Footage";
import { Grain, Stage } from "../components/Stage";
import { Eyebrow, Kinetic } from "../components/Type";
import { mark } from "../lib/clips";

/** Thumbnail: brand lock-up + a real Studio 3D frame in a tilted browser */
export const Poster: React.FC = () => {
  const from = mark("05-studio", "exploded", 900) + 70;
  return (
    <AbsoluteFill>
      <Stage glow={1.2} />
      <AbsoluteFill style={{ perspective: 2400 }}>
        <div style={{ position: "absolute", left: 700, top: 170, transform: "rotateY(-16deg) rotateX(6deg) scale(0.78)", transformOrigin: "0 50%" }}>
          <BrowserFrame>
            <Footage name="05-studio" from={from} width={1600} cams={[{ f: 0, x: 560, y: 450, z: 1.15 }]} cursor={false} punch={false} />
          </BrowserFrame>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 250 }}>
        <ArchEmblem size={92} progress={1} />
        <div style={{ height: 28 }} />
        <Wordmark size={92} start={-100} />
        <div style={{ height: 26 }} />
        <Eyebrow text="Meubles & Décoration · Maroc" size={16} />
        <div style={{ height: 40 }} />
        <Kinetic text={"La boutique\n*à votre hauteur.*"} size={64} start={-100} />
      </div>
      <Grain opacity={0.03} />
    </AbsoluteFill>
  );
};
