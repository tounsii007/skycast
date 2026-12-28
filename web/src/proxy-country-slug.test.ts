import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { countrySlugFromCode } from "@/lib/slug";
import { canonicalCountryPath } from "@/lib/seo/country-canonical";

/**
 * ── One country, one slug ─────────────────────────────────────────────────────────────────────
 *
 * Thirty of the 248 countries answer under two slugs, because the place store indexes them under a
 * different English name than Intl gives us: turkey/turkiye, the-netherlands/netherlands,
 * hong-kong/hong-kong-sar-china, ivory-coast/cote-divoire, congo-kinshasa/democratic-republic-of-
 * the-congo, and 25 more. The resolver accepts both on purpose — an inbound link to either form
 * must never 404 — but until this guard neither form ever gave way. Measured live 31.08.2026:
 *
 *     /country/turkey          200, canonical /country/turkiye
 *     /best-weather/turkey     200, canonical /best-weather/turkiye
 *     /weather-records/turkey  200, canonical /weather-records/turkiye
 *
 * A canonical tag states a preference; both URLs stay crawlable, and Ahrefs' 31.08. crawl found
 * eleven of them advertised by the site's OWN sitemap. The ratchet the user asked for is the last
 * case in this file: no country may have two slugs that both answer 200.
 *
 * The alias table is derived, never typed out — COUNTRIES_STATIC carries the store's slug and
 * countrySlugFromCode derives the canonical one, so a new country or a renamed one moves the test
 * with it. A hand-written list would be the thing that goes stale.
 */

/** { store, canonical } for every country whose two forms disagree. */
const ALIASES = COUNTRIES_STATIC.map((c) => ({ store: c.slug, canonical: countrySlugFromCode(c.cc) }))
  .filter((a) => a.canonical && a.canonical !== a.store)
  .sort((a, b) => a.store.localeCompare(b.store));

const loc = (path: string) => {
  const res = proxy(new NextRequest(`https://weathervio.com${path}`));
  return { status: res.status, to: res.headers.get("location") };
};

/** One path per shape a country slug appears in — every family canonicalCountryPath knows. */
const SHAPES = (slug: string) => [
  `/country/${slug}`,
  `/best-weather/${slug}`,
  `/weather-records/${slug}`,
  `/severe-weather/${slug}`,
  `/weather/${slug}/tokat-province`,
  `/weather/${slug}/hesse/marburg`,
  `/air-quality/${slug}/ankara`,
  `/uv-index/${slug}/ankara`,
  `/wind-energy/${slug}/ankara`,
  `/faq/${slug}/ankara`,
  `/weather-history/${slug}/ankara`,
  // Die Reise-Unterhubs: das Land steht an Segment 3, und diese Familie fehlte. Vor dem 04.10.2026
  // war /beach-weather/country/turkey ein 200 mit null <h1> — ein Soft-404 je abweichender
  // Schreibweise, weil die Seite nur den Intl-Slug aufloest. Siehe COUNTRY_AT_3_SUBHUB.
  `/airport-weather/country/${slug}`,
  `/beach-weather/country/${slug}`,
  `/best-time-to-visit/country/${slug}`,
  `/event-weather/country/${slug}`,
  `/mountains/country/${slug}`,
  `/ski-weather/country/${slug}`,
  `/surf-spots/country/${slug}`,
];

describe("country slug aliases — the table", () => {
  it("is derived and non-empty", () => {
    expect(ALIASES.length).toBeGreaterThan(20);
    expect(ALIASES).toContainEqual({ store: "turkey", canonical: "turkiye" });
    expect(ALIASES).toContainEqual({ store: "the-netherlands", canonical: "netherlands" });
    // HK steht seit 08.09.2026 NICHT mehr in dieser Tabelle: Kanon und Speicher sagen beide
    // `hong-kong`, es gibt nichts mehr zu uebersetzen. Die abgeloeste Schreibweise wird
    // stattdessen ueber RETIRED_COUNTRY_SLUGS umgeschluesselt — hier mitgeprueft, weil ein
    // Verschwinden aus BEIDEN Tabellen die alten URLs toeten wuerde.
    expect(ALIASES.some((a) => a.store === "hong-kong")).toBe(false);
    expect(canonicalCountryPath("/weather/hong-kong-sar-china/tai-po")).toBe("/weather/hong-kong/tai-po");
  });
});

describe("proxy — a country's non-canonical slug 301s", () => {
  for (const { store, canonical } of ALIASES) {
    it(`${store} → ${canonical}, on every shape`, () => {
      for (const path of SHAPES(store)) {
        expect(loc(path), path).toEqual({
          status: 301,
          to: `https://weathervio.com${path.replace(`/${store}/`, `/${canonical}/`).replace(new RegExp(`/${store}$`), `/${canonical}`)}`,
        });
      }
    });
  }

  it("keeps the language prefix", () => {
    expect(loc("/de/weather/turkey/tokat-province").to).toBe(
      "https://weathervio.com/de/weather/turkiye/tokat-province",
    );
    expect(loc("/ja/country/the-netherlands").to).toBe("https://weathervio.com/ja/country/netherlands");
  });

  it("leaves the canonical form alone — no redirect loop", () => {
    for (const { canonical } of ALIASES) {
      for (const path of SHAPES(canonical)) expect(loc(path).status, path).not.toBe(301);
    }
  });
});

describe("what must NOT be re-keyed", () => {
  // The climate-change dashboard is per-CITY, and "hong-kong" is a city slug there. The old
  // shape-based rule ("3+ segments") rewrote it anyway, which is how
  // /climate/hong-kong-sar-china/{future,heat-risk,rainfall-change,temperature-change} reached the
  // sitemap while all four pages canonicalise to /climate/hong-kong/… — four of the 40
  // "non-canonical page in sitemap" findings, manufactured by the fix rather than found by it.
  it("a per-city route whose slug matches a country alias", () => {
    for (const seg of ["future", "temperature-change", "heat-risk", "rainfall-change"]) {
      expect(canonicalCountryPath(`/climate/hong-kong/${seg}`)).toBe(`/climate/hong-kong/${seg}`);
    }
    expect(canonicalCountryPath("/climate-risk/hong-kong")).toBe("/climate-risk/hong-kong");
    expect(canonicalCountryPath("/best-time-to-visit/hong-kong")).toBe("/best-time-to-visit/hong-kong");
    expect(loc("/climate/hong-kong/heat-risk").status).not.toBe(301);
  });

  // Turkey, North Carolina is a real place. It can only ever sit at segment 3 or later.
  it("a city named like a country", () => {
    expect(canonicalCountryPath("/weather/united-states/turkey")).toBe("/weather/united-states/turkey");
    expect(canonicalCountryPath("/weather/united-states/north-carolina/turkey")).toBe(
      "/weather/united-states/north-carolina/turkey",
    );
    expect(loc("/weather/united-states/turkey").status).not.toBe(301);
  });

  // A bare /weather/<slug> is ambiguous: resolveCityPath maps it to the most populous city of that
  // name, so it may be the city and not the country. Ambiguous is a reason to leave it alone.
  it("a bare two-segment /weather path", () => {
    expect(canonicalCountryPath("/weather/turkey")).toBe("/weather/turkey");
  });
});

describe("THE RATCHET — no country may have two 200 slugs", () => {
  it("every alias form redirects on every route family that carries a country", () => {
    const stillDuplicated: string[] = [];
    for (const { store } of ALIASES) {
      for (const path of SHAPES(store)) if (loc(path).status !== 301) stillDuplicated.push(path);
    }
    expect(
      stillDuplicated,
      "These answer under a second country slug. Every one is a crawlable duplicate of the " +
        "canonical URL, and the sitemap will advertise whichever form the generator happened to " +
        `build:\n  ${stillDuplicated.join("\n  ")}`,
    ).toEqual([]);
  });

  it("the canonical form is a fixed point — canonicalising twice changes nothing", () => {
    for (const { store } of ALIASES) {
      for (const path of SHAPES(store)) {
        const once = canonicalCountryPath(path);
        expect(canonicalCountryPath(once), path).toBe(once);
      }
    }
  });
});
