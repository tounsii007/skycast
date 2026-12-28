/**
 * @vitest-environment jsdom
 *
 * jsdom is REQUIRED here: dedupeRequest deliberately no-ops when `window` is undefined
 * (see its server guard), so under the default node environment every assertion below
 * would silently exercise the pass-through path instead of the coalescing it is testing.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { dedupeRequest, clearRequestDedupe } from "@/lib/request-dedupe";

beforeEach(() => clearRequestDedupe());

/** A promise plus the handles to settle it from the test. */
function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("dedupeRequest — coalescing", () => {
  it("runs the work ONCE for concurrent callers and gives them all the same value", async () => {
    const work = vi.fn(async () => "v");
    const [a, b, c] = await Promise.all([
      dedupeRequest("k", work),
      dedupeRequest("k", work),
      dedupeRequest("k", work),
    ]);
    expect(work).toHaveBeenCalledTimes(1);
    expect([a, b, c]).toEqual(["v", "v", "v"]);
  });

  it("reuses a settled result inside the window, but keeps distinct keys apart", async () => {
    const work = vi.fn(async () => "v");
    await dedupeRequest("k", work);
    await dedupeRequest("k", work); // within the TTL → served from the window
    expect(work).toHaveBeenCalledTimes(1);
    await dedupeRequest("other", work);
    expect(work).toHaveBeenCalledTimes(2);
  });

  it("never caches a failure — the next caller retries", async () => {
    const work = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce("ok");
    await expect(dedupeRequest("k", work)).rejects.toThrow("boom");
    await expect(dedupeRequest("k", work)).resolves.toBe("ok");
    expect(work).toHaveBeenCalledTimes(2);
  });

  it("releases a completed entry when its result window expires", async () => {
    vi.useFakeTimers();
    try {
      const work = vi.fn(async () => "v");
      await dedupeRequest("k", work);
      expect(vi.getTimerCount()).toBe(1);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(vi.getTimerCount()).toBe(0);
      await dedupeRequest("k", work);
      expect(work).toHaveBeenCalledTimes(2);
    } finally {
      clearRequestDedupe();
      vi.useRealTimers();
    }
  });
});

describe("dedupeRequest — cancellation semantics", () => {
  it("rejects the aborting caller with an AbortError", async () => {
    const d = deferred<string>();
    const ac = new AbortController();
    const p = dedupeRequest("k", () => d.promise, ac.signal);
    ac.abort();
    await expect(p).rejects.toMatchObject({ name: "AbortError" });
  });

  it("rejects immediately when the signal is ALREADY aborted", async () => {
    const ac = new AbortController();
    ac.abort();
    const work = vi.fn(async () => "v");
    await expect(dedupeRequest("k", work, ac.signal)).rejects.toMatchObject({ name: "AbortError" });
    expect(work).not.toHaveBeenCalled();
  });

  // The whole point of sharing: one card unmounting must not cancel the request its
  // siblings are still waiting on. React runs effect cleanups eagerly, so this is the
  // common case, not an edge case.
  it("one caller aborting does NOT disturb the others", async () => {
    const d = deferred<string>();
    const inner = vi.fn();
    const ac = new AbortController();
    const p1 = dedupeRequest("k", (s) => { s.addEventListener("abort", inner); return d.promise; }, ac.signal);
    const p2 = dedupeRequest("k", () => d.promise);
    ac.abort();
    await expect(p1).rejects.toMatchObject({ name: "AbortError" });
    d.resolve("v");
    await expect(p2).resolves.toBe("v"); // survivor still gets its value
    expect(inner).not.toHaveBeenCalled(); // shared work was never cancelled
  });

  // …but once EVERY caller is gone the shared work must actually stop, or an abandoned
  // request would burn its whole retry ladder against the rate-limited upstream for nobody.
  it("aborts the shared work once the LAST caller drops out", async () => {
    const d = deferred<string>();
    let innerSignal: AbortSignal | undefined;
    const ac1 = new AbortController();
    const ac2 = new AbortController();
    const p1 = dedupeRequest("k", (s) => { innerSignal = s; return d.promise; }, ac1.signal);
    const p2 = dedupeRequest("k", () => d.promise, ac2.signal);

    ac1.abort();
    await expect(p1).rejects.toMatchObject({ name: "AbortError" });
    expect(innerSignal?.aborted).toBe(false); // p2 still holds a reference

    ac2.abort();
    await expect(p2).rejects.toMatchObject({ name: "AbortError" });
    expect(innerSignal?.aborted).toBe(true); // last one out cancels the shared request
  });

  it("a caller with no signal keeps the shared work alive", async () => {
    const d = deferred<string>();
    let innerSignal: AbortSignal | undefined;
    const ac = new AbortController();
    const p1 = dedupeRequest("k", (s) => { innerSignal = s; return d.promise; }, ac.signal);
    dedupeRequest("k", () => d.promise); // no signal → can never release
    ac.abort();
    await expect(p1).rejects.toMatchObject({ name: "AbortError" });
    expect(innerSignal?.aborted).toBe(false);
  });
});
