#!/usr/bin/env python3
"""Alle Prefixe einer ASN als fertige nginx-`geo`-Zeilen — die Quelle fuer $scanner_net.

    python3 deploy/asn-prefixes.py 'TECHOFF|UNMANAGED LTD|Pfcloud'
    python3 deploy/asn-prefixes.py 'Alibaba|Aliyun' --nur-v4

Das Muster ist ein Regex auf den ASN-NAMEN (`autonomous_system_organization`), nicht auf die
Nummer: Hoster betreiben oft mehrere AS unter demselben Namen (Pfcloud hat AS51396 und AS215310,
und nur eines davon traegt die IPv4-Bloecke). Ein Name-Muster erwischt beide, eine Nummer nur eines.

WOFUER: `deploy/nginx.conf` → `geo $scanner_net`. Eine Flotte, die ihre User-Agents rotiert und
Pfade benutzt, die wir nicht alle kennen, hat genau ein Merkmal, das sie nicht wechseln kann — den
Adressblock, den sie mietet. Siehe auch den Kommentarkopf dort: die Netze werden VOR dem Sperren
gegen einen vollen Tag Verkehr gemessen, und ASNs mit auch nur wenigen echten Seitenaufrufen
bleiben draussen.

DATENQUELLE ist die DB-IP-ASN-Lite-Datenbank unter /opt/weathervio/geoip (monatlich erneuert von
deploy/geoip-update.sh). Sie ist kostenlos und entsprechend traege: ein frisch zugeteiltes Netz
fehlt unter Umstaenden wochenlang. Deshalb ist die Ausgabe eine MOMENTAUFNAHME zum Einpflegen,
kein Live-Nachschlagen — nginx hat kein geoip2-Modul, und ein Netz, das in der Konfiguration steht,
ist nachvollziehbar und einzeln loeschbar.

`collapse_addresses` fasst benachbarte Prefixe zusammen (aus 138.249.120.0/24 + .121.0/24 wird
/23). Das ist nicht Kosmetik: die Lite-Datenbank zerlegt Allokationen in viele kleine Eintraege,
und ungefasst waeren es fuer Pfcloud statt 26 Zeilen ueber hundert.
"""
from __future__ import annotations

import argparse
import collections
import ipaddress
import re
import sys

GEO_DEFAULT = "/opt/weathervio/geoip/dbip-asn.mmdb"


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="ASN-Prefixe als nginx-geo-Zeilen ausgeben.")
    p.add_argument("muster", help="Regex auf den ASN-Namen, z. B. 'TECHOFF|UNMANAGED LTD'")
    p.add_argument("--db", default=GEO_DEFAULT)
    p.add_argument("--nur-v4", action="store_true", help="IPv6 weglassen")
    a = p.parse_args(argv)

    try:
        import maxminddb
    except ImportError:
        print("maxminddb fehlt:  pip3 install maxminddb", file=sys.stderr)
        return 2

    ziel = re.compile(a.muster, re.I)
    db = maxminddb.open_database(a.db)
    per: dict[tuple, list] = collections.defaultdict(list)
    for netz, satz in db:
        org = (satz or {}).get("autonomous_system_organization") or ""
        if ziel.search(org):
            per[(satz.get("autonomous_system_number"), org)].append(netz)

    if not per:
        print(f"Kein ASN passt auf {a.muster!r}.", file=sys.stderr)
        return 1

    for (nummer, org), netze in sorted(per.items(), key=lambda x: -len(x[1])):
        v4 = list(ipaddress.collapse_addresses(n for n in netze if n.version == 4))
        v6 = [] if a.nur_v4 else list(ipaddress.collapse_addresses(n for n in netze if n.version == 6))
        adressen = sum(n.num_addresses for n in v4)
        print(f"\n    # AS{nummer} {org} — {len(v4)} IPv4-Prefixe ({adressen} Adressen), {len(v6)} IPv6")
        for n in v4 + v6:
            print(f"    {str(n):<20}1;")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
