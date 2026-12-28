// Waechter fuer das Staedte-Sieb der Bundesland-Ranglisten.
//
// WOGEGEN, gemessen am 11.10.2026 in der Hessen-Rangliste auf der Produktion — drei Fehler
// unter dreissig Zeilen, auf einer Seite, die „die 30 windigsten STAEDTE des Landes" verspricht:
//   Platz  4  Frankfurt am Main    ·  Platz 15  Gallus              (Stadtteil von Frankfurt)
//   Platz 30  Wiesbaden            ·  Platz 28  Biebrich            (Stadtteil von Wiesbaden)
//   Platz 22  Oberursel            ·  Platz 25  Oberursel (Taunus)  (derselbe Ort)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sievePool } from "@/components/seo/WeatherNewsView";

type Row = { name: string; pop?: number; featureCode?: string };

describe("Staedte-Sieb der News-Ranglisten", () => {
  it("wirft den Stadtteil heraus und behaelt seine Stadt", () => {
    const rows: Row[] = [
      { name: "Frankfurt am Main", pop: 753056, featureCode: "PPLA" },
      { name: "Gallus", pop: 38000, featureCode: "PPLX" },
      { name: "Wiesbaden", pop: 278342, featureCode: "PPLA" },
      { name: "Biebrich", pop: 38000, featureCode: "PPLX" },
    ];
    expect(sievePool(rows).map((r) => r.name)).toEqual(["Frankfurt am Main", "Wiesbaden"]);
  });

  it("fuehrt denselben Ort nicht zweimal und behaelt die groessere Zeile", () => {
    const rows: Row[] = [
      { name: "Oberursel", pop: 46000, featureCode: "PPL" },
      { name: "Oberursel (Taunus)", pop: 45000, featureCode: "PPL" },
    ];
    expect(sievePool(rows).map((r) => r.name)).toEqual(["Oberursel"]);
  });

  it("behaelt die groessere Zeile AUCH wenn sie spaeter kommt", () => {
    const rows: Row[] = [
      { name: "Oberursel (Taunus)", pop: 45000, featureCode: "PPL" },
      { name: "Oberursel", pop: 46000, featureCode: "PPL" },
    ];
    expect(sievePool(rows).map((r) => r.name)).toEqual(["Oberursel"]);
  });

  it("laesst einen echten Ort mit Klammerzusatz in Ruhe, wenn es keinen Zwilling gibt", () => {
    const rows: Row[] = [{ name: "Halle (Saale)", pop: 238762, featureCode: "PPLA2" }];
    expect(sievePool(rows).map((r) => r.name)).toEqual(["Halle (Saale)"]);
  });

  it("zeigt hoechstens dreissig und behaelt die Reihenfolge der Quelle", () => {
    const rows: Row[] = Array.from({ length: 45 }, (_, i) => ({
      name: `Ort ${String(i).padStart(2, "0")}`,
      pop: 1000 - i,
      featureCode: "PPL",
    }));
    const out = sievePool(rows);
    expect(out).toHaveLength(30);
    expect(out[0].name).toBe("Ort 00");
    expect(out[29].name).toBe("Ort 29");
  });

  it("holt mehr als es zeigt, sonst reisst das Sieb die Zusage", () => {
    // Die Zahl im Aufruf muss ueber der Zahl der gezeigten Zeilen liegen — sonst stehen nach
    // dem Sieb weniger als dreissig da und die Ueberschrift verspricht wieder zu viel.
    const src = readFileSync(join(process.cwd(), "src/components/seo/WeatherNewsView.tsx"), "utf8");
    const fetchN = Number(/const POOL_FETCH = (\d+)/.exec(src)?.[1]);
    const showN = Number(/const POOL_SHOW = (\d+)/.exec(src)?.[1]);
    expect(fetchN).toBeGreaterThan(showN);
    // Und jeder Abruf der Bundesland-Staedte nutzt die groessere Zahl.
    const calls = [...src.matchAll(/(?:citiesInRegion\([^)]*|topCitiesOf\([^)]*)/g)].map((m) => m[0]);
    const bundesland = calls.filter((c) => c.includes("POOL_FETCH"));
    expect(bundesland.length, "ein Abruf holt noch die alte Zahl").toBeGreaterThanOrEqual(3);
  });
});
