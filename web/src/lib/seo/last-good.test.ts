import { describe, it, expect, beforeEach } from "vitest";
import { __clearKvMem } from "@/lib/server/kv-cache";
import { lastGoodJson, hasLastGood } from "./last-good";

/**
 * The behaviour these cases pin is the one that was missing on 25.08.2026, when 376 of 384
 * /weather-news URLs served `noindex`: a producer that comes back empty must not be allowed to
 * decide that a page has no data. The empty answer was real — the upstream sheds point-fetches
 * under concurrency, and Googlebot crawls concurrently — but it was transient, and ISR pinned it.
 */

const good = [1, 2, 3];
const enough = (v: number[]) => v.length >= 3;

describe("lastGoodJson", () => {
  beforeEach(() => __clearKvMem());

  it("returns and caches a good value", async () => {
    let runs = 0;
    const produce = async () => { runs++; return good; };
    const a = await lastGoodJson("k", 60, produce, enough);
    const b = await lastGoodJson("k", 60, produce, enough);
    expect(a.value).toEqual(good);
    expect(b.value).toEqual(good);
    expect(runs, "the second call is served from cache").toBe(1);
  });

  // freshTtl 0 stores the FRESH key already expired while the last-good key keeps its own long
  // TTL — which is exactly the state a page is in when its ranking has gone stale and the next
  // build fails. Without it the second call would just hit the fresh cache and prove nothing.
  it("serves the LAST GOOD value when the producer comes back empty", async () => {
    await lastGoodJson("k", 0, async () => good, enough);
    const out = await lastGoodJson("k", 0, async () => [], enough);
    expect(out.value, "an empty run must not erase a working page").toEqual(good);
  });

  it("serves the last good value when the producer THROWS", async () => {
    await lastGoodJson("k", 0, async () => good, enough);
    const out = await lastGoodJson("k", 0, async () => { throw new Error("upstream 429"); }, enough);
    expect(out.value).toEqual(good);
  });

  it("degrades to the empty value only when there is no last good one", async () => {
    const out = await lastGoodJson("cold", 60, async () => [], enough);
    expect(out.value).toEqual([]);
  });

  it("throws when the producer fails on a cold cache — the caller decides how to degrade", async () => {
    await expect(lastGoodJson("cold2", 60, async () => { throw new Error("boom"); }, enough)).rejects.toThrow();
  });

  it("stamps the value with the time it was PRODUCED, not the time it was read", async () => {
    const at = "2026-08-25T10:00:00.000Z";
    const first = await lastGoodJson("k", 0, async () => good, enough, () => new Date(at));
    expect(first.at).toBe(at);
    // A later read that falls back to the last good value keeps the ORIGINAL timestamp, so a page
    // rendering an hour-old ranking says "as of an hour ago" instead of claiming to be current.
    const later = await lastGoodJson("k", 0, async () => [], enough, () => new Date("2026-08-25T11:00:00.000Z"));
    expect(later.at).toBe(at);
  });

  it("hasLastGood reports what the sitemap needs to know", async () => {
    expect(await hasLastGood("topic")).toBe(false);
    await lastGoodJson("topic", 60, async () => good, enough);
    expect(await hasLastGood("topic")).toBe(true);
    // An empty run never creates one, so a topic that has never had data is never advertised.
    expect(await hasLastGood("other")).toBe(false);
    await lastGoodJson("other", 60, async () => [], enough);
    expect(await hasLastGood("other")).toBe(false);
  });
});
