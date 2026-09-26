import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CityDistributor } from "./CityDistributor";

// The distributor is a pure SSR server component: it must render a crawlable set of links to the
// existing per-city leaves, in the route language, with the correct /<lang> prefix. We assert the
// leaf URL shapes (hourly variant vs best-time) and localized prefixing.

describe("CityDistributor", () => {
  it("links every city to its /weather/<country>/<city>/hourly leaf (en)", () => {
    const html = renderToStaticMarkup(<CityDistributor lang="en" kind="hourly" />);
    expect(html).toContain('href="/weather/united-states/new-york/hourly"');
    expect(html).toContain('href="/weather/japan/tokyo/hourly"');
    expect(html).toContain("Hourly forecast by city"); // localized heading (EN)
    expect(html).toContain("Europe"); // a region group label
  });

  it("links every city to its /best-time-to-visit/<city> leaf (en)", () => {
    const html = renderToStaticMarkup(<CityDistributor lang="en" kind="travel" />);
    expect(html).toContain('href="/best-time-to-visit/new-york"');
    expect(html).not.toContain("/weather/"); // travel leaves only
  });

  it("fuehrt nur Regionen und Staedte aus dem Betreiberzuschnitt", () => {
    // Zwei Kanten zugleich, und beide muessen hier stehen. (1) Die Reiseansicht richtet sich an
    // Leser, die von hier aus verreisen — ihr Index fuehrt Europa und die beiden Amerikas, die
    // Stundenansicht alle Regionen. (2) Seit 26.09.2026 laeuft BEIDES durch den
    // Betreiberzuschnitt (lib/seo/suggest-scope): Westeuropa, GB, USA, Kanada, Japan, keine
    // chinesischen Ziele. Aus Suedamerika bleibt damit nichts, aus Asien nur Japan.
    //
    // Die positive Haelfte steht dabei, weil die negative allein nichts beweist: ein Test, der
    // nur das Fehlen prueft, ist auch dann gruen, wenn der Baustein gar nichts mehr rendert.
    const reise = renderToStaticMarkup(<CityDistributor lang="en" kind="travel" />);
    expect(reise).toContain("Europe");
    expect(reise).toContain('href="/best-time-to-visit/london"');
    expect(reise).toContain('href="/best-time-to-visit/toronto"');
    expect(reise).not.toContain("/best-time-to-visit/sao-paulo"); // Suedamerika faellt ganz weg
    expect(reise).not.toContain("/best-time-to-visit/mexico-city");
    expect(reise).not.toContain("/best-time-to-visit/tokyo"); // Asien fuehrt die Reiseansicht nicht
    expect(reise).not.toContain("/best-time-to-visit/sydney");

    const stunde = renderToStaticMarkup(<CityDistributor lang="en" kind="hourly" />);
    expect(stunde).toContain('href="/weather/japan/tokyo/hourly"');
    expect(stunde).toContain('href="/weather/japan/osaka/hourly"');
    for (const leaf of [
      "/weather/china/shanghai/hourly",
      "/weather/india/mumbai/hourly",
      "/weather/australia/sydney/hourly",
      "/weather/egypt/cairo/hourly",
      "/weather/mexico/mexico-city/hourly",
    ]) {
      expect(stunde, leaf).not.toContain(leaf);
    }
  });

  it("prefixes leaf URLs with /<lang> for a localized route", () => {
    const html = renderToStaticMarkup(<CityDistributor lang="de" kind="hourly" />);
    expect(html).toContain('href="/de/weather/united-states/new-york/hourly"');
  });

  it("marks RTL direction for Arabic", () => {
    const html = renderToStaticMarkup(<CityDistributor lang="ar" kind="travel" />);
    expect(html).toContain('dir="rtl"');
  });
});
