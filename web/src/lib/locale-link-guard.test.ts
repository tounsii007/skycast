import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { localePath } from "./seo-url";
import { SEO_NATIVE, APP_VIEWS } from "../proxy";

// Guards the "language survives navigation" contract at the LINK level.
//
// The proxy redirects an un-prefixed app view (/climate) to /<lang>/climate, so a hard-coded
// href there only costs a redirect hop. But the views that ALSO have a localized SEO twin are
// in SEO_NATIVE, and the proxy deliberately leaves those alone so the un-prefixed URL stays the
// English canonical. A hard-coded href="/travel-weather" in the app shell therefore drops a
// German visitor onto the English URL with NO redirect to recover it — the page body still
// localizes from the cookie, but the <title>/metadata stay English and the URL loses the
// language. These are the components that must build their hrefs with localePath().

const SHELL_COMPONENTS = [
  "src/components/dashboard/TravelCard.tsx",
  "src/components/dashboard/AiCard.tsx",
  "src/components/seo/SeoFooter.tsx",
  "src/components/seo/SeoFooterView.tsx",
  "src/components/shell/Sidebar.tsx",
  "src/components/shell/AppShell.tsx",
  "src/components/shell/TopBar.tsx",
];

// Components that build their hrefs WITHOUT localePath, with the reason. The footer resolves
// every href on the server (SeoFooter applies one `seoPrefix` to the whole set, so it is the
// same decision localePath makes, taken once instead of per link) and hands finished hrefs to
// its client half. The behaviour is asserted directly — on the OUTPUT rather than on the
// source text — in seo/explore-localization.test.ts, which is the stronger check of the two.
const BUILDS_HREFS_SERVER_SIDE = new Set([
  "src/components/seo/SeoFooter.tsx",
  "src/components/seo/SeoFooterView.tsx",
]);

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("localePath", () => {
  it("prefixes an in-app view with the active language", () => {
    expect(localePath("/travel-weather", "de")).toBe("/de/travel-weather");
    expect(localePath("/weather-copilot", "ja")).toBe("/ja/weather-copilot");
    expect(localePath("/", "fr")).toBe("/fr");
  });

  it("leaves the big SEO tree on its own un-prefixed scheme", () => {
    // These carry ~1.15M canonical URLs; their localized twins are produced elsewhere.
    expect(localePath("/weather/berlin", "de")).toBe("/weather/berlin");
    expect(localePath("/air-quality/paris", "de")).toBe("/air-quality/paris");
  });

  it("never double-prefixes an already localized href", () => {
    expect(localePath("/de/climate", "de")).toBe("/de/climate");
    expect(localePath("/ja/travel-weather", "de")).toBe("/ja/travel-weather");
  });

  it("never prefixes English — the un-prefixed tree IS the English surface", () => {
    // A /en/… href answers 200 and cross-canonicalises to the un-prefixed URL, so it is a
    // crawlable duplicate, not a dead end. Median 47 of them per page before this fix.
    for (const code of ["en", "en-US"]) {
      expect(localePath("/travel-weather", code)).toBe("/travel-weather");
      expect(localePath("/", code)).toBe("/");
      expect(localePath("/weather-copilot", code)).toBe("/weather-copilot");
      expect(localePath("/weather/germany/berlin", code)).toBe("/weather/germany/berlin");
    }
    // An href that already carries a foreign prefix still survives untouched.
    expect(localePath("/de/climate", "en")).toBe("/de/climate");
  });

  it("leaves external and non-path hrefs untouched", () => {
    for (const href of ["https://example.com", "#top", "mailto:a@b.c"]) {
      expect(localePath(href, "de")).toBe(href);
    }
  });
});

describe("app-shell components build locale-aware links", () => {
  // The dangerous set: an app view the proxy will NOT redirect, so a hard-coded href
  // silently strands a non-English visitor on the English URL.
  const UNREDIRECTED = [...APP_VIEWS].filter((v) => SEO_NATIVE.has(v));

  it("SEO_NATIVE and APP_VIEWS really do overlap (else this guard tests nothing)", () => {
    expect(UNREDIRECTED.length).toBeGreaterThan(0);
    expect(UNREDIRECTED).toContain("travel-weather");
    expect(UNREDIRECTED).toContain("weather-copilot");
  });

  it.each(SHELL_COMPONENTS)("%s hard-codes no un-prefixed app-view href", (rel) => {
    const src = read(rel);
    const offenders = [...APP_VIEWS]
      .filter((view) => src.includes(`href="/${view}"`))
      .map((view) => `href="/${view}" — use localePath("/${view}", code)`);
    expect(offenders, `${rel} would strand non-English visitors`).toEqual([]);
  });

  it.each(SHELL_COMPONENTS)("%s imports localePath when it links anywhere internal", (rel) => {
    if (BUILDS_HREFS_SERVER_SIDE.has(rel)) return;
    const src = read(rel);
    if (!src.includes("<Link")) return; // nothing to guard
    expect(src, `${rel} links internally but never uses localePath`).toContain("localePath");
  });
});
