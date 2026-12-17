/**
 * npm run capture                 → record every clip
 * npm run capture -- studio cart  → record only those clips
 *
 * Needs the app running as a production build (from the repo root):
 *   npm run build && npm run start -- -p 3100      (or AZIZI_URL=http://host:port)
 */
import { CLIPS, MOBILE } from "./clips.mjs";
import { BASE_URL, Clip, launch, newContext } from "./lib/recorder.mjs";

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(CLIPS);
for (const n of names) if (!CLIPS[n]) throw new Error(`unknown clip "${n}" (have: ${Object.keys(CLIPS).join(", ")})`);

const res = await fetch(BASE_URL).catch(() => null);
if (!res?.ok) throw new Error(`App not reachable at ${BASE_URL}. Build and start it first (npm run build && npm start -- -p 3100).`);

const browser = await launch();
const failures = [];
for (const name of names) {
  const context = await newContext(browser, { mobile: MOBILE.has(name) });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.warn(`  [${name}] pageerror: ${e.message}`));
  console.log(`● ${name}`);
  try {
    await CLIPS[name]({ page, context });
  } catch (e) {
    console.error(`✗ ${name}:`, e.message);
    Clip.active?.abort();
    failures.push(name);
  }
  await context.close();
}
await browser.close();
const { execFileSync } = await import("node:child_process");
execFileSync("node", [new URL("../scripts/clip-manifest.mjs", import.meta.url).pathname], { stdio: "inherit" });
if (failures.length) {
  console.error("Failed clips:", failures.join(", "));
  process.exit(1);
}
