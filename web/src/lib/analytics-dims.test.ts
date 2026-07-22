import { describe, it, expect } from "vitest";
import { normalizePagePath, categoryOf } from "./analytics-dims";

describe("normalizePagePath — charset + bound guard", () => {
  it("strips the locale prefix and query/hash", () => {
    expect(normalizePagePath("/de/weather/berlin?x=1#h")).toBe("/weather/berlin");
    expect(normalizePagePath("/en/weather/berlin")).toBe("/weather/berlin");
  });

  it("folds the home page to /", () => {
    expect(normalizePagePath("/")).toBe("/");
    expect(normalizePagePath("/de")).toBe("/");
  });

  it("drops non-URL-safe characters so arbitrary strings can't be persisted", () => {
    // Attacker-chosen garbage must not survive into the bounded page_stats store.
    // Dangerous chars (<>()) stripped; the "/" of "</" survives as a legit separator.
    expect(normalizePagePath("/weather/<script>alert(1)</script>")).toBe("/weather/scriptalert1/script");
    expect(normalizePagePath("/x/日本語/ünïcødé")).toBe("/x/ncd"); // non-ASCII stripped, ASCII survivors kept
    expect(normalizePagePath("/a b/c\td")).toBe("/ab/cd"); // whitespace stripped
  });

  it("collapses repeated slashes and caps length at 128", () => {
    expect(normalizePagePath("/a////b")).toBe("/a/b");
    expect(normalizePagePath("/" + "z".repeat(500)).length).toBeLessThanOrEqual(128);
  });

  it("categoryOf reads the first segment (or home)", () => {
    expect(categoryOf("/weather/berlin")).toBe("weather");
    expect(categoryOf("/")).toBe("home");
  });
});
