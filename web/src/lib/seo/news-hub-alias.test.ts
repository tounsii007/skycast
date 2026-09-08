import { describe, expect, it } from "vitest";
import { canonicalPath, wouldRedirect } from "./canonical-path";
import { ALL_NEWS_SLUGS } from "@/components/seo/WeatherNewsView";

/**
 * /weather-news/weather ist der Hub, kein Thema — und musste ein echter 301 werden.
 *
 * Die Route rief `permanentRedirect()` in ihrer Seitenfunktion auf. Das kann nie ein
 * HTTP-Umzug werden: die Suspense-Grenze aus loading.tsx liegt UEBER der Seite, die Huelle ist
 * schon rausgeschickt, wenn die Seitenfunktion laeuft. Live gemessen am 08.09.2026 in
 * Produktion — /weather-news/weather und die /de-, /es-, /ar-Zwillinge antworteten mit
 * HTTP 200, 145-182 KB und NULL `<h1>`: ein Soft-404 auf 34 Adressen.
 *
 * Dieselbe Ursache wie bei den 90 Flughafen-Umzuegen (v1.24.62), dort schon behoben. Die Regel
 * gehoert deshalb in canonicalPath, wo der Proxy sie VOR jeder Suspense-Grenze anwendet und die
 * Sitemap sie ueber wouldRedirect() sieht.
 */
describe("/weather-news/weather zeigt auf den Hub", () => {
  it("kanonisiert auf den Hub", () => {
    expect(canonicalPath("/weather-news/weather")).toBe("/weather-news");
  });

  it("gilt als Umzug, damit die Sitemap die alte Adresse nicht bewirbt", () => {
    expect(wouldRedirect("/weather-news/weather")).toBe(true);
  });

  it("laesst den Hub selbst in Ruhe — keine Kette", () => {
    expect(canonicalPath("/weather-news")).toBe("/weather-news");
    expect(wouldRedirect("/weather-news")).toBe(false);
  });

  it("ruehrt kein echtes Thema an", () => {
    const echte = ALL_NEWS_SLUGS.filter((s) => s !== "weather");
    expect(echte.length).toBeGreaterThan(400);
    const bewegt = echte.filter((s) => canonicalPath(`/weather-news/${s}`) !== `/weather-news/${s}`);
    expect(bewegt.slice(0, 10)).toEqual([]);
  });

  it("trifft nur den exakten Pfad, nicht ein Thema, das so anfaengt", () => {
    for (const p of ["/weather-news/weather-history", "/weather-news/weatherx", "/weather-newsweather"]) {
      expect(canonicalPath(p), p).toBe(p);
    }
  });
});
