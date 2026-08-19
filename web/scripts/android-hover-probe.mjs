// Probes the "sticky :hover" defect on Android Chrome.
//
// On a touch device Chrome applies :hover after a tap and only clears it when
// the user taps somewhere else. Any element that is opacity-0 at rest and
// revealed by hover:/group-hover: therefore (a) never appears on purposeful
// hover, and (b) can pop up and STAY after an unrelated tap. This probe taps
// the unit toggle, then taps elsewhere, and reports the tooltip's opacity at
// each step — so the defect is demonstrated rather than inferred.
import { chromium, devices as PW } from "playwright";

const BASE = process.env.SHOT_BASE || "https://weathervio.com";
const TIP = 'span.pointer-events-none.absolute';

const b = await chromium.launch();
const ctx = await b.newContext({ ...PW["Pixel 8"], locale: "de-DE", colorScheme: "dark" });
await ctx.addInitScript(() => {
  localStorage.setItem("skycast.consent", "essential");
  localStorage.setItem("skycast.theme", "dark");
  localStorage.setItem("skycast.units", "metric");
  try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
});
const page = await ctx.newPage();
await page.goto(`${BASE}/de`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(3000);

const read = async (label) => {
  const r = await page.evaluate((sel) => {
    const els = [...document.querySelectorAll(sel)].filter((e) => (e.textContent || "").includes("Celsius"));
    return els.map((e) => ({
      opacity: getComputedStyle(e).opacity,
      visibility: getComputedStyle(e).visibility,
      text: (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 46),
      rect: (() => { const q = e.getBoundingClientRect(); return { t: Math.round(q.top), l: Math.round(q.left), w: Math.round(q.width), h: Math.round(q.height) }; })(),
    }));
  }, TIP);
  console.log(`${label}: ${JSON.stringify(r)}`);
  return r;
};

console.log(`hover-capable: ${await page.evaluate(() => matchMedia("(hover: hover)").matches)}  touchPoints: ${await page.evaluate(() => navigator.maxTouchPoints)}`);
await read("1 at rest        ");
// The unit button is labelled per locale, so match its aria-pressed contract
// (and fall back to the °C/°F glyphs) rather than one language's wording.
const toggle = page.locator('button[aria-pressed]').filter({ hasText: "°C" }).first();
await toggle.waitFor({ state: "visible", timeout: 30000 });
await toggle.tap();
await page.waitForTimeout(700);
await read("2 after tap      ");
await page.locator("main").first().tap({ position: { x: 30, y: 300 } }).catch(() => {});
await page.waitForTimeout(700);
await read("3 after tap away ");
await ctx.close();

// Counter-test: on a hover-capable desktop pointer the tooltip must STILL work.
// Suppressing it on touch is only correct if it is not suppressed everywhere.
const dctx = await b.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", colorScheme: "dark" });
await dctx.addInitScript(() => {
  localStorage.setItem("skycast.consent", "essential");
  localStorage.setItem("skycast.theme", "dark");
  try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
});
const dpage = await dctx.newPage();
await dpage.goto(`${BASE}/de`, { waitUntil: "domcontentloaded", timeout: 90000 });
await dpage.waitForTimeout(3000);
const dread = async (label) => {
  const r = await dpage.evaluate((sel) => [...document.querySelectorAll(sel)]
    .filter((e) => (e.textContent || "").includes("Celsius"))
    .map((e) => ({ opacity: getComputedStyle(e).opacity })), TIP);
  console.log(`${label}: ${JSON.stringify(r)}`);
};
console.log(`\nDESKTOP hover-capable: ${await dpage.evaluate(() => matchMedia("(hover: hover)").matches)}`);
await dread("4 desktop at rest ");
// Hover the button the tooltip actually belongs to. Picking the toggle by label
// or text lands on a different control at desktop widths, which made an earlier
// version of this probe report a false regression.
await dpage.evaluate((sel) => {
  const tip = [...document.querySelectorAll(sel)].find((e) => (e.textContent || "").includes("Celsius"));
  tip?.closest("button")?.setAttribute("data-probe-target", "1");
}, TIP);
const hoverTarget = dpage.locator('button[data-probe-target="1"]');
console.log(`   desktop target found: ${await hoverTarget.count()}`);
await hoverTarget.first().hover();
await dpage.waitForTimeout(600);
await dread("5 desktop on hover");

await b.close();
