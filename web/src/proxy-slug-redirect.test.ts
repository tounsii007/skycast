import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { proxy } from "./proxy";
import { SLUG_REDIRECTS } from "./generated/slug-redirects";

/**
 * A renamed place slug must 301 to its current URL — on EVERY route it appears in, under every
 * language prefix, with a permanent status.
 *
 * The rename is not confined to one URL: a place has its /weather page, the /hourly, /tomorrow,
 * /weekend and /14-days variants, ~18 vertical routes and all of those again under 33 language
 * prefixes (measured: 1,038 renamed places = 175,005 sitemap URLs). The proxy therefore matches
 * the one thing they share — the "<country>/<slug>" segment pair — rather than enumerating rules.
 * These tests pin that a single map entry really does cover all of those shapes.
 */
const req = (path: string) => new NextRequest(`https://weathervio.com${path}`);
const loc = (path: string) => {
  const res = proxy(req(path));
  return { status: res.status, to: res.headers.get("location") };
};

// A real entry from the generated map, so the test moves with the data instead of a fixture.
const [KEY, NEW] = [...SLUG_REDIRECTS.entries()][0] ?? [];
const [COUNTRY, OLD] = (KEY ?? "/").split("/");

describe("proxy — renamed place slugs", () => {
  it("has a generated map to work with", () => {
    expect(SLUG_REDIRECTS.size).toBeGreaterThan(0);
    expect(COUNTRY && OLD && NEW).toBeTruthy();
  });

  it("301s the base /weather page", () => {
    expect(loc(`/weather/${COUNTRY}/${OLD}`)).toEqual({
      status: 301,
      to: `https://weathervio.com/weather/${COUNTRY}/${NEW}`,
    });
  });

  it("301s a forecast variant, keeping the trailing segment", () => {
    expect(loc(`/weather/${COUNTRY}/${OLD}/hourly`).to).toBe(
      `https://weathervio.com/weather/${COUNTRY}/${NEW}/hourly`);
  });

  it("301s a vertical route — one map entry covers all of them", () => {
    for (const vertical of ["heat-stress", "uv-index", "fire-weather", "air-quality"]) {
      expect(loc(`/${vertical}/${COUNTRY}/${OLD}`).to,
        vertical).toBe(`https://weathervio.com/${vertical}/${COUNTRY}/${NEW}`);
    }
  });

  it("301s under a language prefix, and keeps the prefix", () => {
    for (const lang of ["de", "tr", "ja"]) {
      expect(loc(`/${lang}/weather/${COUNTRY}/${OLD}`).to,
        lang).toBe(`https://weathervio.com/${lang}/weather/${COUNTRY}/${NEW}`);
    }
  });

  it("preserves the query string", () => {
    expect(loc(`/weather/${COUNTRY}/${OLD}?units=imperial`).to)
      .toBe(`https://weathervio.com/weather/${COUNTRY}/${NEW}?units=imperial`);
  });

  it("is PERMANENT — a 307 would leave the old URL competing in the index", () => {
    expect(loc(`/weather/${COUNTRY}/${OLD}`).status).toBe(301);
  });

  it("leaves an unrelated path alone", () => {
    expect(loc("/weather/germany/berlin").status).not.toBe(301);
    expect(loc("/heat-stress").status).not.toBe(301);
  });

  it("does not fire on the NEW slug — no redirect loop", () => {
    expect(loc(`/weather/${COUNTRY}/${NEW}`).status).not.toBe(301);
  });

  it("never maps a slug onto itself (a loop) anywhere in the map", () => {
    for (const [key, to] of SLUG_REDIRECTS) {
      expect(key.split("/")[1], key).not.toBe(to);
    }
  });

  it("never chains — a target must not itself be a redirect source", () => {
    // A -> B where B -> C costs the crawler a second hop and dilutes what the 301 passes on.
    // It happens naturally when a place is renamed twice (the loader's slug rule changing again),
    // so the generator must always resolve to the FINAL slug, not the intermediate one.
    const chained: string[] = [];
    for (const [key, to] of SLUG_REDIRECTS) {
      const country = key.split("/")[0];
      if (SLUG_REDIRECTS.has(`${country}/${to}`)) chained.push(`${key} -> ${to} -> ${SLUG_REDIRECTS.get(`${country}/${to}`)}`);
    }
    expect(chained, "Ketten-Redirects (Ziel ist selbst eine Quelle): " + chained.join(" | ")).toEqual([]);
  });

  it("keys are well-formed: exactly <country>/<slug>, both non-empty", () => {
    for (const key of SLUG_REDIRECTS.keys()) {
      const segs = key.split("/");
      expect(segs.length, key).toBe(2);
      expect(segs[0].length, key).toBeGreaterThan(0);
      expect(segs[1].length, key).toBeGreaterThan(0);
    }
  });

  it("supersedes the old next.config TN map — every rule, same target", () => {
    // The TN rules used to live in next.config redirects(). They only ever matched the BASE
    // /weather path, so the same logical move answered 308 there and nothing on the variants,
    // verticals or language twins. This map replaced them; if a TN rule were missing here, those
    // old numeric URLs would 404 with no test noticing.
    const tn = readFileSync(resolve(process.cwd(), "src/generated/tn-slug-redirects.ts"), "utf8");
    const rules = [...tn.matchAll(/source: "([^"]+)", destination: "([^"]+)"/g)];
    expect(rules.length).toBeGreaterThan(1000);
    const missing: string[] = [];
    for (const [, source, destination] of rules) {
      const [, , country, oldSlug] = source.split("/");
      const to = SLUG_REDIRECTS.get(`${country}/${oldSlug}`);
      if (!to || `/weather/${country}/${to}` !== destination) missing.push(source);
    }
    expect(missing.slice(0, 5), `${missing.length} TN-Regeln fehlen oder zeigen woanders hin`).toEqual([]);
  });
});
