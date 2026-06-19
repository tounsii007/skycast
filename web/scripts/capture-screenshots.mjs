// One-off screenshot capture: every view at mobile/tablet/desktop, plus the
// dashboard under several weather states (via the ?wx= preview override).
// Saves PNGs to C:/projects/screenshots/skycast. Run from web/: `node scripts/capture-screenshots.mjs`.
import { chromium } from "playwright";
import fs from "node:fs";

const OUT = "C:/projects/screenshots/skycast";
const BASE = "http://localhost:3333";
fs.mkdirSync(OUT, { recursive: true });

// Exact localStorage copied from the running app so every shot is Marburg / German / metric.
const PLACE =
  '{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin","population":78895,"featureCode":"PPLA3"}';
const FAVS =
  '[{"id":2873759,"name":"Marburg","latitude":50.80904,"longitude":8.77069,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"},{"id":2892518,"name":"Kassel","latitude":51.31667,"longitude":9.5,"country":"Deutschland","countryCode":"DE","admin1":"Hessen","timezone":"Europe/Berlin"},{"id":2510529,"name":"Teneriffa","latitude":28.32977,"longitude":-16.5097,"country":"Spanien","countryCode":"ES","admin1":"Kanarische Inseln","timezone":"Atlantic/Canary"}]';
const LS = {
  "skycast.place": PLACE,
  "skycast.locale": "de",
  "skycast.units": "metric",
  "skycast.favorites": FAVS,
};

const SIZES = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
];
const VIEWS = [
  { path: "/", name: "dashboard" },
  { path: "/map", name: "radar" },
  { path: "/cities", name: "cities" },
  { path: "/outlook", name: "outlook" },
  { path: "/copilot", name: "copilot" },
  { path: "/travel", name: "travel" },
  { path: "/pro", name: "pro" },
];
const WX = ["clear", "rain", "snow", "thunder", "fog"];

const browser = await chromium.launch();
const ctx = await browser.newContext({ deviceScaleFactor: 2, locale: "de-DE" });
await ctx.addInitScript((ls) => {
  for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v);
}, LS);
const page = await ctx.newPage();

let n = 0;
async function shoot(url, file, size, { fullPage = false, wait = 4500 } = {}) {
  try {
    await page.setViewportSize({ width: size.width, height: size.height });
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(wait); // let WebGL maps + the met.no/briefs data settle
    await page.screenshot({ path: `${OUT}/${file}`, fullPage });
    n++;
    console.log(`ok  ${file}`);
  } catch (e) {
    console.log(`ERR ${file}: ${e.message}`);
  }
}

// 1) every view at every screen size (default weather) — full page for completeness
for (const v of VIEWS) {
  for (const s of SIZES) {
    await shoot(`${BASE}${v.path}`, `${v.name}__${s.name}.png`, s, { fullPage: true });
  }
}

// 2) the dashboard under several weather states (the ?wx= preview drives the hero
//    icon, condition + the app-wide animated background) at mobile + desktop, viewport.
for (const wx of WX) {
  for (const s of [SIZES[0], SIZES[2]]) {
    await shoot(`${BASE}/?wx=${wx}`, `dashboard_wx-${wx}__${s.name}.png`, s, { fullPage: false });
  }
}

await browser.close();
console.log(`\nDONE — ${n} screenshots written to ${OUT}`);
