import React from "react";
import { Composition, Still } from "remotion";
import { Demo16x9 } from "./compositions/Demo16x9";
import { Demo9x16 } from "./compositions/Demo9x16";
import { Poster } from "./compositions/Poster";
import { buildEdl16 } from "./edl16";
import { buildEdl9 } from "./edl9";

export const Root: React.FC = () => (
  <>
    <Composition id="Demo16x9" component={Demo16x9} width={1920} height={1080} fps={60} durationInFrames={buildEdl16(60).total} />
    <Composition id="Demo9x16" component={Demo9x16} width={1080} height={1920} fps={30} durationInFrames={buildEdl9(30).total} />
    <Still id="Poster" component={Poster} width={1920} height={1080} />
  </>
);
