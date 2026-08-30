import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ps } from "./i18n-seo-pages";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";
import { clampTitle, titleWidth, titleBudgetFor, TITLE_BODY_BUDGET } from "./title-clamp";

/**
 * ── The ~1.15M per-place titles have to fit the SERP row too ──────────────────────────────
 *
 * title-length.test.ts guards `viewMetaTitle`, which is the ~40 HUB titles. The per-place titles
 * — every /uv-index/<city>, /farming-weather/<city>, /surf-weather/<city> in 34 languages — are
 * built from `ps(lang, "<view>.metaTitle", { … })` and were guarded by nothing. Measured live on
 * a 99-URL sample (25.08.2026): 74% over 60 characters, 38% over 70, worst 95.
 *
 * The interpolated value is what does it, so this probes with REALISTIC LONG labels — the shapes
 * cityLabelWithRegion actually produces. A short city name would let every template pass and
 * prove nothing.
 *
 * THE CONTRACT IS NOT "always fits". A title whose ENTITY alone is long
 * ("Meteorología de incendios en San Cristóbal de las Casas") cannot be shortened without cutting
 * the one part that has to survive, and Google's own ellipsis handles that better than a hard
 * truncation would. What is guaranteed is that nothing DROPPABLE is left: after clamping, a title
 * either fits or carries no descriptive tail at all.
 *
 * The budget is PER KEY: a route that sets `title: { absolute }` (home.metaTitle) gets the full
 * SERP width because Next appends no " — Weathervio" to it, so asserting the suffix-reserving
 * budget here would demand a clamp production does not apply. See titleBudgetFor().
 */

const LONG_PLACES = ["Jining (Shandong)", "Mianzhu, Deyang, Sichuan", "Al Shamkhah City", "San Cristóbal de las Casas"];
const LANGS: PageLang[] = ["en", ...TRANSLATION_LANGS];
const SEPARATORS = [" — ", " – ", " · ", " - "];

/** Every `*.metaTitle` key the secondary-page tables define — read from source so a new
 *  vertical is covered the day it lands, without anyone remembering to list it here. */
function titleKeys(): string[] {
  const src = readFileSync(resolve(process.cwd(), "src/lib/seo/i18n-seo-pages.ts"), "utf8");
  const keys = new Set<string>();
  for (const m of src.matchAll(/"([a-zA-Z0-9_]+\.metaTitle)":/g)) keys.add(m[1]);
  return [...keys].sort();
}

const VARS = { city: "", country: "United Arab Emirates", region: "", name: "" };

describe("per-place <title> width", () => {
  const keys = titleKeys();

  it("discovers real keys (a broken regex would make the suite vacuous)", () => {
    expect(keys.length).toBeGreaterThan(10);
    expect(keys).toContain("farming.metaTitle");
    // A key the table does not define comes back as the key itself.
    expect(keys.filter((k) => ps("en", k) === k)).toEqual([]);
  });

  it("leaves no droppable tail on an over-long title, in any language", () => {
    const offenders: string[] = [];
    for (const lang of LANGS) {
      for (const key of keys) {
        for (const city of LONG_PLACES) {
          const out = ps(lang, key, { ...VARS, city, region: city, name: city });
          if (titleWidth(out) <= titleBudgetFor(key)) continue;
          // Over budget is allowed ONLY when there is nothing left to cut.
          const hasTail = SEPARATORS.some((s) => out.includes(s));
          if (hasTail) offenders.push(`${lang}/${key} (${titleWidth(out)}) "${out}"`);
        }
      }
    }
    expect(offenders.slice(0, 15), `${offenders.length} titles still carry a droppable tail`).toEqual([]);
  });

  it("clamping is idempotent — a second pass changes nothing", () => {
    for (const lang of LANGS) {
      for (const key of keys) {
        const out = ps(lang, key, { ...VARS, city: LONG_PLACES[1], region: LONG_PLACES[1], name: LONG_PLACES[1] });
        expect(clampTitle(out, titleBudgetFor(key)), `${lang}/${key}`).toBe(out);
      }
    }
  });

  it("cuts the median title down to something a SERP row can show", () => {
    // Not a per-title assertion — a distribution one. Before the clamp, 74% of a live sample
    // exceeded 60 characters INCLUDING the 13-character brand suffix; this locks in the gain
    // so a future template edit cannot quietly give it back.
    const widths: number[] = [];
    for (const lang of LANGS) {
      for (const key of keys) widths.push(titleWidth(ps(lang, key, { ...VARS, city: "Berlin", region: "Bavaria", name: "Berlin" })));
    }
    widths.sort((a, b) => a - b);
    const median = widths[Math.floor(widths.length / 2)];
    expect(median, "median per-place title body").toBeLessThanOrEqual(TITLE_BODY_BUDGET);
  });

  it("keeps the entity, drops the enumeration", () => {
    const out = clampTitle("Jining (Shandong) Farming Weather — Soil Temperature, Moisture & Water Balance");
    expect(out.startsWith("Jining (Shandong) Farming Weather")).toBe(true);
    expect(out).not.toContain("Water Balance");
    expect(titleWidth(out)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
  });

  it("keeps as much of a list tail as fits, rather than dropping all of it", () => {
    expect(clampTitle("Derby UV Index — Sun Safety, Burn Time & 7-Day Forecast")).toContain("Sun Safety");
  });

  it("leaves a title that fits completely alone", () => {
    const short = "Berlin UV Index — Sun Safety";
    expect(clampTitle(short)).toBe(short);
  });

  it("never truncates mid-word when there is nothing structural to cut", () => {
    const phrase = "A single extremely long unbroken title phrase without any separator at all";
    expect(clampTitle(phrase)).toBe(phrase);
  });

  it("counts CJK as double width", () => {
    expect(titleWidth("東京")).toBe(4);
    expect(titleWidth("Tokyo")).toBe(5);
  });
});

/**
 * The description half of the same gap. `clampMeta` and its 160-character budget were written and
 * tested, but only reached the routes that build their description through `composeMetaDesc`;
 * every accessor-built one went out raw. 19% of the live sample was over 160, worst 246.
 */
describe("per-place meta description length", () => {
  const src = readFileSync(resolve(process.cwd(), "src/lib/seo/i18n-seo-pages.ts"), "utf8");
  const descKeys = [...new Set([...src.matchAll(/"([a-zA-Z0-9_]+\.metaDesc)":/g)].map((m) => m[1]))].sort();

  it("discovers real description keys", () => {
    expect(descKeys.length).toBeGreaterThan(10);
    expect(descKeys.filter((k) => ps("en", k) === k)).toEqual([]);
  });

  it("never exceeds the 160-character snippet budget, in any language", () => {
    const over: string[] = [];
    for (const lang of LANGS) {
      for (const key of descKeys) {
        const out = ps(lang, key, {
          ...VARS,
          city: LONG_PLACES[3],
          region: LONG_PLACES[1],
          name: LONG_PLACES[1],
          mountain: LONG_PLACES[1],
        });
        if (out.length > 160) over.push(`${lang}/${key} (${out.length})`);
      }
    }
    expect(over.slice(0, 15), `${over.length} descriptions over 160 characters`).toEqual([]);
  });
});
