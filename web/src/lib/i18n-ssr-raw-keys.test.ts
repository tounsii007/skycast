import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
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
  // The un-prefixed HOMEPAGE dashboard. Metrics + TodayInsights render inside AppShell on "/",
  // which has no route dictionary either — measured live on 2026-08-21: "m.rain" appeared in the
  // sun-panel chip row and "hum.dry" in the humidity metric of the English homepage (the /de and
  // /ja homepages were clean, because the localized layout seeds the COMPLETE dict).
  "components/dashboard/Metrics.tsx",
  "components/dashboard/TodayInsights.tsx",
  // /weather-map-forecast/<cc> — 221 indexable country pages whose visible text carried
  // "page.outlookTitle" (breadcrumb), "map.layerTemp|Precip|Clouds|Wind" (layer tabs) and
  // "outlook.today|tomorrow|dayAfter" (day tabs) as literal keys.
  "components/outlook/OutlookView.tsx",
  "components/outlook/OutlookStrip.tsx",
  "components/outlook/CountryPicker.tsx",
  "components/outlook/CountryMap.tsx",
  "components/outlook/DaySelector.tsx",
  "components/map/WeatherMap.tsx",
  // The rest of the un-prefixed HOMEPAGE dashboard. HomeBody imports NINE components directly
  // (no dynamic/ssr:false), so all nine server-render off the anchor seed — but only Metrics and
  // TodayInsights were listed here, which is how CurrentHero kept shipping "conf.modelAgreement"
  // and "lbl.unavailable" as visible text ABOVE the fold on the English tree long after the
  // 2026-08-21 audit closed "m.rain" and "hum.dry" two components lower down the same page.
  "components/dashboard/CurrentHero.tsx",
  "components/dashboard/HourlyStrip.tsx",
  "components/dashboard/TenDay.tsx",
  "components/dashboard/AlertsCard.tsx",
  "components/dashboard/DashboardGate.tsx",
  "components/dashboard/CitySurroundings.tsx",
  "components/dashboard/NearbyCities.tsx",
];

/**
 * Keys these views render INDIRECTLY — through a table rather than a literal t("…") call, which
 * the scan above cannot see. Both sources were live offenders, so they are checked explicitly:
 *   • lib/outlook-layers.ts   `labelKey: "map.layerTemp"` → rendered as t(layerSpec(l).labelKey)
 *   • the day-label arrays in CountryMap/DaySelector
 * Adding a new layer or day label means its key must be seeded too.
 */
const INDIRECT_KEY_SOURCES: { file: string; re: RegExp; prefix?: string }[] = [
  { file: "lib/outlook-layers.ts", re: /labelKey: "([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"/g },
  { file: "components/outlook/CountryMap.tsx", re: /"(outlook\.(?:today|tomorrow|dayAfter))"/g },
  // CurrentHero renders t(confidenceLabelKey(confidence)), and that key is BUILT from the level
  // (`conf.${c}`), so no literal exists for the scan above to find. Match the levels instead and
  // prefix them. conf.unknown is deliberately NOT required: the badge is gated on
  // confidence !== "unknown" (CurrentHero.tsx), so that key can never reach the HTML.
  { file: "lib/forecast-confidence.ts", re: /"(high|medium|low)"/g, prefix: "conf." },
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

  it("resolves the keys those views render through a lookup table", () => {
    for (const { file, re, prefix } of INDIRECT_KEY_SOURCES) {
      const src = readFileSync(join(ROOT, file), "utf8");
      const keys = [...src.matchAll(re)].map((m) => `${prefix ?? ""}${m[1]}`);
      expect(keys.length, `no indirect keys found — did ${file} move?`).toBeGreaterThan(0);
      const unresolved = keys.filter((k) => !PAGE_EN_DICT[k] && !shellString("en", k));
      expect(unresolved, `add to PAGE_EN_DICT in i18n-shell.ts: ${unresolved.join(", ")}`).toEqual([]);
    }
  });

  // The conf.* entry above matches the level literals rather than the union, so a NEW level
  // would be added to ForecastConfidence and silently skipped by that regex. Pin the union so
  // that change breaks here instead of shipping a raw key.
  it("the confidence levels are still exactly the ones the indirect check matches", () => {
    const src = readFileSync(join(ROOT, "lib/forecast-confidence.ts"), "utf8");
    const union = src.match(/export type ForecastConfidence =([^;]+);/)?.[1] ?? "";
    const levels = [...union.matchAll(/"(\w+)"/g)].map((m) => m[1]).sort();
    expect(levels, "a level was added — extend INDIRECT_KEY_SOURCES and seed its conf.* key").toEqual([
      "high", "low", "medium", "unknown",
    ]);
  });

  // The un-prefixed app-view pages pass a titleKey/descKey PROP to PageHeading / ViewBreadcrumb,
  // so the key literal lives in the ROUTE file, not in the component the scan above reads.
  // /weather-map-forecast shipped "page.outlookTitle" as its visible breadcrumb for exactly this
  // reason. Scan the English route tree for those props and require every one of them to resolve.
  it("every titleKey/descKey passed by an English route resolves on the server", () => {
    const routes = join(ROOT, "app", "(en)");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx$/.test(e.name) && !/\.test\./.test(e.name)) files.push(p);
      }
    };
    walk(routes);
    const keys = new Set<string>();
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/(?:titleKey|descKey)="([a-zA-Z0-9]+\.[a-zA-Z0-9]+)"/g)) keys.add(m[1]);
    }
    expect(keys.size, "no titleKey/descKey props found — did the English route tree move?").toBeGreaterThan(0);
    const unresolved = [...keys].filter((k) => !PAGE_EN_DICT[k] && !shellString("en", k));
    expect(unresolved, `add to PAGE_EN_DICT in i18n-shell.ts: ${unresolved.join(", ")}`).toEqual([]);
  });
});
