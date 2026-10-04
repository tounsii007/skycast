import { describe, expect, it } from "vitest";
import { weekdayShortInPhrase } from "./weekday-in-phrase";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

const DO = new Date(2026, 0, 8); // ein Donnerstag
const alone = (l: string, d = DO) => new Intl.DateTimeFormat(l, { weekday: "short" }).format(d);

describe("der abgekuerzte Wochentag in Satzstellung", () => {
  it("aendert in LETTISCH die Grossschreibung — in allen sieben Tagen", () => {
    for (let day = 5; day <= 11; day++) {
      const d = new Date(2026, 0, day);
      const was = alone("lv", d);
      const now = weekdayShortInPhrase(d, "lv");
      expect(now, `lv ${was}`).toBe(was.charAt(0).toLowerCase() + was.slice(1));
      expect(now).not.toBe(was); // alle sieben beginnen alleinstehend gross
    }
  });

  it("laesst die uebrigen 33 Sprachen unberuehrt", () => {
    const changed = ["en", ...SEO_LANGS]
      .filter((l) => l !== "lv")
      .filter((l) => weekdayShortInPhrase(DO, l) !== alone(l))
      .map((l) => `${l}: ${alone(l)} -> ${weekdayShortInPhrase(DO, l)}`);
    expect(changed, `unerwartet geaendert:\n  ${changed.join("\n  ")}`).toEqual([]);
  });

  it("uebernimmt NICHT die Zeichensetzung der Datumsform", () => {
    // Deutsch ist der Gegenfall, der die Regel begrenzt: die Datumsform ist „Do." MIT Punkt,
    // und der gehoert nicht in ein Etikett, das ohne Datum steht.
    const inDate = new Intl.DateTimeFormat("de", { weekday: "short", day: "numeric" })
      .formatToParts(DO)
      .find((p) => p.type === "weekday")?.value;
    expect(inDate, "ICU muesste fuer de im Datum einen Punkt anhaengen").toBe("Do.");
    expect(weekdayShortInPhrase(DO, "de")).toBe("Do");
  });

  it("die drei Chip-Ansichten benutzen den Helfer, nicht den rohen Formatierer", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    for (const f of ["ForecastConfidence.tsx", "FireWeather.tsx", "SurfSpotView.tsx"]) {
      const src = readFileSync(join(process.cwd(), "src", "components", "seo", f), "utf8");
      const line = src.split(/\r?\n/).find((l) => l.includes("const wd = ("));
      expect(line, `${f}: kein wd-Formatierer gefunden`).toBeTruthy();
      expect(line, `${f}: ${line?.trim()}`).toContain("weekdayShortInPhrase");
    }
  });
});
