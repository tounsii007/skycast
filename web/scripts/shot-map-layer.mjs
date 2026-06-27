// Dev-only: screenshot the /map radar page with a given weather overlay selected
// and /api/grid MOCKED, to prove the temp/clouds/wind FIELD renders when data is
// available (Open-Meteo's free-tier hourly cap otherwise 429s the grid).
// Usage: MSYS_NO_PATHCONV=1 node scripts/shot-map-layer.mjs <overlayLabelRegex> <out.png>
import { chromium } from "playwright";
const overlayRe = new RegExp(process.argv[2] || "Temperatur|Temperature", "i");
const out = process.argv[3] || "C:/tmp/sc/map_layer.png";
const r2 = (n) => Math.round(n * 10) / 10;
const CODES = [0, 1, 2, 3, 45, 61, 63, 80, 95, 71];
function mk(lat, lon, i, cur) {
  const bT = 30 - Math.abs(lat) * 0.45 + Math.sin(lon * 0.6 + i) * 4;
  const o = { latitude: lat, longitude: lon };
  if (cur)
    o.current = {
      temperature_2m: r2(bT + 2),
      wind_speed_10m: r2(6 + (Math.sin(lon + i) + 1) * 14),
      wind_direction_10m: (i * 53) % 360,
      weather_code: CODES[i % CODES.length],
      cloud_cover: Math.round(((Math.sin(lat * 1.3 + lon) + 1) / 2) * 100),
      is_day: 1,
    };
  return o;
}
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: "dark" });
const p = await ctx.newPage();
await p.route("**/api/grid", async (route) => {
  let bd = {};
  try { bd = JSON.parse(route.request().postData() || "{}"); } catch {}
  const arr = (bd.lats || []).map((lat, i) => mk(lat, bd.lons[i], i, !!bd.current));
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(arr) });
});
await p.goto("http://localhost:3333/map", { waitUntil: "domcontentloaded" }).catch(() => {});
await p.waitForTimeout(6000);
const clicked = await p.evaluate((reSrc) => {
  const re = new RegExp(reSrc, "i");
  const btn = [...document.querySelectorAll("button[aria-label]")].find((b) => re.test(b.getAttribute("aria-label") || ""));
  if (btn) { btn.click(); return btn.getAttribute("aria-label"); }
  return null;
}, overlayRe.source);
console.log("clicked overlay:", clicked);
await p.waitForTimeout(6500);
await p.screenshot({ path: out });
await b.close();
console.log("wrote", out);
