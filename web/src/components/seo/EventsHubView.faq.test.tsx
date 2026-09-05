import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { HubCard } from "./EventsHubView";

// The event REGION sub-hubs (/event-weather/continent/{x}, /event-weather/country/{x} and their 33
// localized twins — ~1,300 indexable URLs) shipped with no FAQ at all. Not because the copy was
// missing: because the render path suppressed it. The block was gated on `!regionName`, and the
// region routes are exactly the callers that pass `regionName`.
//
// That is the failure mode a copy gate cannot see. faq-completeness derives its key list from
// i18n-seo-pages, and faq-entity checks the resolved strings — both were green the whole time,
// because the keys did not exist and nothing told them to look. So this test asserts the RENDERED
// output instead: the exact HTML a crawler receives, for both shapes of the component.

vi.mock("@/lib/i18n", () => ({
  useLocale: () => ({ t: (k: string) => k, code: "en", tag: "en" }),
  localeTag: (l: string) => l,
}));
vi.mock("@/components/i18n/RouteDictProvider", () => ({ useRouteDict: () => (k: string) => k }));
vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => props.children ?? null }),
  useReducedMotion: () => false,
}));
vi.mock("lucide-react", () => {
  const Icon = () => null;
  return { CalendarDays: Icon, PartyPopper: Icon, Music: Icon, TreePine: Icon, Sparkles: Icon, Snowflake: Icon, Flag: Icon, Bike: Icon, Footprints: Icon, Trophy: Icon, Waves: Icon, Flame: Icon, Flower2: Icon, Drama: Icon, Goal: Icon, Search: Icon };
});
vi.mock("@/components/ads", () => ({ AdInArticle: () => null, AdMobileBanner: () => null }));
vi.mock("@/components/ui/Flag", () => ({ Flag: () => null }));
vi.mock("@/components/seo/ViewHero", () => ({ ViewHero: () => null }));

const { EventsHubView } = await import("./EventsHubView");

const CARDS: HubCard[] = [
  {
    slug: "oktoberfest", name: "Oktoberfest", city: "Munich", countryCode: "DE", country: "Germany",
    region: "europe", theme: "festival", category: "festivals",
    start: "2026-09-19", end: "2026-10-04", year: 2026, phase: "upcoming", daysUntil: 29,
  },
];

/** The JSON-LD graph the component emits for a region sub-hub. */
function graph(html: string): Array<{ "@type": string; mainEntity?: Array<{ name: string; acceptedAnswer: { text: string } }> }> {
  const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  expect(m, "no JSON-LD script in the rendered region hub").toBeTruthy();
  return JSON.parse(m![1].replace(/\\u003c/g, "<"));
}

describe("EventsHubView region sub-hub", () => {
  const html = renderToStaticMarkup(
    <EventsHubView cards={CARDS} regionName="Bavaria" />,
  );

  it("renders a FAQ (the block used to be suppressed whenever regionName was set)", () => {
    expect(html).toContain("<details");
    expect(html).toContain("Which events in Bavaria are listed here?");
  });

  it("names the region in every question, so 38 region hubs are not one page repeated", () => {
    const questions = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => m[1]);
    expect(questions.length).toBe(3);
    for (const q of questions) expect(q, `question without the region: ${q}`).toContain("Bavaria");
  });

  it("serves the answers in the HTML, not behind a click or a mount effect", () => {
    // Seit v1.25.29 stehen die <details> ZU. Das aendert nichts an dem, was dieser Test
    // schuetzt: ein geschlossenes <details> traegt seinen Text im HTML, also liest ihn auch
    // ein Crawler, der kein JavaScript ausfuehrt. Was verboten bleibt, ist der Text, der erst
    // durch einen Klick oder einen Mount-Effekt ENTSTEHT — deshalb wird hier der Antwortsatz
    // selbst geprueft und nicht mehr das `open`-Attribut, das ihn nie herbeigefuehrt hat.
    expect(html).toContain("festivals, races, carnivals and markets");
    expect(html).not.toContain("opacity:0");
  });

  it("mirrors the FAQ as a FAQPage node alongside the breadcrumb and item list", () => {
    const nodes = graph(html);
    expect(nodes.map((n) => n["@type"])).toEqual(["BreadcrumbList", "ItemList", "FAQPage"]);
    expect(nodes[2].mainEntity).toHaveLength(3);
    expect(nodes[2].mainEntity![0].name).toContain("Bavaria");
    expect(nodes[2].mainEntity![0].acceptedAnswer.text.length).toBeGreaterThan(80);
  });
});

describe("EventsHubView main hub", () => {
  it("still renders route-supplied copy and emits no JSON-LD of its own", () => {
    // The root /event-weather route builds its own graph (collectionPage + itemList + faqLd);
    // a second graph from the component would duplicate the FAQPage node on that page.
    const html = renderToStaticMarkup(
      <EventsHubView cards={CARDS} faq={[{ q: "Route question?", a: "Route answer." }]} />,
    );
    expect(html).toContain("Route question?");
    expect(html).toContain("Route answer.");
    expect(html).not.toContain("application/ld+json");
  });
});
