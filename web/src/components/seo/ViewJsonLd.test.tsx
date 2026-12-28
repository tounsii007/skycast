import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ViewJsonLd } from "./ViewJsonLd";
import { VIEW_SEO, viewIntro } from "@/lib/seo/view-seo";
import { SEO_LANGS, BCP47 } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";

vi.mock("@/lib/server-logger", () => ({ logRender: vi.fn() }));

describe("application structured data follows the visible localized content", () => {
  for (const view of Object.keys(VIEW_SEO)) {
    it(`${view}: native descriptions, feature lists and language tags in all 34 languages`, () => {
      for (const lang of ["en" as const, ...SEO_LANGS]) {
        const html = renderToStaticMarkup(<ViewJsonLd view={view} lang={lang} />);
        const nodes = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]);
        const app = nodes.find((node: { "@type": string }) => node["@type"] === "WebApplication");
        const prefix = lang === "en" ? "" : `/${lang}`;
        const path = VIEW_SEO[view].app.path ?? `/${view}`;
        expect(app.url).toBe(`${SITE_URL}${prefix}${path}`);
        expect(app.inLanguage).toBe(BCP47[lang]);
        if (lang !== "en") {
          const intro = viewIntro(view, lang)!;
          expect(app.description, `${view}/${lang}`).toBe(intro.lead);
          expect(app.featureList).toEqual(intro.groups.map(group => group.label));
        }
        const trail = nodes.find((node: { "@type": string }) => node["@type"] === "BreadcrumbList");
        expect(JSON.stringify(trail)).toContain(app.name);
        expect(JSON.stringify(nodes)).not.toMatch(/undefined|nav\.\w+|page\.\w+/);
      }
    });
  }
});
