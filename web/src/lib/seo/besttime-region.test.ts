// Waechter fuer die Grenze zwischen ANZEIGE und BESTAND im best-time-Vertikal.
//
// Der Fehler, den diese Datei verhindert (gemessen 23.09.2026, live): die Sub-Hubs wurden aus
// `bestTimeSeeds()` berechnet — einer auf 96 Eintraege gekappten Liste, die den Zielstreifen auf
// /best-time-to-visit fuellt. buildWorldDestinations mischt beruehmte Staedte und Ferieninseln
// abwechselnd, also landet FAMOUS_ORDER-Eintrag k auf Poolposition ~2k, und der Schnitt bei 96
// faellt hinter die 48. Stadt. Nizza, Marseille, Neapel, Sevilla, Valencia, Porto, Frankfurt,
// Hamburg, Koeln, Zuerich und Genf lagen dahinter.
//
// Folge: Frankreich behielt nur Paris, Deutschland nur Berlin und Muenchen, die Schweiz nichts —
// alle unter BT_COUNTRY_MIN. `countryBestTimeHub` gab null zurueck, die Seite rief `notFound()`,
// und /best-time-to-visit/country/france sah aus wie eine leere Liste, war aber eine
// Nicht-gefunden-Seite. Spanien und Portugal ueberlebten nur wegen ihrer Ferieninseln.
//
// Der Test prueft deshalb GENAU DAS: ein Land, dessen Ziele erst NACH Position 96 stehen, muss
// seinen Hub bekommen. Die Qualitaetsschwelle bleibt und wird mitgeprueft — sonst waere der Fix
// eine Einladung fuer duenne Hubs.
import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Dest } from "@/lib/seo/travel-destinations";

const pool: Dest[] = [];

vi.mock("@/lib/seo/travel-destinations", () => ({
  worldDestinations: async () => pool,
}));
vi.mock("@/lib/place-i18n", () => ({ localizedCountry: (_cc: string, _l: string, fallback: string) => fallback }));
vi.mock("./place-format", () => ({ countryName: (cc: string) => `Land-${cc}` }));
vi.mock("@/lib/slug", () => ({ countrySlugFromCode: (cc: string) => cc.toLowerCase() }));
vi.mock("./country-slug", () => ({ countryCcFromSlug: (s: string) => (s === "france" ? "FR" : s === "monaco" ? "MC" : null) }));
vi.mock("./hub-i18n", () => ({ hubStrings: () => (k: string) => k }));
vi.mock("./region-related", () => ({ buildRelatedHubs: () => ({ countries: [], continents: [] }) }));
vi.mock("@/lib/travel", () => ({ continentOf: (cc: string) => (["FR", "MC", "ES"].includes(cc) ? "EU" : "AS") }));

const { countryBestTimeHub, bestTimeCountryParams, BT_COUNTRY_MIN } = await import("./besttime-region");

/** Fuellt den Pool: `vorne` belanglose Ziele, danach die des Testlandes — also HINTER dem Schnitt. */
function poolMit(vorne: number, land: string, anzahl: number) {
  pool.length = 0;
  for (let i = 0; i < vorne; i++) pool.push({ slug: `fuell-${i}`, name: `Fuell ${i}`, cc: "JP" });
  for (let i = 0; i < anzahl; i++) pool.push({ slug: `${land.toLowerCase()}-${i}`, name: `Ort ${i}`, cc: land });
}

describe("best-time Sub-Hubs zaehlen den ganzen Bestand, nicht den Anzeige-Ausschnitt", () => {
  beforeEach(() => { pool.length = 0; });

  it("Land mit genug Zielen ERST NACH Position 96 bekommt seinen Hub", async () => {
    poolMit(120, "FR", BT_COUNTRY_MIN);
    const hub = await countryBestTimeHub("france", "en");
    expect(hub).not.toBeNull();
    expect(hub!.dests).toHaveLength(BT_COUNTRY_MIN);
  });

  it("dasselbe Land steht dann auch in generateStaticParams", async () => {
    poolMit(120, "FR", BT_COUNTRY_MIN);
    const params = await bestTimeCountryParams();
    expect(params).toContainEqual({ country: "fr" });
  });

  it("die Qualitaetsschwelle bleibt: ein Ziel unter der Grenze bekommt KEINEN Hub", async () => {
    poolMit(120, "MC", BT_COUNTRY_MIN - 1);
    expect(await countryBestTimeHub("monaco", "en")).toBeNull();
    expect(await bestTimeCountryParams()).not.toContainEqual({ country: "mc" });
  });

  it("ein unbekannter Laender-Slug bleibt null (kein Hub aus dem Nichts)", async () => {
    poolMit(0, "FR", 10);
    expect(await countryBestTimeHub("gibtesnicht", "en")).toBeNull();
  });
});
