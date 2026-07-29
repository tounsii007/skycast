import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { APP_VERSION } from "./version";

// Guard the two version sources from drifting: lib/version.ts (what the UI + <meta> show) MUST equal
// package.json's "version". They silently diverged once — package.json advanced to 1.16.x while the
// displayed APP_VERSION was left at 1.15.0 — so the app showed a stale version. This test fails the
// build if only one is bumped.
describe("app version", () => {
  it("APP_VERSION stays in sync with package.json", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
    expect(APP_VERSION).toBe(pkg.version);
  });

  it("follows the rolling scheme (three numeric parts, none over 99)", () => {
    const parts = APP_VERSION.split(".");
    expect(parts).toHaveLength(3);
    for (const s of parts) {
      const n = Number(s);
      expect(Number.isInteger(n), s).toBe(true);
      expect(n, s).toBeGreaterThanOrEqual(0);
      expect(n, s).toBeLessThanOrEqual(99);
    }
  });
});
