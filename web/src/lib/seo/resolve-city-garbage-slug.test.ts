import { describe, it, expect, vi, beforeEach } from "vitest";

// SOFT-404: an INVENTED slug resolved to a real-but-wrong place and served HTTP 200.
// /outdoor-weather/germany/dieser-ort-existiert-nicht rendered "Outdoor Weather Score for
// Nichtern, Germany" (verified live, 18.08.2026) because the live-geocode fallback feeds
// sub-phrases of the slug to Open-Meteo, which matches names by PREFIX: the tail token "nicht"
// hit "Nichtern". Google could therefore mint unlimited indexable thin pages from junk URLs.
//
// The candidate chain must STAY (it is what keeps reverse-geocoded admin names, airport slugs and
// sub-dataset hamlets off 404), so the fix validates the ANSWER instead: the resolved place name
// has to be recognisable — as a WHOLE word, not a prefix — in the slug that was requested.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/db/seo", async (importOriginal) => {
  // storeCountrySlug is a pure lookup over the bundled country roster — keep the REAL one so these
  // tests exercise the actual Intl→store slug translation instead of a restatement of it. (Same
  // pattern as resolve-city-pool.test.ts; resolveViaCountrySlug calls it before anything else, so
  // a mock that omits it makes every case in this file throw before it reaches the guard.)
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityAny, geocodeHitMatchesSlug } from "./resolve-city-server";

type Geo = { name: string; countryCode: string; latitude: number; longitude: number; population?: number };
const geo = (name: string, cc: string): Geo => ({ name, countryCode: cc, latitude: 1, longitude: 2, population: 500 });

/** Answer only the listed queries, like the real geocoder does — everything else is a miss. */
function geocoder(table: Array<[test: (q: string, lang: string) => boolean, results: Geo[]]>) {
  return async (q: string, lang: string) => table.find(([t]) => t(q, lang))?.[1] ?? [];
}

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(null); // not in the place store
  topCitiesOf.mockReset().mockResolvedValue([]); // and not among a country's top places
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("resolveCityServer — invented slugs must 404, not soft-404", () => {
  it("rejects the reported URL: no page for /germany/dieser-ort-existiert-nicht", async () => {
    // Whatever fragment is tried, Open-Meteo offers the same prefix match.
    geocodeDirect.mockResolvedValue([geo("Nichtern", "DE")]);
    expect(await resolveCityAny(["germany", "dieser-ort-existiert-nicht"])).toBeNull();
  });

  it("rejects a hit in the RIGHT country whose name is simply not the requested one", async () => {
    geocodeDirect.mockResolvedValue([geo("Hamburg", "DE")]);
    expect(await resolveCityAny(["germany", "voellig-frei-erfunden"])).toBeNull();
  });

  it("rejects a prefix match on the leading token too (head candidates are guarded as well)", async () => {
    geocodeDirect.mockImplementation(geocoder([[(q) => q.startsWith("erfund"), [geo("Erfundenstadt", "DE")]]]));
    expect(await resolveCityAny(["germany", "erfund-quatsch-unsinn"])).toBeNull();
  });

  it("does not let a fragment match at results[0] hide a genuine match further down", async () => {
    geocodeDirect.mockResolvedValue([geo("Hersfelden", "DE"), geo("Bad Hersfeld", "DE")]);
    const c = await resolveCityAny(["germany", "hersfeld"]);
    expect(c?.name).toBe("Bad Hersfeld");
  });
});

describe("resolveCityServer — the shapes the geocode fallback exists for still resolve", () => {
  it("reverse-geocoded admin name, tail-distinctive (delegation-de-djerba-midoun)", async () => {
    geocodeDirect.mockImplementation(geocoder([[(q) => q.includes("midoun"), [geo("Midoun", "TN")]]]));
    const c = await resolveCityAny(["tunisia", "delegation-de-djerba-midoun"]);
    expect(c?.name).toBe("Midoun");
    expect(c?.countryCode).toBe("TN");
  });

  it("airport slug, head-distinctive (djerba-zarzis-international-airport)", async () => {
    geocodeDirect.mockImplementation(geocoder([[(q) => q === "djerba", [geo("Djerba", "TN")]]]));
    const c = await resolveCityAny(["tunisia", "djerba-zarzis-international-airport"]);
    expect(c?.name).toBe("Djerba");
  });

  it("localized facility slug resolved in German (flughafen-singapur)", async () => {
    geocodeDirect.mockImplementation(
      geocoder([
        [(q, lang) => q === "singapur" && lang === "en", [geo("Singapur", "IN")]], // wrong country, filtered
        [(q, lang) => q === "singapur" && lang === "de", [geo("Singapur", "SG")]],
      ]),
    );
    const c = await resolveCityAny(["singapore", "flughafen-singapur"]);
    expect(c?.countryCode).toBe("SG");
  });

  it("official name LONGER than the slug (Bad Hersfeld for /germany/hersfeld)", async () => {
    // One shared word is enough on purpose: the geocoder answers with the OFFICIAL name, which
    // routinely carries an affix the slug never had ("Bad …", "… am Main", "… an der Lahn").
    geocodeDirect.mockResolvedValue([geo("Bad Hersfeld", "DE")]);
    const c = await resolveCityAny(["germany", "hersfeld"]);
    expect(c?.name).toBe("Bad Hersfeld");
  });

  it("one-character transliteration drift (muenchen ↔ München)", async () => {
    geocodeDirect.mockResolvedValue([geo("München", "DE")]);
    const c = await resolveCityAny(["germany", "muenchen"]);
    expect(c?.name).toBe("München");
  });
});

describe("geocodeHitMatchesSlug", () => {
  const yes: Array<[string[], string]> = [
    [["marburg"], "Marburg"],
    [["marburg"], "Marburg an der Lahn"],
    [["frankfurt"], "Frankfurt am Main"],
    [["delegation", "de", "djerba", "midoun"], "Midoun"],
    [["delegation", "de", "djerba", "midoun"], "Djerba - Midoun"],
    [["djerba", "zarzis", "international", "airport"], "Djerba"],
    [["flughafen", "singapur"], "Singapur"],
    [["muenchen"], "München"],
    [["sant-antoni-de-portmany"], "Sant Antoni de Portmany"],
  ];
  it.each(yes)("accepts %j ← %s", (words, name) => {
    expect(geocodeHitMatchesSlug(words, name)).toBe(true);
  });

  const no: Array<[string[], string]> = [
    [["dieser", "ort", "existiert", "nicht"], "Nichtern"], // the reported soft-404
    [["nicht"], "Nichtern"],
    [["erfund", "quatsch"], "Erfundenstadt"],
    [["voellig", "frei", "erfunden"], "Hamburg"],
    [["san", "irgendwas"], "San Nicolás"], // only a GENERIC word in common
    [["marburg"], ""],
    [[], "Marburg"],
  ];
  it.each(no)("rejects %j ← %s", (words, name) => {
    expect(geocodeHitMatchesSlug(words, name)).toBe(false);
  });
});
