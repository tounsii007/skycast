import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

/**
 * /en/<path> is a duplicate of <path> and must 301 onto it.
 *
 * English is the un-prefixed surface — canonical tags, the hreflang cluster (x-default AND `en`
 * both name the bare path), the sitemap and localePath() all say so. The prefixed form still
 * answered 200 because the proxy REWROTE it onto the same page, which left a complete second copy
 * of the English site crawlable. Google indexed it: on 27.08.2026 the URL inspector reported
 * /en/event-weather as indexed and the performance report credited that URL with 1,053
 * impressions — the site's strongest impression page, living under the wrong URL, while its own
 * canonical pointed at /event-weather.
 */
const req = (path: string, headers: Record<string, string> = {}, cookie?: string): NextRequest =>
  new NextRequest(`https://weathervio.com${path}`, {
    headers: { ...headers, ...(cookie === undefined ? {} : { cookie: `weathervio.locale=${cookie}` }) },
  });

const loc = (path: string, cookie?: string) => {
  const res = proxy(req(path, { "accept-language": "en" }, cookie));
  return { status: res.status, location: res.headers.get("location") };
};

describe("the redundant English prefix", () => {
  for (const [from, to] of [
    ["/en/event-weather", "https://weathervio.com/event-weather"],
    ["/en/weather/germany/berlin", "https://weathervio.com/weather/germany/berlin"],
    ["/en/weather-news/heatwave-europe", "https://weathervio.com/weather-news/heatwave-europe"],
    ["/en/climate", "https://weathervio.com/climate"],
    ["/en", "https://weathervio.com/"],
    ["/en-US/event-weather", "https://weathervio.com/event-weather"],
  ]) {
    it(`301s ${from} onto the canonical URL`, () => {
      expect(loc(from)).toEqual({ status: 301, location: to });
    });
  }

  it("keeps the query string", () => {
    const res = proxy(req("/en/weather-map?lat=52&lon=13", { "accept-language": "en" }));
    expect(res.headers.get("location")).toBe("https://weathervio.com/weather-map?lat=52&lon=13");
  });

  it("is permanent, not temporary — the twin must leave the index", () => {
    expect(proxy(req("/en/event-weather")).status).toBe(301);
  });

  it("treats following an /en/ URL as choosing English, when a cookie says otherwise", () => {
    const res = proxy(req("/en/climate", { "accept-language": "de" }, "de"));
    expect(res.cookies.get("weathervio.locale")?.value).toBe("en");
  });

  it("sets no cookie for a visitor who has none — including every crawler", () => {
    const res = proxy(req("/en/event-weather", { "accept-language": "en" }));
    expect(res.cookies.get("weathervio.locale")).toBeUndefined();
  });

  it("leaves the other language prefixes exactly as they were", () => {
    for (const path of ["/de/event-weather", "/ja/climate", "/fr/weather/france/paris"]) {
      expect(proxy(req(path, { "accept-language": "de" })).status).toBe(200);
    }
  });

  it("does not touch the un-prefixed English surface", () => {
    for (const path of ["/event-weather", "/weather/germany/berlin", "/weather-news/heatwave-europe"]) {
      expect(proxy(req(path, { "accept-language": "en" })).status).toBe(200);
    }
  });
});
