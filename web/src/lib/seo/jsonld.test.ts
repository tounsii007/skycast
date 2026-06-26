import { describe, it, expect } from "vitest";
import { jsonLdScript } from "./jsonld";

// jsonLdScript is the XSS boundary for every inline <script type="application/ld+json">
// across the SEO pages (20+ call sites). It must escape "<" so a value (e.g. a city
// name pulled from upstream data) can never break out of the <script> element with
// </script>, while still emitting valid, round-trippable JSON.
describe("jsonLdScript (inline ld+json XSS escaping)", () => {
  it("escapes every '<' as \\u003c so a payload can't break out of the script tag", () => {
    const out = jsonLdScript([{ name: "</script><img src=x onerror=alert(1)>" }]);
    expect(out).not.toContain("<"); // no literal '<' survives
    expect(out.toLowerCase()).not.toContain("</script");
    expect(out).toContain("\\u003c");
  });

  it("still produces valid JSON that round-trips the original data", () => {
    const blocks = [{ "@type": "Place", name: "Aix <test>", n: 3 }];
    // < parses back to '<', so the data is preserved for crawlers.
    expect(JSON.parse(jsonLdScript(blocks))).toEqual(blocks);
  });

  it("escapes '<' in keys as well as values", () => {
    const out = jsonLdScript([{ "<k>": "<v>" }]);
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual([{ "<k>": "<v>" }]);
  });

  it("serializes multiple blocks as a JSON array", () => {
    expect(JSON.parse(jsonLdScript([{ a: 1 }, { b: 2 }]))).toEqual([{ a: 1 }, { b: 2 }]);
  });
});
