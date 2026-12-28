import { describe, expect, it } from "vitest";
import { buildRelatedHubs } from "./region-related";

/**
 * Befund vom 04.10.2026, gemessen auf den Kontinentseiten der Strand-Vertikalen:
 *
 *   /de/beach-weather/continent/asia      → Spanien 65, Griechenland 63, Italien 51, …
 *   /de/beach-weather/continent/africa    → dieselben sechs
 *   /de/beach-weather/continent/americas  → dieselben sechs
 *
 * unter der Ueberschrift „Strände in europäischen Ländern". `european` wurde ohne Blick auf
 * `ctx.continentKey` gebaut, also stand auf JEDER Kontinentseite dieselbe europaeische Liste —
 * und Thailand, Indonesien, die Philippinen bekamen von ihrer eigenen Kontinentseite keinen
 * einzigen Link, waehrend fuenf Kontinentseiten dieselben sechs europaeischen Seiten nach oben
 * schoben.
 */
const HUBS = [
  { cc: "ES", count: 65 }, { cc: "GR", count: 63 }, { cc: "IT", count: 51 },
  { cc: "ID", count: 42 }, { cc: "TH", count: 40 }, { cc: "PH", count: 38 },
  { cc: "TN", count: 30 }, { cc: "EG", count: 25 },
];
const CONTINENTS = [
  { key: "europe", slug: "europe", count: 601 },
  { key: "asia", slug: "asia", count: 476 },
  { key: "africa", slug: "africa", count: 424 },
];
const KEY: Record<string, string> = { ES: "europe", GR: "europe", IT: "europe", ID: "asia", TH: "asia", PH: "asia", TN: "africa", EG: "africa" };
const build = (ctx: { countryCc?: string; continentKey?: string }) =>
  buildRelatedHubs({ countryHubs: HUBS, continentHubs: CONTINENTS, ctx, continentKeyOfCc: (cc) => KEY[cc] ?? null });

describe("buildRelatedHubs — sameContinent", () => {
  it("gibt der Asien-Seite asiatische Laender, nicht europaeische", () => {
    const r = build({ continentKey: "asia" });
    expect(r.sameContinent.map((c) => c.cc)).toEqual(["ID", "TH", "PH"]);
    // Nach Groesse, wie die uebrigen Listen.
    expect(r.sameContinent.map((c) => c.count)).toEqual([42, 40, 38]);
  });

  it("gibt jeder Kontinentseite EINE EIGENE Liste", () => {
    const seen = ["europe", "asia", "africa"].map((k) => build({ continentKey: k }).sameContinent.map((c) => c.cc).join(","));
    expect(new Set(seen).size).toBe(3);
    expect(seen).toEqual(["ES,GR,IT", "ID,TH,PH", "TN,EG"]);
  });

  it("bleibt leer ohne Kontinentzusammenhang — die Laenderseiten aendern sich nicht", () => {
    expect(build({ countryCc: "TH" }).sameContinent).toEqual([]);
    expect(build({}).sameContinent).toEqual([]);
  });

  it("bleibt leer, wenn der Aufrufer keine Zuordnung mitgibt", () => {
    // Die vier anderen Vertikalen teilen sich diesen Bauteil; ohne `continentKeyOfCc` darf
    // sich an ihrer Verlinkung NICHTS aendern.
    const r = buildRelatedHubs({ countryHubs: HUBS, continentHubs: CONTINENTS, ctx: { continentKey: "asia" } });
    expect(r.sameContinent).toEqual([]);
    expect(r.european.length).toBeGreaterThan(0);
  });

  it("laesst `european` und `continents` unveraendert", () => {
    const r = build({ continentKey: "asia" });
    expect(r.european.map((c) => c.cc)).toEqual(["ES", "GR", "IT"]);
    expect(r.continents.map((c) => c.key)).toEqual(["europe", "africa"]);
  });

  it("schliesst das eigene Land aus, wenn beides gesetzt ist", () => {
    const r = build({ continentKey: "asia", countryCc: "TH" });
    expect(r.sameContinent.map((c) => c.cc)).toEqual(["ID", "PH"]);
  });
});
