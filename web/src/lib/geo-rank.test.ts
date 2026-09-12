// Ratsche für die Reihenfolge der Ortssuche.
//
// Der Anlassfall steht als erster Test: Standort Marburg, Eingabe „Marb“. Die zehn Zeilen
// unten sind die ECHTE Antwort des Geokodierers vom 31.08.2026 (geocoding-api.open-meteo.com,
// name=Marb&count=100, deutsche Namen) — Position, Einwohnerzahl und Land unverändert
// übernommen. Marburg lag darin auf Rang 25 und fiel damit aus den ersten zehn heraus.

import { describe, expect, it } from "vitest";
import {
  dedupeNearby,
  distanceKm,
  matchTier,
  matchTierFor,
  normalizeName,
  parseNear,
  proximityScore,
  rankGeoResults,
  type RankableGeo,
} from "./geo-rank";

/** Der Standort des Suchenden: Marburg an der Lahn. */
const IN_MARBURG = { latitude: 50.8, longitude: 8.77, countryCode: "DE" };

/** Echte Geokodierer-Antwort auf „Marb“ (gekürzt auf die Zeilen, um die es geht). */
const MARB: RankableGeo[] = [
  // Heißt auch „Marbel“ — der Treffer kommt über einen Zweitnamen, den wir nicht sehen.
  { name: "Koronadal City", latitude: 6.50306, longitude: 124.84694, countryCode: "PH", effectivePopulation: 201844 },
  { name: "Marbella", latitude: 36.51543, longitude: -4.88583, countryCode: "ES", effectivePopulation: 156295 },
  { name: "Marby", latitude: 49.82852, longitude: 4.42989, countryCode: "FR", effectivePopulation: 65 },
  { name: "Marbū", latitude: 36.87769, longitude: 50.03663, countryCode: "IR", effectivePopulation: 0 },
  { name: "Marby", latitude: 60.44925, longitude: 26.44374, countryCode: "FI", effectivePopulation: 0 },
  // Enthält „marb“ mitten im Wort.
  { name: "Embarembar", latitude: -8.218, longitude: 116.3584, countryCode: "ID", effectivePopulation: 0 },
  { name: "Marba", latitude: 61.95, longitude: 117.13333, countryCode: "RU", effectivePopulation: 0 },
  { name: "Marbo", latitude: 12.15289, longitude: 17.64398, countryCode: "TD", effectivePopulation: 0 },
  // Rang 25 in der echten Antwort — der Ort, in dem der Nutzer steht.
  { name: "Marburg", latitude: 50.80904, longitude: 8.77069, countryCode: "DE", effectivePopulation: 78895 },
  { name: "Marbach am Neckar", latitude: 48.93826, longitude: 9.25939, countryCode: "DE", effectivePopulation: 15604 },
  { name: "Marburg", latitude: -30.7, longitude: 30.3, countryCode: "ZA", effectivePopulation: 0 },
];

describe("Ortssuche — Reihenfolge", () => {
  it("setzt den eigenen Ort auf Platz 1 (der Anlassfall „Marb“ in Marburg)", () => {
    const out = rankGeoResults(MARB, ["Marb"], IN_MARBURG);
    expect(out[0].name).toBe("Marburg");
    expect(out[0].countryCode).toBe("DE");
  });

  it("hält Zweitnamen-Treffer HINTER jedem Namensanfangs-Treffer", () => {
    const out = rankGeoResults(MARB, ["Marb"], IN_MARBURG);
    const koronadal = out.findIndex((r) => r.name === "Koronadal City");
    const embarembar = out.findIndex((r) => r.name === "Embarembar");
    // Beide sind größer bzw. gleich groß wie manche Namensanfangs-Treffer und standen
    // vorher oben. Jeder Ort, dessen Name mit „Marb“ beginnt, muss vor ihnen liegen.
    const lastPrefix = out.reduce((acc, r, i) => (normalizeName(r.name).startsWith("marb") ? i : acc), -1);
    expect(koronadal).toBeGreaterThan(lastPrefix);
    expect(embarembar).toBeGreaterThan(lastPrefix);
  });

  it("lässt Nähe die Einwohnerzahl schlagen — aber nur in vertretbarem Rahmen", () => {
    // Marbella hat fast doppelt so viele Einwohner wie Marburg und liegt 1.600 km entfernt.
    const out = rankGeoResults(MARB, ["Marb"], IN_MARBURG);
    expect(out.indexOf(out.find((r) => r.name === "Marburg" && r.countryCode === "DE")!)).toBeLessThan(
      out.findIndex((r) => r.name === "Marbella"),
    );
    // Umgekehrt: eine Millionenstadt in derselben Stufe darf ein Nachbardorf NICHT verlieren.
    const withMetro = rankGeoResults(
      [
        { name: "Marbdorf", latitude: 50.81, longitude: 8.78, countryCode: "DE", effectivePopulation: 300 },
        { name: "Marbstadt", latitude: 48.14, longitude: 11.58, countryCode: "DE", effectivePopulation: 1_500_000 },
      ],
      ["Marb"],
      IN_MARBURG,
    );
    expect(withMetro[0].name).toBe("Marbstadt");
  });

  it("fällt ohne bekannten Standort auf die Einwohnerzahl innerhalb der Stufe zurück", () => {
    const out = rankGeoResults(MARB, ["Marb"], null);
    // Marbella (156k) führt jetzt — aber Koronadal City (202k) bleibt trotzdem hinten,
    // weil die Trefferstufe VOR der Punktzahl kommt.
    expect(out[0].name).toBe("Marbella");
    expect(out.findIndex((r) => r.name === "Koronadal City")).toBeGreaterThan(0);
  });

  it("bricht die Namensvarianten-Suche nicht: „Roma“ findet weiter Rom, nicht das Dorf in Lesotho", () => {
    // Die Route fragt für „Roma“ zusätzlich unter „Rome“ nach und mischt beide Ergebnisse.
    // Würde die Stufe nur gegen die getippten Zeichen gemessen, wäre „Rome“ ein Teiltreffer
    // (Stufe 3) und das 14.000-Seelen-Roma stünde als exakter Treffer darüber.
    const rows: RankableGeo[] = [
      { name: "Roma", latitude: -29.4, longitude: 27.7, countryCode: "LS", effectivePopulation: 14000 },
      { name: "Rome", latitude: 41.89, longitude: 12.48, countryCode: "IT", effectivePopulation: 2_748_109 },
    ];
    const out = rankGeoResults(rows, ["Roma", "Rome"], null);
    expect(out[0].name).toBe("Rome");
  });

  it("ist stabil: gleiche Stufe und gleiche Punktzahl behalten die Reihenfolge des Geokodierers", () => {
    // Ohne diesen Anker wechselte die Vorschlagsliste bei jedem Tastendruck ihre Reihenfolge,
    // sobald zwei Orte gleich bewertet sind — unter einem laufenden Cursor unbrauchbar.
    type Tagged = RankableGeo & { id: number };
    const rows: Tagged[] = [0, 1, 2].map((id) => ({ name: "Ab", effectivePopulation: 100, id }));
    expect(rankGeoResults(rows, ["Ab"], IN_MARBURG).map((r) => r.id)).toEqual([0, 1, 2]);
    expect(rankGeoResults(rows, ["Ab"], null).map((r) => r.id)).toEqual([0, 1, 2]);
  });

  it("setzt Berlin auf „Berl“ vor gleich kurze Dörfer (live 12.09.2026: Berlin auf Platz 4)", () => {
    const rows: RankableGeo[] = [
      { name: "Berl", latitude: 31.43, longitude: 77.33, countryCode: "IN", effectivePopulation: 0 },
      { name: "Berl", latitude: 51.9, longitude: 7.72, countryCode: "DE", effectivePopulation: 0 },
      { name: "Berlin", latitude: 52.52, longitude: 13.4, countryCode: "DE", effectivePopulation: 3_426_354 },
    ];
    expect(rankGeoResults(rows, ["Berl"], null)[0].name).toBe("Berlin");
    // Der exakte Treffer behält einen Vorsprung unter gleich Großen.
    const same: RankableGeo[] = [
      { name: "Ulmen", effectivePopulation: 3000 },
      { name: "Ulm", effectivePopulation: 3000 },
    ];
    expect(rankGeoResults(same, ["Ulm"], null)[0].name).toBe("Ulm");
  });

  it("bevorzugt bei gleichem Namen das Land, in dem der Suchende steht", () => {
    const rows: RankableGeo[] = [
      { name: "San José", latitude: 9.93, longitude: -84.08, countryCode: "CR", effectivePopulation: 335007 },
      { name: "San José", latitude: 37.34, longitude: -121.89, countryCode: "US", effectivePopulation: 1_026_908 },
    ];
    // Jemand in Costa Rica meint die Hauptstadt, obwohl die kalifornische dreimal größer ist.
    const inCR = rankGeoResults(rows, ["San José"], { latitude: 9.93, longitude: -84.08, countryCode: "CR" });
    expect(inCR[0].countryCode).toBe("CR");
    // Jemand in Kalifornien meint die andere.
    const inUS = rankGeoResults(rows, ["San José"], { latitude: 37.34, longitude: -121.89, countryCode: "US" });
    expect(inUS[0].countryCode).toBe("US");
  });
});

describe("Treffergüte-Stufen", () => {
  it("staffelt exakt → Anfang → Wortanfang → Rest", () => {
    expect(matchTierFor("Rome", "Rome")).toBe(0);
    expect(matchTierFor("Marburg", "Marb")).toBe(1);
    expect(matchTierFor("Bad Marburg", "Marb")).toBe(2);
    expect(matchTierFor("Koronadal City", "Marb")).toBe(3);
  });

  it("ignoriert Akzente, Groß-/Kleinschreibung und Bindestriche", () => {
    expect(matchTierFor("Marbū", "marbu")).toBe(0);
    expect(matchTierFor("Saint-Étienne", "saint etienne")).toBe(0);
    expect(matchTierFor("Köln", "koln")).toBe(0);
  });

  it("arbeitet auch in nicht-lateinischen Schriften", () => {
    expect(matchTierFor("東京", "東")).toBe(1);
    expect(matchTierFor("Москва", "Моск")).toBe(1);
    expect(matchTierFor("القاهرة", "القا")).toBe(1);
  });

  it("nimmt über mehrere Suchbegriffe die beste Stufe", () => {
    expect(matchTier("Rome", ["Roma", "Rome"])).toBe(0);
    expect(matchTier("Firenze", ["Florenz", "Firenze"])).toBe(0);
  });

  it("behandelt eine leere Eingabe als schlechtesten Treffer statt als Volltreffer", () => {
    expect(matchTierFor("Marburg", "")).toBe(3);
    expect(matchTierFor("Marburg", "   ")).toBe(3);
  });
});

describe("dedupeNearby — gleich aussehende Zeilen", () => {
  it("legt gleichnamige Nachbarn in derselben Region zusammen (live: „Berl, Himachal Pradesh“ zweimal)", () => {
    const rows = [
      { name: "Berl", latitude: 31.43, longitude: 77.33, countryCode: "IN", admin1: "Himachal Pradesh" },
      { name: "Berl", latitude: 31.33, longitude: 76.94, countryCode: "IN", admin1: "Himachal Pradesh" },
      { name: "Berl", latitude: 51.9, longitude: 7.72, countryCode: "DE", admin1: "Nordrhein-Westfalen" },
    ];
    expect(dedupeNearby(rows)).toHaveLength(2);
  });

  it("lässt gleichnamige Orte weit auseinander stehen", () => {
    const rows = [
      { name: "Frankfurt", latitude: 50.11, longitude: 8.68, countryCode: "DE" },
      { name: "Frankfurt", latitude: 52.34, longitude: 14.55, countryCode: "DE" },
    ];
    expect(dedupeNearby(rows)).toHaveLength(2);
  });
});

describe("Hilfsfunktionen", () => {
  it("rechnet Entfernungen plausibel", () => {
    // Marburg → Marbella, Luftlinie 1.925 km (nachgerechnet, nicht geschätzt).
    expect(distanceKm(50.81, 8.77, 36.52, -4.89)).toBeCloseTo(1925, -1);
    expect(distanceKm(50.81, 8.77, 50.81, 8.77)).toBeCloseTo(0, 6);
  });

  it("gibt ohne Standort dieselbe Punktzahl wie die reine Einwohnerzahl-Skala", () => {
    const row: RankableGeo = { name: "X", effectivePopulation: 1000 };
    expect(proximityScore(row, null)).toBeCloseTo(Math.log10(1010), 6);
  });

  it("liest den Standort-Parameter und weist Unsinn ab", () => {
    expect(parseNear("50.8,8.77", "de")).toEqual({ latitude: 50.8, longitude: 8.77, countryCode: "DE" });
    expect(parseNear("-33.9,151.2", null)).toEqual({ latitude: -33.9, longitude: 151.2, countryCode: undefined });
    expect(parseNear(null)).toBeNull();
    expect(parseNear("")).toBeNull();
    expect(parseNear("91,0")).toBeNull(); // außerhalb des Gradbereichs
    expect(parseNear("0,181")).toBeNull();
    expect(parseNear("abc")).toBeNull();
    expect(parseNear("50.8;8.77")).toBeNull();
  });
});
