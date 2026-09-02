import { describe, it, expect } from "vitest";
import RAW from "@/lib/airports.json";
import { airportLabel } from "./airport-label";
import { airportByIata } from "./airports";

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
    const bavaria = airportLabel({ name: "Test", regionName: "Bavaria" }, "de");
    expect(bavaria).toBe("Test (Bayern)");
  });

  it("leaves the other 8,521 airports exactly as they are", () => {
    expect(airportLabel(airportByIata("fra")!, "de")).toBe("Frankfurt Main");
    expect(airportLabel(airportByIata("qiz")!, "de")).toBe("Bizerte Sidi Ahmed");
    const labelled = Object.values(raw).filter((e) => e.r).length;
    expect(labelled).toBeGreaterThan(60);
    expect(labelled).toBeLessThan(140); // a tripwire: this is a targeted field, not a second name
  });

  it("prints a bare name rather than an empty or repeating parenthesis", () => {
    expect(airportLabel({ name: "Austin", regionName: "" }, "en")).toBe("Austin");
    expect(airportLabel({ name: "Bavaria", regionName: "Bavaria" }, "en")).toBe("Bavaria");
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
