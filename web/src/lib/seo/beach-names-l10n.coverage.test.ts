import { describe, it, expect } from "vitest";
import { BEACH_NAMES, localizedBeachName } from "./beach-names-l10n";
import { curatedSlug } from "./curated";
import { BEACHES } from "@/lib/travel-data";
import { localizedCity } from "@/lib/place-i18n";

const NON_LATIN = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"] as const;
const SLUGS = new Set(BEACHES.map((b) => curatedSlug(b.name)));

// 2,291 of the 2,405 curated beaches had no rendering in ANY non-Latin script. That was too large
// to land in one change, so the table filled region by region behind a ratchet. All 2,405 now have
// a row, so the ratchet is gone and this is the same completeness gate the surf and ski tables use:
// a new beach without a row fails here rather than silently rendering its English name.
describe("beach-names-l10n coverage", () => {
  it("covers every curated beach", () => {
    const missing = [...SLUGS].filter((s) => !BEACH_NAMES[s]);
    expect(missing, `no row for: ${missing.slice(0, 5)}`).toEqual([]);
  });

  it("has no orphaned row — every key is a real beach slug", () => {
    const orphans = Object.keys(BEACH_NAMES).filter((s) => !SLUGS.has(s));
    expect(orphans, `row for a beach that does not exist: ${orphans.slice(0, 5)}`).toEqual([]);
  });

  it("every row that exists is complete in all nine non-Latin scripts", () => {
    for (const [slug, row] of Object.entries(BEACH_NAMES)) {
      const missing = NON_LATIN.filter((l) => !row[l]);
      expect(missing, `${slug} missing ${missing.join(",")}`).toEqual([]);
    }
  });

  it("no value contains a Latin letter — catches partial contamination, not just untranslated rows", () => {
    // An all-ASCII check only finds a row nobody translated. The real defects were subtler and all
    // three were invisible in a diff: a Chinese Reynisfjara that kept the English word "black"
    // inside the hanzi, and Cyrillic values with a Latin homoglyph spliced in (Виламoура with a
    // Latin o, Хусавік (Фареři)). Those break search and screen readers while looking fine,
    // so the gate is ANY Latin letter, not just an all-ASCII value.
    for (const [slug, row] of Object.entries(BEACH_NAMES)) {
      for (const lang of NON_LATIN) {
        const v = row[lang]!;
        expect(/^[\x20-\x7E]+$/.test(v), `${slug} [${lang}] is still Latin: ${v}`).toBe(false);
      }
    }
  });

  // Each column may only use its OWN script, plus digits, spaces and shared punctuation. The
  // Latin-letter gate above is the special case people hit most, but it cannot see a value
  // contaminated with a THIRD script — the Arabic Piriápolis was written with a katakana
  // ポ sitting where a ب belonged. Only a per-language range check finds that.
  //
  // Expressed as code-point ranges rather than a built-up character class: a regex assembled from
  // string fragments needs several levels of escaping to survive being written to a file, and goes
  // silently wrong when one level is lost — a dropped backslash turns an escaped hyphen into a
  // stray range and the class stops matching what it claims to.
  type Range = readonly [number, number];
  const SHARED: readonly Range[] = [
    [0x20, 0x20], [0x30, 0x39],
    [0x28, 0x29], [0xff08, 0xff09],
    [0x2d, 0x2d], [0x2010, 0x2015],
    [0x2019, 0x2019], [0x27, 0x27], [0x2e, 0x2e], [0x2c, 0x2c], [0x26, 0x26], [0x2f, 0x2f], [0xb7, 0xb7],
    [0x200c, 0x200c], // ZWNJ — required inside Persian compounds
    [0x64b, 0x652], [0x640, 0x640], // Arabic diacritics and tatweel
  ];
  const SCRIPT: Record<(typeof NON_LATIN)[number], readonly Range[]> = {
    zh: [[0x4e00, 0x9fff], [0x3000, 0x303f], [0xff01, 0xff5e]],
    ja: [[0x3040, 0x30ff], [0x4e00, 0x9fff], [0x3000, 0x303f], [0xff01, 0xff5e]],
    ko: [[0xac00, 0xd7af], [0x1100, 0x11ff], [0x4e00, 0x9fff], [0x3000, 0x303f]],
    ar: [[0x600, 0x6ff], [0x750, 0x77f], [0xfb50, 0xfdff], [0xfe70, 0xfeff]],
    fa: [[0x600, 0x6ff], [0x750, 0x77f], [0xfb50, 0xfdff], [0xfe70, 0xfeff]],
    el: [[0x370, 0x3ff], [0x1f00, 0x1fff]],
    ru: [[0x400, 0x4ff]],
    uk: [[0x400, 0x4ff]],
    bg: [[0x400, 0x4ff]],
  };
  const inRanges = (cp: number, ranges: readonly Range[]) => ranges.some(([lo, hi]) => cp >= lo && cp <= hi);

  it("every value stays inside its own script", () => {
    for (const [slug, row] of Object.entries(BEACH_NAMES)) {
      for (const lang of NON_LATIN) {
        const v = row[lang]!;
        const stray = [...v].filter((ch) => {
          const cp = ch.codePointAt(0)!;
          return !inRanges(cp, SCRIPT[lang]) && !inRanges(cp, SHARED);
        });
        expect(stray, `${slug} [${lang}] = ${v} has ${stray.join("")} from another script`).toEqual([]);
      }
    }
  });

  it("never contradicts a curated city exonym for the same place", () => {
    // This table sits ABOVE localizedCity() in the fallback chain, so a divergent value would make
    // one place read two different ways depending on which view rendered it.
    //
    // EXCEPT when localizedCity's answer still contains Latin letters. That is not a curated
    // spelling, it is the base-strip composing one: "Tripoli (Libya)" finds "Tripoli", translates
    // it, and re-appends the English qualifier verbatim — 的黎波里 (Libya), صور (Sour), عدن (Gold
    // Mohur). Overriding those half-localized strings is the entire point of keying this table by
    // the FULL name, so they must not count as something to agree with.
    const isCurated = (v: string) => !/[A-Za-z]/.test(v);
    // And except where the two are not the same place at all. The city table is NAME-keyed, so
    // it collapses same-name places onto the more prominent one; where the beach is the other
    // one, agreeing with it would be the bug rather than the fix. Each entry names the beach's
    // coordinates, because that is the only thing that settles it.
    const DIFFERENT_PLACE = new Set([
      "samara", // Sámara, Costa Rica (9.88, -85.53) — the city table's Samara is the Russian one
      // Okinawa (26.2124, 127.6809, "Ryukyu reefs") is the ISLAND, not the city 沖縄市. The
      // coordinate sits 0.3 km from Naha and 18.4 km from 沖縄市's centre, and the beach table
      // reads 沖縄 / 冲绳 / Окинава accordingly. The city table's answer became 沖縄市 on
      // 07.10.2026: the city shares its name with the prefecture WITHOUT being its capital (that
      // is 那覇市), so the prefecture bracket is suppressed and the bare 沖縄 would promise a whole
      // prefecture — see place-ja-city-names.test.ts. Agreeing with it here would put a city's
      // name on an island's beach.
      "okinawa",
      // Shimoda (34.67, 138.945, "Izu-peninsula white sand") is 下田市 in 静岡県. The city table's
      // answer is a different 下田, 583 km away: the place store holds FIFTEEN records under this
      // name, and the largest is the one in 高知県 (32.946 / 132.986, 32'694) — bigger than the
      // Izu town (21'402) — so the name-keyed table resolves to it, and since that 下田 merged
      // into 四万十市 in 2005 its display carries the carrier bracket 下田（四万十市）.
      //
      // Worth knowing beyond this gate: that also means 下田市 静岡県 has no city weather page of
      // its own. `shimoda` is the only slug in the Japanese sitemap that starts with it, and it
      // serves the Kōchi record. Same pattern as 府中町 広島県.
      "shimoda",
    ]);
    for (const b of BEACHES) {
      const slug = curatedSlug(b.name);
      if (DIFFERENT_PLACE.has(slug)) continue;
      for (const lang of NON_LATIN) {
        const city = localizedCity(b.name, lang);
        const mine = BEACH_NAMES[slug]?.[lang];
        if (city !== b.name && mine && isCurated(city)) expect(mine, `${slug} [${lang}]`).toBe(city);
      }
    }
  });

  it("no value carries a raw ASCII double-quote (breaks the JSON-LD it feeds)", () => {
    for (const row of Object.values(BEACH_NAMES)) {
      for (const v of Object.values(row)) expect(v.includes('"')).toBe(false);
    }
  });

  it("resolves the beach name, and falls back to what the caller resolved", () => {
    expect(localizedBeachName("amalfi", "Amalfi", "zh")).toBe("阿马尔菲");
    expect(localizedBeachName("cannes", "Cannes", "ru")).toBe("Канны");
    // Greek beaches carry the NATIVE Greek spelling, not a transliteration of the English.
    expect(localizedBeachName("zakynthos", "Zakynthos", "el")).toBe("Ζάκυνθος");
    expect(localizedBeachName("navagio-beach", "Navagio Beach", "el")).toBe("Ναυάγιο");
    // A beach not yet covered by a region block falls through to the caller's value.
    expect(localizedBeachName("no-such-beach", "Fallback", "ru")).toBe("Fallback");
  });

  it("leaves Latin-script languages on the caller's value (no row consulted)", () => {
    expect(localizedBeachName("amalfi", "Amalfi", "de")).toBe("Amalfi");
    expect(localizedBeachName("cannes", "Cannes", "en")).toBe("Cannes");
  });
});
