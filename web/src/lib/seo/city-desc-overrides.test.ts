// The hand-written tier on the primary /weather/<country>/<city> page. The guards are about the
// ways a profile can silently stop being what it claims: a key that never resolves (the text
// then renders nowhere and nobody notices), a language that quietly falls back to English, a
// batch whose sentences all open the same way, and a shadowed same-name twin inheriting the
// primary city's paragraph.
import { describe, it, expect } from "vitest";
import {
  cityDescOverride,
  cityDescKeys,
  CITY_DESC_OVERRIDE_KEYS,
  CITY_PROFILE_HEADING,
  cityProfileHeading,
} from "./city-desc-overrides";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CJK = new Set(["ja", "zh", "ko"]);
const ALL = ["en", ...TRANSLATION_LANGS];

/** Rebuild the place the lookup expects from a key. */
function placeOf(key: string) {
  const [cc, slug] = key.split("/");
  return { countryCode: cc.toUpperCase(), name: slug, slug };
}

describe("city profiles (city-desc-overrides)", () => {
  // Batches 07 and 08 shipped as files nobody imported: 107 city profiles in 34 languages sat
  // in the tree as dead code, and every other guard here passed because it only ever sees what
  // BATCHES lists. Count the files on disk instead.
  it("imports every batch file that exists on disk", () => {
    const dir = join(__dirname, "city-desc-overrides");
    const onDisk = readdirSync(dir)
      .filter((f) => /^batch-\d+\.ts$/.test(f))
      .map((f) => f.slice("batch-".length, -".ts".length));
    expect(onDisk.length).toBeGreaterThan(0);
    const src = readFileSync(join(__dirname, "city-desc-overrides.ts"), "utf8");
    const listed = src.slice(src.indexOf("BATCHES"));
    const wired = onDisk.filter(
      (nn) => src.includes(`from "./city-desc-overrides/batch-${nn}"`) && listed.includes(`batch${nn}`),
    );
    expect(wired).toEqual(onDisk);
  });

  it("keys are <cc>/<slug> in lower case, and every key resolves through the lookup", () => {
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      expect(key, key).toMatch(/^[a-z]{2}\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(cityDescOverride(placeOf(key), "en", "X"), `${key}: lookup by slug`).toBeTruthy();
    }
  });

  it("ships a native paragraph in every language, not an English fallback", () => {
    const gaps: string[] = [];
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      const en = cityDescOverride(placeOf(key), "en", "X");
      expect(en, `${key}: no English profile`).toBeTruthy();
      for (const lang of TRANSLATION_LANGS) {
        const s = cityDescOverride(placeOf(key), lang, "X");
        if (!s || s === en) gaps.push(`${key}/${lang}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("substitutes the localized city name and stays a short paragraph, in EVERY language", () => {
    // Two bands, as in ski-desc-overrides: CJK carries far more meaning per character. The
    // profile is two to three sentences (the ski lead is one), so both bands sit higher than
    // the ski test's — measured on the first batch and asserted with headroom.
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      for (const lang of ALL) {
        const s = cityDescOverride(placeOf(key), lang, "Testort")!;
        expect(s, `${key}/${lang}`).toContain("Testort");
        expect(s, `${key}/${lang}`).not.toContain("{name}");
        expect(s, `${key}/${lang} carries a straight ASCII quote`).not.toMatch(/"/);
        expect(s, `${key}/${lang} carries a control character`).not.toMatch(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/);
        const [lo, hi] = CJK.has(lang) ? [60, 360] : [160, 640];
        expect(s.length, `${key}/${lang} length ${s.length}`).toBeGreaterThan(lo);
        expect(s.length, `${key}/${lang} length ${s.length}`).toBeLessThan(hi);
      }
    }
  });

  it("never gives two cities the same paragraph, in any language", () => {
    for (const lang of ALL) {
      const seen = new Map<string, string>();
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const s = cityDescOverride(placeOf(key), lang, "X")!;
        const prior = seen.get(s);
        expect(prior, `${lang}: ${key} repeats ${prior}`).toBeUndefined();
        seen.set(s, key);
      }
    }
  });

  it("does not open the same way over and over — no opening shared by more than 15 % of the pool", () => {
    // A templated pool is recognisable by its first words. With the name masked, the most
    // common four-word opening must stay a small minority of the pool (15 %; translators of an inflected language converge on fewer verbs than English has), in English (which the
    // translators work from) and in every translation (which must not reintroduce a template
    // the English avoided). Pools under 20 entries are too small to measure.
    if (CITY_DESC_OVERRIDE_KEYS.length < 20) return;
    const limit = Math.max(3, Math.ceil(CITY_DESC_OVERRIDE_KEYS.length * 0.15));
    for (const lang of ALL) {
      const counts = new Map<string, number>();
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const s = cityDescOverride(placeOf(key), lang, "NAME")!;
        const words = s.split(/\s+/).slice(0, CJK.has(lang) ? 1 : 4).join(" ").toLowerCase();
        // CJK: twelve characters, because "NAME位于" (is located at) is the encyclopedic verb of Chinese,
        // not a template, and Korean opens on "NAME 시는" (the particle-safe topic form) — the noun after
        // them is what distinguishes one city from the next.
        const opening = CJK.has(lang) ? s.slice(0, 12) : words;
        counts.set(opening, (counts.get(opening) ?? 0) + 1);
      }
      const [top, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
      expect(n, `${lang}: "${top}" opens ${n} of ${CITY_DESC_OVERRIDE_KEYS.length} profiles`).toBeLessThanOrEqual(limit);
    }
  });

  it("prefers the DB canonical slug, then slugify(name), and never serves a shadowed twin", () => {
    expect(cityDescKeys({ countryCode: "DE", name: "München", slug: "munich" })).toEqual(["de/munich", "de/munchen"]);
    expect(cityDescKeys({ countryCode: "DE", name: "Berlin" })).toEqual(["de/berlin"]);
    if (CITY_DESC_OVERRIDE_KEYS.length) {
      const key = CITY_DESC_OVERRIDE_KEYS[0];
      expect(cityDescOverride({ ...placeOf(key), shadowed: true }, "en", "X")).toBeUndefined();
    }
    expect(cityDescOverride({ countryCode: "XX", name: "no-such-city" }, "en", "X")).toBeUndefined();
  });

  it("has a heading in every language", () => {
    for (const lang of ALL) expect(CITY_PROFILE_HEADING[lang], lang).toBeTruthy();
    expect(cityProfileHeading("xx")).toBe(CITY_PROFILE_HEADING.en);
  });
  // A place written twice in two different batches is invisible to every other guard here:
  // `Object.assign({}, ...BATCHES)` silently keeps the later one, the earlier paragraph becomes
  // dead weight, and the key count still looks right. Found while batch 24 was being written —
  // all ten of its places already existed in batches 02, 03, 09, 17 and 18, so batch 24 has to
  // REPLACE those entries rather than ship beside them. The corpus is clean today (1,526 places,
  // zero duplicates); this keeps it that way.
  it("writes each place in exactly one batch", () => {
    const dir = join(process.cwd(), "src/lib/seo/city-desc-overrides");
    const where = new Map<string, string[]>();
    for (const file of readdirSync(dir).filter((f) => /^batch-\d+\.ts$/.test(f)).sort()) {
      const src = readFileSync(join(dir, file), "utf8");
      for (const m of src.matchAll(/^\s*"([a-z]{2}\/[a-z0-9-]+)"\s*:\s*\{/gm)) {
        const key = m[1];
        if (!where.has(key)) where.set(key, []);
        where.get(key)!.push(file);
      }
    }
    expect(where.size, "no place keys found — the probe, not the corpus, is broken")
      .toBeGreaterThan(1000);
    const twice = [...where].filter(([, files]) => files.length > 1);
    expect(twice.map(([k, files]) => `${k}: ${files.join(" + ")}`)).toEqual([]);
  });

  // The guard above compares the WHOLE key, so it cannot see the same place filed under two
  // country codes. Batch 25 was drafted with `gb/stanley` while `fk/stanley` already sat in
  // batch-20 — same town, same harbour on East Falkland, and Falkland is FK, not GB. Two portraits
  // of one place under two URLs is the duplicate-content class we fixed once already with 301s.
  //
  // A name-only check cannot be a hard failure: 21 cross-country name pairs in the corpus are
  // genuinely DIFFERENT towns (Birmingham GB/US, London CA/GB, Sydney AU/CA, Córdoba AR/ES …).
  // So this is an allowlist. A new pair means one of two things, and both want a human:
  //   • another real same-name place  → add it to the list below;
  //   • one place under two codes     → fix the batch, do not add it.
  const SAME_NAME_IN_TWO_COUNTRIES = [
    "birmingham", "brest", "cambridge", "cartagena", "concepcion", "cordoba", "george-town",
    "hamilton", "hyderabad", "kingston", "lagos", "lincoln", "london", "peterborough", "richmond",
    "san-jose", "san-juan", "sydney", "toledo", "valencia", "victoria",
  ];
  it("files no place under two country codes", () => {
    const dir = join(process.cwd(), "src/lib/seo/city-desc-overrides");
    const countriesOf = new Map<string, Set<string>>();
    for (const file of readdirSync(dir).filter((f) => /^batch-\d+\.ts$/.test(f)).sort()) {
      const src = readFileSync(join(dir, file), "utf8");
      for (const m of src.matchAll(/^\s*"([a-z]{2})\/([a-z0-9-]+)"\s*:\s*\{/gm)) {
        if (!countriesOf.has(m[2])) countriesOf.set(m[2], new Set());
        countriesOf.get(m[2])!.add(m[1]);
      }
    }
    expect(countriesOf.size, "no place keys found — the probe, not the corpus, is broken")
      .toBeGreaterThan(1000);
    const shared = [...countriesOf]
      .filter(([, codes]) => codes.size > 1)
      .map(([city]) => city)
      .sort();
    expect(shared).toEqual([...SAME_NAME_IN_TWO_COUNTRIES].sort());
  });
});
