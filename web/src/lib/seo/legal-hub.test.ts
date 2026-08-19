import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { legalHubMetadata, LEGAL_PAGES } from "./legal-hub";
import { SEO_LANGS } from "./i18n-seo";

// The info/legal pages served an English <title> on every /<lang>/ URL. Their short label + intro
// already ship in all 33 languages, so the twins localize with no new strings. These tests keep
// the titles native and pin that /search stays out (it is noindex).

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

describe("legal hub metadata is localized", () => {
  it("covers about, contact, imprint, privacy — and NOT search", () => {
    expect(Object.keys(LEGAL_PAGES).sort()).toEqual(["about", "contact", "imprint", "privacy"]);
  });

  it.each(Object.keys(LEGAL_PAGES))("%s has a native title + self-canonical in every language", (page) => {
    const en = legalHubMetadata(page, "en").title as string;
    for (const lang of SEO_LANGS) {
      const m = legalHubMetadata(page, lang);
      expect(typeof m.title === "string" && (m.title as string).length > 1, `${page}/${lang} title`).toBe(true);
      expect((m.description as string).length, `${page}/${lang} desc`).toBeGreaterThan(20);
      // description clamped to Google's window
      expect((m.description as string).length, `${page}/${lang} desc len`).toBeLessThanOrEqual(161);
      expect(m.alternates?.canonical, `${page}/${lang} canonical`).toBe(`https://weathervio.com/${lang}${LEGAL_PAGES[page].path}`);
    }
    // most languages differ from English (a few legal labels legitimately match, e.g. "Privacy")
    const differ = [...SEO_LANGS].filter((l) => legalHubMetadata(page, l).title !== en).length;
    expect(differ, `${page} mostly localized`).toBeGreaterThan(25);
  });

  it("each page has a twin and is declared native in the proxy", () => {
    for (const page of Object.keys(LEGAL_PAGES)) {
      expect(() => read(`src/app/(intl)/[lang]/${page}/page.tsx`), page).not.toThrow();
      expect(read(`src/app/(intl)/[lang]/${page}/page.tsx`)).toMatch(/legalHubMetadata/);
    }
    const proxy = read("src/proxy.ts");
    expect(proxy).toMatch(/"about", "contact", "imprint", "privacy",/);
    // search must NOT be native (noindex)
    expect(read("src/app/(en)/search/page.tsx")).toMatch(/index: false/);
  });
});
