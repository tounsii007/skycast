// Dev-only: screenshot the /outlook page with /api/grid MOCKED, so the view
// renders fully even while Open-Meteo's free-tier hourly cap is returning 429.
// The mock matches the verbatim Open-Meteo multi-coordinate response shape the
// client mappers (lib/open-meteo.ts) read. Usage:
//   MSYS_NO_PATHCONV=1 node scripts/shot-outlook.mjs <route> <w> <h> <out.png> [waitMs]
import { chromium } from "playwright";

const [, , route = "/outlook/de/today", w = "1440", h = "1400", out = "C:/tmp/sc/outlook.png", waitMs = "6000"] = process.argv;
const base = process.env.SHOT_BASE || "http://localhost:3333";

const r2 = (n) => Math.round(n * 10) / 10;
const CODES = [0, 1, 2, 3, 45, 61, 63, 80, 95, 71];
const pad = (n) => String(n).padStart(2, "0");
function dateStr(offset) {
  // Fixed base date (2026-06-25) + offset; avoids Date.now noise across runs.
  const d = new Date(Date.UTC(2026, 5, 25) + offset * 86400000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
function mk(lat, lon, idx, current, daily, days) {
  const baseT = 31 - Math.abs(lat) * 0.45 + Math.sin(lon * 0.7 + idx) * 3.2;
  const o = { latitude: lat, longitude: lon };
  if (current) {
    o.current = {
      temperature_2m: r2(baseT + 2),
      wind_speed_10m: r2(8 + (Math.sin(lon + idx) + 1) * 11),
      wind_direction_10m: (idx * 47) % 360,
      weather_code: CODES[idx % CODES.length],
      cloud_cover: Math.round(((Math.sin(lat + lon) + 1) / 2) * 100),
      is_day: 1,
    };
  }
  if (daily) {
    const time = [], tmax = [], tmin = [], wc = [], pp = [], wmax = [];
    for (let d = 0; d < days; d++) {
      time.push(dateStr(d));
      tmax.push(r2(baseT + 5 - d * 1.5));
      tmin.push(r2(baseT - 7 - d));
      wc.push(CODES[(idx + d * 3) % CODES.length]);
      pp.push(Math.round(((Math.sin(idx * 1.3 + d) + 1) / 2) * 100));
      wmax.push(r2(14 + (Math.sin(idx + d) + 1) * 19));
    }
    o.daily = { time, temperature_2m_max: tmax, temperature_2m_min: tmin, weather_code: wc, precipitation_probability_max: pp, wind_speed_10m_max: wmax };
  }
  return o;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: Number(w), height: Number(h) }, colorScheme: "dark" });
const page = await ctx.newPage();

await page.route("**/api/grid", async (route) => {
  let body = {};
  try { body = JSON.parse(route.request().postData() || "{}"); } catch {}
  const lats = Array.isArray(body.lats) ? body.lats : [];
  const lons = Array.isArray(body.lons) ? body.lons : [];
  const days = Number(body.days) || 3;
  const arr = lats.map((lat, i) => mk(lat, lons[i], i, !!body.current, !!body.daily, days));
  await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(arr) });
});

await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
await page.waitForSelector("text=SKYCAST", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(Number(waitMs));
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log("wrote", out);
