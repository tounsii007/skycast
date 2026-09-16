import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __resetRadarFramesCache } from "@/lib/radar/frames-server";

// /api/radar?provider=… — the observed frame list of one licence-safe radar, read from the
// service's layer-scoped WMS capabilities and cached 60 s per process.

const req = (q: string) => new Request(`http://test/api/radar${q}`);
const NOW = Date.parse("2026-09-16T22:14:00Z");
const DWD_CAPS = `<WMS_Capabilities><Capability><Layer><Layer queryable="1"><Name>Niederschlagsradar</Name>
  <Dimension name="time" default="current" units="ISO8601">2026-09-13T00:00:00.000Z/2026-09-17T00:10:00.000Z/PT5M</Dimension>
  <Dimension name="REFERENCE_TIME" default="2026-09-16T22:10:00.000Z" units="ISO8601">2026-09-16T22:05:00.000Z,2026-09-16T22:10:00.000Z</Dimension>
</Layer></Layer></Capability></WMS_Capabilities>`;

describe("GET /api/radar", () => {
  beforeEach(() => {
    __resetRadarFramesCache();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("rejects a missing or unknown provider", async () => {
    expect((await GET(req(""))).status).toBe(400);
    expect((await GET(req("?provider=knmi"))).status).toBe(400);
  });

  it("lists observed DWD frames only, with a 60 s cache and a neutral User-Agent", async () => {
    const calls: { url: string; ua: string | null }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
        calls.push({ url: String(input), ua: new Headers(init?.headers).get("user-agent") });
        return new Response(DWD_CAPS, { status: 200, headers: { "content-type": "text/xml" } });
      }),
    );
    const res = await GET(req("?provider=dwd"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=60, s-maxage=60");
    const body = (await res.json()) as { provider: string; frames: { time: number; token: string }[] };
    expect(body.provider).toBe("dwd");
    expect(body.frames.length).toBeGreaterThan(1);
    expect(body.frames.length).toBeLessThanOrEqual(13);
    expect(body.frames.at(-1)!.token).toBe("20260916T2210Z");
    expect(body.frames.every((f) => f.time <= Date.parse("2026-09-16T22:10:00Z"))).toBe(true);
    expect(calls[0].url).toContain("maps.dwd.de/geoserver/dwd/Niederschlagsradar/wms");
    expect(calls[0].url).toContain("REQUEST=GetCapabilities");
    expect(calls[0].ua).toBe("weathervio.com radar (+https://weathervio.com)");

    // Second call inside 60 s is served from the process cache.
    await GET(req("?provider=dwd"));
    expect(calls).toHaveLength(1);
  });

  it("maps an upstream failure to a 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await GET(req("?provider=fmi"))).status).toBe(502);
  });
});
