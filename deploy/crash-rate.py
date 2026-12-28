#!/usr/bin/env python3
"""
ABSTURZRATE DER FRONTEND-REPLICAS — die Messgroesse, gegen die jeder Eingriff geprueft wird.

WARUM DIESES SKRIPT UND NICHT `journalctl | grep`: der Zaehler, mit dem die Lage am 07.10.2026
aufgenommen wurde, zaehlte 85 Container-Beendigungen (83 x exitCode=139, 2 x 137) zwischen dem
04.10. und dem 07.10. 10:00 UTC. Diese Zahl ist eine UNTERGRENZE, und zwar aus einem Grund, der
sich nicht wegdiskutieren laesst: `docker inspect -f '{{.RestartCount}}'` stand bei beiden
laufenden Replicas auf 0, obwohl ihr Log ZWEI `Ready in`-Banner enthielt. Next startet den
Server im Container selbst neu, ohne dass der Container stirbt — und genau diese Neustarts
fehlen in jeder Statistik, die nur Docker befragt.

Dieses Skript zaehlt deshalb DREI Groessen je UTC-Stunde:

  A) CONTAINER-ENDEN   — aus `journalctl -u docker`. Pro Ende steht dort der exitCode, der hier
                         mitgefuehrt wird (139 / 137 / 134 / 0 sind verschiedene Todesarten und
                         duerfen nicht zu einer Zahl verschmelzen).
  B) SERVERSTARTS IM CONTAINER — aus `docker logs -t` je Replica: jedes `Ready in`-Banner ist ein
                         Serverstart. Das ERSTE Banner eines Container-Lebens gehoert zum Start
                         des Containers und wird NICHT als Neustart gezaehlt; jedes weitere ist
                         ein Neustart, den (A) nicht sieht.
  C) HALDENTODE        — `FATAL ERROR`-Zeilen im selben Log. Das ist die Todesursache selbst
                         (`Ineffective mark-compacts near heap limit`) und damit die GEGENPROBE
                         zu B: beide sollten ungefaehr uebereinstimmen. Am 07.10. trugen beide
                         laufenden Replicas je 13 solche Zeilen seit ihrem eigenen Containerstart
                         — waehrend B als 0 gemeldet wurde. Zwei Zaehlwege, die sich widersprechen,
                         sind mehr wert als einer, dem man glauben muss.

AUSGABE: eine Zeile je UTC-Stunde, plus Tagessummen. Die Tagessummen des Ausgangsbefunds sind
2 / 28 / 38 (04.-06.10., spaeter auf 44 fuer den 07.10. fortgeschrieben) — der Bezugspunkt, gegen
den eine Verbesserung behauptet werden darf. Sie sind Untergrenzen, solange B oder C fehlen.

NUR LESEN. Das Skript startet, stoppt und veraendert nichts, und es ist absichtlich so gebaut,
dass es auf der Kiste nichts kostet: ein `journalctl`-Aufruf mit Zeitfenster, je Container ein
`docker logs` mit `--since`/`--until`, keine Haldenhaltung ausser den Zaehlern. Das ist kein
Luxus — am 21.09.2026 hat ein Diagnosewerkzeug (--heapsnapshot-near-heap-limit) auf genau dieser
Kiste den Swap-Sturm ausgeloest, den es vermessen sollte. Eine Sonde, die die Lage veraendert,
ist hier wertlos.

AUFRUF (auf dem VPS, als root):
    python3 deploy/crash-rate.py                 # die letzten 72 h
    python3 deploy/crash-rate.py --since 72h
    python3 deploy/crash-rate.py --since '2026-10-04' --until '2026-10-07 10:00'
    python3 deploy/crash-rate.py --service frontend --json

ABNAHME EINES EINGRIFFS: mindestens 12 h nebeneinander, VOR und NACH, mit vergleichbarer
Crawler-Last. Die Last gehoert dazu: die Rate stieg 2 -> 28 -> 38 -> 44, und ein besserer Tag
kann einfach ein ruhigerer Tag sein. Darum die Spalte `req` (NGINX-Zugriffe je Stunde). Wer ueber
die Bot-Sperre vom 07.10. 21:44 UTC hinweg vergleicht, vergleicht zwei verschiedene Lasten.

── ZWEI ZEITGRAMMATIKEN, EIN FENSTER ────────────────────────────────────────────────────────
Die erste Fassung gab EINEN `--since`-String an beide Werkzeuge weiter. `journalctl` versteht
"72 hours ago", `docker logs` NICHT (nur Go-Dauern wie `72h` oder RFC3339). Auf dem VPS
(Docker 29.8.1) antwortete es mit
`invalid value for "since": failed to parse value as time or duration`, `run()` gab leer
zurueck — und B blieb 0, ohne dass die Tabelle das als Fehlmessung kennzeichnete. Also genau die
Untererfassung, gegen die dieses Skript gebaut ist, nur eine Ebene hoeher.

Deshalb jetzt: das Fenster wird EINMAL in einen absoluten UTC-Zeitpunkt aufgeloest, und jedes
Werkzeug bekommt die Schreibweise, die es versteht — `journalctl` die Epochenform `@<sekunden>`
(systemd.time(7); zeitzonenfrei, im Gegensatz zu "YYYY-MM-DD HH:MM", das journalctl in ORTSZEIT
liest), `docker logs` RFC3339 mit `Z`. Und `run()` unterscheidet jetzt Misserfolg von Leere:
eine gescheiterte Messung wird als `n/a` ausgewiesen, nie als `0`. Eine 0 in einer Zaehlspalte
ist von "nicht gemessen" nicht zu unterscheiden, und Tagessummen lesen sich wie Vollerhebungen.
"""

from __future__ import annotations

import argparse
import glob
import gzip
import json
import os
import re
import subprocess
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone

# ── Ereignismuster ──────────────────────────────────────────────────────────────────────────
# dockerd meldet ein Container-Ende so (Beispiel, gekuerzt):
#   level=warning msg="restarting container" container=abc123 name=weathervio-frontend-1 exitCode=139
# Die Formulierung wechselt mit der dockerd-Version, der exitCode steht aber immer als
# `exitCode=<n>` da. Darum wird auf exitCode gematcht und der Name separat gesucht: ein Muster,
# das die ganze Zeile beschreiben will, bricht beim naechsten dockerd-Update.
RE_EXIT_CODE = re.compile(r"exitCode=(\d+)")
RE_NAME = re.compile(r"name=([A-Za-z0-9_.-]+)")

# Das Startbanner des Next-Servers (`✓ Ready in 1840ms`) — mit ANSI-Farben und Haken davor,
# darum nur auf die Wortfolge, nicht auf den Zeilenanfang.
RE_READY = re.compile(r"Ready in\s")
# Die Todesursache selbst.
RE_FATAL = re.compile(r"FATAL ERROR")

# `docker logs -t` stellt jeder Zeile einen RFC3339Nano-Zeitstempel in UTC voran.
RE_TS = re.compile(r"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})")

# `--since 72h`, `--since "72 hours ago"`, `--since 3d`, `--since 90m`
RE_REL = re.compile(r"^\s*(\d+)\s*(h|hours?|d|days?|m|min|minutes?)\s*(ago)?\s*$", re.I)


def run(cmd: list[str], timeout: int = 120) -> str | None:
    """Ein Kommando lesen. Rueckgabe `None` bedeutet GESCHEITERT, `""` bedeutet erfolgreich und
    leer — der Unterschied entscheidet, ob eine Spalte `n/a` oder `0` zeigt."""
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)
    except FileNotFoundError:
        print(f"!! nicht gefunden: {cmd[0]}", file=sys.stderr)
        return None
    except subprocess.TimeoutExpired:
        print(f"!! Zeitueberschreitung: {' '.join(cmd[:3])}", file=sys.stderr)
        return None
    if p.returncode != 0:
        print(f"!! {' '.join(cmd[:4])} -> rc={p.returncode}: {p.stderr.strip()[:300]}", file=sys.stderr)
        # Teilausgabe trotz rc!=0 ist brauchbar (etwa ein Container von mehreren); gar keine
        # Ausgabe bei rc!=0 ist eine Fehlmessung und muss als solche durchschlagen.
        return p.stdout if p.stdout else None
    return p.stdout


def parse_moment(spec: str, now: datetime) -> datetime:
    """Eine Zeitangabe in einen absoluten UTC-Zeitpunkt aufloesen.

    Akzeptiert `now`, Relativangaben (`72h`, `72 hours ago`, `3d`, `90m`) und Absolutangaben
    (`YYYY-MM-DD`, `YYYY-MM-DD HH:MM[:SS]`, `YYYY-MM-DDTHH:MM[:SS]`) — Absolutangaben werden
    als UTC gelesen, weil der gesamte Befund in UTC rechnet."""
    s = spec.strip()
    if s.lower() in ("now", "jetzt"):
        return now
    m = RE_REL.match(s)
    if m:
        n, unit = int(m.group(1)), m.group(2).lower()
        if unit.startswith("h"):
            return now - timedelta(hours=n)
        if unit.startswith("d"):
            return now - timedelta(days=n)
        return now - timedelta(minutes=n)
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S",
                "%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M", "%Y-%m-%d"):
        try:
            return datetime.strptime(s, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    raise SystemExit(
        f"ABBRUCH: '{spec}' nicht verstanden. Erlaubt: now, 72h, '72 hours ago', 3d, 90m, "
        f"YYYY-MM-DD, 'YYYY-MM-DD HH:MM[:SS]' (alles UTC)."
    )


def for_journalctl(dt: datetime) -> str:
    """Epochenform. systemd.time(7) kennt `@<sekunden>`, und sie ist ZEITZONENFREI — anders als
    'YYYY-MM-DD HH:MM', das journalctl in der Ortszeit des Hosts liest."""
    return f"@{int(dt.timestamp())}"


def for_docker(dt: datetime) -> str:
    """RFC3339 mit Z. `docker logs` nimmt das oder eine Go-Dauer, aber kein 'x hours ago'."""
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def hour_key(ts: datetime) -> str:
    return ts.strftime("%Y-%m-%d %H")


def parse_journal_exits(since: datetime, until: datetime, service: str) -> tuple[dict, dict, bool]:
    """(A) Container-Enden je Stunde, nach exitCode aufgeschluesselt.

    `-u docker` statt `docker events`, weil events nur live sind — die Vergangenheit steht
    ausschliesslich im Journal. `--utc` ist Pflicht: `-o short-iso-precise` stempelt sonst in
    der ORTSZEIT des Hosts, waehrend `docker logs -t` (B/C) immer UTC liefert; ohne das waeren
    die Haelften dieser Messung um den Zonen-Offset gegeneinander verschoben und haetten eine
    Last-Korrelation erfunden, die nur Stundenversatz ist."""
    out = run([
        "journalctl", "-u", "docker", "--no-pager", "--utc", "-o", "short-iso-precise",
        "--since", for_journalctl(since), "--until", for_journalctl(until),
    ], timeout=300)
    if out is None:
        return {}, {}, False

    per_hour: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    totals: dict[str, int] = defaultdict(int)
    for line in out.splitlines():
        m = RE_EXIT_CODE.search(line)
        if not m:
            continue
        ts_m = RE_TS.search(line)
        if not ts_m:
            continue
        try:
            ts = datetime.strptime(ts_m.group(1), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        name_m = RE_NAME.search(line)
        name = name_m.group(1) if name_m else ""
        # Ein Ende OHNE Namen wird mitgezaehlt: lieber eine Zeile zu viel im Bericht als ein
        # Absturz, der aus der Statistik faellt. Nur ein FREMDER Service wird gefiltert.
        if service and name and service not in name:
            continue
        per_hour[hour_key(ts)][m.group(1)] += 1
        totals[m.group(1)] += 1
    return per_hour, totals, True


def parse_container_logs(since: datetime, until: datetime, service: str):
    """(B) Serverstarts INNERHALB eines Containers und (C) Haldentode, je Stunde.

    B: das erste `Ready in` eines Container-Lebens gehoert zum Containerstart und ist kein
    Neustart — es wird abgezogen. WICHTIG: das gilt nur, wenn das Log bis zum Containerstart
    zurueckreicht. Schneidet `--since` mitten hinein, ist das erste sichtbare Banner moeglicherweise
    schon ein Neustart; dann untertreibt B um eins je Container. Darum existiert C.
    """
    ids = run(["docker", "ps", "-a", "--filter", f"name={service}", "--format", "{{.ID}} {{.Names}}"])
    if ids is None:
        return {}, {}, False, False

    b_hour: dict[str, int] = defaultdict(int)
    c_hour: dict[str, int] = defaultdict(int)
    b_ok = c_ok = True
    seen_any = False
    for row in ids.splitlines():
        parts = row.split()
        if not parts:
            continue
        cid = parts[0]
        seen_any = True
        logs = run(["docker", "logs", "-t",
                    "--since", for_docker(since), "--until", for_docker(until), cid], timeout=180)
        if logs is None:
            # Dieser Container ist nicht gemessen. Beide Spalten werden damit unvollstaendig.
            b_ok = c_ok = False
            continue
        ready: list[datetime] = []
        for line in logs.splitlines():
            ts_m = RE_TS.search(line)
            if not ts_m:
                continue
            try:
                ts = datetime.strptime(ts_m.group(1), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
            except ValueError:
                continue
            if RE_READY.search(line):
                ready.append(ts)
            if RE_FATAL.search(line):
                c_hour[hour_key(ts)] += 1
        for ts in ready[1:]:
            b_hour[hour_key(ts)] += 1
    if not seen_any:
        print(f"!! kein Container passt auf --service {service}", file=sys.stderr)
        b_ok = c_ok = False
    return b_hour, c_hour, b_ok, c_ok


def parse_requests(since: datetime, until: datetime, access_glob: str) -> dict[str, int]:
    """NGINX-Zugriffe je Stunde — die Last, ohne die eine Ratenaussage nichts heisst.
    Fehlt das Log, bleibt die Spalte leer; das ist kein Fehler, nur weniger Aussage."""
    per_hour: dict[str, int] = defaultdict(int)
    files = sorted(glob.glob(access_glob))
    if not files:
        return per_hour
    # Nur Dateien, die das Fenster beruehren koennen. Ein Jahr Zugriffslogs durchzulesen, um
    # 72 h zu zaehlen, waere genau die Art Sonde, die hier Schaden macht.
    cutoff = since.timestamp() - 86400
    rx = re.compile(r"\[(\d{2})/(\w{3})/(\d{4}):(\d{2})")
    months = {m: i + 1 for i, m in enumerate(
        ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])}
    for f in files:
        try:
            if os.path.getmtime(f) < cutoff:
                continue
            opener = gzip.open if f.endswith(".gz") else open
            with opener(f, "rt", errors="replace") as fh:  # type: ignore[operator]
                for line in fh:
                    m = rx.search(line)
                    if not m:
                        continue
                    d, mon, y, h = m.groups()
                    if mon not in months:
                        continue
                    try:
                        ts = datetime(int(y), months[mon], int(d), int(h), tzinfo=timezone.utc)
                    except ValueError:
                        continue
                    if since <= ts <= until:
                        per_hour[ts.strftime("%Y-%m-%d %H")] += 1
        except OSError:
            continue
    return per_hour


def main() -> int:
    ap = argparse.ArgumentParser(description="Absturzrate der Frontend-Replicas je UTC-Stunde.")
    ap.add_argument("--since", default="72h", help="now | 72h | '72 hours ago' | 3d | YYYY-MM-DD[ HH:MM] (UTC)")
    ap.add_argument("--until", default="now", help="dieselben Formen (Default: now)")
    ap.add_argument("--service", default="frontend", help="Teil des Containernamens (Default: frontend)")
    ap.add_argument("--access-log", default="/opt/weathervio/logs/nginx/access-*.log*",
                    help="Glob der NGINX-Zugriffslogs fuer die Lastspalte")
    ap.add_argument("--json", action="store_true", help="Maschinenlesbar statt Tabelle")
    args = ap.parse_args()

    now = datetime.now(timezone.utc)
    since = parse_moment(args.since, now)
    until = parse_moment(args.until, now)
    if until <= since:
        print(f"ABBRUCH: --until ({until}) liegt nicht nach --since ({since})", file=sys.stderr)
        return 1

    exits_h, exit_totals, a_ok = parse_journal_exits(since, until, args.service)
    b_h, c_h, b_ok, c_ok = parse_container_logs(since, until, args.service)
    reqs = parse_requests(since, until, args.access_log)

    hours = sorted(set(exits_h) | set(b_h) | set(c_h))
    if not hours and not (a_ok or b_ok or c_ok):
        print("Nichts gemessen. Laeuft das Skript auf dem VPS, und sind `journalctl -u docker` "
              "und `docker logs` lesbar?", file=sys.stderr)
        return 1

    def na(v, ok):
        return str(v) if ok else "n/a"

    if args.json:
        print(json.dumps({
            "window": {"since": since.isoformat(), "until": until.isoformat()},
            "measured": {"container_exits": a_ok, "incontainer_restarts": b_ok, "fatal_errors": c_ok},
            "hours": [{
                "hour": h,
                "container_exits": dict(exits_h.get(h, {})),
                "incontainer_restarts": b_h.get(h, 0) if b_ok else None,
                "fatal_errors": c_h.get(h, 0) if c_ok else None,
                "requests": reqs.get(h),
            } for h in hours],
            "exit_code_totals": dict(exit_totals),
            "totals": {
                "A": sum(exit_totals.values()) if a_ok else None,
                "B": sum(b_h.values()) if b_ok else None,
                "C": sum(c_h.values()) if c_ok else None,
            },
            "is_lower_bound": not (a_ok and b_ok and c_ok),
        }, indent=2))
        return 0

    print(f"Absturzrate `{args.service}`  {since:%Y-%m-%d %H:%M} .. {until:%Y-%m-%d %H:%M} UTC")
    print("  A = Container-Enden (Docker)   B = Serverstarts IM Container   C = FATAL-ERROR-Zeilen")
    print("  req = NGINX-Zugriffe. `n/a` heisst NICHT GEMESSEN — nicht null.")
    print()
    head = f"{'Stunde (UTC)':<16} {'A':>4} {'B':>4} {'C':>4} {'req':>9}   exitCodes"
    print(head)
    print("-" * len(head))
    per_day: dict[str, int] = defaultdict(int)
    for h in hours:
        a_map = exits_h.get(h, {})
        a = sum(a_map.values())
        r = reqs.get(h)
        detail = " ".join(f"{c}x{n}" for c, n in sorted(a_map.items(), key=lambda kv: -kv[1])) or "-"
        print(f"{h:<16} {na(a, a_ok):>4} {na(b_h.get(h, 0), b_ok):>4} {na(c_h.get(h, 0), c_ok):>4} "
              f"{('' if r is None else f'{r:,}'):>9}   {detail}")
        # Tagessumme = die groesste belegte Einzelgroesse der Stunde, nicht A+B+C: dieselbe
        # Beendigung kann in A UND C stehen (FATAL ERROR, dann Containerende). Summieren
        # wuerde doppelt zaehlen.
        per_day[h[:10]] += max(a if a_ok else 0, b_h.get(h, 0) if b_ok else 0, c_h.get(h, 0) if c_ok else 0)
    print("-" * len(head))
    print()
    print("Tagessummen (max(A,B,C) je Stunde, aufsummiert — A+B+C waere Doppelzaehlung):")
    for d in sorted(per_day):
        print(f"  {d}  {per_day[d]:>4}")
    print()
    print("Bezugspunkt: 04.10=2  05.10=28  06.10=38  07.10=44 (nur A, also Untergrenzen)")
    print("exitCodes gesamt: " + ("  ".join(f"{c}={exit_totals[c]}"
          for c in sorted(exit_totals, key=lambda c: -exit_totals[c])) if a_ok else "n/a"))
    print(f"A={na(sum(exit_totals.values()), a_ok)}  B={na(sum(b_h.values()), b_ok)}  "
          f"C={na(sum(c_h.values()), c_ok)}")
    if not (a_ok and b_ok and c_ok):
        fehlt = [n for n, ok in (("A", a_ok), ("B", b_ok), ("C", c_ok)) if not ok]
        print()
        print(f"!! UNVOLLSTAENDIG: {', '.join(fehlt)} nicht gemessen (siehe Meldungen oben). "
              f"Die Tagessummen sind damit Untergrenzen und taugen NICHT als Abnahme.")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
