// Collects public/clips/*.json (written by the capture step) into src/data/clips.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public/clips");
const out = {};
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && !f.startsWith("_")).sort()) {
  const m = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  if (!fs.existsSync(path.join(dir, m.name + ".mp4"))) continue;
  out[m.name] = m;
}
fs.writeFileSync(path.join(root, "src/data/clips.json"), JSON.stringify(out));
console.log("clips manifest:", Object.keys(out).join(", ") || "(none)");
