#!/usr/bin/env python3
# Googlebot-Crawls STUNDE FUER STUNDE (Berliner Zeit), ASN-verifiziert — mit der Liste der
# tatsaechlich geholten Seiten je Stunde. Aufbau/Parsing wie deploy/gcrawl.py.
#   gcrawl-hourly.py <startUTC> <endUTC> <out.json> <logs…>
import sys, re, json, maxminddb
from collections import defaultdict, Counter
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
KIND = [('Googlebot-Image', r'Googlebot-Image'), ('Googlebot-Video', r'Googlebot-Video'),
        ('AdsBot-Google-Mobile', r'AdsBot-Google-Mobile'), ('AdsBot-Google', r'AdsBot-Google'),
        ('Google-InspectionTool', r'Google-InspectionTool'), ('GoogleOther', r'GoogleOther'),
        ('Storebot-Google', r'Storebot-Google'), ('Google-Extended', r'Google-Extended'),
        ('Googlebot Smartphone', r'Android.*Googlebot'), ('Googlebot Desktop', r'Googlebot')]
KIND = [(n, re.compile(p, re.I)) for n, p in KIND]
STATIC = re.compile(r'\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|txt|webmanifest)$', re.I)

def kind_of(ua):
    for n, p in KIND:
        if p.search(ua):
            return n
    return "Google (sonstige)"

def berlin_hour(ts):  # Serveruhr ist UTC, Berlin = UTC+2 (Sommerzeit)
    d, t = ts.split("T")
    y, m, dd = (int(x) for x in d.split("-"))
    h = int(t[:2]) + 2
    if h >= 24:
        h -= 24
        dd += 1  # innerhalb eines Monats ausreichend fuer ein Tagesfenster
    return f"{y:04d}-{m:02d}-{dd:02d} {h:02d}"

rows = []
fake = 0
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
            if not m or not goog_re.search(m.group(1)):
                continue
            ua = m.group(1)
            parts = line.split(" ", 2)
            if len(parts) < 2:
                continue
            ip = parts[1]
            if ip not in ipcache:
                a = adb.get(ip) or {}
                ipcache[ip] = (a.get("autonomous_system_organization") or "")
            if "google" not in ipcache[ip].lower():
                fake += 1
                continue
            u = uri_re.search(line)
            uri = u.group(2).split("?")[0] if u else ""
            st = status_re.search(line)
            st = st.group(1) if st else "?"
            b = bytes_re.search(line)
            nbytes = int(b.group(1)) if b else 0
            r = rt_re.search(line)
            rt = float(r.group(1)) if r else 0.0
            rows.append((ts, uri, st, rt, ua, nbytes))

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

hours = defaultdict(lambda: {"req": 0, "pages": 0, "prefetch": 0, "assets": 0,
                             "kinds": Counter(), "fams": Counter(), "urls": Counter(),
                             "status": Counter(), "slow": 0})
for ts, uri, st, rt, ua, nbytes in rows:
    h = hours[berlin_hour(ts)]
    h["req"] += 1
    h["kinds"][kind_of(ua)] += 1
    h["status"][st] += 1
    if rt >= 3:
        h["slow"] += 1
    if is_asset(uri):
        h["assets"] += 1
        continue
    # Eine RSC-Prefetch-Antwort (~190-220 B) ist KEIN Seitenabruf — siehe gcrawl.py-Notiz.
    if nbytes and nbytes < 2000:
        h["prefetch"] += 1
        continue
    h["pages"] += 1
    h["fams"][family(uri)] += 1
    h["urls"][uri] += 1

out = []
for hh in sorted(hours):
    d = hours[hh]
    out.append({
        "hour": hh,
        "req": d["req"], "pages": d["pages"], "prefetch": d["prefetch"], "assets": d["assets"],
        "uniq": len(d["urls"]), "slow": d["slow"],
        "kinds": d["kinds"].most_common(),
        "fams": d["fams"].most_common(),
        "status": d["status"].most_common(),
        "urls": sorted(d["urls"].items(), key=lambda kv: (-kv[1], kv[0])),
    })
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"fake_excluded": fake, "hours": out}, f, ensure_ascii=False)

print(f"gefaelschte Googlebot-UAs ausgeschlossen: {fake}")
print(f"{'Stunde (Berlin)':<18}{'Anfragen':>9}{'Seiten':>8}{'uniq':>7}{'Prefetch':>10}{'Assets':>8}   Top-Ansichten")
for o in out:
    fams = " · ".join(f"{k} {v}" for k, v in o["fams"][:4])
    print(f"{o['hour']+':00':<18}{o['req']:>9}{o['pages']:>8}{o['uniq']:>7}{o['prefetch']:>10}{o['assets']:>8}   {fams}")
tot = {k: sum(o[k] for o in out) for k in ("req", "pages", "prefetch", "assets")}
print(f"{'GESAMT':<18}{tot['req']:>9}{tot['pages']:>8}{'':>7}{tot['prefetch']:>10}{tot['assets']:>8}")
