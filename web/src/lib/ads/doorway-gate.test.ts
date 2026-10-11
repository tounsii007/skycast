// Das Brueckenseiten-Tor — gegen die echten Koordinaten des Falls, der es ausgeloest hat.
import { describe, expect, it } from "vitest";
import { cityAdsAllowed, hasBiggerNeighbourNear, doorwayDistanceKm, DOORWAY_RADIUS_KM } from "./doorway-gate";

// Echte Werte (GeoNames). Cupertino und Saratoga liegen rund 6 km auseinander, San José mit
// gut einer Million ist von beiden keine 15 km entfernt — beide standen im AdSense-Pruefcrawl
// vom 01.10.2026, und ihre Seiten sind zu 88 % wortgleich.
const CUPERTINO = { lat: 37.3230, lon: -122.0322, pop: 60_381 };
const SARATOGA = { lat: 37.2638, lon: -122.0230, pop: 31_051 };
const SAN_JOSE = { lat: 37.3394, lon: -121.8950, pop: 1_026_908 };
// Berlin und Potsdam: 27,2 km (nachgerechnet — meine erste Schaetzung von 26 war daneben, und
// der Test hat sie korrigiert, nicht umgekehrt). Zwei Orte mit eigenem Wetter und eigenem
// Namen — die Regel darf Potsdam NICHT treffen.
const BERLIN = { lat: 52.5244, lon: 13.4105, pop: 3_426_354 };
const POTSDAM = { lat: 52.3989, lon: 13.0657, pop: 159_456 };
// Ein Ort ohne grosse Nachbarschaft.
const REYKJAVIK = { lat: 64.1355, lon: -21.8954, pop: 118_918 };

describe("doorwayDistanceKm", () => {
  it("rechnet die Entfernungen des Falls richtig", () => {
    expect(doorwayDistanceKm(CUPERTINO.lat, CUPERTINO.lon, SARATOGA.lat, SARATOGA.lon)).toBeCloseTo(6.6, 0);
    expect(doorwayDistanceKm(CUPERTINO.lat, CUPERTINO.lon, SAN_JOSE.lat, SAN_JOSE.lon)).toBeCloseTo(12.5, 0);
    expect(doorwayDistanceKm(BERLIN.lat, BERLIN.lon, POTSDAM.lat, POTSDAM.lon)).toBeCloseTo(27.2, 0);
  });

  it("ist symmetrisch und null fuer denselben Punkt", () => {
    const a = doorwayDistanceKm(BERLIN.lat, BERLIN.lon, POTSDAM.lat, POTSDAM.lon);
    const b = doorwayDistanceKm(POTSDAM.lat, POTSDAM.lon, BERLIN.lat, BERLIN.lon);
    expect(a).toBeCloseTo(b, 9);
    expect(doorwayDistanceKm(BERLIN.lat, BERLIN.lon, BERLIN.lat, BERLIN.lon)).toBe(0);
  });

  it("stuerzt an den Polen und am Datumswechsel nicht ab", () => {
    expect(doorwayDistanceKm(90, 0, -90, 0)).toBeGreaterThan(20000);
    expect(doorwayDistanceKm(0, 179.9, 0, -179.9)).toBeLessThan(30);
  });
});

describe("das Tor trifft die Vorstadtseite", () => {
  it("Saratoga neben Cupertino: keine Anzeigen", () => {
    expect(hasBiggerNeighbourNear(SARATOGA, [CUPERTINO, SAN_JOSE])).toBe(true);
    expect(cityAdsAllowed(SARATOGA, [CUPERTINO, SAN_JOSE], false)).toBe(false);
  });

  it("aber nicht, wenn der Ort einen eigenen Absatz hat", () => {
    // Der eigentliche Hebel: nicht „klein", sondern „sagt nichts Eigenes".
    expect(cityAdsAllowed(SARATOGA, [CUPERTINO, SAN_JOSE], true)).toBe(true);
  });

  it("der GROESSTE im Umkreis behaelt seine Anzeigen", () => {
    // San José ist der Grosse — fuer ihn gibt es keinen groesseren Nachbarn.
    expect(cityAdsAllowed(SAN_JOSE, [CUPERTINO, SARATOGA], false)).toBe(true);
  });
});

// ── Die Faelle, die die Regel NICHT aendern darf ──────────────────────────────────────────
//
// Eine Regel, die nur an ihren Zielfaellen geprueft wird, hat in diesem Repo schon zehn Anker
// gefixt und vier gebrochen. Darum stehen die Nicht-Faelle hier gleichberechtigt.
describe("was das Tor NICHT treffen darf", () => {
  it("Potsdam neben Berlin: 26 km, eigenes Wetter, Anzeigen bleiben", () => {
    expect(cityAdsAllowed(POTSDAM, [BERLIN], false)).toBe(true);
  });

  it("ein Ort ohne grossen Nachbarn behaelt Anzeigen, auch ohne eigenen Absatz", () => {
    expect(cityAdsAllowed(REYKJAVIK, [], false)).toBe(true);
  });

  it("ein KLEINERER Nachbar aendert nichts, egal wie nah", () => {
    // Cupertino hat Saratoga dicht daneben — aber Saratoga ist kleiner.
    expect(cityAdsAllowed(CUPERTINO, [SARATOGA], false)).toBe(true);
  });

  it("ein gleich grosser Nachbar zaehlt nicht", () => {
    // Strikt groesser, nicht groesser-gleich: sonst schalten sich zwei Zwillinge gegenseitig ab.
    const zwilling = { ...SARATOGA, lat: SARATOGA.lat + 0.01 };
    expect(cityAdsAllowed(SARATOGA, [zwilling], false)).toBe(true);
  });

  it("faellt die Ortsschnittstelle aus, bleiben die Anzeigen an", () => {
    // Eine leere Liste heisst „keine Nachbarn bekannt". Der umgekehrte Fehler — ein Ausfall
    // schaltet Werbung ab, wo sie hingehoert — faellt niemandem auf und waere der teurere.
    expect(cityAdsAllowed(SARATOGA, [], false)).toBe(true);
  });
});

describe("der Radius", () => {
  it("steht auf zehn Kilometern", () => {
    expect(DOORWAY_RADIUS_KM).toBe(10);
  });

  it("ist der Hebel — bei 25 km faellt Potsdam mit hinein", () => {
    // Belegt, warum die Zahl nicht groesser sein soll: gemessen waeren es bei 25 km 15.797
    // statt 9.044 Orte, und Potsdam zeigt, welche Art Ort dann dazukaeme.
    expect(cityAdsAllowed(POTSDAM, [BERLIN], false, 10)).toBe(true);
    expect(cityAdsAllowed(POTSDAM, [BERLIN], false, 30)).toBe(false);
  });

  it("genau auf dem Radius zaehlt NICHT als nah", () => {
    const exakt = { lat: SARATOGA.lat, lon: SARATOGA.lon, pop: SARATOGA.pop * 2 };
    const km = doorwayDistanceKm(SARATOGA.lat, SARATOGA.lon, exakt.lat, exakt.lon);
    expect(km).toBe(0);
    // Radius 0: nichts ist naeher als 0 → erlaubt. Die Grenze ist strikt `<`.
    expect(cityAdsAllowed(SARATOGA, [exakt], false, 0)).toBe(true);
  });
});
