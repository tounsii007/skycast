import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";
import { describe, it, expect } from "vitest";
import { fmtNum } from "@/lib/units";
import { BCP47 } from "@/lib/seo/i18n-seo";
import { signed, oneDp, round, pctStr } from "@/lib/seo/climate-change-content";

/**
 * DAS DEZIMALTRENNZEICHEN GEHOERT DER SPRACHE.
 *
 * `toFixed(n)` schreibt IMMER einen Punkt. 28 der 34 Sprachen schreiben ein Komma — gemessen
 * nicht geraten, siehe den Intl-Abgleich unten. Ein interpolierter `toFixed`-Wert, hinter dem
 * eine Einheit steht, ist damit ein Anzeigewert in der falschen Schreibweise.
 *
 * Gefunden am 03.10.2026 auf den Strandseiten (14 Zahlen je Seite x 28 Sprachen = 392 Stellen,
 * behoben in v1.36.33). Die Vermessung der ganzen App brachte danach zwei Klassen zu Tage:
 *
 *   KLASSE 1 — der Wert steht direkt vor seiner Einheit. Vier Stellen, am gerenderten Text
 *   gemessen: "0.1 mm" im Stundenstreifen und "0.0 mm" in der Zehn-Tage-Karte (je genau
 *   einmal in jeder der 28 Komma-Sprachen = 56 Stellen auf der Startseite), dazu "10.4 °C"
 *   im Streifen-Tooltip und in der sr-only-Tabelle der Klimaseiten.
 *
 *   KLASSE 2 — der Wert geht durch einen benannten Modul-Helfer, und die Einheit kommt erst
 *   an der AUFRUFSTELLE dahinter (`${signed(x)}${unit}`). Genau so blieb der Klima-Block
 *   unsichtbar: drei Kopien eines `signed()` in ChangeUI.tsx, ClimateRiskProfile.tsx und
 *   climate-change-content.ts, zusammen 68 Aufrufstellen — und die letzte baut ueber
 *   `buildContent` den Lead, den Kontextabsatz und die FAQ, die als FAQPage-Markup in die
 *   strukturierten Daten wandert. Ein Regex fuer Klasse 1 findet davon NICHTS.
 *
 * Darum pruefen hier drei Tore, nicht eins: das Muster (Klasse 1), der Bestand der
 * Modul-Formatierer als Ratsche (Klasse 2) und das VERHALTEN der Helfer in allen 34 Sprachen.
 *
 * KEIN Befund und bewusst nicht erfasst: SVG-Pfadkoordinaten und Diagramm-Geometrie,
 * CSS-Werte (Animationsdauern, Gradient-Offsets, rgba-Alpha), Cache-Schluessel aus lat/lon,
 * API-Parameter und die CSV-Ausfuhr (ein Dezimalkomma neben dem Feldtrenner waere dort ein
 * echter Fehler). Die Betreiber-Dashboards unter app/api/ sind englisch und MUESSEN den
 * Punkt tragen.
 */
const SRC = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Einheiten, die eine Zahl zu einem Anzeigewert machen. */
const EINHEIT = String.raw`(?:°C|°F|°|%|mm|cm|km\/h|km|m\/s|hPa|kn|mph|kt|m|s|h|d)\b`;

/**
 * Klasse 1: ein interpolierter `toFixed`-Wert, auf den — getrennt durch GENAU EIN
 * Leerzeichen (auch NBSP oder Thin Space) — eine Einheit folgt.
 *
 * Das Leerzeichen ist der Unterscheider, und er ist gemessen: Anzeigewerte schreiben
 * "0.2 m", "30.1 °C", "12 mm", waehrend CSS- und URL-Werte ihre Einheit ANKLEBEN
 * ("1.4s", "100%", "%20"). Ohne diese Bedingung fing das Muster die Animationsdauern in
 * NewsScene.tsx, die Gradient-Offsets in NextHoursCurve.tsx und das URL-kodierte
 * Leerzeichen in warnings/sources/dwd.ts mit — vier Fehlalarme fuer vier echte Befunde.
 */
const KLASSE1 = new RegExp(String.raw`\$\{[^}]*\.toFixed\s*\([^}]*\}[   ]` + EINHEIT);

/**
 * Klasse 2: ein Modul-Helfer, der eine Zahl per `toFixed` zu einer Zeichenkette macht.
 * Jeder neue davon muss hier begruendet werden — das ist die Ratsche.
 */
const KLASSE2 = /(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[\w$]+)\s*(?::\s*[^=]+)?=>[^\n]*\.toFixed\s*\(/g;

/**
 * Der gemessene Bestand vom 03.10.2026, nach der Korrektur: 15 Helfer, und KEINER davon ist
 * ein Anzeigewert. Datei:Name, damit ein gleichnamiger Helfer in einer NEUEN Datei auffaellt.
 */
const KLASSE2_ERLAUBT = new Set([
  // Cache-/Dedup-Schluessel aus lat/lon. Ein Komma darin waere ein FEHLER: der Schluessel
  // trennt seine beiden Felder selbst mit einem Komma.
  "components/dashboard/CitySurroundings.tsx:coordKey",
  "components/dashboard/WorldMetros.tsx:coordKey",
  "components/seo/SeoWorldStrip.tsx:coordKey",
  "components/shell/Sidebar.tsx:coordKey",
  "lib/seo/air-cached.ts:airExtKey",
  "lib/seo/air-cached.ts:airHistoryKey",
  "lib/seo/air-cached.ts:forecastKey",
  // CSS-Werte. `dur`/`delay` ergeben "2.3s", `precipColor` ein rgba-Alpha — CSS kennt nur
  // den Punkt, ein Komma macht die Deklaration ungueltig.
  "components/seo/NewsScene.tsx:dur",
  "components/seo/NewsScene.tsx:delay",
  "components/seo/VariantCharts.tsx:precipColor",
  // `calc(8px + 27.3% - 4.36px)` — eine CSS-Laengenangabe. Kam am 03.10.2026 mit dem Merge
  // herein und wurde von dieser Ratsche beim ERSTEN Lauf gemeldet; genau dafuer ist sie da.
  "components/seo/CompareView.tsx:monthX",
  // SVG-Geometrie: Pfad- und Punktkoordinaten. Dasselbe Argument wie bei CSS.
  "components/seo/SolarDayCurve.tsx:line",
  "components/seo/SurfTideCurve.tsx:f",
  "components/seo/SurfWindDial.tsx:f",
  "components/seo/flood-charts.tsx:line",
  // Rundung, keine Formatierung: `parseFloat(v.toFixed(1))` holt ein gerundetes -0.0 auf 0
  // zurueck; die Ausgabe laeuft danach durch fmtNum. Siehe v1.36.33.
  "components/seo/SeaTideChart.tsx:signedMeters",
]);

/** app/api/ sind die englischen Betreiber-Dashboards — dort ist der Punkt richtig. */
const AUSSER_PFAD = ["app/api/", "app\\api\\"];

function dateien(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      dateien(p, out);
    } else if ((p.endsWith(".ts") || p.endsWith(".tsx")) && !p.includes(".test.")) {
      out.push(p);
    }
  }
  return out;
}

const rel = (p: string) => relative(SRC, p).replace(/\\/g, "/");

describe("Dezimaltrennzeichen", () => {
  const alle = dateien(SRC);

  it("findet den Quelltext ueberhaupt, damit ein leerer Scan nicht still durchgeht", () => {
    expect(alle.length).toBeGreaterThan(300);
  });

  it("das Muster der Klasse 1 greift ueberhaupt — eine erfundene Zeile wird erkannt", () => {
    // Eine Sonde, die nichts findet, beweist nichts, solange sie nicht an einem echten
    // Beispiel gezeigt hat, dass sie greifen KANN. Das hier ist die Zeile, die am
    // 03.10.2026 in HourlyStrip.tsx stand.
    expect(KLASSE1.test("caption={`${sh.precipitation.toFixed(1)} mm`}")).toBe(true);
    expect(KLASSE1.test("value: `${s.temp.toFixed(1)} °C`,")).toBe(true);
    // Und die vier Fehlalarme, die sie NICHT greifen darf.
    expect(KLASSE1.test('const dur = (i) => `${(s.period / 6).toFixed(1)}s`;')).toBe(false);
    expect(KLASSE1.test('offset={`${((i / n) * 100).toFixed(2)}%`}')).toBe(false);
    expect(KLASSE1.test("`POINT(${ctx.lon.toFixed(4)}%20${ctx.lat.toFixed(4)})`")).toBe(false);
    expect(KLASSE1.test("`${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`")).toBe(false);
  });

  it("das Muster der Klasse 2 greift ueberhaupt — die drei echten Helfer werden erkannt", () => {
    // Wortwoertlich die Zeilen, die bis v1.36.60 in ChangeUI.tsx, ClimateRiskProfile.tsx und
    // climate-change-content.ts standen. Sie sind der Grund, dass es diese zweite Regel gibt:
    // Klasse 1 fand sie nicht, weil die Einheit erst an der Aufrufstelle folgte.
    const echte = [
      'export const signed = (v: number, digits = 1): string => `${v > 0 ? "+" : ""}${Math.abs(v).toFixed(digits)}`;',
      'const signed = (n: number, digits = 0) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toFixed(digits)}`;',
      "export const oneDp = (v: number): string => v.toFixed(1);",
      "const num1 = (v: number): string => (Math.abs(v) >= 10 ? Math.round(v).toString() : v.toFixed(1));",
    ];
    for (const zeile of echte) {
      expect([...`\n${zeile}`.matchAll(KLASSE2)].length, zeile.slice(0, 50)).toBe(1);
    }
  });

  it("kein interpolierter toFixed-Wert steht vor einer Einheit — dafuer gibt es fmtNum", () => {
    const treffer: string[] = [];
    for (const p of alle) {
      const r = rel(p);
      if (AUSSER_PFAD.some((a) => r.includes(a))) continue;
      readFileSync(p, "utf8").split("\n").forEach((line, i) => {
        const t = line.trim();
        if (t.startsWith("//") || t.startsWith("*")) return;
        if (KLASSE1.test(line)) treffer.push(`${r}:${i + 1}  ${t.slice(0, 110)}`);
      });
    }
    expect(treffer).toEqual([]);
  });

  it("kein NEUER Modul-Formatierer mit toFixed — jeder braucht ein Urteil", () => {
    const neu: string[] = [];
    for (const p of alle) {
      const r = rel(p);
      const src = readFileSync(p, "utf8");
      for (const m of src.matchAll(KLASSE2)) {
        const key = `${r}:${m[1]}`;
        if (!KLASSE2_ERLAUBT.has(key)) neu.push(key);
      }
    }
    expect(neu).toEqual([]);
  });

  it("die Ausnahmeliste ist nicht verwaist — jeder Eintrag steht noch im Quelltext", () => {
    // Sonst verrottet die Ratsche: ein Eintrag fuer eine geloeschte Datei nimmt stillschweigend
    // einen gleichnamigen Helfer mit, der spaeter irgendwo neu entsteht.
    const vorhanden = new Set<string>();
    for (const p of alle) {
      const r = rel(p);
      for (const m of readFileSync(p, "utf8").matchAll(KLASSE2)) vorhanden.add(`${r}:${m[1]}`);
    }
    expect([...KLASSE2_ERLAUBT].filter((k) => !vorhanden.has(k))).toEqual([]);
  });
});

describe("Dezimaltrennzeichen: das Verhalten der Helfer", () => {
  const LANGS = Object.keys(BCP47);

  // GEMESSEN, nicht geraten: Intl sagt, welche Sprache ein Komma schreibt. Die Zahl 28 im
  // Auftrag stammt aus derselben Quelle und ist damit unabhaengig bestaetigt.
  const komma = LANGS.filter((l) =>
    new Intl.NumberFormat(BCP47[l as keyof typeof BCP47], { minimumFractionDigits: 1 }).format(1.1).includes(","),
  );

  it("28 der 34 Sprachen schreiben ein Dezimalkomma", () => {
    expect(LANGS.length).toBe(34);
    expect(komma.length).toBe(28);
  });

  it.each(komma)("%s: fmtNum schreibt das Komma", (lang) => {
    const s = fmtNum(1.8, BCP47[lang as keyof typeof BCP47], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    expect(s).toBe("1,8");
  });

  it.each(komma)("%s: signed / oneDp schreiben das Komma, das Vorzeichen bleibt typografisch", (lang) => {
    // Das Minus ist U+2212, nicht der ASCII-Bindestrich — handgesetzt, weil Intl es nicht
    // ueberall so liefert. Lokalisiert wird nur der absolute Wert.
    expect(signed(lang, 1.8, 1)).toBe("+1,8");
    expect(signed(lang, -1.8, 1)).toBe("−1,8");
    // Die Null traegt KEIN Vorzeichen — "0,0 °C Aenderung" ist eine Aussage, "+0,0" waere
    // eine ueber die Richtung einer Aenderung, die es nicht gibt. (Die gleichnamige Fassung
    // in ClimateRiskProfile.tsx setzt bei >= 0 ein Plus; das ist dort gewollt, weil sie die
    // Erwaermung beschreibt, die in diesem Datensatz nie negativ ist.)
    expect(signed(lang, 0, 1)).toBe("0,0");
    expect(oneDp(lang, 10.4)).toBe("10,4");
    expect(pctStr(lang, -7)).toBe("−7 %");
    // `round` hat keine Nachkommastelle — und darf auch keinen Gruppentrenner erfinden.
    expect(round(lang, 1234.6)).toBe("1235");
  });

  it.each(LANGS.filter((l) => !komma.includes(l)))("%s: bleibt beim Punkt", (lang) => {
    expect(oneDp(lang, 10.4)).toBe("10.4");
  });

  it("ar und fa bleiben bei lateinischen Ziffern", () => {
    // Produktentscheidung, siehe locale-digit-policy.guard.test.ts. Ein indisch-arabisches
    // ٠١٢ waere hier die einzige Ausnahme auf einer sonst lateinischen Seite.
    for (const lang of ["ar", "fa"]) {
      expect(oneDp(lang, 10.4)).toMatch(/^[0-9]+[.,][0-9]$/);
    }
  });
});
