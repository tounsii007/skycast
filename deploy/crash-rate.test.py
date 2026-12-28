#!/usr/bin/env python3
"""
Tests fuer deploy/crash-rate.py — die PARSER und die ZEITGRAMMATIK, nicht die Kommandos.

Warum das hier steht: eine Messsonde, deren Regexe und Zeitformate niemand nachgerechnet hat,
liefert eine Zahl, die wie ein Befund aussieht und keiner ist. Genau das ist passiert — die erste
Fassung gab EINEN `--since`-String an `journalctl` UND `docker logs` weiter, und weil `docker logs`
"72 hours ago" nicht versteht, blieb Spalte B still auf 0. Die Tests unten halten die Stellen
fest, an denen die Sonde luegen koennte:

  1. ZEITGRAMMATIK: `journalctl` bekommt `@<epoch>`, `docker logs` RFC3339 mit `Z`. Niemals eine
     Relativangabe an docker.
  2. UTC: das Journal stempelt in Ortszeit (darum `--utc`), `docker logs` in UTC. Vermischt
     wandern Abstuerze in die falsche Stunde.
  3. Das ERSTE `Ready in` eines Containers ist der Containerstart, kein Neustart.
  4. Ein gescheitertes Kommando ergibt `n/a`, NIE `0` — eine 0 in einer Zaehlspalte ist von
     "nicht gemessen" nicht zu unterscheiden.
  5. Ein Container-Ende OHNE `name=` darf nicht aus der Statistik fallen.

Aufruf:  python3 deploy/crash-rate.test.py
"""

from __future__ import annotations

import importlib.util
import pathlib
import re
import sys
from datetime import datetime, timezone

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("crash_rate", HERE / "crash-rate.py")
assert spec and spec.loader
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)

FAILS: list[str] = []
NOW = datetime(2026, 10, 7, 12, 0, 0, tzinfo=timezone.utc)
SINCE = datetime(2026, 10, 5, 0, 0, 0, tzinfo=timezone.utc)
UNTIL = datetime(2026, 10, 7, 0, 0, 0, tzinfo=timezone.utc)


def check(name, got, want) -> None:
    if got == want:
        print(f"  ok   {name}")
    else:
        print(f"  FAIL {name}\n         got  {got!r}\n         want {want!r}")
        FAILS.append(name)


# ── 1. Zeitgrammatik ────────────────────────────────────────────────────────────────────────
def test_time_grammar() -> None:
    print("1) Zeitgrammatik: zwei Werkzeuge, zwei Schreibweisen")
    # KEINE handgerechnete Epochenzahl als Erwartung: der erste Versuch stand hier mit einem
    # 2025er-Wert (1759622400 statt 1791158400) und haette das Skript falsch beschuldigt.
    # Geprueft wird der Vertrag — Epochenform UND dass sie auf denselben UTC-Zeitpunkt zurueckfuehrt.
    js = cr.for_journalctl(SINCE)
    check("journalctl: Epochenform @<ziffern>", bool(re.fullmatch(r"@\d+", js)), True)
    check("journalctl: Epoche trifft den UTC-Zeitpunkt",
          datetime.fromtimestamp(int(js[1:]), tz=timezone.utc), SINCE)
    check("docker bekommt RFC3339 Z", cr.for_docker(SINCE), "2026-10-05T00:00:00Z")
    # Die Regression: was an `docker logs --since` geht, darf keine Relativangabe sein.
    for spec_in in ("72h", "72 hours ago", "3d", "now"):
        s = cr.for_docker(cr.parse_moment(spec_in, NOW))
        ok = bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z", s))
        check(f"'{spec_in}' -> docker-taugliches RFC3339 ({s})", ok, True)


def test_parse_moment() -> None:
    print("2) Zeitangaben aufloesen")
    check("72h", cr.parse_moment("72h", NOW), datetime(2026, 10, 4, 12, tzinfo=timezone.utc))
    check("'72 hours ago'", cr.parse_moment("72 hours ago", NOW), datetime(2026, 10, 4, 12, tzinfo=timezone.utc))
    check("3d", cr.parse_moment("3d", NOW), datetime(2026, 10, 4, 12, tzinfo=timezone.utc))
    check("90m", cr.parse_moment("90m", NOW), datetime(2026, 10, 7, 10, 30, tzinfo=timezone.utc))
    check("now", cr.parse_moment("now", NOW), NOW)
    check("absolut als UTC", cr.parse_moment("2026-10-04", NOW),
          datetime(2026, 10, 4, tzinfo=timezone.utc))
    check("absolut mit Uhrzeit", cr.parse_moment("2026-10-07 10:00", NOW),
          datetime(2026, 10, 7, 10, tzinfo=timezone.utc))
    try:
        cr.parse_moment("vorgestern irgendwann", NOW)
        check("Unsinn wird abgelehnt", "kein Abbruch", "SystemExit")
    except SystemExit:
        check("Unsinn wird abgelehnt", "SystemExit", "SystemExit")


# ── 3. Journal ──────────────────────────────────────────────────────────────────────────────
JOURNAL = """\
2026-10-05T12:03:11.481902+0000 vps dockerd[912]: level=warning msg="restarting container" container=9f1c2d3e4a5b name=weathervio-frontend-1 exitCode=139
2026-10-05T12:41:02.110441+0000 vps dockerd[912]: level=warning msg="restarting container" container=aa1c2d3e4a5c name=weathervio-frontend-2 exitCode=139
2026-10-05T13:07:55.902001+0000 vps dockerd[912]: level=warning msg="restarting container" container=bb1c2d3e4a5d name=weathervio-frontend-1 exitCode=137
2026-10-05T13:30:00.000000+0000 vps dockerd[912]: level=info msg="shim reaped" container=cc1c2d3e4a5e exitCode=139
2026-10-05T14:00:00.000000+0000 vps dockerd[912]: level=warning msg="restarting container" container=dd1c2d3e4a5f name=weathervio-api exitCode=143
2026-10-05T14:10:00.000000+0000 vps dockerd[912]: level=info msg="no exit code here" container=ee1c2d3e4a60 name=weathervio-frontend-1
"""


def test_journal_exits() -> None:
    print("3) dockerd-Journal")
    cr.run = lambda *a, **k: JOURNAL
    per_hour, totals, ok = cr.parse_journal_exits(SINCE, UNTIL, "frontend")
    check("gemessen", ok, True)
    check("12 Uhr: zwei 139", dict(per_hour["2026-10-05 12"]), {"139": 2})
    check("13 Uhr: 137 + namenloses 139", dict(per_hour["2026-10-05 13"]), {"137": 1, "139": 1})
    check("14 Uhr: api gefiltert", dict(per_hour.get("2026-10-05 14", {})), {})
    check("Summen je Code", dict(totals), {"139": 3, "137": 1})


def test_journal_failure_is_not_zero() -> None:
    print("4) journalctl scheitert -> nicht gemessen")
    cr.run = lambda *a, **k: None
    per_hour, totals, ok = cr.parse_journal_exits(SINCE, UNTIL, "frontend")
    check("ok=False", ok, False)
    check("keine erfundenen Nullen", (dict(per_hour), dict(totals)), ({}, {}))


# ── 5. Containerlogs: B und C ───────────────────────────────────────────────────────────────
PS_OUT = "9f1c2d3e4a5b weathervio-frontend-1\n"
LOGS_OUT = """\
2026-10-05T12:00:01.000000000Z   ✓ Ready in 1840ms
2026-10-05T12:28:00.000000000Z  FATAL ERROR: Ineffective mark-compacts near heap limit
2026-10-05T12:31:02.000000000Z   ✓ Ready in 2210ms
2026-10-05T13:02:00.000000000Z  FATAL ERROR: Ineffective mark-compacts near heap limit
2026-10-05T13:05:00.000000000Z   ✓ Ready in 1990ms
2026-10-05T13:41:00.000000000Z  FATAL ERROR: Ineffective mark-compacts near heap limit
2026-10-05T13:44:00.000000000Z   ✓ Ready in 2050ms
"""


def test_container_logs() -> None:
    print("5) docker logs: B (Starts) und C (Haldentode)")
    cr.run = lambda cmd, timeout=120: PS_OUT if "ps" in cmd else LOGS_OUT
    b, c, b_ok, c_ok = cr.parse_container_logs(SINCE, UNTIL, "frontend")
    check("beide gemessen", (b_ok, c_ok), (True, True))
    # Erstes Banner (12:00) = Containerstart -> nicht gezaehlt. Bleiben 12:31, 13:05, 13:44.
    check("B: erstes Banner zaehlt nicht", dict(b), {"2026-10-05 12": 1, "2026-10-05 13": 2})
    check("C: FATAL ERROR je Stunde", dict(c), {"2026-10-05 12": 1, "2026-10-05 13": 2})
    check("B und C stimmen ueberein", sum(b.values()), sum(c.values()))


def test_single_banner_is_not_a_restart() -> None:
    print("6) nur ein Banner, kein Neustart")
    cr.run = lambda cmd, timeout=120: (
        PS_OUT if "ps" in cmd else "2026-10-05T12:00:01.000000000Z  ✓ Ready in 1840ms\n")
    b, c, b_ok, c_ok = cr.parse_container_logs(SINCE, UNTIL, "frontend")
    check("B=0 und gemessen", (dict(b), b_ok), ({}, True))


def test_docker_logs_failure_is_not_zero() -> None:
    """DIE REGRESSION. Scheitert `docker logs` (wie auf dem VPS mit '72 hours ago'), muss die
    Spalte als nicht gemessen durchschlagen — nicht als 0."""
    print("7) docker logs scheitert -> n/a, nicht 0")
    cr.run = lambda cmd, timeout=120: PS_OUT if "ps" in cmd else None
    b, c, b_ok, c_ok = cr.parse_container_logs(SINCE, UNTIL, "frontend")
    check("B nicht gemessen", b_ok, False)
    check("C nicht gemessen", c_ok, False)
    check("keine erfundenen Nullen", (dict(b), dict(c)), ({}, {}))


def test_no_matching_container() -> None:
    print("8) kein Container passt")
    cr.run = lambda cmd, timeout=120: "" if "ps" in cmd else ""
    b, c, b_ok, c_ok = cr.parse_container_logs(SINCE, UNTIL, "frontend")
    check("als nicht gemessen gefuehrt", (b_ok, c_ok), (False, False))


if __name__ == "__main__":
    for t in (test_time_grammar, test_parse_moment, test_journal_exits,
              test_journal_failure_is_not_zero, test_container_logs,
              test_single_banner_is_not_a_restart, test_docker_logs_failure_is_not_zero,
              test_no_matching_container):
        t()
    print()
    if FAILS:
        print(f"{len(FAILS)} Test(s) fehlgeschlagen: {', '.join(FAILS)}")
        sys.exit(1)
    print("alle Tests gruen")
