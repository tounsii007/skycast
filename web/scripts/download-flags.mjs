// Regenerates the bundled country-flag SVGs under public/flags/<cc>.svg from flagcdn.
// The flags are served as STATIC same-origin assets (see components/ui/Flag.tsx) so a page
// like /countries never floods flagcdn with ~200 simultaneous requests and every flag
// resolves on open. Run once (or when the ISO set changes): `node scripts/download-flags.mjs`.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "flags");
mkdirSync(DIR, { recursive: true });

let codes = [];
try {
  const r = await fetch("https://flagcdn.com/en/codes.json");
  codes = Object.keys(await r.json()).filter((c) => /^[a-z]{2}$/.test(c));
} catch (e) {
  console.error("Could not fetch flagcdn codes.json:", e.message);
  process.exit(1);
}
console.log(`ISO-2 codes: ${codes.length}`);

const CONC = 8;
let ok = 0;
const fail = [];
async function dl(cc, force) {
  const dest = join(DIR, `${cc}.svg`);
  if (!force && existsSync(dest)) { ok++; return; }
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(`https://flagcdn.com/${cc}.svg`, { signal: AbortSignal.timeout(15000) });
      if (r.ok) {
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length > 40) { writeFileSync(dest, buf); ok++; return; }
      }
    } catch { /* retry */ }
    await new Promise((s) => setTimeout(s, 300 * (t + 1)));
  }
  fail.push(cc);
}
const force = process.argv.includes("--force");
for (let i = 0; i < codes.length; i += CONC) {
  await Promise.all(codes.slice(i, i + CONC).map((c) => dl(c, force)));
}
console.log(`saved: ${ok}, failed: ${fail.length}${fail.length ? ` (${fail.join(",")})` : ""}`);
if (fail.length) process.exit(1);
