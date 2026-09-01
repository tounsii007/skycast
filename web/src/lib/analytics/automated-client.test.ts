import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { isAutomatedClient } from "./automated-client";

/**
 * ── The field-vitals table described the crawler, not the visitors ────────────────────────────
 *
 * Ahrefs' finding was "no PSI API key, therefore no Core Web Vitals". The site does not depend on
 * PSI for that — it collects its OWN field vitals at POST /api/vitals. What the finding hid is
 * that this owned dataset was unusable on exactly the days it mattered. Measured in the nginx log:
 *
 *   29.08.2026     548 beacons,    47 from crawlers   (9 %)
 *   30.08.2026     905 beacons,   156 from crawlers  (17 %)
 *   31.08.2026   4.655 beacons, 4.157 from crawlers  (89 %)   ← the audit crawl
 *
 * 4.061 of the 4.157 were one agent: AhrefsSiteAudit/6.1. Nothing filtered the sender, and
 * useReportWebVitals fires on every route a JS-rendering crawler renders, so an audit day wrote
 * thousands of headless-datacentre LCP/INP/CLS samples into the aggregate we read the
 * ranking-relevant distribution from. The measurement did not merely get noisy — it stopped being
 * about people.
 */

describe("isAutomatedClient", () => {
  it("catches the agent that actually did it", () => {
    // The exact string from the 31.08.2026 access log, all 4.061 of them.
    const ahrefs =
      "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.5359.128 " +
      "Mobile Safari/537.36 (compatible; AhrefsSiteAudit/6.1; +http://ahrefs.com/robot/site-audit)";
    expect(isAutomatedClient(ahrefs)).toBe(true);
  });

  it("catches the bare headless renderer", () => {
    // The other 66 beacons that day declared nothing but this.
    expect(isAutomatedClient("Mozilla/5.0 HeadlessChrome/120.0.0.0 Safari/537.36")).toBe(true);
  });

  it("catches LAB measurement tools too — their numbers are not field data", () => {
    for (const ua of [
      "Mozilla/5.0 Chrome-Lighthouse",
      "Mozilla/5.0 (compatible; PTST/240301)",
      "Google Page Speed Insights",
      "Mozilla/5.0 puppeteer",
    ]) {
      expect(isAutomatedClient(ua), ua).toBe(true);
    }
  });

  it("catches the search engines, which also render", () => {
    for (const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "Mozilla/5.0 (compatible; YandexBot/3.0)",
    ]) {
      expect(isAutomatedClient(ua), ua).toBe(true);
    }
  });

  it("treats a missing User-Agent as automated", () => {
    // A real browser always sends one. A beacon without it is not a person we can describe.
    for (const ua of [null, undefined, "", "   "]) expect(isAutomatedClient(ua)).toBe(true);
  });

  it("lets real browsers through — the whole point is to keep THEIR numbers", () => {
    for (const ua of [
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0",
      "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0",
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
    ]) {
      expect(isAutomatedClient(ua), ua).toBe(false);
    }
  });

  it("does not fire on a substring inside an ordinary word", () => {
    // "bot" is the widest token in the list, and it sits inside plenty of harmless text. The
    // nginx-side equivalent of this list once matched "bot" inside "Applebot" by accident; here
    // the cost of over-matching is one dropped sample, but a browser named "Robotics Browser"
    // should still be counted.
    expect(isAutomatedClient("Mozilla/5.0 (Windows NT 10.0) Botanical/1.0 Safari/537.36")).toBe(false);
  });
});

describe("both measurement endpoints apply it", () => {
  const CASES: Array<[file: string, why: string]> = [
    ["src/app/api/vitals/route.ts", "the field Core Web Vitals aggregate — 89 % bot samples on 31.08.2026"],
    ["src/app/api/views/route.ts", "the per-session country/device/source breakdown"],
  ];
  for (const [file, why] of CASES) {
    it(`${file} drops automated senders (${why})`, () => {
      const src = readFileSync(file, "utf8");
      expect(src).toMatch(/isAutomatedClient\(req\.headers\.get\("user-agent"\)\)/);
      // 204, not 4xx: an error here would turn every rendered page of the next crawl into a
      // reported request failure — a data problem traded for a report full of red.
      expect(src, "must answer 204, exactly like an accepted beacon").toMatch(
        /isAutomatedClient\(req\.headers\.get\("user-agent"\)\)\) return new Response\(null, \{ status: 204 \}\)/,
      );
    });
  }

  it("the gate runs BEFORE the body is read", () => {
    // Cheapest possible rejection, and it keeps an unauthenticated crawler from streaming a body
    // into memory at all.
    const src = readFileSync("src/app/api/views/route.ts", "utf8");
    expect(src.indexOf("isAutomatedClient(req.headers")).toBeLessThan(src.indexOf("readBodyCapped(req"));
  });

  it("the client skips the request entirely when the browser admits it is driven", () => {
    const src = readFileSync("src/components/shell/WebVitals.tsx", "utf8");
    expect(src).toMatch(/navigator\.webdriver === true/);
    expect(src, "the flag must GATE the beacon, not merely be read").toMatch(/if \(!automated &&/);
  });
});
