import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { VIEW_RELATED, HOME_HUBS, LEGAL_TRUST, LINK_LABEL_KEY } from "./internal-links";
import { translate } from "../i18n-server";
import { hubStrings } from "./hub-i18n";
import { legalT } from "../legal-i18n";
import { SEO_LANGS } from "./i18n-seo";

// The SSR link furniture — the explore grid under every app-view and the site-wide SEO footer —
// rendered in English on every /<lang>/ URL. Both are localized now; these tests keep them that
// way, because the failure is invisible: the page still works, still links correctly, and only a
// crawler ever sees the English version.

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e === "page.tsx") out.push(p);
  }
  return out;
}

describe("every localized route hands ViewExplore its language", () => {
  const pages = walk(resolve(process.cwd(), "src/app/[lang]")).filter((p) =>
    readFileSync(p, "utf8").includes("<ViewExplore"),
  );

  it("finds the localized app-view routes", () => {
    expect(pages.length).toBeGreaterThanOrEqual(11);
  });

  it.each(pages.map((p) => p.replace(/.*[\\/]src[\\/]/, "src/")))("%s passes lang", (rel) => {
    const src = readFileSync(resolve(process.cwd(), rel), "utf8");
    const tags = src.match(/<ViewExplore[^/]*\/>/g) ?? [];
    expect(tags.length, `${rel} has no <ViewExplore/>`).toBeGreaterThan(0);
    for (const tag of tags) expect(tag, rel).toMatch(/lang=\{lang\}/);
  });
});

describe("every internal-link destination has a localizable label", () => {
  const hrefs = [
    ...Object.values(VIEW_RELATED).flat().map((l) => l.href),
    ...HOME_HUBS.map((h) => h.href),
    ...LEGAL_TRUST.map((l) => l.href),
  ];
  const unique = [...new Set(hrefs)];

  it("covers every href the link lists render", () => {
    const unmapped = unique.filter((h) => !LINK_LABEL_KEY[h]);
    expect(unmapped, "add these to LINK_LABEL_KEY or they stay English").toEqual([]);
  });

  it.each(unique)("%s resolves to real copy in German", (href) => {
    const key = LINK_LABEL_KEY[href];
    // Same chain the component uses: UI strings, then hub tables, then the legal table.
    const out = [translate("de", key), hubStrings("de")(key), legalT("de", key)].find((v) => v && v !== key) ?? key;
    // A key that resolves to itself means the table has no such entry — the chip would render
    // the raw key if the English fallback were ever dropped.
    expect(out, `${href} → ${key}`).not.toBe(key);
    expect(out.length, `${href} → ${key}`).toBeGreaterThan(2);
  });

  it.each([...SEO_LANGS])("%s has the explore heading", (lang) => {
    const h = translate(lang, "foot.popularCities");
    expect(h, lang).not.toBe("foot.popularCities");
    // SEO_LANGS excludes English, so every one of these must differ from the English heading.
    expect(h, lang).not.toBe(translate("en", "foot.popularCities"));
  });
});

describe("the components use the language they are given", () => {
  it("ViewExplore resolves heading, city, country and chip labels per language", () => {
    const src = read("src/components/seo/ViewExplore.tsx");
    expect(src).toMatch(/translate\(l, "foot\.popularCities"\)/);
    expect(src).toMatch(/localizedCity\(c\.name, l\)/);
    expect(src).toMatch(/localizedCountry\(c\.countryCode, l/);
    expect(src).toMatch(/LINK_LABEL_KEY/);
    // A localized page linking to English twins is what makes an hreflang cluster leak.
    expect(src).toMatch(/\$\{prefix\}\$\{viewCityTarget/);
  });

  it("ExploreSection renders its heading in the language it is handed", () => {
    // The travel hub's ranking heading/subtitle and tab labels are the only SSR-visible text
    // this client component contributes; without a lang prop they shipped as English on
    // /<lang>/travel-weather ("Best-weather destinations today" under a Spanish H1).
    const src = read("src/components/travel/ExploreSection.tsx");
    expect(src).toMatch(/lang \? tFor\(lang\) : loc\.t/);
    const route = read("src/app/[lang]/travel-weather/page.tsx");
    expect(route).toMatch(/<ExploreSection lang=\{lang\}/);
    // TravelExplorer's category tabs and filter chips render at SSR too (only the ranked grid is
    // skeleton-gated), so it takes the same lang override — otherwise the tabs stayed English
    // right below the localized heading.
    const explorer = read("src/components/travel/TravelExplorer.tsx");
    expect(explorer).toMatch(/lang \? tFor\(lang\) : loc\.t/);
    expect(explorer).toMatch(/lang \? localeTag\(lang\) : loc\.tag/);
    expect(route).toMatch(/<TravelExplorer lang=\{lang\}/);
  });

  it("explore.title / explore.sub exist in every SEO language", () => {
    // These live in the UI string table (not the hub tables), so translate() is the resolver.
    for (const lang of SEO_LANGS) {
      for (const key of ["explore.title", "explore.sub"]) {
        const out = translate(lang, key);
        expect(out, `${lang}/${key}`).not.toBe(key);
        expect(out, `${lang}/${key} still English`).not.toBe(translate("en", key));
      }
    }
  });

  it("the weather-cities directory has a localized twin with a native title", () => {
    // dir.* strings ship in all 33 languages; the twin serves them so /<lang>/weather-cities
    // gets its own <title> + self-canonical instead of the EN-consolidated one.
    expect(() => read("src/app/[lang]/weather-cities/page.tsx")).not.toThrow();
    const twin = read("src/app/[lang]/weather-cities/page.tsx");
    expect(twin).toMatch(/citiesHubMetadata\(lang\)/);
    expect(twin).toMatch(/<CitiesDirectory[^>]*lang=\{seed\}/);
    expect(read("src/components/seo/CitiesDirectory.tsx")).toMatch(/lang \? tFor\(lang\) : loc\.t/);
    expect(read("src/proxy.ts")).toMatch(/"weather-cities",/);
  });

  it("climate and weather-history have localized twins (intro+FAQ already ship in 33 langs)", () => {
    for (const [rel, view, canon] of [
      ["src/app/[lang]/climate/page.tsx", "climate", "/climate"],
      ["src/app/[lang]/weather-history/page.tsx", "history", "/weather-history"],
    ] as const) {
      expect(() => read(rel)).not.toThrow();
      const src = read(rel);
      expect(src, `${rel} metadata`).toMatch(new RegExp(`view: "${view}"`));
      expect(src, `${rel} path`).toContain(`path: "${canon}"`);
      expect(src, `${rel} lang props`).toMatch(/<ViewIntro view="[^"]+" lang=\{lang\}/);
    }
    const proxy = read("src/proxy.ts");
    expect(proxy).toMatch(/"climate", "weather-history",/);
  });

  it("SeoFooter takes its language from the URL, not the app locale", () => {
    // It sits in the ROOT layout, so this one line decides the language of the crawlable link
    // furniture on ~1.15M localized URLs.
    const src = read("src/components/seo/SeoFooter.tsx");
    expect(src).toMatch(/const seg = \(pathname \?\? ""\)\.split\("\/"\)\[1\]/);
    expect(src).toMatch(/SEO_LANGS as readonly string\[\]\)\.includes\(seg\)/);
  });

  it("translate() lives outside the client module so servers can call it", () => {
    // A function exported from a "use client" module is a client reference on the server;
    // calling it from a server component throws at render time.
    expect(read("src/lib/i18n-server.ts")).not.toMatch(/^"use client"/m);
    expect(read("src/components/seo/ViewExplore.tsx")).toMatch(/from "@\/lib\/i18n-server"/);
  });
});
