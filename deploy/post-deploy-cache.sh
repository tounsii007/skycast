#!/usr/bin/env bash
# Drop the caches that a new build invalidates. Run AFTER the replicas are on the new image.
#
# WHY: the ISR cache lives in Redis and is shared across replicas (web/cache-handler.cjs), so it
# SURVIVES a deploy — by design, that is what keeps the site warm. But a cached page body is not
# build-independent: it embeds `<script src="/_next/static/chunks/<hash>.js">` from the build that
# rendered it, and those chunk files are gone from the new image. Serving it is not merely stale,
# it is broken — the scripts 404 and the page never finishes hydrating.
#
# Measured on the v1.20.64 deploy (2026-08-19): the homepage kept answering the previous build's
# HTML, and 6 of its 27 chunk URLs returned 404. It would have healed on its own only when the
# entry aged out — `export const revalidate = 1800` on app/(en)/page.tsx, so up to 30 minutes of
# broken hydration on the site's most-visited page. Pages with shorter windows had already healed,
# which is exactly what makes this easy to miss: a spot check of city pages looks fine.
#
# WHAT IT DOES NOT DO: it leaves the Redis FETCH cache alone. Those entries are keyed by a hash of
# the upstream request, carry no markup, and are expensive to refill (Open-Meteo round trips, and
# a cold heavy vertical has been measured at ~19 s). Only the page entries — the ones keyed by
# path, which are the ones holding markup — are dropped. That is the difference between a fast
# re-render and a thundering herd on a host that already sits ~4 GB into swap, so do NOT
# "simplify" this into a FLUSHDB.
#
# Usage (after deploy/rolling-frontend.sh has rolled every service):
#   deploy/post-deploy-cache.sh
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), PROXY_CONTAINER, REDIS_CONTAINER,
# ISR_CACHE_PREFIX (must match web/cache-handler.cjs), NGINX_CACHE_DIRS, DOCKER (binary, for tests).
set -euo pipefail

COMPOSE_DIR="${COMPOSE_DIR:-/opt/weathervio}"
DOCKER="${DOCKER:-docker}"
PROXY_CONTAINER="${PROXY_CONTAINER:-skycast-proxy}"
REDIS_CONTAINER="${REDIS_CONTAINER:-skycast-redis}"
# Mirrors KEY_PREFIX in web/cache-handler.cjs. If that changes, this must follow or the purge
# silently matches nothing.
ISR_CACHE_PREFIX="${ISR_CACHE_PREFIX:-weathervio:isr:}"
# wv = the HTML micro-cache, sitemaps = the XML chunk cache. Both hold whole response bodies from
# the previous build; neither is expensive to refill.
#
# NACHTRAG 12.10.2026: "nicht teuer nachzufuellen" stimmt fuer die Fuellung JE SEITE weiter, aber
# die Zone ist seit heute nicht mehr 256 MB/5 min, sondern 12 GB/7 d (deploy/nginx.conf) — sie
# traegt also rund 27.000 statt rund 570 Seiten. Dieses Purge wirft damit erheblich mehr weg, und
# weil /var/cache/nginx KEIN Volume ist, tut ein Container-Neubau dasselbe noch einmal. Das ist
# trotzdem richtig und muss so bleiben: ein Rumpf der Vorgaengerversion zeigt auf Chunk-Adressen,
# die es im neuen Abbild nicht mehr gibt (der Messwert darueber). Die Folge ist nur, dass die
# Kante nach JEDEM Deploy kalt ist und der Warmer (DEPLOYMENT.md) entsprechend mehr Arbeit hat —
# ein Grund mehr, nicht ohne Not zu deployen, kein Grund, kleiner zu cachen.
NGINX_CACHE_DIRS="${NGINX_CACHE_DIRS:-/var/cache/nginx/wv /var/cache/nginx/sitemaps}"
DEL_BATCH="${DEL_BATCH:-200}"

log() { printf '%s [post-deploy-cache] %s\n' "$(date -Is 2>/dev/null || date)" "$*"; }

# ── 1. nginx: the edge copies of the old bodies ────────────────────────────────────────────────
# Done first: while Redis still holds the old page entries, a request landing here would just
# refill nginx with them. Order matters only for tidiness — step 2 is what actually fixes it.
purge_nginx() {
  local dirs="$1"
  if ! "$DOCKER" exec "$PROXY_CONTAINER" sh -c "find $dirs -type f -delete 2>/dev/null; nginx -s reload"; then
    log "WARN: could not purge nginx caches in $PROXY_CONTAINER — do it by hand before trusting the site"
    return 1
  fi
  log "nginx caches purged and reloaded ($dirs)"
}

# ── 2. Redis: the page entries of the previous build ───────────────────────────────────────────
purge_isr_pages() {
  local pw keys count=0
  pw="$(sed -n 's/^REDIS_PASSWORD=//p' "$COMPOSE_DIR/.env" 2>/dev/null | head -1)"

  # --scan, never KEYS: KEYS blocks the server for the whole sweep, and this runs against a live
  # instance serving every replica.
  if ! keys="$("$DOCKER" exec "$REDIS_CONTAINER" redis-cli -a "$pw" --no-auth-warning \
        --scan --pattern "${ISR_CACHE_PREFIX}/*" --count 500 2>/dev/null)"; then
    log "WARN: could not reach Redis in $REDIS_CONTAINER — page cache NOT purged"
    return 1
  fi

  # The pattern ends in `/` on purpose: page entries are keyed by PATH (…isr:/weather/x), fetch
  # entries by hash (…isr:9f3c…). Only the former can hold markup, so only the former is dropped.
  if [ -z "${keys//[[:space:]]/}" ]; then
    log "no ISR page entries to drop"
    return 0
  fi

  # Batched so one command line cannot overflow ARG_MAX on a large corpus.
  while IFS= read -r batch; do
    [ -z "$batch" ] && continue
    # shellcheck disable=SC2086 -- deliberate word splitting: each key is one DEL argument
    "$DOCKER" exec "$REDIS_CONTAINER" redis-cli -a "$pw" --no-auth-warning DEL $batch >/dev/null
    count=$((count + $(printf '%s\n' "$batch" | wc -w)))
  done < <(printf '%s\n' "$keys" | tr -d '\r' | grep -v '^[[:space:]]*$' | xargs -n "$DEL_BATCH" echo)

  log "dropped $count ISR page entries (fetch-cache entries left intact)"
}

main() {
  log "purging caches invalidated by the new build"
  local rc=0
  purge_nginx "$NGINX_CACHE_DIRS" || rc=1
  purge_isr_pages || rc=1
  if [ "$rc" -ne 0 ]; then
    log "FINISHED WITH WARNINGS — verify the homepage before calling the deploy done:"
    log "  curl -s https://weathervio.com/ | grep -o 'name=\"version\" content=\"[^\"]*\"'"
    return 1
  fi
  log "done"
}

main "$@"
