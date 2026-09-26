// Baut den Pruefbogen fuer die zu langen Titel-Vorlaeufe.
//
// Eingabe: auswertung/titel-vorlauf-daten/befunde.json
// Ausgabe: auswertung/titel-vorlauf-vorschlag.html
// Neu bauen (nur HTML):  node auswertung/titel-vorlauf-vorschlag.build.mjs
//
// ── Woher die Daten kommen, und wie man sie NEU MISST ────────────────────────────────────────
//
// Gemessen am echten Accessor `ps()` ueber 1.833.408 Kombinationen: jeder `*.metaTitle` x 34
// Sprachen x 2.664 echte Ortsnamen (AIR_WORLD_POOL) bzw. 248 Laendernamen (COUNTRIES_STATIC).
// Gezaehlt wird, wessen FERTIGER Titel `titleBudgetFor(key)` ueberschreitet.
//
// **Nicht an der Vorlagenform messen.** `ps(lang, key, {})` gibt die GEKLEMMTE Vorlage zurueck —
// bei einer Vorlage mit Ort voran kommt der blosse Platzhalter heraus, und sie sieht dann aus wie
// eine mit Ort am Ende. Zwei Analysen sind am 26.09.2026 daran gescheitert und wurden verworfen.
//
// Die Messschleife lebt als Waechter in web/src/lib/seo/title-lead-in-debt.test.ts (dort auf eine
// Stichprobe gedrosselt, damit sie in die Suite passt). Zum Neu-Erzeugen dieser JSON die Schleife
// von dort ueber den VOLLEN Korpus laufen lassen und je Zeile zusaetzlich ablegen: `rawValue`,
// `rawFile`, `rawLine` — die Quellzeile. Beim Suchen ZWEI Fallen, beide am 26.09. getreten:
//   • beide Zitierformen lesen, "…" UND Backticks, sonst fehlen outdoor/longrange/climate-city/
//     history/faq-city in JEDER Sprache;
//   • REKURSIV lesen. `src/lib/seo/locales/` ist ein Unterverzeichnis und traegt u. a. die
//     flood/river-Titel und die kompletten Tabellen fuer ja/ko/vi/zh. Ein flaches readdirSync
//     meldet sie als „fehlt in 32 Sprachen" — ein Englisch-Leck, das es nicht gibt.
// `withShortName` und die zwei breitesten Treffer. Danach auf die Zeilen kuerzen, die zusammen
// 80 % der zu langen Titel tragen — die uebrigen sind Einzelfaelle unter 1 %.
import fs from "node:fs";
import path from "node:path";

const DIR = decodeURIComponent(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
const DATA = path.join(DIR, "titel-vorlauf-daten");
const OUT = path.join(DIR, "titel-vorlauf-vorschlag.html");

const data = JSON.parse(fs.readFileSync(path.join(DATA, "befunde.json"), "utf8"));
const korpus = data;
// Nach der Umstellung von 19 Sprachen ist die Restverteilung FLACH: die 80-%-Regel von frueher
// sammelt dann 94 Kleinstzeilen ein, von denen keine mehr handlungsfaehig ist. Gezeigt wird
// deshalb, was ein Pruefer ueberhaupt noch anfassen wuerde — alles ab 1 % der echten Ortsnamen.
const WORK = data.rows.filter((r) => r.pct >= 1);
const total = data.overBudgetTotal;

const LANG_NAME = {
  en: "Englisch", de: "Deutsch", fr: "Französisch", es: "Spanisch", it: "Italienisch",
  pt: "Portugiesisch", nl: "Niederländisch", pl: "Polnisch", cs: "Tschechisch", sk: "Slowakisch",
  sl: "Slowenisch", hr: "Kroatisch", bg: "Bulgarisch", ro: "Rumänisch", hu: "Ungarisch",
  el: "Griechisch", tr: "Türkisch", ru: "Russisch", uk: "Ukrainisch", sv: "Schwedisch",
  da: "Dänisch", nb: "Norwegisch", fi: "Finnisch", is: "Isländisch", et: "Estnisch",
  lv: "Lettisch", lt: "Litauisch", ca: "Katalanisch", ar: "Arabisch", fa: "Persisch",
  ja: "Japanisch", ko: "Koreanisch", zh: "Chinesisch", vi: "Vietnamesisch",
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/** Die Sprachen der Arbeitsmenge, jede mit ihren Zeilen. */
const byLang = new Map();
for (const w of WORK) {
  if (!byLang.has(w.lang)) byLang.set(w.lang, []);
  byLang.get(w.lang).push(w);
}
const langsSorted = [...byLang.entries()].sort((a, b) => {
  const sum = (rows) => rows.reduce((s, r) => s + r.over, 0);
  return sum(b[1]) - sum(a[1]);
});

const row = (w) => {
  const r = w.rawValue ? { value: w.rawValue, file: w.rawFile, line: w.rawLine } : null;
  const worst = w.worst[0];
  return `
  <tr>
    <td class="k">${esc(w.key.replace(/\.metaTitle$/, ""))}</td>
    <td class="num"><b>${w.pct}%</b><br><span class="dim">${w.over} von ${w.total}</span></td>
    <td>
      <div class="lbl">Jetzt, roh in der Quelle</div>
      <code class="now">${esc(r ? r.value : "(Quellzeile nicht gefunden)")}</code>
      <div class="src">${r ? `${esc(r.file)}:${r.line}` : ""}</div>
      <div class="lbl">Ausgeliefert, kurzer Ortsname</div>
      <code>${esc(w.withShortName)}</code> <span class="w">${w.withShortWidth}/${w.budget}</span>
      <div class="lbl">Ausgeliefert, schlimmster echter Ortsname</div>
      <code class="bad">${esc(worst.title)}</code> <span class="w bad">${worst.w}/${w.budget}</span>
    </td>
    <td class="fix"><div class="lbl">Neue Fassung (bitte eintragen)</div><div class="blank"></div>
      <label><input type="checkbox" disabled> alte Fassung ist wirklich zu lang</label><br>
      <label><input type="checkbox" disabled> neue Fassung passt in JEDEM Vorkommen</label>
    </td>
  </tr>`;
};

const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Titel-Vorlauf: Pruefbogen</title>
<style>
  :root{--bg:#0f1319;--card:#171d26;--ink:#e7edf5;--dim:#93a1b5;--line:#25303d;--bad:#ff8b7a;--ok:#7ee0a8;--accent:#5b9bff}
  @media(prefers-color-scheme:light){:root{--bg:#f6f8fb;--card:#fff;--ink:#16202c;--dim:#5b6b7f;--line:#dde4ec;--bad:#c0392b;--ok:#1d8a4e}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
  .wrap{max-width:1180px;margin:0 auto;padding:28px 16px 80px}
  h1{font-size:1.65rem;margin:0 0 6px}
  h2{font-size:1.2rem;margin:34px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--accent)}
  .sub{color:var(--dim);margin:0 0 22px}
  .box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;margin:0 0 20px}
  .kpis{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 20px}
  .kpi{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 16px;min-width:150px;flex:1}
  .kpi b{display:block;font-size:1.5rem;line-height:1.2}
  .kpi span{color:var(--dim);font-size:.82rem}
  table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden;margin:0 0 18px}
  th,td{padding:10px 12px;text-align:left;vertical-align:top;border-top:1px solid var(--line)}
  th{background:color-mix(in srgb,var(--accent) 12%,transparent);font-size:.8rem;text-transform:uppercase;letter-spacing:.04em;color:var(--dim);border-top:0}
  td.k{font-weight:600;white-space:nowrap}
  td.num{white-space:nowrap}
  code{display:block;font:12.5px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;background:color-mix(in srgb,var(--ink) 7%,transparent);border-radius:7px;padding:6px 8px;margin:2px 0 4px;word-break:break-word}
  code.now{border-left:3px solid var(--accent)}
  code.bad{border-left:3px solid var(--bad)}
  .lbl{font-size:.72rem;text-transform:uppercase;letter-spacing:.05em;color:var(--dim);margin-top:8px}
  .src{font:11.5px ui-monospace,monospace;color:var(--dim);margin:-2px 0 2px}
  .w{font:11.5px ui-monospace,monospace;color:var(--dim)}
  .w.bad{color:var(--bad);font-weight:700}
  .dim{color:var(--dim);font-size:.82rem}
  td.fix{width:250px;border-left:1px dashed var(--line)}
  .blank{height:46px;border-bottom:1px solid var(--line);margin:2px 0 10px}
  label{font-size:.8rem;color:var(--dim)}
  ol,ul{margin:8px 0 0;padding-left:22px}
  li{margin:4px 0}
  .warn{border-left:4px solid var(--bad);padding-left:14px}
  .good{border-left:4px solid var(--ok);padding-left:14px}
  footer{color:var(--dim);font-size:.8rem;margin-top:36px;border-top:1px solid var(--line);padding-top:14px}
</style></head><body><div class="wrap">

<h1>Titel-Vorlauf: Pruefbogen fuer Muttersprachler</h1>
<p class="sub">Gemessen am ${korpus.measuredAt} auf v${korpus.appVersion}. Nichts davon ist ausgeliefert.</p>

<div class="kpis">
  <div class="kpi"><b>${korpus.pairsOverBudget.toLocaleString("de-DE")}</b><span>Titel ueber dem Budget</span></div>
  <div class="kpi"><b>${korpus.pairsChecked.toLocaleString("de-DE")}</b><span>gepruefte Kombinationen</span></div>
  <div class="kpi"><b>${korpus.keysAffected}</b><span>betroffene (Sprache, Schluessel)</span></div>
  <div class="kpi"><b>${WORK.length}</b><span>Vorlagen ab 1 % — der Rest unten</span></div>
</div>

<div class="box">
  <h2 style="margin-top:0;border:0;padding:0">Worum es geht</h2>
  <p>Der Titel-Clamp kuerzt einen zu langen <code style="display:inline;padding:1px 5px">&lt;title&gt;</code>,
  indem er den beschreibenden Schwanz <b>nach</b> dem Ortsnamen wegnimmt. Bei diesen Vorlagen reicht das nicht:
  der <b>Vorlauf vor dem Ortsnamen</b> ist so lang, dass der Titel auch ohne Schwanz noch ueberlaeuft.
  Beispiel — so sah Niederlaendisch AUS, bevor es umgestellt wurde:</p>
  <code>Betrouwbaarheid van de verwachting voor {city} – ensemblespreiding</code>
  <p>Der Clamp wirft <code style="display:inline;padding:1px 5px">– ensemblespreiding</code> weg. Uebrig bleiben
  40 Einheiten Vorlauf plus Ortsname — fuer <b>59 %</b> der echten Orte immer noch zu lang. Kuerzen kann das nur
  eine neue Formulierung; Code kann es nicht. Heute steht dort <code style="display:inline;padding:1px 5px">{city} – betrouwbaarheid weersverwachting, ensemblespreiding</code> und der Anteil ist <b>0 %</b>.</p>
  <p class="good"><b>Was das Budget ist:</b> 49 Einheiten fuer den Seitentitel, weil die Vorlage
  „ — Weathervio" (13) anhaengt; zusammen die 62, die eine SERP-Zeile zeigt. CJK-Zeichen zaehlen doppelt.</p>
</div>

<div class="box">
  <h2 style="margin-top:0;border:0;padding:0">Stand: die Kampagne ist durch</h2>
  <p>19 Sprachen sind auf die <b>Apposition</b> umgestellt — Ort zuerst, dann die Schlagwoerter als Liste
  („{city} – …"). Das ist die Form, die die Hausregel fuer neue Vorlagen empfiehlt: sie gibt dem Clamp an
  jeder Listengrenze einen Schnittpunkt UND setzt den Namen in den Nominativ, womit das lokative Bezugswort
  entfaellt, das ueberhaupt nur existierte, damit der Name ungebeugt eingesetzt werden konnte
  („v kraju", „в місті", „w mieście", „prie miesto", „asukohas").</p>
  <p class="good"><b>14.607 → 1.264 zu lange Titel (−91 %).</b> Keine Vorlage liegt noch ueber 2,3 %.</p>
  <p class="warn"><b>Der Rest ist kein Vorlagenproblem mehr.</b> Die 1.264, die bleiben, gehen auf
  <b>63 von 2.664 Ortsnamen</b> zurueck; <b>18 davon tragen 80 %</b>. Ihre Medianbreite ist
  <b>27 Einheiten</b> — der Median aller Ortsnamen ist <b>11</b>, das 95. Perzentil 23. Fast alle sind
  Straende mit Klammerzusatz: „Fernando de Noronha (Baía do Sancho)" (36), „Prince Edward Island
  (Cavendish)" (32). Sie zu fassen hiesse, JEDE Vorlage um weitere ~15 Einheiten zu kuerzen und die Titel
  der uebrigen 98 % auszuweiden. Wer hier weitermachen will, setzt am <b>Klammerzusatz des Ortsnamens</b>
  an, nicht an der Vorlage.</p>
  <p>Die Tabellen unten zeigen daher nur noch, was ab <b>1 %</b> der echten Ortsnamen ueberlaeuft — alles,
  was ein Pruefer ueberhaupt noch anfassen wuerde. Die rechte Spalte bleibt leer: eine bessere Formulierung
  darf jederzeit eingetragen werden, solange Form (Ort zuerst) und Wirkung (Anteil ueber Budget) halten.</p>
</div>

<div class="box">
  <h2 style="margin-top:0;border:0;padding:0">Wie zu pruefen ist</h2>
  <ol>
    <li>Zwei unabhaengige Leser je Sprache, mit verschiedenen Fragen: <b>„ist die alte Fassung wirklich zu
      lang / falsch?"</b> und <b>„ist die neue Fassung in JEDEM Vorkommen richtig?"</b> Beide muessen zustimmen.</li>
    <li><b>Verwerfen ist die bessere Antwort</b>, wenn die neue Fassung holpert. Ein Titel, den Google mit
      eigener Ellipse kuerzt, ist besser als einer, der falsch klingt.</li>
    <li>Die neue Fassung muss <b>&#123;city&#125;</b> (bzw. den jeweiligen Platzhalter) unveraendert enthalten
      und darf den Namen nicht beugen — er wird wortwoertlich eingesetzt.</li>
    <li>Ziel: die Zeile „schlimmster echter Ortsname" kommt auf oder unter das Budget. Die Breite rechnet
      ein Test nach, sobald die Fassungen eingetragen sind.</li>
  </ol>
</div>

${langsSorted.map(([lang, rows]) => `
<h2>${esc(LANG_NAME[lang] ?? lang)} <span class="dim">(${esc(lang)}) — ${rows.reduce((s, r) => s + r.over, 0).toLocaleString("de-DE")} Titel</span></h2>
<table>
  <thead><tr><th>Ansicht</th><th>Anteil</th><th>Ist-Zustand</th><th>Neue Fassung</th></tr></thead>
  <tbody>${rows.sort((a, b) => b.pct - a.pct).map(row).join("")}</tbody>
</table>`).join("")}

<footer>
  Korpus: ${korpus.cityNames.toLocaleString("de-DE")} echte Ortsnamen (kuratierter Weltpool) und
  ${korpus.countryNames} Laendernamen. Gemessen am echten Accessor <code style="display:inline;padding:1px 5px">ps()</code>,
  also am ausgelieferten Wert — nicht an der Vorlagenform, die der Clamp verfaelscht zurueckgibt.
  Erzeugt von <code style="display:inline;padding:1px 5px">auswertung/titel-vorlauf-vorschlag.build.mjs</code>.
</footer>
</div></body></html>`;

fs.writeFileSync(OUT, html, "utf8");
console.log(`geschrieben: ${OUT}`);
console.log(`  ${WORK.length} Zeilen in ${langsSorted.length} Sprachen (80 % von ${total} Titeln)`);
