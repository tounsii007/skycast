import { afterEach, describe, expect, it, vi } from "vitest";

// The chat "chronometer": when EVERY provider is unavailable the route tells the
// client how long to wait, and the client/UI count that down. These tests pin the
// two pure pieces that decide the countdown VALUE:
//   1. soonestAvailableMs() — ms until the soonest RECOVERABLE provider frees up
//      (rate-limited drives the countdown; a dead key never does). Untested until
//      now, and it is the single source of truth for "how many seconds".
//   2. streamCopilot()'s 429 parsing — turns the route's Retry-After header / JSON
//      body into {status:'rate_limited', retryAfter}, with the right precedence,
//      rounding, and 30s default.
// The route's 429 gate and the component countdown are covered in
// route.providers.test.ts and CopilotChat.chronometer.test.tsx respectively.

import {
  clearCooldowns,
  markRateLimited,
  markUnavailable,
  soonestAvailableMs,
  type Provider,
} from "./copilot-providers";

const P = (name: string): Provider => ({ name, kind: "openai", endpoint: "x", model: "m", apiKey: "k" });
const T0 = 1_000_000; // fixed "now" base so every assertion is exact, no real clock.

describe("chronometer · soonestAvailableMs (the countdown's source of truth)", () => {
  afterEach(() => clearCooldowns());

  it("one recoverable provider cooling → exact ms remaining", () => {
    markRateLimited("a", 5000, T0); // until = T0 + 5000
    expect(soonestAvailableMs([P("a")], T0)).toBe(5000);
  });

  it("recoverable cooldown already expired → 0 (available now)", () => {
    markRateLimited("a", 5000, T0); // until = T0 + 5000
    expect(soonestAvailableMs([P("a")], T0 + 6000)).toBe(0);
  });

  it("multiple recoverable providers → the MINIMUM remaining wins", () => {
    markRateLimited("a", 5000, T0);
    markRateLimited("b", 8000, T0);
    expect(soonestAvailableMs([P("a"), P("b")], T0)).toBe(5000);
  });

  it("recoverable + UNAVAILABLE mix → the dead one is ignored, recoverable wins", () => {
    markRateLimited("a", 5000, T0); // recoverable
    markUnavailable("b", T0); // dead key — cooling but NOT recoverable
    expect(soonestAvailableMs([P("a"), P("b")], T0)).toBe(5000);
  });

  it("ALL unavailable (no recoverable provider) → 0: nothing to count down to", () => {
    markUnavailable("a", T0);
    markUnavailable("b", T0);
    expect(soonestAvailableMs([P("a"), P("b")], T0)).toBe(0);
  });

  it("at least one provider has no cooldown → 0 (usable right now)", () => {
    markRateLimited("a", 5000, T0); // a cooling
    // b has no cooldown entry → available immediately → soonest is 0.
    expect(soonestAvailableMs([P("a"), P("b")], T0)).toBe(0);
  });

  it("no cooldowns at all → 0", () => {
    expect(soonestAvailableMs([P("a"), P("b")], T0)).toBe(0);
  });

  it("empty provider list → 0", () => {
    expect(soonestAvailableMs([], T0)).toBe(0);
  });

  it("boundary: until == now → 0 (treated as available); until == now+1 → 1ms", () => {
    markRateLimited("a", 1000, T0); // until = T0 + 1000
    expect(soonestAvailableMs([P("a")], T0 + 1000)).toBe(0); // until <= now
    expect(soonestAvailableMs([P("a")], T0 + 999)).toBe(1); // one ms left
  });

  it("server-side cap: a huge retry hint is clamped to MAX_COOLDOWN_MS (15 min)", () => {
    markRateLimited("a", 2_000_000, T0); // 33min hint → capped to 900_000ms
    expect(soonestAvailableMs([P("a")], T0)).toBe(15 * 60_000);
  });

  it("a no-hint rate limit uses the default cooldown (≈60s), still recoverable", () => {
    markRateLimited("a", undefined, T0); // → DEFAULT_COOLDOWN_MS
    const ms = soonestAvailableMs([P("a")], T0);
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(15 * 60_000);
  });
});

/* --------------------------- client 429 parsing --------------------------- */

import { streamCopilot, type CopilotResult } from "./copilot-client";

// Minimal CopilotContext — streamCopilot only reads these to build the request
// body; for a 429 it returns before ever streaming, so this is plenty.
const CTX = {
  forecast: {
    timezone: "Europe/Berlin",
    current: {
      time: "2026-06-04T12:00", temperature: 20, apparentTemperature: 19, weatherCode: 1,
      humidity: 55, windSpeed: 12, windDirection: 200, windGusts: 22, uvIndex: 3, isDay: true,
    },
  },
  place: { name: "Berlin", admin1: "Berlin", country: "Germany", latitude: 52.52, longitude: 13.4 },
  units: "metric",
  lang: "en",
} as unknown as Parameters<typeof streamCopilot>[1];

const run = (res: Response): Promise<CopilotResult> => {
  vi.stubGlobal("fetch", vi.fn(async () => res));
  return streamCopilot("Wind in Berlin?", CTX, [], () => {});
};

describe("chronometer · streamCopilot maps a 429 to a countdown signal", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("Retry-After header present → rate_limited with that many seconds", async () => {
    const r = await run(new Response("", { status: 429, headers: { "retry-after": "5" } }));
    expect(r.status).toBe("rate_limited");
    expect(r.retryAfter).toBe(5);
    expect(r.text).toBe("");
  });

  it("no header but JSON body retryAfter → ceil of the body value", async () => {
    const r = await run(new Response(JSON.stringify({ error: "rate_limited", retryAfter: 3.2 }), {
      status: 429, headers: { "content-type": "application/json" },
    }));
    expect(r.status).toBe("rate_limited");
    expect(r.retryAfter).toBe(4); // Math.ceil(3.2)
  });

  it("neither header nor body → default 30s", async () => {
    const r = await run(new Response("", { status: 429 }));
    expect(r.status).toBe("rate_limited");
    expect(r.retryAfter).toBe(30);
  });

  it("a non-positive header ('0') is ignored → falls back to default 30s", async () => {
    const r = await run(new Response("not json", { status: 429, headers: { "retry-after": "0" } }));
    expect(r.status).toBe("rate_limited");
    expect(r.retryAfter).toBe(30);
  });

  it("header wins over the body when both are present", async () => {
    const r = await run(new Response(JSON.stringify({ retryAfter: 99 }), {
      status: 429, headers: { "content-type": "application/json", "retry-after": "7" },
    }));
    expect(r.retryAfter).toBe(7);
  });

  it("a 200 streamed answer is NOT rate-limited (online, no retryAfter)", async () => {
    const r = await run(new Response("Breezy in Berlin.", { status: 200 }));
    expect(r.status).toBe("online");
    expect(r.text).toBe("Breezy in Berlin.");
    expect(r.retryAfter).toBeUndefined();
  });
});
