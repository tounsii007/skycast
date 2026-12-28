import { afterEach, describe, expect, it, vi } from "vitest";
import { bom } from "./bom";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// BOM adapter — location-scoped JSON API: lat/lon → geohash → warnings. Needs a
// browser-style User-Agent (BOM 403s automated agents).

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const ctx = (): WarnCtx => ({ country: "AU", name: "Sydney", admin1: "NSW", lat: -33.87, lon: 151.21 });

function stub(routes: Array<[RegExp, () => Response]>) {
  const seen: { url: string; ua?: string }[] = [];
  vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request, init?: RequestInit) => {
    const url = String(i);
    seen.push({ url, ua: (init?.headers as Record<string, string>)?.["User-Agent"] });
    for (const [re, b] of routes) if (re.test(url)) return b();
    return okJson({});
  }));
  return seen;
}

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("bom adapter", () => {
  it("chains locations→geohash→warnings and sends a browser User-Agent", async () => {
    const seen = stub([
      [/locations\?search=/, () => okJson({ data: [{ geohash: "r3gx2f", state: "NSW" }] })],
      [/locations\/r3gx2f\/warnings/, () => okJson({ data: [
        { id: "IDN1", title: "Severe Thunderstorm Warning", phase: "new", warning_group_type: "thunderstorm" },
      ] })],
    ]);
    const out = await bom(ctx());
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "IDN1", severity: "warning", kind: "thunderstorm", source: "BOM" });
    expect(seen[0].url).toContain("locations?search=-33.870000,151.210000");
    expect(seen.every((s) => /Mozilla/.test(s.ua ?? ""))).toBe(true);
  });

  it("drops cancelled warnings", async () => {
    stub([
      [/locations\?search=/, () => okJson({ data: [{ geohash: "g", state: "VIC" }] })],
      [/warnings/, () => okJson({ data: [
        { id: "a", title: "Flood Warning", phase: "cancelled" },
        { id: "b", title: "Fire Weather Warning", phase: "renewal" },
      ] })],
    ]);
    const out = await bom(ctx());
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("b");
  });

  it("allows a fallback when no location resolves", async () => {
    stub([[/locations\?search=/, () => okJson({ data: [] })]]);
    await expect(bom(ctx())).rejects.toThrow("bom_location_unresolved");
  });

  it("distinguishes an empty warning list from a malformed response", async () => {
    stub([
      [/locations\?search=/, () => okJson({ data: [{ geohash: "r3gx2f" }] })],
      [/warnings/, () => okJson({ data: { warnings: [] } })],
    ]);
    await expect(bom(ctx())).rejects.toThrow("bom_invalid_warnings");
    __clearWarnCache();
    stub([
      [/locations\?search=/, () => okJson({ data: [{ geohash: "r3gx2f" }] })],
      [/warnings/, () => okJson({ data: [] })],
    ]);
    await expect(bom(ctx())).resolves.toEqual([]);
  });
});
