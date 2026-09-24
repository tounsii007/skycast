// SIEHT MAN, WO MAN IST? — die Tastatur-Probe der Hub-Seiten.
//
// Ein Hub ist eine Wand aus Verweisen: der Laenderatlas hat rund 250 Kacheln, das
// Staedteverzeichnis 660 Chips. Wer mit der Tabulatortaste hindurchgeht, braucht auf JEDEM
// dieser Ziele eine sichtbare Markierung — sonst ist die Seite fuer ihn eine Liste ohne Zeiger.
// Das prueft kein axe: die Regel dafuer (WCAG 2.4.7) verlangt eine SICHTBARE Aenderung, und die
// sieht man nur, wenn man wirklich fokussiert und die berechneten Stile vergleicht.
//
// Gruppiert nach Klassensignatur: eine Seite hat 250 Kacheln, aber drei Sorten von Zielen. Aus
// jeder Sorte wird eine geprueft — das ist dieselbe Aussage in einem Hundertstel der Zeit.
//
// Aufruf:  node scripts/hub-audit/focus.mjs [muster]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.HUB_AUDIT_OUT ?? path.join(ROOT, ".hub-audit");
const HTML = path.join(OUT, "html");
const FILTER = process.argv[2] && process.argv[2] !== "all" ? process.argv[2] : null;
/** Eine Sprache genuegt: die Markierung haengt an der Klasse, nicht am Wort. */
const LANG = process.env.HUB_AUDIT_FOCUS_LANG ?? "de";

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

/** Die Ausgangsstile JEDES Zieles, bevor irgendetwas den Fokus hat. */
const BASELINE = () => {
  const sig = (el) => `${el.tagName}|${el.getAttribute("class") || ""}`;
  const style = (el) => {
    const cs = getComputedStyle(el);
    return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.boxShadow, cs.backgroundColor, cs.color, cs.borderColor, cs.textDecorationLine].join(" ¦ ");
  };
  const map = {};
  for (const el of document.querySelectorAll("#main-content a[href], #main-content button, #main-content input, #main-content summary")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const k = sig(el);
    if (!(k in map)) map[k] = style(el);
  }
  window.__wvSig = sig;
  window.__wvStyle = style;
  return map;
};

/** Der Stil dessen, was GERADE den Fokus hat — nach einem echten Tabulatordruck. */
const ACTIVE = () => {
  const el = document.activeElement;
  if (!el || el === document.body || !el.closest("#main-content")) return null;
  return {
    sig: window.__wvSig(el),
    style: window.__wvStyle(el),
    fv: el.matches(":focus-visible"),
    text: (el.textContent || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40),
  };
};

const files = fs.readdirSync(HTML).filter((f) => f.endsWith(`.${LANG}.html`) && (!FILTER || f.includes(FILTER)));
const EXE = process.env.PW_CHROMIUM ?? ["/opt/pw-browsers/chromium-1194/chrome-linux/chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch(EXE ? { executablePath: EXE } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const bySig = new Map();

/** Wie oft hoechstens getabbt wird. Ein Hub hat hunderte Ziele, aber nur eine Handvoll SORTEN,
 *  und die stehen alle in den ersten Bildschirmen. */
const MAX_TAB = 260;

for (const file of files.sort()) {
  await page.goto(`${BASE}/${file}`, { waitUntil: "load" });
  await page.addStyleTag({ content: `*,*::before,*::after{transition:none!important;animation:none!important}` });
  const base = await page.evaluate(BASELINE);
  const done = new Set();
  // ECHTE TABULATORDRUECKE, kein programmatisches focus(). `:focus-visible` haengt an der zuletzt
  // benutzten Eingabeart, und die setzt nur eine echte Taste — mit focus() meldete die Probe
  // Ringregeln als fehlend, die es gibt.
  for (let i = 0; i < MAX_TAB; i++) {
    await page.keyboard.press("Tab");
    const a = await page.evaluate(ACTIVE);
    if (!a || done.has(a.sig)) continue;
    done.add(a.sig);
    if (base[a.sig] !== undefined && base[a.sig] === a.style) {
      const row = bySig.get(a.sig) ?? { sig: a.sig, text: a.text, fv: a.fv, files: [] };
      row.files.push(file.replace(`.${LANG}.html`, ""));
      bySig.set(a.sig, row);
    }
  }
}
await browser.close();
server.close();

const rows = [...bySig.values()];
fs.writeFileSync(path.join(OUT, "focus.json"), JSON.stringify(rows, null, 2));
for (const r of rows) {
  const [tag, cls] = r.sig.split("|");
  console.log(`\n  ${tag.toLowerCase()}  ${r.files.slice(0, 6).join(", ")}${r.files.length > 6 ? ` +${r.files.length - 6}` : ""}`);
  console.log(`    ${cls.slice(0, 150)}`);
  if (r.text) console.log(`    „${r.text}"`);
}
console.log(`\n${files.length} Seiten — ${rows.length} Zielsorten ohne sichtbare Tastaturmarkierung`);
