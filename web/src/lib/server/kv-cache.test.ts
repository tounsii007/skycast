import { describe, it, expect, vi, beforeEach } from "vitest";

// No REDIS_URL in the test env → the in-memory fallback path. These lock the core contract:
// produce runs on a miss, is cached (produce NOT re-run) until the TTL, and a producer throw
// propagates without caching so callers keep degrading.
beforeEach(() => vi.resetModules());

async function freshCache() {
  delete process.env.REDIS_URL;
  return (await import("./kv-cache")).cachedJson;
}

describe("cachedJson — in-memory fallback", () => {
  it("runs the producer once, then serves the cached value", async () => {
    const cachedJson = await freshCache();
    const produce = vi.fn().mockResolvedValue({ n: 42 });
    const a = await cachedJson("k1", 60, produce);
    const b = await cachedJson("k1", 60, produce);
    expect(a).toEqual({ n: 42 });
    expect(b).toEqual({ n: 42 });
    expect(produce).toHaveBeenCalledTimes(1); // second call hit the cache
  });

  it("re-runs the producer after the TTL expires", async () => {
    const cachedJson = await freshCache();
    let v = 0;
    const produce = vi.fn(async () => ({ v: ++v }));
    const now = vi.spyOn(Date, "now");
    now.mockReturnValue(1_000_000);
    expect(await cachedJson("k2", 1, produce)).toEqual({ v: 1 });
    now.mockReturnValue(1_000_000 + 2000); // +2 s > 1 s TTL
    expect(await cachedJson("k2", 1, produce)).toEqual({ v: 2 });
    expect(produce).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it("propagates a producer error and caches nothing", async () => {
    const cachedJson = await freshCache();
    const produce = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce({ ok: true });
    await expect(cachedJson("k3", 60, produce)).rejects.toThrow("boom");
    expect(await cachedJson("k3", 60, produce)).toEqual({ ok: true }); // not poisoned by the failed run
    expect(produce).toHaveBeenCalledTimes(2);
  });

  it("keys are independent", async () => {
    const cachedJson = await freshCache();
    expect(await cachedJson("a", 60, async () => "A")).toBe("A");
    expect(await cachedJson("b", 60, async () => "B")).toBe("B");
  });
});
