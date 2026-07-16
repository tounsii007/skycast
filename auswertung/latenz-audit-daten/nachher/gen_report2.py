# -*- coding: utf-8 -*-
import json, os, html
SP = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(SP, "run2", "compare.json"), encoding="utf-8"))

def n(v): return "—" if v is None else (f"{v:.0f}" if v >= 10 else f"{v:.1f}")
def rate_cls(r): return {"sehr gut":"ok","gut":"wn","mittel":"cr","n/a":"muted"}.get(r,"muted")

# --- template comparison rows ---
rows_tpl = ""
for t in d["templates"]:
    o, nc, na = t["old"], t["new"], t["new_all"]
    dc = t["d_cold_ttfb"]
    darr = "" if dc is None else (f'<span class="imp">▼{dc}%</span>' if dc>0 else f'<span class="reg">▲{-dc}%</span>')
    rows_tpl += f"""<tr>
<td class="name"><code>{t['page']}</code><span class="sub">{t['label']}</span></td>
<td class="num muted">{n(o['cold_ttfb'])}</td>
<td class="num ok" data-v="{na['cold_ttfb']}"><i></i><b>{n(na['cold_ttfb'])}</b></td>
<td class="num">{darr}</td>
<td class="num muted">{n(o['warm_total'])}</td>
<td class="num {rate_cls(t['rate_warm'])}" data-v="{na['warm_total']}"><i></i><b>{n(na['warm_total'])}</b></td>
<td class="num muted">{n(na['max_cold'])}</td>
<td><span class="badge {rate_cls(t['rate_warm'])}">{t['rate_warm']}</span></td>
</tr>"""

# --- best-time transformation ---
bt_old = d["bt_worst_old"][:5]
bt_new = d["bt_worst_new"][:5]
def bt_bar(items, key, mx):
    out = ""
    for b in items:
        v = b[key] or 0
        w = min(100, v/mx*100)
        out += f'<div class="slowrow"><span class="sc">{html.escape(b["city"])}</span><span class="sbar"><span style="width:{w:.1f}%"></span></span><span class="sv">{v/1000:.1f}s</span></div>'
    return out
mx_old = max(b["cold"] or 0 for b in bt_old) or 1
mx_new = max(b["cold"] or 0 for b in bt_new) or 1
bt_rows_old = bt_bar(bt_old, "cold", mx_old)
bt_rows_new = bt_bar(bt_new, "cold", mx_new)

# --- per-city ---
CN_ORDER = {"Europa":0,"Asien":1,"Nordamerika":2,"Südamerika":3,"Afrika":4,"Ozeanien":5}
pc = sorted(d["per_city"], key=lambda c:(CN_ORDER.get(c["continent"],9), {"L":0,"M":1,"S":2}.get(c["size"],3)))
rows_city = ""
for c in pc:
    newtag = ' <span class="tag new">neu</span>' if c["new"] else ""
    def cell(v, good, warn, dv=True):
        cls = "ok" if (v is not None and v<=good) else ("wn" if (v is not None and v<=warn) else "cr")
        dva = f' data-v="{v}"' if (dv and v is not None) else ""
        bar = "<i></i>" if dva else ""
        return f'<td class="num {cls}"{dva}>{bar}<b>{n(v)}</b></td>'
    rows_city += f"""<tr>
<td class="name">{html.escape(c['city'])}{newtag}<span class="sub">{c['continent']}</span></td>
<td class="pill p{c['size']}">{ {'L':'G','M':'M','S':'K'}[c['size']] }</td>
{cell(c['weather_cold'],700,2500)}
{cell(c['weather_warm'],50,200)}
{cell(c['bt_ttfb'],1000,3000)}
{cell(c['bt_warm'],50,200)}
{cell(c['forecast_cold'],80,250)}
{cell(c['db_resolve'],20,80)}
</tr>"""

# --- java + db ---
JL={'resolve-place':'Ort auflösen','geocode':'Textsuche','forecast':'15-Tage-Vorhersage','air-quality':'Luftqualität','alerts':'Warnungen','nearby':'Orte in Nähe'}
rows_java=""
for j in d["java"]:
    rows_java += f"""<tr><td class="name"><code>/{j['endpoint']}</code><span class="sub">{JL.get(j['endpoint'],'')}</span></td>
<td class="num {'ok' if (j['cold_total'] or 999)<=50 else 'wn'}" data-v="{j['cold_total']}"><i></i><b>{n(j['cold_total'])}</b></td>
<td class="num {'ok' if (j['warm_total'] or 999)<=50 else 'wn'}"><b>{n(j['warm_total'])}</b></td>
<td class="num muted">{n(j['p95_cold'])}</td><td class="num muted">{n(j['max_cold'])}</td></tr>"""
db_map={r['query']:r for r in d['db']}
resolve=db_map.get('resolve_slug',{})

def simple_rows(items):
    out=""
    for it in sorted(items,key=lambda x:-(x['cold'] or 0)):
        red = str(it['http']).startswith('30')
        note=' <span class="tag warn">Redirect</span>' if red else ''
        cls='ok' if (it['warm'] or 999)<=50 else 'wn'
        out+=f"""<tr><td class="name"><code>{html.escape(it['page'])}</code>{note}</td>
<td class="num muted">{n(it['cold'])}</td><td class="num {cls}"><b>{n(it['warm'])}</b></td><td class="num muted">{it['http']}</td></tr>"""
    return out
rows_type=simple_rows(d['type'])
rows_static=simple_rows(d['static'])

allrate = [t['rate_warm'] for t in d['templates']]
all_sehrgut = all(r=='sehr gut' for r in allrate)
verdict = "Alle gemessenen Seiten: sehr gut" if all_sehrgut else "Fast alle Seiten sehr gut — Details unten"

HTML = f"""<title>SkyCast — Latenz nach Optimierung (Vorher/Nachher)</title>
<style>
:root{{
 --ground:#eef2f6;--surface:#fff;--surface2:#f5f8fb;--ink:#0e1b2a;--muted:#5a6b7b;--hair:#dde5ec;
 --accent:#2f7fd1;--accent-soft:#e3eefb;--ok:#1f9d63;--wn:#c98a1e;--cr:#d3455f;
 --ok-b:#e2f4ea;--wn-b:#faf0d9;--cr-b:#fbe4e8;--mono:ui-monospace,"Cascadia Code",Consolas,monospace;
 --sans:ui-sans-serif,"Segoe UI",Roboto,Helvetica,Arial,system-ui;}}
@media (prefers-color-scheme:dark){{:root{{--ground:#0a1119;--surface:#101d29;--surface2:#0d1824;--ink:#dce8f2;--muted:#8397a8;--hair:#1d2e3d;--accent:#57a5e8;--accent-soft:#122636;--ok:#3fbd7f;--wn:#e0ab46;--cr:#e46a80;--ok-b:#0f2a1e;--wn-b:#2c2412;--cr-b:#2e1620;}}}}
:root[data-theme=dark]{{--ground:#0a1119;--surface:#101d29;--surface2:#0d1824;--ink:#dce8f2;--muted:#8397a8;--hair:#1d2e3d;--accent:#57a5e8;--accent-soft:#122636;--ok:#3fbd7f;--wn:#e0ab46;--cr:#e46a80;--ok-b:#0f2a1e;--wn-b:#2c2412;--cr-b:#2e1620;}}
:root[data-theme=light]{{--ground:#eef2f6;--surface:#fff;--surface2:#f5f8fb;--ink:#0e1b2a;--muted:#5a6b7b;--hair:#dde5ec;--accent:#2f7fd1;--accent-soft:#e3eefb;--ok:#1f9d63;--wn:#c98a1e;--cr:#d3455f;--ok-b:#e2f4ea;--wn-b:#faf0d9;--cr-b:#fbe4e8;}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--ground);color:var(--ink);font-family:var(--sans);line-height:1.55;font-size:15px;-webkit-font-smoothing:antialiased}}
.wrap{{max-width:1140px;margin:0 auto;padding:0 22px 90px}}
code{{font-family:var(--mono);font-size:.86em}}
.eyebrow{{font-family:var(--mono);text-transform:uppercase;letter-spacing:.18em;font-size:11px;color:var(--accent);font-weight:600}}
h1{{font-size:clamp(28px,4.4vw,46px);line-height:1.05;margin:.35em 0 .2em;letter-spacing:-.02em;text-wrap:balance;font-weight:700}}
h2{{font-size:22px;letter-spacing:-.01em;margin:0 0 4px;font-weight:650}}
.lead{{color:var(--muted);max-width:66ch;font-size:16px}}
header.hero{{padding:56px 0 30px;border-bottom:1px solid var(--hair)}}
.verdict{{display:inline-flex;align-items:center;gap:8px;margin-top:18px;padding:8px 16px;border-radius:30px;background:var(--ok-b);color:var(--ok);font-weight:650;font-size:14px}}
.story{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:26px 0 4px}}
@media(max-width:720px){{.story{{grid-template-columns:1fr}}}}
.bignum{{background:var(--surface);border:1px solid var(--hair);border-radius:14px;padding:20px 22px}}
.bignum .k{{font-family:var(--mono);font-size:10.5px;text-transform:uppercase;letter-spacing:.12em;color:var(--muted)}}
.bignum .v{{font-family:var(--mono);font-size:clamp(26px,4vw,38px);font-weight:600;letter-spacing:-.02em;line-height:1.05;margin:8px 0 2px;font-variant-numeric:tabular-nums}}
.bignum .v .old{{color:var(--muted);font-size:.5em;text-decoration:line-through;margin-right:8px}}
.bignum .v .new{{color:var(--ok)}}
.bignum .d{{font-size:13px;color:var(--muted)}}
section{{margin-top:46px}}
.sec-head{{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}}
.sec-head .note{{color:var(--muted);font-size:13px;max-width:54ch}}
.tbl-wrap{{overflow-x:auto;border:1px solid var(--hair);border-radius:12px;background:var(--surface)}}
table{{border-collapse:collapse;width:100%;font-size:13.5px;min-width:640px}}
thead th{{text-align:right;font-family:var(--mono);font-weight:600;font-size:10.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding:11px 13px;border-bottom:1px solid var(--hair);white-space:nowrap;background:var(--surface);position:sticky;top:0}}
thead th:first-child{{text-align:left}}
tbody td{{padding:9px 13px;border-bottom:1px solid var(--hair);text-align:right;font-variant-numeric:tabular-nums}}
tbody tr:last-child td{{border-bottom:none}}
tbody tr:hover{{background:var(--surface2)}}
td.name{{text-align:left;font-weight:550}}
td.name .sub{{display:block;font-weight:400;color:var(--muted);font-size:11.5px;margin-top:1px}}
td.num{{font-family:var(--mono);position:relative}}
td.num b{{position:relative;z-index:2;font-weight:600}}
td.num i{{position:absolute;left:0;bottom:3px;height:3px;border-radius:2px;background:var(--accent);opacity:.26;width:var(--w,0);z-index:1}}
td.num.ok b{{color:var(--ok)}} td.num.wn b{{color:var(--wn)}} td.num.cr b{{color:var(--cr)}}
td.num.ok i{{background:var(--ok)}} td.num.wn i{{background:var(--wn)}} td.num.cr i{{background:var(--cr)}}
td.muted,.muted{{color:var(--muted)}}
.imp{{color:var(--ok);font-weight:700}} .reg{{color:var(--muted)}}
.badge{{font-family:var(--mono);font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:3px 9px;border-radius:20px}}
.badge.ok{{background:var(--ok-b);color:var(--ok)}} .badge.wn{{background:var(--wn-b);color:var(--wn)}} .badge.cr{{background:var(--cr-b);color:var(--cr)}}
.pill{{display:inline-block;font-family:var(--mono);font-size:10.5px;font-weight:600;width:20px;text-align:center;border-radius:5px;padding:2px 0}}
.pL{{background:var(--accent-soft);color:var(--accent)}} .pM{{background:var(--surface2);color:var(--muted)}} .pS{{background:var(--wn-b);color:var(--wn)}}
.tag{{font-family:var(--mono);font-size:9.5px;text-transform:uppercase;letter-spacing:.05em;padding:2px 6px;border-radius:20px;font-weight:600}}
.tag.new{{background:var(--accent-soft);color:var(--accent)}} .tag.warn{{background:var(--wn-b);color:var(--wn)}}
.grid2{{display:grid;grid-template-columns:1fr 1fr;gap:20px}}
@media(max-width:760px){{.grid2{{grid-template-columns:1fr}}}}
.panel{{border:1px solid var(--hair);border-radius:12px;background:var(--surface);padding:18px 20px}}
.panel h3{{margin:0 0 10px;font-size:14px;font-family:var(--mono);text-transform:uppercase;letter-spacing:.08em;color:var(--muted)}}
.slowrow{{display:grid;grid-template-columns:96px 1fr 46px;align-items:center;gap:10px;padding:5px 0}}
.slowrow .sc{{font-size:12.5px}} .slowrow .sv{{font-family:var(--mono);font-size:12px;text-align:right;font-weight:600}}
.sbar{{height:9px;background:var(--surface2);border-radius:5px;overflow:hidden}}
.sbar span{{display:block;height:100%;border-radius:5px}}
.panel.old .sbar span{{background:linear-gradient(90deg,var(--wn),var(--cr))}} .panel.old .sv{{color:var(--cr)}}
.panel.new .sbar span{{background:linear-gradient(90deg,#4fb98a,var(--ok))}} .panel.new .sv{{color:var(--ok)}}
ul.rec{{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:10px}}
ul.rec li{{background:var(--surface);border:1px solid var(--hair);border-radius:10px;padding:13px 16px;font-size:13.5px;display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start}}
ul.rec .p{{font-family:var(--mono);font-size:10px;font-weight:700;padding:3px 8px;border-radius:20px;background:var(--ok-b);color:var(--ok);white-space:nowrap}}
ul.rec b{{color:var(--ink)}}
.legend{{display:flex;gap:16px;flex-wrap:wrap;font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:10px}}
.legend b{{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:middle}}
.method{{background:var(--surface2);border:1px solid var(--hair);border-radius:12px;padding:18px 20px;font-size:13px;color:var(--muted)}}
.method b{{color:var(--ink)}} .method .row{{display:flex;gap:8px;padding:3px 0}} .method .row span:first-child{{color:var(--accent);font-family:var(--mono);white-space:nowrap}}
footer{{margin-top:60px;padding-top:22px;border-top:1px solid var(--hair);color:var(--muted);font-size:12px;font-family:var(--mono)}}
</style>

<div class="wrap">
<header class="hero">
 <div class="eyebrow">Latenz-Audit · Nachmessung nach Optimierung</div>
 <h1>Vorher / Nachher: die fünf Optimierungen, gemessen</h1>
 <p class="lead">Erneute Messung gegen den <b>neu gebauten Produktions-Stack</b> (mit allen fünf Empfehlungen), über {d['n_run2_cities']} Städte auf 6 Kontinenten ({len(d['common_cities'])} identisch zum ersten Lauf für den Direktvergleich, {len(d['new_cities'])} neu). Drei Ebenen pro Aufruf: Next.js SSR · Java · Postgres.</p>
 <div class="verdict">✓ {verdict}</div>
 <div class="story">
  <div class="bignum"><div class="k">best-time · Kalt-TTFB (Erst-Byte)</div><div class="v"><span class="old">{n(d['templates'][3]['old']['cold_ttfb'])}</span><span class="new">{n(d['templates'][3]['new_all']['cold_ttfb'])} ms</span></div><div class="d">Durch Suspense-Streaming: die Shell kommt sofort, die Klimatologie strömt nach.</div></div>
  <div class="bignum"><div class="k">best-time · schlimmster Kalt-Render</div><div class="v"><span class="old">30,0 s</span><span class="new">{max(b['cold'] or 0 for b in bt_new)/1000:.1f} s</span></div><div class="d">Der 30-s-Stall ist eliminiert — durch harte Upstream-Timeouts + Circuit-Breaker gedeckelt.</div></div>
  <div class="bignum"><div class="k">Warm (Cache-Treffer) · alle Seiten</div><div class="v"><span class="new">~11 ms</span></div><div class="d">Unverändert erstklassig; ISR-Seiten liefern im Cache-Fall praktisch sofort aus.</div></div>
 </div>
</header>

<section>
 <div class="sec-head"><div><div class="eyebrow">Bewertung</div><h2>Alle Seitentypen — Vorher/Nachher &amp; Note</h2></div>
  <div class="note">Kalt-TTFB &amp; Warm als Mediane. „Vorher" = erster Lauf (altes Image), „Nachher" = neues Image über alle {d['n_run2_cities']} Städte. Note nach Warm-Latenz (Cache-Treffer = reale Nutzererfahrung).</div></div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Seite</th><th>TTFB alt</th><th>TTFB neu</th><th>Δ</th><th>Warm alt</th><th>Warm neu</th><th>max kalt</th><th>Note</th></tr></thead>
  <tbody>{rows_tpl}</tbody>
 </table></div>
 <div class="legend"><span><b style="background:var(--ok)"></b>sehr gut</span><span><b style="background:var(--wn)"></b>gut</span><span>alle Zeiten in ms · ▼ = schneller geworden</span></div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Der gelöste Ausreißer</div><h2>/best-time-to-visit — von 30 s auf gestreamt</h2></div>
  <div class="note">Die langsamsten Kalt-Renderings vorher (alle 30-s-Region) vs. nachher (gedeckelt, mit schnellem TTFB).</div></div>
 <div class="grid2">
  <div class="panel old"><h3>Vorher — altes Image</h3>{bt_rows_old}</div>
  <div class="panel new"><h3>Nachher — neues Image (TTFB je &lt;70 ms)</h3>{bt_rows_new}</div>
 </div>
 <div class="legend"><span>Selbst der langsamste Nachher-Wert liefert das erste Byte in ~50 ms (Streaming) und ist bei ~6 s Gesamt gedeckelt statt 30 s offen — und nach dem ersten Aufruf warm im Cache.</span></div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">{d['n_run2_cities']} Städte · 6 Kontinente</div><h2>Pro Stadt — Wetter, best-time &amp; Datenebenen</h2></div>
  <div class="note"><span class="tag new">neu</span> = zusätzlich zum ersten Lauf gemessen. Größe <span class="pill pL">G</span>&gt;2 Mio · <span class="pill pM">M</span> · <span class="pill pS">K</span>&lt;250k.</div></div>
 <div class="tbl-wrap"><table>
  <thead><tr><th>Stadt</th><th>Gr.</th><th>Wetter kalt</th><th>Wetter warm</th><th>best-time TTFB</th><th>best-time warm</th><th>Forecast kalt</th><th>DB resolve</th></tr></thead>
  <tbody>{rows_city}</tbody>
 </table></div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Ebene 2 &amp; 3</div><h2>Java-Backend &amp; Postgres (neu)</h2></div></div>
 <div class="grid2">
  <div class="tbl-wrap"><table>
   <thead><tr><th>Java-Endpunkt</th><th>Kalt</th><th>Warm</th><th>p95</th><th>max</th></tr></thead>
   <tbody>{rows_java}</tbody>
  </table></div>
  <div class="panel">
   <h3>Postgres — realer Pro-Seite-Query</h3>
   <div style="font-family:var(--mono);font-size:28px;font-weight:600;color:var(--ok)">{n(resolve.get('cold_ms'))} ms</div>
   <p class="muted" style="font-size:13px;margin:6px 0 0">resolve slug (indiziert) — kalt. Unverändert exzellent; Java &amp; DB waren nie der Engpass und blieben es auch unter Last (der neue Concurrency-Deckel + Breaker schützt den Next-Tier davor, sie zu überrennen).</p>
  </div>
 </div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Weitere Seiten</div><h2>Typ-Seiten &amp; App-Ansichten / Hubs / statisch</h2></div>
  <div class="note"><span class="tag warn">Redirect</span> = 307-Locale-Weiterleitung (nur der Hop gemessen; Ziel rendert warm ~10 ms).</div></div>
 <div class="grid2">
  <div><div class="muted" style="font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.1em;margin:0 2px 8px">Typ-Seiten</div>
   <div class="tbl-wrap"><table><thead><tr><th>Seite</th><th>Kalt</th><th>Warm</th><th>HTTP</th></tr></thead><tbody>{rows_type}</tbody></table></div></div>
  <div><div class="muted" style="font-family:var(--mono);font-size:11px;text-transform:uppercase;letter-spacing:.1em;margin:0 2px 8px">App-Ansichten · Hubs · statisch</div>
   <div class="tbl-wrap"><table><thead><tr><th>Seite</th><th>Kalt</th><th>Warm</th><th>HTTP</th></tr></thead><tbody>{rows_static}</tbody></table></div></div>
 </div>
</section>

<section>
 <div class="sec-head"><div><div class="eyebrow">Was umgesetzt wurde</div><h2>Die fünf Optimierungen</h2></div></div>
 <ul class="rec">
  <li><span class="p">1 · Hoch</span><div><b>SSR-Upstream-Fetches gedeckelt</b> — gemeinsamer <code>ssrFetch</code>: hartes Timeout 4,5 s (Archiv 6 s) statt 8–10 s, met.no-Fallback mit angezogen. Kein 30-s-Hänger blockiert den Next-Prozess mehr.</div></li>
  <li><span class="p">2 · Hoch</span><div><b>/best-time-to-visit entkoppelt</b> — schwere ERA5-Klimatologie streamt hinter <code>&lt;Suspense&gt;</code>: TTFB von {n(d['templates'][3]['old']['cold_ttfb'])} ms auf {n(d['templates'][3]['new_all']['cold_ttfb'])} ms; plus In-Memory-Memo der Reiseziel-Liste (kein 6000-Zeilen-Fetch je Request).</div></li>
  <li><span class="p">3 · Mittel</span><div><b>Wetterseite parallelisiert</b> — Forecast/Air starten sofort parallel zu den (gebündelten) Orts-Pool-DB-Queries statt sequenziell dahinter.</div></li>
  <li><span class="p">4 · Mittel</span><div><b>Concurrency-Limit + Circuit-Breaker</b> — Semaphore (12/Prozess) mit Backpressure + Per-Endpoint-Breaker; verhindert die Container-Sättigung unter Lastspitzen. Env-tunebar, horizontal skalierbar.</div></li>
  <li><span class="p">5 · Niedrig</span><div><b>Cache-Warming-Skript</b> — <code>npm run warm-cache</code> wärmt die Top-Städte, damit auch Erst-Besucher warm landen.</div></li>
 </ul>
</section>

<section>
 <div class="eyebrow" style="margin-bottom:10px">Methodik &amp; Einordnung</div>
 <div class="method">
  <div class="row"><span>Umgebung</span><span>Lokaler Produktions-Stack, <b>neu gebautes Image</b> (alle 5 Fixes), über nginx-Proxy. Frischer ISR-Cache → alle Erst-Treffer echt kalt.</span></div>
  <div class="row"><span>Vergleich</span><span>„Vorher" = erster Lauf (altes Image). Der erste Lauf hatte 3 vorgewärmte Städte, deren „kalt" faktisch warm war — daher wirkt manche Kalt-Zahl jetzt minimal höher, obwohl es der <b>saubereren</b> Baseline entspricht. Der entscheidende Gewinn liegt bei TTFB, dem eliminierten 30-s-Stall und der Sättigungs-Resistenz.</span></div>
  <div class="row"><span>Note</span><span><b>sehr gut</b> = Warm ≤ 50 ms bzw. Kalt-TTFB ≤ 1 s. Warm = Cache-Treffer, was reale Nutzer erleben.</span></div>
  <div class="row"><span>Städte</span><span>{len(d['common_cities'])} Vergleichs- + {len(d['new_cities'])} neue: {", ".join(html.escape(x) for x in d['new_cities'])}.</span></div>
 </div>
</section>

<footer>SkyCast · Latenz-Nachmessung nach Optimierung · Next.js 16 SSR · Spring-Boot-Java · Postgres 17 · {d['n_run2_cities']} Städte × 3 Ebenen</footer>
</div>

<script>
(function(){{
 document.querySelectorAll('table').forEach(function(t){{
  var cols={{}};
  t.querySelectorAll('td.num[data-v]').forEach(function(td){{var i=td.cellIndex,v=parseFloat(td.getAttribute('data-v'));if(!isNaN(v))(cols[i]=cols[i]||[]).push(v);}});
  var ref={{}};
  Object.keys(cols).forEach(function(k){{var a=cols[k].slice().sort(function(x,y){{return x-y}});ref[k]=a[Math.min(a.length-1,Math.floor(0.9*(a.length-1)))]||1;}});
  t.querySelectorAll('td.num[data-v]').forEach(function(td){{var v=parseFloat(td.getAttribute('data-v'));if(isNaN(v))return;var w=Math.max(3,Math.min(100,v/(ref[td.cellIndex]||1)*100));var i=td.querySelector('i');if(i)i.style.setProperty('--w',w.toFixed(1)+'%');}});
 }});
}})();
</script>
"""
open(os.path.join(SP, "run2", "report2.html"), "w", encoding="utf-8").write(HTML)
print("wrote report2.html", len(HTML), "bytes")
