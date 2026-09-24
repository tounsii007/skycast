// STIMMT DIE RESERVIERTE HOEHE? — die Probe fuer `content-visibility` der Hub-Listen.
//
// Acht Listen der Hubs tragen `content-visibility: auto`: der Browser ueberspringt Layout und
// Anstrich fuer alles ausserhalb des Sichtfeldes. Damit die Rollleiste trotzdem stimmt und die
// Seitensuche funktioniert, sagt `contain-intrinsic-size` daneben, wie hoch eine uebersprungene
// Kachel WAERE. Ist die Zahl zu klein, steht die Rollleiste falsch und die Seite ruckt beim
// Hineinrollen nach; ist sie zu gross, reisst das Raster Luecken.
//
// DER FALLSTRICK: eine uebersprungene Kachel ist GENAU SO HOCH, wie man sie hier reserviert hat.
// Wer im Normalzustand misst, misst seine eigene Zahl und bekommt sie bestaetigt — egal welche
// er eingetragen hat (selbst erlebt am 24.09.2026). Diese Probe schaltet `content-visibility`
// deshalb ab und misst den Inhalt.
//
// Aufruf:  node scripts/hub-audit/intrinsic.mjs [breitenCsv]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.HUB_AUDIT_OUT ?? path.join(ROOT, ".hub-audit");
const HTML = path.join(OUT, "html");
const WIDTHS = process.argv[2] ? process.argv[2].split(",").map(Number) : [320, 390, 1280];
/** Die Sprachen, in denen gemessen wird — de fuer die langen Woerter, fi fuer die laengsten. */
const LANGS = (process.env.HUB_AUDIT_LANGS ?? "de,fi").split(",");
/** Wie weit die reservierte Hoehe vom Median abweichen darf, bevor es im Bericht steht. */
const TOLERANZ = 8;

const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp" };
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

const PROBE = () => {
  const out = [];
  const seen = new Set();
  for (const el of document.querySelectorAll("[class*='contain-intrinsic-size']")) {
    const m = (el.getAttribute("class") || "").match(/contain-intrinsic-size:auto_(\d+)px/);
    if (!m) continue;
    const sig = el.tagName + "|" + m[1];
    if (seen.has(sig)) continue;
    seen.add(sig);
    const geschwister = [...document.querySelectorAll("[class*='contain-intrinsic-size']")]
      .filter((x) => x.tagName === el.tagName && (x.getAttribute("class") || "").includes(`auto_${m[1]}px`))
      .map((x) => x.getBoundingClientRect().height)
      .filter((h) => h > 0)
      .sort((a, b) => a - b);
    if (!geschwister.length) continue;
    out.push({
      tag: el.tagName.toLowerCase(),
      reserviert: Number(m[1]),
      n: geschwister.length,
      min: Math.round(geschwister[0]),
      median: Math.round(geschwister[geschwister.length >> 1]),
      max: Math.round(geschwister[geschwister.length - 1]),
    });
  }
  return out;
};

const files = fs.readdirSync(HTML).filter((f) => LANGS.some((l) => f.endsWith(`.${l}.html`)));
const EXE = process.env.PW_CHROMIUM ?? ["/opt/pw-browsers/chromium-1194/chrome-linux/chrome"].find((p) => fs.existsSync(p));
const browser = await chromium.launch(EXE ? { executablePath: EXE } : {});
const page = await browser.newPage();
const zeilen = [];

for (const file of files.sort()) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${BASE}/${file}`, { waitUntil: "load" });
    // Ohne diese beiden Regeln misst man eine Animation und die eigene Reservierung.
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important} [class*='contain-intrinsic-size']{content-visibility:visible!important}" });
    for (const r of await page.evaluate(PROBE)) zeilen.push({ file, width, ...r });
  }
}
await browser.close();
server.close();

fs.writeFileSync(path.join(OUT, "intrinsic.json"), JSON.stringify(zeilen, null, 2));

const schief = zeilen.filter((z) => Math.abs(z.median - z.reserviert) > TOLERANZ);
for (const z of schief) {
  const zuWenig = z.median > z.reserviert;
  console.log(
    `  ${z.file.replace(/\.html$/, "").padEnd(30)} ${String(z.width).padStart(4)} px  ${z.tag.padEnd(7)} ` +
    `n=${String(z.n).padStart(3)}  ist ${z.min}/${z.median}/${z.max}  reserviert ${z.reserviert}  ` +
    `${zuWenig ? "ZU WENIG" : "zu viel"} (${Math.abs(z.median - z.reserviert)} px)`,
  );
}
const zuWenig = schief.filter((z) => z.median > z.reserviert);
console.log(
  `\n${files.length} Seiten x ${WIDTHS.length} Breiten — ${zuWenig.length} Listen ZU WENIG reserviert, ` +
  `${schief.length - zuWenig.length} zu viel (Toleranz ${TOLERANZ} px)`,
);
// EINE ZAHL FUER ALLE BREITEN: `contain-intrinsic-size` kennt keine Media-Query. Gewaehlt wird
// der Median der TELEFONBREITEN — dort ist die Liste am laengsten und der Gewinn am groessten.
// Auf dem Schreibtisch sind die Karten kuerzer, dort wird also zu viel reserviert, und das ist
// die harmlose Richtung: eine Luecke, die verschwindet, sobald der Browser die Karte einmal
// gemessen hat. Zu wenig dagegen laesst die Rollleiste falsch stehen und die Seite nachrucken.
if (zuWenig.length === 0 && schief.length > 0) console.log("Alle Abweichungen zeigen nach oben — die harmlose Richtung.");
