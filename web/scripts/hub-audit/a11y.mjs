// Barrierefreiheit der Hub-Seiten, im echten Browser und auf zwei Breiten.
//
// Warum im Browser und nicht in jsdom: die Regeln, die auf diesen Seiten am ehesten brechen,
// sind genau die, die jsdom NICHT auswerten kann — Kontrast (Glas ueber einem animierten
// Hintergrund), Zielgroesse, ueberlappende Bedienelemente. Die Testsuite hat dafuer einen
// jsdom-Lauf (explore-sections.a11y.test.tsx) und sagt dort selbst, dass diese Regeln in einem
// Browser geprueft gehoeren. Hier ist der Browser.
//
// Zwei Breiten, nicht zehn: 390 px (Telefon, wo die meisten Besuche herkommen) und 1.280 px
// (Schreibtisch, wo die Seitenleiste steht und andere Bloecke sichtbar werden). Die Regeln
// haengen an der Darstellung, und die unterscheidet sich zwischen diesen beiden am meisten.
//
// UND BEIDE THEMEN. Die App hat ein helles und ein dunkles, und sie teilen sich keine einzige
// Farbe: `html[data-theme="light"]` schreibt in globals.css die Tokens neu UND gibt Glas, Chips
// und eingelassenen Flaechen eigene Schatten. Eine Kontrastregel, die nur im Dunkeln laeuft, hat
// die Haelfte der Besucher nicht geprueft. Das Thema steht als Attribut am <html>, also kostet
// der zweite Durchgang kein neues Rendern.
//
// Was hier NICHT geprueft wird: Glas ueber dem animierten Wetterhintergrund und ueber den hellen
// Temperaturkarten. Das ist der schwierigste Kontrastfall der App und hat einen eigenen Test
// (src/test/contrast.test.ts), der die Verhaeltnisse rechnerisch festnagelt.
//
// Aufruf:  node scripts/hub-audit/a11y.mjs [muster]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.HUB_AUDIT_OUT ?? path.join(ROOT, ".hub-audit");
const HTML = path.join(OUT, "html");
const AXE = path.join(ROOT, "node_modules/axe-core/axe.min.js");
const WIDTHS = [390, 1280];
const THEMES = ["dark", "light"];
const FILTER = process.argv[2] && process.argv[2] !== "all" ? process.argv[2] : null;

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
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

// Die Seiten werden OHNE die App-Huelle gerendert (keine <main>-Landmarke der echten Seite,
// keine Sprungmarke, keine Navigation), deshalb sind die drei Regeln, die genau das verlangen,
// hier blind — sie gehoeren in einen Lauf gegen die laufende App, nicht gegen eine Ansicht.
const OFF = new Set(["region", "landmark-one-main", "bypass"]);

/** KEINE UEBERGAENGE, KEINE ANIMATIONEN WAEHREND DER MESSUNG.
 *  Erst ohne sie misst man den Zustand, den der Besucher sieht — und nicht ein Zwischenbild.
 *  Konkret: die Brotkrumen tragen `transition`, und ein Themenwechsel laesst ihre Farbe ueber
 *  ~150 ms laufen. axe las mitten darin und meldete 161 Kontrastverstoesse mit Farben, die es
 *  in keinem der beiden Themen gibt (#77819e, #808aa7) — reine Zwischenwerte. Dasselbe gilt fuer
 *  `animate-rise`, das Deckkraft UND Verschiebung animiert: eine Messung darin ist eine Messung
 *  von nichts. */
const NO_MOTION = `*,*::before,*::after{transition:none!important;animation:none!important}`;


const files = fs.readdirSync(HTML).filter((f) => f.endsWith(".html") && (!FILTER || f.includes(FILTER)));
const EXE = process.env.PW_CHROMIUM ?? ["/opt/pw-browsers/chromium-1194/chrome-linux/chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch(EXE ? { executablePath: EXE } : {});
const axeSrc = fs.readFileSync(AXE, "utf8");
const found = new Map();

for (const file of files.sort()) {
  const page = await browser.newPage();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${BASE}/${file}`, { waitUntil: "load" });
    await page.addStyleTag({ content: NO_MOTION });
    await page.addScriptTag({ content: axeSrc });
    for (const theme of THEMES) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const res = await page.evaluate(async () => {
      const r = await window.axe.run(document, { resultTypes: ["violations"], elementRef: false });
      return r.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.slice(0, 4).map((n) => ({ target: n.target.join(" "), summary: (n.failureSummary || "").split("\n").slice(1, 3).join(" · ") })),
        count: v.nodes.length,
      }));
    });
    for (const v of res) {
      if (OFF.has(v.id)) continue;
      for (const n of v.nodes) {
        const key = `${file}|${theme}|${v.id}|${n.target}`;
        const row = found.get(key) ?? { file, theme, id: v.id, impact: v.impact, help: v.help, target: n.target, summary: n.summary, widths: [] };
        row.widths.push(width);
        found.set(key, row);
      }
    }
    }
  }
  await page.close();
}
await browser.close();
server.close();

const rows = [...found.values()];
fs.writeFileSync(path.join(OUT, "a11y.json"), JSON.stringify(rows, null, 2));

// ── Die Ueberschriftenfolge ───────────────────────────────────────────────────────────────
// axe kennt nur den SPRUNG (h1 -> h3). Die andere Art, eine Gliederung zu verlieren, ist die
// FLACHE Seite: der Strand-Hub trug 180 h2, weil jede Laenderkarte ihren Namen zur h2 machte —
// auf derselben Ebene wie "Nach Region erkunden" und "Haeufige Fragen" (gezaehlt am
// 24.09.2026). Das meldet keine Regel, und es liest sich fuer einen Screenreader wie fuer einen
// Crawler als Liste ohne Struktur. Gezaehlt wird hier am ausgelieferten HTML, ohne Browser.
const MAX_GLEICHRANGIG = 12;
const gliederung = [];
for (const file of files) {
  const html = fs.readFileSync(path.join(HTML, file), "utf8");
  const levels = [...html.matchAll(/<h([1-6])[^>]*>/g)].map((m) => Number(m[1]));
  const zahl = {};
  for (const l of levels) zahl[l] = (zahl[l] ?? 0) + 1;
  let sprung = null;
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) { sprung = `h${levels[i - 1]} -> h${levels[i]}`; break; }
  const flach = Object.entries(zahl).find(([lvl, n]) => Number(lvl) <= 2 && n > MAX_GLEICHRANGIG);
  if (sprung || flach || (zahl[1] ?? 0) !== 1) {
    gliederung.push({ file, zahl, sprung, flach: flach ? `${flach[1]}x h${flach[0]}` : null, h1: zahl[1] ?? 0 });
  }
}
if (gliederung.length) {
  console.log("\n── Ueberschriftenfolge ──────────────────────────────────────────────────────");
  for (const g of gliederung) {
    const was = [g.h1 !== 1 ? `${g.h1} h1` : null, g.sprung ? `Sprung ${g.sprung}` : null, g.flach ? `flach: ${g.flach}` : null].filter(Boolean);
    console.log(`  ${g.file.padEnd(34)} ${was.join(", ")}`);
  }
}

const byRule = {};
for (const r of rows) (byRule[`${r.id}`] ??= []).push(r);
const RANK = { critical: 0, serious: 1, moderate: 2, minor: 3 };
for (const id of Object.keys(byRule).sort((a, b) => RANK[byRule[a][0].impact] - RANK[byRule[b][0].impact])) {
  const rs = byRule[id];
  console.log(`\n── ${id}  (${rs[0].impact})  ${rs[0].help}`);
  const seen = new Set();
  for (const r of rs) {
    const k = `${r.target}|${r.summary}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const hits = rs.filter((x) => `${x.target}|${x.summary}` === k);
    const pages = [...new Set(hits.map((x) => x.file.replace(/\.[a-z-]+\.html$/, "")))];
    const themes = [...new Set(hits.map((x) => x.theme))];
    console.log(`  ${pages.join(", ")}   [${themes.join("+")}]`);
    console.log(`    ${r.target}`);
    if (r.summary) console.log(`    ${r.summary}`);
  }
}
console.log(`\n${files.length} Seiten x ${WIDTHS.length} Breiten x ${THEMES.length} Themen — ${rows.length} Verstoesse in ${Object.keys(byRule).length} Regeln, ${gliederung.length} Ansichten mit schiefer Ueberschriftenfolge`);
