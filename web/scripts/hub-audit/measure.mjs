// Vermisst die gerenderten Hub-Seiten in einem echten Browser, auf der ganzen Geraetebreite.
//
// WAS GEMESSEN WIRD, und warum nicht `scrollWidth`: `body` traegt `overflow-x: hidden`
// (globals.css), also rollt die Seite nie waagerecht — sie SCHNEIDET AB. `documentElement
// .scrollWidth` bleibt darum gleich `clientWidth`, auch wenn eine Karte 1.670 px breit ist und
// ihre rechten 1.300 px unsichtbar sind (derselbe Befund wie in e2e/viewport.spec.ts). Gemessen
// wird deshalb das EINZELNE ELEMENT: wer ueber den Rand ragt, waehrend sein Elternteil noch
// passt, ist der Verursacher — und nur der steht im Bericht.
//
// Dazu drei weitere Fragen, die eine Hub-Seite besonders angehen:
//   · Wird ein Name ABGESCHNITTEN? (truncate/line-clamp, deren Inhalt nicht passt)
//   · Ist ein Ziel kleiner als 24 px? (WCAG 2.2 AA, 2.5.8)
//   · Steht eine Zeile enger als 12 px Schrift? (Lesbarkeit auf dem Telefon)
//
// EIN TELEFON IST KEIN SCHMALES FENSTER. Unter 640 px laeuft die Pruefung mit GROBEM ZEIGER
// (isMobile/hasTouch), denn daran haengt eine ganze Schicht CSS, die ein schmales Desktop-Fenster
// nie einschaltet: `pointer-coarse:min-h-11` am Mehr-Knopf, die 44-px-Mindestgroesse jedes Chips
// unter `@media (hover: none)` (globals.css), und jede `hover:`-Regel, die dort NICHT greift.
// Gemessen wurde bis dahin ein Geraet, das es nicht gibt.
//
// Aufruf:  node scripts/hub-audit/measure.mjs [muster] [breitenCsv]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.HUB_AUDIT_OUT ?? path.join(ROOT, ".hub-audit");
const HTML = path.join(OUT, "html");

// 320 iPhoneSE1 · 360 GalaxyS/A · 390 iPhone12-14 · 430 iPhoneProMax · 768 iPadMini
// 834 iPadAir · 1024 iPadPro · 1280 Laptop · 1440 Desktop · 1920 Full-HD
const WIDTHS = process.argv[3] ? process.argv[3].split(",").map(Number) : [320, 360, 390, 430, 768, 834, 1024, 1280, 1440, 1920];
const FILTER = process.argv[2] && process.argv[2] !== "all" ? process.argv[2] : null;

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent((req.url ?? "/").split("?")[0]);
  for (const base of [HTML, path.join(ROOT, "public")]) {
    const file = path.join(base, rel);
    if (file.startsWith(base) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { "content-type": MIME[path.extname(file)] ?? "application/octet-stream" });
      return fs.createReadStream(file).pipe(res);
    }
  }
  res.writeHead(404).end("not found");
});
await new Promise((r) => server.listen(0, r));
const BASE = `http://127.0.0.1:${server.address().port}`;

/** KEINE UEBERGAENGE, KEINE ANIMATIONEN WAEHREND DER MESSUNG.
 *  Erst ohne sie misst man den Zustand, den der Besucher sieht — und nicht ein Zwischenbild.
 *  Konkret: die Brotkrumen tragen `transition`, und ein Themenwechsel laesst ihre Farbe ueber
 *  ~150 ms laufen. axe las mitten darin und meldete 161 Kontrastverstoesse mit Farben, die es
 *  in keinem der beiden Themen gibt (#77819e, #808aa7) — reine Zwischenwerte. Dasselbe gilt fuer
 *  `animate-rise`, das Deckkraft UND Verschiebung animiert: eine Messung darin ist eine Messung
 *  von nichts. */
const NO_MOTION = `*,*::before,*::after{transition:none!important;animation:none!important}`;

/** Laeuft IM Browser. Liefert die Befunde einer Breite. */
const PROBE = () => {
  const vw = document.documentElement.clientWidth;
  const rtl = document.documentElement.dir === "rtl";
  const out = { overflow: [], cut: [], clipped: [], tiny: [], small: [] };

  const sel = (el) => {
    const parts = [];
    for (let n = el; n && n.nodeType === 1 && parts.length < 4; n = n.parentElement) {
      let s = n.tagName.toLowerCase();
      if (n.id) { parts.unshift(`#${n.id}`); break; }
      const cls = (n.getAttribute("class") || "").split(/\s+/).filter(Boolean).slice(0, 3).join(".");
      if (cls) s += `.${cls}`;
      parts.unshift(s);
    }
    return parts.join(" > ");
  };
  const text = (el) => (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 70);
  /** Der naechste Vorfahr, der waagerecht abschneidet oder rollt — oder null. */
  const clipper = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX;
      if (ox !== "visible") return n;
    }
    return null;
  };

  const all = document.querySelectorAll("#main-content *");
  for (const el of all) {
    // Das Innere einer Zeichnung (Szenen-SVG, Diagramm) hat eine eigene Koordinatenwelt und
    // ragt dort absichtlich ueber den Rahmen — es ist kein Layoutfehler der Seite.
    if (el.closest("svg")) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const clip = clipper(el);

    // ── 1. Ueberlauf: ragt ueber den Viewport, waehrend das Elternteil noch passt — und
    //       waehrend KEIN Vorfahr abschneidet (sonst ist es Fall 2, nicht Fall 1). ─────────
    const over = rtl ? -r.left : r.right - vw;
    if (over > 1 && !clip) {
      const p = el.parentElement;
      const pr = p ? p.getBoundingClientRect() : null;
      const pOver = pr ? (rtl ? -pr.left : pr.right - vw) : 0;
      if (!pr || pOver <= 1) out.overflow.push({ sel: sel(el), text: text(el), over: Math.round(over), w: Math.round(r.width) });
    }

    // ── 2. Unsichtbar abgeschnitten: ragt ueber den abschneidenden Vorfahr hinaus. Nur mit
    //       eigenem Text — eine Verzierung darf das, eine Beschriftung nicht. ──────────────
    if (clip && getComputedStyle(clip).overflowX === "hidden" && el.childElementCount === 0 && text(el)) {
      const cr = clip.getBoundingClientRect();
      const beyond = rtl ? cr.left - r.left : r.right - cr.right;
      if (beyond > 1) out.cut.push({ sel: sel(el), text: text(el), over: Math.round(beyond), w: Math.round(r.width) });
    }

    // ── 3. Gekuerzter Text (truncate / line-clamp greift wirklich) ───────────────────────────────────────────────────────────
    const cs = getComputedStyle(el);
    if (cs.textOverflow === "ellipsis" && el.scrollWidth - el.clientWidth > 1 && el.clientWidth > 0) {
      out.clipped.push({ sel: sel(el), text: text(el), w: Math.round(r.width), need: el.scrollWidth, how: "truncate" });
    } else if (cs.webkitLineClamp && cs.webkitLineClamp !== "none" && el.scrollHeight - el.clientHeight > 1) {
      out.clipped.push({ sel: sel(el), text: text(el), w: Math.round(r.width), need: el.scrollHeight, how: `line-clamp-${cs.webkitLineClamp}` });
    }

    // ── 4. Zu kleine Schrift (unter 11 px ist auf dem Telefon keine Beschriftung mehr) ────
    const fs_ = parseFloat(cs.fontSize);
    if (fs_ && fs_ < 11 && el.children.length === 0 && text(el)) out.small.push({ sel: sel(el), text: text(el), px: fs_ });
  }

  // ── 5. Zielgroesse (WCAG 2.2 AA 2.5.8: 24x24 CSS-Pixel) ─────────────────────────────────
  for (const el of document.querySelectorAll("#main-content a, #main-content button, #main-content input, #main-content summary, #main-content [role=button]")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.height < 23.5 || r.width < 23.5) out.tiny.push({ sel: sel(el), text: text(el), w: Math.round(r.width), h: Math.round(r.height) });
  }
  return out;
};

/** Bis zu dieser Breite ist das Geraet ein Telefon/Tablet mit Finger, darueber ein Zeigegeraet. */
const COARSE_MAX = 640;

const files = fs.readdirSync(HTML).filter((f) => f.endsWith(".html") && (!FILTER || f.includes(FILTER)));
// Der vorinstallierte Chromium der Umgebung, falls die Playwright-Fassung eine andere Nummer
// erwartet als das Bild mitbringt (PW_CHROMIUM zeigt sonst auf den mitgelieferten).
const EXE = process.env.PW_CHROMIUM ?? ["/opt/pw-browsers/chromium-1194/chrome-linux/chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch(EXE ? { executablePath: EXE } : {});
const report = {};
let totals = { overflow: 0, cut: 0, clipped: 0, tiny: 0, small: 0 };

// Zwei Kontexte statt einem: der grobe Zeiger laesst sich nicht pro Seite umschalten, er
// gehoert zum Browser-Kontext.
const ctxCoarse = await browser.newContext({ viewport: { width: 390, height: 900 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const ctxFine = await browser.newContext({ viewport: { width: 1280, height: 900 } });

for (const file of files.sort()) {
  const pages = { coarse: await ctxCoarse.newPage(), fine: await ctxFine.newPage() };
  for (const width of WIDTHS) {
    const page = width <= COARSE_MAX ? pages.coarse : pages.fine;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${BASE}/${file}`, { waitUntil: "load" });
    await page.addStyleTag({ content: NO_MOTION });
    await page.evaluate(() => document.fonts?.ready);
    const res = await page.evaluate(PROBE);
    // Gleiche Befunde derselben Datei auf mehreren Breiten zusammenfassen.
    for (const kind of ["overflow", "cut", "clipped", "tiny", "small"]) {
      for (const f of res[kind]) {
        const key = `${file}|${kind}|${f.sel}|${f.text}`;
        report[key] ??= { ...f, file, kind, widths: [] };
        report[key].widths.push(width);
        if (kind === "overflow") report[key].over = Math.max(report[key].over, f.over);
      }
    }
  }
  await pages.coarse.close();
  await pages.fine.close();
}
await browser.close();
server.close();

const rows = Object.values(report);
for (const r of rows) totals[r.kind]++;
fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(rows, null, 2));

// ── Bericht ───────────────────────────────────────────────────────────────────────────────
const byFile = {};
for (const r of rows) (byFile[r.file] ??= []).push(r);
const order = { overflow: 0, cut: 1, clipped: 2, tiny: 3, small: 4 };
for (const file of Object.keys(byFile).sort()) {
  const rs = byFile[file].sort((a, b) => order[a.kind] - order[b.kind]);
  console.log(`\n── ${file} ${"─".repeat(Math.max(0, 76 - file.length))}`);
  for (const r of rs.slice(0, 40)) {
    const w = r.widths.length === WIDTHS.length ? "alle" : r.widths.join(",");
    const detail = r.kind === "overflow" || r.kind === "cut" ? `+${r.over}px` : r.kind === "clipped" ? `${r.w}px<${r.need}px ${r.how}` : r.kind === "tiny" ? `${r.w}x${r.h}` : `${r.px}px`;
    console.log(`  ${r.kind.padEnd(8)} ${String(detail).padEnd(18)} [${w}]  ${r.text || r.sel}`);
    if (r.text) console.log(`           ${r.sel}`);
  }
  if (rs.length > 40) console.log(`  … und ${rs.length - 40} weitere`);
}
console.log(`\n${files.length} Seiten x ${WIDTHS.length} Breiten — Ueberlauf ${totals.overflow}, unsichtbar ${totals.cut}, gekuerzt ${totals.clipped}, Ziel<24px ${totals.tiny}, Schrift<11px ${totals.small}`);
