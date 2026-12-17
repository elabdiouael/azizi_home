import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(96);
Config.setOverwriteOutput(true);
Config.setEntryPoint("src/index.ts");
// the capture footage is 3200x1800; give the frame cache room
Config.setOffthreadVideoCacheSizeInBytes(2 * 1024 * 1024 * 1024);

// Use a locally installed chrome-headless-shell when available (offline/CI
// boxes); otherwise Remotion downloads its own.
import fs from "node:fs";
const localShell = [
  process.env.REMOTION_BROWSER,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-linux/headless_shell",
].find((p) => p && fs.existsSync(p));
if (localShell) Config.setBrowserExecutable(localShell);
Config.setChromiumOpenGlRenderer("swangle");
