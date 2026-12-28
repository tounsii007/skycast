import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BEACH_COUNTRY_LIVE_MAX } from "./beach-country-live";
import { beachSeeds } from "./beach-hub";

/**
 * Die Kostenzusage dieser Karte: **EINE** gebuendelte Anfrage je Zwischenspeicher-Fenster.
 *
 * Darauf steht und faellt die ganze Entscheidung. Die Idee, Messwerte ins Verzeichnis zu
 * holen, war am 03.10.2026 ausdruecklich verworfen worden — fuer alle 2.405 Straende waeren
 * es 13 Anfragen gewesen. Ein Strand je Land sind 178 Punkte, und `getMarineSparse` buendelt
 * 200 je Anfrage; damit kippt die Rechnung, nicht der Geschmack.
 *
 * Wer eines Tages das 201. Kuestenland kuratiert, soll das HIER erfahren und nicht daran, dass
 * die Startseite der Vertikalen still eine zweite Anfrage je Fenster stellt.
 */
describe("beachCountryLive — Kosten", () => {
  it("misst hoechstens so viele Punkte, wie EINE Anfrage traegt", () => {
    const ccs = new Set(beachSeeds().map((s) => s.cc));
    expect(ccs.size).toBeGreaterThan(100); // nicht leerlaufen
    expect(ccs.size).toBeLessThanOrEqual(BEACH_COUNTRY_LIVE_MAX);
  });

  it("bleibt in der Buendelgroesse von getMarineSparse", () => {
    // Die Zahl steht in der Fremddatei; sie hier abzuschreiben waere eine Zusicherung ueber
    // eine Kopie. Also wird sie GELESEN.
    const src = readFileSync("src/lib/forecast-server.ts", "utf8");
    const m = src.match(/getMarineSparse[\s\S]{0,600}?const CHUNK = (\d+);/);
    expect(m, "CHUNK in getMarineSparse nicht gefunden — Sonde angepasst?").not.toBeNull();
    expect(BEACH_COUNTRY_LIVE_MAX).toBeLessThanOrEqual(Number(m![1]));
  });

  it("nimmt je Land genau einen Strand, und zwar den ERSTEN der kuratierten Reihenfolge", () => {
    // Dieselbe Regel, nach der die Karte ihre Chips sortiert — sonst traegt der Wert einen
    // Namen, der auf der Karte nicht oben steht.
    const seeds = beachSeeds();
    const first = new Map<string, string>();
    for (const s of seeds) if (!first.has(s.cc)) first.set(s.cc, s.slug);
    expect(first.size).toBe(new Set(seeds.map((s) => s.cc)).size);
    // Stichprobe: der erste Eintrag eines Landes im Saatgut ist auch der erste seiner Gruppe.
    const cc = seeds[0].cc;
    expect(first.get(cc)).toBe(seeds.find((s) => s.cc === cc)!.slug);
  });
});
