// WO ERSETZT DIE EXONYMTABELLE EINEN VERWALTUNGSNAMEN DURCH EINEN FREMDEN ORT?
//
// Gefunden am 13.10.2026 an `/weather/ireland/munster`: die Seite IST der Regions-Hub der
// irischen Provinz Munster — ihr `<title>` sagt „Munster Weather — Forecasts for Every City", und
// sie steht in `sitemaps/region-hubs-0.xml`. Aber ihre H1 und ihr JSON-LD-Breadcrumb tragen
// „Münster, Ireland", den Namen der DEUTSCHEN STADT.
//
// DER DETEKTOR IST BILLIG, WEIL DER HUB SEINE EINHEIT ZWEIMAL NENNT, auf zwei Wegen:
//
//     <title>  „<Name> Weather — …"        ROH aus dem Platzspeicher
//     <h1>     „Weather in <Name>, <Land>"  durch `localizedRegion` (lib/place-i18n)
//
// DAS MASS IST „ENTHALTEN", NICHT „GLEICH". Der Titel traegt das Ebenenwort mit („Kursk Oblast"
// gegen H1 „Kursk"), und das ist gewollt — auf 40 Hubs gemessen liefert „gleich" 16 Treffer bei
// 15 Fehlalarmen, „enthalten" einen Treffer und keinen Fehlalarm.
//
// UND EINE ABWEICHUNG IST NICHT AUTOMATISCH EIN FEHLER. Die Tabelle berichtigt auch den Speicher:
//
//     germany/baden-wurttemberg   „Baden-Wurttemberg" → „Baden-Württemberg"   RICHTIG
//     germany/rheinland-pfalz     „Rheinland-Pfalz"   → „Rhineland-Palatinate" RICHTIG
//     angola/luanda-norte         „Luanda Norte"      → „Lunda Norte"          RICHTIG (Tippfehler)
//     haiti/nord                  „Nord"              → „Northern State"       FALSCH (Sudan)
//     ireland/munster             „Munster"           → „Münster"              FALSCH (Deutschland)
//     sierra-leone/northern-…     „Northern Province" → „Northern (Bahrain)"   FALSCH (Bahrain)
//
// Die Liste ist darum zum LESEN, nicht zum automatischen Abarbeiten. Das Muster der echten Fehler:
// ein kurzer, richtungsbezogener Name („Nord", „Northern", „Munster"), der woanders eine Stadt
// ist — `localizedRegion` faellt am Ende auf die Stadttabelle zurueck, und eine Zeile ohne
// Laenderbindung gilt dort ueberall.
//
// Aufruf:
//   node scripts/audit-region-exonyms.mjs [--pause 450] [--out befunde.tsv] [--limit 200]
import { writeFileSync, appendFileSync } from "node:fs";

const arg = (n, d) => {
  const i = process.argv.indexOf(`--${n}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const BASIS = arg("base", "https://weathervio.com");
const pause = Number(arg("pause", "450"));
const out = arg("out", "");
const limit = Number(arg("limit", "0"));

const kopf = { "accept-language": "en-US,en;q=0.9", "user-agent": "Mozilla/5.0 Chrome/131" };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

const sitemap = await (await fetch(`${BASIS}/sitemaps/region-hubs-0.xml`, { headers: kopf })).text();
let urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (limit > 0) urls = urls.slice(0, limit);
console.log(`${urls.length} Regions-Hubs, Pause ${pause} ms`);
if (out) writeFileSync(out, "land\tslug\ttitel_name\th1_name\n");

let geprueft = 0, abweichend = 0, fehler = 0;
for (const u of urls) {
  const [land = "?", slug = "?"] = u.split("/weather/")[1]?.split("/") ?? [];
  let titelName = "", h1Name = "";
  try {
    const r = await fetch(u, { headers: kopf });
    if (!r.ok) { fehler++; await warte(pause); continue; }
    const h = await r.text();
    const ent = (s) => s.replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    const t = h.match(/<title>([^<]*)<\/title>/);
    if (t) titelName = ent(t[1]).split(" Weather")[0].trim();
    const m = h.match(/<h1[^>]*>([^<]*)<\/h1>/);
    if (m) h1Name = ent(m[1]).replace(/^Weather in\s*/, "").replace(/,\s*[^,]*$/, "").trim();
  } catch {
    fehler++;
    await warte(pause);
    continue;
  }
  geprueft++;
  if (titelName && h1Name && !titelName.includes(h1Name)) {
    abweichend++;
    console.log(`  ${land}/${slug}: „${titelName}" → „${h1Name}"`);
    if (out) appendFileSync(out, `${land}\t${slug}\t${titelName}\t${h1Name}\n`);
  }
  if (geprueft % 200 === 0) console.log(`  … ${geprueft}/${urls.length}, ${abweichend} Abweichungen`);
  await warte(pause);
}
console.log(`\ngeprueft ${geprueft} · Abweichungen ${abweichend} · nicht lesbar ${fehler}`);
console.log("Die Liste ist zum LESEN: eine Abweichung kann auch eine BERICHTIGUNG sein.");
