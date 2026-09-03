import { describe, it, expect } from "vitest";
import RAW from "@/lib/airports.json";
import { airportLabel } from "./airport-label";
import { airportByIata, allAirports } from "./airports";
import { apKindStr } from "./airport-locales";
import { clampTitle, titleWidth, TITLE_BUDGET, SEPARATORS } from "./title-clamp";
import { AIRPORT_EN } from "./airport-locales";
import { AIRPORT_LOCALES } from "./airport-locales-data";
import { SEO_LANGS } from "./i18n-seo";
import type { PageLang } from "./i18n-seo";

const raw = RAW as Record<string, { c: string; n: string; k?: string; r?: string }>;

describe("airport label — same name, which one is this?", () => {
  it("names the region where two airports in a country share a name", () => {
    // Two Austins, two Brookings, two Charlottetowns. Each name is right; together they say
    // nothing, and that is the plain answer to "does every airport show its full name?".
    expect(airportLabel(airportByIata("asq")!, "en")).toBe("Austin (Nevada)");
    expect(airportLabel(airportByIata("aum")!, "en")).toBe("Austin (Minnesota)");
    expect(airportLabel(airportByIata("bkx")!, "en")).toBe("Brookings (South Dakota)");
    expect(airportLabel(airportByIata("bok")!, "en")).toBe("Brookings (Oregon)");
  });

  it("translates the region rather than pasting the English one", () => {
    // Same curated table the city pages use, so the two verticals cannot drift apart.
    expect(airportLabel(airportByIata("bkx")!, "de")).toBe("Brookings (South Dakota)");
    const bavaria = airportLabel({ name: "Test", regionName: "Bavaria", countryCode: "DE" }, "de");
    expect(bavaria).toBe("Test (Bayern)");
  });

  it("adds no region to the other 8,521 airports", () => {
    // The NAME may still change — since airport-name-i18n the city inside it is translated,
    // so the German page reads "Bizerta Sidi Ahmed". What this test guards is the region
    // parenthesis: it must stay off every row that did not ask for one.
    expect(airportLabel(airportByIata("fra")!, "de")).toBe("Frankfurt Main");
    expect(airportLabel(airportByIata("qiz")!, "de")).toBe("Bizerta Sidi Ahmed");
    expect(airportLabel(airportByIata("qiz")!, "de")).not.toContain("(");
    const labelled = Object.values(raw).filter((e) => e.r).length;
    expect(labelled).toBeGreaterThan(60);
    expect(labelled).toBeLessThan(140); // a tripwire: this is a targeted field, not a second name
  });

  it("prints a bare name rather than an empty or repeating parenthesis", () => {
    expect(airportLabel({ name: "Austin", regionName: "", countryCode: "US" }, "en")).toBe("Austin");
    expect(airportLabel({ name: "Bavaria", regionName: "Bavaria", countryCode: "DE" }, "en")).toBe("Bavaria");
  });

  it("stays silent where the KIND already changed the noun", () => {
    // "Militärflugplatz Fallon" against "Flughafen Fallon" is already distinguished; a
    // parenthesis on top would repeat, not separate. Ten of the 54 groups resolve this way, and
    // the data records that by carrying no region for them.
    for (const [civil, military] of [["flx", "nfl"], ["gfk", "rdr"], ["mot", "mib"]]) {
      expect(raw[civil.toUpperCase()].r, civil).toBeUndefined();
      expect(raw[military.toUpperCase()].r, military).toBeUndefined();
      expect(raw[military.toUpperCase()].k, military).toBe("mil");
    }
  });

  it("never lets the clamp eat the label it just added, or the code", () => {
    // A label is longer than the bare name, and a long name is exactly what pushes a finished
    // title past the budget — "Charlottetown (Neufundland und Labrador) (YHG): Wetter" is not a
    // short string. If the clamp then cuts the region back off, the label bought nothing; if it
    // cuts the IATA code, it made the title worse than before. Both across all 34 languages,
    // because eleven of them build the template intent-first.
    const langs: PageLang[] = ["en", ...SEO_LANGS] as PageLang[];
    const labelled = allAirports().filter((a) => a.regionName);
    expect(labelled.length).toBeGreaterThan(60);
    const lostRegion: string[] = [];
    const lostCode: string[] = [];
    const tooLong: string[] = [];
    for (const a of labelled) {
      for (const lang of langs) {
        const label = airportLabel(a, lang);
        const title = clampTitle(apKindStr(lang, a.kind, "metaTitle", { airport: label, iata: a.iata }), undefined, a.iata);
        if (!title.includes(a.iata)) lostCode.push(`[${lang}] ${a.iata}: ${title}`);
        // The region is what separates this page from its twin. Take the last word of the
        // localized region — a clamp that cut mid-label would drop it.
        const region = label.slice(a.name.length).replace(/[()]/g, "").trim();
        const tail = region.split(/\s+/).filter(Boolean).pop();
        if (tail && !title.includes(tail)) lostRegion.push(`[${lang}] ${a.iata}: ${title}`);
        if (titleWidth(title) > TITLE_BUDGET) tooLong.push(`[${lang}] ${a.iata} (${titleWidth(title)}): ${title}`);
      }
    }
    expect(lostCode.slice(0, 6).join("\n")).toBe("");
    expect(lostRegion.slice(0, 6).join("\n")).toBe("");
    expect(tooLong.slice(0, 6).join("\n")).toBe("");
  });

  it("gives the clamp something to cut in every language", () => {
    // The invariant behind the previous test, stated directly. A title template is only
    // clampable if a separator follows the IATA code: the clamp drops the tail and keeps entity
    // plus code. Sixteen of the 34 languages had no such handle, in two different ways.
    //
    //   eight put the INTENT first — the Spanish template spent 49 characters before the airport
    //   name began, on a 49-character body budget, so 100 % of Spanish airport titles ran past
    //   even the 70 characters Ahrefs flags, and what Google cut was the name and the code;
    //   eight were ONE phrase with no punctuation at all ("… (YYG) Hava Durumu ve Uçuş Kategorisi").
    //
    // Read off the TEMPLATE, not off a clamped string. The first attempt fed apKindStr a very
    // long name and asked whether clampTitle then shortened it — and it never did, in any
    // language, because apKindStr already clamps on the way out (that is where `keep` has to
    // travel through). Clamping a clamped title is a no-op, so the check measured nothing and
    // "failed" on English. The invariant is a property of the template, so test the template.
    const TABLES: [string, Record<string, string>][] = [
      ["en", AIRPORT_EN],
      ...Object.entries(AIRPORT_LOCALES).map(([l, t]) => [l, t as Record<string, string>] as [string, Record<string, string>]),
    ];
    const bad: string[] = [];
    for (const [lang, table] of TABLES) {
      for (const key of ["metaTitle", "metaTitle_mil", "metaTitle_heli", "metaTitle_sea"]) {
        const t = table[key];
        if (!t) continue;
        const at = t.indexOf("{iata}");
        if (at < 0) { bad.push(`[${lang}] ${key}: no {iata} at all — ${t}`); continue; }
        const after = t.slice(at);
        if (!SEPARATORS.some((s) => after.includes(s))) bad.push(`[${lang}] ${key}: no separator after the code — ${t}`);
      }
    }
    expect(bad.slice(0, 8).join("\n")).toBe("");
  });

  it("carries a region only where it actually separates twins", () => {
    // Every labelled row must have a same-name twin in the same country, and the labels within a
    // group must all differ — a label that repeats asserts a difference that is not there.
    const groups = new Map<string, string[]>();
    for (const [iata, e] of Object.entries(raw)) {
      const k = `${e.c}/${e.n.trim().toLowerCase()}`;
      groups.set(k, [...(groups.get(k) ?? []), iata]);
    }
    for (const [iata, e] of Object.entries(raw)) {
      if (!e.r) continue;
      const twins = groups.get(`${e.c}/${e.n.trim().toLowerCase()}`) ?? [];
      expect(twins.length, `${iata} carries a region but has no twin`).toBeGreaterThan(1);
      const labels = twins.map((t) => (raw[t].r ?? "").toLowerCase());
      expect(new Set(labels).size, `${iata}: labels repeat within the group`).toBe(labels.length);
    }
  });
});
