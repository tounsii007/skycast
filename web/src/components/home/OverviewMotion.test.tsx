import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// ── Guard for the phone-sized still-mode on the homepage overview ────────────────────────────
//
// The rule is split across three files on purpose (CSS cannot stop framer-motion; framer-motion
// cannot stop CSS keyframes), and each half is silently useless without the others:
//
//   • HomeBody sets `data-still="1"` on the board root — rename or drop it in a refactor and the
//     CSS half matches nothing, with no error anywhere.
//   • globals.css carries the `max-width` block that the attribute selects.
//   • OverviewMotion nests `reducedMotion="always"`, which is the only thing that reaches
//     framer-motion's rAF-driven inline styles.
//
// Verified live on 2026-08-28 against the dev server, counting `document.getAnimations()` inside
// the board through mount + hydration: 71 simultaneous animations at 1280px, 0 at 375px, and the
// boundary exactly on Tailwind's `sm` (639px → 0, 640px → 175 elements with a real duration).

const at = (p: string) => readFileSync(resolve(process.cwd(), p), "utf8");

const CSS = at("src/app/globals.css");
const HOME_BODY = at("src/components/home/HomeBody.tsx");
const OVERVIEW_MOTION = at("src/components/home/OverviewMotion.tsx");

describe("homepage still-mode on small viewports", () => {
  it("HomeBody marks the board with the attribute the CSS selects", () => {
    expect(HOME_BODY).toContain('data-still="1"');
  });

  it("the board is wrapped in OverviewMotion", () => {
    expect(HOME_BODY).toContain("<OverviewMotion>");
    expect(HOME_BODY).toContain("</OverviewMotion>");
  });

  it("OverviewMotion switches framer-motion to always-reduced below the breakpoint", () => {
    // The CSS half cannot reach framer-motion: it animates inline styles from its own rAF loop.
    expect(OVERVIEW_MOTION).toMatch(/reducedMotion=\{\s*small\s*\?\s*"always"\s*:\s*"user"\s*\}/);
  });

  it("globals.css stills the board under a max-width query, not app-wide", () => {
    const block = /@media \(max-width: 639\.98px\) \{([\s\S]*?)\n\}/.exec(CSS);
    expect(block, "the max-width still-mode block is missing from globals.css").not.toBeNull();
    const body = block![1];
    // Scoped by the attribute — an unscoped `*` here would still /hourly-weather and the city
    // views too, which share DashboardGate and the metric cards and keep their motion.
    expect(body).toContain('[data-still="1"]');
    for (const prop of [
      "animation-duration",
      "animation-iteration-count",
      "animation-delay",
      "transition-duration",
      "transition-delay",
    ]) {
      expect(body, `${prop} must be collapsed`).toContain(`${prop}:`);
    }
  });

  it("the breakpoint matches Tailwind's `sm` with no gap between the two rules", () => {
    // 639px would leave a fractional-width viewport matching NEITHER this rule nor `sm:` (640).
    expect(CSS).toContain("(max-width: 639.98px)");
    expect(at("src/lib/use-small-viewport.ts")).toContain("(max-width: 639.98px)");
  });
});
