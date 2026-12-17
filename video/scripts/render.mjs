/**
 * npm run render            → both formats + poster, mastered to −14 LUFS / ≤ −1 dBTP
 * npm run render -- 16x9    → only the 16:9 film
 * npm run render -- 9x16    → only the vertical cut
 * npm run render -- sample  → 10 s of the Studio 3D section (smoothness check)
 * npm run render -- poster  → only the thumbnail
 * npm run render -- remaster → redo only the audio master of the existing films
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(2);
const all = want.length === 0;
const conc = process.env.CONCURRENCY ?? "3";

const run = (cmd, args) => {
  console.log("$", cmd, args.join(" "));
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit" });
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status})`);
};

/** integrated loudness + true peak of a file, as measured by ffmpeg's ebur128 */
function measure(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tail = r.slice(r.lastIndexOf("Summary"));
  return { I: Number(/I:\s+(-?[\d.]+) LUFS/.exec(tail)?.[1]), TP: Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(tail)?.[1]) };
}

/**
 * Mastering from the lossless mix (Remotion renders it again as WAV):
 * two-pass EBU R128 loudnorm to −14 LUFS + limiter, AAC 320k, then the true peak
 * of the *encoded* AAC is measured and the gain trimmed until it is ≤ −1 dBTP.
 * The video stream is copied untouched.
 */
function master(id, video, dst, extra = []) {
  const wav = path.join(out, `.pre-${path.basename(dst, ".mp4")}.wav`);
  const aac = path.join(out, `.pre-${path.basename(dst, ".mp4")}.m4a`);
  run("npx", ["remotion", "render", "src/index.ts", id, wav, "--codec=wav", `--concurrency=${conc}`, "--log=error", ...extra]);
  const pass1 = spawnSync("ffmpeg", ["-hide_banner", "-i", wav, "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const m = JSON.parse(pass1.slice(pass1.lastIndexOf("{"), pass1.lastIndexOf("}") + 1));
  let trim = 0;
  let res;
  for (let i = 0; i < 4; i++) {
    const filter =
      `loudnorm=I=-14:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:` +
      `measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,` +
      `volume=${trim}dB,alimiter=limit=0.79:attack=1:release=60:level=false`;
    run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", wav, "-af", filter, "-ar", "48000", "-c:a", "aac", "-b:a", "320k", aac]);
    res = measure(aac);
    if (res.TP <= -1.1) break;
    trim -= res.TP + 1.3; // pull the encoded peak back under −1 dBTP
  }
  run("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", video, "-i", aac, "-map", "0:v:0", "-map", "1:a:0", "-c", "copy", "-movflags", "+faststart", dst + ".tmp.mp4"]);
  fs.renameSync(dst + ".tmp.mp4", dst);
  fs.rmSync(wav, { force: true });
  fs.rmSync(aac, { force: true });
  const f = measure(dst);
  console.log(`  mastered ${path.basename(dst)}: ${f.I} LUFS integrated, true peak ${f.TP} dBTP`);
}

function render(id, file, extra = []) {
  const tmp = path.join(out, `.pre-${file}`);
  run("npx", ["remotion", "render", "src/index.ts", id, tmp, "--codec=h264", "--crf=16", "--x264-preset=slow", "--pixel-format=yuv420p", "--color-space=bt709", "--audio-codec=aac", "--audio-bitrate=320k", `--concurrency=${conc}`, ...extra]);
  master(id, tmp, path.join(out, file), extra);
  fs.rmSync(tmp);
}

execFileSync("node", ["scripts/clip-manifest.mjs"], { cwd: root, stdio: "inherit" });

if (want.includes("sample")) {
  // the Studio 3D section starts at the 28.8 s bar → 10 s from there
  const start = Number(process.env.SAMPLE_START ?? 28.2) * 60;
  render("Demo16x9", "sample-studio-10s.mp4", [`--frames=${Math.round(start)}-${Math.round(start) + 599}`]);
}
if (want.includes("remaster")) {
  for (const [id, file] of [["Demo16x9", "azizi-demo-16x9.mp4"], ["Demo9x16", "azizi-demo-9x16.mp4"]]) {
    const dst = path.join(out, file);
    if (!fs.existsSync(dst)) continue;
    const src = path.join(out, `.pre-${file}`);
    fs.copyFileSync(dst, src);
    master(id, src, dst);
    fs.rmSync(src);
  }
}
if (all || want.includes("16x9")) render("Demo16x9", "azizi-demo-16x9.mp4");
if (all || want.includes("9x16")) render("Demo9x16", "azizi-demo-9x16.mp4");
if (all || want.includes("poster")) run("npx", ["remotion", "still", "src/index.ts", "Poster", path.join(out, "poster.png")]);
