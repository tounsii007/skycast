// Measures touch-target sizes on a Pixel 8 and reports every control below the
// 44px WCAG 2.5.5 / Android 48dp guidance, grouped by class so one offending
// component shows up once instead of once per instance.
//
// Usage (from web/):  SHOT_BASE=http://localhost:3000 node scripts/android-tap-probe.mjs [path]
import { chromium, devices as PW } from "playwright";

const BASE = process.env.SHOT_BASE || "http://localhost:3000";
const PATH = process.argv[2] || "/de";

const b = await chromium.launch();
const ctx = await b.newContext({ ...PW["Pixel 8"], locale: "de-DE", colorScheme: "dark" });
await ctx.addInitScript(() => {
  localStorage.setItem("skycast.consent", "essential");
  localStorage.setItem("skycast.theme", "dark");
  localStorage.setItem("skycast.units", "metric");
  try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
});
const page = await ctx.newPage();
await page.goto(`${BASE}${PATH}`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(3000);

const r = await page.evaluate(() => {
  const small = [], ok = [];
  for (const el of document.querySelectorAll('a,button,[role="button"],input,select,summary')) {
    const rect = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    if (rect.width < 2 || rect.height < 2) continue;
    if (el.clientWidth <= 1 && el.clientHeight <= 1) continue; // sr-only
    const key = (el.getAttribute("class") || "(no class)").slice(0, 60);
    const rec = { key, w: Math.round(rect.width), h: Math.round(rect.height) };
    (rect.height < 44 || rect.width < 44 ? small : ok).push(rec);
  }
  const group = (arr) => {
    const m = new Map();
    for (const x of arr) { const k = `${x.key}|${x.w}x${x.h}`;
      m.set(k, (m.get(k) || 0) + 1); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
      .map(([k, n]) => ({ n, size: k.split("|")[1], cls: k.split("|")[0] }));
  };
  return { total: small.length + ok.length, smallN: small.length, okN: ok.length, groups: group(small) };
});

console.log(`${PATH}  gesamt=${r.total}  >=44px=${r.okN}  <44px=${r.smallN}`);
for (const g of r.groups) console.log(`  ${String(g.n).padStart(3)}x ${g.size.padEnd(9)} ${g.cls}`);
await b.close();
