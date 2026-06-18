import { describe, it, expect } from "vitest";
import {
  clientIp,
  SlidingWindowLimiter,
  GlobalRateLimiter,
  GlobalDailyCounter,
  ConcurrencyLimiter,
} from "@/lib/rate-limit";

const reqWith = (headers: Record<string, string>): Request =>
  new Request("https://example.test/api/copilot", { headers });

// clientIp now takes an explicit `trustProxy` flag (S2): the forwarded headers
// are only honoured when the deployment opts in via TRUSTED_PROXY. These cases
// pass `true` because they exercise exactly that proxy-trusted parsing path.
describe("clientIp (trustProxy = true)", () => {
  it("uses the first x-forwarded-for hop", () => {
    expect(clientIp(reqWith({ "x-forwarded-for": "203.0.113.7, 70.41.3.18, 150.172.238.178" }), true)).toBe(
      "203.0.113.7",
    );
  });
  it("trims whitespace around the first hop", () => {
    expect(clientIp(reqWith({ "x-forwarded-for": "  198.51.100.2 , 10.0.0.1" }), true)).toBe("198.51.100.2");
  });
  it("falls back to x-real-ip when XFF is absent", () => {
    expect(clientIp(reqWith({ "x-real-ip": "192.0.2.44" }), true)).toBe("192.0.2.44");
  });
  it("falls back to x-real-ip when XFF is present but empty", () => {
    expect(clientIp(reqWith({ "x-forwarded-for": "", "x-real-ip": "192.0.2.99" }), true)).toBe("192.0.2.99");
  });
  it("returns 'unknown' when no proxy headers exist (shared bucket)", () => {
    expect(clientIp(reqWith({}), true)).toBe("unknown");
  });
});

// S2: with no trusted proxy the forwarded headers are spoofable, so they must be
// IGNORED — every caller collapses into ONE shared, non-spoofable bucket so XFF
// rotation can't mint a fresh per-IP bucket on each request.
describe("clientIp (trustProxy = false)", () => {
  it("ignores spoofable XFF/XRI and returns one shared bucket", () => {
    expect(clientIp(reqWith({ "x-forwarded-for": "203.0.113.7" }), false)).toBe("untrusted");
    expect(clientIp(reqWith({ "x-real-ip": "192.0.2.44" }), false)).toBe("untrusted");
    // Two different spoofed IPs map to the SAME key → no per-request bucket churn.
    expect(clientIp(reqWith({ "x-forwarded-for": "1.1.1.1" }), false)).toBe(
      clientIp(reqWith({ "x-forwarded-for": "2.2.2.2" }), false),
    );
  });
});

describe("SlidingWindowLimiter", () => {
  it("allows up to the limit then blocks within the window", () => {
    const l = new SlidingWindowLimiter(3, 1000);
    const t0 = 1_000_000;
    expect(l.take("ip", t0)).toBe(true);
    expect(l.take("ip", t0 + 1)).toBe(true);
    expect(l.take("ip", t0 + 2)).toBe(true);
    expect(l.take("ip", t0 + 3)).toBe(false); // 4th hit blocked
  });

  it("keys clients independently", () => {
    const l = new SlidingWindowLimiter(1, 1000);
    const t0 = 2_000_000;
    expect(l.take("a", t0)).toBe(true);
    expect(l.take("a", t0)).toBe(false);
    expect(l.take("b", t0)).toBe(true); // different key, own bucket
  });

  it("lets old hits age out so the window slides", () => {
    const l = new SlidingWindowLimiter(2, 1000);
    const t0 = 3_000_000;
    expect(l.take("ip", t0)).toBe(true);
    expect(l.take("ip", t0 + 10)).toBe(true);
    expect(l.take("ip", t0 + 20)).toBe(false); // full
    // After the first two hits age out of the 1000ms window, capacity frees up.
    expect(l.take("ip", t0 + 1100)).toBe(true);
  });

  it("reset() clears all buckets", () => {
    const l = new SlidingWindowLimiter(1, 1000);
    const t0 = 4_000_000;
    expect(l.take("ip", t0)).toBe(true);
    expect(l.take("ip", t0)).toBe(false);
    l.reset();
    expect(l.take("ip", t0)).toBe(true);
  });
});

describe("GlobalRateLimiter", () => {
  it("caps total hits across all callers regardless of key", () => {
    const g = new GlobalRateLimiter(2, 1000);
    const t0 = 5_000_000;
    expect(g.take(t0)).toBe(true);
    expect(g.take(t0 + 1)).toBe(true);
    expect(g.take(t0 + 2)).toBe(false);
  });

  it("slides as old hits expire", () => {
    const g = new GlobalRateLimiter(1, 1000);
    const t0 = 6_000_000;
    expect(g.take(t0)).toBe(true);
    expect(g.take(t0 + 500)).toBe(false);
    expect(g.take(t0 + 1001)).toBe(true); // first hit aged out
  });

  it("reset() clears the global bucket", () => {
    const g = new GlobalRateLimiter(1, 1000);
    const t0 = 7_000_000;
    expect(g.take(t0)).toBe(true);
    expect(g.take(t0)).toBe(false);
    g.reset();
    expect(g.take(t0)).toBe(true);
  });

  it("peek() reports admission without consuming a hit", () => {
    const g = new GlobalRateLimiter(1, 1000);
    const t0 = 7_500_000;
    expect(g.peek(t0)).toBe(true); // would be allowed…
    expect(g.peek(t0)).toBe(true); // …and peeking again does NOT consume it
    expect(g.take(t0)).toBe(true);
    expect(g.peek(t0)).toBe(false); // now full → next take would be denied
  });
});

describe("GlobalDailyCounter", () => {
  it("blocks once the hard cap is reached and does not decay within the window", () => {
    const c = new GlobalDailyCounter(2, 1000);
    const t0 = 8_000_000;
    expect(c.take(t0)).toBe(true);
    expect(c.take(t0 + 100)).toBe(true);
    expect(c.take(t0 + 200)).toBe(false);
    // Still blocked late in the window — a hard ceiling, not a sliding window.
    expect(c.take(t0 + 999)).toBe(false);
  });

  it("rolls over and resets the count once the window fully elapses", () => {
    const c = new GlobalDailyCounter(1);
    const day = 24 * 60 * 60 * 1000;
    const t0 = 9_000_000;
    expect(c.take(t0)).toBe(true);
    expect(c.take(t0 + 1)).toBe(false);
    expect(c.take(t0 + day)).toBe(true); // new window
  });

  it("defaults to a one-UTC-day window", () => {
    const c = new GlobalDailyCounter(1);
    // windowStart anchors at 0, so a now within the first day shares that window.
    const t0 = 1_000; // 1s into the window
    expect(c.take(t0)).toBe(true);
    expect(c.take(23 * 60 * 60 * 1000)).toBe(false); // still inside the same 24h window
  });

  it("reset() clears the counter and window", () => {
    const c = new GlobalDailyCounter(1, 1000);
    const t0 = 11_000_000;
    expect(c.take(t0)).toBe(true);
    expect(c.take(t0)).toBe(false);
    c.reset();
    expect(c.take(t0)).toBe(true);
  });

  it("peek() reports admission without incrementing the count", () => {
    const c = new GlobalDailyCounter(1, 1000);
    const t0 = 12_000_000;
    expect(c.peek(t0)).toBe(true); // budget free…
    expect(c.peek(t0)).toBe(true); // …peeking again does NOT spend it
    expect(c.take(t0)).toBe(true);
    expect(c.peek(t0)).toBe(false); // hard cap reached → next take denied
  });
});

describe("ConcurrencyLimiter", () => {
  it("grants up to max slots then refuses", () => {
    const c = new ConcurrencyLimiter(2);
    const r1 = c.tryAcquire();
    const r2 = c.tryAcquire();
    expect(r1).toBeTypeOf("function");
    expect(r2).toBeTypeOf("function");
    expect(c.tryAcquire()).toBeNull();
  });

  it("frees a slot on release so a new acquire succeeds", () => {
    const c = new ConcurrencyLimiter(1);
    const r1 = c.tryAcquire();
    expect(c.tryAcquire()).toBeNull();
    r1!();
    expect(c.tryAcquire()).toBeTypeOf("function");
  });

  it("is idempotent — releasing twice frees only one slot", () => {
    const c = new ConcurrencyLimiter(1);
    const r1 = c.tryAcquire();
    const r2Placeholder = c.tryAcquire(); // null, cap reached
    expect(r2Placeholder).toBeNull();
    r1!();
    r1!(); // second release is a no-op
    const a = c.tryAcquire();
    expect(a).toBeTypeOf("function");
    expect(c.tryAcquire()).toBeNull(); // not double-freed
  });

  it("reset() restores full capacity", () => {
    const c = new ConcurrencyLimiter(1);
    c.tryAcquire();
    expect(c.tryAcquire()).toBeNull();
    c.reset();
    expect(c.tryAcquire()).toBeTypeOf("function");
  });
});
