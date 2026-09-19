import { describe, it, expect } from "vitest";
import RAW from "@/lib/airports.json";
import { NEARBY_POOL } from "@/lib/nearby-pool";
import {
  cityAirports,
  airportByIata,
  allAirports,
  runwayClass,
  SIZE_CLASS_MIN_RUNWAY_M,
  CITY_AIRPORT_RADIUS_KM,
  CITY_AIRPORT_LIMIT,
  CITY_AIRPORT_LIMIT_METRO,
  CITY_AIRPORT_METRO_RADIUS_KM,
  METRO_MIN_POP,
  cityAirportLimit,
} from "./airports";
import { airportRunways } from "./airport-runways";
import { seoDict, SEO_LANGS, type PageLang } from "./i18n-seo";
import { AIRPORT_EN } from "./airport-locales";
import { AIRPORT_LOCALES } from "./airport-locales-data";

// The city page linked NO airport. Measured on /de/weather/germany/frankfurt-am-main,
// /de/weather/germany/munich and /de/weather/united-kingdom/london: zero links into
// /airport-weather/*, while every airport page had linked its nearest city since it shipped.
// These tests hold the three things that make the return edge worth having — the size data it
// ranks on, the ranking itself, and the heading it borrows — because each can rot on its own.

const raw = RAW as Record<string, { c: string; n: string; la: number; lo: number; k?: string; s?: number }>;

const M_PER_FT = 0.3048;
function longestRunwayM(iata: string): number | null {
  const d = airportRunways(iata);
  if (!d?.rwy?.length) return null;
  let ft = 0;
  for (const r of d.rwy) if (Number.isFinite(r.lenFt) && (r.lenFt as number) > ft) ft = r.lenFt as number;
  return ft > 0 ? Math.round(ft * M_PER_FT) : null;
}

// A city's coordinates, so the ranking assertions read as places and not as decimals.
const AT = {
  frankfurt: [50.11, 8.68],
  munich: [48.14, 11.58],
  london: [51.51, -0.13],
  paris: [48.85, 2.35],
  newYork: [40.71, -74.01],
  losAngeles: [34.05, -118.24],
  reading: [51.46, -0.97],
  chicago: [41.85, -87.65],
  heilbronn: [49.14, 9.22],
  berlin: [52.52, 13.4],
  norilsk: [69.35, 88.2],
  midPacific: [0, -160],
} as const satisfies Record<string, readonly [number, number]>;
const codes = (p: readonly [number, number], limit?: number) =>
  cityAirports(p[0], p[1], limit === undefined ? undefined : { limit }).map((x) => x.airport.iata);
/** What the ranking actually orders on: a curated hub counts as the top class. */
const rank = (a: { iata: string; sizeClass?: number }) =>
  HUBS_FOR_TEST.has(a.iata.toLowerCase()) ? 3 : a.sizeClass ?? 0;
const HUBS_FOR_TEST = new Set([
  "fra", "lhr", "cdg", "ams", "mad", "bcn", "muc", "ist", "dxb", "doh",
  "jfk", "lax", "ord", "atl", "sfo", "mia", "hnd", "nrt", "pek", "pvg",
  "sin", "hkg", "icn", "bkk", "syd", "gru", "jnb", "yyz", "mex", "tun",
]);

describe("airport size class — committed data that nothing recomputes is data that drifts", () => {
  it("re-derives every `s` field from airport-runways.json", () => {
    const wrong: string[] = [];
    for (const iata of Object.keys(raw)) {
      const expected = runwayClass(longestRunwayM(iata));
      const actual = raw[iata].s ?? 0;
      if (actual !== expected) wrong.push(`${iata}: ${actual} ≠ ${expected}`);
    }
    expect(wrong.slice(0, 20).join(" · ")).toBe("");
  });

  it("never stores a 0 — absent IS the zero class, and storing both would be two spellings of one state", () => {
    for (const [iata, a] of Object.entries(raw)) expect(a.s, iata).not.toBe(0);
  });

  it("classifies on the LONGEST runway, at the documented thresholds", () => {
    expect(runwayClass(SIZE_CLASS_MIN_RUNWAY_M[3])).toBe(3);
    expect(runwayClass(SIZE_CLASS_MIN_RUNWAY_M[3] - 1)).toBe(2);
    expect(runwayClass(SIZE_CLASS_MIN_RUNWAY_M[2] - 1)).toBe(1);
    expect(runwayClass(SIZE_CLASS_MIN_RUNWAY_M[1] - 1)).toBe(0);
    expect(runwayClass(null)).toBe(0);
    // The separation this whole field exists for: the big field vs the strip 15 km closer.
    expect(airportByIata("muc")?.sizeClass).toBe(3);
    expect(airportByIata("zcr")?.sizeClass).toBeUndefined(); // Dachau-Gröbenried, a gliding field
  });
});

describe("cityAirports — the list a visitor gets on their own city page", () => {
  it("leads with the airport the city actually flies from, not the nearest strip", () => {
    // Every one of these led with something else when the list was sorted by distance alone:
    // Munich with a gliding field, London with City, LA with Hawthorne, Reading with Blackbushe.
    expect(codes(AT.munich)[0]).toBe("MUC");
    expect(codes(AT.london)).toEqual(["LHR", "LGW", "STN"]);
    expect(codes(AT.losAngeles)[0]).toBe("LAX");
    expect(codes(AT.reading)[0]).toBe("LHR");
    expect(codes(AT.frankfurt)[0]).toBe("FRA");
  });

  it("finds a hub the runway table has no record of", () => {
    // O'Hare is absent from airport-runways.json, so it derives to class 0 and Chicago's page
    // listed Gary/Indiana and Lewis University without it. Reading HUBS as "at least class 3"
    // is what puts the world's busiest airport back on the page of the city it serves.
    expect(airportByIata("ord")?.sizeClass).toBeUndefined();
    expect(codes(AT.chicago)[0]).toBe("ORD");
  });

  it("does not drag a distant hub over the city's own airport", () => {
    // Heilbronn flies from Stuttgart, 50 km away — not from Frankfurt, 111 km away. An earlier
    // ranking that used HUBS as a tie-break INSIDE a size class got this backwards.
    const hn = codes(AT.heilbronn);
    expect(hn[0]).toBe("STR");
    expect(hn.indexOf("STR")).toBeLessThan(hn.indexOf("FRA") === -1 ? 99 : hn.indexOf("FRA"));
  });

  it("still lists the iconic airport of a multi-airport capital, even when a nearer one leads", () => {
    // Orly is 9 km closer to the Paris coordinate than CDG and Newark 7 km closer than JFK, so
    // distance leads inside class 3. Both are real airports of their city; what matters is that
    // the famous one is on the page, not that it is first.
    expect(codes(AT.paris, 6)).toContain("CDG");
    expect(codes(AT.newYork, 6)).toContain("JFK");
  });

  it("reaches Frankfurt-Hahn — the airport the 120 km radius was chosen for", () => {
    // It is 103 km from Frankfurt and still calls itself Frankfurt. At 60 km it is invisible.
    expect(codes(AT.frankfurt)).toContain("HHN");
    expect(cityAirports(AT.frankfurt[0], AT.frankfurt[1], { radiusKm: 60 }).map((x) => x.airport.iata)).not.toContain("HHN");
  });

  it("renders nothing rather than reaching for a far-away airport", () => {
    expect(cityAirports(AT.midPacific[0], AT.midPacific[1])).toEqual([]);
    // Norilsk has exactly one and gets exactly one — the cap is a cap, not a quota.
    expect(codes(AT.norilsk)).toEqual(["NSK"]);
  });

  it("never offers a field you cannot book a flight from", () => {
    // Distance alone led 1,175 cities with an air base, a heliport or a seaplane base — Paris
    // with a heliport 6 km out, New York with the two Manhattan skyports.
    const seen = new Set<string>();
    for (let i = 0; i < NEARBY_POOL.length; i += 40) {
      const c = NEARBY_POOL[i];
      for (const { airport } of cityAirports(c.lat, c.lon)) seen.add(airport.kind ?? "civil");
    }
    expect([...seen].sort()).toEqual(["civil", "mixed"]);
  });

  it("stays inside the radius, the cap and the stated order", () => {
    for (let i = 0; i < NEARBY_POOL.length; i += 40) {
      const c = NEARBY_POOL[i];
      const list = cityAirports(c.lat, c.lon);
      const where = `${c.name} (${c.countryCode})`;
      expect(list.length, where).toBeLessThanOrEqual(CITY_AIRPORT_LIMIT);
      for (const { distanceKm } of list) {
        expect(distanceKm, where).toBeLessThanOrEqual(CITY_AIRPORT_RADIUS_KM);
        expect(distanceKm, where).toBeGreaterThanOrEqual(0);
      }
      // Rank never RISES down the list: that is the whole ranking, in one line.
      for (let k = 1; k < list.length; k++) {
        expect(rank(list[k].airport), where).toBeLessThanOrEqual(rank(list[k - 1].airport));
      }
      // No airport twice — the chips carry no other key.
      expect(new Set(list.map((x) => x.airport.iata)).size, where).toBe(list.length);
    }
  });

  it("is deterministic — ISR re-renders the same page, so it must sort the same way twice", () => {
    for (const p of Object.values(AT)) {
      expect(cityAirports(p[0], p[1])).toEqual(cityAirports(p[0], p[1]));
    }
  });

  it("adds no query and no fetch: it is synchronous", () => {
    expect(cityAirports(AT.london[0], AT.london[1])).not.toBeInstanceOf(Promise);
  });

  it("lets a metropolis show the airports it actually has", () => {
    // Cutting London at three said London has three. It flies from four.
    const three = codes(AT.london, CITY_AIRPORT_LIMIT);
    const six = codes(AT.london, CITY_AIRPORT_LIMIT_METRO);
    expect(three).toEqual(["LHR", "LGW", "STN"]);
    expect(six.slice(0, 3)).toEqual(three);
    expect(six).toContain("LTN");
    expect(six.length).toBeGreaterThan(three.length);
  });

  it("does not let the extra slots reach into the next city's airport", () => {
    // At the full 120 km the extras handed Paris Rouen and Milan Genoa. The first three may
    // still reach that far — Frankfurt-Hahn is 103 km out and IS Frankfurt's second airport.
    for (const p of [AT.paris, AT.losAngeles, AT.london, AT.chicago]) {
      const list = cityAirports(p[0], p[1], { limit: CITY_AIRPORT_LIMIT_METRO });
      for (const x of list.slice(CITY_AIRPORT_LIMIT)) {
        expect(x.distanceKm).toBeLessThanOrEqual(CITY_AIRPORT_METRO_RADIUS_KM);
      }
    }
    expect(codes(AT.paris, CITY_AIRPORT_LIMIT_METRO)).not.toContain("URO"); // Rouen
    expect(codes(AT.frankfurt, CITY_AIRPORT_LIMIT)).toContain("HHN"); // 103 km, still kept
  });

  it("spends the extra slots only on fields whose size is known", () => {
    // Berlin really does have one airport now. Without this guard the extra slots padded its row
    // out with Strausberg and Schönhagen — a gliding club and an airfield, neither in the runway
    // table at all. The first three may still be class-less; past that, never.
    for (const p of [AT.berlin, AT.london, AT.chicago, AT.frankfurt, AT.munich]) {
      const list = cityAirports(p[0], p[1], { limit: CITY_AIRPORT_LIMIT_METRO });
      for (const x of list.slice(CITY_AIRPORT_LIMIT)) expect(x.airport.sizeClass).toBeDefined();
    }
    expect(codes(AT.berlin, CITY_AIRPORT_LIMIT_METRO).length).toBeLessThanOrEqual(CITY_AIRPORT_LIMIT + 1);
  });

  it("hands a metropolis the bigger cap and everyone else three", () => {
    expect(cityAirportLimit(METRO_MIN_POP)).toBe(CITY_AIRPORT_LIMIT_METRO);
    expect(cityAirportLimit(METRO_MIN_POP - 1)).toBe(CITY_AIRPORT_LIMIT);
    expect(cityAirportLimit(undefined)).toBe(CITY_AIRPORT_LIMIT);
    expect(cityAirportLimit(NaN)).toBe(CITY_AIRPORT_LIMIT);
    // The gate is population, and 2.9 % of the worldwide pool clears it — a metropolis rule,
    // not a "most cities get six" rule.
    const metro = NEARBY_POOL.filter((c) => c.pop >= METRO_MIN_POP).length;
    expect(metro / NEARBY_POOL.length).toBeLessThan(0.05);
  });

  it("honours an explicit radius and limit", () => {
    expect(cityAirports(AT.london[0], AT.london[1], { limit: 1 })).toHaveLength(1);
    const tight = cityAirports(AT.london[0], AT.london[1], { radiusKm: 25 });
    for (const { distanceKm } of tight) expect(distanceKm).toBeLessThanOrEqual(25);
  });

  it("measures great-circle km, not degrees", () => {
    // LHR sits 23 km from the London coordinate; a degree-based bug reads ~0.4.
    const lhr = cityAirports(AT.london[0], AT.london[1]).find((x) => x.airport.iata === "LHR")!;
    expect(lhr.distanceKm).toBeGreaterThan(15);
    expect(lhr.distanceKm).toBeLessThan(35);
  });
});

describe("the heading is BORROWED, not re-translated", () => {
  // The airport page has said "Flughäfen in der Nähe" in 33 languages since the airport
  // campaign. Copying those values into seoDict cost no translation work and buys one risk:
  // the two copies drifting. This is the ratchet against that.
  it("says exactly what the airport page's own nearby list says, in every language", () => {
    expect(seoDict("en").nearbyAirports).toBe(AIRPORT_EN.nearbyAirports);
    for (const lang of SEO_LANGS) {
      const twin = AIRPORT_LOCALES[lang as PageLang]?.nearbyAirports;
      expect(twin, `${lang} has no airport-side value`).toBeTruthy();
      expect(seoDict(lang as PageLang).nearbyAirports, lang).toBe(twin);
    }
  });

  it("is a heading, not a template — no placeholder can leak onto the city page", () => {
    for (const lang of ["en", ...SEO_LANGS] as PageLang[]) {
      const s = seoDict(lang).nearbyAirports;
      expect(s.trim(), lang).toBe(s);
      expect(s, lang).not.toMatch(/[{}]/);
    }
  });
});

describe("reach — what the edge is actually worth", () => {
  it("gives the airport family thousands of inbound links it did not have", () => {
    // Jede zwoelfte Stadt des weltweiten Bestands ab 30k Einwohnern — 1.614 Staedte gegen
    // ~5.000 Flughaefen.
    //
    // Vorher lief die Schleife ueber jede VIERTE Stadt: 4,3 s in einer Datei, die unter Last
    // ohnehin an die Zeitgrenze stiess. Teurer war sie, schaerfer nicht — sie erreichte 3.052
    // Flughaefen gegen eine Schwelle von 3.000, also 1,7 % Luft. Eine Zusicherung, die bei der
    // naechsten Datenpflege ohne Fehler rot wird, prueft nichts, sie kostet nur.
    //
    // Gemessen am 19.09.2026: Quote 0,978, erreicht 1.883. Die Schwellen liegen mit ~3 % und
    // ~10 % Abstand darunter. (Die aeltere Randnotiz „der volle Durchlauf erreicht 4.532"
    // stand hier ungeprueft und ist entfernt — gemessen ist, was hier steht.)
    const STRIDE = 12;
    const reached = new Set<string>();
    let withBlock = 0;
    for (let i = 0; i < NEARBY_POOL.length; i += STRIDE) {
      const c = NEARBY_POOL[i];
      const list = cityAirports(c.lat, c.lon, { limit: cityAirportLimit(c.pop) });
      if (list.length) withBlock++;
      for (const { airport } of list) reached.add(airport.iata);
    }
    const sampled = Math.ceil(NEARBY_POOL.length / STRIDE);
    expect(sampled, "die Stichprobe ist zu klein, um etwas zu belegen").toBeGreaterThan(1000);
    expect(withBlock / sampled).toBeGreaterThan(0.95);
    expect(reached.size).toBeGreaterThan(1700);
  });

  it("never links a closed field — the promise airport-kinds.test.ts already makes", () => {
    const closed = allAirports().filter((a) => a.kind === "closed");
    expect(closed.length).toBeGreaterThan(50);
    const c = closed[0];
    expect(cityAirports(c.lat, c.lon).map((x) => x.airport.iata)).not.toContain(c.iata);
  });
});
