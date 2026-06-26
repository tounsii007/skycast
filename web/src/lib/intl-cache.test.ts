import { describe, it, expect } from "vitest";
import { dtf } from "./intl-cache";

// dtf memoizes Intl.DateTimeFormat per (locale, options) so hover-driven re-renders
// don't reconstruct an expensive formatter each time. The contract: same args →
// SAME instance; different args → different instance; output still correct.
describe("dtf (cached Intl.DateTimeFormat)", () => {
  it("returns the SAME instance for identical (locale, options)", () => {
    const a = dtf("en-US", { hour: "2-digit", minute: "2-digit" });
    const b = dtf("en-US", { hour: "2-digit", minute: "2-digit" });
    expect(a).toBe(b);
  });

  it("returns a DIFFERENT instance for different options or locale", () => {
    const base = dtf("en-US", { hour: "2-digit" });
    expect(dtf("en-US", { minute: "2-digit" })).not.toBe(base);
    expect(dtf("de-DE", { hour: "2-digit" })).not.toBe(base);
  });

  it("still produces a working formatter", () => {
    const f = dtf("en-US", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" });
    expect(f.format(new Date("2026-06-26T12:00:00Z"))).toBe("06/26/2026");
  });
});
