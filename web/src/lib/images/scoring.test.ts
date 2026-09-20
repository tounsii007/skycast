import { describe, expect, it } from "vitest";
import { MIN_QUALITY, pickBest, scoreCandidate } from "./scoring";
import { searchQueries } from "./queries";
import type { ImageCandidate, ImageRequest } from "./types";

function cand(over: Partial<ImageCandidate> = {}): ImageCandidate {
  return {
    provider: "pexels",
    providerImageId: "1",
    imageUrl: "https://example.test/a.jpg",
    photographer: "A",
    photographerUrl: "https://example.test/a",
    providerUrl: "https://example.test/p/1",
    width: 3000,
    height: 1688, // 16:9
    ...over,
  };
}

function req(over: Partial<ImageRequest> = {}): ImageRequest {
  return { placeKey: "de:marburg", name: "Marburg", country: "Germany", countryCode: "DE", lat: 50.81, lon: 8.77, ...over };
}

describe("scoreCandidate — die harten Ausschluesse (§9)", () => {
  it("weist Hochformat ab, statt es abzuwerten", () => {
    const s = scoreCandidate(cand({ width: 1200, height: 1800 }));
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/aspect-/);
  });

  it("weist ein Quadrat ab", () => {
    expect(scoreCandidate(cand({ width: 2000, height: 2000 })).value).toBe(0);
  });

  it("weist zu kleine Bilder ab", () => {
    const s = scoreCandidate(cand({ width: 800, height: 450 }));
    expect(s.value).toBe(0);
    expect(s.rejected).toContain("width-800");
  });

  it("weist ein Bild ohne Masse ab, statt durch Null zu teilen", () => {
    expect(scoreCandidate(cand({ width: 0, height: 0 })).rejected).toContain("no-dimensions");
  });

  it("weist ein Foto ab, das zu weit vom Ort entfernt aufgenommen wurde (§11)", () => {
    // Die Vorgabe nennt 20 km als das, was NICHT passieren darf. Die Grenze liegt frueher:
    // ein Bild aus 9 km ist kein Bild dieses Dorfes.
    const s = scoreCandidate(cand({ provider: "wikimedia", distanceM: 9_000 }));
    expect(s.value).toBe(0);
    expect(s.rejected.join()).toMatch(/^distance-/);
  });
});

describe("scoreCandidate — die weiche Bewertung", () => {
  it("ein grosses 16:9-Stadtbild mit gutem Titel kommt ueber die Schwelle", () => {
    const s = scoreCandidate(cand({ width: 3840, height: 2160, title: "Aerial skyline of Marburg" }));
    expect(s.value).toBeGreaterThanOrEqual(MIN_QUALITY);
    expect(s.reasons).toContain("aspect-ideal");
    expect(s.reasons).toContain("resolution-high");
  });

  it("ein Portrait-Titel druckt denselben Rahmen unter die Schwelle", () => {
    const gut = scoreCandidate(cand({ width: 1600, height: 900 }));
    const schlecht = scoreCandidate(cand({ width: 1600, height: 900, title: "Portrait of a woman smiling" }));
    expect(schlecht.value).toBeLessThan(gut.value);
    expect(schlecht.value).toBeLessThan(MIN_QUALITY);
  });

  it("ein sehr breites Panorama ist schlechter als 16:9, aber kein Ausschluss", () => {
    const pano = scoreCandidate(cand({ width: 4000, height: 1000 })); // 4:1
    expect(pano.value).toBeGreaterThan(0);
    expect(pano.reasons).toContain("aspect-wide");
    expect(pano.value).toBeLessThan(scoreCandidate(cand({ width: 4000, height: 2250 })).value);
  });

  it("Naehe zaehlt: dasselbe Bild naeher am Ort bewertet hoeher", () => {
    const nah = scoreCandidate(cand({ distanceM: 500 }));
    const fern = scoreCandidate(cand({ distanceM: 6_000 }));
    expect(nah.value).toBeGreaterThan(fern.value);
  });
});

describe("pickBest", () => {
  it("nimmt den besten Kandidaten, nicht den ersten", () => {
    const best = pickBest([
      cand({ providerImageId: "erst", width: 1400, height: 900, title: "people at a table" }),
      cand({ providerImageId: "besser", width: 3800, height: 2000, title: "panorama of the old town" }),
    ]);
    expect(best?.candidate.providerImageId).toBe("besser");
  });

  it("gibt null zurueck, wenn alles unter der Schwelle liegt — das ist ein gueltiges Ergebnis", () => {
    expect(pickBest([cand({ width: 900, height: 600 }), cand({ width: 1200, height: 1600 })])).toBeNull();
  });

  it("gibt null bei leerer Liste zurueck", () => {
    expect(pickBest([])).toBeNull();
  });
});

describe("searchQueries — Ort plus Land plus Bildart (§7)", () => {
  it("nennt IMMER das Land, sonst trifft der Begriff die falsche Stadt", () => {
    for (const q of searchQueries(req({ name: "Springfield", country: "United States" }))) {
      expect(q).toMatch(/Springfield/);
    }
    expect(searchQueries(req()).every((q) => q.includes("Germany") || q.includes("Hesse"))).toBe(true);
  });

  it("eine Grossstadt bekommt skyline, ein Dorf nicht", () => {
    const gross = searchQueries(req({ name: "Paris", country: "France", population: 2_100_000 }));
    const dorf = searchQueries(req({ name: "Kleinwalsertal", country: "Austria", population: 900 }));
    expect(gross[0]).toBe("Paris France skyline");
    expect(dorf.join()).not.toMatch(/skyline/);
    expect(dorf[0]).toMatch(/village/);
  });

  it("ein Verwaltungssitz ohne Einwohnerzahl ist kein Dorf", () => {
    // GeoNames fuehrt fuer ~12.000 Kreisstaedte keine Einwohnerzahl. Ohne diese Regel fielen
    // alle in den Dorf-Zweig und suchten "village".
    const sitz = searchQueries(req({ name: "Kasserine", country: "Tunisia", population: 0, featureCode: "PPLA" }));
    expect(sitz[0]).toBe("Kasserine Tunisia old town");
    expect(sitz.join()).not.toMatch(/village/);
  });

  it("ein Hinweis der aufrufenden Seite schlaegt die Einwohnerzahl", () => {
    const strand = searchQueries(req({ name: "Sousse", country: "Tunisia", population: 270_000, hint: "beach" }));
    expect(strand[0]).toBe("Sousse Tunisia beach");
  });

  it("der nackte Ortsname steht am ENDE, nicht am Anfang", () => {
    const qs = searchQueries(req());
    expect(qs.indexOf("Marburg Germany")).toBeGreaterThan(0);
  });

  it("die Region kommt als Zusatzversuch dazu — ausser bei Stadtstaaten", () => {
    expect(searchQueries(req({ name: "Springfield", country: "United States", region: "Illinois" })))
      .toContain("Springfield Illinois");
    // Berlin/Berlin: eine zweite Anfrage, die dasselbe sucht, ist aus einem Kontingent von
    // 200 Anfragen je Stunde bezahlt.
    expect(searchQueries(req({ name: "Berlin", country: "Germany", region: "Berlin" })))
      .not.toContain("Berlin Berlin");
  });

  it("liefert keine Dubletten", () => {
    const qs = searchQueries(req({ name: "Marburg", country: "Germany", region: "Hesse" }));
    expect(new Set(qs).size).toBe(qs.length);
  });

  it("ohne Ortsnamen wird gar nicht erst gesucht", () => {
    expect(searchQueries(req({ name: "  " }))).toEqual([]);
  });
});
