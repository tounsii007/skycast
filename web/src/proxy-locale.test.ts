import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { pick, pickFromAcceptLanguage, resolveLocale, proxy } from "./proxy";

// Language auto-detection for un-prefixed URLs. Contract:
//   cookie (explicit choice) → Accept-Language (quality-ordered) → English.
// Nothing the visitor sends may produce a language we don't ship, and nothing may throw:
// the worst case must always be a served English page.

const req = (
  path = "/",
  headers: Record<string, string> = {},
  cookie?: string,
): NextRequest =>
  new NextRequest(`https://weathervio.com${path}`, {
    headers: {
      ...headers,
      ...(cookie === undefined ? {} : { cookie: `weathervio.locale=${cookie}` }),
    },
  });

const al = (v: string) => ({ "accept-language": v });

describe("resolveLocale — is this tag one we ship?", () => {
  it("accepts an exact supported tag", () => {
    expect(resolveLocale("de")).toBe("de");
    expect(resolveLocale("vi")).toBe("vi");
  });

  it("normalises casing to the form we serve", () => {
    expect(resolveLocale("DE")).toBe("de");
    expect(resolveLocale("en-us")).toBe("en-US");
    expect(resolveLocale("EN-US")).toBe("en-US");
  });

  it("falls back to the base subtag for regional variants", () => {
    expect(resolveLocale("de-AT")).toBe("de");
    expect(resolveLocale("pt-BR")).toBe("pt");
    expect(resolveLocale("zh-Hant-TW")).toBe("zh");
    expect(resolveLocale("en-GB")).toBe("en");
  });

  it("rejects anything we don't ship", () => {
    expect(resolveLocale("xx")).toBeNull();
    expect(resolveLocale("klingon")).toBeNull();
    expect(resolveLocale("de_AT")).toBeNull(); // underscore is not a valid tag separator
  });

  it("rejects junk without throwing", () => {
    for (const junk of ["", "   ", "*", null, undefined, "-", "--"]) {
      expect(resolveLocale(junk as string)).toBeNull();
    }
  });
});

describe("pickFromAcceptLanguage — quality-ordered selection", () => {
  it("takes the first supported tag in a normal descending header", () => {
    expect(pickFromAcceptLanguage("de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7")).toBe("de");
  });

  it("honours q values over position", () => {
    // Explicitly quality-ordered: German is preferred even though English comes first.
    expect(pickFromAcceptLanguage("en;q=0.3,de;q=0.9")).toBe("de");
  });

  it("keeps header order when qualities tie", () => {
    expect(pickFromAcceptLanguage("fr;q=0.8,de;q=0.8")).toBe("fr");
  });

  it("skips q=0 (explicitly not acceptable)", () => {
    expect(pickFromAcceptLanguage("de;q=0,fr;q=0.5")).toBe("fr");
  });

  it("skips languages we don't ship and takes the next best", () => {
    expect(pickFromAcceptLanguage("xx-YY,sw;q=0.9,ja;q=0.8")).toBe("ja");
  });

  it("ignores the wildcard", () => {
    expect(pickFromAcceptLanguage("*")).toBeNull();
    expect(pickFromAcceptLanguage("*;q=1.0,ko;q=0.5")).toBe("ko");
  });

  it("returns null when nothing is supported", () => {
    expect(pickFromAcceptLanguage("xx,yy;q=0.9")).toBeNull();
  });

  it("survives malformed input instead of throwing", () => {
    for (const junk of ["", ";;;", ",,,", "de;q=", "de;q=abc", "de;;q=0.5;;", "   "]) {
      expect(() => pickFromAcceptLanguage(junk)).not.toThrow();
    }
    expect(pickFromAcceptLanguage("de;q=abc")).toBe("de"); // unparseable q → treated as 0? no: dropped
  });

  it("ignores a pathologically long header without hanging", () => {
    const huge = Array.from({ length: 5000 }, (_, i) => `x${i};q=0.5`).join(",");
    expect(pickFromAcceptLanguage(huge)).toBeNull();
  });

  it("handles null/undefined", () => {
    expect(pickFromAcceptLanguage(null)).toBeNull();
    expect(pickFromAcceptLanguage(undefined)).toBeNull();
  });
});

describe("pick — cookie beats header, English is the floor", () => {
  it("uses a valid cookie over the browser language", () => {
    expect(pick(req("/", al("de"), "fr"))).toBe("fr");
  });

  it("ignores an unsupported cookie and falls back to the header", () => {
    expect(pick(req("/", al("de"), "xx"))).toBe("de");
  });

  it("ignores a junk cookie", () => {
    expect(pick(req("/", al("ja"), "../../etc/passwd"))).toBe("ja");
  });

  it("normalises a cookie's casing", () => {
    expect(pick(req("/", {}, "DE"))).toBe("de");
  });

  it("uses the header when there is no cookie", () => {
    expect(pick(req("/", al("it-IT,it;q=0.9")))).toBe("it");
  });

  it("falls back to English with no signals at all", () => {
    expect(pick(req("/"))).toBe("en");
  });

  it("falls back to English for an unsupported language", () => {
    expect(pick(req("/", al("xx-YY")))).toBe("en");
  });

  it("keeps en-US distinct", () => {
    expect(pick(req("/", al("en-US,en;q=0.9")))).toBe("en-US");
  });
});

describe("proxy — routing decisions for un-prefixed URLs", () => {
  const statusOf = (r: NextRequest) => proxy(r).status;
  const locationOf = (r: NextRequest) => proxy(r).headers.get("location");

  it("redirects a German visitor from the root to /de", () => {
    const res = proxy(req("/", al("de")));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://weathervio.com/de");
  });

  it("keeps English on the un-prefixed root (canonical must stay 200)", () => {
    expect(statusOf(req("/", al("en-US,en;q=0.9")))).toBe(200);
    expect(locationOf(req("/", al("en-US,en;q=0.9")))).toBeNull();
  });

  it("keeps an UNSUPPORTED language on the English root — the worst case is English", () => {
    expect(statusOf(req("/", al("xx-YY")))).toBe(200);
  });

  it("redirects an app view and preserves the path", () => {
    // /search is a redirect-only APP_VIEW: English-only, noindex, and with no localized twin, so
    // a non-English visitor is sent to its prefixed route. airport-weather used to be the example
    // here and graduated into SEO_NATIVE when it got a hub twin, like climate before it.
    const res = proxy(req("/search", al("fr")));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://weathervio.com/fr/search");
  });

  it("full native: /<lang>/climate renders the hub twin and /<lang>/climate/<city> renders the [slug] twin", () => {
    // climate/weather-history/weather-compare graduated from hub-only: both the bare hub AND the
    // per-place sub-path have localized twins under app/(intl)/[lang], so both render natively (200, no
    // rewrite) instead of the old EN-consolidating rewrite of the sub-path.
    const bare = proxy(req("/de/climate", al("de")));
    expect(bare.status).toBe(200);
    expect(bare.headers.get("x-middleware-rewrite")).toBeNull();

    const sub = proxy(req("/de/climate/berlin", al("de")));
    expect(sub.status).toBe(200);
    expect(sub.headers.get("x-middleware-rewrite")).toBeNull();

    // A whole-subtree native view (weather) keeps its sub-paths native too.
    const weatherSub = proxy(req("/de/weather/germany/berlin", al("de")));
    expect(weatherSub.headers.get("x-middleware-rewrite")).toBeNull();

    // weather-news GRADUATED to a full native subtree once its hub twin was built: both the bare
    // hub and each topic render their localized page, and the un-prefixed URL stops being
    // language-redirected (it is the x-default and must answer 200 for Googlebot).
    const newsHub = proxy(req("/de/weather-news", al("de")));
    expect(newsHub.status).toBe(200);
    expect(newsHub.headers.get("x-middleware-rewrite")).toBeNull();
    const newsTopic = proxy(req("/de/weather-news/heatwave-europe", al("de")));
    expect(newsTopic.headers.get("x-middleware-rewrite")).toBeNull();
    const newsEn = proxy(req("/weather-news", al("de")));
    expect(newsEn.status, "the un-prefixed news hub must not redirect").toBe(200);
  });

  it("sub-page-only native: the bare hub rewrites, the per-place sub-path renders its twin", () => {
    // outdoor-weather has a localized per-city twin but a client-localized (English SSR) hub — and
    // in fact no hub page at all yet (see seo/dead-parent-paths.test.ts PENDING_HUB). The bare path
    // falls through to the un-prefixed rewrite; the per-city sub-path renders its native twin.
    const bare = proxy(req("/de/outdoor-weather", al("de")));
    expect(bare.headers.get("x-middleware-rewrite")).toBe("https://weathervio.com/outdoor-weather");

    const sub = proxy(req("/de/outdoor-weather/germany/berlin", al("de")));
    expect(sub.status).toBe(200);
    expect(sub.headers.get("x-middleware-rewrite")).toBeNull();

    // airport-weather GRADUATED to a full native subtree once its hub twin was built: both the
    // bare hub and each IATA page render their localized twin, and the un-prefixed URL answers
    // 200 for everyone because it is the x-default.
    const apHub = proxy(req("/de/airport-weather", al("de")));
    expect(apHub.status).toBe(200);
    expect(apHub.headers.get("x-middleware-rewrite")).toBeNull();
    expect(proxy(req("/airport-weather", al("fr"))).status).toBe(200);

    // faq/<city> is sub-page-native too: the per-city path renders its localized twin.
    const faqSub = proxy(req("/de/faq/berlin", al("de")));
    expect(faqSub.status).toBe(200);
    expect(faqSub.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("weather-records is full native now (hub + [country] twin), graduated from sub-page-only", () => {
    // The hub gained a localized twin (app/(intl)/[lang]/weather-records/page.tsx), so BOTH the bare hub
    // and the per-country sub-path render their native twin — neither falls through to the EN rewrite.
    const hub = proxy(req("/de/weather-records", al("de")));
    expect(hub.status).toBe(200);
    expect(hub.headers.get("x-middleware-rewrite")).toBeNull();

    const sub = proxy(req("/de/weather-records/germany", al("de")));
    expect(sub.status).toBe(200);
    expect(sub.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("surf-spots is full native (hub + [slug] twin) and its un-prefixed URL stays EN x-default", () => {
    const hub = proxy(req("/de/surf-spots", al("de")));
    expect(hub.status).toBe(200);
    expect(hub.headers.get("x-middleware-rewrite")).toBeNull();

    const spot = proxy(req("/de/surf-spots/pipeline", al("de")));
    expect(spot.status).toBe(200);
    expect(spot.headers.get("x-middleware-rewrite")).toBeNull();

    // Un-prefixed stays the English x-default (no redirect), like every SEO_NATIVE view.
    expect(statusOf(req("/surf-spots", al("de")))).toBe(200);
  });

  it("never redirects the SEO tree — it is the English x-default", () => {
    for (const p of ["/weather/berlin", "/country/germany", "/air-quality/paris", "/pollen/rome"]) {
      expect(statusOf(req(p, al("de")))).toBe(200);
    }
  });

  it("follows an explicit cookie choice over the browser language", () => {
    const res = proxy(req("/", al("de"), "ja"));
    expect(res.headers.get("location")).toBe("https://weathervio.com/ja");
  });

  it("a cookie of 'en' keeps the visitor on the English root", () => {
    expect(statusOf(req("/", al("de"), "en"))).toBe(200);
  });

  it("leaves an already-prefixed URL alone (no redirect loop)", () => {
    expect(statusOf(req("/de", al("de")))).toBe(200);
    expect(statusOf(req("/de/climate", al("de")))).toBe(200);
  });

  it("sets the locale cookie when serving a prefixed URL", () => {
    const res = proxy(req("/de/climate", al("de")));
    expect(res.cookies.get("weathervio.locale")?.value).toBe("de");
  });

  it("does not redirect an unknown top-level path", () => {
    expect(statusOf(req("/some-unknown-thing", al("de")))).toBe(200);
  });

  it("never throws, whatever the visitor sends", () => {
    const nasty = ["/", "/climate", "/weather/x", "//", "/%2e%2e/", "/de"];
    // (An empty / NUL / whitespace-only value is rejected by Headers itself, so such a
    // request can never arrive over the wire — no point asserting the unconstructable.)
    const headers = ["*", ";;;", "de;q=nope", "de,,,;;;", "a".repeat(5000)];
    for (const p of nasty) {
      for (const h of headers) {
        expect(() => proxy(req(p, al(h)))).not.toThrow();
      }
    }
  });
});

// A Set-Cookie header makes the HTML uncacheable (private, no-store). The proxy stamped the
// locale cookie on EVERY prefixed request, so the whole localized tree — and the homepage —
// was served no-store while the un-prefixed /weather/<city> pages beside it carried
// s-maxage=1800. Re-sending a value the browser already has buys nothing, so it must not.
describe("locale cookie is stamped only when it would change", () => {
  const setCookie = (path: string, cookie?: string) =>
    proxy(req(path, {}, cookie)).headers.get("set-cookie");

  it("stamps when the visitor has no cookie yet", () => {
    expect(setCookie("/de/weather/germany/berlin")).toContain("weathervio.locale=de");
    expect(setCookie("/de")).toContain("weathervio.locale=de");
  });

  it("stamps when the cookie disagrees with the URL language", () => {
    expect(setCookie("/de/weather/germany/berlin", "fr")).toContain("weathervio.locale=de");
    expect(setCookie("/fr/weather-map", "de")).toContain("weathervio.locale=fr");
  });

  it("does NOT stamp when the cookie already matches — the response stays cacheable", () => {
    expect(setCookie("/de/weather/germany/berlin", "de")).toBeNull();
    expect(setCookie("/de", "de")).toBeNull();
    expect(setCookie("/fr/weather-map", "fr")).toBeNull();
  });
});
