#!/usr/bin/env python3
"""
Tests fuer deploy/crash-rate.py — die PARSER, nicht die Kommandos.

Warum das hier steht: eine Messsonde, deren Regexe niemand nachgerechnet hat, liefert eine Zahl,
die wie ein Befund aussieht und keiner ist. Die beiden Haelften dieser Sonde lesen zwei
verschiedene Formate (dockerd-Journal und `docker logs -t`), und beide wechseln mit der Version
des Werkzeugs. Darum werden hier echte Zeilen eingespeist und die Zaehler geprueft — insbesondere
die drei Stellen, an denen die Sonde luegen koennte:

  1. UTC: das Journal stempelt in Ortszeit, `docker logs` in UTC. Wird das vermischt, wandern
     Abstuerze in die falsche Stunde.
  2. Das ERSTE `Ready in` eines Containers ist der Containerstart, kein Neustart.
  3. Ein Container-Ende OHNE `name=` darf nicht aus der Statistik fallen.

Aufruf:  python3 deploy/crash-rate.test.py
"""

from __future__ import annotations

import importlib.util
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("crash_rate", HERE / "crash-rate.py")
assert spec and spec.loader
cr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cr)

FAILS: list[str] = []


def check(name: str, got, want) -> None:
    if got == want:
        print(f"  ok   {name}")
    else:
        print(f"  FAIL {name}\n         got  {got!r}\n         want {want!r}")
        FAILS.append(name)


# ── (A) dockerd-Journal ─────────────────────────────────────────────────────────────────────
# Echte Zeilenform von `journalctl -u docker --utc -o short-iso-precise`.
JOURNAL = """\
2026-10-05T12:03:11.481902+0000 vps dockerd[912]: time="2026-10-05T12:03:11Z" level=warning msg="restarting container" container=9f1c2d3e4a5b name=weathervio-frontend-1 exitCode=139
2026-10-05T12:41:02.110441+0000 vps dockerd[912]: time="2026-10-05T12:41:02Z" level=warning msg="restarting container" container=aa1c2d3e4a5c name=weathervio-frontend-2 exitCode=139
2026-10-05T13:07:55.902001+0000 vps dockerd[912]: time="2026-10-05T13:07:55Z" level=warning msg="restarting container" container=bb1c2d3e4a5d name=weathervio-frontend-1 exitCode=137
2026-10-05T13:30:00.000000+0000 vps dockerd[912]: time="2026-10-05T13:30:00Z" level=info msg="shim reaped" container=cc1c2d3e4a5e exitCode=139
2026-10-05T14:00:00.000000+0000 vps dockerd[912]: time="2026-10-05T14:00:00Z" level=warning msg="restarting container" container=dd1c2d3e4a5f name=weathervio-api exitCode=143
2026-10-05T14:10:00.000000+0000 vps dockerd[912]: time="2026-10-05T14:10:00Z" level=info msg="no exit code here" container=ee1c2d3e4a60 name=weathervio-frontend-1
"""


def test_journal_exits() -> None:
    print("A) dockerd-Journal")
    cr.run = lambda *a, **k: JOURNAL  # type: ignore[assignment]
    per_hour, totals = cr.parse_journal_exits("x", "y", "frontend")

    # 12:00 -> zwei 139er; 13:00 -> ein 137 plus das namenlose 139 (darf NICHT verschwinden).
    check("12 Uhr: zwei 139", dict(per_hour["2026-10-05 12"]), {"139": 2})
    check("13 Uhr: 137 und namenloses 139", dict(per_hour["2026-10-05 13"]), {"137": 1, "139": 1})
    # Der api-Container (143) ist ein anderer Service und wird herausgefiltert.
    check("14 Uhr: api gefiltert", dict(per_hour.get("2026-10-05 14", {})), {})
    # Zeile ohne exitCode zaehlt nicht.
    check("Summen je Code", dict(totals), {"139": 3, "137": 1})


def test_journal_is_read_as_utc() -> None:
    """Die Stunde kommt aus dem Zeitstempel der Zeile, nicht aus der lokalen Uhr des Lesers."""
    print("A2) Stundenbildung")
    cr.run = lambda *a, **k: (
        '2026-10-06T23:59:59.000000+0000 vps dockerd[912]: msg="restarting container" '
        'container=1a2b3c4d5e6f name=weathervio-frontend-1 exitCode=139\n'
    )  # type: ignore[assignment]
    per_hour, _ = cr.parse_journal_exits("x", "y", "frontend")
    check("23:59 bleibt in Stunde 23", list(per_hour.keys()), ["2026-10-06 23"])


# ── (B) docker logs ─────────────────────────────────────────────────────────────────────────
PS_OUT = "9f1c2d3e4a5b weathervio-frontend-1\n"
# Vier Banner in EINEM Containerleben: das erste ist der Start, die drei weiteren sind
# In-Container-Neustarts, die Docker nie gemeldet hat.
LOGS_OUT = """\
2026-10-05T12:00:01.000000000Z   \x1b[32m\xe2\x9c\x93\x1b[0m Ready in 1840ms
2026-10-05T12:20:00.000000000Z  some other line
2026-10-05T12:31:02.000000000Z   \xe2\x9c\x93 Ready in 2210ms
2026-10-05T13:05:00.000000000Z   \xe2\x9c\x93 Ready in 1990ms
2026-10-05T13:44:00.000000000Z   \xe2\x9c\x93 Ready in 2050ms
"""


def test_incontainer_restarts() -> None:
    print("B) docker logs: Serverstarts im Container")

    def fake_run(cmd, timeout=120):
        return PS_OUT if "ps" in cmd else LOGS_OUT

    cr.run = fake_run  # type: ignore[assignment]
    per_hour, total = cr.parse_incontainer_restarts("x", "frontend")
    # Erstes Banner (12:00) = Containerstart -> nicht gezaehlt. Bleiben 12:31, 13:05, 13:44.
    check("erstes Banner ist kein Neustart", dict(per_hour), {"2026-10-05 12": 1, "2026-10-05 13": 2})
    check("Summe B", total, 3)


def test_single_banner_is_not_a_restart() -> None:
    """Ein Container, der genau einmal gestartet ist, hat NULL Neustarts — das ist der Fall,
    in dem `RestartCount=0` und das Log uebereinstimmen."""
    print("B2) nur ein Banner")

    def fake_run(cmd, timeout=120):
        return PS_OUT if "ps" in cmd else "2026-10-05T12:00:01.000000000Z  \xe2\x9c\x93 Ready in 1840ms\n"

    cr.run = fake_run  # type: ignore[assignment]
    per_hour, total = cr.parse_incontainer_restarts("x", "frontend")
    check("keine Neustarts", (dict(per_hour), total), ({}, 0))


if __name__ == "__main__":
    test_journal_exits()
    test_journal_is_read_as_utc()
    test_incontainer_restarts()
    test_single_banner_is_not_a_restart()
    print()
    if FAILS:
        print(f"{len(FAILS)} Test(s) fehlgeschlagen: {', '.join(FAILS)}")
        sys.exit(1)
    print("alle Tests gruen")
