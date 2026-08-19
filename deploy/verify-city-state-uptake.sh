#!/usr/bin/env bash
# Did the city-state fix actually take? Run this a few weeks after deploying v1.20.57/59.
#
# The fix (resolve-city-server.ts) reopened the lone-country-slug URL for the countries that ARE a
# city. Eleven verticals × four places had been serving 404 in all 34 languages, and Singapore was
# the largest single source of real visitors on the day it was measured. Two things have to be true
# for that to have turned into anything:
#
#   1. the routes answer 200 — checked LIVE here, so a regression cannot hide;
#   2. Googlebot comes back and SEES the 200 — a 404 evicts a URL from the index, and it only
#      returns once the crawler re-fetches it.
#
# GSC would answer (2) directly, but this host has no GSC_SERVICE_ACCOUNT_JSON, and the nginx logs
# answer it without credentials: they record every Googlebot request and the status it received.
#
# Usage:  deploy/verify-city-state-uptake.sh [days-back]     (default 14)
# Reads:  /opt/weathervio/logs/nginx/access-YYYY-MM-DD.log   (LOG_DIR overrides)
set -uo pipefail

DAYS=${1:-14}
LOG_DIR=${LOG_DIR:-/opt/weathervio/logs/nginx}
HOST_HEADER=${HOST_HEADER:-weathervio.com}
ORIGIN=${ORIGIN:-https://127.0.0.1}

VERTICALS="pollen air-quality uv-index heat-stress outdoor-weather rain-nowcast solar-weather farming-weather fire-weather flood-risk faq"
PLACES="singapore monaco gibraltar vatican-city hong-kong"
# Must stay 404: a lone country slug is not a city URL. Regression canary for the original bug,
# where /heat-stress/germany served a same-named hamlet in Belarus.
CANARIES="germany france djibouti luxembourg san-marino"

printf '== 1. LIVE: do the routes answer 200? ==\n'
live_ok=0; live_bad=0
for p in $PLACES; do
  line=""
  for v in $VERTICALS; do
    code=$(curl -sk -o /dev/null -w '%{http_code}' -H "Host: $HOST_HEADER" "$ORIGIN/$v/$p" 2>/dev/null)
    if [ "$code" = "200" ]; then live_ok=$((live_ok+1)); else live_bad=$((live_bad+1)); line="$line $v=$code"; fi
  done
  [ -n "$line" ] && printf '  %-14s NOT 200:%s\n' "$p" "$line" || printf '  %-14s all %s verticals 200\n' "$p" "$(echo $VERTICALS | wc -w)"
done
printf '  → %d ok, %d not 200\n\n' "$live_ok" "$live_bad"

printf '== 2. REGRESSION: lone country slugs must stay 404 ==\n'
canary_bad=0
for c in $CANARIES; do
  code=$(curl -sk -o /dev/null -w '%{http_code}' -H "Host: $HOST_HEADER" "$ORIGIN/pollen/$c" 2>/dev/null)
  [ "$code" = "404" ] || { printf '  !! /pollen/%s returns %s — expected 404\n' "$c" "$code"; canary_bad=$((canary_bad+1)); }
done
[ "$canary_bad" = 0 ] && printf '  → all %d canaries still 404 (original bug stays dead)\n\n' "$(echo $CANARIES | wc -w)" || printf '  → %d REGRESSIONS\n\n' "$canary_bad"

# Match these routes in a log line. Googlebot is identified by SOURCE IP, not by UA: the warmer
# sends a Googlebot UA from the Docker gateway too, and a spoofed Googlebot showed up from a Polish
# consumer line. 192.178.4.x is a newer Google crawler range — filtering on 66.249 alone undercounts
# by about a fifth.
place_re=$(echo "$PLACES" | tr ' ' '|')
vert_re=$(echo "$VERTICALS" | tr ' ' '|')
# The place must END the path — no trailing slash allowed. Only the LONE-slug form was ever broken;
# the canonical two-segment form (/pollen/singapore/singapore) served 200 throughout, and an earlier
# version of this regex counted those too, reporting "19 crawls, all 200" for days when the
# one-segment URL was still 404. A verification script that cannot fail is worthless.
route_re="/(${vert_re})/(${place_re})([\"?]|$)"

printf '== 3. Googlebot on these routes, last %s days ==\n' "$DAYS"
printf '  %-12s %8s %8s %8s %8s\n' "date" "crawls" "200" "404" "other"
tot200=0; tot404=0; totother=0; totcrawls=0
for i in $(seq "$DAYS" -1 0); do
  d=$(date -u -d "$i days ago" +%Y-%m-%d 2>/dev/null) || break
  f="$LOG_DIR/access-$d.log"
  [ -f "$f" ] || continue
  read -r n c200 c404 cother <<EOF
$(awk -v re="$route_re" '
  $2 ~ /^(66\.249|192\.178)\./ && $4 ~ re {
    n++; st=$6; sub(/status=/,"",st)
    if (st==200) a++; else if (st==404) b++; else c++
  }
  END { printf "%d %d %d %d", n+0, a+0, b+0, c+0 }' "$f")
EOF
  [ "${n:-0}" = "0" ] && continue
  printf '  %-12s %8s %8s %8s %8s\n' "$d" "$n" "$c200" "$c404" "$cother"
  totcrawls=$((totcrawls+n)); tot200=$((tot200+c200)); tot404=$((tot404+c404)); totother=$((totother+cother))
done

printf '  ---\n  %-12s %8s %8s %8s %8s\n' "TOTAL" "$totcrawls" "$tot200" "$tot404" "$totother"
printf '\n== verdict ==\n'
if [ "$live_bad" -gt 0 ] || [ "$canary_bad" -gt 0 ]; then
  printf '  FAIL — fix the live route/regression failures above before reading the crawl numbers.\n'
elif [ "$totcrawls" = 0 ]; then
  printf '  INCONCLUSIVE — Googlebot has not touched these routes in %s days. They answer 200, but\n' "$DAYS"
  printf '  nothing has re-crawled them yet, so the index cannot have updated. Check again later, or\n'
  printf '  submit one URL per vertical in GSC to prompt a re-crawl.\n'
elif [ "$tot404" -gt 0 ]; then
  printf '  PARTIAL — %s crawls, %s×200 but still %s×404. A 404 after the deploy means some route or\n' "$totcrawls" "$tot200" "$tot404"
  printf '  language variant was missed; grep the log for the exact paths.\n'
else
  printf '  TAKEN — %s crawls, all %s served 200, zero 404. Index recovery is underway.\n' "$totcrawls" "$tot200"
fi
