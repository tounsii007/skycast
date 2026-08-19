import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { viewIntro, viewFaqItems, isViewTranslated } from "./view-seo";
import { EVENT_HUB_L10N, eventHubStrings } from "./event-hub-i18n";
import { SEO_LANGS } from "./i18n-seo";

// Three hubs shipped English-only while the rest of the app spoke 33 languages: pollen and
// air-quality had intro/FAQ copy for en+de alone, and the event hub — the longest page on the
// site — was rewritten to the English route entirely. "Pollenflug", "Luftqualität" and
// "Event-Wetter" are what people search; none of them had a page that could rank in those words.
//
// These tests pin the coverage, because the failure mode is silent: a missing language does not
// error, it quietly serves English under a hreflang that claims otherwise.
//
// Everything here goes through the RESOLVERS the components call, not the raw tables — en and de
// live inline in VIEW_SEO while the other 32 languages live in view-seo-locales, and a test that
// reads one table only would call German a gap.

const LANGS = ["en", ...SEO_LANGS];
const HUBS = ["pollen", "air-quality"] as const;

// CJK writes the same statement in roughly a third of the characters, so a single character
// threshold would either wave through a stub in German or fail perfectly good Japanese.
const CJK = new Set(["ja", "zh", "ko"]);
const scale = (lang: string, n: number) => (CJK.has(lang) ? Math.round(n * 0.4) : n);

describe("pollen and air-quality speak every SEO language", () => {
  it.each(LANGS)("%s resolves an intro for both hubs", (lang) => {
    for (const view of HUBS) {
      const c = viewIntro(view, lang);
      expect(c, `${lang}/${view}`).not.toBeNull();
      expect(c!.lead.length, `${lang}/${view} lead`).toBeGreaterThan(scale(lang, 80));
      expect(c!.groups.length, `${lang}/${view} groups`).toBe(3);
      for (const g of c!.groups) {
        expect(g.label.length, `${lang}/${view} label`).toBeGreaterThan(2);
        expect(g.text.length, `${lang}/${view} text`).toBeGreaterThan(scale(lang, 40));
      }
    }
  });

  it.each(LANGS)("%s resolves an FAQ for both hubs", (lang) => {
    for (const view of HUBS) {
      const items = viewFaqItems(view, lang);
      expect(items.length, `${lang}/${view}`).toBeGreaterThanOrEqual(3);
      for (const { q, a } of items) {
        expect(q.length, `${lang}/${view} q`).toBeGreaterThan(scale(lang, 12));
        expect(a.length, `${lang}/${view} a`).toBeGreaterThan(scale(lang, 60));
      }
    }
  });

  it.each([...SEO_LANGS])("%s is real copy, not the English text", (lang) => {
    for (const view of HUBS) {
      expect(viewIntro(view, lang)!.lead, `${lang}/${view}`).not.toBe(viewIntro(view, "en")!.lead);
      expect(viewFaqItems(view, lang)[0].a, `${lang}/${view}`).not.toBe(viewFaqItems(view, "en")[0].a);
    }
  });

  it.each([...SEO_LANGS])("%s counts as natively translated for both hubs", (lang) => {
    // isViewTranslated drives the self-canonical: false folds the localized URL back to English,
    // so a page can exist, render, and still never be indexed in its own language.
    for (const view of HUBS) expect(isViewTranslated(view, lang), `${view}/${lang}`).toBe(true);
  });
});

describe("the event hub speaks every SEO language", () => {
  it.each([...SEO_LANGS])("%s has its own title, description and heading", (lang) => {
    const s = EVENT_HUB_L10N[lang];
    expect(s, lang).toBeDefined();
    expect(s.metaTitle.length, `${lang} title`).toBeGreaterThan(scale(lang, 20));
    expect(s.metaDesc.length, `${lang} desc`).toBeGreaterThan(scale(lang, 90));
    expect(s.heading.length, `${lang} heading`).toBeGreaterThan(3);
  });

  it.each([...SEO_LANGS])("%s differs from the English copy", (lang) => {
    expect(eventHubStrings(lang).metaTitle).not.toBe(eventHubStrings("en").metaTitle);
    expect(eventHubStrings(lang).heading).not.toBe(eventHubStrings("en").heading);
  });

  it("falls back to English for a language it does not know", () => {
    expect(eventHubStrings("xx").heading).toBe(eventHubStrings("en").heading);
  });

  it("titles leave room for the layout's brand suffix inside Google's window", () => {
    // The layout appends " — Weathervio" (13 chars); ~60 is where Google starts truncating.
    for (const lang of SEO_LANGS) {
      expect(eventHubStrings(lang).metaTitle.length, lang).toBeLessThanOrEqual(47);
    }
  });

  it("descriptions stay inside the snippet window", () => {
    for (const lang of SEO_LANGS) {
      expect(eventHubStrings(lang).metaDesc.length, lang).toBeLessThanOrEqual(185);
    }
  });
});

describe("the localized hub routes are real pages, not redirect shells", () => {
  const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");
  const code = (rel: string) => read(rel).replace(/^\s*\/\/.*$/gm, "");

  it.each(["src/app/(intl)/[lang]/pollen/page.tsx", "src/app/(intl)/[lang]/air-quality/page.tsx"])(
    "%s renders content instead of bouncing the visitor",
    (rel) => {
      const src = code(rel);
      // A LocationRedirect here is what made these URLs noindex in the first place: the page
      // never existed long enough to be crawled. (Comments stripped — both files still describe
      // the shell they replaced.)
      expect(src, `${rel} still redirects`).not.toMatch(/LocationRedirect/);
      expect(src).toMatch(/<ViewIntro/);
      expect(src).toMatch(/<ViewFaq/);
      // The replacement: a LINK to the visitor's own city, which leaves the hub itself indexable.
      expect(src).toMatch(/<LocalCityCta/);
      // Every SSR child must be told the route's language — the LocaleProvider defaults to
      // English on the server, so a missing lang prop silently renders an English page.
      for (const tag of ["ViewIntro", "ViewFaq", "ViewJsonLd", "PageHeading", "ViewBreadcrumb"]) {
        const m = new RegExp(`<${tag}[^>]*lang=\\{lang\\}`).test(src);
        expect(m, `${rel}: <${tag}> without lang`).toBe(true);
      }
    },
  );

  it("the event hub twin exists and is declared native in the proxy", () => {
    const src = code("src/app/(intl)/[lang]/event-weather/page.tsx");
    expect(src).toMatch(/eventHubStrings/);
    expect(src).toMatch(/canonical: url/);
    // Without this the hub's ~12,000 SSR words — H1, filter labels, region headings,
    // countdown badges — render in English on every localized URL.
    expect(src).toMatch(/<EventsHubView[^>]*lang=\{lang\}/);
    expect(read("src/proxy.ts")).toMatch(/"event-weather",/);
  });
});
