import { describe, it, expect, vi } from "vitest";

/**
 * A redirect target may be TWO segments.
 *
 * The OSM import records a town under its official name — "Lingen (Ems)", "Friedberg (Hessen)" —
 * while GeoNames records the short form, so one town ends up with two indexable pages. The twin
 * is consolidated with a 301, and where the GeoNames row is SHADOWED its canonical page is the
 * region-qualified URL: the target is "hesse/friedberg", not "friedberg".
 *
 * The proxy needs no special case for that — it substitutes the matched segment and rejoins the
 * path, so a target containing a slash produces the three-level URL on its own. That is an
 * emergent property of the implementation rather than a designed one, which is exactly why it is
 * pinned here: a future rewrite of slugRedirect that builds the path differently would break 11
 * live redirects with nothing else to catch it.
 *
 * The map is mocked so this holds regardless of what the generated data happens to contain.
 */
vi.mock("./generated/slug-redirects", () => ({
  SLUG_REDIRECTS: new Map<string, string>([
    ["germany/friedberg-hessen", "hesse/friedberg"],
    ["germany/lingen-ems", "lingen"],
  ]),
}));

const { proxy } = await import("./proxy");
const { NextRequest } = await import("next/server");

const loc = (path: string) => {
  const res = proxy(new NextRequest(`https://weathervio.com${path}`));
  return { status: res.status, to: res.headers.get("location") };
};

describe("proxy — two-segment redirect targets", () => {
  it("expands a region-qualified target into a three-level URL", () => {
    expect(loc("/weather/germany/friedberg-hessen")).toEqual({
      status: 301,
      to: "https://weathervio.com/weather/germany/hesse/friedberg",
    });
  });

  it("keeps working through a forecast variant", () => {
    expect(loc("/weather/germany/friedberg-hessen/tomorrow").to)
      .toBe("https://weathervio.com/weather/germany/hesse/friedberg/tomorrow");
  });

  it("keeps working through a vertical and a language prefix", () => {
    expect(loc("/de/uv-index/germany/friedberg-hessen").to)
      .toBe("https://weathervio.com/de/uv-index/germany/hesse/friedberg");
  });

  it("leaves single-segment targets exactly as they were", () => {
    expect(loc("/weather/germany/lingen-ems").to)
      .toBe("https://weathervio.com/weather/germany/lingen");
  });

  it("does not redirect the target itself — that would be a loop", () => {
    expect(loc("/weather/germany/hesse/friedberg").status).not.toBe(301);
    expect(loc("/weather/germany/lingen").status).not.toBe(301);
  });
});
