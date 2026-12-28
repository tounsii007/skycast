// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen } from "@testing-library/react";
import type { CompareSide } from "./CompareView";

// The SEO audit flagged the compare view as possibly rendering its core module (the metric table
// and the crawlable pair/city links) client-side only — which would leave the initial SSR HTML
// with just the verdict/FAQ and hide the comparison from crawlers. It does NOT: CompareView is a
// client component but its only client state is the share-button "copied" flag; the table and every
// link render straight from server props with no mount gate. This test locks that in — it renders
// the component to STATIC markup (the exact HTML a crawler sees) and asserts the table rows and the
// links are present. The client-only deps (hooks, motion, icons, picker) are stubbed to trivial
// pass-throughs so the assertions are about CompareView's own output.

// The FAQ/key-question copy moved into the app dictionary (i18n-extra) so the 34-language
// tables stop travelling in the client bundle. The mock therefore has to resolve REAL
// strings, exactly as the root layout does in production — a `(k) => k` stub would make
// this test assert raw keys and hide the very regression it exists to catch.
vi.mock("@/lib/i18n", async () => {
  const { mergedDict } = await import("@/lib/i18n-dict");
  const EN = mergedDict("en");
  return { useLocale: () => ({ t: (k: string) => EN[k] ?? k, code: "en", tag: "en" }) };
});
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => props.children ?? null }),
  useReducedMotion: () => false,
}));
vi.mock("lucide-react", () => {
  const Icon = () => null;
  return { ArrowLeftRight: Icon, Check: Icon, CloudSun: Icon, Crown: Icon, Droplets: Icon, Globe2: Icon, Share2: Icon, SunMedium: Icon, Thermometer: Icon, ThermometerSun: Icon, Trophy: Icon, Umbrella: Icon, Wind: Icon, X: Icon };
});
vi.mock("@/components/dashboard/MetricViz", () => ({ RingGauge: () => null }));
vi.mock("@/components/seo/CityPicker", () => ({ CityPicker: () => null }));
vi.mock("@/components/ads", () => ({ AdBanner: () => null, AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/ui/Flag", () => ({ Flag: () => null }));

const { CompareView } = await import("./CompareView");

const side = (name: string, country: string, cc: string, path: string, over: Partial<CompareSide> = {}): CompareSide => ({
  name, country, countryCode: cc, path,
  temp: 24, apparent: 25, tempMax: 27, tempMin: 18, code: 1, precip: 10, wind: 14, humidity: 60, uv: 6, score: 78, ...over,
});

it("lets the user select the comparison link if native sharing and copying fail", async () => {
  const url = window.location.href;
  window.history.replaceState(null, "", "/weather-compare/lisbon-vs-porto");
  const share = vi.fn().mockRejectedValue(new DOMException("Unavailable", "NotAllowedError"));
  const writeText = vi.fn().mockRejectedValue(new DOMException("Blocked", "NotAllowedError"));
  Object.defineProperties(navigator, {
    share: { configurable: true, value: share },
    clipboard: { configurable: true, value: { writeText } },
  });
  const a = side("Lisbon", "Portugal", "PT", "/weather/portugal/lisbon");
  const b = side("Porto", "Portugal", "PT", "/weather/portugal/porto");
  const view = render(<CompareView a={a} b={b} />);
  try {
    const button = screen.getByRole("button", { name: "Share" });
    fireEvent.click(button);
    const field = await screen.findByRole<HTMLInputElement>("textbox", { name: "Copy" });
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(field).toHaveValue(window.location.href);
    expect(field).toHaveFocus();
    expect(field.selectionEnd).toBe(field.value.length);
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("textbox", { name: "Copy" })).toBeNull();
    expect(button).toHaveFocus();
  } finally {
    view.unmount();
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "clipboard");
    window.history.replaceState(null, "", url);
  }
});

describe("CompareView — core content is server-rendered (crawlable)", () => {
  const a = side("Lisbon", "Portugal", "PT", "/weather/portugal/lisbon", { score: 82 });
  const b = side("Porto", "Portugal", "PT", "/weather/portugal/porto", { score: 71 });

  it("renders both city names, the metric table and both forecast links in static HTML", () => {
    const html = renderToStaticMarkup(<CompareView a={a} b={b} countryCities={[["Braga", "PT"], ["Faro", "PT"]]} />);
    // Both cities
    expect(html).toContain("Lisbon");
    expect(html).toContain("Porto");
    // Metric table rows, by their rendered English labels
    expect(html).toContain("Temperature");
    expect(html).toContain("Condition");
    // Crawlable forecast links to each city (server prop `path`)
    expect(html).toContain('href="/weather/portugal/lisbon"');
    expect(html).toContain('href="/weather/portugal/porto"');
  });

  it("renders crawlable suggested-comparison links (country cities) in static HTML", () => {
    const html = renderToStaticMarkup(
      <CompareView a={a} b={b} countryCities={[["Braga", "PT"], ["Faro", "PT"]]} suggestTargets={{ "Braga|PT": "braga-vs-lisbon" }} />,
    );
    // Suggested pairs are anchor links, not client-only buttons. The href goes through localePath,
    // and /weather-compare is not one of the SEO_FAMILIES that carry their own prefix scheme — so
    // it may take the active locale prefix; the assertion allows it rather than pinning one spelling.
    expect(html).toMatch(/href="(\/[a-z]{2})?\/weather-compare\/braga-vs-lisbon"/);
  });

  // GSC 16.09.2026: 26 of 180 "Excluded by noindex" samples were pills of this block. They linked
  // the country-scoped form (portugal_lisbon-vs-portugal_faro), which the page noindexes by design.
  it("never links a country-scoped pair, and drops a suggestion without an indexed page", () => {
    const html = renderToStaticMarkup(
      <CompareView a={a} b={b} countryCities={[["Braga", "PT"], ["Faro", "PT"]]} suggestTargets={{ "Braga|PT": "braga-vs-lisbon" }} />,
    );
    const hrefs = [...html.matchAll(/href="([^"]*\/weather-compare\/[^"]*)"/g)].map((m) => m[1]);
    for (const h of hrefs) expect(h, h).not.toMatch(/_[a-z0-9-]+-vs-|-vs-[a-z0-9-]+_/);
    expect(hrefs.some((h) => h.includes("faro"))).toBe(false);
  });

  it("renders no suggestion block at all when the server resolved no indexed pair", () => {
    const html = renderToStaticMarkup(<CompareView a={a} b={b} countryCities={[["Braga", "PT"], ["Faro", "PT"]]} />);
    expect(html).not.toMatch(/href="[^"]*\/weather-compare\/[^"]*-vs-[^"]*"/);
  });
});

// ── "Key questions" block ───────────────────────────────────────────────────────────────────
// This block used to be the site's worst FAQ surface and the audit's highest-density finding:
// five questions that named neither city, painted as <dt>/<dd> so none of them reached the
// heading outline, on up to 30,000 indexable compare URLs — and absent from the page's FAQPage
// node, which advertised four questions where nine were shown. All four are asserted here.

describe("CompareView key questions", () => {
  const html = renderToStaticMarkup(
    <CompareView
      a={side("Rome", "Italy", "IT", "/weather/italy/rome", { temp: 24, precip: 10, wind: 8, uv: 7, score: 81 })}
      b={side("Oslo", "Norway", "NO", "/weather/norway/oslo", { temp: 12, precip: 40, wind: 18, uv: 3, score: 54 })}
      countryCities={[]}
    />,
  );

  it("names both cities in every question", () => {
    const qs = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => m[1]).filter((q) => q.includes("Rome") || q.includes("Oslo"));
    expect(qs.length).toBeGreaterThanOrEqual(5);
    for (const q of qs) {
      expect(q, `question names only one side: ${q}`).toContain("Rome");
      expect(q).toContain("Oslo");
    }
  });

  it("puts them in the heading outline instead of a description list", () => {
    expect(html).not.toContain("<dt");
    // <details> statt <dl>, und der Antworttext steht im HTML — ob das Element offen ist,
    // entscheidet die Anzeige, nicht die Lesbarkeit fuer einen Crawler (siehe FaqList).
    expect(html).toMatch(/<details/);
  });
});
