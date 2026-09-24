#!/usr/bin/env python3
"""Google UND Bing Stunde fuer Stunde nebeneinander (Berliner Zeit), ASN-verifiziert.

    python3 deploy/searchcrawl-hourly.py <startUTC> <endUTC> <out.json> <access-log…>

Beispiel — gestern und heute als Berliner Kalendertage (Serveruhr laeuft UTC, Berlin = UTC+2):

    python3 /opt/weathervio/deploy/searchcrawl-hourly.py 2026-09-22T22:00:00 2026-09-24T22:00:00 \\
        /tmp/searchcrawl.json \\
        /opt/weathervio/logs/nginx/access-2026-09-22.log \\
        /opt/weathervio/logs/nginx/access-2026-09-23.log \\
        /opt/weathervio/logs/nginx/access-2026-09-24.log

Aufbau und Zaehlweise wie deploy/gcrawl-hourly.py — die zwei Regeln, die den Unterschied
zwischen einer Zahl und einer BRAUCHBAREN Zahl machen, gelten hier genauso:

  • ASN-Filter statt User-Agent: ein Googlebot-UA aus einem fremden Netz ist gefaelscht und
    wird ausgeschlossen (Google = ASN-Organisation "google", Bing = AS8075 Microsoft).
    Ohne diesen Filter war der Unterschied am 27.08.2026 ein Faktor 3.
  • Eine RSC-Prefetch-Antwort (<2000 Bytes) ist KEIN Seitenaufruf, sondern ein eigener Posten.

Der Unterschied zu gcrawl-hourly.py ist allein, dass beide Suchmaschinen in EINER Tabelle
stehen: die Frage "wer hat wann gecrawlt" beantwortet sich nur im Nebeneinander.
"""
import sys, re, json, maxminddb
from collections import defaultdict, Counter
from datetime import datetime, timedelta
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log  # gepackte Tageslogs transparent lesen (deploy/logs-retain.sh)

START, END, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FILES = sys.argv[4:]
adb = maxminddb.open_database("/opt/weathervio/geoip/dbip-asn.mmdb")

ua_re = re.compile(r'agent="([^"]*)"')
uri_re = re.compile(r'"([A-Z]+)\s+(\S+)\s+HTTP')
status_re = re.compile(r'\bstatus=(\d+)')
rt_re = re.compile(r'\brt=([0-9.]+)')
bytes_re = re.compile(r'\bbytes=(\d+)')

goog_re = re.compile(r'Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Google-Extended|FeedFetcher-Google|APIs-Google|Mediapartners-Google', re.I)
bing_re = re.compile(r'bingbot|BingPreview|adidxbot|MicrosoftPreview', re.I)

GOOG_KIND = [('Googlebot-Image', r'Googlebot-Image'), ('Googlebot-Video', r'Googlebot-Video'),
             ('AdsBot-Google-Mobile', r'AdsBot-Google-Mobile'), ('AdsBot-Google', r'AdsBot-Google'),
             ('Google-InspectionTool', r'Google-InspectionTool'), ('GoogleOther', r'GoogleOther'),
             ('Storebot-Google', r'Storebot-Google'), ('Google-Extended', r'Google-Extended'),
             ('Googlebot Smartphone', r'Android.*Googlebot'), ('Googlebot Desktop', r'Googlebot')]
BING_KIND = [('adidxbot', r'adidxbot'), ('BingPreview', r'BingPreview|MicrosoftPreview'),
             # Bings Mobil-UA wechselt die Geraetefiktion (iPhone, Nexus, zuletzt nur noch
             # "Mobile Safari") — deshalb breiter als Googles reines `Android.*Googlebot`.
             ('bingbot Smartphone', r'(Android|iPhone|iPad|Mobile).*bingbot'), ('bingbot Desktop', r'bingbot')]
GOOG_KIND = [(n, re.compile(p, re.I)) for n, p in GOOG_KIND]
BING_KIND = [(n, re.compile(p, re.I)) for n, p in BING_KIND]
STATIC = re.compile(r'\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|txt|webmanifest)$', re.I)


def kind_of(engine, ua):
    for n, p in (GOOG_KIND if engine == "google" else BING_KIND):
        if p.search(ua):
            return n
    return f"{engine} (sonstige)"


def berlin_hour(ts):
    """Serveruhr ist UTC, Berlin = UTC+2 (Sommerzeit). Ueber datetime, damit auch ein Fenster
    ueber den Monatswechsel kein '2026-09-31' erzeugt."""
    d = datetime.strptime(ts[:19], "%Y-%m-%dT%H:%M:%S") + timedelta(hours=2)
    return d.strftime("%Y-%m-%d %H")


rows = []
fake = Counter()
ipcache = {}
for path in FILES:
    try:
        f = open_log(path, "rb")
    except FileNotFoundError:
        continue
    with f:
        for raw in f:
            line = raw.decode("utf-8", "replace")
            ts = line[:19]
            if ts < START or ts >= END:
                continue
            m = ua_re.search(line)
            if not m:
                continue
            ua = m.group(1)
            if goog_re.search(ua):
                engine = "google"
            elif bing_re.search(ua):
                engine = "bing"
            else:
                continue
            parts = line.split(" ", 2)
            if len(parts) < 2:
                continue
            ip = parts[1]
            if ip not in ipcache:
                a = adb.get(ip) or {}
                ipcache[ip] = ((a.get("autonomous_system_organization") or "").lower(),
                               a.get("autonomous_system_number"))
            org, asn = ipcache[ip]
            ok = ("google" in org) if engine == "google" else (asn == 8075 or "microsoft" in org)
            if not ok:
                fake[engine] += 1
                continue
            u = uri_re.search(line)
            uri = u.group(2).split("?")[0] if u else ""
            st = status_re.search(line)
            st = st.group(1) if st else "?"
            b = bytes_re.search(line)
            nbytes = int(b.group(1)) if b else 0
            r = rt_re.search(line)
            rt = float(r.group(1)) if r else 0.0
            rows.append((engine, ts, uri, st, rt, ua, nbytes))


def is_asset(uri):
    return uri.startswith(("/_next/", "/api/", "/og/")) or bool(STATIC.search(uri))


def family(uri):
    segs = [s for s in uri.split("/") if s]
    if not segs:
        return "(Startseite)"
    if segs[0].startswith("sitemap") or segs[0] in ("robots.txt", "llms.txt"):
        return "(Sitemap/robots)"
    if len(segs[0]) == 2 and segs[0].isalpha():
        return ("/" + segs[1]) if len(segs) > 1 else "(Startseite)"
    return "/" + segs[0]


def bucket():
    return {"req": 0, "pages": 0, "prefetch": 0, "assets": 0, "slow": 0,
            "kinds": Counter(), "fams": Counter(), "urls": Counter(), "status": Counter()}


hours = defaultdict(lambda: {"google": bucket(), "bing": bucket()})
for engine, ts, uri, st, rt, ua, nbytes in rows:
    h = hours[berlin_hour(ts)][engine]
    h["req"] += 1
    h["kinds"][kind_of(engine, ua)] += 1
    h["status"][st] += 1
    if rt >= 3:
        h["slow"] += 1
    if is_asset(uri):
        h["assets"] += 1
        continue
    if nbytes and nbytes < 2000:
        h["prefetch"] += 1
        continue
    h["pages"] += 1
    h["fams"][family(uri)] += 1
    h["urls"][uri] += 1


def dump(d):
    return {"req": d["req"], "pages": d["pages"], "prefetch": d["prefetch"], "assets": d["assets"],
            "uniq": len(d["urls"]), "slow": d["slow"], "kinds": d["kinds"].most_common(),
            "fams": d["fams"].most_common(), "status": d["status"].most_common(),
            "urls": sorted(d["urls"].items(), key=lambda kv: (-kv[1], kv[0]))}


out = [{"hour": hh, "google": dump(hours[hh]["google"]), "bing": dump(hours[hh]["bing"])}
       for hh in sorted(hours)]
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"fake_excluded": dict(fake), "hours": out}, f, ensure_ascii=False)

print(f"gefaelschte UAs ausgeschlossen — Google: {fake['google']}, Bing: {fake['bing']}")
print(f"{'Stunde (Berlin)':<17}{'G:Anfr':>8}{'G:Seit':>8}{'G:uniq':>8}{'G:Asset':>9}   "
      f"{'B:Anfr':>8}{'B:Seit':>8}{'B:uniq':>8}{'B:Asset':>9}")
for o in out:
    g, b = o["google"], o["bing"]
    print(f"{o['hour'] + ':00':<17}{g['req']:>8}{g['pages']:>8}{g['uniq']:>8}{g['assets']:>9}   "
          f"{b['req']:>8}{b['pages']:>8}{b['uniq']:>8}{b['assets']:>9}")
for eng, lbl in (("google", "GESAMT Google"), ("bing", "GESAMT Bing")):
    t = {k: sum(o[eng][k] for o in out) for k in ("req", "pages", "prefetch", "assets")}
    fams = Counter()
    for o in out:
        fams.update(dict(o[eng]["fams"]))
    print(f"{lbl:<17} Anfragen {t['req']}, Seiten {t['pages']}, Prefetch {t['prefetch']}, "
          f"Assets {t['assets']}   Top: " + " · ".join(f"{k} {v}" for k, v in fams.most_common(6)))
