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
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CJK = new Set(["ja", "zh", "ko"]);
const ALL = ["en", ...TRANSLATION_LANGS];

/**
 * Rebuild the place the lookup expects from a key.
 *
 * BLIND SPOT, AND IT IS DELIBERATE: this sets `name` AND `slug` to the key's own slug, so
 * cityDescKeys() reproduces the key by construction and EVERY key resolves trivially. That is
 * fine for the guards below, which only need a key → paragraph path to inspect the text — but it
 * means placeOf can never answer "does a real place produce this key?". It cannot: it has no real
 * place names. `to/nukualofa` passed every guard here for a whole campaign while rendering
 * nowhere, because the capital's GeoNames name is "Nuku‘alofa" with U+2018 — which slug.ts turns
 * into "nuku-alofa", not "nukualofa" (only U+2019/U+0027/"." are elided). The guard that CAN see
 * that class is "resolves against a real place name" below, and it uses real names.
 */
function placeOf(key: string) {
  const [cc, slug] = key.split("/");
  return { countryCode: cc.toUpperCase(), name: slug, slug };
}

/**
 * Apostrophe-like marks GeoNames actually spells names with, other than the two slug.ts elides.
 * Mapping them onto U+2019 and re-running the REAL slugify models "what if this mark were the
 * elided one" without copying slug.ts's transliteration table into the test, where it would rot.
 */
const APOSTROPHE_LIKE = /[‘ʻʼʽ`´]/g;
const slugifyLoosely = (name: string) => slugify(name.replace(APOSTROPHE_LIKE, "’"));

/** Real place names per lower-case country code, from the committed top-200-per-country subset. */
const NAMES_BY_CC = (() => {
  const by = new Map<string, string[]>();
  for (const c of OUTLOOK_CITIES) {
    const cc = c.countryCode.toLowerCase();
    let list = by.get(cc);
    if (!list) by.set(cc, (list = []));
    list.push(c.name);
  }
  return by;
})();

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

  it("keys are <cc>/<slug> in lower case, and the lookup is wired to the key", () => {
    // Shape only, plus the wiring (a key present in OVERRIDES is reachable through
    // cityDescOverride at all). This canNOT show that a REAL place produces the key —
    // see placeOf's blind spot, and the guard below, which can.
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      expect(key, key).toMatch(/^[a-z]{2}\/[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(cityDescOverride(placeOf(key), "en", "X"), `${key}: lookup by slug`).toBeTruthy();
    }
  });

  // THE GUARD placeOf CANNOT BE: resolve each key against the REAL place name, the way a request
  // does. A profile is only worth writing if the page it belongs to finds it, and a key can be
  // well-formed, unique, translated into all 34 languages and still be an address nothing lives
  // at. `to/nukualofa` was exactly that for a whole campaign: 34 paragraphs that rendered on no
  // canonical page, because GeoNames writes the Tongan capital "Nuku‘alofa" with U+2018 LEFT
  // single quote, slug.ts elides only U+2019/U+0027/"." (the other apostrophe spellings are a
  // measured, deliberate exclusion — eliding U+2018 would rename 20,948 stored slugs, 13 of them
  // cities over 50,000, and needs the 301 apparatus, see slug.ts), so the stored slug is
  // "nuku-alofa" and both candidates cityDescKeys() builds missed the key.
  //
  // Name source: lib/outlook-cities (committed, generated from the same GeoNames dump as the
  // places table), so this runs with no database. It is the top 200 per country, which covers
  // 1,474 of the 1,526 keys; the rest are towns below that cut. A key no name in the subset
  // produces is therefore SKIPPED, not failed — the subset's reach is not evidence about the key.
  // The failure is narrower and carries its own proof: a key that a real name produces ONLY under
  // a looser apostrophe rule than slug.ts applies. That is the punctuation drift itself, and the
  // message names the slug the place actually has.
  it("resolves against a real place name, not against a looser spelling of it", () => {
    const unreachable: string[] = [];
    let verified = 0;
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      const [cc, slug] = key.split("/");
      const names = NAMES_BY_CC.get(cc) ?? [];
      const real = names.find((n) => slugify(n) === slug);
      if (real) {
        // End-to-end, through the shape the DB actually delivers: the real name plus the slug
        // the loader stores for it (scripts/load-geonames-db.mjs writes slugify(name)).
        expect(
          cityDescOverride({ countryCode: cc.toUpperCase(), name: real, slug: slugify(real) }, "en", "X"),
          `${key}: "${real}" does not reach its own profile`,
        ).toBeTruthy();
        verified++;
        continue;
      }
      const drifted = names.find((n) => slugifyLoosely(n) === slug && slugify(n) !== slug);
      if (drifted) unreachable.push(`${key}: "${drifted}" slugs to "${slugify(drifted)}" — rename the key`);
    }
    expect(unreachable).toEqual([]);
    // A probe that resolves nothing reports a clean corpus. Measured 30.09.2026: 1,474 of 1,526.
    expect(verified, `only ${verified} of ${CITY_DESC_OVERRIDE_KEYS.length} keys met a real place name`)
      .toBeGreaterThan(CITY_DESC_OVERRIDE_KEYS.length * 0.9);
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

  // COLLECTS instead of asserting per paragraph, and the reason is the clock: at 1,645 places x
  // 34 languages this loop ran SIX expect() calls per paragraph — 335,580 assertions — and took
  // ~22 s against vitest's 20 s testTimeout. It only passed because the sibling tests in this file
  // warmed the module first; filtered with `-t` it timed out every time, and the next batch would
  // have tipped it for good. One assertion at the end is an order of magnitude cheaper AND names
  // every offender instead of stopping at the first.
  it("substitutes the localized city name and stays a short paragraph, in EVERY language", () => {
    // Two bands, as in ski-desc-overrides: CJK carries far more meaning per character. The
    // profile is two to three sentences (the ski lead is one), so both bands sit higher than
    // the ski test's — measured on the first batch and asserted with headroom.
    const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/;
    const bad: string[] = [];
    let seen = 0;
    for (const key of CITY_DESC_OVERRIDE_KEYS) {
      for (const lang of ALL) {
        const s = cityDescOverride(placeOf(key), lang, "Testort")!;
        seen++;
        if (!s.includes("Testort")) bad.push(`${key}/${lang}: the name was not substituted`);
        if (s.includes("{name}")) bad.push(`${key}/${lang}: an unsubstituted {name} is left`);
        if (s.includes('"')) bad.push(`${key}/${lang} carries a straight ASCII quote`);
        if (CTRL.test(s)) bad.push(`${key}/${lang} carries a control character`);
        const [lo, hi] = CJK.has(lang) ? [60, 360] : [160, 640];
        if (s.length <= lo) bad.push(`${key}/${lang} length ${s.length} is at or below ${lo}`);
        if (s.length >= hi) bad.push(`${key}/${lang} length ${s.length} is at or above ${hi}`);
      }
    }
    // A loop that silently iterated nothing would pass the assertion below.
    expect(seen, "the loop saw no paragraphs — the probe, not the corpus, is broken")
      .toBeGreaterThan(1000 * ALL.length);
    expect(bad.slice(0, 40).join("\n"), `${bad.length} paragraph(s) out of band`).toBe("");
  });

  // Collects for the same reason as the test above: one expect() per paragraph is 55,930 calls.
  it("never gives two cities the same paragraph, in any language", () => {
    const bad: string[] = [];
    for (const lang of ALL) {
      const seen = new Map<string, string>();
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const s = cityDescOverride(placeOf(key), lang, "X")!;
        const prior = seen.get(s);
        if (prior !== undefined) bad.push(`${lang}: ${key} repeats ${prior}`);
        else seen.set(s, key);
      }
    }
    expect(bad.slice(0, 40).join("\n"), `${bad.length} duplicate paragraph(s)`).toBe("");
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
  // A name-only check cannot be a hard failure: 23 cross-country name pairs in the corpus are
  // genuinely DIFFERENT towns (Birmingham GB/US, London CA/GB, Sydney AU/CA, Córdoba AR/ES …).
  // So this is an allowlist. A new pair means one of two things, and both want a human:
  //   • another real same-name place  → add it to the list below;
  //   • one place under two codes     → fix the batch, do not add it.
  //
  // `kochi` and `worcester` came with batch 23 and are both real pairs: Kochi in Kerala (the
  // former Cochin) against Kōchi on Shikoku, and Worcester in the West Midlands against
  // Worcester, Massachusetts. Kochi carries a consequence the slug check cannot see, so it is
  // written down here: place-major-exonyms has ONE row for the name "Kochi" and it means the
  // Indian city (zh 科钦, ja コーチ, ru Кочин — all transcriptions of Cochin). What keeps the
  // Japanese page off that row is EXONYM_CC ("Kochi": "IN") plus the country code at the call
  // site, and `appliesIn` returns TRUE when no country is passed. The profile path does pass it
  // (weather/[...slug]/page.tsx:70, CityWeather.tsx:92), so the portrait below is safe — but
  // some two-argument callers do not, and there the Japanese city would print Cochin's exonym.
  // The table also has no entry for Kōchi itself (高知), because CITY_LOOKUP is keyed by NAME
  // and cannot hold two rows for one spelling; so in ja/zh/ko the Japanese city prints "Kochi"
  // in Latin. Both are filed as open; neither is caused by this batch.
  const SAME_NAME_IN_TWO_COUNTRIES = [
    "birmingham", "brest", "cambridge", "cartagena", "concepcion", "cordoba", "george-town",
    "hamilton", "hyderabad", "kingston", "kochi", "lagos", "lincoln", "london", "peterborough",
    "richmond", "san-jose", "san-juan", "sydney", "toledo", "valencia", "victoria", "worcester",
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
