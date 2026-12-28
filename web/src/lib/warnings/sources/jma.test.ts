import { afterEach, describe, expect, it, vi } from "vitest";
import { jma } from "./jma";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// JMA adapter — bosai office JSON, classified by numeric warning code (feed is JP-only);
// admin1 prefecture → office code, Hokkaido/Okinawa split by nearest centroid.

const okJson = (obj: unknown) =>
  new Response(JSON.stringify(obj), { status: 200, headers: { "content-type": "application/json" } });
const ctx = (admin1: string, lat = 35.68, lon = 139.76): WarnCtx =>
  ({ country: "JP", name: "City", admin1, lat, lon });
const feed = (codes: Array<{ code: string; status: string }>) =>
  okJson({ areaTypes: [{ areas: [{ code: "130010", warnings: codes }] }] });

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("jma adapter", () => {
  it("maps admin1 'Tokyo' → office 130000 and classifies active codes by number", async () => {
    let url = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => {
      url = String(i);
      return feed([{ code: "03", status: "発表" }, { code: "14", status: "継続" }]);
    }));
    const out = await jma(ctx("Tokyo"));
    expect(url).toContain("warning/data/warning/130000.json");
    // 03 = Heavy Rain Warning (warning tier, rain), 14 = Lightning Advisory (thunderstorm)
    const kinds = out.map((w) => w.kind).sort();
    expect(kinds).toEqual(["rain", "thunderstorm"]);
    expect(out.find((w) => w.kind === "rain")?.severity).toBe("warning");
    expect(out.every((w) => w.source === "JMA")).toBe(true);
  });

  it("ignores cancelled (解除) codes and de-dupes repeated codes", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      okJson({ areaTypes: [{ areas: [
        { warnings: [{ code: "03", status: "発表" }, { code: "98", status: "解除" }] },
        { warnings: [{ code: "03", status: "継続" }] },
      ] }] }),
    ));
    const out = await jma(ctx("Tokyo"));
    expect(out).toHaveLength(1);
    expect(out[0].kind).toBe("rain");
  });

  it("routes Hokkaido to the nearest sub-office by lat/lon (Sapporo)", async () => {
    let url = "";
    vi.stubGlobal("fetch", vi.fn(async (i: string | URL | Request) => { url = String(i); return feed([]); }));
    await jma(ctx("Hokkaido", 43.06, 141.35)); // Sapporo
    expect(url).toContain("warning/data/warning/016000.json");
  });

  it("reports unsupported coverage for an unrecognized prefecture without fetching", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    await expect(jma(ctx("Atlantis"))).rejects.toMatchObject({ status: "unsupported" });
    expect(f).not.toHaveBeenCalled();
  });
});
