import { describe, it, expect, vi, beforeEach } from "vitest";

// The travel pull is optional; the climate brief on the same page calls the same /archive endpoint
// and is not. These tests pin the brakes that keep the optional pull from hurting it: a per-replica
// concurrency cap that SKIPS instead of queueing, a negative cache after a failure, and an ssrFetch
// breaker bucket of its own.
const kv = new Map<string, unknown>();
vi.mock("@/lib/server/kv-cache", () => ({
  cacheGet: vi.fn(async (k: string) => (kv.has(k) ? kv.get(k) : null)),
  cacheSet: vi.fn(async (k: string, v: unknown) => { kv.set(k, v); }),
}));
const ssrFetch = vi.fn();
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a), SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS: 1000 }));
vi.mock("@/app/api/_upstream", () => ({ OM: { archive: "http://archive.test" }, applyOpenMeteoKey: (u: string) => u }));

const okBody = { daily: { time: ["2020-07-01"], wind_speed_10m_max: [10], sunshine_duration: [3600], relative_humidity_2m_mean: [50] } };
const okRes = () => ({ ok: true, json: async () => okBody });

beforeEach(() => {
  kv.clear();
  ssrFetch.mockReset();
});

describe("travel normals — load shedding", () => {
  it("skips a pull beyond MAX_INFLIGHT instead of queueing it, and does not negative-cache the skip", async () => {
    const { loadTravelNormals, MAX_INFLIGHT } = await import("./travel-normals");
    const release: Array<() => void> = [];
    ssrFetch.mockImplementation(() => new Promise((res) => release.push(() => res(okRes()))));
    const slow = Array.from({ length: MAX_INFLIGHT }, (_, i) => loadTravelNormals(10 + i, 20, 2026));
    await new Promise((r) => setTimeout(r, 0)); // let the capped pulls reach ssrFetch
    const shed = await loadTravelNormals(50, 60, 2026);
    expect(shed).toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(MAX_INFLIGHT);
    expect([...kv.keys()].some((k) => k.endsWith(":miss"))).toBe(false);
    release.forEach((r) => r());
    const done = await Promise.all(slow);
    expect(done.every((d) => d?.windMax[6] === 10)).toBe(true);
    // Capacity is free again: the same place is fetched on the next call.
    ssrFetch.mockResolvedValue(okRes());
    expect(await loadTravelNormals(50, 60, 2026)).not.toBeNull();
  });

  it("negative-caches a failed place, so the next render does not hit the upstream again", async () => {
    const { loadTravelNormals } = await import("./travel-normals");
    ssrFetch.mockResolvedValue({ ok: false, json: async () => ({}) });
    expect(await loadTravelNormals(1.5, 2.5, 2026)).toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
    expect(await loadTravelNormals(1.5, 2.5, 2026)).toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });

  it("fetches through its own breaker bucket, never the climate brief's plain /archive one", async () => {
    const { loadTravelNormals, TRAVEL_BREAKER } = await import("./travel-normals");
    ssrFetch.mockResolvedValue(okRes());
    expect(await loadTravelNormals(7.5, 8.5, 2026)).not.toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
    expect(ssrFetch.mock.calls[0][1]).toMatchObject({ breakerKey: TRAVEL_BREAKER });
  });

  it("negative-caches a thrown fetch (timeout) the same way", async () => {
    const { loadTravelNormals } = await import("./travel-normals");
    ssrFetch.mockRejectedValue(new Error("timeout"));
    expect(await loadTravelNormals(3.5, 4.5, 2026)).toBeNull();
    expect(await loadTravelNormals(3.5, 4.5, 2026)).toBeNull();
    expect(ssrFetch).toHaveBeenCalledTimes(1);
  });
});
