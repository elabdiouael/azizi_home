/**
 * Storyboard check: renders one key still per beat of the 16:9 film into
 * out/stills/ plus a contact sheet (out/stills/contact-sheet.jpg).
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function DEFAULT_BROWSER() {
  const c = [
    "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
    "/opt/pw-browsers/chromium_headless_shell-1243/chrome-linux/headless_shell",
  ].find((p) => fs.existsSync(p));
  return c ?? null;
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMP = process.env.COMP ?? "Demo16x9";
const dir = path.join(root, COMP === "Demo16x9" ? "out/stills" : `out/stills-${COMP}`);
fs.mkdirSync(dir, { recursive: true });
spawnSync("node", ["scripts/clip-manifest.mjs"], { cwd: root, stdio: "inherit" });

// seconds → one per storyboard beat
const beats = (
  process.env.STILLS ??
  "2.6,7.4,10.8,13.8,17.0,19.4,23.0,26.6,29.4,32.0,35.0,37.9,39.0,41.2,43.0,44.5,45.9,48.6,51.4,53.6,58.8,64.8,69.6"
)
  .split(",")
  .map(Number);
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
const browserExecutable = process.env.REMOTION_BROWSER ?? DEFAULT_BROWSER();
const composition = await selectComposition({ serveUrl, id: COMP, browserExecutable, chromiumOptions: { gl: "swangle" } });
const files = [];
for (const [i, s] of beats.entries()) {
  const f = path.join(dir, `${String(i + 1).padStart(2, "0")}-${s.toFixed(1)}s.png`);
  await renderStill({ composition, serveUrl, output: f, frame: Math.round(s * composition.fps), browserExecutable, chromiumOptions: { gl: "swangle" } });
  process.stdout.write(`  still ${path.basename(f)}\n`);
  files.push(f);
}
const cols = 4;
// contact sheet: 480x270 tiles
const args = [];
files.forEach((f) => args.push("-i", f));
const rows = Math.ceil(files.length / cols);
const [tw, th] = composition.width > composition.height ? [480, 270] : [270, 480];
const layout = files.map((_, i) => `${(i % cols) * tw}_${Math.floor(i / cols) * th}`).join("|");
const scaled = files.map((_, i) => `[${i}:v]scale=${tw}:${th}[s${i}]`).join(";");
spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args, "-filter_complex", `${scaled};${files.map((_, i) => `[s${i}]`).join("")}xstack=inputs=${files.length}:layout=${layout}:fill=black`, "-frames:v", "1", path.join(dir, "contact-sheet.jpg")], { stdio: "inherit" });
console.log(`${files.length} stills + contact sheet in ${dir} (${rows} rows)`);
