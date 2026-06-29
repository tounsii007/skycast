import { afterEach, describe, expect, it, vi } from "vitest";
import { meteoalarm } from "./meteoalarm";
import { __clearWarnCache } from "../http";
import type { WarnCtx } from "../types";

// Meteoalarm adapter — legacy per-country Atom feed matched by area NAME against the
// caller's city / region (no false positives: an unmatched area is dropped). The feed is
// cached per-URL, so cases use DISTINCT countries and clear the cache between tests.

const okText = (text: string) =>
  new Response(text, { status: 200, headers: { "content-type": "application/xml" } });

function maEntry(f: {
  area: string; event?: string; title?: string; severity?: string;
  identifier?: string; onset?: string; expires?: string;
}): string {
  return (
    `<entry>` +
    (f.identifier ? `<cap:identifier>${f.identifier}</cap:identifier>` : "") +
    `<title>${f.title ?? ""}</title>` +
    `<cap:event>${f.event ?? ""}</cap:event>` +
    `<cap:severity>${f.severity ?? ""}</cap:severity>` +
    (f.onset ? `<cap:onset>${f.onset}</cap:onset>` : "") +
    (f.expires ? `<cap:expires>${f.expires}</cap:expires>` : "") +
    `<cap:areaDesc>${f.area}</cap:areaDesc>` +
    `</entry>`
  );
}
const maFeed = (entries: string[]) => `<feed>${entries.join("")}</feed>`;
const ctx = (country: string, name: string, admin1 = ""): WarnCtx =>
  ({ country, name, admin1, lat: 0, lon: 0 });

const future = new Date(Date.now() + 6 * 3600_000).toISOString();
const longFuture = new Date(Date.now() + 12 * 3600_000).toISOString();

afterEach(() => {
  vi.unstubAllGlobals();
  __clearWarnCache();
});

describe("meteoalarm adapter", () => {
  it("returns [] for a non-member country without fetching", async () => {
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    expect(await meteoalarm(ctx("ZZ", "Nowhere"))).toEqual([]);
    expect(f).not.toHaveBeenCalled();
  });

  it("matches a warning whose areaDesc contains the city name", async () => {
    const xml = maFeed([
      maEntry({ identifier: "ma-1", area: "Kreis Marburg-Biedenkopf", event: "Severe Thunderstorm", title: "Red Warning issued for thunderstorms", severity: "Severe", expires: future }),
      maEntry({ area: "Hamburg", event: "Wind", title: "Yellow Warning", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const out = await meteoalarm(ctx("DE", "Marburg", "Hesse"));
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      id: "ma-1",
      severity: "warning", // "Red" in the title wins over the severity word
      icon: "⛈️",
      source: "Meteoalarm",
      detail: "Kreis Marburg-Biedenkopf — Severe Thunderstorm",
    });
    expect(out[0].title).toBe("Red Warning"); // "...issued for..." tail stripped
  });

  it("derives severity from the title colour (orange → watch)", async () => {
    const xml = maFeed([maEntry({ area: "Salzburg", title: "Orange Warning", event: "Wind", expires: future })]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const out = await meteoalarm(ctx("AT", "Salzburg"));
    expect(out[0].severity).toBe("watch");
    expect(out[0].icon).toBe("🌬️");
  });

  it("drops expired and far-future warnings", async () => {
    const past = new Date(Date.now() - 3600_000).toISOString();
    const veryFar = new Date(Date.now() + 48 * 3600_000).toISOString();
    const xml = maFeed([
      maEntry({ area: "Milano", title: "Yellow", event: "Fog", expires: past }),
      maEntry({ area: "Milano", title: "Yellow", event: "Snow", onset: veryFar, expires: longFuture }),
      maEntry({ area: "Milano", title: "Yellow", event: "Heat", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const out = await meteoalarm(ctx("IT", "Milano"));
    expect(out).toHaveLength(1);
    expect(out[0].detail).toContain("Heat");
  });

  it("de-duplicates identical area|event pairs", async () => {
    const xml = maFeed([
      maEntry({ area: "Lyon", title: "Yellow", event: "Wind", expires: future }),
      maEntry({ area: "Lyon", title: "Yellow", event: "Wind", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    expect(await meteoalarm(ctx("FR", "Lyon"))).toHaveLength(1);
  });

  it("does not cross-contaminate like-named cities (Frankfurt am Main vs Oder)", async () => {
    const xml = maFeed([
      maEntry({ identifier: "fo", area: "Stadt Frankfurt (Oder)", event: "Wind", title: "Yellow", expires: future }),
      maEntry({ identifier: "fm", area: "Stadt Frankfurt am Main", event: "Thunderstorm", title: "Orange", expires: future }),
    ]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    const out = await meteoalarm(ctx("LU", "Frankfurt am Main", "Hesse"));
    expect(out).toHaveLength(1);
    expect(out[0].detail).toContain("Frankfurt am Main");
    expect(out[0].detail).not.toContain("(Oder)");
  });

  it("returns [] when the place name is too short to match safely", async () => {
    const xml = maFeed([maEntry({ area: "Oslo", title: "Yellow", event: "Snow", expires: future })]);
    vi.stubGlobal("fetch", vi.fn(async () => okText(xml)));
    expect(await meteoalarm(ctx("NO", "Ås"))).toEqual([]);
  });

  it("throws on a non-ok feed (so the dispatcher can fall back / degrade)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    await expect(meteoalarm(ctx("ES", "Madrid", "Madrid"))).rejects.toThrow();
  });
});
