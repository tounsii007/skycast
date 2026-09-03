#!/usr/bin/env python3
"""Erkennt DAUER-Crawler im nginx-Log und schreibt sie in eine nginx-`geo`-Include-Datei.

    python3 deploy/longbot-watch.py [--once] [--dry-run]

WAS DAMIT GEMEINT IST. Ein Besucher liest eine Seite, vielleicht fünf, und ist nach ein paar
Minuten weg. Ein Crawler läuft stundenlang. Diese Datei misst genau das — die DAUER einer
ununterbrochenen Anfragefolge — und nicht die Rate. Wer länger als 90 Minuten am Stück abruft,
bekommt ein scharfes Limit (`zone=longbot`, 10 r/min). Wer darunter bleibt, merkt nichts.

WARUM NICHT DIE RATE. Die Notbremse davor war ein GEMEINSAMER Eimer: ein Kontingent für alle
nicht ausgenommenen Clients. Sie hat am 02.09.2026 die verteilte Flut gestoppt und dabei 615
echte Besucher-IPs mit 429 abgewiesen — Kanada, USA, Frankreich, Belgien. Eine Rate kann
zwischen einem Menschen und einem Bot nicht unterscheiden, eine DAUER kann es.

WAS DIESER WÄCHTER NICHT LEISTET, damit sich niemand darauf verlässt: die Kampagne vom
02.09. (952.516 Abweisungen) verteilte sich auf 919.043 Adressen mit je EINER Anfrage. Keine
davon crawlt 90 Minuten, keine wird hier je auffallen. Gegen diese Form steht weiterhin der
Verbindungsdeckel `limit_conn globalconn` in nginx.conf — er zählt Verbindungen statt Anfragen
und trifft deshalb die Ein-Anfrage-pro-Adresse-Flut, ohne einen Browser zu stören.

DIE 429 IST BEFRISTET, ZWEIFACH:
  1. `limit_req` selbst hält nichts fest — wer unter die 10 r/min geht, wird sofort wieder
     bedient. Es gibt keine Sperrliste, aus der man sich nicht befreien kann.
  2. Der Eintrag in der Map verfällt RELEASE_MIN Minuten nach der letzten gesehenen Anfrage.
     Ein Crawler, der aufhört, ist eine halbe Stunde später wieder völlig unbegrenzt.

AUSGENOMMEN sind die Suchmaschinen, die wir WOLLEN — Google, Bing, DuckDuckGo, Ahrefs,
Applebot. Die Ausnahme greift nur, wenn der User-Agent UND das Netz zusammenpassen: ein
gefälschter Googlebot-String aus einem beliebigen Rechenzentrum ist nicht ausgenommen. Genau
diese Verwechslung hat frühere Messungen um den Faktor 3 verfälscht.

AUSGENOMMEN sind ausserdem alle, die je ein Asset geholt haben (CSS, JS, Flagge, OG-Bild).
Ein Browser tut das immer, ein Scraper nie — am 02.09. hatten 167.120 von 167.735 gedrosselten
Adressen KEINEN einzigen Asset-Abruf. Das ist der zuverlässigste Mensch/Maschine-Test, den das
Log hergibt, und er kostet nichts.
"""
from __future__ import annotations

import argparse
import ipaddress
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone

LOG_DIR = "/opt/weathervio/logs/nginx"
RUNTIME_DIR = "/opt/weathervio/runtime"
MAP_PATH = f"{RUNTIME_DIR}/longbot.map"
STATE_PATH = f"{RUNTIME_DIR}/longbot-state.json"
ASN_DB = "/opt/weathervio/geoip/dbip-asn.mmdb"
PROXY_CONTAINER = "skycast-proxy"

# Ab wann jemand als Dauer-Crawler gilt: ununterbrochene Anfragefolge dieser Länge.
SESSION_MIN = 90
# Was "ununterbrochen" heisst — eine längere Pause beginnt eine neue Sitzung.
GAP_MIN = 10
# Wie lange die Markierung nach der letzten Anfrage stehen bleibt, dann Freigabe.
RELEASE_MIN = 30
# Wie lange ein stiller Schlüssel im Zustand bleibt, bevor er vergessen wird.
#
# GAP_MIN + eine Minute Reserve, und keine Sekunde mehr. Der erste Versuch waren 240 Minuten,
# und das war teuer erkauft: bei ~900.000 Adressen am Tag stand die Zustandsdatei nach vier
# Stunden bei 180 MB — jede Minute gelesen, geparst und zurückgeschrieben, für nichts.
#
# Nichts geht verloren. Wer länger als GAP_MIN schweigt, beginnt beim nächsten Besuch ohnehin
# eine NEUE Sitzung (siehe `ingest`), sein alter Zeitstempel ist also bereits wertlos. Was
# darüber hinaus bewahrt werden muss, ist allein die Markierung — und die hat ihren eigenen
# Verfall über `flag` und wird unten ausdrücklich verschont.
PRUNE_MIN = GAP_MIN + 1
# Abstand zwischen zwei Läufen im Dauerbetrieb.
INTERVAL_S = 60

LINE = re.compile(
    r'^(\S+) (\S+) "(\S+) (\S+) [^"]*" status=(\d+) bytes=(\d+) rt=(\S+) '
    r"ut=\S+ us=\S+ uaddr=\S+ host=(\S+) agent=\"([^\"]*)\""
)

# Ein Asset-Abruf ist der Mensch-Nachweis: ein Browser lädt zu jeder Seite ihre Bausteine.
ASSET = re.compile(
    r"^/(?:_next/|flags/|icons/|fonts/|og/)|\.(?:js|css|png|jpe?g|svg|ico|webp|woff2?|avif)$"
)

# ...aber nur, wenn sich der Client nicht selbst als Bot ausweist. Gegengeprüft am 31.08.2026:
# `XustiveBot/1.0` lief 261 Minuten und holte dabei 1.243 Assets — es rendert die Seiten also
# wie ein Browser. Ohne diese Ausnahme von der Ausnahme wäre ausgerechnet der ehrlichste Crawler
# derjenige gewesen, den die Regel durchlässt. Wer sich als Bot bezeichnet, wird beim Wort
# genommen; der Asset-Test bleibt für alle, die das nicht tun.
DECLARED_BOT = re.compile(
    r"bot\b|bot/|crawler|crawling|spider|scraper|scrapy|slurp|archiver|"
    r"python-requests|httpx|aiohttp|curl/|wget|Go-http-client|Java/|okhttp|"
    r"node-fetch|axios|HeadlessChrome|PhantomJS|libwww|Apache-HttpClient",
    re.I,
)

# Suchmaschinen, die wir wollen. Der User-Agent allein reicht NICHT — siehe `is_exempt`.
WANTED = (
    # JEDE Google-Kennung, nicht eine Aufzählung. Die erste Fassung listete neun Agenten auf und
    # ließ dabei ausgerechnet `Mediapartners-Google` aus — den AdSense-Crawler, der die Anzeigen
    # dieser Seite ausliefert. Solche Listen veralten in die falsche Richtung: ein neuer
    # Google-Agent wäre stillschweigend drosselbar gewesen. Der Netzfilter darunter trägt die
    # Sicherheit, nicht die Aufzählung — `Google` im User-Agent allein nützt niemandem, der nicht
    # aus AS15169 kommt.
    (re.compile(r"Google"), {15169}, None),
    (re.compile(r"bingbot|BingPreview|adidxbot|MicrosoftPreview"), {8075}, None),
    (re.compile(r"DuckDuckBot|DuckAssistBot"), {8075}, "duckduckgo"),
    (re.compile(r"AhrefsBot|AhrefsSiteAudit"), {16276}, "ahrefs"),
    (re.compile(r"Applebot"), {714, 6185}, "apple"),
)

# Der eigene Stack und der Operator-Anschluss — nie markieren.
NEVER = [
    ipaddress.ip_network("172.20.0.0/16"),
    ipaddress.ip_network("fd4a:7e2b:1c3d::/64"),
    ipaddress.ip_network("2a02:908::/29"),  # Operator-Anschluss (Messungen im Vorfall)
]


def _asn_reader():
    """Die ASN-Datenbank, oder None. Ohne sie fällt die Ausnahme auf reine UA-Prüfung zurück."""
    try:
        import maxminddb

        return maxminddb.open_database(ASN_DB)
    except Exception as exc:  # pragma: no cover - Umgebungsfrage, kein Programmfehler
        print(f"longbot-watch: ASN-DB nicht lesbar ({exc}) — Ausnahmen nur per User-Agent", file=sys.stderr)
        return None


class Lookup:
    """ASN/Organisation je Adresse, gecacht — der Log enthält dieselbe Adresse tausendfach."""

    def __init__(self, reader):
        self.reader = reader
        self.cache: dict[str, tuple[int | None, str]] = {}

    def __call__(self, ip: str) -> tuple[int | None, str]:
        hit = self.cache.get(ip)
        if hit is None:
            rec = {}
            if self.reader is not None:
                try:
                    rec = self.reader.get(ip) or {}
                except Exception:
                    rec = {}
            hit = (
                rec.get("autonomous_system_number"),
                (rec.get("autonomous_system_organization") or "").lower(),
            )
            self.cache[ip] = hit
        return hit


def is_exempt(ua: str, asn: int | None, org: str, have_db: bool) -> bool:
    """Ist das eine Suchmaschine, die wir wollen — und kommt sie auch aus deren Netz?

    Ohne ASN-Datenbank bleibt nur der User-Agent. Das ist die schwächere Prüfung, aber die
    falsche Richtung wäre schlimmer: eine echte Suchmaschine zu drosseln kostet Indexierung,
    einen falschen Googlebot nicht zu drosseln kostet ein paar Anfragen, die die übrigen
    Zonen in nginx.conf ohnehin auffangen.
    """
    for pattern, asns, org_needle in WANTED:
        if not pattern.search(ua):
            continue
        if not have_db:
            return True
        if asn in asns:
            return True
        if org_needle and org_needle in org:
            return True
        return False  # Kennung passt, Netz nicht → gefälscht, nicht ausnehmen
    return False


def key_for(ip: str) -> str | None:
    """Der Schlüssel, unter dem gezählt wird: /64 bei IPv6, die Adresse selbst bei IPv4.

    Ein IPv6-Crawler wechselt innerhalb SEINES Präfixes die Adresse, ein Anschluss bekommt
    genau ein /64. Auf Adressebene zu zählen wäre bei IPv6 wirkungslos, auf /48 träfe es
    fremde Kunden desselben Providers mit.
    """
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return None
    if any(addr in net for net in NEVER):
        return None
    if addr.version == 6:
        return str(ipaddress.ip_network(f"{ip}/64", strict=False))
    return f"{ip}/32"


def parse_ts(raw: str) -> float | None:
    try:
        return datetime.strptime(raw[:19], "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc).timestamp()
    except ValueError:
        return None


def load_state() -> dict:
    os.makedirs(RUNTIME_DIR, exist_ok=True)
    try:
        with open(STATE_PATH, encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return {"file": "", "offset": 0, "keys": {}}


def save_state(state: dict) -> None:
    tmp = f"{STATE_PATH}.tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(state, fh)
    os.replace(tmp, STATE_PATH)


def today_log(now: datetime) -> str:
    return os.path.join(LOG_DIR, f"access-{now.strftime('%Y-%m-%d')}.log")


def ingest(state: dict, lookup: Lookup, have_db: bool, now: float) -> int:
    """Neue Logzeilen einlesen und den Zustand je Schlüssel fortschreiben.

    Inkrementell über einen Byte-Offset: die Tagesdatei wächst auf mehrere hundert MB, und ein
    Wächter, der jede Minute alles neu liest, ist selbst die Last, die er verhindern soll.
    """
    path = today_log(datetime.fromtimestamp(now, timezone.utc))
    if state.get("file") != path:
        # Tageswechsel (oder erster Lauf): neue Datei, von vorne, aber ohne den Zustand zu
        # verlieren — eine Sitzung darf über Mitternacht laufen.
        state["file"] = path
        state["offset"] = 0
    try:
        size = os.path.getsize(path)
    except OSError:
        return 0
    if size < state["offset"]:
        state["offset"] = 0  # Datei wurde gekürzt/rotiert
    if size == state["offset"]:
        return 0

    keys = state["keys"]
    seen = 0
    with open(path, encoding="utf-8", errors="replace") as fh:
        fh.seek(state["offset"])
        for line in fh:
            if not line.endswith("\n"):
                break  # halbe Zeile: beim nächsten Lauf vollständig lesen
            state["offset"] += len(line.encode("utf-8", "replace"))
            m = LINE.match(line)
            if not m:
                continue
            ts_raw, ip, _method, path_, _st, _by, _rt, _host, ua = m.groups()
            ts = parse_ts(ts_raw)
            if ts is None:
                continue
            key = key_for(ip)
            if key is None:
                continue
            seen += 1
            ent = keys.get(key)
            if ent is None:
                ent = keys[key] = {"first": ts, "last": ts, "n": 0, "asset": 0, "ua": ua[:120], "flag": 0}
            if ts - ent["last"] > GAP_MIN * 60:
                ent["first"] = ts  # Pause zu lang → neue Sitzung
            ent["last"] = max(ent["last"], ts)
            ent["n"] += 1
            ent["ua"] = ua[:120]
            if DECLARED_BOT.search(ua):
                ent["bot"] = 1
            if ASSET.search(path_):
                ent["asset"] += 1
                continue
            asn, org = lookup(ip)
            if is_exempt(ua, asn, org, have_db):
                ent["exempt"] = 1
    return seen


def decide(state: dict, now: float) -> list[tuple[str, dict]]:
    """Wer steht in der Map? Markieren, freigeben, vergessen."""
    keys = state["keys"]
    for key, ent in list(keys.items()):
        # Markierte NICHT vergessen, solange ihre Markierung läuft — sonst verlöre die Map ihren
        # Eintrag, sobald der Crawler eine Pause macht, und genau dann soll er ja begrenzt bleiben.
        if now - ent["last"] > PRUNE_MIN * 60 and ent.get("flag", 0) <= now:
            del keys[key]
            continue
        if ent.get("exempt"):
            ent["flag"] = 0
            continue
        if ent["asset"] and not ent.get("bot"):
            # Ein einziger Asset-Abruf genügt: das ist ein Browser, kein Scraper. Wer sich selbst
            # als Bot ausweist, kommt damit aber nicht frei — siehe DECLARED_BOT.
            ent["flag"] = 0
            continue
        if ent["last"] - ent["first"] >= SESSION_MIN * 60:
            ent["flag"] = ent["last"] + RELEASE_MIN * 60
    return [(k, e) for k, e in keys.items() if e.get("flag", 0) > now]


def render(flagged: list[tuple[str, dict]], now: float) -> str:
    stamp = datetime.fromtimestamp(now, timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    out = [
        "# Erzeugt von deploy/longbot-watch.py — NICHT von Hand bearbeiten.",
        f"# Stand {stamp} · {len(flagged)} Dauer-Crawler · Freigabe {RELEASE_MIN} min nach der letzten Anfrage.",
    ]
    for key, ent in sorted(flagged, key=lambda kv: -kv[1]["n"]):
        mins = int((ent["last"] - ent["first"]) / 60)
        out.append(f"{key} 1;  # {ent['n']} Anfragen, {mins} min · {ent['ua'][:60]}")
    return "\n".join(out) + "\n"


def publish(text: str, dry_run: bool) -> bool:
    """Map schreiben und nginx neu laden — aber nur, wenn sich der Inhalt geändert hat.

    Verglichen werden NUR die Direktiven — Adresse und Wert, ohne den nachgestellten Kommentar.

    Die erste Fassung liess bloss die reinen Kommentarzeilen aus. Das sah richtig aus und war es
    nicht: hinter jedem Eintrag steht "# 1649 Anfragen, 145 min", und beide Zahlen wachsen mit
    jeder Minute. Der Vergleich schlug damit IMMER an, solange überhaupt jemand markiert war —
    gemessen am 03.09.2026, dem Tag, an dem der erste Crawler in die Liste kam: drei Reloads in
    drei Minuten bei unveränderter Liste. Ein Reload forkt sämtliche Worker und liest die ganze
    Konfiguration neu; im Minutentakt ist das kein Zustand, sondern ein Fehler.
    """

    def directives(lines: list[str]) -> str:
        out = []
        for line in lines:
            line = line.split("#", 1)[0].strip()
            if line:
                out.append(line)
        return "|".join(out)

    body = directives(text.splitlines())
    try:
        with open(MAP_PATH, encoding="utf-8") as fh:
            old = directives(fh.read().splitlines())
    except OSError:
        old = None
    if old == body:
        return False
    if dry_run:
        print(text, end="")
        return True
    # Gebunden ist das VERZEICHNIS, ein Inode-Tausch der Datei waere hier also unschaedlich.
    # Trotzdem in die bestehende Datei schreiben: nginx liest die Map beim Reload, und ein
    # halb geschriebener Zustand waere ein Konfigurationsfehler statt einer leeren Liste.
    os.makedirs(RUNTIME_DIR, exist_ok=True)
    with open(MAP_PATH, "w", encoding="utf-8") as fh:
        fh.write(text)
        fh.flush()
        os.fsync(fh.fileno())
    subprocess.run(
        ["docker", "exec", PROXY_CONTAINER, "nginx", "-s", "reload"],
        check=False,
        capture_output=True,
    )
    return True


def run_once(state: dict, lookup: Lookup, have_db: bool, dry_run: bool) -> None:
    now = time.time()
    read = ingest(state, lookup, have_db, now)
    flagged = decide(state, now)
    changed = publish(render(flagged, now), dry_run)
    save_state(state)
    print(
        f"{datetime.now(timezone.utc):%H:%M:%S} gelesen={read} beobachtet={len(state['keys'])} "
        f"markiert={len(flagged)}{' (nginx neu geladen)' if changed and not dry_run else ''}",
        flush=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--once", action="store_true", help="ein Durchlauf statt Dauerbetrieb")
    ap.add_argument("--dry-run", action="store_true", help="Map nur ausgeben, nichts schreiben")
    args = ap.parse_args()

    reader = _asn_reader()
    lookup = Lookup(reader)
    state = load_state()
    if args.once:
        run_once(state, lookup, reader is not None, args.dry_run)
        return 0
    while True:
        try:
            run_once(state, lookup, reader is not None, args.dry_run)
        except Exception as exc:  # pragma: no cover - der Wächter darf nie sterben
            print(f"longbot-watch: Durchlauf fehlgeschlagen: {exc}", file=sys.stderr, flush=True)
        time.sleep(INTERVAL_S)


if __name__ == "__main__":
    sys.exit(main())
