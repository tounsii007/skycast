/**
 * RATSCHE: Kein fest verdrahteter Link zeigt auf eine URL, die umleitet.
 *
 * WARUM ES DIESE DATEI GIBT. Am 08.09.2026 wurde der ganze Bestand darauf vermessen, ob
 * irgendwo eine 301-Quelle verlinkt oder in die Sitemap eingetragen wird. Ergebnis:
 *
 *   407.337 ausgelieferte Sitemap-URLs gegen 2.356 Umleitungsquellen   ->   0 Treffer
 *   246 von 246 Laender-Slugs der cities-Sitemap                       ->   alle 200
 *   456 Sitemap-URLs quer durch alle 127 Chunks, live geholt           ->   0 nicht-200
 *   1.683 interne <a href> auf zehn reprraesentativen Seiten           ->   0 nicht-200
 *
 * Es gab also nichts zu entfernen. Was es gab, war eine ungeschuetzte Flanke:
 * `canonical-country-slugs.test.ts` bewacht GENAU ZWEI Dateien (SeoFooter.tsx,
 * internal-links.ts). Fest verdrahtete Orts- und Laenderlinks stehen aber in VIER, und die
 * Gewichte liegen nicht dort, wo die alte Ratsche hinsieht:
 *
 *   components/seo/SeoFooter.tsx        44 Links   bewacht
 *   lib/seo/surf-coverage-data.ts    1.344 Links   NICHT bewacht
 *   components/seo/OktoberfestView.tsx     1 Link  NICHT bewacht
 *   lib/seo/events.ts                      1 Link  NICHT bewacht
 *
 * Die 1.344 Orts-Paare in surf-coverage-data.ts sind der Punkt: sie sind von Hand gepflegt, sie
 * zeigen jedes auf eine /weather-URL, und keines von ihnen ist je gegen die 2.356
 * Umleitungsquellen gehalten worden. Der Befund von damals — der Fusszeilen-Link auf
 * /weather/turkey/istanbul, der auf jeder Seite stand und sich selbst wegkanonisierte — konnte
 * dort jederzeit wiederkehren, ohne dass etwas rot geworden waere.
 *
 * (Die Zahl VIER gilt NACH dem Kommentarschnitt. Roh gezaehlt sind es zwoelf Dateien — acht
 * davon nennen die alten Slugs nur in Prosa. Wer hier ohne den Schnitt misst, bekommt eine
 * dreifach zu grosse Flanke gemeldet und jagt Gespenster.)
 *
 * Diese Datei bewacht alle vier. Sie prueft zwei Klassen in einem Durchgang:
 *
 *   1. LAENDER: der Speicher indexiert ~30 Laender unter einem anderen englischen Namen als
 *      Intl (turkey/turkiye, the-netherlands/netherlands, ivory-coast/cote-divoire,
 *      hong-kong/hong-kong-sar-china). Beide Formen antworten 200 — deshalb faellt es nie auf —
 *      aber die Speicherform kanonisiert auf die Intl-Form. Ein Link darauf verschenkt
 *      Crawl-Budget an eine URL, die die Seite selbst verleugnet.
 *
 *   2. ORTE: `generated/slug-redirects.ts` haelt 2.356 Ortsslugs, die der Proxy mit 301
 *      umleitet. Ein fest verdrahteter Link auf so einen Slug ist eine Umleitung im Bestand.
 *
 * KOMMENTARE WERDEN VORHER ENTFERNT, und das ist nicht kosmetisch: der erste Anlauf dieser
 * Pruefung meldete drei Treffer (country-canonical.ts, resolve-city-server.ts, view-path.ts).
 * Alle drei waren Prosa — ausgerechnet die Dateien, die den Alias-Apparat BESCHREIBEN, nennen
 * die alten Slugs am haeufigsten. Ohne den Schnitt haette die Ratsche entweder drei falsche
 * Befunde gemeldet oder man haette sie mit einer Ausnahmeliste stumpf gemacht.
 */
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { countrySlugFromCode } from "@/lib/slug";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { SLUG_REDIRECTS } from "@/generated/slug-redirects";

const SRC = join(__dirname, "..", "..");

/** Jede Quelldatei unter web/src ausser Tests und Erzeugtem. */
function sources(dir = SRC, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) {
      if (e !== "node_modules" && e !== "generated") sources(p, out);
    } else if ((e.endsWith(".ts") || e.endsWith(".tsx")) && !e.includes(".test.")) {
      out.push(p);
    }
  }
  return out;
}

/**
 * Kommentare entfernen, Zeichenketten behalten.
 *
 * `//` wird NUR als Zeilenkommentar behandelt, wenn kein `:` davor steht — sonst zerschneidet
 * die Regel jedes `https://` in einem Literal und die Pruefung wird blind fuer genau die Links,
 * die sie sucht.
 */
export function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:])\/\/[^\n]*/g, "$1");
}

/** Die kanonische (Intl-)Form jedes Laender-Slugs. */
const CANONICAL = new Set(
  COUNTRIES_STATIC.map((c) => countrySlugFromCode(c.cc)).filter(Boolean) as string[],
);
/** Die Speicherformen, die davon abweichen — das sind die verbotenen Link-Segmente. */
const STORE_ONLY = new Set(
  COUNTRIES_STATIC.map((c) => c.slug).filter((s) => !CANONICAL.has(s)),
);

/** Ortsseiten-Routen, deren ZWEITES Segment ein Land ist. */
const PLACE_VIEWS = [
  "weather", "rain-nowcast", "uv-index", "solar-weather", "air-quality", "fire-weather",
  "flood-risk", "heat-stress", "farming-weather", "outdoor-weather", "long-range-forecast",
  "weather-history", "faq", "mountain-weather", "river-weather", "wind-energy",
].join("|");

const LINK_PLACE = new RegExp(`["'\`]/(?:${PLACE_VIEWS})/([a-z0-9-]+)/([a-z0-9-]+)`, "g");
const LINK_HUB = new RegExp(`["'\`]/(?:country|${PLACE_VIEWS})/([a-z0-9-]+)["'\`]`, "g");

interface Hit { file: string; text: string }

function scan(): { country: Hit[]; place: Hit[]; files: number; withLinks: number; checked: number } {
  const country: Hit[] = [];
  const place: Hit[] = [];
  let withLinks = 0;
  let checked = 0;
  const files = sources();
  for (const f of files) {
    const code = stripComments(readFileSync(f, "utf8"));
    const rel = f.slice(SRC.length + 1).replace(/\\/g, "/");
    let seen = false;
    for (const m of code.matchAll(LINK_PLACE)) {
      seen = true;
      checked++;
      if (STORE_ONLY.has(m[1])) country.push({ file: rel, text: `${m[1]}/${m[2]}` });
      if (SLUG_REDIRECTS.has(`${m[1]}/${m[2]}`)) place.push({ file: rel, text: `${m[1]}/${m[2]}` });
    }
    for (const m of code.matchAll(LINK_HUB)) {
      seen = true;
      checked++;
      if (STORE_ONLY.has(m[1])) country.push({ file: rel, text: m[1] });
    }
    if (seen) withLinks++;
  }
  return { country, place, files: files.length, withLinks, checked };
}

describe("die Pruefung selbst", () => {
  it("die kanonische Menge ist abgeleitet, nicht leer", () => {
    expect(CANONICAL.size).toBeGreaterThan(200);
    expect(CANONICAL.has("turkiye")).toBe(true);
    expect(CANONICAL.has("turkey")).toBe(false);
    expect(STORE_ONLY.has("turkey")).toBe(true);
    expect(STORE_ONLY.has("the-netherlands")).toBe(true);
  });

  it("die Umleitungstabelle ist geladen", () => {
    expect(SLUG_REDIRECTS.size).toBeGreaterThan(2_000);
  });

  it("der Kommentarschnitt trifft Kommentare und laesst Zeichenketten stehen", () => {
    // Das ist die Zusicherung, ohne die alles andere hier wertlos ist.
    expect(stripComments('// href="/weather/turkey/istanbul"\nconst a = 1;')).not.toContain("turkey");
    expect(stripComments('/* /weather/turkey/x */ const b = 2;')).not.toContain("turkey");
    expect(stripComments('const u = "/weather/turkiye/istanbul";')).toContain("turkiye");
    expect(stripComments('const u = "https://weathervio.com/weather/turkiye/x";')).toContain("turkiye");
  });

  it("sie sieht mehr als die zwei Dateien der alten Ratsche", () => {
    const { withLinks, checked } = scan();
    expect(withLinks, "kein fest verdrahteter Ortslink mehr gefunden — greift die Regex noch?")
      .toBeGreaterThanOrEqual(4);
    // Die Deckung ist der Sinn der Datei, also wird sie gemessen und nicht behauptet:
    // surf-coverage-data.ts allein stellt ueber tausend Paare, die vorher niemand ansah.
    expect(checked, "die Zahl gepruefter Link-Paare ist eingebrochen").toBeGreaterThanOrEqual(1_300);
  });
});

describe("kein fest verdrahteter Link zeigt auf eine Umleitung", () => {
  it("nirgends in web/src steht ein Laender-Slug in der SPEICHER-Form", () => {
    const { country } = scan();
    const msg = country.map((h) => `${h.file}: ${h.text}`).join(" · ");
    expect(country, `nicht kanonische Laenderslugs in Links: ${msg}`).toEqual([]);
  });

  it("und kein Ortsslug, den der Proxy mit 301 umleitet", () => {
    const { place } = scan();
    const msg = place.map((h) => `${h.file}: ${h.text}`).join(" · ");
    expect(place, `verlinkte Umleitungsquellen: ${msg}`).toEqual([]);
  });
});
