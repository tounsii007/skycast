import { afterEach, describe, expect, it, vi } from "vitest";
import { dwd } from "./dwd";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// DWD adapter — GeoServer WFS GeoJSON, point-in-polygon done server-side via CQL_FILTER.

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const ctx = (): WarnCtx => ({ country: "DE", name: "Polling", admin1: "Bayern", lat: 47.838, lon: 11.063 });
const future = new Date(Date.now() + 3 * 3600_000).toISOString();
const past = new Date(Date.now() - 3600_000).toISOString();

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("dwd adapter", () => {
  it("queries the WFS with a CONTAINS(THE_GEOM, POINT(lon lat)) filter", async () => {
    let url = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { url = String(i); return okJson({ features: [] }); }));
    await dwd(ctx());
    expect(url).toContain("typeName=dwd:Warnungen_Gemeinden");
    expect(url).toContain("CONTAINS(THE_GEOM,POINT(11.0630%2047.8380))");
  });

  it("maps a feature: CAP severity → tier, EC_GROUP → kind, source DWD", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      okJson({ features: [{ properties: {
        IDENTIFIER: "dwd-1", EVENT: "STARKES GEWITTER", EC_GROUP: "THUNDERSTORM;RAIN;HAIL;WIND",
        HEADLINE: "Amtliche UNWETTERWARNUNG", AREADESC: "Polling/WM", SEVERITY: "Severe", EXPIRES: future,
      } }] }),
    ));
    const out = await dwd(ctx());
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "dwd-1", severity: "warning", kind: "thunderstorm", source: "DWD", icon: "⛈️", area: "Polling/WM" });
  });

  it("drops expired features and de-dupes by IDENTIFIER", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      okJson({ features: [
        { properties: { IDENTIFIER: "x", EVENT: "WIND", EC_GROUP: "WIND", SEVERITY: "Moderate", EXPIRES: future } },
        { properties: { IDENTIFIER: "x", EVENT: "WIND", EC_GROUP: "WIND", SEVERITY: "Moderate", EXPIRES: future } },
        { properties: { IDENTIFIER: "old", EVENT: "SNOW", EC_GROUP: "SNOW", SEVERITY: "Minor", EXPIRES: past } },
      ] }),
    ));
    const out = await dwd(ctx());
    expect(out).toHaveLength(1);
    expect(out[0].severity).toBe("watch"); // Moderate
  });

  it("returns [] for non-finite coords without fetching", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await dwd({ ...ctx(), lat: Number.NaN })).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });
});
