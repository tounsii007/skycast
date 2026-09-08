import { describe, it, expect } from "vitest";
import { PINNED_REGION_CODES, REGION_NAME_PINS, pinnedRegionName, pinnedEnglishRegionName } from "@/lib/region-names";
import { localizedCountry } from "@/lib/place-i18n";
import { countrySlugFromCode } from "@/lib/slug";
import { countryName } from "@/lib/seo/country";
import { countryName as countryNameFmt } from "@/lib/seo/place-format";
import { countryCcsFromSlug } from "@/lib/seo/country-slug";
import { countriesSsr } from "@/lib/seo/countries-hub";

// `Intl.DisplayNames(...).of(cc)` looks pure and is not: Node and the browser bundle different
// CLDR releases, so the same call answers differently depending on WHO runs it. Measured on
// 2026-08-23 (Node 25.9 / ICU 78.2 vs Chromium 148) across all 280 region codes × the 34 shipped
// languages, exactly four codes disagreed — in every language:
//
//   FK  Falkland Islands / Falkland Islands (Islas Malvinas)
//   HK  Hong Kong SAR China / Hong Kong
//   MO  Macao SAR China / Macao
//   PS  Palestinian Territories / Palestine
//
// Client components render these names inside a HYDRATED tree, so a disagreement is a defect:
// /vi/beach-weather threw React #418 AND served a different href than it hydrated to, and
// /fr/weather-countries reordered its entire grid because the browse list sorts by this string.
//
// These tests lock the contract: the pinned value wins over whatever ICU the runtime carries,
// every helper that feeds a URL or a hydrated label consults the pins, and the slugs the pins
// produce are byte-identical to the ones already in the sitemap.
const LANGS = "en de fr es it pt nl pl ru uk ro el cs sk hu sv da fi nb bg hr sl lt lv et ca is tr ar fa ja zh ko vi".split(" ");

describe("the region-name pins", () => {
  it("cover exactly the codes measured to diverge", () => {
    expect([...PINNED_REGION_CODES].sort()).toEqual(["FK", "HK", "MO", "PS"]);
    expect(Object.keys(REGION_NAME_PINS).sort()).toEqual([...PINNED_REGION_CODES].sort());
  });

  it("carry a name for every shipped language, in every pinned code", () => {
    for (const cc of PINNED_REGION_CODES) {
      const missing = LANGS.filter((l) => !REGION_NAME_PINS[cc][l]?.trim());
      expect(missing, `${cc} has no name for: ${missing.join(", ")}`).toEqual([]);
    }
  });

  // The URL layer is built on these exact strings — seo/resolve-city-server.ts special-cases
  // "Hong Kong SAR China" and "Macao SAR China" by name, and the sitemap already ships the
  // slugs below. Changing a pinned English name MOVES indexed URLs, so pin the slugs too.
  it("produce the country slugs the routes and the sitemap already use", () => {
    expect(countrySlugFromCode("FK")).toBe("falkland-islands");
    // HK wurde am 08.09.2026 bewusst verkuerzt: "Hong Kong SAR China" -> "Hong Kong". MO hat
    // dieselbe Form und wurde ABSICHTLICH nicht mitgezogen — indexierte URLs verschiebt man je
    // Land, nicht im Rutsch. Steht hier nebeneinander, damit der Unterschied sichtbar bleibt.
    expect(countrySlugFromCode("HK")).toBe("hong-kong");
    expect(countrySlugFromCode("MO")).toBe("macao-sar-china");
    expect(countrySlugFromCode("PS")).toBe("palestinian-territories");
  });

  it("keep the slug → code reverse map in step with the forward slug", () => {
    // db/seo + the city resolver recover the code from the slug the links carry. If the pins
    // moved the forward slug without the reverse map following, those routes would 404.
    expect(countryCcsFromSlug("hong-kong")).toContain("HK");
    // Und die abgeloeste Schreibweise ebenfalls. Faellt sie hier heraus, laeuft jede alte
    // indexierte URL, die den Umschluessel-Schritt umgeht, in ein 404 statt in die neue Seite.
    expect(countryCcsFromSlug("hong-kong-sar-china")).toContain("HK");
    expect(countryCcsFromSlug("macao-sar-china")).toContain("MO");
    expect(countryCcsFromSlug("falkland-islands")).toContain("FK");
    expect(countryCcsFromSlug("palestinian-territories")).toContain("PS");
  });

  it("resolve a locale the way the dictionary does: exact, then base subtag, then English", () => {
    expect(pinnedRegionName("HK", "de")).toBe("Sonderverwaltungsregion Hongkong");
    expect(pinnedRegionName("HK", "de-AT")).toBe("Sonderverwaltungsregion Hongkong");
    expect(pinnedRegionName("HK", "xx")).toBe("Hong Kong");
    expect(pinnedRegionName("hk", "de")).toBe("Sonderverwaltungsregion Hongkong");
  });

  it("stay out of the way of every other code", () => {
    for (const cc of ["DE", "FR", "US", "JP", "CD", "TR", "VA", "XK", "ZZ", "", "X", "123"]) {
      expect(pinnedRegionName(cc, "de"), `${cc} must not be pinned`).toBeUndefined();
    }
    // …and the unpinned path still works, so wiring the pins in did not break the common case.
    expect(localizedCountry("DE", "fr")).toBe("Allemagne");
    expect(countrySlugFromCode("DE")).toBe("germany");
  });
});

describe("every helper that renders or slugs a country consults the pins", () => {
  it("localizedCountry answers the pinned name in all 34 languages", () => {
    for (const cc of PINNED_REGION_CODES) {
      for (const lang of LANGS) {
        expect(localizedCountry(cc, lang), `${cc}/${lang}`).toBe(REGION_NAME_PINS[cc][lang]);
      }
    }
  });

  it("localizedCountry ignores the caller's fallback for a pinned code", () => {
    // The hubs pass the English seed as the fallback; a pinned code must not fall back to it.
    expect(localizedCountry("HK", "ja", "Hong Kong")).toBe("中華人民共和国香港特別行政区");
  });

  it("the English helpers agree with each other and with the pin", () => {
    for (const cc of PINNED_REGION_CODES) {
      const pin = pinnedEnglishRegionName(cc)!;
      expect(countryName(cc), `seo/country countryName(${cc})`).toBe(pin);
      expect(countryNameFmt(cc), `seo/place-format countryName(${cc})`).toBe(pin);
      expect(localizedCountry(cc, "en"), `localizedCountry(${cc}, en)`).toBe(pin);
    }
  });

  // The pins exist because a runtime's ICU is not authoritative. If THIS runtime ever answers
  // something else for a pinned code, that is information, not a failure of the pin — the pin
  // is doing its job. What must never happen is the reverse: a code we do NOT pin drifting.
  // This canary reports the drift the pins were built from, so the set can be re-measured.
  // HK ist die EINE Ausnahme: sein Pin ist bewusst NICHT der Wert dieser Laufzeit (08.09.2026,
  // "Hong Kong SAR China" -> "Hong Kong", siehe region-names.ts). Eine blosse Ausnahmeliste haette
  // den Kanarienvogel fuer HK abgeschaltet — dann waere eine ECHTE spaetere ICU-Verschiebung dort
  // unbemerkt geblieben. Deshalb steht hier BEIDES: der Wert, gegen den die Ausnahme gemessen
  // wurde, und unserer. Bewegt sich ICU spaeter auch bei HK, schlaegt die erste Zusicherung an.
  const INTENTIONAL_OVERRIDE: Record<string, { icu: string; ours: string }> = {
    HK: { icu: "Hong Kong SAR China", ours: "Hong Kong" },
  };

  it("still matches this runtime for at least the codes it was generated from", () => {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    for (const [cc, o] of Object.entries(INTENTIONAL_OVERRIDE)) {
      expect(
        dn.of(cc),
        `${cc}: diese Laufzeit sagt etwas anderes als der Wert, gegen den die Ausnahme gemessen ` +
          "wurde — die Ausnahme neu begruenden, nicht einfach nachziehen",
      ).toBe(o.icu);
      expect(REGION_NAME_PINS[cc].en, `${cc}: Pin und dokumentierte Ausnahme klaffen`).toBe(o.ours);
    }
    const drifted = PINNED_REGION_CODES.filter(
      (cc) => !INTENTIONAL_OVERRIDE[cc] && dn.of(cc) !== REGION_NAME_PINS[cc].en,
    );
    expect(
      drifted,
      `this runtime's ICU has moved for: ${drifted.join(", ")} — re-measure the divergent set ` +
        "before touching the pins, because changing them moves indexed URLs",
    ).toEqual([]);
  });
});

// The pins close the CLDR-version gap, which every browser has. They do NOT close the case of a
// browser that ships no data for the language at all: Electron 42 has neither region names nor
// COLLATION for Icelandic, so /is/weather-countries rendered Icelandic names in Icelandic order
// on the server and English names in English order in the browser — and a reorder makes the card
// at each index a different country, which suppressHydrationWarning cannot absorb. The countries
// grid therefore stops asking the client's ICU anything: the server sends both the labels and
// the order it used, and the client reuses them for the render that has to match.
describe("the countries grid ships its own labels and order instead of trusting the client's ICU", () => {
  const COUNTRIES = [
    { cc: "IS", name: "Iceland" }, { cc: "AX", name: "Åland Islands" },
    { cc: "AL", name: "Albania" }, { cc: "HK", name: "Hong Kong" }, { cc: "US", name: "United States" },
  ];

  it("labels every country in the requested language", () => {
    const { lang, labels } = countriesSsr(COUNTRIES, "is");
    expect(lang).toBe("is");
    expect(Object.keys(labels).sort()).toEqual(["AL", "AX", "HK", "IS", "US"]);
    expect(labels.US).toBe("Bandaríkin");
    // …and a pinned code keeps its pin even here, so the two mechanisms agree.
    expect(labels.HK).toBe(REGION_NAME_PINS.HK.is);
  });

  it("hands over a total order — a rank for every country, no gaps, no ties", () => {
    const { order } = countriesSsr(COUNTRIES, "is");
    const ranks = Object.values(order).sort((a, b) => a - b);
    expect(ranks).toEqual([0, 1, 2, 3, 4]);
    expect(Object.keys(order).sort()).toEqual(["AL", "AX", "HK", "IS", "US"]);
  });

  it("orders by the SERVER's collation, which is the whole point", () => {
    // Icelandic sorts Á after A, so Álandseyjar comes AFTER Albanía. A browser without
    // Icelandic collation puts it first, which is the reorder this replaces.
    const { order } = countriesSsr(COUNTRIES, "is");
    expect(order.AL).toBeLessThan(order.AX);
    // The same list in English collates the other way round, so the rank really is per-language.
    const en = countriesSsr(COUNTRIES, "en").order;
    expect(en.AX).toBeLessThan(en.AL);
  });

  it("is stable: the same input yields the same labels and ranks", () => {
    expect(countriesSsr(COUNTRIES, "de")).toEqual(countriesSsr(COUNTRIES, "de"));
  });
});
