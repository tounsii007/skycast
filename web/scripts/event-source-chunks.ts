// Writes the English source packets the authoring/translation agents read.
//
// Two outputs, both under content/:
//   • event-source/missing-context/<CC>.json — events with no English context yet, grouped by
//     country so an author works one country at a time.
//   • event-source/chunk-<NN>.json — every event's English blurb + context, in fixed-size
//     chunks, so a translator's prompt stays a filename instead of 724 events of prose.
//
// Deterministic: same input → same chunk boundaries, so a resumed run reuses cached agents.
//
// Usage: node scripts/event-source-chunks.ts [chunkSize]   (run from web/)
import { mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { EVENTS } from "../src/lib/seo/events.ts";

const CHUNK = Number(process.argv[2]) || 50;

// Which fields are ALREADY natively translated in every language. The 430 context sentences
// translated in earlier passes were reviewed by native speakers and stay authoritative — asking
// 33 translators to redo them would burn most of the budget re-doing settled work. A field counts
// as done only when EVERY language has it; a partial one is re-translated everywhere so a chunk
// never mixes two vintages of the same sentence.
function alreadyDone(): { blurb: Set<string>; context: Set<string> } {
  const dir = "content/event-copy";
  const blurb = new Map<string, number>();
  const context = new Map<string, number>();
  let langs = 0;
  if (existsSync(dir)) {
    for (const lang of readdirSync(dir)) {
      const files = existsSync(`${dir}/${lang}`) ? readdirSync(`${dir}/${lang}`).filter((f) => f.endsWith(".json")) : [];
      if (!files.length) continue;
      langs++;
      const seenB = new Set<string>();
      const seenC = new Set<string>();
      for (const f of files) {
        const parsed = JSON.parse(readFileSync(`${dir}/${lang}/${f}`, "utf8")) as Record<string, { blurb?: string; context?: string }>;
        for (const [slug, e] of Object.entries(parsed)) {
          if (e?.blurb?.trim()) seenB.add(slug);
          if (e?.context?.trim()) seenC.add(slug);
        }
      }
      for (const s of seenB) blurb.set(s, (blurb.get(s) ?? 0) + 1);
      for (const s of seenC) context.set(s, (context.get(s) ?? 0) + 1);
    }
  }
  const full = (m: Map<string, number>) => new Set([...m].filter(([, n]) => langs > 0 && n === langs).map(([s]) => s));
  return { blurb: full(blurb), context: full(context) };
}
const DONE = alreadyDone();
const ROOT = "content/event-source";
rmSync(ROOT, { recursive: true, force: true });
mkdirSync(`${ROOT}/missing-context`, { recursive: true });

const slugs = Object.keys(EVENTS).sort();

// ── missing English context, by country ──────────────────────────────────────────────
const byCountry = new Map<string, Record<string, unknown>>();
for (const s of slugs) {
  const e = EVENTS[s];
  if (e.context?.trim()) continue;
  const bucket = byCountry.get(e.countryCode) ?? {};
  bucket[s] = { name: e.name, city: e.primary.city, country: e.country, blurb: e.blurb, eventType: e.eventType };
  byCountry.set(e.countryCode, bucket);
}
for (const [cc, bucket] of byCountry) {
  writeFileSync(`${ROOT}/missing-context/${cc}.json`, JSON.stringify(bucket, null, 1) + "\n", "utf8");
}

// ── full English source, in translation chunks ───────────────────────────────────────
let n = 0;
let needB = 0;
let needC = 0;
// Only slugs with something left to translate reach a chunk, so an agent's whole packet is work.
const pending = slugs.filter((s) => !DONE.blurb.has(s) || !(DONE.context.has(s) || !EVENTS[s].context));
for (let i = 0; i < pending.length; i += CHUNK) {
  const packet: Record<string, unknown> = {};
  for (const s of pending.slice(i, i + CHUNK)) {
    const e = EVENTS[s];
    const wantBlurb = !DONE.blurb.has(s);
    const wantContext = !!e.context && !DONE.context.has(s);
    if (wantBlurb) needB++;
    if (wantContext) needC++;
    packet[s] = {
      name: e.name,
      city: e.primary.city,
      country: e.country,
      ...(wantBlurb ? { blurb: e.blurb } : {}),
      ...(wantContext ? { context: e.context } : {}),
    };
  }
  writeFileSync(`${ROOT}/chunk-${String(n).padStart(2, "0")}.json`, JSON.stringify(packet, null, 1) + "\n", "utf8");
  n++;
}

console.log(`${pending.length}/${slugs.length} events still need work → ${n} chunks of ${CHUNK} (${needB} blurbs, ${needC} contexts)`);
console.log(`${byCountry.size} countries need English context (${[...byCountry.values()].reduce((a, b) => a + Object.keys(b).length, 0)} events)`);
