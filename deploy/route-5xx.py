#!/usr/bin/env python3
"""
STATUSCODES UND ANTWORTZEITEN JE ROUTENFAMILIE — aus den nginx-Tageslogs.

WOFUER. Die Search Console meldet eine Zahl ("Serverfehler (5xx): 459 URLs") und keine Ursache.
Die Tageslogs tragen beides, nur nicht in lesbarer Form: 9 GB mit einer Zeile je Anfrage. Dieses
Skript faltet sie zu einer Tabelle je ROUTENFAMILIE — /<lang>/weather/<country>/<city> ist EINE
Zeile, nicht 600.000 — mit Statusverteilung und Latenzperzentilen.

WARUM EIN SKRIPT IM REPO UND NICHT WIEDER EINS IM SCRATCHPAD. Die Auswertung vom 04.-07.10.2026
(203.559 x 5xx, Google verlor 19,1 % seiner Seitenversuche) lief mit `scanalyse.py` und
`fiveanalyse.py` im Scratchpad. Scratchpad ist untracked: die Skripte sind weg, die Zahlen stehen
nur noch in einer Notiz, und die naechste Messung faengt wieder bei null an. Eine Messgroesse, die
man nicht reproduzieren kann, ist keine.

── DIE VIER FALLEN, DIE HIER EINGEBAUT SIND ──────────────────────────────────────────────────

1. HOST FILTERN. Auf dieser IP landen fremde Hostnamen. Googlebot holte `/robots.txt` mit
   `host=acres.uk` und bekam 444 — wer ohne host-Filter zaehlt, erfindet daraus einen Defekt auf
   der eigenen Seite. Vorgabe ist deshalb `--host weathervio.com`; `--host ANY` schaltet es
   bewusst ab und sagt es in der Kopfzeile.

2. GOOGLEBOT UEBER DIE ADRESSE, NICHT UEBER DEN USER-AGENT. Am 21.08.2026 trugen 1.833 von 9.972
   "Googlebot"-Anfragen eine Adresse, an der Google nicht sitzt. Die UA-Zeichenkette ist eine
   Behauptung des Aufrufers. Erkannt wird deshalb am Netz (dieselben Praefixe wie
   `$google_verified` in deploy/nginx.conf); `--agent-ua` kehrt das fuer einen Vergleich um und
   die beiden Zahlen nebeneinander SIND der Befund.

3. 429 IST KEIN 5xx. Die eigene Drossel antwortet 429 (`limit_req_status 429`), und am 04.10.2026
   traf sie 386-mal bingbot. In einer Spalte "nicht 200" verschwindet der Unterschied zwischen
   "wir waren kaputt" und "wir haben abgewiesen". Beide bekommen eigene Spalten, und 499
   ("Client hat aufgelegt", 7.743-mal von Bing) ebenfalls.

4. PERZENTILE, NICHT MITTELWERTE. Googles Median stieg im Oktober von 2,18 s auf 8-9,7 s, sein p90
   auf 68-70 s. Ein Mittelwert haette beides verwischt; der Deckel 150 s im Maximum ist das
   Leselimit des Proxys und keine Antwortzeit.

AUFRUF
    python3 deploy/route-5xx.py /logs/nginx/access-2026-10-07.log
    python3 deploy/route-5xx.py /logs/nginx/errors-*.log --top 40
    python3 deploy/route-5xx.py access-*.log --only-google --min-requests 1
    python3 deploy/route-5xx.py access-*.log --host ANY --agent-ua

Liest .log und .gz. Sortiert nach 5xx-Anzahl, nicht nach Verkehr: die Tabelle soll die Routen
oben zeigen, die scheitern, nicht die, die haeufig sind.
"""

from __future__ import annotations

import argparse
import gzip
import ipaddress
import re
import sys
from collections import defaultdict
from pathlib import Path

# ── Zeilenformat (log_format app_main, deploy/nginx.conf) ────────────────────────────────────
#   2026-10-07T09:15:22+00:00 66.249.66.1 "GET /de/weather/germany/berlin HTTP/2.0" status=200
#   bytes=59021 rt=1.234 ut=1.100 us=200 uaddr=127.0.0.1:3000 host=weathervio.com agent="..."
LINE = re.compile(
    r'^(?P<ts>\S+) (?P<ip>\S+) "(?P<method>\S+) (?P<uri>\S*) [^"]*" '
    r"status=(?P<status>\d+) bytes=\S+ rt=(?P<rt>\S+) ut=(?P<ut>\S+) us=(?P<us>\S+) "
    r"uaddr=(?P<uaddr>\S+) host=(?P<host>\S+) "
)

# Dieselben Praefixe, die `$google_verified` in deploy/nginx.conf fuehrt. Die Datei dort zieht
# zusaetzlich /etc/nginx/runtime/google-nets*.map von Google selbst; diese Liste ist die
# fest verdrahtete Haelfte und reicht, um die UA-Behauptung zu widerlegen.
GOOGLE_NETS = [
    ipaddress.ip_network(n)
    for n in ("66.249.64.0/19", "64.233.160.0/19", "72.14.192.0/18", "209.85.128.0/17",
              "192.178.0.0/15", "34.100.182.96/28", "2001:4860::/32")
]

# Die SEO-Sprachpraefixe. Ein zweibuchstabiges erstes Segment ist nicht automatisch eine Sprache
# ("us" koennte ein Slug sein), darum eine Liste statt eines Musters.
SEO_LANGS = {
    "ar", "bg", "ca", "cs", "da", "de", "el", "es", "et", "fa", "fi", "fr", "hr", "hu", "id",
    "is", "it", "ja", "ko", "lt", "lv", "nl", "no", "pl", "pt", "ro", "ru", "sk", "sl", "sr",
    "sv", "th", "tr", "uk", "vi", "zh",
}


def is_google(ip: str) -> bool:
    """Adresse in einem Google-Netz? Eine kaputte Adresse ist NICHT Google (und nicht ein Fehler:
    hinter einem Proxy steht dort gelegentlich etwas anderes)."""
    try:
        a = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return any(a in n for n in GOOGLE_NETS)


def family(uri: str) -> str:
    """Die URL auf ihre ROUTENFAMILIE falten.

    /de/weather/germany/berlin  -> /<lang>/weather/<a>/<b>
    /weather/germany/berlin     -> /weather/<a>/<b>
    /climate-risk/toulouse      -> /climate-risk/<a>
    /_next/static/chunks/x.js   -> /_next/*

    Die Sprache wird zu `<lang>` verallgemeinert, der Ort zu `<a>`/`<b>` — aber die ANSICHT
    bleibt stehen. Sie ist die Einheit, in der eine Ursache sitzt: /climate war im Oktober bei
    Median 11,4 s, /rain-nowcast bei 1,9 s, und das sind zwei verschiedene Befunde.
    """
    path = uri.split("?", 1)[0]
    segs = [s for s in path.split("/") if s]
    if not segs:
        return "/"
    # Beiwerk interessiert hier nicht je Datei, sondern als Block.
    if segs[0] in ("_next", "og", "api", "assets", "icons", "flags"):
        return f"/{segs[0]}/*"
    out = []
    if segs[0] in SEO_LANGS:
        out.append("<lang>")
        segs = segs[1:]
        if not segs:
            return "/<lang>"
    if not segs:
        return "/" + "/".join(out)
    out.append(segs[0])                      # die Ansicht bleibt woertlich
    # Die Unter-Hubs sind eigene Seitentypen und duerfen nicht mit den Orten verschmelzen.
    rest = segs[1:]
    if rest and rest[0] in ("continent", "country"):
        out.append(rest[0])
        rest = rest[1:]
        if rest:
            out.append("<a>")
    else:
        out.extend(["<a>", "<b>", "<c>"][: len(rest)])
    return "/" + "/".join(out)


def pct(sorted_vals: list[float], q: float) -> float:
    """Perzentil nach naechstem Rang. Keine Interpolation: die Zahl soll eine Antwortzeit sein,
    die wirklich gemessen wurde, nicht ein Mittel zwischen zweien."""
    if not sorted_vals:
        return 0.0
    i = max(0, min(len(sorted_vals) - 1, int(round(q * (len(sorted_vals) - 1)))))
    return sorted_vals[i]


class Bucket:
    __slots__ = ("n", "s2", "s3", "s4", "s5", "r429", "r499", "rt", "codes")

    def __init__(self) -> None:
        self.n = 0
        self.s2 = self.s3 = self.s4 = self.s5 = 0
        self.r429 = 0
        self.r499 = 0
        self.rt: list[float] = []
        self.codes: dict[int, int] = defaultdict(int)

    def add(self, status: int, rt: float | None) -> None:
        self.n += 1
        self.codes[status] += 1
        # 429 und 499 ZUERST, sonst verschwinden sie in der 4xx-Spalte und der Unterschied
        # zwischen "abgewiesen", "aufgelegt" und "nicht gefunden" ist weg.
        if status == 429:
            self.r429 += 1
        elif status == 499:
            self.r499 += 1
        elif 200 <= status < 300:
            self.s2 += 1
        elif 300 <= status < 400:
            self.s3 += 1
        elif 400 <= status < 500:
            self.s4 += 1
        elif status >= 500:
            self.s5 += 1
        if rt is not None:
            self.rt.append(rt)


def opener(p: Path):
    # errors="replace": ein einzelnes NUL-Byte in einer Logzeile darf nicht den ganzen Lauf
    # kippen (und in grep schluckt es sogar alle Treffer, siehe die Notiz dazu).
    if p.suffix == ".gz":
        return gzip.open(p, "rt", encoding="utf-8", errors="replace")
    return open(p, "r", encoding="utf-8", errors="replace")


def scan(paths: list[Path], host: str | None, only_google: bool, agent_ua: bool):
    buckets: dict[str, Bucket] = defaultdict(Bucket)
    seen = parsed = skipped_host = 0
    for p in paths:
        with opener(p) as fh:
            for raw in fh:
                seen += 1
                m = LINE.match(raw)
                if not m:
                    continue
                parsed += 1
                if host and m.group("host") != host:
                    skipped_host += 1
                    continue
                if only_google:
                    ok = ("googlebot" in raw.lower()) if agent_ua else is_google(m.group("ip"))
                    if not ok:
                        continue
                try:
                    rt = float(m.group("rt"))
                except ValueError:
                    rt = None          # nginx schreibt "-" wenn nichts gemessen wurde
                buckets[family(m.group("uri"))].add(int(m.group("status")), rt)
    return buckets, seen, parsed, skipped_host


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("logs", nargs="+", help="nginx-Tageslogs (.log oder .gz)")
    ap.add_argument("--host", default="weathervio.com",
                    help="nur diesen Host zaehlen; ANY schaltet den Filter ab (Vorgabe: weathervio.com)")
    ap.add_argument("--only-google", action="store_true", help="nur Googlebot")
    ap.add_argument("--agent-ua", action="store_true",
                    help="Googlebot am User-Agent statt am Netz erkennen — fuer den VERGLEICH, nie allein")
    ap.add_argument("--top", type=int, default=25, help="so viele Routenfamilien zeigen")
    ap.add_argument("--min-requests", type=int, default=50, help="Familien darunter ausblenden")
    a = ap.parse_args(argv)

    paths: list[Path] = []
    for pat in a.logs:
        p = Path(pat)
        paths.extend(sorted(p.parent.glob(p.name)) if any(c in pat for c in "*?[") else [p])
    missing = [p for p in paths if not p.exists()]
    if missing or not paths:
        print(f"Keine lesbare Logdatei: {missing or a.logs}", file=sys.stderr)
        return 2

    host = None if a.host == "ANY" else a.host
    buckets, seen, parsed, skipped = scan(paths, host, a.only_google, a.agent_ua)

    print(f"# {len(paths)} Datei(en), {seen:,} Zeilen, {parsed:,} geparst"
          f"{f', {skipped:,} wegen host != {host} verworfen' if host else ' — HOST-FILTER AUS'}")
    if a.only_google:
        print(f"# nur Googlebot, erkannt {'am USER-AGENT (ungeprueft!)' if a.agent_ua else 'am NETZ'}")
    if not buckets:
        print("# keine Zeile passte — Format oder Filter pruefen")
        return 1

    rows = [(k, b) for k, b in buckets.items() if b.n >= a.min_requests]
    rows.sort(key=lambda kv: (-kv[1].s5, -kv[1].n))
    print(f"\n{'Routenfamilie':<42}{'Anfr.':>9}{'5xx':>8}{'5xx%':>7}{'429':>7}{'499':>7}"
          f"{'4xx':>8}{'rt med':>8}{'rt p90':>8}{'rt max':>8}")
    print("-" * 114)
    for k, b in rows[: a.top]:
        s = sorted(b.rt)
        print(f"{k:<42}{b.n:>9,}{b.s5:>8,}{100 * b.s5 / b.n:>6.1f}%{b.r429:>7,}{b.r499:>7,}"
              f"{b.s4:>8,}{pct(s, 0.5):>8.2f}{pct(s, 0.9):>8.2f}{(s[-1] if s else 0):>8.2f}")

    tot = Bucket()
    for b in buckets.values():
        tot.n += b.n; tot.s5 += b.s5; tot.s4 += b.s4; tot.r429 += b.r429; tot.r499 += b.r499
        for c, v in b.codes.items():
            tot.codes[c] += v
    print("-" * 114)
    print(f"{'ALLE':<42}{tot.n:>9,}{tot.s5:>8,}{100 * tot.s5 / tot.n if tot.n else 0:>6.1f}%"
          f"{tot.r429:>7,}{tot.r499:>7,}{tot.s4:>8,}")
    fives = sorted(((c, v) for c, v in tot.codes.items() if c >= 500), key=lambda x: -x[1])
    if fives:
        print("\n5xx im Einzelnen: " + "  ".join(f"{c}={v:,}" for c, v in fives))
    # Exit 1, sobald ueberhaupt ein 5xx drinsteht — damit der Lauf eine Freigabe blockieren kann.
    return 1 if tot.s5 else 0


if __name__ == "__main__":
    sys.exit(main())
