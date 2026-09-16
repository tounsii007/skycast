import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// GUARD — a link that carries a language prefix must be gated by the LANGUAGE-AWARE predicate.
//
// On 16.09.2026 GSC listed 60,721 URLs as "Excluded by noindex"; 169 of 180 samples were localized
// twins (/de/outdoor-weather/germany/augsburg, /ja/fire-weather/italy/serramazzoni) crawled the day
// before. Every sibling strip filtered its neighbours with citySecondaryIndexable (50k, English) or
// cityMicroNicheIndexable (300k, English) and then linked the page in the reader's language, where
// the floor is 500k. The English predicates stay legitimate for English-only decisions, but no
// component under components/seo may pass them to a filter or read them for a city directly: every
// one of those views renders in all 34 languages.
const ROOTS = [resolve(__dirname, "../../components/seo"), resolve(__dirname, ".")];
const FORBIDDEN = [
  /\.filter\(\s*citySecondaryIndexable\s*\)/,
  /\.filter\(\s*cityMicroNicheIndexable\s*\)/,
  /\bcitySecondaryIndexable\(\s*city\s*\)/,
  /\bcityMicroNicheIndexable\(\s*city\s*\)/,
  /indexable\s*=\s*citySecondaryIndexable\b/,
];

function sources(dir: string): string[] {
  return readdirSync(dir)
    .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f) && f !== "robots.ts" && f !== "sitemap-source.ts")
    .map((f) => resolve(dir, f));
}

describe("localized link gate", () => {
  it("no view gates a (possibly localized) link with an English-only indexability predicate", () => {
    const hits: string[] = [];
    for (const root of ROOTS) {
      for (const file of sources(root)) {
        const lines = readFileSync(file, "utf8").split(/\r?\n/);
        lines.forEach((line, i) => {
          if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
          if (FORBIDDEN.some((re) => re.test(line))) hits.push(`${file}:${i + 1}: ${line.trim()}`);
        });
      }
    }
    expect(hits, hits.join("\n")).toEqual([]);
  });

  // The "Worldwide" strips linked the alias rows of CITIES (/fire-weather/indonesia/bali-denpasar,
  // /weather/portugal/lisbon-sintra) — both noindex live on 16.09.2026.
  it("world strips link the alias-free pool only", async () => {
    const { LINKABLE_CITIES, CITIES } = await import("@/lib/travel-data");
    expect(LINKABLE_CITIES.some((c) => c.name.includes("("))).toBe(false);
    expect(LINKABLE_CITIES.length).toBeGreaterThan(CITIES.length - 5);
    for (const f of ["WorldViewStrip.tsx", "SeoWorldStrip.tsx"]) {
      const src = readFileSync(resolve(ROOTS[0], f), "utf8");
      expect(src, f).not.toMatch(/import \{[^}]*\bCITIES\b[^}]*\} from "@\/lib\/travel-data"/);
    }
  });
});
