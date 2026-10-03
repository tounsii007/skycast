#!/usr/bin/env python3
"""IndexNow-Meldungen aus den Sitemap-Chunks — mit Tageslimit, Zustand und Protokoll.

    python3 deploy/indexnow-push.py --dry-run          # Plan zeigen, NICHTS senden, NICHTS speichern
    python3 deploy/indexnow-push.py                    # echter Lauf (Cron, taeglich)
    python3 deploy/indexnow-push.py --report [TAGE]    # was wurde wann gemeldet, mit welchem Status

Cron (root, STUENDLICH zur Minute 10):

    10 * * * * flock -n /tmp/indexnow.lock python3 /opt/weathervio/deploy/indexnow-push.py \\
        >> /opt/weathervio/logs/indexnow.log 2>&1

WARUM STUENDLICH UND NICHT TAEGLICH (27.09.2026). Bing Webmaster fuehrt „IndexNow is in batch
mode" als eigenen Befund: IndexNow ist fuer den Moment der Veroeffentlichung gedacht, nicht fuer
einen Tagesschwall. Ein taeglicher Lauf um 05:10 heisst, dass eine neue URL im Schnitt zwoelf
Stunden wartet — bei einer Nachrichten-Seite ist das der halbe Nutzwert.

Das kostet NICHTS an Meldungsmenge: `budget = limit - sent_on(today)` (unten) rechnet gegen die
heute schon gemeldeten URLs, das Tageslimit bleibt also dasselbe und verteilt sich nur ueber den
Tag statt in einen Schwall zu fallen. Laeuft ein Lauf laenger als eine Stunde, verhindert `flock`
die Ueberlappung; ist das Limit erreicht, endet der Lauf nach einer Zeile Protokoll.

WARUM ES DAS GIBT. IndexNow war seit Wochen gebaut (web/src/lib/seo/indexnow.ts, POST /api/indexnow),
aber nichts hat es je aufgerufen: kein Cron, kein Timer, 0 Aufrufe im nginx-Log 05.-13.09.2026.
Yandex holte in diesen neun Tagen 19 Seiten und nie die Sitemap. Bing, Yandex, Seznam und Naver
bekamen keinerlei Push. Die Route /api/indexnow ist in Produktion ausserdem INERT (404), weil
STATS_TOKEN nicht gesetzt ist — deshalb meldet dieses Skript direkt an api.indexnow.org, mit dem
Schluessel, der im laufenden Container steckt. Er wird vorher gegen /indexnow-key.txt geprueft; ein
Unterschied waere bei jeder Meldung ein 403.

WAS GEMELDET WIRD. Die <loc>-URLs aus den Chunks von /sitemap.xml, in Rangfolge der Wichtigkeit
(core, die drei Top-Staedte-Chunks = groesste Staedte, Laender, Regionen, Flughaefen, Luftqualitaet
…, dann der Staedte-Schwanz, dann Varianten und Vergleiche). Zu jeder <loc> optional die
hreflang-Alternativen der Sprachen aus --alt-langs. Pro Tag hoechstens --limit URLs, in Paketen
zu --batch.

DIE ZWEI STANDARDWERTE, und warum sie am 27./28.09.2026 gewandert sind.

ZUERST DIE FALLE, die das fast wertlos gemacht haette: der Cron rief dieses Skript bis zum
28.09.2026 MIT Optionen auf (`--alt-langs ru,tr,zh,ja,ko --limit 5000`) und ueberstimmte damit
jeden Standardwert hier. Wer die Defaults aendert und nicht in `crontab -l` nachsieht, aendert
nichts. Die Optionen sind deshalb aus der Cron-Zeile entfernt worden — eine Einstellung an zwei
Orten ist ein Ort zu viel. Seitdem gilt: was hier steht, ist das, was laeuft.

  --alt-langs  ru,tr,zh,ja,ko -> vi,ja,zh,ko,ru,tr
      ru,tr waren die beiden Yandex-Maerkte, zh,ja,ko kamen spaeter dazu. Inzwischen ist Bing die
      27-fache Traffic-Quelle (2.300 Klicks gegen Googles 84, Stand 24.09.2026), und seine
      Nachfrage ist asiatisch: dự báo thời tiết (1.800 Impressionen), 長期天気予報 (1.300,
      CTR 3,7 %), 武汉天气 (1.200), 首尔天气 (757), 서울날씨 (590). **Vietnamesisch fehlte —
      und das ist der groesste Einzelposten der ganzen Liste.**

  --limit  5000 -> 10000
      Rechnung: 53.547 <loc> x 7 (die URL selbst + sechs Sprachen) = ~375.000 Meldungen fuer
      einen Volldurchlauf. Bei 5.000/Tag sind das 75 Tage — eine neu aufgenommene Seite waere
      zweieinhalb Monate unterwegs, und Bing meldete am 27.09. folgerichtig 18 wichtige Seiten
      als "weren't submitted via IndexNow". Bei 10.000 sind es 37 Tage. Hoeher nicht ohne Not:
      das Skript bricht bei 429 ab, und eine Meldung, die ignoriert wird, ist schlechter als eine
      langsamere, die ankommt.

NEU VOR ERNEUT. IndexNow ist fuer GEAENDERTE URLs gedacht; wer denselben Bestand taeglich meldet,
wird ignoriert. Deshalb:
  • neu      = URL wurde noch nie erfolgreich gemeldet → hat Vorrang.
  • erneut   = der Chunk traegt ein lastmod NACH der letzten Meldung UND die liegt mindestens
               --resubmit-days zurueck. Hoechstens --refresh-share des Tageslimits; bleibt vom
               Neu-Kontingent etwas uebrig, fuellt es auf.
Die Chunks der Vorhersage-Kategorien (cities 0-2, core, air-quality …) tragen jeden Tag das
heutige lastmod — ohne die Mindestfrist wuerden sie das ganze Budget fressen und der Rest der Site
kaeme nie dran.

WAS PROTOKOLLIERT WIRD. Jede Meldung als eine Zeile auf stdout (Status, Anzahl, Art, erste URL,
Antwortzeit, bei Fehlern der Antworttext) UND in der Zustands-DB (Tabelle batches). --report liest
daraus die Tagessummen — daneben gelegt zu deploy/yandexday.py sieht man, ob die Meldungen wirken.

STATUS. 200/202 = angenommen → URLs gelten als gemeldet. Alles andere bricht den Lauf ab, OHNE die
URLs als gemeldet zu markieren: 400 Formfehler, 403 Schluessel ungueltig, 422 URL gehoert nicht zum
Host, 429 zu viele Meldungen (morgen wieder), 5xx/0 Netzfehler.

Zustand: /var/lib/weathervio/indexnow.sqlite (bewusst NICHT unter logs/, das logs-retain packt).
"""
import argparse
import datetime as dt
import html
import json
import os
import re
import sqlite3
import subprocess
import sys
import time
import urllib.error
import urllib.request

SITE = "https://weathervio.com"
ENDPOINT = "https://api.indexnow.org/indexnow"
UA = "weathervio-indexnow/1.0 (+https://weathervio.com)"
DB_PATH = "/var/lib/weathervio/indexnow.sqlite"
KEY_RE = re.compile(r"^[a-zA-Z0-9-]{8,128}$")

# Die Top-Staedte stehen in cities-0..2 (Chunks nach Einwohnerzahl absteigend; siehe
# CITY_DAILY_CHUNKS in web/src/lib/seo/lastmod.ts).
CITY_TOP_CHUNKS = 3
# Rangfolge der Kategorien. Nicht genannte folgen danach in Index-Reihenfolge.
PRIORITY = [
    # Die Einzelmeldungen ganz vorn — sechs URLs, die Bing am 03.10.2026 namentlich als fehlend
    # gemeldet hat (Regel 105 ist woertlich „nicht per IndexNow eingereicht"). Ungenannte
    # Kategorien folgen erst nach dieser Liste, und bei 10.000 URLs am Tag gegen ~141.000 im
    # Bestand haette die Datei dort Wochen gewartet — fuer die Zeilen, die ausdruecklich
    # angefragt sind. Kosten: sechs von 10.000 Meldungen eines Tages.
    "reported-missing",
    "core", "cities-top", "countries", "region-hubs", "airports", "air-quality", "pollen",
    "news", "events", "climate", "best-weather", "travel", "mountains", "maps", "cities",
]

INDEX_RE = re.compile(r"<sitemap><loc>([^<]+)</loc>(?:<lastmod>([^<]+)</lastmod>)?</sitemap>")
FILE_RE = re.compile(r"/sitemaps/(.+)-(\d+)\.xml$")
URL_RE = re.compile(r"<url>(.*?)</url>", re.S)
LOC_RE = re.compile(r"<loc>([^<]+)</loc>")
ALT_RE = re.compile(r'<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/>')


def now_utc():
    return dt.datetime.now(dt.timezone.utc)


def log(msg):
    print("%s indexnow %s" % (now_utc().strftime("%Y-%m-%dT%H:%M:%SZ"), msg), flush=True)


# ── Sitemap lesen ────────────────────────────────────────────────────────────────────────────

def rank(category, chunk):
    key = "cities-top" if category == "cities" and chunk < CITY_TOP_CHUNKS else category
    return PRIORITY.index(key) if key in PRIORITY else len(PRIORITY)


def parse_index(xml):
    """[(file, category, chunk, lastmod_day)] in Rangfolge; stabil innerhalb eines Rangs."""
    out = []
    for pos, (loc, lastmod) in enumerate(INDEX_RE.findall(xml)):
        m = FILE_RE.search(loc)
        if not m:
            continue
        cat, chunk = m.group(1), int(m.group(2))
        out.append((pos, loc, cat, chunk, (lastmod or "1970-01-01")[:10]))
    out.sort(key=lambda r: (rank(r[2], r[3]), r[0]))
    return [(loc.rsplit("/", 1)[-1], cat, chunk, day) for _, loc, cat, chunk, day in out]


def parse_chunk(xml, alt_langs):
    """Liste von URL-Gruppen: je <url> erst die <loc>, dann die gewuenschten Sprachvarianten."""
    want_all = alt_langs == {"all"}
    groups = []
    for block in URL_RE.findall(xml):
        m = LOC_RE.search(block)
        if not m:
            continue
        loc = html.unescape(m.group(1))
        group = [loc]
        if alt_langs:
            for lang, href in ALT_RE.findall(block):
                href = html.unescape(href)
                if lang == "x-default" or href in group:
                    continue
                if want_all or lang in alt_langs:
                    group.append(href)
        groups.append(group)
    return groups


# ── Zustand ──────────────────────────────────────────────────────────────────────────────────

SCHEMA = """
CREATE TABLE IF NOT EXISTS urls(
  url TEXT PRIMARY KEY, first_day TEXT NOT NULL, last_day TEXT NOT NULL, times INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS chunks(
  file TEXT PRIMARY KEY, lastmod TEXT, fetched_day TEXT, done_day TEXT);
CREATE TABLE IF NOT EXISTS batches(
  id INTEGER PRIMARY KEY, ts TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL,
  status INTEGER NOT NULL, ok INTEGER NOT NULL, ms INTEGER, first_url TEXT, body TEXT);
CREATE INDEX IF NOT EXISTS batches_day ON batches(day);
"""


def open_db(path):
    if path != ":memory:":
        os.makedirs(os.path.dirname(path), exist_ok=True)
    db = sqlite3.connect(path)
    db.executescript(SCHEMA)
    return db


def sent_on(db, day):
    return db.execute("SELECT COALESCE(SUM(n),0) FROM batches WHERE day=? AND ok=1", (day,)).fetchone()[0]


def days_between(a, b):
    return (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days


def needs_fetch(row, lastmod, today, resubmit_days, recheck_days):
    """Chunk holen? Nein nur, wenn er schon komplett gemeldet ist, keine faellige Erneuerung
    ansteht und die letzte Durchsicht auf neue URLs juenger als recheck_days ist."""
    if row is None:
        return True
    _, fetched_day, done_day = row
    if not done_day:
        return True
    if lastmod > done_day and days_between(done_day, today) >= resubmit_days:
        return True
    return not fetched_day or days_between(fetched_day, today) >= recheck_days


# ── Planen ───────────────────────────────────────────────────────────────────────────────────

def plan(db, index, get_chunk, today, budget, refresh_cap, resubmit_days, recheck_days, alt_langs):
    """Geht die Chunks in Rangfolge durch, bis genug neue URLs fuer das Budget da sind.
    Liefert (neu, erneut, gesehen) — gesehen = {file: (lastmod, [urls])} fuer die Chunk-Buchfuehrung."""
    new, refresh, seen = [], [], {}
    queued = set()
    for file, _cat, _chunk, lastmod in index:
        if len(new) >= budget:
            break
        row = db.execute("SELECT lastmod, fetched_day, done_day FROM chunks WHERE file=?", (file,)).fetchone()
        if not needs_fetch(row, lastmod, today, resubmit_days, recheck_days):
            continue
        xml = get_chunk(file)
        if xml is None:
            log("chunk %s nicht lesbar — uebersprungen" % file)
            continue
        urls = [u for g in parse_chunk(xml, alt_langs) for u in g if u.startswith(SITE + "/") or u == SITE]
        seen[file] = (lastmod, urls)
        known = {}
        for i in range(0, len(urls), 500):
            part = urls[i:i + 500]
            q = "SELECT url, last_day FROM urls WHERE url IN (%s)" % ",".join("?" * len(part))
            known.update(db.execute(q, part).fetchall())
        for u in urls:
            if u in queued:
                continue
            last = known.get(u)
            if last is None:
                new.append(u)
                queued.add(u)
            elif lastmod > last and days_between(last, today) >= resubmit_days:
                refresh.append(u)
                queued.add(u)
    take_refresh = refresh[:min(refresh_cap, budget)]
    take_new = new[:budget - len(take_refresh)]
    room = budget - len(take_refresh) - len(take_new)
    if room > 0:
        take_refresh += refresh[len(take_refresh):len(take_refresh) + room]
    return take_new, take_refresh, seen


def book_chunks(db, seen, today):
    """done_day = aelteste Meldung im Chunk, sobald ALLE seine URLs gemeldet sind."""
    for file, (lastmod, urls) in seen.items():
        oldest, complete = None, True
        for i in range(0, len(urls), 500):
            part = urls[i:i + 500]
            q = "SELECT COUNT(*), MIN(last_day) FROM urls WHERE url IN (%s)" % ",".join("?" * len(part))
            cnt, mn = db.execute(q, part).fetchone()
            if cnt < len(set(part)):
                complete = False
                break
            oldest = mn if oldest is None or (mn and mn < oldest) else oldest
        db.execute(
            "INSERT INTO chunks(file, lastmod, fetched_day, done_day) VALUES(?,?,?,?) "
            "ON CONFLICT(file) DO UPDATE SET lastmod=excluded.lastmod, fetched_day=excluded.fetched_day, "
            "done_day=excluded.done_day",
            (file, lastmod, today, oldest if complete and urls else None),
        )
    db.commit()


# ── Melden ───────────────────────────────────────────────────────────────────────────────────

def http_get(url, timeout=90):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except (urllib.error.URLError, OSError):
        return 0, ""


def http_post_json(url, payload, timeout=60):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST", headers={
        "Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read(500).decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, (e.read(500) or b"").decode("utf-8", "replace")
    except (urllib.error.URLError, OSError) as e:
        return 0, str(e)[:500]


def submit(db, batches, key, post, today, dry, pause):
    """Pakete senden. Stoppt beim ersten Nicht-2xx. Liefert (gesendet_ok, letzter_status)."""
    host = SITE.split("://", 1)[1]
    ok_total, last_status = 0, None
    for i, (kind, urls) in enumerate(batches, 1):
        head = "paket %d/%d art=%s n=%d erste=%s" % (i, len(batches), kind, len(urls), urls[0])
        if dry:
            log("PROBELAUF " + head)
            continue
        t0 = time.monotonic()
        status, body = post(ENDPOINT, {"host": host, "key": key,
                                       "keyLocation": SITE + "/indexnow-key.txt", "urlList": urls})
        ms = int((time.monotonic() - t0) * 1000)
        ok = status in (200, 202)
        body = (body or "").strip().replace("\n", " ")[:300]
        db.execute("INSERT INTO batches(ts, day, kind, n, status, ok, ms, first_url, body) VALUES(?,?,?,?,?,?,?,?,?)",
                   (now_utc().isoformat(timespec="seconds"), today, kind, len(urls), status, int(ok), ms, urls[0], body))
        if ok:
            db.executemany(
                "INSERT INTO urls(url, first_day, last_day, times) VALUES(?,?,?,1) "
                "ON CONFLICT(url) DO UPDATE SET last_day=excluded.last_day, times=times+1",
                [(u, today, today) for u in urls])
            ok_total += len(urls)
        db.commit()
        last_status = status
        log("%s status=%d %s ms=%d%s" % (head, status, "angenommen" if ok else "ABGELEHNT", ms,
                                         "" if ok or not body else " antwort=%s" % json.dumps(body, ensure_ascii=False)))
        if not ok:
            break
        if i < len(batches):
            time.sleep(pause)
    return ok_total, last_status


# ── Schluessel ───────────────────────────────────────────────────────────────────────────────

def read_key():
    key = os.environ.get("INDEXNOW_KEY", "").strip()
    if key:
        return key
    try:
        names = subprocess.run(["docker", "ps", "--format", "{{.Names}}"], capture_output=True, text=True,
                               timeout=20).stdout.split()
        for name in [n for n in names if "backend" in n] + [n for n in names if "frontend" in n]:
            r = subprocess.run(["docker", "exec", name, "printenv", "INDEXNOW_KEY"], capture_output=True,
                               text=True, timeout=20)
            if r.returncode == 0 and r.stdout.strip():
                return r.stdout.strip()
    except (OSError, subprocess.SubprocessError):
        pass
    return ""


# ── Bericht ──────────────────────────────────────────────────────────────────────────────────

def report(db, days):
    since = (now_utc().date() - dt.timedelta(days=days - 1)).isoformat()
    rows = db.execute(
        "SELECT day, kind, status, COUNT(*), SUM(n) FROM batches WHERE day>=? GROUP BY day, kind, status "
        "ORDER BY day, kind, status", (since,)).fetchall()
    print("IndexNow-Meldungen seit %s (Tag · Art · Status · Pakete · URLs)" % since)
    for day, kind, status, cnt, n in rows:
        print("  %s  %-7s  %3d  %3d Pakete  %6d URLs" % (day, kind, status, cnt, n))
    if not rows:
        print("  (keine)")
    total, first = db.execute("SELECT COUNT(*), MIN(first_day) FROM urls").fetchone()
    done = db.execute("SELECT COUNT(*) FROM chunks WHERE done_day IS NOT NULL").fetchone()[0]
    seen = db.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]
    print("Bekannt gemeldet: %d URLs seit %s · Chunks komplett: %d von %d angefassten" % (total, first or "-", done, seen))
    print("Wirkung daneben legen: python3 deploy/yandexday.py <tag> /tmp/y.json (Yandex, ASN-verifiziert)")


# ── Ablauf ───────────────────────────────────────────────────────────────────────────────────

def main(argv=None):
    ap = argparse.ArgumentParser(description="IndexNow-Meldungen aus den Sitemap-Chunks")
    ap.add_argument("--dry-run", action="store_true", help="nur planen und zeigen; nichts senden, nichts speichern")
    ap.add_argument("--report", nargs="?", const=14, type=int, metavar="TAGE", help="Tagesbericht aus der DB")
    ap.add_argument("--limit", type=int, default=10000, help="URLs pro UTC-Tag (Standard 10000)")
    ap.add_argument("--batch", type=int, default=500, help="URLs pro Meldung (max. 10000, Standard 500)")
    ap.add_argument("--refresh-share", type=float, default=0.25, help="Anteil fuer erneute Meldungen (0-1)")
    ap.add_argument("--resubmit-days", type=int, default=7, help="Mindestabstand fuer erneute Meldung")
    ap.add_argument("--recheck-days", type=int, default=7, help="fertige Chunks so oft auf neue URLs pruefen")
    ap.add_argument("--alt-langs", default="vi,ja,zh,ko,ru,tr",
                    help="hreflang-Varianten mitmelden: Liste, 'all' oder '' (Standard vi,ja,zh,ko,ru,tr)")
    ap.add_argument("--db", default=DB_PATH)
    ap.add_argument("--pause", type=float, default=2.0, help="Sekunden zwischen Paketen")
    a = ap.parse_args(argv)

    if a.dry_run and not os.path.exists(a.db):
        db = open_db(":memory:")  # Probelauf darf keinen Zustand anlegen
    else:
        db = open_db(a.db)
    if a.report is not None:
        report(db, a.report)
        return 0

    batch = max(1, min(a.batch, 10_000))
    today = now_utc().date().isoformat()
    already = sent_on(db, today)
    budget = max(0, a.limit - already)
    if budget == 0:
        log("tageslimit erreicht (%d/%d) — nichts zu tun" % (already, a.limit))
        return 0

    key = read_key()
    if not KEY_RE.match(key):
        log("FEHLER kein gueltiger INDEXNOW_KEY (Umgebung oder Container)")
        return 2
    st, served = http_get(SITE + "/indexnow-key.txt")
    if st != 200 or served.strip() != key:
        log("FEHLER /indexnow-key.txt status=%d stimmt nicht mit dem Schluessel ueberein — jede Meldung waere 403" % st)
        return 3

    st, index_xml = http_get(SITE + "/sitemap.xml")
    index = parse_index(index_xml) if st == 200 else []
    if not index:
        log("FEHLER sitemap.xml status=%d, %d Chunks — Abbruch" % (st, len(index)))
        return 4

    alt_langs = {s.strip() for s in a.alt_langs.split(",") if s.strip()}
    fetched = []

    def get_chunk(file):
        s, body = http_get("%s/sitemaps/%s" % (SITE, file))
        fetched.append((file, s))
        return body if s == 200 and "<urlset" in body else None

    refresh_cap = int(a.limit * max(0.0, min(1.0, a.refresh_share)))
    new, refresh, seen = plan(db, index, get_chunk, today, budget, refresh_cap,
                              a.resubmit_days, a.recheck_days, alt_langs)
    log("plan: %d neu + %d erneut (budget %d, heute schon %d, limit %d) aus %d gelesenen Chunks: %s"
        % (len(new), len(refresh), budget, already, a.limit, len(fetched),
           ", ".join("%s=%d" % f for f in fetched[:12]) + (" …" if len(fetched) > 12 else "")))

    batches = [("neu", new[i:i + batch]) for i in range(0, len(new), batch)]
    batches += [("erneut", refresh[i:i + batch]) for i in range(0, len(refresh), batch)]
    if not batches:
        log("nichts Neues oder Faelliges — fertig")
        if not a.dry_run:
            book_chunks(db, seen, today)
        return 0

    ok_total, last = submit(db, batches, key, http_post_json, today, a.dry_run, a.pause)
    if a.dry_run:
        log("PROBELAUF ende: %d URLs in %d Paketen wuerden gemeldet — nichts gesendet, nichts gespeichert"
            % (len(new) + len(refresh), len(batches)))
        return 0
    book_chunks(db, seen, today)
    total = db.execute("SELECT COUNT(*) FROM urls").fetchone()[0]
    log("ende: gemeldet=%d heute=%d/%d letzter_status=%s bekannt_gesamt=%d"
        % (ok_total, sent_on(db, today), a.limit, last, total))
    return 0 if last in (200, 202) else 5


if __name__ == "__main__":
    sys.exit(main())
