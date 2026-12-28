#!/usr/bin/env python3
"""
Tests fuer deploy/route-5xx.py — der PARSER, die FALTUNG und die vier Fallen.

Warum das hier steht: eine Auswertung, deren Regex und deren Normalisierung niemand nachgerechnet
hat, liefert eine Tabelle, die wie ein Befund aussieht und keiner ist. Die Stellen, an denen diese
Sonde luegen koennte, sind benennbar, und genau sie stehen unten:

  1. HOST. Auf derselben IP liegen fremde Hostnamen (gemessen: Googlebot holte robots.txt mit
     host=acres.uk). Ohne Filter wandert deren Status in unsere Tabelle.
  2. GOOGLE AM NETZ. Die UA-Zeichenkette ist eine Behauptung — 1.833 von 9.972 "Googlebot"-Zeilen
     kamen aus fremden Netzen. Eine Zeile mit Googlebot-UA aus 1.2.3.4 darf NICHT als Google
     zaehlen, und dieselbe Zeile MIT --agent-ua muss es.
  3. 429/499 GETRENNT. Beide duerfen weder in 4xx noch in 5xx landen — sonst ist "wir waren
     kaputt" von "wir haben abgewiesen" nicht mehr zu unterscheiden.
  4. PERZENTIL OHNE INTERPOLATION. p90 muss ein Wert sein, der wirklich gemessen wurde.

Dazu die Faltung selbst: die ANSICHT muss woertlich stehenbleiben (/climate und /rain-nowcast
waren im Oktober Median 11,4 s gegen 1,9 s — zwei Befunde, nicht einer), Ort und Sprache nicht.

Aufruf:  python3 deploy/route-5xx.test.py
"""

from __future__ import annotations

import importlib.util
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("route_5xx", HERE / "route-5xx.py")
assert spec and spec.loader
r5 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r5)

FAILS: list[str] = []


def check(name: str, got, want) -> None:
    if got != want:
        FAILS.append(f"{name}: erwartet {want!r}, bekommen {got!r}")


def line(uri: str, status: int = 200, *, ip: str = "203.0.113.9", rt: str = "0.100",
         host: str = "weathervio.com", agent: str = "Mozilla/5.0") -> str:
    return (f'2026-10-07T09:15:22+00:00 {ip} "GET {uri} HTTP/2.0" status={status} '
            f'bytes=1234 rt={rt} ut={rt} us={status} uaddr=127.0.0.1:3000 host={host} '
            f'agent="{agent}"')


# ── 1. Der Parser trifft das echte Format ────────────────────────────────────────────────────
m = r5.LINE.match(line("/de/weather/germany/berlin", 503, rt="7.420"))
check("Parser trifft", m is not None, True)
if m:
    check("status", m.group("status"), "503")
    check("rt", m.group("rt"), "7.420")
    check("host", m.group("host"), "weathervio.com")
    check("uri", m.group("uri"), "/de/weather/germany/berlin")

# Eine Zeile mit leerem URI (nginx schreibt das bei abgebrochenen Anfragen) darf den Lauf nicht
# kippen — sie wird geparst und faellt in "/".
check("leerer URI parst", r5.LINE.match(line("", 400)) is not None, True)

# ── 2. Die Faltung: Ansicht woertlich, Ort und Sprache generisch ─────────────────────────────
check("EN Ortsseite", r5.family("/weather/germany/berlin"), "/weather/<a>/<b>")
check("lokalisierte Ortsseite", r5.family("/de/weather/germany/berlin"), "/<lang>/weather/<a>/<b>")
# Beide muessen auf DIESELBE Familie fallen, sonst steht eine Ansicht 36-mal in der Tabelle.
check("alle Sprachen fallen zusammen",
      r5.family("/ja/weather/germany/berlin"), r5.family("/de/weather/germany/berlin"))
# Verschiedene ANSICHTEN duerfen NICHT zusammenfallen — das ist der ganze Zweck.
check("Ansichten bleiben getrennt",
      r5.family("/climate/berlin") != r5.family("/rain-nowcast/germany/berlin"), True)
# Einsegment-Ansicht (climate-risk traegt den Ortsslug OHNE Laendersegment).
check("climate-risk einsegmentig", r5.family("/climate-risk/toulouse"), "/climate-risk/<a>")
check("climate-risk lokalisiert", r5.family("/uk/climate-risk/toulouse"), "/<lang>/climate-risk/<a>")
# Unter-Hubs sind eigene Seitentypen und duerfen nicht zu <a> werden.
check("Kontinent-Hub", r5.family("/best-time-to-visit/continent/europe"),
      "/best-time-to-visit/continent/<a>")
check("Land-Hub", r5.family("/beach-weather/country/spain"), "/beach-weather/country/<a>")
check("nackter Hub", r5.family("/best-time-to-visit"), "/best-time-to-visit")
# Beiwerk als Block, nicht je Datei.
check("next-Brocken", r5.family("/_next/static/chunks/main-abc.js"), "/_next/*")
check("og-Bild", r5.family("/og/city?name=Berlin"), "/og/*")
check("Wurzel", r5.family("/"), "/")
# Die Abfrage gehoert nicht in die Familie.
check("Query faellt weg", r5.family("/weather/germany/berlin?x=1"), "/weather/<a>/<b>")
# "us" ist KEINE Sprache — ein zweibuchstabiges erstes Segment darf nicht blind als
# Sprachpraefix abgeschnitten werden. Es bleibt woertlich stehen und traegt KEIN <lang>.
# (Die Gegenprobe: "uk" IST eine Sprache — Ukrainisch — und wird abgeschnitten.)
check("us wird nicht als Sprache abgeschnitten", "<lang>" in r5.family("/us/weather/x"), False)
check("us bleibt woertlich", r5.family("/us/weather/x").startswith("/us/"), True)
check("uk IST eine Sprache", r5.family("/uk/weather/germany/berlin"), "/<lang>/weather/<a>/<b>")

# ── 3. Google am NETZ, nicht am User-Agent ───────────────────────────────────────────────────
check("echte Google-Adresse", r5.is_google("66.249.66.1"), True)
check("Google IPv6", r5.is_google("2001:4860:4801:1::1"), True)
check("fremde Adresse", r5.is_google("1.2.3.4"), False)
check("kaputte Adresse wirft nicht", r5.is_google("nicht-eine-ip"), False)

# ── 4. Die Eimer trennen 429 und 499 von 4xx und 5xx ─────────────────────────────────────────
b = r5.Bucket()
for st in (200, 301, 404, 429, 499, 500, 502, 503, 504):
    b.add(st, 0.5)
check("Anfragen gesamt", b.n, 9)
check("2xx", b.s2, 1)
check("3xx", b.s3, 1)
check("4xx ohne 429/499", b.s4, 1)
check("429 eigene Spalte", b.r429, 1)
check("499 eigene Spalte", b.r499, 1)
check("5xx", b.s5, 4)

# ── 5. Perzentil ohne Interpolation ──────────────────────────────────────────────────────────
vals = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0]
check("Median ist ein gemessener Wert", r5.pct(vals, 0.5) in vals, True)
check("p90", r5.pct(vals, 0.9), 9.0)
check("p100", r5.pct(vals, 1.0), 10.0)
check("leer ergibt 0, nicht Absturz", r5.pct([], 0.9), 0.0)

# ── 6. Der Durchlauf: Host-Filter und Google-Erkennung im Zusammenspiel ──────────────────────
import tempfile  # noqa: E402

with tempfile.TemporaryDirectory() as d:
    p = pathlib.Path(d) / "access-test.log"
    p.write_text("\n".join([
        line("/weather/germany/berlin", 500),                                   # unser Host
        line("/weather/germany/berlin", 200),
        line("/robots.txt", 444, host="acres.uk"),                              # FREMDER Host
        line("/weather/france/lyon", 503, ip="66.249.66.1",
             agent="Mozilla/5.0 (compatible; Googlebot/2.1)"),                  # echtes Google
        line("/weather/spain/madrid", 503, ip="1.2.3.4",
             agent="Mozilla/5.0 (compatible; Googlebot/2.1)"),                  # BEHAUPTET Google
        line("/weather/italy/rome", 200, rt="-"),                               # rt nicht gemessen
    ]) + "\n", encoding="utf-8")

    buckets, seen, parsed, skipped = r5.scan([p], "weathervio.com", False, False)
    check("alle Zeilen gelesen", seen, 6)
    check("alle Zeilen geparst", parsed, 6)
    # Die Falle: ohne host-Filter stuende der fremde 444 in unserer Tabelle.
    check("fremder Host verworfen", skipped, 1)
    check("robots.txt nicht gezaehlt", "/robots.txt" in buckets, False)
    check("Ortsseiten gefaltet", buckets["/weather/<a>/<b>"].n, 5)
    check("5xx gezaehlt", buckets["/weather/<a>/<b>"].s5, 3)
    # rt="-" darf die Latenzliste nicht mit einer 0 verfaelschen.
    check("rt ohne Messung faellt raus", len(buckets["/weather/<a>/<b>"].rt), 4)

    # Google am NETZ: nur die eine echte Zeile.
    g_net, *_ = r5.scan([p], "weathervio.com", True, False)
    check("Google am Netz", sum(b.n for b in g_net.values()), 1)
    check("Google am Netz: 5xx", sum(b.s5 for b in g_net.values()), 1)
    # Google am USER-AGENT: beide, die es behaupten. Die Differenz IST der Befund.
    g_ua, *_ = r5.scan([p], "weathervio.com", True, True)
    check("Google am UA zaehlt die Faelschung mit", sum(b.n for b in g_ua.values()), 2)

    # --host ANY nimmt den fremden Host bewusst mit.
    any_b, _, _, skip_any = r5.scan([p], None, False, False)
    check("host ANY verwirft nichts", skip_any, 0)
    check("host ANY sieht robots.txt", "/robots.txt" in any_b, True)

if FAILS:
    print(f"FEHLGESCHLAGEN ({len(FAILS)}):", file=sys.stderr)
    for f in FAILS:
        print("  - " + f, file=sys.stderr)
    sys.exit(1)
print("route-5xx: alle Zusagen gehalten")
