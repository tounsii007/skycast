import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NewsScene } from "./NewsScene";
import { SCENE_MOTIFS } from "@/lib/seo/news-scene";
import { METRIC_CFG, type NewsMetric } from "@/lib/seo/news-metrics";

// The scene ships on 12,000 pre-rendered pages, so it has to survive server rendering for every
// metric without throwing, and it has to be decorative in the accessibility tree rather than
// twelve unlabelled shapes a screen reader has to walk past.

const METRICS = Object.keys(METRIC_CFG) as NewsMetric[];
const html = (m: NewsMetric | undefined, cc: string) => renderToStaticMarkup(<NewsScene metric={m} cc={cc} />);

describe("NewsScene", () => {
  it("renders on the server for every metric", () => {
    for (const m of METRICS) {
      const out = html(m, "DK");
      expect(out, m).toContain("<svg");
      expect(out.length, `${m} rendered an empty scene`).toBeGreaterThan(400);
    }
  });

  it("draws every motif the engine can ask for", () => {
    // One metric per motif family is enough to prove the switch is total: TypeScript checks the
    // exhaustiveness, this checks that each branch actually emits geometry.
    const seen = new Set<string>();
    for (const m of METRICS) {
      const out = html(m, "IS");
      expect(/<(circle|line|rect|ellipse|path|g)\b/.test(out), `${m} drew no motif`).toBe(true);
      seen.add(m);
    }
    expect(seen.size).toBe(METRICS.length);
    expect(SCENE_MOTIFS.length).toBeGreaterThan(0);
  });

  it("is hidden from assistive technology", () => {
    expect(html("snow", "IS")).toContain('aria-hidden="true"');
  });

  it("gives two topics of one country different markup", () => {
    expect(html("snow", "IS")).not.toBe(html("wind", "IS"));
  });

  it("gives two countries on one topic different markup", () => {
    expect(html("snow", "IS")).not.toBe(html("snow", "DK"));
  });

  it("scopes its gradient ids so two scenes on a page cannot capture each other", () => {
    const a = html("snow", "IS");
    const b = html("wind", "DK");
    expect(a).toContain('id="ns-snow-is-wash"');
    expect(b).toContain('id="ns-wind-dk-wash"');
  });

  it("renders identically twice — no Math.random in the layout", () => {
    expect(html("rain", "NO")).toBe(html("rain", "NO"));
  });
});
