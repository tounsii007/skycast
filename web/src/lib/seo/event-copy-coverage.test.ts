import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { EVENTS } from "./events";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { EVENT_META_L10N } from "./event-meta-i18n";

/**
 * The completeness contract for the event pages.
 *
 * Every one of the ~724 events must carry an English `context` (its uniqueness signal beyond the
 * templated prose), and BOTH unique prose fields — blurb and context — must exist natively in all
 * 33 translation languages. English falls back gracefully at runtime, which is the right runtime
 * behaviour but a poor content standard: an untranslated event page is an English page served
 * under a localized URL.
 *
 * The shards are generated (scripts/assemble-event-copy.mjs), so this test reads the SHARDS, not
 * the authoring packets — it verifies what actually ships.
 */

interface Shard {
  [slug: string]: { b?: string; c?: string };
}

/** Load a generated shard without importing 33 large modules into the test process: the file is
 *  a single object literal, so evaluating just that literal is enough and keeps this fast. */
function loadShard(lang: string): Shard {
  const path = `src/lib/seo/event-copy/${lang}.ts`;
  if (!existsSync(path)) return {};
  const src = readFileSync(path, "utf8");
  const start = src.indexOf("const COPY: EventCopyShard = ");
  if (start < 0) return {};
  const open = src.indexOf("{", start);
  const close = src.lastIndexOf("};");
  return JSON.parse(
    src
      .slice(open, close + 1)
      // `{ b: "…", c: "…", n: "…" }` → JSON keys.
      .replace(/([{,])\s*([bcn]):/g, '$1"$2":')
      // Drop the trailing comma before each closing brace.
      .replace(/,(\s*[}\]])/g, "$1"),
  );
}

const SLUGS = Object.keys(EVENTS).sort();
const SHARDS = new Map(TRANSLATION_LANGS.map((l) => [l, loadShard(l)] as const));

describe("event copy coverage", () => {
  it("every event has an English context sentence", () => {
    const missing = SLUGS.filter((s) => !EVENTS[s].context?.trim());
    expect({ count: missing.length, sample: missing.slice(0, 25) }).toEqual({ count: 0, sample: [] });
  });

  it("every event has a native blurb in all 33 languages", () => {
    const gaps: Record<string, number> = {};
    for (const lang of TRANSLATION_LANGS) {
      const shard = SHARDS.get(lang)!;
      const n = SLUGS.filter((s) => !shard[s]?.b?.trim()).length;
      if (n) gaps[lang] = n;
    }
    expect(gaps).toEqual({});
  });

  it("every event has a native context in all 33 languages", () => {
    const gaps: Record<string, number> = {};
    for (const lang of TRANSLATION_LANGS) {
      const shard = SHARDS.get(lang)!;
      const n = SLUGS.filter((s) => !shard[s]?.c?.trim()).length;
      if (n) gaps[lang] = n;
    }
    expect(gaps).toEqual({});
  });

  it("shards hold no entry for an event that no longer exists", () => {
    const known = new Set(SLUGS);
    const orphans = new Set<string>();
    for (const shard of SHARDS.values()) for (const s of Object.keys(shard)) if (!known.has(s)) orphans.add(s);
    expect([...orphans]).toEqual([]);
  });

  it("a translation is never just the English text copied over", () => {
    // A shard entry that equals the English base means the translator echoed the source. Latin-
    // script languages legitimately share short proper nouns, so only flag full-sentence matches.
    const echoes: string[] = [];
    for (const [lang, shard] of SHARDS) {
      for (const s of SLUGS) {
        const e = shard[s];
        if (!e) continue;
        if (e.b && e.b === EVENTS[s].blurb && e.b.length > 40) echoes.push(`${lang}/${s}/blurb`);
        if (e.c && e.c === EVENTS[s].context && e.c.length > 40) echoes.push(`${lang}/${s}/context`);
      }
    }
    expect({ count: echoes.length, sample: echoes.slice(0, 20) }).toEqual({ count: 0, sample: [] });
  });

  it("the event-detail meta templates are translated into all 33 languages", () => {
    const missing = TRANSLATION_LANGS.filter((l) => !EVENT_META_L10N[l]);
    expect(missing).toEqual([]);
  });

  it("every meta template keeps its placeholders", () => {
    const REQUIRED: Record<string, string[]> = {
      titleTpl: ["{name}"],
      descTpl: ["{name}", "{city}", "{country}", "{dates}"],
      crumbTpl: ["{name}"],
      datasetTpl: ["{name}"],
      datasetDescTpl: ["{name}", "{city}", "{country}"],
      oktTitleTpl: ["{year}"],
      oktDescTpl: ["{year}", "{dates}"],
    };
    const broken: string[] = [];
    for (const [lang, m] of Object.entries(EVENT_META_L10N)) {
      for (const [key, tokens] of Object.entries(REQUIRED)) {
        const v = (m as unknown as Record<string, string>)[key] ?? "";
        for (const tok of tokens) if (!v.includes(tok)) broken.push(`${lang}.${key} lost ${tok}`);
      }
    }
    expect(broken).toEqual([]);
  });
});
