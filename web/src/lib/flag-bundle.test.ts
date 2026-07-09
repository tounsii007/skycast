import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { allCountriesDetailed } from "@/lib/seo/locations";

// Guards the BUNDLED country flags (public/flags/<cc>.svg) that components/ui/Flag renders
// as static same-origin assets. Before bundling, /countries proxied ~200 flags to flagcdn at
// once and the burst left many countries showing a bare ISO code; this test fails if the
// bundle regresses (missing / empty flags) so the "all flags on open" fix can't silently rot.
// Regenerate with `node scripts/download-flags.mjs`.
const FLAGS_DIR = join(process.cwd(), "public", "flags");

// The country codes that were showing as ISO-code placeholders in the /countries screenshot,
// plus a spread of major countries — every one MUST have a bundled flag.
const MUST_HAVE = [
  "cn", "fi", "be", "kr", "ch", "se", "ae", "jp", "dz", "id", "gr", "sg", // the regressed ones
  "de", "us", "gb", "fr", "es", "it", "pt", "nl", "br", "in", "mx", "ca", "au", "ru", "tr",
  "za", "eg", "sa", "ma", "dk", "no", "pl", "cz", "at", "ie", "gr", "th", "vn", "ph", "ng",
];

describe("bundled country flags", () => {
  const files = existsSync(FLAGS_DIR) ? readdirSync(FLAGS_DIR).filter((f) => f.endsWith(".svg")) : [];

  it("bundles the full ISO-2 set (≥ 240 flags)", () => {
    expect(files.length).toBeGreaterThanOrEqual(240);
  });

  it("has a flag for every previously-missing / major country", () => {
    const missing = MUST_HAVE.filter((cc) => !existsSync(join(FLAGS_DIR, `${cc}.svg`)));
    expect(missing).toEqual([]);
  });

  it("every bundled flag is a non-trivial SVG", () => {
    const bad: string[] = [];
    for (const f of files) {
      const s = readFileSync(join(FLAGS_DIR, f), "utf8").slice(0, 400).toLowerCase();
      if (readFileSync(join(FLAGS_DIR, f)).length < 60 || !s.includes("<svg")) bad.push(f);
    }
    expect(bad).toEqual([]);
  });

  // The real guarantee behind the fix: EVERY country the /countries page renders (its data
  // comes from allCountriesDetailed) must have a bundled flag, so none falls back to a code.
  // Generous timeout: allCountriesDetailed() builds the ~50 MB world-places index on first
  // call (seconds in CI, longer on a RAM-starved box) — the import cost, not the assertion.
  it("every country on the /countries page has a bundled flag", { timeout: 120_000 }, () => {
    const missing = allCountriesDetailed()
      .map((c) => c.cc.toLowerCase())
      .filter((cc) => /^[a-z]{2}$/.test(cc)) // ignore any non-ISO-2 pseudo-entries
      .filter((cc, i, a) => a.indexOf(cc) === i)
      .filter((cc) => !existsSync(join(FLAGS_DIR, `${cc}.svg`)));
    expect(missing).toEqual([]);
  });
});
