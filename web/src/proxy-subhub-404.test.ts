import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { NextRequest } from "next/server";
import { proxy, UNKNOWN_SUBHUB_TARGET, UNSUPPORTED_LOCALE_TARGET } from "./proxy";
import { COUNTRY_HUB_VERTICALS } from "@/lib/seo/subhub-vocab";

/**
 * Ein Unterhub-Slug, der nie eine Seite sein kann, muss ein ECHTER 404 sein — nicht ein 200 ohne
 * Inhalt.
 *
 * Gemessen am 04.10.2026 am lokalen Dev-Server, VOR dieser Sonde: `/beach-weather/continent/
 * south-america`, `/event-weather/continent/americas`, `/mountains/continent/americas`,
 * `/airport-weather/country/atlantis` und `/de/best-time-to-visit/continent/oceania` antworteten
 * alle HTTP 200 mit ~200 KB, `NEXT_HTTP_ERROR_FALLBACK;404` im Strom und null `<h1>`. Der
 * `notFound()`-Aufruf im Seitenkoerper liegt unter der loading.tsx-Suspense-Grenze; danach ist der
 * Status nicht mehr aenderbar. Die Pruefung muss also VOR das Streamen, und das heisst: in den
 * Proxy (so auch die Next-Doku zu loading.tsx, Abschnitt „Status Codes").
 */
const req = (path: string) =>
  new NextRequest(`https://weathervio.com${path}`, { headers: { "accept-language": "de" } });

const rewrittenTo = (path: string) => {
  const target = proxy(req(path)).headers.get("x-middleware-rewrite");
  return target ? new URL(target).pathname : null;
};

describe("unknown sub-hub slugs", () => {
  for (const path of [
    // Der Nachbar-Slug aus einer fremden Kontinent-Einteilung — die drei sind nicht deckungsgleich.
    "/beach-weather/continent/south-america",
    "/ski-weather/continent/north-america",
    "/surf-spots/continent/antarctica",
    "/best-time-to-visit/continent/north-america",
    "/event-weather/continent/americas",
    "/mountains/continent/americas",
    // Erfundenes — die Menge, die jeder Scraper beliebig vergroessern kann.
    "/beach-weather/continent/atlantis",
    "/airport-weather/country/atlantis",
    "/mountains/country/atlantis",
    // Die zwei-segmentigen Laender-Hubs — dieselbe Grenze, ein Segment weniger.
    "/country/atlantis",
    "/best-weather/atlantis",
    "/weather-records/atlantis",
    "/severe-weather/atlantis",
  ]) {
    it(`sends ${path} to the 404`, () => {
      expect(rewrittenTo(path)).toBe(UNKNOWN_SUBHUB_TARGET);
      expect(proxy(req(path)).headers.get("location")).toBeNull();
    });
  }

  // Dieselbe Adresse mit Sprachpraefix: `app/(intl)/[lang]/loading.tsx` legt dieselbe Grenze, und
  // die 34 Praefixe vervielfachen die Menge. Gepruefte Adresse war /de/best-time-to-visit/… .
  it("applies behind every language prefix, not only un-prefixed", () => {
    for (const lang of ["de", "fr", "ar", "zh", "ja", "tr"]) {
      expect(rewrittenTo(`/${lang}/beach-weather/continent/south-america`), lang).toBe(UNKNOWN_SUBHUB_TARGET);
      expect(rewrittenTo(`/${lang}/airport-weather/country/atlantis`), lang).toBe(UNKNOWN_SUBHUB_TARGET);
    }
  });

  // Reihenfolge: der redundante englische Praefix wird erst kanonisch (301), die naechste Anfrage
  // trifft dann die Sonde. Ein 404 hier wuerde den 301 verschlucken und zwei Antworten mischen.
  it("lets the redundant /en prefix 301 first", () => {
    const res = proxy(req("/en/beach-weather/continent/south-america"));
    expect(res.status).toBe(301);
    expect(new URL(res.headers.get("location")!).pathname).toBe("/beach-weather/continent/south-america");
  });

  // Und ein unveroeffentlichter Sprachpraefix bleibt der Locale-404, nicht dieser.
  it("leaves an unpublished language prefix to its own 404", () => {
    expect(rewrittenTo("/th/beach-weather/continent/south-america")).toBe(UNSUPPORTED_LOCALE_TARGET);
  });
});

describe("the valid sub-hubs stay untouched", () => {
  for (const path of [
    "/beach-weather/continent/europe",
    "/beach-weather/continent/americas",
    "/ski-weather/continent/asia",
    "/surf-spots/continent/oceania",
    "/best-time-to-visit/continent/africa",
    "/event-weather/continent/south-america",
    "/mountains/continent/antarctica",
    "/beach-weather/country/spain",
    "/mountains/country/nepal",
    "/airport-weather/country/germany",
    // Beide Laender-Schreibweisen: die Seiten nehmen den Intl-Slug, der Ortsspeicher seinen eigenen.
    "/beach-weather/country/turkiye",
    "/beach-weather/country/turkey",
    "/event-weather/country/netherlands",
    "/event-weather/country/the-netherlands",
    // Andere Segmentzahlen und andere Familien gehen die Sonde nichts an.
    "/beach-weather",
    "/beach-weather/tarifa",
    "/weather/germany/berlin",
    "/climate/berlin/future",
    "/country/france",
  ]) {
    it(`does not 404 ${path}`, () => {
      expect(rewrittenTo(path)).not.toBe(UNKNOWN_SUBHUB_TARGET);
    });
  }

  // Die vier Laender-Hubs loesen ueber den Ortsspeicher auf; die Sonde darf nur das Vokabular
  // schneiden, nicht das Mengentor nachbilden. /severe-weather/<land> verlangt zusaetzlich ein
  // MeteoAlarm-Land — ein Land ohne Warndienst bleibt deshalb bei seinem 200 + noindex.
  it("leaves the country hubs' own gate alone", () => {
    for (const view of COUNTRY_HUB_VERTICALS) {
      for (const slug of ["germany", "japan", "brazil", "turkiye", "netherlands"]) {
        expect(rewrittenTo(`/${view}/${slug}`), `${view}/${slug}`).not.toBe(UNKNOWN_SUBHUB_TARGET);
      }
    }
  });

  it("applies behind a language prefix on the country hubs too", () => {
    for (const lang of ["de", "ar", "ja"]) {
      expect(rewrittenTo(`/${lang}/country/atlantis`), lang).toBe(UNKNOWN_SUBHUB_TARGET);
      expect(rewrittenTo(`/${lang}/country/france`), lang).not.toBe(UNKNOWN_SUBHUB_TARGET);
    }
  });

  it("keeps the localized twins reachable too", () => {
    for (const path of ["/de/beach-weather/continent/europe", "/ar/mountains/country/nepal", "/zh/event-weather/continent/asia"]) {
      expect(rewrittenTo(path), path).not.toBe(UNKNOWN_SUBHUB_TARGET);
    }
  });
});

// Das Ziel muss UNGETROFFEN bleiben: [lang] nimmt sein erstes Segment, und nichts unter
// app/(intl)/[lang] darf wie das zweite heissen — ein dynamisches Kind dort machte aus dem 404
// eine Seite. Gleiche Invariante wie bei UNSUPPORTED_LOCALE_TARGET.
describe("the rewrite target", () => {
  it("matches no route", () => {
    const langDir = resolve(dirname(fileURLToPath(import.meta.url)), "app/(intl)/[lang]");
    const children = readdirSync(langDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(children.filter((n) => n.startsWith("[") || n.startsWith("("))).toEqual([]);
    expect(children).not.toContain(UNKNOWN_SUBHUB_TARGET.split("/")[1]);
    expect(children).not.toContain(UNKNOWN_SUBHUB_TARGET.split("/")[2]);
  });

  it("is distinct from the locale 404 so the two causes stay apart in the log", () => {
    expect(UNKNOWN_SUBHUB_TARGET).not.toBe(UNSUPPORTED_LOCALE_TARGET);
  });
});
