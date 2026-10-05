#!/usr/bin/env bash
# Host-side recovery monitor (run from cron, ideally every minute). Plain Docker Compose does NOT
# act on an 'unhealthy' healthcheck — `restart: unless-stopped` only fires when the process EXITS —
# so a wedged-but-alive frontend (a blocked Node event loop still holding the port) would keep
# serving 502/504s indefinitely. This script closes that gap: it restarts any container Docker
# reports unhealthy, with a per-container cooldown so a crash-looping container is not hammered, and
# records memory pressure so the bursts that wedge a replica are visible after the fact.
#
# Install (crontab -e):
#   * * * * * /opt/weathervio/deploy/healthcheck.sh >> /opt/weathervio/logs/healthcheck.log 2>&1
#
# Tunables (env): DOCKER (binary, overridable for tests), HEALTHCHECK_STATE_DIR, HEALTHCHECK_COOLDOWN
# (s, default 120), HEALTHCHECK_MEM_WARN_KB (default 524288 = 512 MiB MemAvailable).
set -euo pipefail

DOCKER=${DOCKER:-docker}
STATE_DIR=${HEALTHCHECK_STATE_DIR:-/tmp/healthcheck-state}
COOLDOWN=${HEALTHCHECK_COOLDOWN:-120}
MEM_WARN_KB=${HEALTHCHECK_MEM_WARN_KB:-524288}
now=$(date +%s)
mkdir -p "$STATE_DIR"

ts() { date -Is; }

# Memory-pressure snapshot: the crawl bursts that wedge or OOM a replica show up here first. Only
# emit a line when MemAvailable is low, to keep the log quiet in steady state. Absent /proc (e.g.
# a non-Linux test host) → avail_kb=0 → skipped.
avail_kb=$(awk '/^MemAvailable:/{print $2}' /proc/meminfo 2>/dev/null || echo 0)
if [ "${avail_kb:-0}" -gt 0 ] && [ "$avail_kb" -lt "$MEM_WARN_KB" ]; then
  echo "$(ts) mem-pressure: MemAvailable=${avail_kb}kB (warn<${MEM_WARN_KB})"
fi

stamp_for() { printf '%s/%s.last' "$STATE_DIR" "$(printf '%s' "$1" | tr -c 'A-Za-z0-9_.-' '_')"; }

# REPLICA GROUP of a container name. Compose names a scaled service `<project>-<service>-<n>`, so
# dropping a trailing `-<digits>` yields the group that shares the nginx upstream
# (weathervio-frontend-116 and -117 → weathervio-frontend). A container_name (skycast-api) carries no
# numeric suffix and is its own group. Only DIGITS are stripped — `${name%-*}` would fold
# skycast-api, skycast-proxy and skycast-redis into one group and let one unhealthy container block
# the recovery of another, unrelated one.
group_of() {
  if [[ "$1" =~ ^(.+)-[0-9]+$ ]]; then printf '%s' "${BASH_REMATCH[1]}"; else printf '%s' "$1"; fi
}

# Groups already restarted in THIS run — space-delimited for a substring test.
restarted_groups=" "

# Restart one container unless it was restarted within COOLDOWN seconds (anti-thrash), or another
# replica of the same service was. State is a timestamp file per container AND per group, so
# successive cron runs cooperate.
#
# THE GROUP GUARD IS WHY THIS SCRIPT NO LONGER CAUSES OUTAGES (05.10.2026). It used to restart every
# unhealthy container in one pass. Once BOTH frontend replicas were unhealthy — which is the normal
# consequence of a shared cause, in that case the api rate-limiting the whole SSR tier — it took the
# whole site down 12 seconds apart, before the first had finished booting: 132 times on 05.10. up to
# 07:30, each a 10–25 s window with no upstream at all (12.906 × 502 at the edge that morning). One
# replica at a time means a shared cause degrades the site; it no longer stops it.
restart_container() {
  local c="$1" stamp last g gstamp glast
  g=$(group_of "$c")
  case "$restarted_groups" in
    *" $g "*)
      echo "$(ts) hold (one replica of $g already restarted this run): $c"
      return 0
      ;;
  esac
  stamp=$(stamp_for "$c")
  last=$(cat "$stamp" 2>/dev/null || echo 0)
  if [ $((now - last)) -lt "$COOLDOWN" ]; then
    echo "$(ts) skip (cooldown ${COOLDOWN}s): $c"
    return 0
  fi
  gstamp=$(stamp_for "group:$g")
  glast=$(cat "$gstamp" 2>/dev/null || echo 0)
  if [ $((now - glast)) -lt "$COOLDOWN" ]; then
    echo "$(ts) hold (sibling replica of $g restarted $((now - glast))s ago): $c"
    return 0
  fi
  printf '%s' "$now" > "$stamp"
  printf '%s' "$now" > "$gstamp"
  restarted_groups="$restarted_groups$g "
  echo "$(ts) restarting unhealthy: $c"
  "$DOCKER" restart "$c" >/dev/null 2>&1 || echo "$(ts) restart FAILED: $c"
}

# 1) Unhealthy (wedged but alive) — the case Compose itself cannot recover.
for c in $("$DOCKER" ps --filter health=unhealthy --format '{{.Names}}'); do
  restart_container "$c"
done

# 2) Crash-looping — Docker's own restart policy owns recovery here; we only record it so a replica
#    that keeps dying under load is visible in the log without us fighting the restart policy.
for c in $("$DOCKER" ps --filter status=restarting --format '{{.Names}}'); do
  echo "$(ts) crash-looping (Docker restart policy handling): $c"
done
