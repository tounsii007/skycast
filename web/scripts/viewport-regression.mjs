// Cross-viewport regression check for the mobile fixes: phone (coarse pointer),
// tablet and desktop (fine pointer). Anything gated behind `pointer-coarse`
// must be IDENTICAL to the baseline on the two fine-pointer profiles; anything
// not gated shows up here as a diff so it can be judged deliberately.
//
// Usage (from web/):
//   SHOT_BASE=http://localhost:3000 node scripts/viewport-regression.mjs [path]
import { chromium, devices as PW } from "playwright";

const BASE = process.env.SHOT_BASE || "http://localhost:3000";
const PATH_ = process.env.PROBE_PATH || "/de";

const PROFILES = [
  { name: "phone   (Pixel 8)", ctx: { ...PW["Pixel 8"] } },
  { name: "tablet  (iPad)   ", ctx: { viewport: { width: 768, height: 1024 }, hasTouch: true, isMobile: true } },
  { name: "laptop  (1280)   ", ctx: { viewport: { width: 1280, height: 800 } } },
  { name: "desktop (1920)   ", ctx: { viewport: { width: 1920, height: 1080 } } },
];

const MEASURE = () => {
  const de = document.documentElement, vw = de.clientWidth;
  const sx0 = window.scrollX;
  window.scrollTo(300, window.scrollY);
  const canScrollX = window.scrollX > 0;
  window.scrollTo(sx0, window.scrollY);

  const q = (sel) => document.querySelector(sel);
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect();
    return `${Math.round(r.width)}x${Math.round(r.height)}`; };

  // Header controls (pointer-coarse:h-11 / min-w-11)
  const unitBtn = [...document.querySelectorAll("button[aria-pressed]")].find((b) => (b.textContent || "").includes("°C"));
  const themeBtn = [...document.querySelectorAll("button[aria-label]")].find((b) => /Design|theme/i.test(b.getAttribute("aria-label") || ""));
  // Unit tooltip (pointer-coarse:hidden) — must still exist off-touch
  const tip = [...document.querySelectorAll("[role=tooltip]")].find((t) => (t.textContent || "").includes("Celsius"));
  // Segmented track buttons (min-h-11 sm:min-h-0)
  const seg = q('[role="tablist"] button, .inline-flex.min-h-11');
  // InfoTip trigger (relative + coarse-only ::before)
  const info = q("span.group\\/tip button");
  // AnimatedBars: the inline number label — NOT media-gated, so watch it closely
  const strips = [...document.querySelectorAll("div.flex.items-end")].filter((d) => d.children.length >= 8);
  const stripInfo = strips.map((s) => {
    const kids = [...s.children];
    const first = kids[0];
    const numSpan = first?.querySelector("span");
    return {
      bars: kids.length,
      label: (numSpan?.textContent || "").trim(),
      minW: first ? getComputedStyle(first).minWidth : null,
      clientW: s.clientWidth, scrollW: s.scrollWidth,
      overflow: s.scrollWidth - s.clientWidth,
    };
  });

  return {
    vw, canScrollX, docScrollW: de.scrollWidth,
    hoverCapable: matchMedia("(hover: hover)").matches,
    coarse: matchMedia("(pointer: coarse)").matches,
    unitBtn: box(unitBtn), themeBtn: box(themeBtn),
    tipDisplay: tip ? getComputedStyle(tip).display : "(none found)",
    tipOpacity: tip ? getComputedStyle(tip).opacity : null,
    segBtn: box(seg), infoBtn: box(info),
    infoBtnPosition: info ? getComputedStyle(info).position : null,
    strips: stripInfo,
  };
};

const b = await chromium.launch();
for (const p of PROFILES) {
  const ctx = await b.newContext({ ...p.ctx, locale: "de-DE", colorScheme: "dark" });
  await ctx.addInitScript(() => {
    localStorage.setItem("skycast.consent", "essential");
    localStorage.setItem("skycast.theme", "dark");
    localStorage.setItem("skycast.units", "metric");
    try { sessionStorage.setItem("skycast-geo-done", "1"); } catch {}
  });
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}${PATH_}`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForTimeout(2600);
    const m = await page.evaluate(MEASURE);
    console.log(`${p.name} vw=${String(m.vw).padEnd(5)} hover=${String(m.hoverCapable).padEnd(5)} coarse=${String(m.coarse).padEnd(5)} scrollX=${m.canScrollX}`);
    console.log(`    unitBtn=${m.unitBtn}  themeBtn=${m.themeBtn}  segBtn=${m.segBtn}  infoBtn=${m.infoBtn}(${m.infoBtnPosition})`);
    console.log(`    unitTip: display=${m.tipDisplay} opacity=${m.tipOpacity}`);
    for (const s of m.strips) console.log(`    strip: ${s.bars} bars, label="${s.label}", minW=${s.minW}, ${s.clientW}/${s.scrollW} (overflow ${s.overflow})`);
    if (!m.strips.length) console.log(`    strip: (keiner auf dieser Seite)`);
  } catch (e) {
    console.log(`${p.name} ERROR ${String(e.message).split("\n")[0].slice(0, 80)}`);
  }
  await ctx.close();
}
await b.close();
