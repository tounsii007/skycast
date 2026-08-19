import { describe, it, expect, vi } from "vitest";

/**
 * The sitemap must never advertise a URL that redirects.
 *
 * Google files every such entry as "Page with redirect" and spends the crawl on a hop instead of
 * a page. Most renamed slugs cannot appear here — the migration rewrote the row, so the old slug
 * no longer exists to be listed. The OSM name-twins are the case that can: /weather/germany/
 * lingen-ems and /weather/germany/lingen are two live rows for one town, one of them now 301s,
 * and both would otherwise be streamed straight out of the places table into the file.
 */
vi.mock("@/generated/slug-redirects", () => ({
  SLUG_REDIRECTS: new Map<string, string>([
    ["germany/lingen-ems", "lingen"],
    ["germany/friedberg-hessen", "hesse/friedberg"],
  ]),
}));

const { isRedirectedPath, redirectedPath } = await import("./slug-redirect-path");

describe("isRedirectedPath", () => {
  it("catches the plain /weather page", () => {
    expect(isRedirectedPath("/weather/germany/lingen-ems")).toBe(true);
  });

  it("catches it on a vertical, a variant and a language prefix", () => {
    expect(isRedirectedPath("/uv-index/germany/lingen-ems")).toBe(true);
    expect(isRedirectedPath("/weather/germany/lingen-ems/tomorrow")).toBe(true);
    expect(isRedirectedPath("/de/pollen/germany/lingen-ems")).toBe(true);
  });

  it("leaves the destination alone, so the sitemap keeps the page that survives", () => {
    expect(isRedirectedPath("/weather/germany/lingen")).toBe(false);
    expect(isRedirectedPath("/weather/germany/hesse/friedberg")).toBe(false);
  });

  it("does not fire on an unrelated place that merely shares a prefix", () => {
    expect(isRedirectedPath("/weather/germany/lingen-ems-nord")).toBe(false);
    expect(isRedirectedPath("/weather/austria/lingen-ems")).toBe(false);
  });
});

describe("redirectedPath", () => {
  it("returns the rewritten path, two-segment targets included", () => {
    expect(redirectedPath("/weather/germany/lingen-ems")).toBe("/weather/germany/lingen");
    expect(redirectedPath("/de/weather/germany/friedberg-hessen"))
      .toBe("/de/weather/germany/hesse/friedberg");
  });

  it("returns null when nothing matches", () => {
    expect(redirectedPath("/weather/germany/berlin")).toBeNull();
  });
});
