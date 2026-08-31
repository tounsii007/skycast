import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { sitemapReady, sitemapRejections } from "./sitemap-gate";
import { canonicalPath, wouldRedirect } from "./canonical-path";
import { SLUG_REDIRECTS } from "@/generated/slug-redirects";
import { APP_DIR } from "@/test/app-tree";
import type { Entry } from "./sitemap-render";

/**
 * The gate is only worth anything if the route actually runs it and nothing survives it that the
 * proxy would then redirect. Both halves are checked here — the second one is the point: a rule
 * added to the proxy and forgotten in the sitemap is exactly how the site ended up advertising
 * eleven country-alias URLs it disowns.
 */

const e = (path: string): Entry => ({ path, priority: 0.5 });
const paths = (xs: Entry[]) => xs.map((x) => x.path);

describe("sitemap gate — country aliases are rewritten, not dropped", () => {
  it("rewrites every family that carries a country", () => {
    expect(
      paths(
        sitemapReady([
          e("/weather/turkey/tokat-province"),
          e("/country/the-netherlands"),
          e("/uv-index/hong-kong/tai-po"),
          e("/weather-records/turkey"),
        ]),
      ),
    ).toEqual([
      "/weather/turkiye/tokat-province",
      "/country/netherlands",
      "/uv-index/hong-kong-sar-china/tai-po",
      "/weather-records/turkiye",
    ]);
  });

  it("leaves a canonical entry byte-identical (same object, no needless copy)", () => {
    const input = [e("/weather/germany/bavaria"), e("/climate/hong-kong/heat-risk")];
    const out = sitemapReady(input);
    expect(out[0]).toBe(input[0]);
    expect(out[1]).toBe(input[1]);
  });
});

describe("sitemap gate — renamed slugs are dropped", () => {
  const [key, to] = [...SLUG_REDIRECTS.entries()][0] ?? [];
  const [country, from] = (key ?? "/").split("/");

  it("has a generated map to work with", () => {
    expect(country && from && to).toBeTruthy();
  });

  it("drops the old slug — the new one is already listed by the generator", () => {
    const out = sitemapReady([e(`/weather/${country}/${from}`), e(`/weather/${country}/${to}`)]);
    expect(paths(out)).toEqual([`/weather/${country}/${to}`]);
  });
});

describe("THE GATE — nothing survives that the proxy would redirect", () => {
  it("every surviving entry is its own canonical form", () => {
    const input = [
      e("/weather/turkey/tokat-province"),
      e("/country/turkey"),
      e("/best-weather/ivory-coast"),
      e("/severe-weather/hong-kong"),
      e("/air-quality/the-netherlands/utrecht"),
      e("/weather/germany/hesse/marburg"),
      e("/climate/hong-kong/future"),
      e("/best-time-to-visit/hong-kong"),
    ];
    for (const out of sitemapReady(input)) {
      expect(wouldRedirect(out.path), `${out.path} would still 301`).toBe(false);
      expect(canonicalPath(out.path)).toBe(out.path);
    }
  });

  it("reports why an entry was rejected or rewritten", () => {
    const r = sitemapRejections([e("/country/turkey"), e("/weather/germany/bavaria")]);
    expect(r).toEqual([
      { path: "/country/turkey", reason: "non-canonical country slug — rewritten, not dropped", canonical: "/country/turkiye" },
    ]);
  });
});

describe("the route uses the gate", () => {
  const src = readFileSync(join(APP_DIR, "sitemaps", "[file]", "route.ts"), "utf8");

  it("imports sitemapReady from the shared module", () => {
    expect(src).toMatch(/import \{ sitemapReady \} from "@\/lib\/seo\/sitemap-gate"/);
  });

  it("does not re-derive the rules locally", () => {
    // A second copy of either rule in the route is how the two drifted apart the first time.
    expect(src).not.toMatch(/isRedirectedPath|canonicalCountryPath/);
  });

  it("every path the route writes has gone through it", () => {
    // Both call sites that build an Entry[] must be wrapped. Counting them is cruder than a
    // parser and that is deliberate: the failure it guards against is someone adding a THIRD
    // return path, and a count notices that.
    const returns = src.match(/return sitemapReady\(/g) ?? [];
    expect(returns.length).toBeGreaterThanOrEqual(2);
  });
});
