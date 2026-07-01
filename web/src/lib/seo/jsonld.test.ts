import { describe, it, expect } from "vitest";
import { jsonLdScript, webPageLd } from "./jsonld";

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

describe("webPageLd", () => {
  it("links into the site/org entity graph and omits optional fields when unset", () => {
    const ld = webPageLd({ path: "/weather/france/paris", name: "Paris Weather Forecast" }) as Record<string, unknown>;
    expect(ld["@type"]).toBe("WebPage");
    expect(ld.isPartOf).toEqual({ "@id": expect.stringContaining("/#website") });
    expect(ld.publisher).toEqual({ "@id": expect.stringContaining("/#org") });
    expect(ld).not.toHaveProperty("speakable");
    expect(ld).not.toHaveProperty("primaryImageOfPage");
  });

  it("emits a SpeakableSpecification and primaryImageOfPage when provided", () => {
    const ld = webPageLd({
      path: "/weather/france/paris",
      name: "Paris Weather Forecast",
      speakable: ["[data-speakable]"],
      primaryImage: "https://weathervio.com/og/city?c=Paris",
    }) as Record<string, unknown>;
    expect(ld.speakable).toEqual({ "@type": "SpeakableSpecification", cssSelector: ["[data-speakable]"] });
    expect(ld.primaryImageOfPage).toEqual({ "@type": "ImageObject", url: "https://weathervio.com/og/city?c=Paris" });
  });
});
