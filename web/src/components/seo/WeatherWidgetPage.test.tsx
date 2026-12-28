import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { WeatherWidgetPage, widgetMetadata } from "./WeatherWidgetPage";
import { widgetCopy } from "@/lib/seo/widget-locales";
import { SEO_LANGS, BCP47, isRtlLang } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { documentLocaleForPath } from "@/lib/seo-url";
import { proxy } from "@/proxy";

describe("localized weather widget landing pages", () => {
  for (const lang of ["en" as const, ...SEO_LANGS]) {
    it(`${lang}: serves translated content, reciprocal metadata and a native embed`, () => {
      const path = `${lang === "en" ? "" : `/${lang}`}/weather-widget`;
      const meta = widgetMetadata(lang);
      const labels = widgetCopy(lang);
      expect(meta.alternates?.canonical).toBe(`${SITE_URL}${path}`);
      expect(Object.keys(meta.alternates!.languages!)).toHaveLength(35);
      expect(meta.alternates?.languages?.[lang]).toBe(`${SITE_URL}${path}`);
      expect(meta.alternates?.languages?.["x-default"]).toBe(`${SITE_URL}/weather-widget`);
      expect(meta.description).toBeTruthy();
      expect(meta.openGraph).toHaveProperty("images");
      expect(documentLocaleForPath(path, "en")).toBe(lang);
      const response = proxy(new NextRequest(`${SITE_URL}${path}`));
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get("location")).toBeNull();

      const html = renderToStaticMarkup(<WeatherWidgetPage lang={lang} />);
      expect(html.match(/<h1\b/g)).toHaveLength(1);
      expect(html).toContain(`dir="${isRtlLang(lang) ? "rtl" : "ltr"}"`);
      expect(html).toContain(`&amp;lang=${lang}&amp;`);
      expect(html).not.toMatch(/page\.[a-zA-Z]+|lbl\.language|place\.city|undefined/);
      expect(html).toContain(labels.copy);
      const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]);
      expect(ld.find((entity: { "@type": string }) => entity["@type"] === "WebPage")).toMatchObject({ inLanguage: BCP47[lang], url: `${SITE_URL}${path}` });
    });
  }
});
