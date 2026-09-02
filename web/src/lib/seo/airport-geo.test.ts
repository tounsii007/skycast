import { describe, it, expect } from "vitest";
import RAW from "@/lib/airports.json";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";

// A wrong name is ugly. A wrong COORDINATE is wrong weather: the page fetches the forecast for
// the point it believes in, and nothing on it looks broken. 232 airports sat more than 5 km from
// where they actually are — Kayenta, Arizona was on the coast of Maine, Zhukovsky was in South
// Tyrol instead of outside Moscow, and one row had been vandalised into "Vandalism" sitting on
// Null Island at (0.02, -0.038). Our values were visibly rounded ("-17, 128") where the aviation
// source had full precision, so the direction of the fix was never in doubt.
//
// These guards are deliberately LOOSE. A tight rule fires on the first honest Arctic outpost —
// Eureka and Resolute Bay really are 2,500 km from the nearest Canadian city in our dataset — and
// a guard that cries wolf gets deleted, which protects nothing. Loose bounds still catch the
// failures that actually happened: 10,420 km and 7,840 km.

const raw = RAW as Record<string, { c: string; n: string; la: number; lo: number; k?: string; o?: string }>;

function km(a1: number, o1: number, a2: number, o2: number): number {
  let dlo = Math.abs(o1 - o2);
  if (dlo > 180) dlo = 360 - dlo; // the short way round, not across the whole globe
  const dla = (a1 - a2) * 111.0;
  const dlon = dlo * 111.0 * Math.cos(((a1 + a2) / 2) * (Math.PI / 180));
  return Math.hypot(dla, dlon);
}

const citiesByCountry = new Map<string, [number, number][]>();
for (const c of OUTLOOK_CITIES) {
  const list = citiesByCountry.get(c.countryCode);
  if (list) list.push([c.lat, c.lon]);
  else citiesByCountry.set(c.countryCode, [[c.lat, c.lon]]);
}

describe("airport coordinates", () => {
  it("puts every airport somewhere near the country it claims", () => {
    // 4,000 km, not 1,500. The far tail is honest: Easter Island is 3,548 km from mainland Chile
    // and RAF Akrotiri is 3,169 km from any British city, both correctly coded. Anything beyond
    // 4,000 km is not a remote outpost, it is the wrong country — Sehulea, Papua New Guinea was
    // filed under the Seychelles, 10,420 km away, with a perfectly correct coordinate. That is
    // why comparing coordinates against the aviation source never found it: only the country was
    // wrong, so the distance was zero.
    const bad: string[] = [];
    for (const [iata, a] of Object.entries(raw)) {
      const cities = citiesByCountry.get(a.c);
      if (!cities || cities.length < 5) continue; // no usable reference for micro-states
      let best = Infinity;
      for (const [la, lo] of cities) best = Math.min(best, km(a.la, a.lo, la, lo));
      if (best > 4000) bad.push(`${iata} [${a.c}] ${a.n}: ${Math.round(best)} km from the nearest ${a.c} city`);
    }
    expect(bad.join("\n")).toBe("");
  });

  it("keeps no airport on Null Island", () => {
    // (0, 0) is in the Gulf of Guinea, 574 km from the nearest real airfield. A row that lands
    // there is not a remote airstrip, it is a coordinate that was lost — the classic signature of
    // a corrupted or defaulted record, and how the "Vandalism" row gave itself away.
    const bad = Object.entries(raw)
      .filter(([, a]) => km(a.la, a.lo, 0, 0) < 200)
      .map(([iata, a]) => `${iata} ${a.n} (${a.la}, ${a.lo})`);
    expect(bad.join("\n")).toBe("");
  });

  it("has a plausible coordinate in every row", () => {
    const bad = Object.entries(raw)
      .filter(([, a]) =>
        !Number.isFinite(a.la) || !Number.isFinite(a.lo) ||
        Math.abs(a.la) > 90 || Math.abs(a.lo) > 180)
      .map(([iata, a]) => `${iata} ${a.n} (${a.la}, ${a.lo})`);
    expect(bad.join("\n")).toBe("");
  });
});

describe("airport names", () => {
  it("writes a name the way its own official name spells it", () => {
    // 31 rows carried a TRANSLITERATION rather than a name: "Bakkafjoerdur" for Bakkafjörður,
    // "Marianske Lazne" for Mariánské Lázně, one letter replaced by two. Nothing looks broken, so
    // no proofread finds it — it only shows up against the row's own official name.
    //
    // The comparison folds ö→o AND oe→o, so it fires on both the transliteration and a plain
    // stripped accent, and only when the official name is the one carrying the marks.
    const fold = (s: string) =>
      s
        .replace(/\b(?:International|Airport|Airfield|Aerodrome|Air\s+Base|Airbase|Air\s+Field|Airstrip|Heliport|Seaplane\s+Base|Air\s+Station|Regional|Municipal|County)\b/gi, " ")
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u").replace(/ss/g, "s")
        .replace(/[ðđ]/g, "d").replace(/þ/g, "th").replace(/[øœ]/g, "o").replace(/ł/g, "l").replace(/æ/g, "a")
        .replace(/[^a-z0-9]+/g, "");
    const marked = (s: string) =>
      /[̀-ͯ]/.test(s.normalize("NFD")) || /[ðþøđłæœ]/i.test(s);

    const bad: string[] = [];
    for (const [iata, a] of Object.entries(raw)) {
      if (!a.o) continue;
      if (fold(a.n) !== fold(a.o)) continue; // a genuinely different name, not this class
      if (!marked(a.o) || marked(a.n)) continue;
      bad.push(`${iata}: ${a.n} — official name spells it ${a.o}`);
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });
});
