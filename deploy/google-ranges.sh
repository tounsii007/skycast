#!/usr/bin/env bash
# Holt Googles VEROEFFENTLICHTE Crawler-IP-Bereiche und schreibt sie als nginx-`geo`-Include.
#
#     bash deploy/google-ranges.sh [--dry-run]
#
# WOZU. Googlebot und die AdSense-/Ads-Crawler duerfen an dieser Seite NIE eine Sperre oder eine
# Drossel sehen — stehende Betreiberentscheidung vom 02.09.2026. Das laesst sich nicht am
# User-Agent festmachen: an einem einzigen Tag trugen 1.833 von 9.972 "Googlebot"-Anfragen eine
# gefaelschte Kennung. Wer eine Ausnahme per UA vergibt, verschenkt sie an jeden.
#
# Die Bereiche kommen deshalb von Google selbst. DREI Listen, und die vierte fehlt mit Absicht:
#   • common-crawlers          — Googlebot, StoreBot, Google-InspectionTool, GoogleOther, …
#   • special-crawlers         — AdsBot, Mediapartners-Google (AdSense), Google-Safety
#   • user-triggered-fetchers-google — von Google BETRIEBENE Abrufer (Site Verifier, Read Aloud)
#   • user-triggered-fetchers  — NICHT enthalten: das sind Abrufer, die auf FREMDER Infrastruktur
#     laufen (1.058 Praefixe quer durch die Cloud-Anbieter). Sie hier aufzunehmen hiesse, jedem
#     Mieter dieser Bereiche dieselbe Ausnahme zu geben, die Google bekommen soll.
#
# WARUM NICHT EINFACH DIE ASN 15169. Weil nginx keine ASN kennt und ein `geo`-Block Praefixe will.
# Die ASN-Pruefung machen die Auswertungswerkzeuge (deploy/gcrawl.py); hier zaehlt, was im
# Anfragepfad ohne Datenbanklookup entscheidbar ist.
#
# SICHER BEI FEHLSCHLAG. Laesst sich eine Liste nicht holen oder ist sie unplausibel klein, wird
# die BESTEHENDE Datei nicht angefasst. Eine halb geschriebene Ausnahmeliste waere schlimmer als
# eine veraltete: sie wuerde Googlebot in genau die Drosseln laufen lassen, gegen die sie schuetzt.
set -euo pipefail

BASE="https://developers.google.com/static/crawling/ipranges"
LISTS=(common-crawlers special-crawlers user-triggered-fetchers-google)
OUT="/opt/weathervio/runtime/google-nets.map"
PROXY="skycast-proxy"
# Untergrenze fuer die Plausibilitaetspruefung. Gemessen am 02.09.2026: 317 + 272 + 496 = 1.085
# Praefixe. Die Haelfte davon ist immer noch weit mehr, als ein Teilausfall liefern wuerde.
MIN_PREFIXES=500

DRY=0
[ "${1:-}" = "--dry-run" ] && DRY=1

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for l in "${LISTS[@]}"; do
  if ! curl -sSL --max-time 30 --retry 2 "$BASE/$l.json" -o "$tmp/$l.json"; then
    echo "google-ranges: $l nicht abrufbar — bestehende Liste bleibt unveraendert" >&2
    exit 1
  fi
done

python3 - "$tmp" "${LISTS[@]}" > "$tmp/out.map" <<'PY'
import json, sys, ipaddress
tmp, lists = sys.argv[1], sys.argv[2:]
nets, seen = [], set()
for name in lists:
    with open(f"{tmp}/{name}.json", encoding="utf-8") as fh:
        data = json.load(fh)
    for p in data.get("prefixes", []):
        raw = p.get("ipv4Prefix") or p.get("ipv6Prefix")
        if not raw:
            continue
        try:
            net = ipaddress.ip_network(raw, strict=False)
        except ValueError:
            continue
        if str(net) in seen:
            continue
        seen.add(str(net))
        nets.append((name, net))
# Nach Familie und Adresse sortiert, damit ein Diff zwischen zwei Laeufen lesbar bleibt.
nets.sort(key=lambda x: (x[1].version, x[1]))
print("# Erzeugt von deploy/google-ranges.sh aus Googles veroeffentlichten Listen.")
print(f"# {len(nets)} Praefixe aus: {', '.join(lists)}. NICHT von Hand bearbeiten.")
for name, net in nets:
    print(f"{net} 1;  # {name}")
PY

count="$(grep -c ' 1;' "$tmp/out.map" || true)"
if [ "$count" -lt "$MIN_PREFIXES" ]; then
  echo "google-ranges: nur $count Praefixe (< $MIN_PREFIXES) — sieht nach Teilausfall aus, Abbruch" >&2
  exit 1
fi

if [ "$DRY" = "1" ]; then
  echo "google-ranges: $count Praefixe (Probelauf, nichts geschrieben)"
  head -5 "$tmp/out.map"
  exit 0
fi

if [ -f "$OUT" ] && cmp -s <(grep -v '^#' "$tmp/out.map") <(grep -v '^#' "$OUT"); then
  echo "google-ranges: $count Praefixe, unveraendert"
  exit 0
fi

mkdir -p "$(dirname "$OUT")"
# In die bestehende Datei schreiben, nicht ersetzen — dieselbe Ueberlegung wie beim
# Dauer-Crawler-Waechter: nginx liest sie beim Reload, ein halber Zustand waere ein
# Konfigurationsfehler statt einer leeren Liste.
cat "$tmp/out.map" > "$OUT"

if ! docker exec "$PROXY" nginx -t >/dev/null 2>&1; then
  echo "google-ranges: nginx -t schlaegt mit der neuen Liste fehl — NICHT neu geladen" >&2
  exit 1
fi
docker exec "$PROXY" nginx -s reload
echo "google-ranges: $count Praefixe geschrieben, nginx neu geladen"
