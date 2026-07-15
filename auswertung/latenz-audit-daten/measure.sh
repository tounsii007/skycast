#!/usr/bin/env bash
# SkyCast production latency sweep — Next.js SSR pages, Java backend, Postgres DB.
# Reports COLD (first hit, cache-miss = full chain) and WARM (median of repeats = cache hit).
# Env: local production docker stack via nginx HTTP loopback mirror.
set -u
SP="$(cd "$(dirname "$0")" && pwd)"
P="http://127.0.0.1:8081"
B="$P/api/v1"
PSQLQ="docker exec skycast-postgres psql -U skycast -d skycast -qtAX"
N=3
CITIES="$SP/cities.tsv"

med() { printf '%s\n' "$@" | sort -n | awk '{a[NR]=$1} END{print (NR%2)?a[(NR+1)/2]:int((a[NR/2]+a[NR/2+1])/2)}'; }

# curl one URL -> "cold_ttfb cold_total warm_ttfb warm_total http bytes" (ms)
time_url() {
  local url="$1" out
  # COLD: first hit (no warmup)
  out=$(curl -s -o /dev/null --max-time 60 -w "%{time_starttransfer} %{time_total} %{http_code} %{size_download}" "$url" 2>/dev/null)
  local ct=$(echo "$out"|awk '{printf "%.0f",$1*1000}')
  local cto=$(echo "$out"|awk '{printf "%.0f",$2*1000}')
  local code=$(echo "$out"|awk '{print $3}')
  local size=$(echo "$out"|awk '{print $4}')
  # WARM: median of N repeats
  local t=() to=() i
  for i in $(seq 1 $N); do
    out=$(curl -s -o /dev/null --max-time 60 -w "%{time_starttransfer} %{time_total}" "$url" 2>/dev/null)
    t+=("$(echo "$out"|awk '{printf "%.0f",$1*1000}')"); to+=("$(echo "$out"|awk '{printf "%.0f",$2*1000}')")
  done
  echo "$ct $cto $(med "${t[@]}") $(med "${to[@]}") $code $size"
}

# psql query -> "cold_ms warm_ms" (server-reported)
time_sql() {
  local sql="$1" t cold warm ms=() i
  cold=$(docker exec skycast-postgres psql -U skycast -d skycast -qAX -c "\timing on" -c "$sql" 2>/dev/null | grep -oE 'Time: [0-9.]+' | tail -1 | grep -oE '[0-9.]+')
  for i in $(seq 1 $N); do
    t=$(docker exec skycast-postgres psql -U skycast -d skycast -qAX -c "\timing on" -c "$sql" 2>/dev/null | grep -oE 'Time: [0-9.]+' | tail -1 | grep -oE '[0-9.]+')
    ms+=("${t:-0}")
  done
  echo "${cold:-0} $(med "${ms[@]}")"
}

echo "[$(date +%H:%M:%S)] SWEEP START"

# ============ 1) PER-CITY PAGES (Next.js SSR) ============
echo -e "continent\tsize\tcity\tpage\tcold_ttfb\tcold_total\twarm_ttfb\twarm_total\thttp\tbytes" > "$SP/out_pages_city.tsv"
while IFS=$'\t' read -r cont sz slug name cc pop lat lon; do
  for pg in /weather /air-quality /pollen /best-time-to-visit /en/climate /en/history /en/outdoor; do
    r=$(time_url "$P$pg/$slug")
    echo -e "$cont\t$sz\t$name\t$pg\t${r// /\\t}" >> "$SP/out_pages_city.tsv"
  done
  echo "[$(date +%H:%M:%S)] city-pages: $name"
done < "$CITIES"

# ============ 2) TYPE-SPECIFIC PAGES ============
echo -e "page\tcold_ttfb\tcold_total\twarm_ttfb\twarm_total\thttp\tbytes" > "$SP/out_pages_type.tsv"
for u in /country/germany /country/japan /country/brazil /en/weather-records/germany \
         /en/event-weather/oktoberfest /en/airport/lhr /ski/chamonix /ski/aspen \
         /beach/phuket /beach/maldives /en/compare/munich-vs-berlin /best-weather/spain; do
  r=$(time_url "$P$u"); echo -e "$u\t${r// /\\t}" >> "$SP/out_pages_type.tsv"
done
echo "[$(date +%H:%M:%S)] type-pages done"

# ============ 3) APP VIEWS / HUBS / STATIC ============
echo -e "page\tcold_ttfb\tcold_total\twarm_ttfb\twarm_total\thttp\tbytes" > "$SP/out_pages_static.tsv"
for u in / /hourly /severe /aviation /map /maps/temperature /pro /copilot /outlook \
         /longrange /travel /search /cities /countries /compare /air-quality /pollen \
         /beach /ski /best-time-to-visit /best-weather /best-weather-for-hiking \
         /best-weather-for-running /best-weather-for-cycling /best-weather-for-camping \
         /best-weather-for-grilling /about /contact /imprint /privacy /faq/what-is-the-weather-forecast; do
  r=$(time_url "$P$u"); echo -e "$u\t${r// /\\t}" >> "$SP/out_pages_static.tsv"
done
echo "[$(date +%H:%M:%S)] static-pages done"

# ============ 4) JAVA BACKEND ENDPOINTS (per city) ============
echo -e "continent\tsize\tcity\tendpoint\tcold_ttfb\tcold_total\twarm_ttfb\twarm_total\thttp" > "$SP/out_java.tsv"
while IFS=$'\t' read -r cont sz slug name cc pop lat lon; do
  for k in resolve-place geocode forecast air-quality alerts nearby; do
    case $k in
      resolve-place) url="$B/places/resolve-place?slug=$slug";;
      geocode)       url="$B/geocode?q=$slug";;
      forecast)      url="$B/forecast?lat=$lat&lon=$lon";;
      air-quality)   url="$B/air-quality?lat=$lat&lon=$lon";;
      alerts)        url="$B/alerts?lat=$lat&lon=$lon";;
      nearby)        url="$B/places/nearby?lat=$lat&lon=$lon&n=8";;
    esac
    r=$(time_url "$url")
    # drop bytes col for java (keep cold/warm/http)
    echo -e "$cont\t$sz\t$name\t$k\t$(echo $r|awk '{print $1"\t"$2"\t"$3"\t"$4"\t"$5}')" >> "$SP/out_java.tsv"
  done
  echo "[$(date +%H:%M:%S)] java: $name"
done < "$CITIES"

# ============ 5) POSTGRES DB (per city) ============
COLS="slug,name,country_code,population,latitude,longitude"
echo -e "continent\tsize\tcity\tquery\tcold_ms\twarm_ms" > "$SP/out_db.tsv"
while IFS=$'\t' read -r cont sz slug name cc pop lat lon; do
  q1="SELECT $COLS FROM places WHERE slug='$slug' ORDER BY population DESC LIMIT 1;"
  q2="SELECT $COLS FROM places WHERE slug LIKE '$slug%' ORDER BY population DESC LIMIT 20;"
  q3="SELECT $COLS FROM places ORDER BY (latitude-($lat))^2+(longitude-($lon))^2 LIMIT 10;"
  echo -e "$cont\t$sz\t$name\tresolve_slug\t$(time_sql "$q1")" >> "$SP/out_db.tsv"
  echo -e "$cont\t$sz\t$name\tsearch_prefix\t$(time_sql "$q2")" >> "$SP/out_db.tsv"
  echo -e "$cont\t$sz\t$name\tnearest_10\t$(time_sql "$q3")" >> "$SP/out_db.tsv"
  echo "[$(date +%H:%M:%S)] db: $name"
done < "$CITIES"

echo "[$(date +%H:%M:%S)] SWEEP DONE"
