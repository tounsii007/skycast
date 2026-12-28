import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { NextRequest } from "next/server";
import { proxy, isUnsupportedLocalePrefix, isKnownRootRoute, UNSUPPORTED_LOCALE_TARGET } from "./proxy";

/**
 * A language prefix we don't publish must be a real 404, not a page.
 *
 * app/(intl)/[lang] is a root dynamic segment and takes ANY first segment, so /th/country/france
 * rendered with lang="th" and called notFound() under loading.tsx's Suspense boundary — HTTP 200,
 * noindex, English root metadata. Measured live 13.09.2026 on /th, /th/country/france,
 * /hi/country/germany and /id/country/germany. The proxy now rewrites such requests onto a path
 * no route matches, which Next answers with app/global-not-found.tsx and status 404.
 */
const req = (path: string) =>
  new NextRequest(`https://weathervio.com${path}`, { headers: { "accept-language": "de" } });

const rewrittenTo = (path: string) => {
  const res = proxy(req(path));
  const target = res.headers.get("x-middleware-rewrite");
  return target ? new URL(target).pathname : null;
};

describe("unsupported language prefixes", () => {
  for (const path of [
    "/th",
    "/th/country/france",
    "/hi/country/germany",
    "/id/country/germany",
    "/id/weather/indonesia/jakarta",
    "/pt-BR/weather/brazil/sao-paulo",
    "/zh-Hant/climate",
    "/zh-Hant-TW/pollen/taiwan/taipei",
    "/es-419/weather-cities",
  ]) {
    it(`sends ${path} to the 404`, () => {
      expect(rewrittenTo(path)).toBe(UNSUPPORTED_LOCALE_TARGET);
      expect(proxy(req(path)).headers.get("location")).toBeNull();
    });
  }

  it("leaves every published language alone", () => {
    for (const path of ["/de/country/france", "/ar/country/egypt", "/zh/weather/china/beijing", "/ko", "/vi/climate"]) {
      expect(rewrittenTo(path)).not.toBe(UNSUPPORTED_LOCALE_TARGET);
    }
  });

  it("still 301s the redundant English prefix instead", () => {
    expect(proxy(req("/en/country/france")).status).toBe(301);
    expect(proxy(req("/en-US/climate")).status).toBe(301);
  });

  it("does not mistake real routes for language tags", () => {
    for (const seg of ["faq", "og", "api", "uv-index", "air-quality", "ski-weather", "weather", "about", "search"]) {
      expect(isUnsupportedLocalePrefix(seg), seg).toBe(false);
    }
  });

  // The guard that keeps the pattern honest: any top-level route whose name happens to be
  // tag-shaped (2–3 letters, optional script/region) must be exempted, or it would start
  // answering 404. Lists the real directories, so a new one fails here, not in production.
  it("exempts every top-level route directory", () => {
    const app = resolve(process.cwd(), "src/app");
    const top = [app, resolve(app, "(en)")].flatMap((d) =>
      readdirSync(d, { withFileTypes: true })
        .filter((e) => e.isDirectory() && !e.name.startsWith("(") && !e.name.startsWith("["))
        .map((e) => e.name),
    );
    expect(top.length).toBeGreaterThan(40);
    expect(top.filter(isUnsupportedLocalePrefix)).toEqual([]);
    expect(top.filter(name => !isKnownRootRoute(name))).toEqual([]);
  });

  it("sends unknown root names to the routing-level 404 without a redirect", () => {
    for (const path of ["/review-missing-route-20261123", "/wp-admin", "/unknown/weather/germany/berlin", "/constructor", "/__proto__"]) {
      expect(rewrittenTo(path)).toBe(UNSUPPORTED_LOCALE_TARGET);
      expect(proxy(req(path)).headers.get("location")).toBeNull();
    }
    for (const path of ["/embed", "/weather-widget", "/sitemaps/0", "/og", "/opengraph-image", "/twitter-image", UNSUPPORTED_LOCALE_TARGET]) {
      expect(rewrittenTo(path)).toBeNull();
    }
  });

  // The rewrite target must stay UNMATCHED: [lang] takes its first segment, and nothing under
  // app/(intl)/[lang] may take its second — a dynamic child there would turn the 404 into a page.
  it("rewrites onto a path no route matches", () => {
    const langDir = resolve(process.cwd(), "src/app/(intl)/[lang]");
    const children = readdirSync(langDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
    expect(children.filter((n) => n.startsWith("[") || n.startsWith("("))).toEqual([]);
    expect(children).not.toContain(UNSUPPORTED_LOCALE_TARGET.split("/")[2]);
  });
});
