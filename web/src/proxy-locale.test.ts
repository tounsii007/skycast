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

  it("/search: die un-praefixierte URL bleibt die x-default und antwortet 200", () => {
    // Hier stand bis v1.35.80 die Umleitung auf /fr/search — /search war die LETZTE reine
    // Umleitungs-Ansicht, nachdem airport-weather und climate vor ihr in SEO_NATIVE
    // aufgestiegen waren. Mit dem lokalisierten Zwilling unter app/(intl)/[lang]/search
    // gilt jetzt dieselbe Regel wie fuer jede andere native Route: die un-praefixierte URL
    // bleibt 200, statt jeden Aufruf in eine 307 zu verwandeln.
    //
    // Ohne SEO-Preis: /search traegt robots noindex (generateMetadata der beiden Routen), es
    // gibt also keinen Kanonisierungsanspruch zu schuetzen. Und die App selbst kommt hier gar
    // nicht mehr un-praefixiert an — SearchView schickt ihr Formular ueber localePath().
    const res = proxy(req("/search", al("fr")));
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });

  it("/<lang>/search rendert den lokalisierten Zwilling, ohne Rewrite auf die englische Route", () => {
    const res = proxy(req("/fr/search", al("fr")));
    expect(res.status).toBe(200);
    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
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
    // faq is the last member of the set: its per-city pages ship a localized twin, its bare path
    // has no hub of its own and 301s to /weather-cities (PARENT_ALIAS), and /<lang>/faq therefore
    // falls through to the un-prefixed rewrite. airport-weather and outdoor-weather both left this
    // set when they got hub twins.
    const sub = proxy(req("/de/faq/berlin", al("de")));
    expect(sub.status).toBe(200);
    expect(sub.headers.get("x-middleware-rewrite")).toBeNull();

    // The graduated pair: bare hub AND sub-path both render their localized twin, and the
    // un-prefixed URL answers 200 for everyone because it is the x-default.
    for (const view of ["airport-weather", "outdoor-weather"]) {
      const hub = proxy(req(`/de/${view}`, al("de")));
      expect(hub.status, view).toBe(200);
      expect(hub.headers.get("x-middleware-rewrite"), view).toBeNull();
      expect(proxy(req(`/${view}`, al("fr"))).status, view).toBe(200);
    }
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

  it("corrects the locale cookie when it disagrees with the URL", () => {
    // Only then: a visitor with no cookie is left alone so the response stays edge-cacheable.
    // See the cookie describe block below for why that distinction is the whole point.
    const res = proxy(req("/de/climate", al("de"), "fr"));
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

// A Set-Cookie header makes the HTML uncacheable — nginx refuses to store such a response
// (proxy_no_cache $upstream_http_set_cookie), so whoever is stamped pays for a full re-render on
// the frontend Node, the measured bottleneck.
//
// The first version of the guard skipped the stamp when the cookie already matched, which fixed
// the returning visitor and missed the case that matters most: a CRAWLER sends no cookie, so the
// "differs from the route language" test was true on every request. Measured live 25.08.2026,
// /weather/france/lyon went MISS to HIT to HIT while /de/weather/germany/berlin answered MISS,
// MISS, MISS — 33 of the 34 language surfaces never reached the edge cache at all.
describe("locale cookie is stamped only when the visitor already has a different one", () => {
  const setCookie = (path: string, cookie?: string) =>
    proxy(req(path, {}, cookie)).headers.get("set-cookie");

  it("does NOT stamp a visitor with no cookie — this is what un-cached the crawler", () => {
    // Nothing is lost: a JS visitor writes it themselves (LocaleRedirect calls setCode), and a
    // no-JS visitor keeps their language through pick(), which falls back to Accept-Language.
    expect(setCookie("/de/weather/germany/berlin")).toBeNull();
    expect(setCookie("/de")).toBeNull();
    expect(setCookie("/fr/weather-map")).toBeNull();
  });

  it("stamps when the cookie disagrees with the URL language", () => {
    // The one case where the server genuinely knows better than the stored value.
    expect(setCookie("/de/weather/germany/berlin", "fr")).toContain("weathervio.locale=de");
    expect(setCookie("/fr/weather-map", "de")).toContain("weathervio.locale=fr");
  });

  it("does NOT stamp when the cookie already matches — the response stays cacheable", () => {
    expect(setCookie("/de/weather/germany/berlin", "de")).toBeNull();
    expect(setCookie("/de", "de")).toBeNull();
    expect(setCookie("/fr/weather-map", "fr")).toBeNull();
  });

  it("leaves every crawler-shaped request on the localized tree cacheable", () => {
    // The shape that matters: no cookie, any language prefix, any route family.
    for (const path of ["/de/weather/germany/berlin", "/ja/climate/tokyo", "/ar/pollen/egypt/cairo", "/es/airport-weather", "/fr/weather-news"]) {
      expect(setCookie(path), path).toBeNull();
    }
  });
});
