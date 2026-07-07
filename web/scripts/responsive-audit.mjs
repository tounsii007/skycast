// Responsive audit harness for the Weathervio web app.
//
// For each view × device-width × language it seeds Marburg/metric, loads the
// canonical /{lang}{path} URL, then finds horizontal-overflow CULPRITS: the
// outermost element that breaks past the viewport's right (or left, for RTL)
// edge while its PARENT still fits. body{overflow-x:hidden} masks page-level
// scrollWidth, so element bounding-rects are the reliable signal. Saves a
// full-page screenshot per combo + a report.json.
//
// Usage (from web/):
//   node scripts/responsive-audit.mjs [group] [langsCsv] [widthsCsv]
//   group: "core" | "all" | "seo" | comma list of names from VIEWS
//   e.g.  node scripts/responsive-audit.mjs core de,en,ar 320,360,390,430
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.SHOT_BASE || "http://localhost:3000";
const PLACE =
  '{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin","population":78895,"featureCode":"PPLA3"}';
const FAVS =
  '[{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"},{"id":2892518,"name":"Kassel","latitude":51.31667,"longitude":9.5,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"}]';

// Portrait CSS widths covering the requested device fleet. Since Tailwind's
// smallest breakpoint is sm=640, everything 320–430 shares the SAME CSS rules
// and only differs by how content fits — so 320 (acid test) + 360 (commonest
// Android) + 390/430 (iPhone spread) capture phone behaviour; 768/834/1024 hit
// the tablet breakpoints where sm:/md:/lg: engage.
//  320 iPhoneSE1 · 360 GalaxyS/A · 375 SE2/mini · 390 iPhone12-14 · 393 iPhone15-17
//  402 Pixel9Pro · 412 Pixel8/9 · 430 iPhoneProMax · 768 iPadMini · 834 iPadAir · 1024 iPadPro12.9
const ALL_WIDTHS = [320, 360, 390, 430, 768, 834, 1024];

// path is WITHOUT the /{lang} prefix. `langs` overrides the default lang set
// (e.g. SEO hubs only render under /en in dev).
const VIEWS = [
  { name: "dashboard", path: "" },
  { name: "map", path: "/map" },
  { name: "outlook", path: "/outlook" },
  { name: "copilot", path: "/copilot" },
  { name: "compare", path: "/compare" },
  { name: "travel", path: "/travel" },
  { name: "pro", path: "/pro" },
  { name: "severe", path: "/severe" },
  { name: "climate", path: "/climate" },
  { name: "history", path: "/history" },
  { name: "longrange", path: "/longrange" },
  { name: "countries", path: "/countries" },
  { name: "search", path: "/search" },
  { name: "aviation", path: "/aviation" },
  { name: "city-weather", path: "/weather/germany/munich" },
  { name: "country", path: "/country/germany" },
  { name: "beach", path: "/beach/maldives" },
  { name: "ski", path: "/ski/zermatt" },
  { name: "air-quality", path: "/air-quality", langs: ["en"] },
  { name: "pollen", path: "/pollen", langs: ["en"] },
  // Content / marketing / legal pages (mostly static text; shared shell components).
  { name: "news", path: "/news/weather" },
  { name: "event", path: "/event-weather/oktoberfest" },
  { name: "best-time", path: "/best-time-to-visit/spain" },
  { name: "best-weather-cycling", path: "/best-weather-for-cycling" },
  { name: "maps-rain", path: "/maps/rain" },
  { name: "about", path: "/about" },
  { name: "faq", path: "/faq" },
  { name: "contact", path: "/contact" },
  { name: "imprint", path: "/imprint" },
  { name: "privacy", path: "/privacy" },
  { name: "weather-records", path: "/weather-records" },
];
const CONTENT = new Set([
  "news", "event", "best-time", "best-weather-cycling", "maps-rain", "about", "faq", "contact", "imprint", "privacy", "weather-records",
]);
// city-weather/country/beach/ski load the ~2.3 GB world dataset and can OOM the
// dev server on a RAM-starved box, so they are audited via code, not live here.
const CORE = new Set([
  "dashboard", "map", "outlook", "copilot", "compare", "travel", "pro", "severe", "climate", "history", "longrange", "countries", "search", "aviation", "air-quality", "pollen",
]);
const SEO = new Set(["city-weather", "country", "beach", "ski", "air-quality", "pollen"]);

const group = process.argv[2] || "core";
const langsArg = (process.argv[3] || "de").split(",");
const widths = process.argv[4] ? process.argv[4].split(",").map(Number) : ALL_WIDTHS;

let views;
if (group === "core") views = VIEWS.filter((v) => CORE.has(v.name));
else if (group === "all") views = VIEWS;
else if (group === "seo") views = VIEWS.filter((v) => SEO.has(v.name));
else if (group === "content") views = VIEWS.filter((v) => CONTENT.has(v.name));
else views = VIEWS.filter((v) => group.split(",").includes(v.name));

const OUT = `C:/tmp/sc/resp/${group.replace(/\W+/g, "_")}`;
fs.mkdirSync(OUT, { recursive: true });

const MEASURE = () => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const rtl = de.dir === "rtl" || getComputedStyle(de).direction === "rtl";
  const culprits = [];
  const scan = document.querySelectorAll("body *");
  const inIntendedScroller = (el) => {
    // Walk ancestors (excluding html/body): a horizontal scroll container is a
    // DESIGNED overflow — its children legitimately extend past the viewport.
    let a = el.parentElement;
    while (a && a !== document.body && a !== document.documentElement) {
      const ox = getComputedStyle(a).overflowX;
      // auto/scroll = designed horizontal scroller; hidden/clip = intended local
      // clip (e.g. a map card clipping its edge labels). Either way the child's
      // overrun is contained and never reaches page-level scroll — not a bug.
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true;
      if (a.hasAttribute("aria-hidden")) return true; // decorative subtree
      a = a.parentElement;
    }
    return false;
  };
  for (const el of scan) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" || cs.position === "sticky") continue;
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    if (el.getAttribute("aria-hidden") === "true") continue; // decorative (bg orbs, spinners)
    if (cs.pointerEvents === "none" && !el.textContent.trim()) continue; // decorative overlay
    if (inIntendedScroller(el)) continue;
    const breaksRight = r.right > vw + 1.5;
    const breaksLeft = r.left < -1.5;
    if (!breaksRight && !breaksLeft) continue;
    // Only the OUTERMOST breakout: parent must still fit. That pinpoints the
    // element whose own width/whitespace/min-width causes the overflow.
    const p = el.parentElement;
    if (p) {
      const pr = p.getBoundingClientRect();
      if ((breaksRight && pr.right > vw + 1.5) || (breaksLeft && pr.left < -1.5)) continue;
    }
    culprits.push({
      tag: el.tagName.toLowerCase(),
      cls: (el.getAttribute("class") || "").slice(0, 90),
      right: Math.round(r.right),
      left: Math.round(r.left),
      width: Math.round(r.width),
      over: Math.round(breaksRight ? r.right - vw : -r.left),
      text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 50),
    });
  }
  culprits.sort((a, b) => b.over - a.over);
  return { vw, rtl, count: culprits.length, culprits: culprits.slice(0, 8) };
};

const browser = await chromium.launch();
const report = [];
for (const lang of langsArg) {
  const ctx = await browser.newContext({
    deviceScaleFactor: 1,
    locale: lang === "de" ? "de-DE" : lang,
    colorScheme: "dark",
  });
  await ctx.addInitScript(
    ({ place, favs, lang }) => {
      localStorage.setItem("skycast.place", place);
      localStorage.setItem("skycast.favorites", favs);
      localStorage.setItem("skycast.locale", lang);
      localStorage.setItem("skycast.units", "metric");
      localStorage.setItem("skycast.consent", "essential");
      localStorage.setItem("skycast.theme", "dark");
      try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
    },
    { place: PLACE, favs: FAVS, lang },
  );
  // Block the IP/GPS geolocation flow so the seeded Marburg place is never
  // overridden mid-load (Playwright's default geo resolves to San Francisco).
  await ctx.route(/\/api\/(location|revgeo)/, (route) => route.abort());
  const page = await ctx.newPage();
  page.on("pageerror", () => {});
  for (const v of views) {
    if (v.langs && !v.langs.includes(lang)) continue;
    const useLang = v.langs ? v.langs[0] : lang;
    const url = `${BASE}/${useLang}${v.path}`;
    for (const w of widths) {
      try {
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
        await page.waitForTimeout(v.name === "map" ? 3800 : 2400);
        const m = await page.evaluate(MEASURE);
        const file = `${v.name}__${useLang}__${w}.png`;
        await page.screenshot({ path: `${OUT}/${file}`, fullPage: true }).catch(() => {});
        report.push({ view: v.name, lang: useLang, w, ...m });
        if (m.count > 0) {
          console.log(
            `OVER ${v.name} ${useLang} ${w}  n=${m.count}  ` +
              m.culprits.slice(0, 3).map((c) => `{${c.tag}.${(c.cls.split(" ")[0] || "")} +${c.over}px "${c.text}"}`).join(" "),
          );
        } else {
          console.log(`ok   ${v.name} ${useLang} ${w}`);
        }
      } catch (e) {
        console.log(`ERR  ${v.name} ${useLang} ${w}: ${String(e.message).slice(0, 80)}`);
        report.push({ view: v.name, lang: useLang, w, error: String(e.message).slice(0, 120) });
      }
    }
  }
  await ctx.close();
}
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
const bad = report.filter((r) => r.count > 0);
console.log(`\n=== ${bad.length}/${report.length} combos with overflow -> ${OUT} ===`);
await browser.close();
