// @vitest-environment jsdom
//
// Accessibility net for the SSR internal-link sections shipped in the SEO work
// (HomeExplore, ViewExplore, LegalLinks). These are server components (sync, no data
// fetch) that emit a lot of navigation markup — nav landmarks, headings, link lists —
// so a dropped aria-label or a broken heading order is exactly the kind of silent
// regression axe catches. Semantic rules stay ON; only the layout-dependent /
// page-level rules jsdom can't evaluate are disabled.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { render, cleanup } from "@testing-library/react";
import axe from "axe-core";
import { HomeExplore } from "./HomeExplore";
import { ViewExplore } from "./ViewExplore";
import { LegalLinks } from "./LegalLinks";
import { homeExploreCities } from "@/lib/seo/internal-links";

const JSDOM_BLIND_RULES = {
  "color-contrast": { enabled: false },
  region: { enabled: false },
  "landmark-one-main": { enabled: false },
  "page-has-heading-one": { enabled: false },
  bypass: { enabled: false },
} as const;

async function violations(ui: React.ReactElement) {
  const { container } = render(ui);
  const results = await axe.run(container, { rules: JSDOM_BLIND_RULES, elementRef: false });
  return results.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(" ")) }));
}

// Warm the ~50 MB place dataset once so the first city-backed render isn't billed the
// one-off build against the per-test budget.
beforeAll(() => {
  homeExploreCities();
}, 90_000);
afterAll(cleanup);

describe("a11y (axe) — SSR explore sections", () => {
  it("HomeExplore has no semantic violations", async () => {
    const v = await violations(<HomeExplore />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("ViewExplore has no semantic violations", async () => {
    const v = await violations(<ViewExplore view="hourly" />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("LegalLinks has no semantic violations", async () => {
    const v = await violations(<LegalLinks current="about" />);
    expect(v, JSON.stringify(v, null, 2)).toEqual([]);
  });

  it("every explore link exposes a non-empty accessible name", async () => {
    const { container } = render(<HomeExplore />);
    const links = Array.from(container.querySelectorAll("a"));
    expect(links.length).toBeGreaterThan(20);
    for (const a of links) {
      expect((a.textContent ?? "").trim().length, a.getAttribute("href") ?? "").toBeGreaterThan(0);
    }
  });
});
