import { describe, it, expect } from "vitest";
import { VIEW_SEO, viewIntro, viewFaqItems, viewApp } from "./view-seo";
import { hourlyCsvHeader } from "../hourly-export";

// Waechter gegen die Klasse Fehler, die am 17.09.2026 zwei Gegenleser fanden: die Ansichts-Copy
// verspricht etwas, das die Ansicht nicht zeigt. Beide Befunde waren ueber ein Jahr live und in
// 34 Sprachen uebersetzt, weil niemand den Text gegen die gerenderten Spalten haelt.
//
// Geprueft wird nur ENGLISCH — das ist die Quelle, aus der die 33 Uebersetzungen entstehen. Ein
// Rueckfall faengt hier an, nicht in einer Einzelsprache.

describe("hourly copy promises only columns the hourly table has", () => {
  // Die Spaltenliste der Tabelle, aus derselben Quelle, aus der der CSV-Export sie zieht:
  // components/dashboard/HourlyTable.tsx baut den Header ueber hourlyCsvHeader().
  const header = hourlyCsvHeader({
    time: "Time", temp: "Temperature", feels: "Feels like", rainChance: "Rain chance",
    precip: "Precipitation", wind: "Wind", gusts: "Gusts", pressure: "Pressure",
    humidity: "Humidity", cloud: "Cloud", visibility: "Visibility", uv: "UV index",
  }).join(" ").toLowerCase();

  it("the hourly table really has no wind-direction column", () => {
    // Faellt der Wert doch einmal in die Tabelle, ist dieser Test die Erinnerung, die Copy
    // nachzuziehen — statt sie stillschweigend wieder richtig werden zu lassen.
    expect(header).not.toContain("direction");
  });

  const hourlyCopy = [
    viewApp("hourly")?.description ?? "",
    ...(viewApp("hourly")?.features ?? []),
    viewIntro("hourly", "en")!.lead,
    ...viewIntro("hourly", "en")!.groups.flatMap((g) => [g.label, g.text]),
    ...viewFaqItems("hourly", "en").flatMap((f) => [f.q, f.a]),
  ].join(" ").toLowerCase();

  it("no piece of the English hourly copy claims a wind direction", () => {
    expect(hourlyCopy).not.toMatch(/\bdirection\b/);
  });

  it("names the export formats the export menu actually offers", () => {
    // HourlyExportMenu bietet vier Formate; die Copy hat jahrelang nur CSV genannt.
    for (const fmt of ["csv", "json", "xml", "pdf"]) {
      expect(hourlyCopy, `export format ${fmt}`).toContain(fmt);
    }
  });
});

describe("climate copy promises only what the climate view renders", () => {
  const climateCopy = [
    viewApp("climate")?.description ?? "",
    ...(viewApp("climate")?.features ?? []),
    viewIntro("climate", "en")!.lead,
    ...viewIntro("climate", "en")!.groups.flatMap((g) => [g.label, g.text]),
    ...viewFaqItems("climate", "en").flatMap((f) => [f.q, f.a]),
  ].join(" ").toLowerCase();

  it("does not promise monthly HIGH/LOW normals — the chart is a monthly MEAN", () => {
    // lib/climate.ts: monthlyTempNormal = monthlyMeans(...), ein Wert je Monat.
    expect(climateCopy).not.toMatch(/high(s)? and low|normal high|monthly (high|low)/);
  });

  it("does not promise a warmest/coldest/wettest MONTH — the record tiles are single DAYS", () => {
    // components/climate/ClimateView.tsx Records: hist.warmest/coldest/wettest + warmestNight,
    // je eine Kachel mit EINEM Datum.
    expect(climateCopy).not.toMatch(/(warmest|coldest|wettest|rainiest|driest)[^.]{0,20}months?\b/);
  });
});

describe("every view's English copy is the source the locales copy from", () => {
  it("hourly and climate are still registered views", () => {
    // Ein Umbenennen der Schluessel wuerde die beiden Waechter oben lautlos leerlaufen lassen.
    expect(Object.keys(VIEW_SEO)).toEqual(expect.arrayContaining(["hourly", "climate"]));
  });
});
