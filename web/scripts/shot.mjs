// Dev-only screenshot helper for visual verification.
// Usage: MSYS_NO_PATHCONV=1 node scripts/shot.mjs <route> <width> <height> <out.png> [waitMs]
import { chromium } from "playwright";

const [, , route = "/", w = "1440", h = "1200", out = "shot.png", waitMs = "5000"] = process.argv;
const base = process.env.SHOT_BASE || "http://localhost:3333";

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 1,
  colorScheme: "dark",
});
const page = await ctx.newPage();
await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
// Wait for the app shell to paint before settling.
await page.waitForSelector("text=SKYCAST", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(Number(waitMs));
await page.screenshot({ path: out, fullPage: false });
await browser.close();
console.log("wrote", out);
