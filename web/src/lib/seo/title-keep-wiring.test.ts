import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { clampTitle, entityOf, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { ps } from "./i18n-seo-pages";
import { severeStr } from "./severe-locales";
import { lrStr } from "./longrange-locales";
import { hubStrings } from "./hub-i18n";

// ── The clamp could always protect the entity; nothing fed it ────────────────────────────────
//
// clampTitle(title, max, keep) walks past a separator whose head would drop `keep`, and failing
// that trims from the END so the distinguishing token survives. That machinery has been there all
// along. Of the twelve accessors in this directory that call maybeClampTitle, exactly ONE passed
// `keep` — airport-locales.ts, with the IATA code. The other eleven left it undefined, so every
// template shaped "{intent}: {place} — {enumeration}" lost its place as soon as it ran long:
//
//   hu  summit.regionMetaTitle → "A legjelentősebb hegyek itt"   — and it never says where
//   bg  ski.regionMetaTitle    → "Времето в ски курортите"        — identical for EVERY region
//
// 25 templates in 6 keys and up to 12 languages are built that way, which is also where several
// "duplicate title" findings came from: a hub that drops its region is byte-identical to its
// sibling. entityOf() derives the value from the vars the accessor already has, so the wiring
// lives in one place instead of at ~57 metadata call sites.

const SEO = resolve(__dirname);

/** Accessors that clamp a title and therefore have to say what must survive. */
const CLAMPING = readdirSync(SEO).filter(
  (f) => f.endsWith(".ts") && !f.includes(".test.") && f !== "title-clamp.ts" &&
    /maybeClampTitle\(/.test(readFileSync(join(SEO, f), "utf8")),
);

// outdoorHubStr() takes no vars at all — nothing to interpolate, so nothing to protect.
// hubStrings() USED to be in this exemption: it clamped the raw template and let its callers fill
// {tokens} into the result, which is why bg ski.regionMetaTitle shipped "Времето в ски курортите"
// for every region. It now takes optional vars and clamps after filling, so it is held to the
// same rule as the rest.
const NO_VARS = new Set(["outdoor-hub-locales.ts"]);
// airport-locales passes the IATA code directly — the original, and still correct.
const OWN_KEEP = new Set(["airport-locales.ts"]);

describe("every title accessor says what must survive the clamp", () => {
  it("finds the accessors at all, so an empty scan cannot pass silently", () => {
    expect(CLAMPING.length).toBeGreaterThan(8);
    expect(CLAMPING).toContain("i18n-seo-pages.ts");
    expect(CLAMPING).toContain("severe-locales.ts");
  });

  it.each(CLAMPING.filter((f) => !NO_VARS.has(f) && !OWN_KEEP.has(f)))(
    "%s passes a keep argument",
    (file) => {
      const src = readFileSync(join(SEO, file), "utf8");
      // Matched per CALL, not with a `[^)]*` run: three accessors pass
      // `vars ? sub(tpl, vars) : tpl` as the value, and a negated-paren class stops at the `)`
      // of `sub(...)` — so the first version of this test failed on three files that were
      // already correct. Take everything up to the end of the statement instead.
      const calls = src.match(/maybeClampTitle\([\s\S]*?\);/g) ?? [];
      expect(calls.length, `${file} matched no maybeClampTitle call`).toBeGreaterThan(0);
      expect(
        calls.every((c) => c.includes("entityOf(")),
        `${file} calls maybeClampTitle without telling it what to protect`,
      ).toBe(true);
    },
  );

  it("entityOf prefers the most specific place it is given", () => {
    expect(entityOf({ city: "Berlin", country: "Germany" })).toBe("Berlin");
    expect(entityOf({ region: "Europe", country: "Germany" })).toBe("Europe");
    expect(entityOf({ country: "Germany" })).toBe("Germany");
    expect(entityOf({ iata: "MUC", city: "Munich" })).toBe("Munich");
    expect(entityOf(undefined)).toBeUndefined();
    // A single character cannot steer the clamp and would match almost anywhere.
    expect(entityOf({ city: "X" })).toBeUndefined();
  });

  it("keeps the entity even when the template puts it behind the separator", () => {
    const hu = "A legjelentősebb hegyek itt: Európa – csúcsra vetített előrejelzések";
    expect(clampTitle(hu)).toBe("A legjelentősebb hegyek itt");            // what shipped
    expect(clampTitle(hu, TITLE_BODY_BUDGET, "Európa")).toContain("Európa"); // what ships now
  });

  it("a keep that is not in the title does not switch the clamp off", () => {
    // The regression the first version of this change shipped, caught by
    // per-place-title-length.test.ts on its first run: entityOf() derives the entity from the
    // variables an accessor HOLDS, which need not be the one the TEMPLATE used. `best.metaTitle`
    // interpolates {country} while the same call carries a {city}, and most-specific-first picks
    // the city. `carries()` was then false at every separator, trimTailKeeping found no keep
    // either, and the title came back UNCLAMPED — 584 of them, over budget with a droppable tail.
    const long = "Best Weather in United Arab Emirates Right Now — Live City Ranking";
    expect(titleWidth(long)).toBeGreaterThan(TITLE_BODY_BUDGET);
    const absent = clampTitle(long, TITLE_BODY_BUDGET, "Jining (Shandong)");
    expect(titleWidth(absent), "an absent keep must not disable clamping").toBeLessThanOrEqual(
      TITLE_BODY_BUDGET,
    );
    expect(absent).toBe(clampTitle(long, TITLE_BODY_BUDGET));
    // And clamping stays idempotent, which is what made the regression visible.
    expect(clampTitle(absent, TITLE_BODY_BUDGET)).toBe(absent);
  });

  it("the region hubs keep their region, in every language", () => {
    // hubStrings() clamped the RAW template and the caller interpolated afterwards, so a template
    // whose {region} sat behind the separator lost it before it was ever filled. Every ski region
    // and country hub in Bulgarian, Czech, Croatian and nine more languages shipped one identical
    // placeless title — which is where the duplicate-title findings for that family came from.
    const lost: string[] = [];
    for (const lang of ("en de fr es it pt nl pl cs sk sl hr bg ro hu el tr ru uk sv da nb fi is "
      + "et lv lt ca ar fa ja ko zh vi").split(" ")) {
      const t = hubStrings(lang);
      for (const key of ["ski.regionMetaTitle", "bt.regionMetaTitle"]) {
        const out = t(key, { region: "Sjeverna Makedonija" });
        if (!out.includes("Sjeverna Makedonija")) lost.push(`${lang}/${key}: "${out}"`);
        if (out.includes("{region}")) lost.push(`${lang}/${key} still carries {region}: "${out}"`);
      }
    }
    expect(lost.join("\n")).toBe("");
  });

  it("climate-risk names the place the way its own page does", () => {
    // The <title> took `city.name` — the store's canonical/endonym form — while the <h1> under it
    // took the localized one. Measured on production: /it/climate-risk/munich shipped
    // "Rischio climatico di München" above an H1 reading "Monaco di Baviera". German hid it,
    // because there the two happen to coincide. climate-change.ts had localized this all along;
    // this file was the one that had not.
    //
    // Narrow on purpose. A general "no raw store name in metadata" rule would today flag 16
    // English-tree metaDesc call sites whose status is a separate question, and a guard that
    // fails on sixteen unresolved cases gets switched off rather than followed.
    const src = readFileSync(join(SEO, "climate-risk-meta.ts"), "utf8");
    expect(src).toMatch(/localizedCity\(city\.name,\s*effLang,\s*city\.countryCode\)/);
    expect(
      /\bcity:\s*city\.name\b/.test(src),
      "climate-risk-meta interpolates the raw store name again",
    ).toBe(false);
  });

  it("cuts at the break the language actually writes", () => {
    // Three break rules that were written for Latin prose and silently did nothing elsewhere.
    // Each was counted over the 13,225 shipped metaTitle templates before it was changed.

    // (a) The Japanese 2連ダーシ / Chinese 破折号 carries no spaces, so it was not in SEPARATORS
    // and a title whose only break was that dash had no cut point at all: 52 of 128 ja/zh
    // templates, among them every /best-weather/<country> page in Japanese.
    const ja = "今、ドミニカ共和国で最も天気が良い場所——リアルタイム都市ランキング";
    expect(titleWidth(ja)).toBeGreaterThan(TITLE_BODY_BUDGET);
    expect(titleWidth(clampTitle(ja))).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    expect(clampTitle(ja)).toBe("今、ドミニカ共和国で最も天気が良い場所");

    // (b) TAIL_BREAKS held " و " with a space on BOTH sides. Arabic binds the conjunction to the
    // following word, so that entry matched 0 of 147 Arabic templates while 42 use the bound
    // form. The break is now " و" — space before, none after.
    const ar = "تاريخ جودة الهواء في الجمهورية الدومينيكية — الاتجاهات والمواسم وجسيمات PM2.5";
    expect(titleWidth(clampTitle(ar))).toBeLessThanOrEqual(TITLE_BODY_BUDGET);

    // (c) A tail candidate ending in a hyphen is half a word: German, Dutch, the Nordic
    // languages, Finnish, Estonian and Hungarian write a coordinated compound with a suspended
    // hyphen, and the preferred break landed exactly on the orphan. 19 (template, language)
    // pairs, of which /de/surf-spots shipped live as "Surfspots – Wellen-".
    const de = "Surfspots – Wellen- und Windvorhersage für die besten Reviere";
    expect(clampTitle(de)).not.toMatch(/[-‐-―]$/);

    // (d) TAIL_BREAKS is the word for "and" in twenty languages and clampTitle never learns which
    // language the title is in, so " a " — Czech and Slovak for "and" — cut the Romance
    // reduplications in half and shipped "… el tiempo mes". Counted over the 11,754 shipped
    // titles that get clamped: 1,321 cut at a conjunction foreign to their own language, but only
    // 36 are damage (pt 15, es 11, ca 10); the other 1,285 drop a trailing adjunct — French
    // "… en direct", Italian "… in diretta" — which is what the break loop is FOR. Hence the
    // narrow rule: the same word on both sides of a break means the break is inside a phrase.
    const es = "Mejor época para visitar {name} — el tiempo mes a mes";
    expect(clampTitle(es)).toBe("Mejor época para visitar {name}");
    // The first reduplication survives whole when the budget allows; only the second is dropped.
    const ca = "Compara el temps — dues ciutats cara a cara, mes a mes";
    expect(clampTitle(ca)).toBe("Compara el temps — dues ciutats cara a cara");
    // A break the language DOES own still cuts: Czech " a " in a Czech title.
    const cs = "Nejlepší čas na návštěvu {name} — počasí, srážky a teploty měsíc po měsíci";
    expect(clampTitle(cs)).toContain("počasí, srážky");
  });

  it("never clamps a title down to the bare place name", () => {
    // "Berlin" alone says as little as "Forecast confidence" alone, and worse in one way: every
    // city in that language then ships the identical <title>. Six templates did it — cs/sk/bg/sl
    // confidence.metaTitle and bg/uk windenergy.metaTitle, all written "{city} – <intent>: <tail>"
    // with the first separator immediately after the place. The clamp now prefers a later
    // separator when the earlier one would leave only the entity AND the later head still fits.
    const cases = [
      "Berlin – spolehlivost předpovědi: rozptyl ansámblu a spolehlivost",
      "Berlin – надеждност на прогнозата: разсейване на ансамбъла и надеждност",
      "Berlin — вітроенергетика: вітер на висоті маточини та КВВП",
    ];
    for (const t of cases) {
      const out = clampTitle(t, TITLE_BODY_BUDGET, "Berlin");
      expect(out.trim(), `clamped to the bare place: "${t}"`).not.toBe("Berlin");
      expect(titleWidth(out), `over budget: "${out}"`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(out).toContain("Berlin");
    }
  });

  it("no language loses the place on the three worst-hit keys", () => {
    const LANGS = ("en de fr es it pt nl pl cs sk sl hr bg ro hu el tr ru uk sv da nb fi is et "
      + "lv lt ca ar fa ja ko zh vi").split(" ");
    const lost: string[] = [];
    for (const lang of LANGS) {
      const cases: [string, string][] = [
        [ps(lang as never, "summit.regionMetaTitle", { region: "Európa" }), "Európa"],
        [severeStr(lang, "metaTitle", { country: "Deutschland" }), "Deutschland"],
        [lrStr(lang, "metaTitle", { city: "Berlin", country: "Deutschland" }), "Berlin"],
      ];
      for (const [title, entity] of cases) {
        if (title && !title.includes(entity)) lost.push(`${lang}: "${title}" lost "${entity}"`);
      }
    }
    expect(lost.join("\n")).toBe("");
  });
});
