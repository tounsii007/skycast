// Post-deploy spot checks that can only be made in the RENDERED DOM: the
// components below are client-only, so grepping the SSR HTML for their classes
// proves nothing (the pre-fix classes are absent there too).
import { chromium, devices as PW } from "playwright";

const BASE = process.env.SHOT_BASE || "https://weathervio.com";
const b = await chromium.launch();

// --- Pixel 8: FavoriteStar hit area (v1.20.48 grew it to 44px on coarse pointers)
const ctx = await b.newContext({ ...PW["Pixel 8"], locale: "de-DE", colorScheme: "dark" });
await ctx.addInitScript(() => {
  localStorage.setItem("skycast.consent", "essential");
  localStorage.setItem("skycast.theme", "dark");
  try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
});
const page = await ctx.newPage();
await page.goto(`${BASE}/de`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(4000);

const stars = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('button[aria-pressed], button[aria-label]')) {
    const cls = el.getAttribute("class") || "";
    if (!/rounded-full/.test(cls) || !/size-8|size-11/.test(cls)) continue;
    const r = el.getBoundingClientRect();
    out.push({ w: Math.round(r.width), h: Math.round(r.height), coarse: /pointer-coarse:size-11/.test(cls) });
  }
  return out;
});
console.log(`FavoriteStar-artige Buttons: ${stars.length}`);
for (const s of stars.slice(0, 5)) console.log(`  ${s.w}x${s.h}  coarse-Klasse=${s.coarse}`);
if (!stars.length) console.log("  (auf /de nicht gerendert)");

// --- v1.20.49: the compare-suggestion block still renders (isrRotationSeed refactor)
const cw = await b.newContext({ locale: "de-DE", colorScheme: "dark", viewport: { width: 1280, height: 900 } });
const p2 = await cw.newPage();
await p2.goto(`${BASE}/de/weather/germany/munich`, { waitUntil: "domcontentloaded", timeout: 120000 });
await p2.waitForTimeout(3000);
const cmp = await p2.evaluate(() => {
  const links = [...document.querySelectorAll('a[href*="/weather-compare/"]')].map((a) => a.getAttribute("href"));
  return { n: links.length, sample: links.slice(0, 3) };
});
console.log(`\nCompare-Vorschlaege (isrRotationSeed): ${cmp.n}`);
for (const l of cmp.sample) console.log(`  ${l}`);

// --- v1.20.49: TravelCard nearby tab actually fills (the missing-dep fix)
const p3 = await cw.newPage();
await p3.goto(`${BASE}/de/travel-weather`, { waitUntil: "domcontentloaded", timeout: 120000 });
await p3.waitForTimeout(4000);
const tabs = await p3.evaluate(() => {
  const btns = [...document.querySelectorAll('[role="tab"], button')].filter((b) => /Nähe|Nearby|Europa|Weltweit/.test(b.textContent || ""));
  return btns.map((b) => (b.textContent || "").trim().slice(0, 20));
});
console.log(`\nTravelCard-Tabs: ${JSON.stringify(tabs.slice(0, 4))}`);

await b.close();
