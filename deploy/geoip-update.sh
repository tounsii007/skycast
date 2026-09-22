#!/usr/bin/env bash
# Aktualisiert die DB-IP Country+ASN Lite Datenbanken (monatlich neu, kostenlos, kein Key).
set -euo pipefail
cd /opt/weathervio/geoip
m=$(date +%Y-%m); pm=$(date -d "last month" +%Y-%m)
for kind in country asn; do
  ok=0
  for mon in "$m" "$pm"; do
    url="https://download.db-ip.com/free/dbip-${kind}-lite-${mon}.mmdb.gz"
    if curl -sfL --max-time 90 "$url" -o "_${kind}.gz"; then
      gunzip -f "_${kind}.gz" && mv -f "_${kind}" "dbip-${kind}.mmdb"
      echo "$(date -Is) ${kind}: aktualisiert ($mon)"; ok=1; break
    fi
  done
  [ "$ok" = 1 ] || echo "$(date -Is) ${kind}: FEHLER, alte DB bleibt"
done
