import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { escapeHtml, formatTemp, parseWidgetParams, renderWidgetHtml, weekday, type WidgetData } from "./weather-widget";
import { embedSrc, iframeSnippet, placeFromInput } from "@/components/seo/WeatherWidgetBuilder";

const base: WidgetData = {
  locale: "de-DE",
  rtl: false,
  city: "Berlin",
  country: "Deutschland",
  href: "https://weathervio.com/de/weather/germany/berlin",
  temperature: 18.4,
  kind: "partly",
  condition: "Teils bewölkt",
  days: [
    { date: "2026-09-17", weatherCode: 3, tempMax: 21.2, tempMin: 11.6 },
    { date: "2026-09-18", weatherCode: 61, tempMax: 17, tempMin: -0.4 },
  ],
  dayKinds: ["cloudy", "rain"],
  unit: "c",
  theme: "light",
};

describe("widget document", () => {
  it("carries a qualified source credit to the city page, opening outside the iframe", () => {
    const html = renderWidgetHtml(base);
    expect(html).toContain('<a href="https://weathervio.com/de/weather/germany/berlin" target="_blank" rel="noopener nofollow">');
  });

  it("is noindex itself and runs no script", () => {
    const html = renderWidgetHtml(base);
    expect(html).toContain('<meta name="robots" content="noindex,follow">');
    expect(html).not.toMatch(/<script/i);
  });

  it("escapes every dynamic value", () => {
    const html = renderWidgetHtml({ ...base, city: '<img src=x onerror="1">', condition: "a&b", href: 'https://x/"y' });
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;img src=x onerror=&quot;1&quot;&gt;");
    expect(html).toContain("a&amp;b");
    expect(escapeHtml(`'`)).toBe("&#39;");
  });

  it("sets lang and direction", () => {
    expect(renderWidgetHtml({ ...base, locale: "ar", rtl: true })).toContain('<html lang="ar" dir="rtl">');
  });

  it("formats temperatures with a real minus and converts °F", () => {
    expect(formatTemp(-0.4, "c")).toBe("0°");
    expect(formatTemp(-3.6, "c")).toBe("−4°");
    expect(formatTemp(20, "f")).toBe("68°");
  });

  it("reads the weekday of a zone-less date the same everywhere", () => {
    expect(weekday("2026-09-17", "en")).toBe("Thu");
    expect(weekday("nonsense", "en")).toBe("");
  });
});

describe("widget query string", () => {
  const p = (q: string) => parseWidgetParams(new URLSearchParams(q));

  it("accepts a city path and falls back to safe defaults", () => {
    expect(p("place=germany/berlin")).toEqual({ place: "germany/berlin", lang: "en", unit: "c", theme: "light", days: 3 });
    expect(p("place=/weather/Germany/Berlin/&lang=de&unit=f&theme=dark&days=9")).toEqual({
      place: "germany/berlin", lang: "de", unit: "f", theme: "dark", days: 5,
    });
  });

  it("rejects anything that is not a city path or a published language", () => {
    expect(p("place=berlin").place).toBeNull();
    expect(p("place=../../etc/passwd").place).toBeNull();
    expect(p("place=a/b/c/d").place).toBeNull();
    expect(p("place=germany/berlin&lang=th").lang).toBe("en");
  });
});

describe("builder", () => {
  it("turns any Weathervio city URL into the place path", () => {
    expect(placeFromInput("germany/berlin")).toBe("germany/berlin");
    expect(placeFromInput("https://weathervio.com/de/weather/germany/munich/14-days?x=1")).toBe("germany/munich");
    expect(placeFromInput("https://www.weathervio.com/weather/united-states/texas/dover/")).toBe("united-states/texas/dover");
    expect(placeFromInput("https://weathervio.com/beach-weather")).toBeNull();
    expect(placeFromInput("")).toBeNull();
  });

  it("preserves a city or region segment named weather in bare place paths", () => {
    expect(placeFromInput("united-states/weather")).toBe("united-states/weather");
    expect(placeFromInput("united-states/texas/weather")).toBe("united-states/texas/weather");
    expect(placeFromInput("country/weather/place")).toBe("country/weather/place");
    expect(placeFromInput("https://weathervio.com/de/weather/united-states/texas/weather/hourly")).toBe("united-states/texas/weather");
  });

  it("emits an iframe on the production origin with escaped ampersands", () => {
    const src = embedSrc({ place: "germany/berlin", lang: "de", unit: "c", theme: "dark", days: 3 });
    expect(src).toBe("https://weathervio.com/embed/weather?place=germany%2Fberlin&lang=de&unit=c&theme=dark&days=3");
    const html = iframeSnippet(src, 190, "Berlin weather – Weathervio");
    expect(html).toContain("&amp;lang=de");
    expect(html).toContain('loading="lazy"');
  });

  it("rejects foreign hosts, credentials and unsupported language prefixes", () => {
    for (const input of [
      "https://weathervio.com.evil.example/weather/germany/berlin",
      "https://example.com/weather/germany/berlin",
      "https://user@weathervio.com/weather/germany/berlin",
      "javascript:alert(1)", "//weathervio.com/weather/germany/berlin",
      "/unknown/weather/germany/berlin", "/de/extra/weather/germany/berlin",
    ]) expect(placeFromInput(input), input).toBeNull();
  });

  it("escapes URL and title attribute delimiters in copied HTML", () => {
    const html = iframeSnippet('https://weathervio.com/embed/weather?q="<&', 190, 'Paris "<&>');
    expect(html).toContain('q=&quot;&lt;&amp;"');
    expect(html).toContain('title="Paris &quot;&lt;&amp;&gt;"');
  });
});

describe("framing is allowed for /embed only", () => {
  // Both layers set the header: Next (next.config.ts) and nginx (deploy/nginx.conf). Either one
  // left at DENY makes every embed on every host page a blank frame.
  const cfg = readFileSync("next.config.ts", "utf8");
  const nginx = readFileSync("../deploy/nginx.conf", "utf8");

  it("next.config keeps DENY everywhere else and gives /embed a framable policy", () => {
    expect(cfg).toContain('{ source: "/:path((?!embed/).*)", headers: securityHeaders }');
    expect(cfg).toContain('{ source: "/embed/:path*", headers: embedHeaders }');
    expect(cfg).toMatch(/const EMBED_CSP = "[^"]*frame-ancestors \*/);
    expect(cfg).toMatch(/h\.key !== "X-Frame-Options"/);
    expect(cfg).not.toContain('{ source: "/:path*", headers: securityHeaders }');
  });

  it("nginx omits X-Frame-Options for /embed/ only", () => {
    // The block closes on its own line; the regexes inside contain "{2}", so a bare "}" search stops early.
    const start = nginx.indexOf("map $uri $x_frame_options");
    const map = nginx.slice(start, nginx.indexOf("\n  }", start));
    expect(map).toMatch(/default\s+"DENY";/);
    expect(map).toMatch(/"~\^\/embed\/"\s+"";/);
  });
});
