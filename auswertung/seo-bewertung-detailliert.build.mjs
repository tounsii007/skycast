import fs from "node:fs";
import path from "node:path";

const DIR = decodeURIComponent(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")));
const OUT = "C:/projects/skycast-suite/auswertung/seo-bewertung-detailliert.html";

const DATA = path.join(DIR, "seo-bewertung-daten");
const clusters = [1,2,3,4,5,6].map(n => JSON.parse(fs.readFileSync(path.join(DATA, `cluster${n}.json`), "utf8")));

// Criterion labels (K1..K27)
const K = {
  K1:["Title-Tag","Länge, Keyword, Einzigartigkeit"],
  K2:["Meta-Description","Länge, CTR, Einzigartigkeit"],
  K3:["Canonical","Self-canonical, absolut, korrekt"],
  K4:["hreflang / i18n","x-default, alle Sprachen, Reziprozität"],
  K5:["H1","Genau eine, keyword-relevant"],
  K6:["Heading-Hierarchie","H2/H3 logisch, semantisch"],
  K7:["Structured Data","JSON-LD Typ passend, valide"],
  K8:["Open Graph","title/description/url/type"],
  K9:["Twitter Card","summary_large_image"],
  K10:["OG-Image","dynamisch, pro Seite"],
  K11:["Robots / Index","Indexierbarkeit, Qualitäts-Gating"],
  K12:["Interne Verlinkung","kontextuelle Links, Crawlbridge"],
  K13:["Breadcrumb","LD + sichtbar"],
  K14:["URL-Struktur","sprechend, flach, lokalisiert"],
  K15:["Content-Tiefe","einzigartiger Text, Umfang"],
  K16:["SSR-Crawlbarkeit","Inhalt ohne JS, kein Skeleton"],
  K17:["Keyword / Intention","Suchintention getroffen"],
  K18:["Bilder-SEO","alt, ImageObject, next/image"],
  K19:["Core Web Vitals","CLS/LCP, Lazy, ISR"],
  K20:["Mobile / Responsive","Viewport, Layout"],
  K21:["Sichtbare Lokalisierung","echte Übersetzung vs. EN-SSR"],
  K22:["FAQ / FAQPage","Schema + sichtbar"],
  K23:["Freshness","lastmod / dateModified"],
  K24:["Sitemap / Discovery","Aufnahme, IndexNow"],
  K25:["E-E-A-T","Quelle, Attribution, Trust"],
  K26:["Semantik / A11y","lang-Attr, semant. HTML"],
  K27:["Ad-Density","Layout-Stabilität"],
};
const KKEYS = Object.keys(K);

// Flatten pages
const pages = [];
clusters.forEach(c => c.pages.forEach(p => pages.push({...p, cluster:c.cluster})));

const num = v => typeof v === "number";
const round = (x,d=2) => Number(x.toFixed(d));

// Per-criterion average (over numeric scores) + counts
const crit = {};
KKEYS.forEach(k => {
  const vals = pages.map(p=>p.scores[k]).filter(num);
  const two = vals.filter(v=>v===2).length, one = vals.filter(v=>v===1).length, zero = vals.filter(v=>v===0).length;
  const na = pages.length - vals.length;
  crit[k] = { avg: vals.length? round(vals.reduce((a,b)=>a+b,0)/vals.length/2*100,0):0, mean: vals.length?round(vals.reduce((a,b)=>a+b,0)/vals.length):0, two, one, zero, na, n: vals.length };
});

// Overall app score: mean of page.overall, mapped to /100 (max 2)
const appMean = round(pages.reduce((a,p)=>a+p.overall,0)/pages.length,2);
const appPct = Math.round(appMean/2*100);

// Per-cluster mean
const clusterStats = clusters.map(c=>{
  const m = round(c.pages.reduce((a,p)=>a+p.overall,0)/c.pages.length,2);
  return { name:c.cluster, mean:m, pct:Math.round(m/2*100), n:c.pages.length, summary:c.clusterSummary };
});

// Cell distribution overall
let cells2=0,cells1=0,cells0=0,cellsNA=0;
pages.forEach(p=>KKEYS.forEach(k=>{const v=p.scores[k]; if(v===2)cells2++; else if(v===1)cells1++; else if(v===0)cells0++; else cellsNA++;}));
const cellsTot = cells2+cells1+cells0;

// Sort pages by overall desc for the table, keep cluster grouping
const scoreClass = o => o>=1.85?"s-hi":o>=1.6?"s-mid":"s-lo";
const pctClass = pc => pc>=90?"s-hi":pc>=78?"s-mid":"s-lo";
const cellClass = v => v===2?"c2":v===1?"c1":v===0?"c0":"cna";
const cellTxt = v => v===2?"2":v===1?"1":v===0?"0":"–";

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

// Ranked worst criteria (lowest mean, min n coverage)
const worstCrit = [...KKEYS].filter(k=>crit[k].n>=5).sort((a,b)=>crit[a].mean-crit[b].mean).slice(0,8);
const bestCrit = [...KKEYS].filter(k=>crit[k].n>=5).sort((a,b)=>crit[b].mean-crit[a].mean).slice(0,6);

// -------- HTML --------
const barRow = (label,pct,cls="fill-wv") => `<div class="row"><div class="rl">${label} <span class="num" style="color:var(--ink-dim)">${pct}%</span></div><div class="bar"><span class="${cls}" style="width:${pct}%"></span></div></div>`;

// Criteria matrix header
const critHead = KKEYS.map((k,i)=>`<th title="${esc(K[k][0])} — ${esc(K[k][1])}">${k.slice(1)}</th>`).join("");

// Group rows by cluster
let matrixRows = "";
clusters.forEach((c,ci)=>{
  matrixRows += `<tr class="grp"><td colspan="${KKEYS.length+2}">${esc(c.cluster)} · Ø ${clusterStats[ci].mean} / 2</td></tr>`;
  c.pages.forEach(p=>{
    const cellsHtml = KKEYS.map(k=>{const v=p.scores[k]; return `<td class="cell ${cellClass(v)}">${cellTxt(v)}</td>`;}).join("");
    matrixRows += `<tr><td class="pn">${esc(p.name)}<small>${esc(p.route)}</small></td><td class="po ${scoreClass(p.overall)}">${p.overall.toFixed(1)}</td>${cellsHtml}</tr>`;
  });
});

// Detailed page cards (gaps + quickWins)
let pageCards = "";
clusters.forEach((c,ci)=>{
  pageCards += `<div class="cluster-block"><div class="cb-head"><h3>${esc(c.cluster)}</h3><span class="cb-score ${pctClass(clusterStats[ci].pct)}">Ø ${clusterStats[ci].mean}<small>/2</small></span></div>`;
  pageCards += `<p class="cb-sum">${esc(c.clusterSummary)}</p>`;
  c.pages.forEach(p=>{
    const gaps = (p.gaps||[]).map(g=>`<li>${esc(g)}</li>`).join("");
    const wins = (p.quickWins||[]).map(g=>`<li>${esc(g)}</li>`).join("");
    pageCards += `<div class="pcard">
      <div class="pcard-hd"><div class="pcard-name">${esc(p.name)}<small>${esc(p.route)} · ${esc(p.type)}</small></div><div class="pcard-score ${scoreClass(p.overall)}">${p.overall.toFixed(1)}</div></div>
      <div class="pcard-body">
        ${gaps?`<div class="pc-col"><div class="pc-lbl fix">Lücken</div><ul>${gaps}</ul></div>`:""}
        ${wins?`<div class="pc-col"><div class="pc-lbl win">Quick Wins</div><ul>${wins}</ul></div>`:""}
      </div></div>`;
  });
  pageCards += `</div>`;
});

// Criterion breakdown bars
const critBars = KKEYS.map(k=>{
  const c = crit[k];
  const cls = c.mean>=1.85?"fill-good":c.mean>=1.55?"fill-wv":"fill-warn";
  return `<div class="row"><div class="rl">${k}. ${esc(K[k][0])} <span class="num" style="color:var(--ink-dim)">Ø ${c.mean} · n=${c.n}${c.na?` · ${c.na}×NA`:""}</span></div><div class="bar"><span class="${cls}" style="width:${c.avg}%"></span></div></div>`;
}).join("");

const clusterBars = clusterStats.map(c=>barRow(esc(c.name)+` <span class="num">Ø ${c.mean}</span>`, c.pct, c.pct>=90?"fill-good":c.pct>=80?"fill-wv":"fill-warn")).join("");

const worstList = worstCrit.map(k=>`<li><b>${k} ${esc(K[k][0])}</b> — Ø ${crit[k].mean} (${crit[k].zero}× 0, ${crit[k].one}× 1)</li>`).join("");
const bestList = bestCrit.map(k=>`<li><b>${k} ${esc(K[k][0])}</b> — Ø ${crit[k].mean}</li>`).join("");

const dash = (a) => `${(cells2/cellsTot*100).toFixed(0)}`;

const html = `<title>SEO-Bewertung (detailliert) — Weathervio · 27 Kriterien pro Ansicht</title>
<style>
  :root{
    --bg:#eef2f8;--surface:#ffffff;--surface2:#f5f8fc;--ink:#101a2c;--ink-soft:#44566f;
    --ink-dim:#7488a2;--border:#dce4ef;--border-strong:#c4d0e0;
    --accent:#0284c7;--gold:#c98a12;--wv:#0891b2;--wg:#6d5ae0;
    --good:#0f9d6b;--warn:#c9821c;--crit:#d83c47;
    --shadow:0 1px 2px rgba(16,26,44,.06),0 12px 32px -18px rgba(16,26,44,.28);--maxw:1180px;
  }
  @media (prefers-color-scheme:dark){:root{
    --bg:#070c15;--surface:#0f1726;--surface2:#0b1120;--ink:#e9f0fb;--ink-soft:#a2b3cb;
    --ink-dim:#66788f;--border:#1d2b41;--border-strong:#273750;
    --accent:#38bdf8;--gold:#f5b544;--wv:#22d3ee;--wg:#a78bfa;
    --good:#34d399;--warn:#fbbf24;--crit:#f4626b;
    --shadow:0 1px 0 rgba(255,255,255,.03) inset,0 20px 48px -24px rgba(0,0,0,.8);
  }}
  :root[data-theme="light"]{--bg:#eef2f8;--surface:#ffffff;--surface2:#f5f8fc;--ink:#101a2c;--ink-soft:#44566f;--ink-dim:#7488a2;--border:#dce4ef;--border-strong:#c4d0e0;--accent:#0284c7;--wv:#0891b2;--wg:#6d5ae0;--good:#0f9d6b;--warn:#c9821c;--crit:#d83c47;}
  :root[data-theme="dark"]{--bg:#070c15;--surface:#0f1726;--surface2:#0b1120;--ink:#e9f0fb;--ink-soft:#a2b3cb;--ink-dim:#66788f;--border:#1d2b41;--border-strong:#273750;--accent:#38bdf8;--wv:#22d3ee;--wg:#a78bfa;--good:#34d399;--warn:#fbbf24;--crit:#f4626b;}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased}
  .wrap{max-width:var(--maxw);margin:0 auto;padding:0 22px}
  .num{font-variant-numeric:tabular-nums}
  h1,h2,h3{text-wrap:balance;letter-spacing:-.02em;line-height:1.14;margin:0}
  h1{font-size:clamp(2rem,5vw,3.2rem);font-weight:820}
  h2{font-size:clamp(1.3rem,3vw,1.9rem);font-weight:760}
  h3{font-size:1.05rem;font-weight:720}
  p{margin:.5em 0}
  .eyebrow{font-size:.72rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
  .lede{font-size:clamp(1.02rem,2vw,1.22rem);color:var(--ink-soft);max-width:64ch}
  section{padding:clamp(34px,5vw,60px) 0;border-top:1px solid var(--border)}
  .sec-label{font-size:.72rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--ink-dim);margin-bottom:14px}
  a{color:var(--accent)}
  header{padding:clamp(44px,7vw,84px) 0 clamp(24px,4vw,38px);position:relative;overflow:hidden}
  .sky{position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(120% 90% at 84% -10%,color-mix(in oklab,var(--wv) 26%,transparent),transparent 60%),radial-gradient(90% 70% at 6% 0%,color-mix(in oklab,var(--wg) 16%,transparent),transparent 55%)}
  header .wrap{position:relative;z-index:1}
  .verdicts{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
  .chip{display:inline-flex;align-items:center;gap:8px;padding:7px 13px;border-radius:999px;background:var(--surface);border:1px solid var(--border-strong);font-size:.82rem;font-weight:600;box-shadow:var(--shadow)}
  .dot{width:8px;height:8px;border-radius:50%}
  .b-good{background:var(--good)}.b-warn{background:var(--warn)}.b-crit{background:var(--crit)}.b-wv{background:var(--wv)}

  .hero-grid{display:grid;grid-template-columns:190px 1fr;gap:26px;align-items:center;margin-top:26px}
  @media(max-width:640px){.hero-grid{grid-template-columns:1fr;gap:14px}}
  .gauge{text-align:center}.gauge svg{width:170px;height:170px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  @media(max-width:720px){.kpis{grid-template-columns:repeat(2,1fr)}}
  .kpi{background:var(--surface);border:1px solid var(--border);border-radius:13px;padding:13px 15px;box-shadow:var(--shadow)}
  .kpi .v{font-size:1.7rem;font-weight:820;font-variant-numeric:tabular-nums}
  .kpi .l{font-size:.76rem;color:var(--ink-dim);font-weight:600}

  .legend{display:flex;gap:16px;flex-wrap:wrap;font-size:.82rem;color:var(--ink-soft);margin-bottom:18px}
  .legend span{display:inline-flex;align-items:center;gap:7px}
  .sw{width:13px;height:13px;border-radius:4px}
  .rows{display:flex;flex-direction:column;gap:9px}
  .row .rl{font-size:.86rem;margin-bottom:4px;font-weight:600}
  .bar{position:relative;height:13px;border-radius:6px;background:var(--surface2);overflow:hidden;border:1px solid var(--border)}
  .bar>span{position:absolute;inset:0 auto 0 0;border-radius:6px}
  .fill-wv{background:linear-gradient(90deg,color-mix(in oklab,var(--wv) 60%,#000 5%),var(--wv))}
  .fill-good{background:linear-gradient(90deg,color-mix(in oklab,var(--good) 60%,#000 5%),var(--good))}
  .fill-warn{background:linear-gradient(90deg,color-mix(in oklab,var(--warn) 62%,#000 5%),var(--warn))}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  @media(max-width:780px){.grid2{grid-template-columns:1fr}}
  .card{background:var(--surface);border:1px solid var(--border);border-radius:15px;padding:20px;box-shadow:var(--shadow)}
  .card h3{margin-bottom:8px}
  .card ul{margin:0;padding-left:17px;font-size:.9rem;color:var(--ink-soft)}
  .card li{margin:6px 0}
  .up{border-top:3px solid var(--good)}.down{border-top:3px solid var(--crit)}

  /* matrix */
  .matrix-wrap{overflow-x:auto;border:1px solid var(--border);border-radius:13px;box-shadow:var(--shadow);background:var(--surface)}
  table.matrix{border-collapse:collapse;font-size:.72rem;width:100%;min-width:900px}
  table.matrix th{position:sticky;top:0;background:var(--surface2);color:var(--ink-dim);font-weight:700;padding:7px 4px;text-align:center;border-bottom:1px solid var(--border);font-size:.66rem}
  table.matrix th:first-child{text-align:left;left:0;z-index:3;min-width:210px}
  table.matrix th:nth-child(2){left:210px;z-index:3}
  table.matrix td{padding:5px 4px;text-align:center;border-bottom:1px solid var(--border)}
  td.pn{text-align:left;font-weight:650;font-size:.78rem;position:sticky;left:0;background:var(--surface);z-index:1}
  td.pn small{display:block;font-weight:500;color:var(--ink-dim);font-size:.66rem}
  td.po{position:sticky;left:210px;background:var(--surface);z-index:1;font-weight:800;font-variant-numeric:tabular-nums;border-radius:6px}
  tr.grp td{background:color-mix(in oklab,var(--accent) 10%,transparent);font-weight:750;text-align:left;font-size:.8rem;color:var(--ink);padding:7px 10px}
  .cell{font-weight:700;font-variant-numeric:tabular-nums}
  .c2{color:var(--good);background:color-mix(in oklab,var(--good) 13%,transparent)}
  .c1{color:var(--warn);background:color-mix(in oklab,var(--warn) 15%,transparent)}
  .c0{color:#fff;background:var(--crit)}
  .cna{color:var(--ink-dim)}
  .s-hi{color:var(--good);background:color-mix(in oklab,var(--good) 15%,transparent)}
  .s-mid{color:var(--warn);background:color-mix(in oklab,var(--warn) 16%,transparent)}
  .s-lo{color:#fff;background:var(--crit)}

  .cluster-block{margin:26px 0}
  .cb-head{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:2px solid var(--border-strong);padding-bottom:7px}
  .cb-score{font-weight:820;font-size:1.15rem;padding:4px 12px;border-radius:9px}.cb-score small{font-size:.7rem;font-weight:600;opacity:.7}
  .cb-sum{font-size:.9rem;color:var(--ink-soft);margin:10px 0 16px;max-width:88ch}
  .pcard{background:var(--surface);border:1px solid var(--border);border-radius:13px;padding:14px 16px;margin:10px 0;box-shadow:var(--shadow)}
  .pcard-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
  .pcard-name{font-weight:720;font-size:.96rem}.pcard-name small{display:block;font-weight:500;color:var(--ink-dim);font-size:.74rem;font-family:ui-monospace,Consolas,monospace}
  .pcard-score{font-weight:820;font-size:1.05rem;padding:5px 11px;border-radius:9px;font-variant-numeric:tabular-nums}
  .pcard-body{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media(max-width:640px){.pcard-body{grid-template-columns:1fr}}
  .pc-lbl{font-size:.68rem;font-weight:750;letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}
  .pc-lbl.fix{color:var(--crit)}.pc-lbl.win{color:var(--good)}
  .pc-col ul{margin:0;padding-left:16px;font-size:.83rem;color:var(--ink-soft)}
  .pc-col li{margin:4px 0}

  .recs{display:flex;flex-direction:column;gap:11px}
  .rec{display:grid;grid-template-columns:34px 1fr;gap:13px;background:var(--surface);border:1px solid var(--border);border-radius:13px;padding:15px 17px;box-shadow:var(--shadow)}
  .rec .n{font-weight:820;font-size:1.05rem;color:var(--accent)}
  .rec h3{font-size:.98rem}.rec p{margin:.25em 0 0;font-size:.87rem;color:var(--ink-soft)}
  .rec .files{font-family:ui-monospace,Consolas,monospace;font-size:.74rem;color:var(--ink-dim);margin-top:4px}
  .pri{font-size:.64rem;font-weight:750;text-transform:uppercase;letter-spacing:.07em;padding:2px 7px;border-radius:6px;margin-left:8px}
  .pri.p0{background:color-mix(in oklab,var(--crit) 20%,transparent);color:var(--crit)}
  .pri.p1{background:color-mix(in oklab,var(--warn) 22%,transparent);color:var(--warn)}
  .pri.p2{background:color-mix(in oklab,var(--wv) 20%,transparent);color:var(--wv)}
  .pri.done{background:color-mix(in oklab,var(--good) 24%,transparent);color:var(--good)}
  .rec.done{opacity:.72}.rec.done h3{text-decoration:line-through;text-decoration-color:color-mix(in oklab,var(--good) 60%,transparent);text-decoration-thickness:2px}
  .fixnote{margin-top:6px;font-size:.82rem;color:var(--good);font-weight:600}
  .changelog{background:color-mix(in oklab,var(--good) 8%,var(--surface));border:1px solid color-mix(in oklab,var(--good) 30%,var(--border));border-radius:14px;padding:18px 20px}
  .changelog h3{font-size:1rem;margin-bottom:4px}.changelog li{font-size:.87rem;color:var(--ink-soft);margin:5px 0}
  .changelog code{font-size:.8rem}
  footer{padding:30px 0 60px;color:var(--ink-dim);font-size:.8rem;border-top:1px solid var(--border)}
  @media (prefers-reduced-motion:no-preference){.bar>span{transition:width .8s cubic-bezier(.2,.7,.2,1)}}
</style>

<header>
  <div class="sky"></div>
  <div class="wrap">
    <div class="eyebrow">SEO-Tiefenanalyse · pro Ansicht · 27 Kriterien · Juli 2026 · v${JSON.parse(fs.readFileSync("C:/projects/skycast-suite/web/package.json","utf8")).version}</div>
    <h1>Weathervio SEO —<br>${pages.length} Ansichten, ${KKEYS.length} Kriterien,<br>faktenbasiert bewertet.</h1>
    <p class="lede" style="margin-top:16px">Jede Seite, Unterseite, jeder Hub und Menüpunkt wurde gegen ${KKEYS.length} SEO-Kriterien am echten Quellcode geprüft (Score <b>2 = exzellent</b>, <b>1 = teilweise</b>, <b>0 = fehlt</b>). Ergebnis: eine technisch <b style="color:var(--good)">sehr reife</b> SEO-Architektur mit wenigen, klar benennbaren systematischen Lücken.</p>
    <div class="hero-grid">
      <div class="gauge">
        <svg viewBox="0 0 120 120" role="img" aria-label="SEO-Gesamtscore ${appPct} von 100">
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" stroke-width="11"/>
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--good)" stroke-width="11" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="${round(314.16*(1-appPct/100),1)}" transform="rotate(-90 60 60)"/>
          <text x="60" y="55" text-anchor="middle" font-size="30" font-weight="820" fill="var(--ink)" class="num">${appPct}</text>
          <text x="60" y="73" text-anchor="middle" font-size="9.5" fill="var(--ink-dim)">/ 100 · Ø ${appMean}/2</text>
        </svg>
      </div>
      <div class="kpis">
        <div class="kpi"><div class="v" style="color:var(--good)">${(cells2/cellsTot*100).toFixed(0)}%</div><div class="l">Kriterien-Zellen „exzellent" (${cells2} von ${cellsTot})</div></div>
        <div class="kpi"><div class="v" style="color:var(--warn)">${(cells1/cellsTot*100).toFixed(0)}%</div><div class="l">„teilweise" (${cells1})</div></div>
        <div class="kpi"><div class="v" style="color:var(--crit)">${(cells0/cellsTot*100).toFixed(0)}%</div><div class="l">„fehlt / schlecht" (${cells0})</div></div>
        <div class="kpi"><div class="v">${pages.length}</div><div class="l">bewertete Ansichten in 6 Clustern</div></div>
      </div>
    </div>
    <div class="verdicts">
      <span class="chip"><span class="dot b-good"></span>Infrastruktur & Kern-Wetterseiten: erstklassig</span>
      <span class="chip"><span class="dot b-warn"></span>hreflang auf App-Views systematisch lückenhaft</span>
      <span class="chip"><span class="dot b-warn"></span>Deep-Tier teils EN-only</span>
      <span class="chip"><span class="dot b-crit"></span>4 konkrete Bugs gefunden</span>
    </div>
  </div>
</header>

<section>
  <div class="wrap">
    <div class="sec-label">Executive Summary</div>
    <div class="grid2">
      <div class="card up">
        <h3>Was exzellent ist</h3>
        <ul>
          <li><b>Globale SEO-Infra</b> (Ø ${clusterStats[5].mean}): flache Millionen-URL-Sitemap mit <code>is_shadowed</code>/Populations-Gating und wahrheitsgetreuem <code>lastmod</code>, @id-verknüpfter Organization/WebSite-Graph mit SearchAction, disziplinierte hreflang-Helfer + Reziprozitäts-Validator, IndexNow &amp; llms.txt.</li>
          <li><b>Kern-Wetterseiten</b> (Ø ${clusterStats[0].mean}): Stadt-Wetter mit reziprokem 34-Sprachen-hreflang, reichem JSON-LD (Place/WebPage/Speakable/FAQPage), pop-Gating und robusten SSR-Fallbacks statt 404.</li>
          <li><b>Reise-Detailseiten</b> (Beach, Ski, Best-Time, Event/Oktoberfest): voll lokalisiert, Rich-Result-LD, echte Datentiefe (Marine/Schnee/Klima). Oktoberfest ist mit ${'2.0'} die Referenz.</li>
          <li>Durchgängig stark: Canonical (K3), Robots-Gating (K11), URL-Struktur (K14), Mobile (K20), Sitemap (K24).</li>
        </ul>
      </div>
      <div class="card down">
        <h3>Wo Potenzial liegt</h3>
        <ul>
          <li><b>hreflang / i18n (K4, Ø ${crit.K4.mean})</b> ist das schwächste Kriterium: allen client-lokalisierten App-Views (map, copilot, pro, travel, outlook, climate, history, aviation, longrange, hourly) fehlt jede hreflang-Annotation (kein x-default).</li>
          <li><b>Sichtbare Lokalisierung (K21)</b>: Deep-Tier-Seiten (airport, outdoor, faq, weather-records, compare-Detail) sind komplett EN-hartkodiert.</li>
          <li><b>FAQ (K22)</b> fehlt allen reinen Index-Hubs (Region, Land, Countries, Beach, Ski, Best-Time, Best-Weather-Länder).</li>
          <li><b>Freshness (K23)</b> &amp; <b>Bilder-SEO (K18)</b>: App-Views ohne <code>dateModified</code>; kaum echte Content-Bilder mit <code>alt</code>.</li>
          <li><b>4 konkrete Bugs</b> — <b style="color:var(--good)">alle in v1.9.20 behoben</b> (Compare-CTA-404, /cities-hreflang-404, /hourly-H1, /countries-OG); dazu die Leere-Seite- und Länder-Slug-404-Klasse (~40 Länder). Siehe „Behoben seit der Erstbewertung".</li>
        </ul>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Cluster-Übersicht — Durchschnittsscore je Bereich (0–2)</div>
    <div class="rows">${clusterBars}</div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Bewertung je Kriterium — über alle ${pages.length} Ansichten</div>
    <div class="legend">
      <span><span class="sw" style="background:var(--good)"></span>Ø ≥ 1,85 stark</span>
      <span><span class="sw" style="background:var(--wv)"></span>Ø 1,55–1,84 solide</span>
      <span><span class="sw" style="background:var(--warn)"></span>Ø &lt; 1,55 Handlungsbedarf</span>
      <span class="num">n = Anzahl anwendbarer Seiten (ohne NA)</span>
    </div>
    <div class="rows">${critBars}</div>
    <div class="grid2" style="margin-top:22px">
      <div class="card"><h3>Stärkste Kriterien</h3><ul>${bestList}</ul></div>
      <div class="card"><h3>Schwächste Kriterien (mit Hebel)</h3><ul>${worstList}</ul></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Vollständige Bewertungsmatrix — ${pages.length} Ansichten × ${KKEYS.length} Kriterien</div>
    <p style="font-size:.86rem;color:var(--ink-soft);max-width:80ch;margin-bottom:14px">Spalten = K1…K27 (Kürzel oben, Tooltip zeigt den vollen Namen). <span class="cell c2" style="padding:1px 6px;border-radius:4px">2</span> exzellent · <span class="cell c1" style="padding:1px 6px;border-radius:4px">1</span> teilweise · <span class="cell c0" style="padding:1px 6px;border-radius:4px">0</span> fehlt · <span style="color:var(--ink-dim)">–</span> n/a. Erste beiden Spalten sind fixiert, horizontal scrollbar.</p>
    <div class="matrix-wrap">
      <table class="matrix">
        <thead><tr><th>Ansicht</th><th title="Gesamtscore">Ø</th>${critHead}</tr></thead>
        <tbody>${matrixRows}</tbody>
      </table>
    </div>
    <p style="font-size:.78rem;color:var(--ink-dim);margin-top:10px">Legende Kürzel: ${KKEYS.map(k=>`${k}=${esc(K[k][0])}`).join(" · ")}</p>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Detailbefunde je Ansicht — Lücken &amp; Quick Wins</div>
    ${pageCards}
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Behoben seit der Erstbewertung — v1.9.16 → v1.9.20</div>
    <div class="changelog">
      <h3>1 · Leere Wetter-/Varianten-Seiten (nur Titel) — selbstheilend gemacht</h3>
      <ul>
        <li><b>Ursache:</b> Wenn beim SSR-Rendern <b>beide</b> Upstreams (Open-Meteo Tagesquota-429 <i>und</i> MET Norway) transient scheiterten, rendert <code>CityWeather</code> nur die <code>&lt;h1&gt;</code> — und die 30-Min-ISR cachte diese leere Hülle (inkl. aller Varianten tomorrow/weekend/14-days/hourly).</li>
        <li><b>Fix:</b> selbstheilende Client-Komponente <code>CityWeatherFallback</code> im Leer-Zweig — holt live über <code>/api/forecast</code> (eigener MET-Norway-Fallback, nicht der vergiftete Cache) und rendert Aktuell + Kennzahlen + 24 h + 16 Tage. Plus gehärtete Retries (MET Norway 3→4, eigenes 8-s-Timeout, Jitter; verallgemeinert auf air/snow/history). <span class="fixnote" style="display:inline">Betrifft K16 SSR-Crawlbarkeit — jetzt echt robust statt optimistisch bewertet.</span></li>
      </ul>
      <h3 style="margin-top:14px">2 · Intl-vs-Java-Länder-Slug-Mismatch — ~40 Länder 404ten, jetzt aufgelöst</h3>
      <ul>
        <li><b>Ursache:</b> Links bauen den Länder-Slug aus <code>Intl.DisplayNames('en')</code> (<code>congo-kinshasa</code>, <code>turkiye</code>, <code>netherlands</code>, <code>cote-divoire</code>, <code>hong-kong-sar-china</code> …), aber der Java-Ortsdienst indexiert dieselben Länder anders (<code>democratic-republic-of-the-congo</code>, <code>the-netherlands</code>) → <code>/resolve</code>, <code>/country-code</code>, <code>/resolve-place</code> verfehlten sie → 30-Min-gecachter 404 auf lokalisierten Routen.</li>
        <li><b>Fix:</b> zentrale Reverse-Map <code>lib/seo/country-slug.ts</code> (Multi-Code für CLDR-Aliase). Genutzt von <code>resolveCityServer</code> (deterministische DB-Auflösung statt flakigem Geocode; deckt weather + air-quality + pollen), <code>countryCodeForSlug</code> (Länder-Hub + Breadcrumb + best-weather-region + weather-records), <code>history/[…]</code> und <code>BestTimeView</code>. Verifiziert: 15 Hubs + 17 Städte + air/pollen/Varianten → alle 200 (waren 404).</li>
      </ul>
      <h3 style="margin-top:14px">3 · Die 4 P0-Bugs dieser Bewertung — alle behoben</h3>
      <ul>
        <li>Compare-„Meine Stadt"-CTA-404 · /cities-hreflang-404 · /hourly ohne H1 (einzige App-View ohne PageHeading) · /countries ohne Twitter-Card/OG-Bild. Details unten mit ✓-Markierung; betroffene Scores aktualisiert (/countries Ø 1,6→1,74, /cities +K4, /hourly +K5).</li>
      </ul>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Priorisierte Maßnahmen</div>
    <div class="recs">
      <div class="rec done"><div class="n">1</div><div><h3>Compare-„Meine Stadt"-CTA führt für nicht-englische Nutzer ins 404 <span class="pri done">✓ Behoben · v1.9.20</span></h3><p><code>compareMyCity()</code> pushte auf <code>/&lt;lang&gt;/compare/&lt;slug&gt;</code> ohne existierende <code>[lang]/compare</code>-Route.</p><div class="fixnote">Behoben: pusht jetzt auf die kanonische, unpräfixierte <code>/compare/&lt;slug&gt;</code>.</div><div class="files">web/src/components/seo/CompareHubView.tsx:60</div></div></div>
      <div class="rec done"><div class="n">2</div><div><h3>/cities bewirbt hreflang-Alternates, die 404 sind <span class="pri done">✓ Behoben · v1.9.20</span></h3><p><code>localizedHreflang('/cities', hasHubLocale)</code> annoncierte <code>/&lt;lang&gt;/cities</code>-URLs ohne existierende Route.</p><div class="fixnote">Behoben: auf <code>selfHreflang</code> umgestellt (nur x-default + en → /cities), analog /countries &amp; /about. K4 1→2.</div><div class="files">web/src/app/cities/page.tsx:51</div></div></div>
      <div class="rec done"><div class="n">3</div><div><h3>/hourly rendert kein H1 <span class="pri done">✓ Behoben · v1.9.20</span></h3><p>/hourly war die <b>einzige</b> App-View ohne <code>PageHeading</code> (die übrigen 9 rendern es und haben eine H1) → H1-lose SSR-HTML, gebrochene Heading-Outline.</p><div class="fixnote">Behoben: <code>PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc"</code> ergänzt (analog /aviation, /longrange, /map …); neue i18n-Keys nativ über alle 34 Locales. /hourly K5 0→2. Jede App-View hat nun genau eine lokalisierte H1.</div><div class="files">web/src/app/hourly/page.tsx · lib/i18n-extra.ts</div></div></div>
      <div class="rec done"><div class="n">4</div><div><h3>/countries ohne Twitter-Card &amp; OG-Bild <span class="pri done">✓ Behoben · v1.9.20</span></h3><p>Einzige Cluster-Seite mit nackter Text-Social-Karte.</p><div class="fixnote">Behoben: <code>twitter:{card:'summary_large_image'}</code> + <code>openGraph.images: ogCityImage(...)</code> ergänzt. K9 0→2, K10 0→2 (Ø 1,6→1,74).</div><div class="files">web/src/app/countries/page.tsx</div></div></div>
      <div class="rec"><div class="n">5</div><div><h3>hreflang / x-default für alle App-Views <span class="pri p1">P1 · Systematisch</span></h3><p><code>viewMetadata</code> (view-meta.ts) setzt für KEINE App-View <code>alternates.languages</code>. Mindestens <code>x-default</code>+<code>en</code> ergänzen (bewusste Self-Canonical-Konsolidierung dokumentieren, aber x-default gehört gesetzt).</p><div class="files">web/src/lib/seo/view-meta.ts:31-37</div></div></div>
      <div class="rec"><div class="n">6</div><div><h3>Deep-Tier lokalisieren: airport, outdoor, faq, weather-records, compare-Detail <span class="pri p1">P1 · Systematisch</span></h3><p>Diese datenreichen Seiten sind EN-hartkodiert, obwohl die /weather-Flanke 34 Sprachen bedient. Titel/Description/FAQ über die bestehende seo-i18n-Pipeline lokalisieren oder /&lt;lang&gt;/-Routen mit Self-Canonical nachziehen.</p><div class="files">airport/[iata]/page.tsx · outdoor/[...slug] · faq/[...slug] · weather-records/[country] · compare/[slug]</div></div></div>
      <div class="rec"><div class="n">7</div><div><h3>FAQPage auf alle Index-Hubs heben <span class="pri p1">P1 · Rich-Result</span></h3><p>Region, Land, Countries, Beach, Ski, Best-Time, Best-Weather-Länder haben keine eigene FAQ — verschenkte Rich-Results auf Top-Einstiegs-URLs. <code>faqLd</code> + sichtbare <code>FaqList</code> analog zu den Detailseiten ergänzen.</p><div class="files">RegionHub · Country · countries · beach/ski/best-time-Hubs · BestWeather.tsx</div></div></div>
      <div class="rec"><div class="n">8</div><div><h3>Freshness &amp; dateModified auf App-Views <span class="pri p2">P2 · Signal</span></h3><p>Der generierte WebApplication/FAQ-LD trägt kein <code>datePublished</code>/<code>dateModified</code>; kein sichtbares FreshnessNote. In <code>viewApp()</code>/<code>softwareAppLd</code> aufnehmen.</p><div class="files">web/src/lib/seo/view-seo.ts · components/seo/ViewJsonLd.tsx</div></div></div>
      <div class="rec"><div class="n">9</div><div><h3>Ad-Dichte &amp; CLS auf langen Content-Seiten <span class="pri p2">P2 · CWV</span></h3><p>Stadt-Wetter, Klima-/History-Stadt, Best-Time-Detail, Outdoor tragen 3–5 Ad-Slots ohne reservierte Höhe. Feste <code>min-height/aspect-ratio</code>-Wrapper + schwere Nicht-ATF-Komponenten lazy laden.</p><div class="files">CityWeather.tsx:1053 · climate/[slug] · history/[...slug] · outdoor/[...slug]</div></div></div>
      <div class="rec"><div class="n">10</div><div><h3>Konsistenz &amp; Politur <span class="pri p2">P2 · Polish</span></h3><p>Sprachzahl 30 vs. 33 aus einer Konstante speisen (layout/manifest/org-LD/llms.txt); /pro auf die VIEW_SEO-Registry migrieren + <code>ViewExplore</code> ergänzen; datasetLd auf History-Stadt; sichtbare H1 auf der Overview (aktuell nur sr-only); /news topic-OG + verlinkte Ranking-Zeilen; /outlook Sub-Routen indexierbar machen.</p><div class="files">layout.tsx:66 · jsonld.ts:41 · pro/page.tsx · page.tsx:63 · news/[slug] · outlook/[[...slug]]</div></div></div>
    </div>
  </div>
</section>

<section>
  <div class="wrap">
    <div class="sec-label">Methodik</div>
    <p style="font-size:.9rem;color:var(--ink-soft);max-width:86ch">Bewertet wurde am echten Quellcode (Metadata-Generatoren, gerenderte Komponenten, JSON-LD-Builder, i18n-/hreflang-Logik, robots/Sitemap-Gating) — nicht am Live-HTML. ${pages.length} Ansichten in 6 Clustern, je ${KKEYS.length} Kriterien, Score 2/1/0 bzw. NA (nicht anwendbar, z. B. Twitter-Card auf einer reinen Infra-Route). Der Ansicht-Gesamtscore ist der Mittelwert der anwendbaren Kriterien; der App-Score der Mittelwert aller Ansichten. NA-Zellen (${cellsNA}) gehen nicht in Durchschnitte ein. Belege mit <code>file:line</code> liegen den Detailbefunden zugrunde.</p>
  </div>
</section>

<footer><div class="wrap">Weathervio · SEO-Tiefenanalyse (27 Kriterien pro Ansicht) · generiert ${new Date().toISOString().slice(0,10)} · ${pages.length} Ansichten · Gesamtscore ${appPct}/100 (Ø ${appMean}/2). Interne Auswertung — keine Weitergabe.</div></footer>

<script>
(function(){var r=document.documentElement;try{var m=window.matchMedia('(prefers-color-scheme:dark)');}catch(e){}})();
</script>
`;

fs.writeFileSync(OUT, html);
console.log("WROTE", OUT);
console.log("appMean", appMean, "appPct", appPct, "pages", pages.length);
console.log("cells", {cells2,cells1,cells0,cellsNA,cellsTot});
console.log("K4", crit.K4, "K21", crit.K21, "K22", crit.K22, "K23", crit.K23, "K18", crit.K18);
console.log("clusters", clusterStats.map(c=>c.name+" "+c.mean));
