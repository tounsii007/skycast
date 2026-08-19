import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PAGE_EN_DICT, shellString } from "@/lib/i18n-shell";
import { EXTRA } from "@/lib/i18n-extra";
import { STRINGS } from "@/lib/i18n-strings";

// A client component that renders OUTSIDE the /<lang>/ layout has no route dictionary during
// SSR, and useLocale() has not resolved a language yet either — so every t("…") lookup that no
// dictionary answers is served to the browser as its own raw key. A live audit found exactly
// that: "search.h1" as the <h1> of /search in all 34 languages, "nf.body" / "nf.search" as the
// prose and button of every 404, and "feedback.question" / "feedback.yes" / "feedback.no" on
// the English city tree. The root layout seeds PAGE_EN_DICT for this tree, so the fix is to
// list the keys there; this test fails if a new t() call in one of these views is added without
// doing so, which is the only way the defect can come back.
const ROOT = join(__dirname, "..");
const SSR_EXPOSED_VIEWS = [
  "components/seo/SearchView.tsx",
  "components/seo/NotFoundView.tsx",
  "components/seo/ForecastFeedback.tsx",
  // CompareView takes a `lang` prop ONLY on the /<lang>/ twin; the un-prefixed
  // /weather-compare/<a>-vs-<b> deliberately follows the client locale and therefore renders
  // through useLocale() — with no route dictionary of its own. Every cmp.* key shipped as its
  // own literal, "cmp.title" included, so the H1 of the entire English compare pool read
  // "cmp.title" and Google left those pages crawled-but-not-indexed.
  "components/seo/CompareView.tsx",
];

function keysIn(file: string): string[] {
  const src = readFileSync(join(ROOT, file), "utf8");
  return [...src.matchAll(/\bt\("([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"\)/g)].map((m) => m[1]);
}

describe("views rendered without a route dictionary never SSR a raw i18n key", () => {
  for (const file of SSR_EXPOSED_VIEWS) {
    it(`${file} resolves every t() key on the server`, () => {
      const keys = keysIn(file);
      expect(keys.length, `no t("…") calls found — did ${file} move?`).toBeGreaterThan(0);
      const unresolved = keys.filter((k) => !PAGE_EN_DICT[k] && !shellString("en", k));
      expect(unresolved, `add to PAGE_EN_DICT in i18n-shell.ts: ${unresolved.join(", ")}`).toEqual([]);
    });
  }

  it("every key seeded for those views is a real English string, not the key itself", () => {
    const seeded = SSR_EXPOSED_VIEWS.flatMap(keysIn);
    for (const k of seeded) {
      const v = PAGE_EN_DICT[k] ?? shellString("en", k);
      expect(v, `${k} has no English value`).toBeTruthy();
      expect(v, `${k} was seeded with its own key as the value`).not.toBe(k);
    }
  });

  // beach.* lives in the SEO hub dictionary, which CountriesExplorer cannot reach — it resolves
  // from the app dict (route dict / useLocale). Using a hub key there rendered the literal
  // "beach.all" as the filter chip in every language, including English.
  it("the countries explorer only uses keys the app dictionary defines", () => {
    const src = readFileSync(join(ROOT, "components/seo/CountriesExplorer.tsx"), "utf8");
    const keys = [...src.matchAll(/\bt\("([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"\)/g)].map((m) => m[1]);
    const missing = keys.filter((k) => !(k in { ...EXTRA.en, ...STRINGS.en }));
    expect(missing, `not in the app dictionary: ${missing.join(", ")}`).toEqual([]);
  });
});
