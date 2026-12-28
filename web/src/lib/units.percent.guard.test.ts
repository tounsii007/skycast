import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fmtPercent } from "./units";

// Twenty-eight of the thirty-four languages set a NO-BREAK space before the percent sign, and
// six do not. `fmtPercent` knows which, and seo/typography.guard.test.ts holds the same table
// over the authored prose — but the components rendered the sign themselves, as
// `` `${fmtNum(x, tag)}%` ``, so the rule stopped at the edge of the text.
//
// The result was both forms on ONE page: the French summary of /fr/weather/france/paris read
// "Humidité 60 %" while the chip above it read "96%". Forty-four of those were rewritten to
// fmtPercent; this keeps the next one from being written.
//
// Narrow on purpose. A percent inside a style attribute is a CSS length and has nothing to do
// with language, so only the call to the number formatter is gated.

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    if (e === "node_modules" || e === ".next") continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(e) && !/\.test\./.test(e)) out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

const SRC = resolve(__dirname, "..");

describe("the percent sign is spaced the way each language spaces it", () => {
  it("puts the no-break space where the language wants one", () => {
    const NBSP = String.fromCharCode(0x00a0);
    expect(fmtPercent(60, "fr")).toBe(`60${NBSP}%`);
    expect(fmtPercent(60, "fr-FR")).toBe(`60${NBSP}%`);
    expect(fmtPercent(60, "de")).toBe(`60${NBSP}%`);
    // …and leaves it out where a Latin space would be wrong.
    expect(fmtPercent(60, "en")).toBe("60%");
    expect(fmtPercent(60, "ja")).toBe("60%");
    expect(fmtPercent(60, "ar")).toBe("60%");
  });

  it("is never bypassed by a component writing the sign itself", () => {
    const files = walk(SRC);
    expect(files.length).toBeGreaterThan(300);
    const bad: string[] = [];
    for (const p of files) {
      const src = readFileSync(p, "utf8");
      // Also check JSX in the overview components covered by this formatting pass.
      const overview = /\/dashboard\/(?:TenDay|Metrics|StatsChart|HourlyStrip|NextHours)\.tsx$/.test(p);
      const formatWithBarePercent = overview
        ? /\{fmtNum\((?:[^{}]|\{[^{}]*\})*\)\}%/g
        : /\$\{fmtNum\((?:[^{}]|\{[^{}]*\})*\)\}%/g;
      for (const m of src.matchAll(formatWithBarePercent)) {
        bad.push(`${p.replace(/^.*\/src\//, "src/")}: ${m[0].slice(0, 70)}`);
      }
    }
    expect(bad.slice(0, 10).join("\n")).toBe("");
  });
});
