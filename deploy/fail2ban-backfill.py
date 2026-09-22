#!/usr/bin/env python3
"""Sperren nachtragen, die fail2ban beim Neustart verloren hat.

    python3 deploy/fail2ban-backfill.py                 # nur zeigen, nichts sperren
    python3 deploy/fail2ban-backfill.py --apply         # wirklich sperren
    python3 deploy/fail2ban-backfill.py --tag=2026-09-22 --schwelle=8 --apply

WARUM DIESES SKRIPT: fail2ban verwirft beim Start jeden Logeintrag, der aelter ist als `findtime`
(600 s). Das ist im Normalbetrieb richtig — nach einem Neustart aber bedeutet es, dass der ganze
Tag davor nie geprueft wird. Gemessen am 22.09.2026: der Neustart um 06:32 verschluckte den Burst
von 04:29 (25 Sonden in 23 Sekunden, 9 Filtertreffer, weit ueber maxretry=5). Die IP blieb den
ganzen Tag ungesperrt, obwohl sie in `fail2ban-regex` sauber matchte. Jeder Reboot und jedes
`deploy/vps-update.sh` reisst dasselbe Loch.

DER FILTER IST DIE EINZIGE QUELLE. Dieses Skript traegt KEINE eigene Musterliste, sondern liest
`failregex` aus der installierten Filterdatei und wendet sie an. Eine zweite Kopie der Muster waere
genau die Drift, die man hinterher nicht bemerkt: der Filter wuerde erweitert, der Nachtrag nicht.

IGNORIERTE ADRESSEN werden LIVE beim Jail erfragt (`fail2ban-client get <jail> ignoreip`), nicht
aus der Konfiguration geparst. Auf dieser Liste stehen das Docker-Gateway (sonst waeren alle
IPv6-Besucher gemeint), die privaten Netze des Warmers und der Anschluss des Betreibers — eine
Sperre dort kostet den SSH-Zugang zum Server, und zwar auf allen Ports und ueber einen Neustart
hinweg.

AUTOMATISCH LAUFEN LASSEN: deploy/fail2ban/systemd/weathervio-ban-backfill.{service,timer} —
einmal 3 Minuten nach dem Start (das Loch, um das es geht) und einmal taeglich um 04:20 (der
langsame Sondierer, der seine Treffer ueber Stunden verteilt und deshalb nie in ein 600-s-Fenster
faellt). Installationsschritte stehen im Kopf der .service-Datei.

PROBELAUF IST DER STANDARD. Ohne `--apply` wird nichts gesperrt, nur gezeigt. Das ist nicht
Vorsicht um ihrer selbst willen: das Fenster ist hier ein ganzer TAG statt zehn Minuten, die
Schwelle wirkt also ungleich schaerfer als im laufenden Jail.
"""
from __future__ import annotations

import argparse
import datetime
import ipaddress
import os
import re
import subprocess
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from logopen import open_log, resolve_log  # gepackte Tageslogs transparent lesen

JAIL = "weathervio-exploit"
FILTER_DEFAULT = "/etc/fail2ban/filter.d/weathervio-exploit.conf"
LOGDIR_DEFAULT = "/opt/weathervio/logs/nginx"

# Die Zeile des Zugriffslogs beginnt mit dem Zeitstempel; fail2ban entfernt ihn vor dem Anwenden
# der failregex (datepattern). Genau das macht diese Funktion auch — sonst matcht nichts.
TS = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}\s*")
HOST = r"(?P<host>[0-9a-fA-F:.]{7,45})"


def lade_failregex(pfad: str) -> list[re.Pattern]:
    """failregex aus einer fail2ban-Filterdatei lesen und als Python-Regex uebersetzen.

    Fortsetzungszeilen sind eingerueckt (INI-Konvention), `<HOST>` wird zur benannten Gruppe, und
    `%%` ist in fail2ban die Maskierung fuer ein einzelnes Prozentzeichen.
    """
    if not os.path.exists(pfad):
        raise SystemExit(f"Filterdatei nicht gefunden: {pfad}")
    muster: list[str] = []
    aktiv = False
    with open(pfad, encoding="utf-8", errors="replace") as fh:
        for zeile in fh:
            roh = zeile.rstrip("\n")
            if re.match(r"^\s*(failregex)\s*=", roh):
                aktiv = True
                muster.append(roh.split("=", 1)[1].strip())
                continue
            if aktiv:
                # Eine neue Direktive (oder ein Kommentar am Zeilenanfang) beendet den Block.
                if re.match(r"^\s*$", roh) or re.match(r"^\S", roh):
                    aktiv = False
                    continue
                muster.append(roh.strip())
    if not muster:
        raise SystemExit(f"Keine failregex in {pfad} gefunden.")
    fertig = []
    for m in muster:
        if not m:
            continue
        fertig.append(re.compile(m.replace("<HOST>", HOST).replace("%%", "%")))
    return fertig


def ignorierte() -> list[ipaddress._BaseNetwork]:
    """`ignoreip` des Jails — live erfragt, nicht aus der Datei geraten.

    Als NETZE, nicht als Zeichenketten: auf der Liste steht das /64 des Betreiberanschlusses (der
    Hostteil rotiert per IPv6-Privacy-Extensions), und ein Vergleich `ip in liste` wuerde es nie
    treffen. Genau dieser Eintrag ist der, dessen Verletzung den SSH-Zugang kostet.
    """
    try:
        aus = subprocess.run(["fail2ban-client", "get", JAIL, "ignoreip"],
                             capture_output=True, text=True, timeout=30).stdout
    except (OSError, subprocess.SubprocessError):
        return []
    netze = []
    for t in re.split(r"[][',\s|]+", aus):
        if not t:
            continue
        try:
            netze.append(ipaddress.ip_network(t, strict=False))
        except ValueError:
            continue
    return netze


def wird_ignoriert(ip: str, netze: list) -> bool:
    try:
        adr = ipaddress.ip_address(ip)
    except ValueError:
        return False
    return any(adr in n for n in netze if n.version == adr.version)


def bereits_gesperrt() -> set[str]:
    try:
        aus = subprocess.run(["fail2ban-client", "get", JAIL, "banned"],
                             capture_output=True, text=True, timeout=30).stdout
    except (OSError, subprocess.SubprocessError):
        return set()
    return {t for t in re.split(r"[][',\s]+", aus) if t}


def maxretry_des_jails(vorgabe: int = 5) -> int:
    try:
        aus = subprocess.run(["fail2ban-client", "get", JAIL, "maxretry"],
                             capture_output=True, text=True, timeout=30).stdout.strip()
        return int(aus)
    except (OSError, subprocess.SubprocessError, ValueError):
        return vorgabe


# Das Fenster ist hier ein TAG, im laufenden Jail sind es 600 Sekunden — rund 140-mal so lang.
# Dieselbe Schwelle waere deshalb NICHT dieselbe Strenge, und der Unterschied ist messbar: bei
# maxretry=5 ueber zwei Tage faengt der Nachtrag auch Cloudflare-Ausgangsadressen (104.23.*), die
# der wp-admin-Scanner durchwandert — ein bis drei Sonden je Adresse und Tag. Die gehoeren
# niemandem allein; eine 24-Stunden-Sperre dort trifft potenziell fremden, legitimen Verkehr und
# haelt den Actor trotzdem nicht auf, weil er die naechste Adresse nimmt.
# +3 zieht die Grenze genau zwischen beiden Mengen: der Burst von 04:29 (9 Treffer) und der
# UA-rotierende Fingerprinter (8) bleiben drin, die durchgewanderten Sammeladressen (je 5) fallen
# heraus. Wer es anders will, setzt --schwelle.
SCHWELLE_AUFSCHLAG = 3


def treffer_zaehlen(pfade: list[str], regexe: list[re.Pattern]) -> Counter:
    zaehler: Counter = Counter()
    for pfad in pfade:
        for zeile in open_log(pfad, errors="replace"):
            ohne_ts = TS.sub("", zeile)
            for rx in regexe:
                m = rx.search(ohne_ts)
                if m:
                    zaehler[m.group("host")] += 1
                    break
    return zaehler


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="Sperren nachtragen, die ein fail2ban-Neustart verlor.")
    p.add_argument("--tag", default=None, help="YYYY-MM-DD (Vorgabe: heute)")
    p.add_argument("--tage", type=int, default=1, help="wie viele Tage rueckwaerts (Vorgabe 1)")
    p.add_argument("--schwelle", type=int, default=None, help="Treffer ab Sperre (Vorgabe: maxretry des Jails + 3, siehe SCHWELLE_AUFSCHLAG)")
    p.add_argument("--filter", default=FILTER_DEFAULT)
    p.add_argument("--logdir", default=LOGDIR_DEFAULT)
    p.add_argument("--apply", action="store_true", help="wirklich sperren (sonst nur zeigen)")
    a = p.parse_args(argv)

    ende = datetime.date.fromisoformat(a.tag) if a.tag else datetime.date.today()
    tage = [(ende - datetime.timedelta(days=k)).isoformat() for k in range(max(1, a.tage))]
    pfade = []
    for d in tage:
        pfad = resolve_log(os.path.join(a.logdir, f"errors-{d}.log"))
        if os.path.exists(pfad):
            pfade.append(pfad)
    if not pfade:
        print("Keine Fehler-Logs im Zeitraum gefunden.")
        return 1

    regexe = lade_failregex(a.filter)
    schwelle = a.schwelle if a.schwelle is not None else maxretry_des_jails() + SCHWELLE_AUFSCHLAG
    zaehler = treffer_zaehlen(pfade, regexe)
    schon = bereits_gesperrt()
    ignore = ignorierte()

    print(f"{len(pfade)} Logdatei(en), {len(regexe)} failregex, Schwelle {schwelle}, "
          f"{sum(zaehler.values())} Treffer von {len(zaehler)} IPs")
    kandidaten = [(ip, n) for ip, n in zaehler.most_common() if n >= schwelle]
    if not kandidaten:
        print("Nichts nachzutragen.")
        return 0

    gesperrt = 0
    for ip, n in kandidaten:
        if ip in schon:
            print(f"  {ip:<40}{n:>5}  bereits gesperrt")
            continue
        if wird_ignoriert(ip, ignore):
            print(f"  {ip:<40}{n:>5}  steht auf ignoreip - uebersprungen")
            continue
        if not a.apply:
            print(f"  {ip:<40}{n:>5}  WUERDE gesperrt (--apply fehlt)")
            continue
        r = subprocess.run(["fail2ban-client", "set", JAIL, "banip", ip],
                           capture_output=True, text=True, timeout=30)
        ok = r.returncode == 0
        gesperrt += 1 if ok else 0
        print(f"  {ip:<40}{n:>5}  {'gesperrt' if ok else 'FEHLER: ' + r.stderr.strip()[:60]}")
    if a.apply:
        print(f"{gesperrt} nachgetragen.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
