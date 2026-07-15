# -*- coding: utf-8 -*-
import json, os, html
SP=os.path.dirname(os.path.abspath(__file__))
d=json.load(open(os.path.join(SP,'report.json'),encoding='utf-8'))

def n(v): return '—' if v is None else (f"{v:.0f}" if v>=10 else f"{v:.1f}")

# severity thresholds by domain
def sev(v, good, warn):
    if v is None: return ''
    if v<=good: return 'ok'
    if v<=warn: return 'wn'
    return 'cr'

rows_tpl=""
LBL={'/weather':'Wetter-Stadtseite','/air-quality':'Luftqualität','/pollen':'Pollen',
 '/best-time-to-visit':'Beste Reisezeit','/en/climate':'Klima','/en/history':'Historie','/en/outdoor':'Outdoor'}
for p in d['pages_by_template']:
    pg=p['page']
    rows_tpl+=f"""<tr>
<td class="name"><code>{pg}</code><span class="sub">{LBL.get(pg,'')}</span></td>
<td class="num {sev(p['cold_total'],150,600)}" data-v="{p['cold_total']}"><i></i><b>{n(p['cold_total'])}</b></td>
<td class="num muted" data-v="{p['cold_ttfb']}">{n(p['cold_ttfb'])}</td>
<td class="num {sev(p['p95_cold'],300,1000)}">{n(p['p95_cold'])}</td>
<td class="num cr">{n(p['max_cold'])}</td>
<td class="num {sev(p['warm_total'],30,120)}" data-v="{p['warm_total']}"><i></i><b>{n(p['warm_total'])}</b></td>
<td class="num muted">{p['bytes']//1024} KB</td>
</tr>"""

rows_city=""
for c in d['per_city']:
    szl={'L':'G','M':'M','S':'K'}[c['size']]
    rows_city+=f"""<tr>
<td class="name">{html.escape(c['city'])}<span class="sub">{c['continent']}</span></td>
<td class="pill p{c['size']}">{szl}</td>
<td class="num {sev(c['weather_cold'],150,600)}" data-v="{c['weather_cold']}"><i></i><b>{n(c['weather_cold'])}</b></td>
<td class="num {sev(c['weather_warm'],30,120)}">{n(c['weather_warm'])}</td>
<td class="num {sev(c['forecast_cold'],80,250)}" data-v="{c['forecast_cold']}"><i></i><b>{n(c['forecast_cold'])}</b></td>
<td class="num {sev(c['forecast_warm'],40,150)}">{n(c['forecast_warm'])}</td>
<td class="num {sev(c['resolve_java'],20,80)}">{n(c['resolve_java'])}</td>
<td class="num {sev(c['db_resolve'],20,80)}">{n(c['db_resolve'])}</td>
<td class="num {sev(c['bt_cold'],600,3000)}" data-v="{c['bt_cold']}"><i></i><b>{n(c['bt_cold'])}</b></td>
</tr>"""

rows_java=""
JL={'resolve-place':'Ort auflösen (Slug→Ort)','geocode':'Textsuche (Geocoding)','forecast':'15-Tage-Vorhersage',
 'air-quality':'Luftqualität + Pollen','alerts':'Unwetterwarnungen','nearby':'Orte in der Nähe'}
JSRC={'resolve-place':'Java + DB','geocode':'Java + DB','forecast':'Java + Open-Meteo/MET',
 'air-quality':'Java + Open-Meteo','alerts':'Java (abgeleitet)','nearby':'Java + DB'}
for j in d['java']:
    ep=j['endpoint']
    rows_java+=f"""<tr>
<td class="name"><code>/{ep}</code><span class="sub">{JL[ep]}</span></td>
<td class="src">{JSRC[ep]}</td>
<td class="num {sev(j['cold_total'],50,200)}" data-v="{j['cold_total']}"><i></i><b>{n(j['cold_total'])}</b></td>
<td class="num muted">{n(j['cold_ttfb'])}</td>
<td class="num {sev(j['warm_total'],40,150)}" data-v="{j['warm_total']}"><i></i><b>{n(j['warm_total'])}</b></td>
<td class="num {sev(j['p95_cold'],120,300)}">{n(j['p95_cold'])}</td>
<td class="num">{n(j['max_cold'])}</td>
</tr>"""

rows_db=""
for q in d['db']:
    isreal='resolve' in q['query'] and 'echter' in q['query']
    tag='<span class="tag ok">App-Pfad</span>' if isreal else '<span class="tag warn">Vergleich</span>'
    rows_db+=f"""<tr>
<td class="name">{html.escape(q['query'].split(' — ')[0].split(' (')[0])}<span class="sub">{html.escape(q['query'].split('(')[1][:-1] if '(' in q['query'] else '')}</span></td>
<td>{tag}</td>
<td class="num {'ok' if isreal else 'cr'}" data-v="{q['cold_ms']}"><i></i><b>{n(q['cold_ms'])}</b></td>
<td class="num {'ok' if isreal else 'cr'}">{n(q['warm_ms'])}</td>
<td class="num muted">{n(q['p95_cold'])}</td>
<td class="num muted">{n(q['max_cold'])}</td>
</tr>"""

rows_size=""
for s in d['pages_by_size']:
    rows_size+=f"""<tr><td class="name">{html.escape(s['size'])}</td>
<td class="num {sev(s['cold_total'],150,600)}" data-v="{s['cold_total']}"><i></i><b>{n(s['cold_total'])}</b></td>
<td class="num {sev(s['warm_total'],30,120)}">{n(s['warm_total'])}</td>
<td class="num {sev(s['p95_cold'],1000,3000)}">{n(s['p95_cold'])}</td></tr>"""
rows_cont=""
maxc=max(x['cold_total'] for x in d['pages_by_continent'])
for c in d['pages_by_continent']:
    rows_cont+=f"""<tr><td class="name">{html.escape(c['continent'])}</td>
<td class="num {sev(c['cold_total'],120,600)}" data-v="{c['cold_total']}"><i></i><b>{n(c['cold_total'])}</b></td>
<td class="num {sev(c['warm_total'],30,120)}">{n(c['warm_total'])}</td></tr>"""

# type + static -> combined "weitere Seiten" with worst first
def rows_simple(items):
    out=""
    for it in sorted(items,key=lambda x:-(x['cold'] or 0)):
        red = it['http'].startswith('30')
        note = ' <span class="tag warn">Redirect</span>' if red else ''
        out+=f"""<tr><td class="name"><code>{html.escape(it['page'])}</code>{note}</td>
<td class="num {sev(it['cold'],60,300)}" data-v="{it['cold']}"><i></i><b>{n(it['cold'])}</b></td>
<td class="num {sev(it['warm'],30,120)}">{n(it['warm'])}</td>
<td class="num muted">{it['http']}</td></tr>"""
    return out
rows_type=rows_simple(d['type'])
rows_static=rows_simple(d['static'])

rows_slow=""
mxs=d['slowest'][0]['cold']
for s in d['slowest']:
    w=s['cold']/mxs*100
    rows_slow+=f"""<div class="slowrow"><span class="sc">{html.escape(s['city'])}</span><span class="sbar"><span style="width:{w:.1f}%"></span></span><span class="sv">{s['cold']/1000:.1f}s</span></div>"""

HTML=f"""<title>SkyCast — Produktions-Latenzaudit</title>
<style>
:root{{
 --ground:#eef2f6; --surface:#ffffff; --surface2:#f5f8fb; --ink:#0e1b2a; --muted:#5a6b7b;
 --hair:#dde5ec; --accent:#2f7fd1; --accent-soft:#e3eefb;
 --ok:#1f9d63; --wn:#c98a1e; --cr:#d3455f;
 --ok-b:#e2f4ea; --wn-b:#faf0d9; --cr-b:#fbe4e8;
 --mono:ui-monospace,"Cascadia Code","Consolas",monospace;
 --sans:ui-sans-serif,"Segoe UI",Roboto,Helvetica,Arial,system-ui;
}}
@media (prefers-color-scheme:dark){{:root{{
 --ground:#0a1119; --surface:#101d29; --surface2:#0d1824; --ink:#dce8f2; --muted:#8397a8;
 --hair:#1d2e3d; --accent:#57a5e8; --accent-soft:#122636;
 --ok:#3fbd7f; --wn:#e0ab46; --cr:#e46a80;
 --ok-b:#0f2a1e; --wn-b:#2c2412; --cr-b:#2e1620;
}}}}
:root[data-theme=dark]{{
 --ground:#0a1119; --surface:#101d29; --surface2:#0d1824; --ink:#dce8f2; --muted:#8397a8;
 --hair:#1d2e3d; --accent:#57a5e8; --accent-soft:#122636;
 --ok:#3fbd7f; --wn:#e0ab46; --cr:#e46a80; --ok-b:#0f2a1e; --wn-b:#2c2412; --cr-b:#2e1620;
}}
:root[data-theme=light]{{
 --ground:#eef2f6; --surface:#ffffff; --surface2:#f5f8fb; --ink:#0e1b2a; --muted:#5a6b7b;
 --hair:#dde5ec; --accent:#2f7fd1; --accent-soft:#e3eefb;
 --ok:#1f9d63; --wn:#c98a1e; --cr:#d3455f; --ok-b:#e2f4ea; --wn-b:#faf0d9; --cr-b:#fbe4e8;
}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--ground);color:var(--ink);font-family:var(--sans);line-height:1.55;
 -webkit-font-smoothing:antialiased;font-size:15px}}
.wrap{{max-width:1120px;margin:0 auto;padding:0 22px 90px}}
code{{font-family:var(--mono);font-size:.86em}}
.eyebrow{{font-family:var(--mono);text-transform:uppercase;letter-spacing:.18em;font-size:11px;color:var(--accent);font-weight:600}}
h1{{font-size:clamp(28px,4.4vw,46px);line-height:1.04;margin:.35em 0 .2em;letter-spacing:-.02em;text-wrap:balance;font-weight:700}}
h2{{font-size:22px;letter-spacing:-.01em;margin:0 0 4px;font-weight:650}}
.lead{{color:var(--muted);max-width:64ch;font-size:16px}}
/* hero */
header.hero{{padding:56px 0 30px;border-bottom:1px solid var(--hair)}}
.metar{{font-family:var(--mono);font-size:12px;color:var(--muted);margin-top:20px;display:flex;flex-wrap:wrap;gap:6px 20px}}
.metar b{{color:var(--ink);font-weight:600}}
/* headline stat pair */
.story{{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:30px 0 8px}}
@media(max-width:620px){{.story{{grid-template-columns:1fr}}}}
.bignum{{background:var(--surface);border:1px solid var(--hair);border-radius:14px;padding:22px 24px;position:relative;overflow:hidden}}
.bignum .k{{font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.14em;color:var(--muted)}}
.bignum .v{{font-family:var(--mono);font-size:clamp(34px,6vw,52px);font-weight:600;letter-spacing:-.02em;line-height:1;margin:8px 0 2px;font-variant-numeric:tabular-nums}}
.bignum .d{{font-size:13.5px;color:var(--muted)}}
.bignum.warm .v{{color:var(--ok)}} .bignum.cold .v{{color:var(--accent)}}
.bignum .spark{{position:absolute;right:16px;top:16px;font-family:var(--mono);font-size:11px;padding:3px 8px;border-radius:20px;background:var(--surface2);color:var(--muted)}}
section{{margin-top:46px}}
.sec-head{{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}}
.sec-head .note{{color:var(--muted);font-size:13px;max-width:52ch}}
/* tables */
.tbl-wrap{{overflow-x:auto;border:1px solid var(--hair);border-radius:12px;background:var(--surface)}}
table{{border-collapse:collapse;width:100%;font-size:13.5px;min-width:560px}}
thead th{{text-align:right;font-family:var(--mono);font-weight:600;font-size:10.5px;text-transform:uppercase;
 letter-spacing:.08em;color:var(--muted);padding:12px 14px;border-bottom:1px solid var(--hair);white-space:nowrap;position:sticky;top:0;background:var(--surface)}}
thead th:first-child{{text-align:left}}
tbody td{{padding:9px 14px;border-bottom:1px solid var(--hair);text-align:right;font-variant-numeric:tabular-nums}}
tbody tr:last-child td{{border-bottom:none}}
tbody tr:hover{{background:var(--surface2)}}
td.name{{text-align:left;font-weight:550}}
td.name .sub{{display:block;font-weight:400;color:var(--muted);font-size:11.5px;margin-top:1px}}
td.src{{text-align:left;font-family:var(--mono);font-size:11.5px;color:var(--muted)}}
td.num{{font-family:var(--mono);position:relative}}
td.num b{{font-weight:600;position:relative;z-index:2}}
td.num i{{position:absolute;left:0;bottom:3px;height:3px;border-radius:2px;background:var(--accent);opacity:.28;width:var(--w,0);z-index:1;transition:width .5s ease}}
td.num.ok b{{color:var(--ok)}} td.num.wn b{{color:var(--wn)}} td.num.cr b{{color:var(--cr)}}
td.num.ok i{{background:var(--ok)}} td.num.wn i{{background:var(--wn)}} td.num.cr i{{background:var(--cr)}}
td.muted{{color:var(--muted)}}
.pill{{display:inline-block;font-family:var(--mono);font-size:10.5px;font-weight:600;width:20px;text-align:center;border-radius:5px;padding:2px 0}}
.pL{{background:var(--accent-soft);color:var(--accent)}} .pM{{background:var(--surface2);color:var(--muted)}} .pS{{background:var(--wn-b);color:var(--wn)}}
.tag{{font-family:var(--mono);font-size:10px;text-transform:uppercase;letter-spacing:.05em;padding:2px 7px;border-radius:20px;font-weight:600}}
.tag.ok{{background:var(--ok-b);color:var(--ok)}} .tag.warn{{background:var(--wn-b);color:var(--wn)}}
/* callout */
.callout{{border:1px solid var(--hair);border-left:3px solid var(--cr);background:var(--surface);border-radius:12px;padding:20px 22px;margin-top:16px}}
.callout.amber{{border-left-color:var(--wn)}}
.callout h3{{margin:0 0 6px;font-size:16px}}
.callout p{{margin:6px 0;color:var(--muted);font-size:13.5px;max-width:74ch}}
.callout code{{color:var(--ink)}}
.slowrow{{display:grid;grid-template-columns:130px 1fr 54px;align-items:center;gap:12px;padding:5px 0}}
.slowrow .sc{{font-size:13px}} .slowrow .sv{{font-family:var(--mono);font-size:12.5px;text-align:right;color:var(--cr);font-weight:600}}
.sbar{{height:9px;background:var(--surface2);border-radius:5px;overflow:hidden}}
.sbar span{{display:block;height:100%;background:linear-gradient(90deg,var(--wn),var(--cr));border-radius:5px}}
/* two-col */
.grid2{{display:grid;grid-template-columns:1fr 1fr;gap:20px}}
@media(max-width:760px){{.grid2{{grid-template-columns:1fr}}}}
.legend{{display:flex;gap:16px;flex-wrap:wrap;font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:10px}}
.legend b{{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:middle}}
ul.rec{{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px}}
ul.rec li{{background:var(--surface);border:1px solid var(--hair);border-radius:10px;padding:13px 16px;font-size:13.5px;display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start}}
ul.rec .p{{font-family:var(--mono);font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:3px 8px;border-radius:20px;white-space:nowrap}}
.p.hi{{background:var(--cr-b);color:var(--cr)}} .p.md{{background:var(--wn-b);color:var(--wn)}} .p.lo{{background:var(--surface2);color:var(--muted)}}
ul.rec b{{color:var(--ink)}}
footer{{margin-top:60px;padding-top:22px;border-top:1px solid var(--hair);color:var(--muted);font-size:12px;font-family:var(--mono)}}
.method{{background:var(--surface2);border:1px solid var(--hair);border-radius:12px;padding:18px 20px;font-size:13px;color:var(--muted)}}
.method b{{color:var(--ink)}} .method code{{color:var(--ink)}}
.method .row{{display:flex;gap:8px;padding:3px 0}} .method .row span:first-child{{color:var(--accent);font-family:var(--mono)}}
</style>

<div class="wrap">
<header class="hero">
 <div class="eyebrow">Produktions-Latenzaudit · Weathervio-Stack</div>
 <h1>Wie schnell lädt jede Ansicht — kalt und warm, weltweit gemessen</h1>
 <p class="lead">Alle implementierten Seiten und Ansichten, gemessen gegen den laufenden <b>Produktions-Stack</b> (Next.js SSR · Spring-Boot-Java · Postgres) über den nginx-Proxy. 18 Städte über 6 Kontinente in drei Größenklassen, drei Ebenen pro Aufruf getrennt gemessen.</p>
 <div class="story">
  <div class="bignum warm"><span class="spark">ISR-Cache-Treffer</span><div class="k">Warm — typischer Wiederaufruf</div><div class="v">≈11 ms</div><div class="d">Median über alle Stadtseiten. Die App liefert im Cache-Fall praktisch sofort aus.</div></div>
  <div class="bignum cold"><span class="spark">Cache-Miss</span><div class="k">Kalt — erste Auslieferung, volle Kette</div><div class="v">≈130 ms</div><div class="d">Median. Leichte Seiten 40–210 ms, Wetterseite ~320 ms — mit einer Ausnahme (siehe unten).</div></div>
 </div>
 <div class="metar">
  <span>MESSPUNKTE <b>&gt;1.100 HTTP-Messungen</b></span><span>STÄDTE <b>18</b></span>
  <span>SEITEN/ANSICHTEN <b>63</b></span><span>JAVA-ENDPUNKTE <b>6×18</b></span><span>DB-QUERIES <b>3×18</b></span>
  <span>METHODE <b>Kalt = 1. Treffer · Warm = Median v. 3</b></span>
 </div>
</header>

<section>
 <div class="sec-head"><div><div class="eyebrow">Kernbefund</div><h2>Die drei Ebenen sind gesund — ein Seitentyp ist der Ausreißer</h2></div></div>
 <div class="grid2">
  <div class="callout amber">
   <h3>⚠ <code>/best-time-to-visit</code> — kalt bis zu 30 Sekunden</h3>
   <p>Median <b>1,3 s</b> kalt, p95 <b>8,1 s</b>, Maximum <b>30,0 s</b> (Chebba). Die Seite rechnet eine schwere Klimatologie und stallt unter Last am Upstream. Warm fällt sie auf ~150 ms. Das ist die einzige Seite, die aus dem Rahmen fällt — alle anderen Seiten liegen kalt unter ~670 ms.</p>
   <div style="margin-top:12px">{rows_slow}</div>
   <p style="margin-top:10px;font-size:12.5px">Langsamste Kalt-Renderings — <b>ausnahmslos</b> <code>/best-time-to-visit</code>.</p>
  </div>
  <div class="callout">
   <h3>■ Frontend-Sättigung unter Dauerlast</h3>
   <p>Während der abschließenden Burst-Messung wurde der <b>Next.js-<code>frontend</code>-Container</b> unempfänglich — selbst statisches <code>/robots.txt</code> lief in Timeouts, nginx antwortete mit <b>504</b>. Der <b>Java-<code>api</code></b> und der <b>Postgres</b> blieben durchgehend gesund (Forecast 55–186 ms während des Stalls).</p>
   <p>Ursache: der SSR-Node-Prozess staut bei gleichzeitigen Upstream-Fetches (Open-Meteo-Ratelimit → 30-s-Hänger). Das ist ein <b>Kapazitäts-/Timeout-Thema des Next-Tiers</b>, nicht des Backends. Der Container steht aktuell auf <code>unhealthy</code> und braucht einen Neustart.</p>
  </div>
 </div>
</section>

<section>
 <div class="sec-head">
  <div><div class="eyebrow">Ebene 1 · Next.js SSR</div><h2>Pro-Stadt-Seiten nach Seitentyp</h2></div>
  <div class="note">Median über 18 Städte. <b>Kalt</b> = erste Auslieferung (voller Render → Java → DB → Upstream). <b>Warm</b> = ISR-Cache-Treffer.</div>
 </div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Seitentyp</th><th>Kalt total</th><th>Kalt TTFB</th><th>p95 kalt</th><th>max kalt</th><th>Warm total</th><th>HTML</th></tr></thead>
  <tbody>{rows_tpl}</tbody>
 </table></div>
 <div class="legend"><span><b style="background:var(--ok)"></b>gut</span><span><b style="background:var(--wn)"></b>mittel</span><span><b style="background:var(--cr)"></b>langsam</span><span>alle Zeiten in ms · Balken = relativ zur Spalte</span></div>
</section>

<section>
 <div class="sec-head">
  <div><div class="eyebrow">Ebene 1 · pro Stadt</div><h2>Alle 18 Städte — Wetterseite, Vorhersage &amp; DB pro Aufruf</h2></div>
  <div class="note">Größe: <span class="pill pL">G</span> groß &gt;2 Mio · <span class="pill pM">M</span> mittel · <span class="pill pS">K</span> klein &lt;0,1 Mio. Forecast/Resolve = Java-Aufrufe der Seite, DB = reine Postgres-Zeit.</div>
 </div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Stadt</th><th>Gr.</th><th>Wetter kalt</th><th>Wetter warm</th><th>Forecast kalt</th><th>Forecast warm</th><th>Resolve (Java)</th><th>DB resolve</th><th>Beste-Reisez. kalt</th></tr></thead>
  <tbody>{rows_city}</tbody>
 </table></div>
 <div class="legend"><span>Städte, die ich vorab geprüft hatte (London, München, Tokyo), zeigen niedrige „kalt"-Werte, weil ihr ISR-Cache schon warm war — bei den übrigen ist „kalt" echt.</span></div>
</section>

<section>
 <div class="sec-head">
  <div><div class="eyebrow">Ebene 2 · Java-Backend (Spring Boot)</div><h2>Backend-Endpunkte — Median über 18 Städte</h2></div>
  <div class="note">Direkt über den Proxy gemessen (<code>/api/v1/*</code>). Java cached pro Koordinate → warm sehr schnell.</div>
 </div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Endpunkt</th><th>Quelle</th><th>Kalt total</th><th>Kalt TTFB</th><th>Warm total</th><th>p95 kalt</th><th>max kalt</th></tr></thead>
  <tbody>{rows_java}</tbody>
 </table></div>
 <div class="legend"><span>Der teuerste Aufruf ist <code>/forecast</code> (171 ms kalt) — Upstream-gebunden (Open-Meteo/MET). Reine DB-Endpunkte (<code>resolve-place</code>, <code>nearby</code>) liegen kalt bei 9–14 ms.</span></div>
</section>

<section>
 <div class="sec-head">
  <div><div class="eyebrow">Ebene 3 · Postgres</div><h2>Datenbank — server-berichtete Query-Zeit</h2></div>
  <div class="note">7,4-Mio-Zeilen-Ortsdatensatz. Nur der <b>Resolve-Slug</b>-Query ist der reale Pro-Seite-Pfad.</div>
 </div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Query</th><th>Art</th><th>Kalt</th><th>Warm</th><th>p95 kalt</th><th>max kalt</th></tr></thead>
  <tbody>{rows_db}</tbody>
 </table></div>
 <div class="callout amber" style="margin-top:14px">
  <p style="margin:0"><b>Einordnung:</b> Der reale Pro-Seite-DB-Aufruf (<code>resolve slug</code>, indiziert) ist mit <b>4,7 ms</b> exzellent. Die beiden „Vergleich"-Zeilen sind bewusst <b>naive Full-Scan-Varianten, die die App NICHT ausführt</b> — sie zeigen, warum die echte Suche über indexierte Java-Queries (Geocoding 38 ms, Nearby 14 ms) statt roher <code>LIKE</code>/Distanz-Scans läuft.</p>
 </div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Aggregat</div><h2>Nach Stadtgröße &amp; Kontinent</h2></div></div>
 <div class="grid2">
  <div class="tbl-wrap"><table>
   <thead><tr><th>Größenklasse</th><th>Kalt total</th><th>Warm total</th><th>p95 kalt</th></tr></thead>
   <tbody>{rows_size}</tbody>
  </table></div>
  <div class="tbl-wrap"><table>
   <thead><tr><th>Kontinent</th><th>Kalt total</th><th>Warm total</th></tr></thead>
   <tbody>{rows_cont}</tbody>
  </table></div>
 </div>
 <div class="legend"><span>Die Größe treibt die Latenz kaum — der Cache-Zustand dominiert. Die schlimmsten Kalt-Ausreißer (p95) treffen aber kleine, abgelegene Orte (Chebba, Sedona, Arrowtown) über <code>/best-time-to-visit</code>.</span></div>
</section>

<section>
 <div class="sec-head">
  <div><div class="eyebrow">Ebene 1 · weitere Seiten</div><h2>Typ-Seiten &amp; App-Ansichten / Hubs / statische Seiten</h2></div>
  <div class="note">Einmalig gemessen (nicht stadtabhängig serverseitig). <span class="tag warn">Redirect</span> = 307-Locale-Weiterleitung → hier ist nur der Redirect-Hop erfasst; die Zielseite rendert gesund ~10–30 ms.</div>
 </div>
 <div class="grid2">
  <div><div style="font-family:var(--mono);font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin:0 2px 8px">Typ-spezifische SEO-Seiten</div>
   <div class="tbl-wrap"><table><thead><tr><th>Seite</th><th>Kalt</th><th>Warm</th><th>HTTP</th></tr></thead><tbody>{rows_type}</tbody></table></div></div>
  <div><div style="font-family:var(--mono);font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin:0 2px 8px">App-Ansichten · Hubs · statisch</div>
   <div class="tbl-wrap"><table><thead><tr><th>Seite</th><th>Kalt</th><th>Warm</th><th>HTTP</th></tr></thead><tbody>{rows_static}</tbody></table></div></div>
 </div>
 <div class="legend"><span>Die interaktiven Ansichten (<code>/hourly</code>, <code>/severe</code>, <code>/aviation</code>, <code>/map</code>, <code>/pro</code>, <code>/copilot</code>) sind client-gated: das SSR-Skelett kommt in ~6–25 ms, die eigentlichen Daten holt der Client danach über die oben gemessenen Java-Endpunkte.</span></div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Empfehlungen</div><h2>Was die Zahlen nahelegen</h2></div></div>
 <ul class="rec">
  <li><span class="p hi">Hoch</span><div><b><code>/best-time-to-visit</code> cachen &amp; entkoppeln.</b> Einziger echter Ausreißer (bis 30 s kalt). Die Klimatologie vorberechnen/als ISR mit langem <code>revalidate</code> materialisieren und den synchronen Upstream-Hop aus dem Render-Pfad nehmen.</div></li>
  <li><span class="p hi">Hoch</span><div><b>SSR-Fetch-Timeout deutlich senken.</b> 30-s-Hänger blockieren den Next-Prozess bis zur Unempfänglichkeit. Ein Timeout von 3–5 s auf serverseitige Open-Meteo-Fetches + Fallback verhindert die Container-Sättigung (nginx-504).</div></li>
  <li><span class="p md">Mittel</span><div><b>Frontend-Nebenläufigkeit begrenzen / Circuit-Breaker.</b> Java &amp; DB skalieren sauber; der Next-Tier ist der Engpass. Concurrency-Limit pro Prozess + horizontales Scaling (<code>--scale frontend=N</code>) für Lastspitzen.</div></li>
  <li><span class="p md">Mittel</span><div><b>Wetterseite (~320 ms kalt, 226 KB) optimieren.</b> Größte „normale" Seite. HTML-Payload prüfen (Streaming/kleinere ISR-Fragmente); Forecast serverseitig parallel zu Resolve statt sequenziell holen.</div></li>
  <li><span class="p lo">Niedrig</span><div><b>Warm-Pfad ist bereits erstklassig</b> (~11 ms, ISR). Cache-Hit-Rate hoch halten: beliebte Städte per Cron vorwärmen, damit auch Erstbesucher kleiner Orte selten den Kaltpfad sehen.</div></li>
 </ul>
</section>

<section>
 <div class="eyebrow" style="margin-bottom:10px">Methodik</div>
 <div class="method">
  <div class="row"><span>Umgebung</span><span>Lokaler Produktions-Stack (Prod-Images) über nginx-Proxy · HTTP-Loopback <code>127.0.0.1:8081</code>. Java gesund, Postgres warm.</span></div>
  <div class="row"><span>Ebenen</span><span><b>SSR:</b> curl auf Seiten-Route (TTFB = Render, total = +Transfer). <b>Java:</b> curl <code>/api/v1/*</code> über Proxy. <b>DB:</b> <code>psql \\timing</code> direkt gegen Postgres (server-berichtete ms).</span></div>
  <div class="row"><span>Kalt/Warm</span><span>Der Full-Route-Cache ist pfad-basiert, Java cached pro Koordinate. <b>Kalt</b> = erster Treffer (Cache-Miss, volle Kette). <b>Warm</b> = Median von 3 Folge-Treffern.</span></div>
  <div class="row"><span>Städte</span><span>London·München·Kiruna (EU) · Tokyo·Chiang&nbsp;Mai·Hoi&nbsp;An (AS) · Los&nbsp;Angeles·Austin·Sedona (NA) · São&nbsp;Paulo·Rosario·El&nbsp;Calafate (SA) · Cairo·Casablanca·Chebba (AF) · Sydney·Geelong·Arrowtown (OC).</span></div>
  <div class="row"><span>Vorbehalt</span><span>Absolutzahlen von der Hardware dieser Maschine; Verhältnisse (warm≪kalt, Ebene-Anteile, Ausreißer) sind übertragbar. 3 vorab geprüfte Städte hatten warmen Cache → deren „kalt" ist warm.</span></div>
 </div>
</section>

<footer>SkyCast · Produktions-Latenzaudit · Ebenen: Next.js 16 SSR · Spring-Boot-Java · Postgres 17 · gemessen über nginx-Proxy</footer>
</div>

<script>
(function(){{
 // proportional bars per column, scaled to column max (excluding extreme outliers via 95th ref)
 var tbls=document.querySelectorAll('table');
 tbls.forEach(function(t){{
  var cols={{}};
  t.querySelectorAll('td.num[data-v]').forEach(function(td){{
   var idx=td.cellIndex, v=parseFloat(td.getAttribute('data-v'));
   if(isNaN(v))return; (cols[idx]=cols[idx]||[]).push(v);
  }});
  var refs={{}};
  Object.keys(cols).forEach(function(k){{
   var a=cols[k].slice().sort(function(x,y){{return x-y}});
   // reference = 90th percentile so one 30s outlier doesn't flatten the rest
   refs[k]=a[Math.min(a.length-1,Math.floor(0.9*(a.length-1)))]||1;
  }});
  t.querySelectorAll('td.num[data-v]').forEach(function(td){{
   var v=parseFloat(td.getAttribute('data-v')); if(isNaN(v))return;
   var r=refs[td.cellIndex]||1, w=Math.max(3,Math.min(100,v/r*100));
   var i=td.querySelector('i'); if(i)i.style.setProperty('--w',w.toFixed(1)+'%');
  }});
 }});
}})();
</script>
"""
open(os.path.join(SP,'report.html'),'w',encoding='utf-8').write(HTML)
print("wrote report.html",len(HTML),"bytes")
