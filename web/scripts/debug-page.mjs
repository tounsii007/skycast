import { chromium } from "playwright";
const route = process.argv[2] || "/map";
const out = process.argv[3] || "/tmp/dbg.png";
const base = process.env.SHOT_BASE || "http://localhost:3333";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const logs = [];
page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => logs.push(`[pageerror] ${e.message}`));
await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45000 }).catch((e) => logs.push("goto: " + e.message));
await page.waitForTimeout(5000);
console.log("FINAL URL:", page.url());
const info = await page.evaluate(() => {
  const h1 = document.querySelector("h1");
  const r = h1?.getBoundingClientRect();
  const cs = h1 ? getComputedStyle(h1) : null;
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
  // find any full-viewport fixed overlay
  let overlay = null;
  for (const el of document.querySelectorAll("body *")) {
    const c = getComputedStyle(el);
    const rr = el.getBoundingClientRect();
    if ((c.position === "fixed" || c.position === "absolute") && rr.width >= window.innerWidth * 0.95 && rr.height >= window.innerHeight * 0.95 && Number(c.opacity) > 0.5 && c.backgroundColor !== "rgba(0, 0, 0, 0)") {
      overlay = { tag: el.tagName, cls: el.className?.toString().slice(0,80), bg: c.backgroundColor, z: c.zIndex, opacity: c.opacity };
      break;
    }
  }
  return { h1text: h1?.textContent, h1rect: r, h1color: cs?.color, h1opacity: cs?.opacity, bodyBg, htmlBg, overlay, vis: document.visibilityState };
});
console.log(JSON.stringify(info, null, 2));
await page.screenshot({ path: out, fullPage: false });
console.log("shot ->", out);
console.log("--- LOGS (tail) ---");
console.log(logs.slice(-10).join("\n"));
await browser.close();
