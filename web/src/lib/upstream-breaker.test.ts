import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  __resetBreaker,
  __setBreakerClock,
  breakerHeaders,
  breakerStatus,
  noteUpstreamOk,
  noteUpstreamThrottled,
  upstreamBlockedMs,
} from "./upstream-breaker";

// Retrying a 429 is right for a momentary burst limit and pure waste for a daily quota. With the
// free tier exhausted, a single call cost ~24 s (3 client retries, Retry-After honoured up to 8 s)
// and every attempt travelled to the provider — cold city page 10.5 s, compare page 13.3 s. These
// tests pin the breaker that ends that, and equally the two ways it must NOT misbehave: it has to
// reopen the circuit when the upstream recovers, and it must never latch shut forever.

let now = 0;
beforeEach(() => {
  now = 1_000_000;
  __setBreakerClock(() => now);
  __resetBreaker();
});
afterEach(() => __setBreakerClock(null));

const tick = (ms: number) => (now += ms);

describe("circuits are isolated per family", () => {
  // The reason this exists: with a commercial key, `air`/`forecast` are on a 5M/mo budget but
  // `ensemble`/`flood` have no customer-* host and still 429 daily. A shared circuit would let a
  // flood throttle reject air. Trip `flood` hard; `air` must stay wide open.
  it("a tripped free family does not block a paid family", () => {
    for (let i = 0; i < 5; i++) noteUpstreamThrottled(600, "flood");
    expect(upstreamBlockedMs("flood")).toBeGreaterThan(0);
    expect(breakerStatus("flood").open).toBe(true);
    // The paid family never saw a throttle → its circuit is closed.
    expect(upstreamBlockedMs("air-quality")).toBe(0);
    expect(breakerStatus("air-quality").open).toBe(false);
  });

  it("a success on one family leaves another family's open circuit intact", () => {
    for (let i = 0; i < 5; i++) noteUpstreamThrottled(600, "ensemble");
    noteUpstreamOk("forecast"); // healthy forecast must not close the ensemble circuit
    expect(upstreamBlockedMs("ensemble")).toBeGreaterThan(0);
  });
});

describe("a passing burst does not trip the circuit", () => {
  it("tolerates throttles below the threshold", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    expect(upstreamBlockedMs()).toBe(0);
    expect(breakerStatus().open).toBe(false);
  });

  it("a success in between clears the strikes", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    noteUpstreamOk();
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    expect(breakerStatus().open).toBe(false);
  });
});

describe("sustained refusal opens the circuit", () => {
  it("trips on the third consecutive throttle", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    const s = breakerStatus();
    expect(s.open).toBe(true);
    expect(s.remainingMs).toBe(30_000);
  });

  it("blocks upstream calls while open", () => {
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    expect(upstreamBlockedMs()).toBe(30_000);
    tick(29_000);
    expect(upstreamBlockedMs()).toBe(1_000);
  });

  it("escalates the cooldown when the probe is refused again", () => {
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    const ladder = [30_000, 120_000, 600_000, 1_800_000];
    for (let rung = 0; rung < ladder.length; rung++) {
      expect(breakerStatus().remainingMs, `rung ${rung}`).toBe(ladder[rung]);
      tick(ladder[rung]);
      expect(upstreamBlockedMs(), "probe must be let through").toBe(0);
      noteUpstreamThrottled();
    }
    // Ladder is exhausted — it stays at the top rung rather than growing without bound.
    expect(breakerStatus().remainingMs).toBe(1_800_000);
  });
});

describe("half-open probing", () => {
  it("lets exactly ONE request through after the cooldown", () => {
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    tick(30_000);
    expect(upstreamBlockedMs()).toBe(0); // the probe
    expect(upstreamBlockedMs()).toBe(0); // still 0 — the window is genuinely open
    // …and a refusal immediately shuts it again.
    noteUpstreamThrottled();
    expect(upstreamBlockedMs()).toBeGreaterThan(0);
  });

  it("a successful probe closes the circuit completely", () => {
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    tick(30_000);
    upstreamBlockedMs();
    noteUpstreamOk();
    const s = breakerStatus();
    expect(s.open).toBe(false);
    expect(s.strikes).toBe(0);
    expect(s.trips).toBe(0);
    // And the NEXT incident starts from the bottom rung, not where we left off.
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    expect(breakerStatus().remainingMs).toBe(30_000);
  });

  it("never latches shut — the cooldown always elapses", () => {
    for (let i = 0; i < 3; i++) noteUpstreamThrottled();
    tick(3_600_001);
    expect(upstreamBlockedMs()).toBe(0);
  });
});

describe("Retry-After from the provider", () => {
  it("is honoured when it exceeds our own cooldown", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    noteUpstreamThrottled(600); // "come back in 10 minutes"
    expect(breakerStatus().remainingMs).toBe(600_000);
  });

  it("is ignored when shorter than our cooldown — we know we've been refused repeatedly", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    noteUpstreamThrottled(1);
    expect(breakerStatus().remainingMs).toBe(30_000);
  });

  it("cannot take the app offline, however large or malformed", () => {
    noteUpstreamThrottled();
    noteUpstreamThrottled();
    noteUpstreamThrottled(86_400); // a whole day
    expect(breakerStatus().remainingMs).toBe(3_600_000); // capped
    __resetBreaker();
    for (const bad of [NaN, Infinity, -5, null, undefined]) {
      __resetBreaker();
      noteUpstreamThrottled();
      noteUpstreamThrottled();
      noteUpstreamThrottled(bad as number);
      expect(breakerStatus().remainingMs, String(bad)).toBe(30_000);
    }
  });
});

describe("response headers", () => {
  it("tell the client not to retry, and for how long", () => {
    const h = breakerHeaders(45_000);
    expect(h["x-circuit-open"]).toBe("45");
    expect(h["retry-after"]).toBe("45");
  });

  it("never advertise a zero-second wait", () => {
    expect(breakerHeaders(1)["retry-after"]).toBe("1");
  });
});
