import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";

/**
 * Diese Zusagen sind der Grund, warum die Hub-Seiten wieder EINE Form haben.
 *
 * Sie sind bewusst als Test festgenagelt, denn der Rueckfall ist optisch unauffaellig: ein
 * Suchfeld, das jemand wieder von Hand schreibt, sieht genauso aus — bis ein iPhone daran
 * heranzoomt (v1.34.77), bis es keine Suchtastatur hat (v1.34.78) oder bis seine Lupe Klicks
 * abfaengt (v1.34.81). Jede dieser drei Korrekturen musste zehnmal gemacht werden; die naechste
 * soll es einmal.
 */
// fileURLToPath, nicht .pathname: unter Windows liefert .pathname "/C:/…", und join() macht
// daraus "\C:\…" — ein Pfad relativ zum aktuellen Laufwerk, also "C:\C:\…" (ENOENT beim
// Einsammeln, noch vor dem ersten it()). Die Zusagen hier liefen deshalb nie auf Windows.
const UI = fileURLToPath(new URL("./", import.meta.url));
const SEO = join(UI, "../seo");
const read = (p: string) => readFileSync(p, "utf8");
const seoSources = readdirSync(SEO)
  .filter((f) => f.endsWith(".tsx") && !f.endsWith(".test.tsx"))
  .map((f) => ({ name: f, src: read(join(SEO, f)) }));

describe("SearchField — das eine Suchfeld der Verzeichnisseiten", () => {
  const src = read(join(UI, "SearchField.tsx"));

  it("ist ein Suchfeld, kein Textfeld", () => {
    // Ohne type="search" gibt es keine Suchtastatur, kein Loeschkreuz, und die Autokorrektur
    // schreibt Ortsnamen um.
    expect(src).toContain('type="search"');
    expect(src).toContain('enterKeyHint="search"');
    expect(src).toContain('autoCorrect="off"');
    expect(src).toContain('autoCapitalize="off"');
  });

  it("traegt 16 px Schrift", () => {
    // Weniger, und ein iPhone zoomt beim Fokus die ganze Seite heran — der Viewport dieser App
    // setzt bewusst kein maximum-scale (lib/seo/root-metadata).
    expect(src).toContain("text-base");
    expect(src).not.toMatch(/className="[^"]*\btext-sm\b[^"]*"/);
  });

  it("laesst Klicks auf die Lupe durch", () => {
    // Man tippt auf das Symbol. Ohne diese Regel ist es eine tote Flaeche im Suchfeld.
    expect(src).toContain("pointer-events-none");
  });

  it("wird von JEDER Verzeichnisansicht benutzt, statt neu geschrieben zu werden", () => {
    // Ein eigenes <input> mit placeholder in einer seo-Ansicht ist der Rueckfall, den dieser
    // Test verhindert. Ausgenommen: Felder, die keine Ortssuche sind.
    const AUSNAHMEN = new Set(["CityPicker.tsx", "CityRadarMapCanvas.tsx", "WeatherWidgetBuilder.tsx", "SearchView.tsx", "CountryCities.tsx", "RegionCities.tsx"]);
    const eigene = seoSources
      .filter((f) => !AUSNAHMEN.has(f.name))
      .filter((f) => /<input[\s\S]{0,400}?placeholder=/.test(f.src))
      .map((f) => f.name);
    expect(eigene, `eigenes Suchfeld statt SearchField: ${eigene.join(", ")}`).toEqual([]);
  });
});

describe("LetterBar — die eine A-Z-Leiste", () => {
  const src = read(join(UI, "LetterBar.tsx"));

  it("aendert beim Ueberfahren wirklich ihren Hintergrund", () => {
    // `bg-veil … hover:bg-veil` war die Regel auf zwei von drei Hubs: die Flaeche ist bereits
    // bg-veil, die Taste reagierte also nicht.
    expect(src).toContain("hover:bg-veil-strong");
    expect(src).not.toMatch(/hover:bg-veil(?!-strong)/);
  });

  it("schreibt die Polsterung nur EINMAL je Taste", () => {
    // px-2 UND px-2.5 an einem Element liessen die Reihenfolge im Stylesheet entscheiden.
    const base = src.match(/const base = "([^"]*)"/)?.[1] ?? "";
    expect(base).not.toMatch(/\bpx-/);
  });
});

describe("RegionExplore — ein Abschnitt fuer fuenf Hubs", () => {
  const src = read(join(UI, "RegionExplore.tsx"));

  it("benutzt die Flaggen-Medaille aus globals.css", () => {
    // Die ausgeschriebene Kette war an drei von fuenf Stellen ohne die Hover-Regel kopiert.
    expect(src).toContain("flag-dot");
  });

  it("bleibt server- UND clientfaehig", () => {
    // Zwei der fuenf Hubs sind Server-Komponenten. Ein "use client" hier zieht sie in den
    // Client-Bundle; eine Funktion als Requisite kaeme gar nicht erst ueber die Grenze.
    expect(src.trimStart().startsWith('"use client"')).toBe(false);
    expect(src).not.toMatch(/Href: \(slug: string\) => string/);
  });

  it("zeichnet keine Ueberschrift ueber nichts", () => {
    expect(src).toContain("if (continents.length === 0 && countries.length === 0) return null;");
  });
});
