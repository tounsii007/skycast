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

  it("carries three regions on travel and all six on hourly", () => {
    // Die Reiseansicht richtet sich an Leser, die von hier aus verreisen — ihr Index fuehrt
    // Europa und die beiden Amerikas. Die Stundenansicht bleibt vollstaendig: eine stuendliche
    // Vorhersage fuer Tokio ist so gefragt wie eine fuer Paris.
    //
    // Beide Haelften stehen hier, weil die eine ohne die andere nichts beweist: ein Test, der
    // nur das Fehlen prueft, ist auch dann gruen, wenn der Baustein gar nichts mehr rendert.
    const reise = renderToStaticMarkup(<CityDistributor lang="en" kind="travel" />);
    expect(reise).toContain("Europe");
    expect(reise).toContain('href="/best-time-to-visit/sao-paulo"');
    expect(reise).not.toContain("/best-time-to-visit/tokyo");
    expect(reise).not.toContain("/best-time-to-visit/sydney");
    expect(reise).not.toContain("/best-time-to-visit/cairo");

    const stunde = renderToStaticMarkup(<CityDistributor lang="en" kind="hourly" />);
    expect(stunde).toContain('href="/weather/japan/tokyo/hourly"');
    expect(stunde).toContain('href="/weather/australia/sydney/hourly"');
    expect(stunde).toContain('href="/weather/egypt/cairo/hourly"');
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
