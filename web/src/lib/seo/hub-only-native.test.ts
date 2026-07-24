import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { SEO_NATIVE, SEO_NATIVE_HUB_ONLY } from "@/proxy";

// climate, weather-history and weather-compare localize only their BARE hub — the per-place
// sub-pages have no localized twin and stay EN-consolidated. The proxy enforces that split; these
// tests keep the wiring honest so a future edit can't quietly route /<lang>/climate/<city> into
// app/[lang] (a 404) or forget the localized hub.
const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("hub-only native views", () => {
  it("every hub-only view is also a full SEO_NATIVE entry", () => {
    for (const v of SEO_NATIVE_HUB_ONLY) expect(SEO_NATIVE.has(v), v).toBe(true);
  });

  it("each has a bare hub twin but NO [slug] twin under app/[lang]", () => {
    for (const v of SEO_NATIVE_HUB_ONLY) {
      expect(() => read(`src/app/[lang]/${v}/page.tsx`), `${v} hub twin`).not.toThrow();
      // A [slug] twin would make the proxy's hub-only split wrong (it would 404 or double-serve).
      expect(() => read(`src/app/[lang]/${v}/[slug]/page.tsx`)).toThrow();
      expect(() => read(`src/app/[lang]/${v}/[...slug]/page.tsx`)).toThrow();
    }
  });

  it("the twins carry localized metadata", () => {
    expect(read("src/app/[lang]/climate/page.tsx")).toMatch(/localizedViewMetadata/);
    expect(read("src/app/[lang]/weather-history/page.tsx")).toMatch(/localizedViewMetadata/);
    expect(read("src/app/[lang]/weather-compare/page.tsx")).toMatch(/compareHubMetadata\(lang\)/);
    expect(read("src/components/seo/CompareHubView.tsx")).toMatch(/lang \?\? loc\.code/);
  });
});
