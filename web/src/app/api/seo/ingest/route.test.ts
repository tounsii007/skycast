import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const sources = vi.hoisted(() => ({ ensure: vi.fn(), gsc: vi.fn(), ads: vi.fn(), search: vi.fn(), sitemaps: vi.fn(), report: vi.fn(), writeSearch: vi.fn(), writeSitemaps: vi.fn(), writeAds: vi.fn() }));
vi.mock("@/lib/seo/google-auth", () => ({ gscConfigured: sources.gsc }));
vi.mock("@/lib/seo/gsc-client", () => ({ searchAnalytics: sources.search, listSitemaps: sources.sitemaps }));
vi.mock("@/lib/seo/adsense-client", () => ({ adsenseConfigured: sources.ads, adsenseReport: sources.report }));
vi.mock("@/lib/seo/seo-store", () => ({ ensureSchema: sources.ensure, upsertSearch: sources.writeSearch, upsertSitemaps: sources.writeSitemaps, upsertAdsense: sources.writeAds }));
import { POST } from "./route";
const request = (query = "", authorized = true) => new Request(`https://weathervio.com/api/seo/ingest?${query}`, {
  method: "POST", headers: authorized ? { authorization: "Bearer fixture-stats" } : {},
});
beforeEach(() => {
  vi.clearAllMocks(); vi.stubEnv("STATS_TOKEN", "fixture-stats");
  vi.spyOn(console, "error").mockImplementation(() => {});
  sources.ensure.mockResolvedValue(undefined); sources.gsc.mockReturnValue(true); sources.ads.mockReturnValue(true);
  sources.search.mockResolvedValue([{ key: "weather", clicks: 2, impressions: 10, ctr: .2, position: 3 }]);
  sources.sitemaps.mockResolvedValue([]); sources.report.mockResolvedValue([]);
  sources.writeSearch.mockResolvedValue(1); sources.writeSitemaps.mockResolvedValue(0); sources.writeAds.mockResolvedValue(0);
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("operator SEO ingest (external services mocked)", () => {
  it("rejects unauthenticated requests before schema or provider work", async () => {
    expect((await POST(request("", false))).status).toBe(401);
    expect(sources.ensure).not.toHaveBeenCalled();
    expect(sources.search).not.toHaveBeenCalled();
  });
  it("returns uncached 503 when the persistence tier is unavailable", async () => {
    sources.ensure.mockRejectedValueOnce(new Error("offline"));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(sources.search).not.toHaveBeenCalled();
  });
  it("ingests all configured dimensions for the selected day", async () => {
    const response = await POST(request("date=2026-11-19&source=all"));
    expect(await response.json()).toMatchObject({ date: "2026-11-19", gsc: { ok: true, wrote: { queries: 1, pages: 1, countries: 1, sitemaps: 0 } }, adsense: { ok: true } });
    expect(sources.search).toHaveBeenCalledWith("query", "2026-11-19", "2026-11-19");
    expect(sources.writeSearch).toHaveBeenCalledWith("2026-11-19", "page", expect.any(Array));
    expect(sources.report).toHaveBeenCalledWith("PAGE_URL", "2026-11-19", "2026-11-19", 5000);
    expect(sources.writeAds).toHaveBeenCalledTimes(3);
  });
  it("defaults to three days ago and skips unconfigured sources", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-22T01:00:00Z"));
    sources.gsc.mockReturnValue(false); sources.ads.mockReturnValue(false);
    expect(await (await POST(request())).json()).toMatchObject({ date: "2026-11-19", gsc: { skipped: true }, adsense: { skipped: true } });
    expect(sources.search).not.toHaveBeenCalled(); expect(sources.report).not.toHaveBeenCalled();
  });
  it.each(["source=unknown", "date=2026-02-30", "date=tomorrow", "date=2026-11-20T00%3A00%3A00Z", "date=2099-01-01", "date="]) (
    "rejects malformed or unsupported import parameters (%s) before touching providers",
    async query => {
      const response = await POST(request(query));
      expect(response.status).toBe(400);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(sources.ensure).not.toHaveBeenCalled();
      expect(sources.search).not.toHaveBeenCalled();
      expect(sources.report).not.toHaveBeenCalled();
    },
  );
  it("isolates failed GSC ingestion from a successful AdSense ingestion", async () => {
    sources.search.mockRejectedValueOnce(new Error("GSC quota"));
    expect(await (await POST(request("source=all"))).json()).toMatchObject({ gsc: { ok: false, error: "GSC quota" }, adsense: { ok: true } });
  });
  it("isolates AdSense failure and honors a single-source request", async () => {
    sources.report.mockRejectedValueOnce(new Error("AdSense quota"));
    expect(await (await POST(request("source=adsense"))).json()).toMatchObject({ adsense: { ok: false, error: "AdSense quota" } });
    expect(sources.search).not.toHaveBeenCalled();
    sources.report.mockClear();
    expect(await (await POST(request("source=gsc"))).json()).toMatchObject({ gsc: { ok: true } });
    expect(sources.report).not.toHaveBeenCalled();
  });
});
