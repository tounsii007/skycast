#!/usr/bin/env python3
"""
ABSTURZRATE DER FRONTEND-REPLICAS — die Messgroesse, gegen die jeder Eingriff geprueft wird.

WARUM DIESES SKRIPT UND NICHT `journalctl | grep`: der Zaehler, mit dem die Lage am 07.10.2026
aufgenommen wurde, zaehlte 85 Container-Beendigungen (83 x exitCode=139, 2 x 137) zwischen dem
04.10. und dem 07.10. 10:00 UTC. Diese Zahl ist eine UNTERGRENZE, und zwar aus einem Grund, der
sich nicht wegdiskutieren laesst: `docker inspect -f '{{.RestartCount}}'` stand bei beiden
laufenden Replicas auf 0, obwohl ihr Log ZWEI `Ready in`-Banner enthielt. Next startet den
Server im Container selbst neu, ohne dass der Container stirbt — und genau diese Neustarts
fehlen in jeder Statistik, die nur Docker befragt. Wer die 85 als "die Absturzrate" nimmt,
misst die falsche Groesse und bewertet danach seine Fixes.

Dieses Skript zaehlt deshalb BEIDE Ereignisarten je Stunde:

  A) CONTAINER-ENDEN   — aus `journalctl -u docker`. Pro Ende steht dort der exitCode, der hier
                         mitgefuehrt wird (139 / 137 / 134 / 0 sind verschiedene Todesarten und
                         duerfen nicht zu einer Zahl verschmelzen).
  B) IN-CONTAINER-STARTS — aus `docker logs -t` je Replica: jedes `Ready in`-Banner ist ein
                         Serverstart. Das ERSTE Banner eines Container-Lebens gehoert zum Start
                         des Containers und wird NICHT als Neustart gezaehlt; jedes weitere ist
                         ein Neustart, den (A) nicht sieht.

AUSGABE: eine Zeile je UTC-Stunde mit beiden Zahlen und der Summe, plus eine Tagessumme. Die
Tagessummen des Ausgangsbefunds sind 2 / 28 / 38 / 17 (04.-07.10.) — der Bezugspunkt, gegen den
eine Verbesserung behauptet werden darf.

NUR LESEN. Das Skript startet, stoppt und veraendert nichts. Es ist absichtlich so gebaut, dass
es auf der Kiste nichts kostet: `journalctl` wird EINMAL mit Zeitfenster aufgerufen, `docker logs`
je Container einmal mit `--since`, und es wird nichts im Speicher gehalten ausser den Zaehlern.
Das ist kein Luxus — am 21.09.2026 hat ein Diagnosewerkzeug (--heapsnapshot-near-heap-limit) auf
genau dieser Kiste den Swap-Sturm ausgeloest, den es vermessen sollte. Eine Sonde, die die Lage
veraendert, ist hier wertlos.

AUFRUF (auf dem VPS, als root):
    python3 deploy/crash-rate.py                 # die letzten 72 h
    python3 deploy/crash-rate.py --since '2026-10-04' --until '2026-10-07 10:00'
    python3 deploy/crash-rate.py --service frontend --json

ABNAHME EINES EINGRIFFS: mindestens 12 h nebeneinander, VOR und NACH, mit vergleichbarer
Crawler-Last. Die Last gehoert dazu: die Rate stieg 2 -> 28 -> 38 -> 17, und der 07.10. ist
nicht deshalb besser, weil etwas repariert wurde, sondern weil der Tag um 10:00 UTC endete.
Ohne die Last je Stunde daneben ist jede Ratenaussage unbelegt — darum die Spalte `req` (NGINX-
Zugriffe je Stunde), wenn das Zugriffslog erreichbar ist.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone

# ── Ereignismuster ──────────────────────────────────────────────────────────────────────────
# dockerd meldet ein Container-Ende so (Beispiel, gekuerzt):
#   level=info msg="ignoring event" ... container=abc123 ... exitCode=139
#   level=warning msg="restarting container" container=abc123 exitCode=139
# Die Formulierung wechselt mit der dockerd-Version, der exitCode steht aber immer als
# `exitCode=<n>` da. Darum wird auf exitCode gematcht und der Containername separat gesucht:
# ein Muster, das die ganze Zeile beschreiben will, bricht beim naechsten dockerd-Update.
RE_EXIT_CODE = re.compile(r"exitCode=(\d+)")
RE_CONTAINER = re.compile(r"container=([0-9a-f]{12,64})")
RE_NAME = re.compile(r"name=([A-Za-z0-9_.-]+)")

# Das Startbanner des Next-Servers. `Ready in 1234ms` — mit ANSI-Farben und einem Haken davor,
# darum wird nur auf die Wortfolge gematcht und nicht auf den Zeilenanfang.
RE_READY = re.compile(r"Ready in\s")

# `docker logs -t` stellt jeder Zeile einen RFC3339Nano-Zeitstempel voran.
RE_TS = re.compile(r"^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})")


def run(cmd: list[str], timeout: int = 120) -> str:
    """Ein Kommando lesen. Fehler sind hier KEINE Ausnahme, sondern eine leere Antwort mit
    Hinweis auf stderr: die Sonde soll eine Teilauskunft geben, nicht abbrechen, wenn etwa
    `journalctl` da ist und `docker logs` fuer einen Container nicht."""
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)
    except FileNotFoundError:
        print(f"!! nicht gefunden: {cmd[0]}", file=sys.stderr)
        return ""
    except subprocess.TimeoutExpired:
        print(f"!! Zeitueberschreitung: {' '.join(cmd[:3])}", file=sys.stderr)
        return ""
    if p.returncode != 0 and not p.stdout:
        print(f"!! {' '.join(cmd[:3])} -> rc={p.returncode}: {p.stderr.strip()[:200]}", file=sys.stderr)
    return p.stdout


def hour_key(ts: datetime) -> str:
    return ts.strftime("%Y-%m-%d %H")


def parse_journal_exits(since: str, until: str, service: str) -> tuple[dict, dict]:
    """(A) Container-Enden je Stunde, aufgeschluesselt nach exitCode.

    `journalctl -o short-iso-precise` liefert einen sortierbaren Zeitstempel. `-u docker` statt
    `docker events`, weil events nur live sind — die Vergangenheit steht ausschliesslich im
    Journal."""
    # `--utc` IST PFLICHT, NICHT KOSMETIK. `-o short-iso-precise` stempelt in der ORTSZEIT des
    # Hosts. Steht der VPS nicht auf UTC, landet jeder Absturz in der falschen Stunde — und weil
    # `docker logs -t` (Teil B) immer UTC liefert, waeren die beiden Haelften dieser Messung um
    # den Zeitzonen-Offset gegeneinander verschoben. Das erzeugt genau die Art Scheinbefund, die
    # diese Sonde ausschliessen soll: eine Korrelation zwischen Last und Abstuerzen, die nur der
    # Stundenversatz ist. Der Ausgangsbefund rechnet in UTC, also rechnet hier alles in UTC.
    out = run([
        "journalctl", "-u", "docker", "--no-pager", "--utc", "-o", "short-iso-precise",
        "--since", since, "--until", until,
    ], timeout=300)

    per_hour: dict[str, dict[str, int]] = defaultdict(lambda: defaultdict(int))
    totals: dict[str, int] = defaultdict(int)
    # Containername ist in der dockerd-Zeile oft nur die ID. Wir filtern daher NICHT nach
    # Service, sondern zaehlen alle Enden und weisen sie, wo ein Name dasteht, dem Service zu.
    # Ein Ende ohne Namen wird mitgezaehlt und als `unknown` gefuehrt — lieber eine Zeile zu
    # viel im Bericht als ein Absturz, der aus der Statistik faellt.
    for line in out.splitlines():
        m = RE_EXIT_CODE.search(line)
        if not m:
            continue
        code = m.group(1)
        ts_m = RE_TS.search(line.split(" ", 1)[0]) or RE_TS.search(line)
        if not ts_m:
            continue
        try:
            ts = datetime.strptime(ts_m.group(1), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc)
        except ValueError:
            continue
        name_m = RE_NAME.search(line)
        name = name_m.group(1) if name_m else ""
        if service and name and service not in name:
            continue
        per_hour[hour_key(ts)][code] += 1
        totals[code] += 1
    return per_hour, totals


def parse_incontainer_restarts(since: str, service: str) -> tuple[dict, int]:
    """(B) Serverstarts INNERHALB eines laufenden Containers.

    Je Container: alle `Ready in`-Banner mit Zeitstempel. Das erste Banner gehoert zum
    Containerstart selbst und ist kein Neustart — es wird abgezogen. Alles weitere ist ein
    Neustart, den Docker nie gemeldet hat."""
    ids = run(["docker", "ps", "-a", "--filter", f"name={service}", "--format", "{{.ID}} {{.Names}}"])
    per_hour: dict[str, int] = defaultdict(int)
    total = 0
    for row in ids.splitlines():
        parts = row.split()
        if not parts:
            continue
        cid = parts[0]
        logs = run(["docker", "logs", "-t", "--since", since, cid], timeout=180)
        stamps: list[datetime] = []
        for line in logs.splitlines():
            if not RE_READY.search(line):
                continue
            ts_m = RE_TS.search(line)
            if not ts_m:
                continue
            try:
                stamps.append(datetime.strptime(ts_m.group(1), "%Y-%m-%dT%H:%M:%S").replace(tzinfo=timezone.utc))
            except ValueError:
                continue
        # Erstes Banner = Containerstart, nicht Neustart.
        for ts in stamps[1:]:
            per_hour[hour_key(ts)] += 1
            total += 1
    return per_hour, total


def parse_requests(since_dt: datetime, until_dt: datetime, access_glob: str) -> dict[str, int]:
    """NGINX-Zugriffe je Stunde — die Last, ohne die eine Ratenaussage nichts heisst.

    Fehlt das Log, bleibt die Spalte leer; das ist kein Fehler, nur weniger Aussage."""
    import glob
    import gzip
    import os

    per_hour: dict[str, int] = defaultdict(int)
    files = sorted(glob.glob(access_glob))
    if not files:
        return per_hour
    # Nur Dateien, die das Fenster beruehren koennen (mtime >= since). Ein Jahr Zugriffslogs
    # durchzulesen, um 72 h zu zaehlen, waere genau die Art Sonde, die hier Schaden macht.
    cutoff = since_dt.timestamp() - 86400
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
                    if since_dt <= ts <= until_dt:
                        per_hour[ts.strftime("%Y-%m-%d %H")] += 1
        except OSError:
            continue
    return per_hour


def main() -> int:
    ap = argparse.ArgumentParser(description="Absturzrate der Frontend-Replicas je Stunde.")
    ap.add_argument("--since", default="72 hours ago", help="journalctl-Zeitangabe (Default: 72 hours ago)")
    ap.add_argument("--until", default="now", help="journalctl-Zeitangabe (Default: now)")
    ap.add_argument("--service", default="frontend", help="Teil des Containernamens (Default: frontend)")
    ap.add_argument("--access-log", default="/opt/weathervio/logs/nginx/access-*.log*",
                    help="Glob der NGINX-Zugriffslogs fuer die Lastspalte")
    ap.add_argument("--json", action="store_true", help="Maschinenlesbar statt Tabelle")
    args = ap.parse_args()

    exits_h, exit_totals = parse_journal_exits(args.since, args.until, args.service)
    restarts_h, restart_total = parse_incontainer_restarts(args.since, args.service)

    hours = sorted(set(exits_h) | set(restarts_h))
    if not hours:
        print("Keine Ereignisse im Fenster. Laeuft das Skript auf dem VPS, und ist `journalctl -u docker` lesbar?",
              file=sys.stderr)
        return 1

    # Lastspalte: Fenster aus den gefundenen Stunden ableiten.
    try:
        since_dt = datetime.strptime(hours[0], "%Y-%m-%d %H").replace(tzinfo=timezone.utc)
        until_dt = datetime.strptime(hours[-1], "%Y-%m-%d %H").replace(tzinfo=timezone.utc) + timedelta(hours=1)
        reqs = parse_requests(since_dt, until_dt, args.access_log)
    except ValueError:
        reqs = {}

    if args.json:
        print(json.dumps({
            "hours": [{
                "hour": h,
                "container_exits": dict(exits_h.get(h, {})),
                "incontainer_restarts": restarts_h.get(h, 0),
                "requests": reqs.get(h),
                "total": sum(exits_h.get(h, {}).values()) + restarts_h.get(h, 0),
            } for h in hours],
            "exit_code_totals": dict(exit_totals),
            "incontainer_restart_total": restart_total,
            "grand_total": sum(exit_totals.values()) + restart_total,
        }, indent=2))
        return 0

    codes = sorted(exit_totals, key=lambda c: -exit_totals[c])
    print(f"Absturzrate `{args.service}` je UTC-Stunde")
    print(f"  A = Container-Enden (Docker)   B = Serverstarts IM Container (Next)   req = NGINX-Zugriffe")
    print()
    head = f"{'Stunde (UTC)':<16} {'A':>4} {'B':>4} {'A+B':>5} {'req':>9}   exitCodes"
    print(head)
    print("-" * len(head))
    per_day: dict[str, int] = defaultdict(int)
    for h in hours:
        a_map = exits_h.get(h, {})
        a = sum(a_map.values())
        b = restarts_h.get(h, 0)
        r = reqs.get(h)
        detail = " ".join(f"{c}x{n}" for c, n in sorted(a_map.items(), key=lambda kv: -kv[1])) or "-"
        print(f"{h:<16} {a:>4} {b:>4} {a + b:>5} {('' if r is None else f'{r:,}'):>9}   {detail}")
        per_day[h[:10]] += a + b
    print("-" * len(head))
    print()
    print("Tagessummen (A+B):")
    for d in sorted(per_day):
        print(f"  {d}  {per_day[d]:>4}")
    print()
    print("Ausgangsbefund 07.10.2026 (nur A, also zu niedrig): 04.10=2  05.10=28  06.10=38  07.10=17")
    print(f"exitCodes gesamt: " + ("  ".join(f"{c}={exit_totals[c]}" for c in codes) or "-"))
    print(f"Serverstarts im Container (B) gesamt: {restart_total}")
    print(f"SUMME: {sum(exit_totals.values()) + restart_total}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
