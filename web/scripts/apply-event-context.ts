// Injects authored English `context` sentences into src/lib/seo/events.ts.
//
// The authors write one file per country under content/event-context/<CC>.json:
//   { "<slug>": "One or two sentences of venue · character · history." }
//
// Every entry lands on its own line directly after that event's `blurb:` line — the same shape
// the 435 hand-written ones already have, so the file stays diffable and the coverage test can
// keep reading it. An event that already HAS a context is never overwritten: the existing ones
// were reviewed, and a re-run must be a no-op rather than a silent rewrite.
//
// Usage: node scripts/apply-event-context.ts   (run from web/)
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { EVENTS } from "../src/lib/seo/events.ts";

const SRC = "content/event-context";
const TARGET = "src/lib/seo/events.ts";

if (!existsSync(SRC)) {
  console.log(`${SRC} does not exist — nothing to apply`);
  process.exit(0);
}

const authored = new Map<string, string>();
for (const f of readdirSync(SRC).filter((f) => f.endsWith(".json")).sort()) {
  const parsed = JSON.parse(readFileSync(join(SRC, f), "utf8")) as Record<string, unknown>;
  for (const [slug, text] of Object.entries(parsed)) {
    if (typeof text !== "string" || !text.trim()) continue;
    authored.set(slug, text.trim().replace(/\s+/g, " "));
  }
}

const lines = readFileSync(TARGET, "utf8").split("\n");
const out: string[] = [];
let current: string | null = null;
let applied = 0;
const unknown: string[] = [];
const skipped: string[] = [];

for (const line of lines) {
  const slugLine = /^    slug: "([^"]+)",$/.exec(line);
  if (slugLine) current = slugLine[1];
  out.push(line);
  if (!current || !/^    blurb: /.test(line)) continue;
  const text = authored.get(current);
  if (!text) continue;
  if (EVENTS[current]?.context?.trim()) {
    skipped.push(current);
    continue;
  }
  // JSON.stringify gives us correct escaping for quotes, backslashes and any stray control
  // characters — the same encoding the existing entries use.
  out.push(`    context: ${JSON.stringify(text)},`);
  authored.delete(current); // one insertion per event, whatever the file looks like below
  applied++;
}

for (const slug of authored.keys()) if (!EVENTS[slug]) unknown.push(slug);

writeFileSync(TARGET, out.join("\n"), "utf8");
console.log(`applied ${applied} context sentences (${authored.size} authored)`);
if (skipped.length) console.log(`skipped ${skipped.length} that already had one: ${skipped.slice(0, 10).join(", ")}`);
if (unknown.length) console.log(`WARNING: ${unknown.length} authored for unknown slugs: ${unknown.join(", ")}`);
