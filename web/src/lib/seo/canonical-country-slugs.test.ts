import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { countrySlugFromCode } from "@/lib/slug";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";

// Hand-written internal links carry the country slug as a literal, and two of them had drifted
// off the canonical form: the footer linked /weather/turkey/istanbul and
// /weather/hong-kong/hong-kong on EVERY page. Both return 200 — the resolver accepts the older
// spelling — but they self-canonicalise to /turkiye/ and /hong-kong-sar-china/, so the site was
// pointing its own crawl budget at URLs it then disavows. countrySlugFromCode is the same
// derivation the canonical uses, so a literal that is not in its output is by definition stale.
const ROOT = join(__dirname, "..", "..");
const FILES_WITH_HANDWRITTEN_LINKS = [
  "components/seo/SeoFooter.tsx",
  "lib/seo/internal-links.ts",
];

const CANONICAL = new Set(
  COUNTRIES_STATIC.map((c) => countrySlugFromCode(c.cc)).filter(Boolean),
);

describe("hand-written country links use the canonical slug", () => {
  it("the canonical set is derived, not empty", () => {
    expect(CANONICAL.size).toBeGreaterThan(200);
    expect(CANONICAL.has("turkiye")).toBe(true);
    expect(CANONICAL.has("turkey")).toBe(false);
    expect(CANONICAL.has("hong-kong")).toBe(true);
    // Seit 08.09.2026 abgeloest — ein Link darauf ist ab jetzt genau so veraltet wie /turkey/.
    expect(CANONICAL.has("hong-kong-sar-china")).toBe(false);
  });

  for (const file of FILES_WITH_HANDWRITTEN_LINKS) {
    it(`${file} has no stale /weather/<country>/ or /country/<slug> literal`, () => {
      const src = readFileSync(join(ROOT, file), "utf8");
      const segs = new Set<string>();
      for (const m of src.matchAll(/"\/weather\/([a-z0-9-]+)\/[a-z0-9-]/g)) segs.add(m[1]);
      for (const m of src.matchAll(/"\/country\/([a-z0-9-]+)"/g)) segs.add(m[1]);
      const stale = [...segs].filter((s) => !CANONICAL.has(s));
      expect(stale, `not canonical country slugs: ${stale.join(", ")}`).toEqual([]);
    });
  }
});
