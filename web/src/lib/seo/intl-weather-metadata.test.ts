import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";

// The <title> and <meta description> of the localized weather tree carried the RAW English city
// and country while the body of the same page was fully translated. Measured live on 22.08.2026:
//
//   /de/weather/italy/rome/tomorrow   h1 "Wetter in Rom morgen"
//                                     title "Wetter Rome morgen"
//                                     desc  "Das Wetter morgen für Rome, Italy"
//
// Every other localized vertical was correct (/de/air-quality, /de/uv-index, /de/pollen,
// /de/climate, /de/best-time-to-visit all wrote "Rom"), so the defect was confined to this one
// route file — which happens to be the largest route family on the site, and title + description
// are the two fields that ARE the search result.
//
// Guarded at source level, like i18n-ssr-raw-keys.test.ts: the metadata builders take strings,
// so nothing in the type system can tell a localized name from a raw one.
const PAGE = join(__dirname, "..", "..", "app", "(intl)", "[lang]", "weather", "[...slug]", "page.tsx");

describe("localized weather metadata", () => {
  const src = () => readFileSync(PAGE, "utf8");

  it("the route file is where this test thinks it is", () => {
    expect(src()).toContain("generateMetadata");
  });

  it("never passes a raw place name to a title or description builder", () => {
    const offenders = [...src().matchAll(/\b(?:metaTitle|metaDesc)(?:\[variant!\])?\(([^)]*)\)/g)]
      .map((m) => m[1])
      .filter((args) => /\b(?:r\.city\.name|fb\.name)\b/.test(args));
    expect(offenders).toEqual([]);
  });

  it("localizes the country rather than always naming it in English", () => {
    // countryName(cc) has no language parameter, so on its own it can only ever say "Italy".
    // It is fine as the LAST-RESORT fallback inside localizedCountry, not as the value itself.
    const bare = [...src().matchAll(/const country = ([^;]+);/g)].map((m) => m[1].trim());
    expect(bare.length, "country is no longer assigned here?").toBeGreaterThan(0);
    for (const expr of bare) expect(expr, expr).toMatch(/^localizedCountry\(/);
  });

  it("the helpers it now relies on really do translate", () => {
    // A guard on the guard: if these ever became no-ops the checks above would still pass.
    expect(localizedCity("Rome", "de")).toBe("Rom");
    expect(localizedCity("Prague", "de")).toBe("Prag");
    expect(localizedCountry("IT", "de", "Italy")).toBe("Italien");
    expect(localizedCountry("CZ", "de", "Czechia")).toMatch(/Tschech/);
    // …and leave a name with no exonym alone.
    expect(localizedCity("Marburg an der Lahn", "de")).toBe("Marburg an der Lahn");
  });
});
