// Android-focused mobile audit for the Weathervio web app.
//
// Unlike responsive-audit.mjs (which only resizes the viewport), this one uses
// Playwright's REAL device emulation: Android Chrome UA, deviceScaleFactor,
// isMobile and hasTouch. That distinction matters — with hasTouch=false the
// `@media (hover:hover)` branch applies, so Tailwind `hover:`/`group-hover:`
// styles engage in the audit but NEVER on a real phone. Bugs that only appear
// on Android usually live exactly in that gap.
//
// Usage (from web/):
//   node scripts/android-audit.mjs [devicesCsv] [lang] [group]
//   e.g. node scripts/android-audit.mjs "Pixel 8" de core
//        SHOT_BASE=https://weathervio.com node scripts/android-audit.mjs
import { chromium, devices as PW } from "playwright";
import fs from "node:fs";

const BASE = process.env.SHOT_BASE || "https://weathervio.com";
const PLACE =
  '{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin","population":78895,"featureCode":"PPLA3"}';
const FAVS =
  '[{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"},{"id":2892518,"name":"Kassel","latitude":51.31667,"longitude":9.5,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"}]';

// The Android fleet. Pixel 8 is the reference; the others bracket the width
// spread that Android actually ships (360 = commonest, 412 = Pixel, 480 = A55).
const FLEET = ["Pixel 8", "Pixel 9", "Pixel 9 Pro", "Galaxy S24", "Galaxy A55"];

// Paths verified live with curl — the older responsive-audit.mjs list predates
// the SEO URL renames (/map -> /weather-map etc.), so most of its views 404 and
// it silently audits the not-found shell instead of the real page.
const VIEWS = [
  { name: "dashboard", path: "" },
  { name: "weather-map", path: "/weather-map" },
  { name: "map-forecast", path: "/weather-map-forecast" },
  { name: "copilot", path: "/weather-copilot" },
  { name: "compare", path: "/weather-compare" },
  { name: "travel", path: "/travel-weather" },
  { name: "pro", path: "/professional-weather" },
  { name: "severe", path: "/severe-weather" },
  { name: "climate", path: "/climate" },
  { name: "history", path: "/weather-history" },
  { name: "longrange", path: "/long-range-forecast" },
  { name: "countries", path: "/weather-countries" },
  { name: "cities", path: "/weather-cities" },
  { name: "aviation", path: "/aviation-weather" },
  { name: "hourly", path: "/hourly-weather" },
  { name: "search", path: "/search" },
  { name: "air-quality", path: "/air-quality" },
  { name: "pollen", path: "/pollen" },
  { name: "records", path: "/weather-records" },
  { name: "about", path: "/about" },
  // Long-tail detail pages — where the real content density (and most layout
  // pressure) lives.
  { name: "city-weather", path: "/weather/germany/munich" },
  { name: "country", path: "/country/germany" },
  { name: "climate-risk", path: "/climate-risk/munich" },
  { name: "ski", path: "/ski-weather/zermatt" },
  { name: "mountain", path: "/mountains/zugspitze" },
  { name: "surf", path: "/surf-spots/hossegor" },
  { name: "event", path: "/event-weather/oktoberfest" },
  { name: "best-time", path: "/best-time-to-visit/spain" },
  { name: "compare-pair", path: "/weather-compare/berlin-vs-munich" },
  { name: "airport", path: "/airport-weather/fra" },
  { name: "maps-rain", path: "/weather-maps/rain" },
  { name: "uv", path: "/uv-index/germany/munich" },
  { name: "severe-country", path: "/severe-weather/germany" },
  { name: "history-city", path: "/weather-history/germany/munich" },
];
const CORE = new Set(["dashboard", "weather-map", "map-forecast", "copilot", "compare", "travel", "pro", "severe", "city-weather", "country"]);

const fleetArg = (process.argv[2] || FLEET.join(",")).split(",").map((s) => s.trim());
const lang = process.argv[3] || "de";
const group = process.argv[4] || "all";
// group: "all" | "core" | a comma list of view names (e.g. "ski,best-time").
const views =
  group === "all" ? VIEWS
  : group === "core" ? VIEWS.filter((v) => CORE.has(v.name))
  : (() => {
      const want = new Set(group.split(",").map((s) => s.trim()));
      const picked = VIEWS.filter((v) => want.has(v.name));
      const unknown = [...want].filter((n) => !VIEWS.some((v) => v.name === n));
      if (unknown.length) console.log(`WARN unknown view name(s): ${unknown.join(", ")}`);
      return picked;
    })();
if (views.length === 0) { console.log(`no views matched "${group}" — nothing to audit`); process.exit(1); }

const OUT = "C:/tmp/sc/android";
fs.mkdirSync(OUT, { recursive: true });

// Runs in the page. Returns every mobile-relevant defect class in one pass.
const AUDIT = () => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const out = { overflow: [], touch: [], truncated: [], hoverOnly: [], fixedTrap: [] };

  const inScroller = (el) => {
    let a = el.parentElement;
    while (a && a !== document.body && a !== de) {
      const ox = getComputedStyle(a).overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true;
      if (a.hasAttribute("aria-hidden")) return true;
      a = a.parentElement;
    }
    return false;
  };
  const desc = (el) => ({
    tag: el.tagName.toLowerCase(),
    cls: (el.getAttribute("class") || "").slice(0, 70),
    text: (el.textContent || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40),
  });

  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const srOnly = el.clientWidth <= 1 && el.clientHeight <= 1; // screen-reader text, not a defect
    const decorative = el.getAttribute("aria-hidden") === "true";

    // 1) Horizontal overflow — outermost breakout whose parent still fits.
    if (r.width >= 2 && r.height >= 2 && !decorative && cs.position !== "fixed" && cs.position !== "sticky" && cs.opacity !== "0" && !inScroller(el)) {
      const br = r.right > vw + 1.5, bl = r.left < -1.5;
      if (br || bl) {
        const p = el.parentElement;
        const pFits = !p || !(() => { const pr = p.getBoundingClientRect(); return (br && pr.right > vw + 1.5) || (bl && pr.left < -1.5); })();
        if (pFits) out.overflow.push({ ...desc(el), over: Math.round(br ? r.right - vw : -r.left), w: Math.round(r.width) });
      }
    }

    // 2) Touch targets below the 44px WCAG 2.5.5 / Android 48dp guidance.
    if (/^(a|button|input|select|summary)$/.test(el.tagName.toLowerCase()) || el.getAttribute("role") === "button") {
      if (r.width >= 2 && r.height >= 2 && !srOnly && (r.height < 44 || r.width < 44))
        out.touch.push({ ...desc(el), w: Math.round(r.width), h: Math.round(r.height) });
    }

    // 3) Text clipped horizontally (ellipsis or hard cut), excluding sr-only.
    if (el.children.length === 0 && !srOnly && (el.textContent || "").trim()) {
      if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 8 && cs.overflowX !== "auto" && cs.overflowX !== "scroll")
        out.truncated.push({ ...desc(el), vis: el.clientWidth, real: el.scrollWidth, lost: el.scrollWidth - el.clientWidth });
    }

    // 4) Hover-gated content: invisible at rest and only revealed by :hover.
    //    On a touch device that hover state never fires, so this is unreachable.
    const cls = el.getAttribute("class") || "";
    if (/(^|\s|:)(group-)?hover:(opacity-100|flex|block|visible|grid)/.test(cls) && (cs.opacity === "0" || cs.visibility === "hidden"))
      out.hoverOnly.push(desc(el));
  }

  // 5) Fixed/sticky bars eating the viewport — on Android the URL bar collapses
  //    and 100vh lies, so oversized fixed chrome traps the content.
  let fixedH = 0;
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed") continue;
    const r = el.getBoundingClientRect();
    if (r.height > 8 && r.width > vw * 0.6 && cs.visibility !== "hidden" && cs.opacity !== "0") {
      fixedH += r.height;
      out.fixedTrap.push({ ...desc(el), h: Math.round(r.height), top: Math.round(r.top) });
    }
  }

  const dedupe = (arr, keyFn) => {
    const seen = new Set(); const res = [];
    for (const x of arr) { const k = keyFn(x); if (seen.has(k)) continue; seen.add(k); res.push(x); }
    return res;
  };
  out.overflow.sort((a, b) => b.over - a.over);
  out.truncated.sort((a, b) => b.lost - a.lost);

  // scrollWidth > clientWidth is NOT proof that the page pans sideways: body carries
  // overflow-x:hidden, so a clipped decorative child (an oversized hero SVG, say)
  // still inflates the reported scrollWidth while the user can never reach it.
  // /ski-weather looked like a +56px overflow for exactly this reason and was not a
  // defect. Only an actual scroll attempt settles it; restore the position right
  // after so the screenshot is unaffected.
  const sx0 = window.scrollX;
  window.scrollTo(300, window.scrollY);
  const canScrollX = window.scrollX > 0;
  window.scrollTo(sx0, window.scrollY);
  return {
    vw, dpr: window.devicePixelRatio, touchPoints: navigator.maxTouchPoints,
    hoverAny: matchMedia("(hover: hover)").matches,
    docScrollW: de.scrollWidth, canScrollX, fixedH: Math.round(fixedH),
    overflowN: out.overflow.length, overflow: out.overflow.slice(0, 6),
    touchN: out.touch.length, touch: dedupe(out.touch, (t) => t.cls + t.w + t.h).slice(0, 8),
    truncN: out.truncated.length, trunc: out.truncated.slice(0, 6),
    hoverOnlyN: out.hoverOnly.length, hoverOnly: dedupe(out.hoverOnly, (t) => t.cls).slice(0, 5),
    fixedN: out.fixedTrap.length, fixed: out.fixedTrap.slice(0, 4),
  };
};

const browser = await chromium.launch();
const report = [];
for (const devName of fleetArg) {
  const profile = PW[devName];
  if (!profile) { console.log(`SKIP unknown device "${devName}"`); continue; }
  const ctx = await browser.newContext({
    ...profile,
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
  await ctx.route(/\/api\/(location|revgeo)/, (route) => route.abort());
  const page = await ctx.newPage();
  const consoleErrs = [];
  const netErrs = [];
  page.on("console", (m) => { if (m.type() === "error") consoleErrs.push(m.text().slice(0, 110)); });
  page.on("pageerror", (e) => consoleErrs.push("PAGEERROR " + String(e.message).slice(0, 110)));
  // The console only says "Failed to load resource" — the URL lives on the
  // response/request objects, so capture it there or the finding is unactionable.
  page.on("response", (r) => { if (r.status() >= 400) netErrs.push(`${r.status()} ${r.url().replace(BASE, "").slice(0, 95)}`); });
  page.on("requestfailed", (r) => {
    const f = r.failure()?.errorText || "";
    if (f.includes("ERR_ABORTED")) return; // route-aborted geo calls are ours
    netErrs.push(`FAIL ${f} ${r.url().replace(BASE, "").slice(0, 85)}`);
  });

  for (const v of views) {
    const url = `${BASE}/${lang}${v.path}`;
    consoleErrs.length = 0;
    netErrs.length = 0;
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForTimeout(v.name === "map" ? 4200 : 2600);
      const m = await page.evaluate(AUDIT);
      const slug = `${v.name}__${devName.replace(/\W+/g, "")}`;
      await page.screenshot({ path: `${OUT}/${slug}.png`, fullPage: true }).catch(() => {});
      const errs = [...new Set(consoleErrs)].slice(0, 4);
      const net = [...new Set(netErrs)].slice(0, 6);
      report.push({ view: v.name, device: devName, url, ...m, consoleErrors: errs, netErrors: net });
      const flags = [
        m.canScrollX ? "PAGE-SCROLLS-X" : "",
        m.overflowN ? `OVERFLOW:${m.overflowN}` : "",
        m.hoverOnlyN ? `HOVER-ONLY:${m.hoverOnlyN}` : "",
        m.truncN ? `TRUNC:${m.truncN}` : "",
        m.touchN ? `TAP<44:${m.touchN}` : "",
        net.length ? `NET:${net.length}` : "",
        errs.length ? `JSERR:${errs.length}` : "",
      ].filter(Boolean).join(" ");
      console.log(`${flags ? "!!" : "ok"} ${devName} ${v.name} ${m.vw}px  ${flags}`);
      if (m.overflowN) console.log(`     overflow: ` + m.overflow.slice(0, 3).map((c) => `{${c.tag}.${(c.cls.split(" ")[0] || "-")} +${c.over}px "${c.text}"}`).join(" "));
      if (m.hoverOnlyN) console.log(`     hover-only: ` + m.hoverOnly.slice(0, 3).map((c) => `{${c.tag} "${c.text}" ${c.cls.slice(0, 40)}}`).join(" "));
      if (net.length) console.log(`     net: ${net.slice(0, 3).join(" | ")}`);
      if (errs.length) console.log(`     jserr: ${errs[0]}`);
    } catch (e) {
      console.log(`ERR ${devName} ${v.name}: ${String(e.message).split("\n")[0].slice(0, 90)}`);
      report.push({ view: v.name, device: devName, url, error: String(e.message).slice(0, 140) });
    }
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
const bad = report.filter((r) => r.canScrollX || r.overflowN || r.hoverOnlyN || (r.consoleErrors || []).length || r.error);
console.log(`\n=== ${bad.length}/${report.length} combos with findings -> ${OUT} ===`);
