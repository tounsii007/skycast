#!/usr/bin/env python3
"""
ORTSBILDER VORAB FUELLEN — fuer die Orte, die zaehlen: alle Hauptstaedte, alle Staedte ueber
drei Millionen Einwohner (deploy/hero-prefill-cities.json, 439 Orte aus Wikidata).

WARUM. Seit v1.33.49 loesen Crawler fuer kleine Orte keine Bildsuche mehr aus (lookup-gate.ts),
aber welche Metropole zuerst ein Bild bekommt, hing bis dahin davon ab, welche ein Crawler
zufaellig zuerst aufrief. Gemessen am 21.09.2026: 7 von 20 Metropolen (New York, Neu-Delhi,
Buenos Aires ...) waren vier Stunden nach dem Deploy noch nie gesucht worden. Dieses Skript
arbeitet die Liste gezielt ab.

DER SCHLUESSEL KOMMT AUS DER LIVE-SEITE. Der Bildschluessel ist `<cc>:<slug>` des Ortsnamens aus
der Produktions-Ortsdatenbank — und der ist nicht immer der Wikidata-Name ("Marburg an der Lahn",
Washington = "washington"). Das Skript ruft deshalb zuerst die Ortsseite ab und nimmt den Slug aus
deren `<link rel="canonical">`. Ein Bild unter einem Schluessel, den niemand abfragt, waere
verschenktes Budget.

DAS BUDGET BLEIBT DIE BREMSE. Die Suche selbst laeuft in der App, unter demselben geteilten
Stundenbudget wie jede andere (budget.ts). Bleibt ein Ort "pending", ist das Budget erschoepft
oder ein Rueckzug aktiv: das Skript legt ihn zurueck und versucht es zehn Minuten spaeter erneut.

Aufruf (auf dem VPS, entkoppelt):
  setsid -f python3 deploy/hero-prefill.py > logs/hero-prefill.log 2>&1 < /dev/null
Optionen per Umgebung: HERO_PREFILL_BASE (http://127.0.0.1:8081), HERO_PREFILL_HOST (localhost),
HERO_PREFILL_PASSES (60), HERO_PREFILL_PAUSE_S (600), HERO_PREFILL_LIMIT (alle), HERO_PREFILL_DRY=1 (nur Schluessel ermitteln).
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HIER = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get("HERO_PREFILL_BASE", "http://127.0.0.1:8081").rstrip("/")
HOST = os.environ.get("HERO_PREFILL_HOST", "localhost")
PASSES = int(os.environ.get("HERO_PREFILL_PASSES", "60"))
PAUSE_S = int(os.environ.get("HERO_PREFILL_PAUSE_S", "600"))
LIMIT = int(os.environ.get("HERO_PREFILL_LIMIT", "0") or 0)
DRY = os.environ.get("HERO_PREFILL_DRY") == "1"
ZUSTAND = os.path.join(HIER, "..", "logs", "hero-prefill.json")
# Ein Browser-aehnlicher Kopf OHNE Automatenwort: dieses Skript ist der Betreiber, und seine
# Suchen sollen zaehlen wie die eines Besuchers (lookup-gate.ts: "allow").
UA = "Mozilla/5.0 (X11; Linux x86_64) WeathervioHeroPrefill/1.0"
CANON = re.compile(r'<link rel="canonical" href="https?://[^"/]+(/(?:[a-z]{2}(?:-[a-z]+)?/)?weather/([a-z0-9-]+)/([a-z0-9-]+))"')


def log(*a):
    print(time.strftime("%H:%M:%S", time.gmtime()), *a, flush=True)


def hole(pfad, versuche=4):
    """GET gegen die App; 429/5xx werden mit wachsender Pause wiederholt."""
    for i in range(versuche):
        req = urllib.request.Request(BASE + pfad, headers={"Host": HOST, "User-Agent": UA, "Accept-Language": "en"})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and i < versuche - 1:
                time.sleep(10 * (i + 1))
                continue
            return e.code, ""
        except Exception:
            if i < versuche - 1:
                time.sleep(10 * (i + 1))
                continue
            return 0, ""
    return 0, ""


def schluessel(stadt):
    """Der Produktions-Slug aus der kanonischen Adresse der Ortsseite, oder None."""
    status, html = hole(stadt["path"])
    if status != 200:
        return None, f"Seite {status}"
    m = CANON.search(html)
    if not m:
        return None, "keine Ortsseite (kein kanonischer /weather/-Pfad)"
    return m.group(3), None


def hero(stadt, slug):
    q = urllib.parse.urlencode({"lat": stadt["lat"], "lon": stadt["lon"], "name": stadt["name"], "pop": stadt["pop"]})
    status, body = hole(f"/api/hero/{stadt['cc'].lower()}/{slug}?{q}")
    if status != 200:
        return None
    try:
        return json.loads(body)
    except ValueError:
        return None


def warte_auf_ergebnis(stadt, slug):
    """photo | miss | pending (Budget dieser Stunde erschoepft) | fehler."""
    for pause in (0, 4, 8, 15, 30, 45):
        time.sleep(pause)
        h = hero(stadt, slug)
        if h is None:
            return "fehler"
        if h.get("type") == "photo":
            return "photo"
        if not h.get("pending"):
            return "miss"
    return "pending"


def main():
    staedte = json.load(open(os.path.join(HIER, "hero-prefill-cities.json"), encoding="utf-8"))
    if LIMIT:
        staedte = staedte[:LIMIT]
    os.makedirs(os.path.dirname(ZUSTAND), exist_ok=True)
    zustand = {}
    if os.path.exists(ZUSTAND):
        try:
            zustand = json.load(open(ZUSTAND, encoding="utf-8"))
        except ValueError:
            zustand = {}
    offen = [s for s in staedte if zustand.get(s["path"], {}).get("ergebnis") not in ("photo", "miss", "keine-seite")]
    log(f"{len(staedte)} Orte, davon {len(offen)} offen · Basis {BASE} (Host {HOST})")

    for durchgang in range(1, PASSES + 1):
        if not offen:
            break
        log(f"── Durchgang {durchgang}: {len(offen)} offen")
        naechste = []
        erschoepft = 0
        for i, s in enumerate(offen, 1):
            eintrag = zustand.setdefault(s["path"], {"name": s["name"], "cc": s["cc"]})
            slug = eintrag.get("slug")
            if not slug:
                slug, grund = schluessel(s)
                if not slug:
                    eintrag["ergebnis"] = "keine-seite"
                    eintrag["grund"] = grund
                    log(f"[{i}/{len(offen)}] {s['cc']} {s['name']}: uebersprungen — {grund}")
                    continue
                eintrag["slug"] = slug
            if DRY:
                log(f"[{i}/{len(offen)}] {s['cc']} {s['name']} -> {s['cc'].lower()}:{slug}")
                continue
            # Drei Orte hintereinander "pending" = das Stundenbudget ist aus. Den Rest dieses
            # Durchgangs nicht mehr anfragen (jede Anfrage verlaengert nur die Warteschlange).
            if erschoepft >= 3:
                naechste.append(s)
                continue
            ergebnis = warte_auf_ergebnis(s, slug)
            eintrag["ergebnis"] = ergebnis
            eintrag["zeit"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            log(f"[{i}/{len(offen)}] {s['cc']} {s['name']} ({s['cc'].lower()}:{slug}): {ergebnis}")
            if ergebnis in ("pending", "fehler"):
                naechste.append(s)
                erschoepft = erschoepft + 1 if ergebnis == "pending" else erschoepft
            else:
                erschoepft = 0
            json.dump(zustand, open(ZUSTAND, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
            time.sleep(2)
        json.dump(zustand, open(ZUSTAND, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        offen = naechste
        if DRY:
            break
        if offen and durchgang < PASSES:
            # Zehn Minuten, nicht bis zum Stundenwechsel. Gemessen im ersten Lauf (21.09.2026):
            # die meisten "pending" waren kein erschoepftes Budget (434 von 1.800 verbraucht),
            # sondern der FUENF-Minuten-Rueckzug nach einem Wikimedia-Timeout (budget.ts,
            # BACKOFF_5XX_S) — das Skript wartete dafuer jeweils 45 Minuten. Ist das Budget
            # wirklich aus, kostet ein frueher Versuch nur drei Proben ohne Anbieteranfrage.
            jetzt = time.time()
            schlaf = PAUSE_S
            log(f"{len(offen)} noch offen (Budget oder Rueckzug) — weiter um {time.strftime('%H:%M', time.gmtime(jetzt + schlaf))} UTC")
            time.sleep(schlaf)

    ergebnisse = {}
    for e in zustand.values():
        ergebnisse[e.get("ergebnis", "?")] = ergebnisse.get(e.get("ergebnis", "?"), 0) + 1
    log("FERTIG", json.dumps(ergebnisse, ensure_ascii=False), f"· {len(offen)} noch offen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
