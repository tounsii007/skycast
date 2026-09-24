#!/usr/bin/env python3
"""Was haben Google und Bing in einem Fenster gecrawlt — und was davon ZUM ERSTEN MAL?

    python3 deploy/searchcrawl-discovered.py <startUTC> <endUTC> <out.json> <access-log…>

Alle Logs uebergeben, auch die alten: Zeilen VOR `startUTC` bilden die Vorgeschichte, Zeilen im
Fenster werden ausgewertet. Die Dateien muessen chronologisch uebergeben werden (`log_files()`
liefert sie so), denn „zum ersten Mal" wird im Durchlauf entschieden.

    python3 /opt/weathervio/deploy/searchcrawl-discovered.py 2026-09-21T22:00:00 2026-09-24T22:00:00 \\
        /tmp/discovered.json /opt/weathervio/logs/nginx/access-2026-*.log*

DREI ZAHLEN, die man auseinanderhalten muss — sie beantworten verschiedene Fragen:

  • gecrawlt      — Seitenabrufe im Fenster (Assets und RSC-Prefetch zaehlen nicht mit).
  • neue Seite    — diese URL wurde von dieser Suchmaschine in der ganzen Vorgeschichte noch
                    nie geholt. Das ist „entdeckt" im Sinne von: der Crawler kannte sie nicht.
  • neuer Ort     — der ORT dahinter war noch nie dran, in keiner Ansicht und keiner Sprache.
                    Das ist die strengere Zahl: 400 neue URLs koennen 400 neue Ansichten
                    desselben bekannten Ortes sein — dann waechst der Index nicht in die Breite.

Der Ort wird aus dem Pfad geschaelt: Sprachpraefix weg, Ansicht weg, bekannte Unterseiten
(`/14-days`, `/future`, …) weg. Was bleibt, ist `land/ort` oder `ort`. Ein Pfad ohne Rest ist
eine Uebersichtsseite und zaehlt als Ansicht, nicht als Ort.

ASN-verifiziert wie gcrawl-hourly.py: Google ueber die ASN-Organisation, Bing ueber AS8075.
Ein Googlebot-UA aus einem fremden Netz ist gefaelscht und faellt raus — sonst wuerde jeder
Scanner, der sich als Googlebot ausgibt, uns „Entdeckungen" vortaeuschen.

Die Vorgeschichte wird als 8-Byte-Hash gehalten, nicht als Zeichenkette: auf dem VPS ist rund
1 GB frei, und die volle URL-Menge von fuenf Wochen passt als Text nicht hinein.
"""
import sys, re, json, hashlib, maxminddb
from collections import defaultdict, Counter
from datetime import datetime, timedelta
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from logopen import open_log

START, END, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FILES = sys.argv[4:]
adb = maxminddb.open_database("/opt/weathervio/geoip/dbip-asn.mmdb")

ua_re = re.compile(r'agent="([^"]*)"')
uri_re = re.compile(r'"([A-Z]+)\s+(\S+)\s+HTTP')
status_re = re.compile(r'\bstatus=(\d+)')
bytes_re = re.compile(r'\bbytes=(\d+)')
host_re = re.compile(r'\bhost=(\S+)')
goog_re = re.compile(r'Googlebot|Google-InspectionTool|GoogleOther|Storebot-Google|AdsBot-Google|Google-Extended|FeedFetcher-Google|APIs-Google|Mediapartners-Google', re.I)
bing_re = re.compile(r'bingbot|BingPreview|adidxbot|MicrosoftPreview', re.I)
STATIC = re.compile(r'\.(js|css|png|jpe?g|svg|ico|woff2?|ttf|map|webp|gif|txt|webmanifest)$', re.I)

LOCALES = {"en", "en-US", "de", "fr", "es", "it", "pt", "nl", "pl", "ru", "uk", "ro", "el", "cs",
           "sk", "hu", "sv", "da", "fi", "nb", "bg", "hr", "sl", "lt", "lv", "et", "ca", "is",
           "tr", "ar", "fa", "ja", "zh", "ko", "vi"}
# Unterseiten, die KEIN eigener Ort sind. Die statischen stehen als Ordner im Router
# (web/src/app/(en)/…), die vier Prognose-Varianten in web/src/lib/seo/forecast-variant.ts.
TAILS = {"future", "heat-risk", "rainfall-change", "temperature-change",
         "tomorrow", "weekend", "14-days", "hourly"}
# Diese Segmente stehen VOR einer Sammelseite, nicht vor einem Ort: /mountains/country/spain.
HUB_SEGS = {"country", "continent"}
# Ansichten, deren Rest KEIN Ort ist. Ohne diese Liste zaehlt `/weather-compare/padua-vs-samos`
# als Ort "padua-vs-samos" — eine Stichprobe vom 23.09.2026 bestand zu 10,5 % aus solchen
# Paaren, und /weather-news, /event-weather und die Karten tragen Artikel-, Event- und
# Ebenen-Slugs an derselben Stelle.
NON_PLACE_VIEWS = {"/weather-compare", "/weather-news", "/event-weather",
                   "/weather-map-forecast", "/weather-maps", "/weather-map"}
# /weather-history/canada/toronto/2026-07-14 ist EIN Ort an vielen Tagen, nicht viele Orte.
DATE_SEG = re.compile(r"^(?:(?:19|20)\d{2})(?:-\d{2}(?:-\d{2})?)?$")


def h64(s):
    return int.from_bytes(hashlib.blake2b(s.encode("utf-8"), digest_size=8).digest(), "big")


def berlin_day(ts):
    return (datetime.strptime(ts[:19], "%Y-%m-%dT%H:%M:%S") + timedelta(hours=2)).strftime("%Y-%m-%d")


def is_asset(uri):
    return uri.startswith(("/_next/", "/api/", "/og/")) or bool(STATIC.search(uri))


def split_path(uri):
    """(Ansicht, Ort) aus dem Pfad. Ort ist None bei Uebersichts- und Sammelseiten."""
    segs = [s for s in uri.split("/") if s]
    if segs and segs[0] in LOCALES:
        segs = segs[1:]
    if not segs:
        return "(Startseite)", None
    if segs[0].startswith("sitemap") or segs[0] in ("robots.txt", "llms.txt"):
        return "(Sitemap/robots)", None
    view = "/" + segs[0]
    rest = segs[1:]
    while rest and (rest[-1] in TAILS or DATE_SEG.match(rest[-1])):
        rest = rest[:-1]
    if rest and rest[0] in HUB_SEGS:
        return view + "/" + rest[0], None
    if view in NON_PLACE_VIEWS:
        return view, None
    return view, ("/".join(rest) if rest else None)


seen_url = {"google": set(), "bing": set()}
seen_place = {"google": set(), "bing": set()}


def day_bucket():
    return {"pages": 0, "views": Counter(), "places": Counter(),
            "new_urls": [], "new_places": [], "status": Counter()}


days = defaultdict(lambda: {"google": day_bucket(), "bing": day_bucket()})
fake = Counter()
ipcache = {}
skipped_host = Counter()

for path in FILES:
    # "-" liest den vorgefilterten Strom von der Standardeingabe. Python durch 13 GB Log zu
    # schicken dauert eine Dreiviertelstunde; `grep` auf die Bot-Zeilen davor macht daraus
    # zwei Minuten. Die Reihenfolge muss der Aufrufer sicherstellen — sie entscheidet hier
    # darueber, was als "zum ersten Mal" gilt.
    try:
        f = sys.stdin.buffer if path == "-" else open_log(path, "rb")
    except FileNotFoundError:
        continue
    with f:
        for raw in f:
            line = raw.decode("utf-8", "replace")
            ts = line[:19]
            if ts >= END:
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
            # Fremde Domains zeigen auf diese IP (acres.uk, localmove.uk) — ihre Abrufe sind
            # nicht unsere Seite und wuerden als Entdeckungen durchgehen.
            hm = host_re.search(line)
            if hm and "weathervio" not in hm.group(1) and "skycast" not in hm.group(1):
                skipped_host[hm.group(1)] += 1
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
            if not (("google" in org) if engine == "google" else (asn == 8075 or "microsoft" in org)):
                fake[engine] += 1
                continue
            u = uri_re.search(line)
            if not u:
                continue
            uri = u.group(2).split("?")[0].split("#")[0]
            if len(uri) > 1:
                uri = uri.rstrip("/")
            if is_asset(uri):
                continue
            b = bytes_re.search(line)
            nbytes = int(b.group(1)) if b else 0
            if nbytes and nbytes < 2000:
                continue  # RSC-Prefetch ist kein Seitenabruf
            view, place = split_path(uri)
            uh, ph = h64(uri), (h64(place) if place else None)
            fresh_url = uh not in seen_url[engine]
            fresh_place = ph is not None and ph not in seen_place[engine]
            seen_url[engine].add(uh)
            if ph is not None:
                seen_place[engine].add(ph)
            if ts < START:
                continue  # Vorgeschichte: nur merken, nicht auswerten
            st = status_re.search(line)
            st = st.group(1) if st else "?"
            d = days[berlin_day(ts)][engine]
            d["pages"] += 1
            d["views"][view] += 1
            d["status"][st] += 1
            if place:
                d["places"][place] += 1
            if fresh_url:
                d["new_urls"].append((uri, view, st))
            if fresh_place:
                d["new_places"].append((place, view))

out = {"fake_excluded": dict(fake), "skipped_foreign_hosts": skipped_host.most_common(5), "days": []}
for day in sorted(days):
    row = {"day": day}
    for eng in ("google", "bing"):
        d = days[day][eng]
        nv = Counter(v for _, v, _ in d["new_urls"])
        ns = Counter(s for _, _, s in d["new_urls"])
        npv = Counter(v for _, v in d["new_places"])
        row[eng] = {
            "pages": d["pages"], "uniq_views": len(d["views"]), "uniq_places": len(d["places"]),
            "views": d["views"].most_common(), "places_top": d["places"].most_common(25),
            "new_urls": len(d["new_urls"]), "new_places": len(d["new_places"]),
            "new_by_view": nv.most_common(), "new_status": ns.most_common(),
            "new_places_by_view": npv.most_common(),
            "new_places_sample": [p for p, _ in d["new_places"][:400]],
            "new_urls_sample": [u for u, _, _ in d["new_urls"][:400]],
            "status": d["status"].most_common(10),
        }
    out["days"].append(row)

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False)

print(f"gefaelschte UAs ausgeschlossen — Google: {fake['google']}, Bing: {fake['bing']}")
if skipped_host:
    print("fremde Hosts uebersprungen: " + " · ".join(f"{k} {v}" for k, v in skipped_host.most_common(4)))
print()
print(f"{'Tag':<12}{'Motor':<8}{'Seiten':>9}{'Ansicht.':>9}{'Orte':>8}{'neue URL':>10}{'neue Orte':>11}")
for row in out["days"]:
    for eng in ("google", "bing"):
        e = row[eng]
        print(f"{row['day']:<12}{eng:<8}{e['pages']:>9}{e['uniq_views']:>9}{e['uniq_places']:>8}"
              f"{e['new_urls']:>10}{e['new_places']:>11}")
