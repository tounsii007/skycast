import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ssrFetch, UpstreamUnavailableError, SSR_UPSTREAM_MAX_CONCURRENCY, __resetUpstreamState } from "./upstream";

beforeEach(() => __resetUpstreamState());
afterEach(() => { vi.unstubAllGlobals(); __resetUpstreamState(); });

describe("upstream request cancellation", () => {
  it("rejects an already cancelled request without fetching or opening the failure circuit", async () => {
    const fetchMock = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    const url = "https://example.com/cancelled";
    for (let i = 0; i < 6; i++) {
      await expect(ssrFetch(url, { signal: AbortSignal.abort() })).rejects.toBeInstanceOf(UpstreamUnavailableError);
    }
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await ssrFetch(url)).status).toBe(200);
  });

  it("does not leave an already cancelled request waiting behind occupied permits", async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const fetchMock = vi.fn(async () => { await gate; return new Response("{}"); });
    vi.stubGlobal("fetch", fetchMock);
    const active = Array.from({ length: SSR_UPSTREAM_MAX_CONCURRENCY }, () => ssrFetch("https://example.com/active"));
    const cancelled = ssrFetch("https://example.com/cancelled", { signal: AbortSignal.abort() })
      .then(() => "fetched", () => "cancelled");
    try {
      expect(await Promise.race([cancelled, new Promise(resolve => setTimeout(() => resolve("stuck"), 50))])).toBe("cancelled");
      expect(fetchMock).toHaveBeenCalledTimes(SSR_UPSTREAM_MAX_CONCURRENCY);
    } finally {
      release();
      await Promise.all([...active, cancelled]);
    }
  });

});
