import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { APP_VERSION } from "./version";

// Guard the THREE version sources from drifting. lib/version.ts (what the UI + <meta> show) and
// package.json's "version" MUST be equal — they silently diverged once, package.json advancing to
// 1.16.x while the displayed APP_VERSION was left at 1.15.0, so the app showed a stale version.
//
// package-lock.json carries the SAME version twice (its top-level field and its packages[""] entry)
// and was missing from this guard, which is exactly how it stayed frozen at 1.15.0 from 2026-07-28
// until 1.20.98 — 82 bumps during which npm would have rewritten it on any lockfile-touching
// install, quietly reverting whatever a release script had put there. The sibling app
// (wetter-getter-frontend) keeps all of its copies in sync, so consistency is the intended state.
describe("app version", () => {
  it("APP_VERSION stays in sync with package.json", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
    expect(APP_VERSION).toBe(pkg.version);
  });

  it("package-lock.json records the same version, in both places it states it", () => {
    const lock = JSON.parse(readFileSync(new URL("../../package-lock.json", import.meta.url), "utf8"));
    expect(lock.version, "package-lock.json top-level version").toBe(APP_VERSION);
    expect(lock.packages[""].version, 'package-lock.json packages[""] version').toBe(APP_VERSION);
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

  it("bumping the app version leaves every dependency's version alone", () => {
    // The three guards above check the four app-version fields agree with each other. Nothing
    // checked that a bump touched ONLY those four — and a blind global replace of the old version
    // string in package-lock.json rewrites any dependency whose own version happens to match.
    // Measured 22.08.2026: node_modules/lucide-react had been dragged from its real 1.21.0 to
    // 1.21.2 by the v1.21.1 and v1.21.2 bumps, while its resolved tarball and integrity hash still
    // pointed at 1.21.0. It only started colliding once the app reached the 1.21.x series.
    //
    // Every locked entry states its version twice — the "version" field and the version embedded
    // in the "resolved" tarball URL — so they are each other's checksum.
    const lock = JSON.parse(readFileSync(new URL("../../package-lock.json", import.meta.url), "utf8"));
    const mismatched: string[] = [];
    for (const [path, entry] of Object.entries(lock.packages as Record<string, { version?: string; resolved?: string }>)) {
      if (!path || !entry.resolved || !entry.version) continue;
      const m = String(entry.resolved).match(/\/-\/.+-(\d+\.\d+\.\d+[^/]*)\.tgz$/);
      if (m && m[1] !== entry.version) mismatched.push(`${path}: states ${entry.version}, tarball is ${m[1]}`);
    }
    expect(mismatched).toEqual([]);
  });
});
