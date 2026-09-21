#!/usr/bin/env bash
# Planned, staggered restart of ONE frontend replica — the one that has run the longest — so the two
# replicas never reach their V8 heap ceiling at the same moment.
#
# WHY: both frontends abort with "JavaScript heap out of memory" once their working set reaches the
# 1344 MB ceiling (docker-compose.override.yml). Measured on 2026-09-13: every 2.5–4.3 h per replica,
# ten aborts on the day of the v1.26.42 deploy — and three times BOTH replicas within one minute
# (02:10/02:11, 05:04/05:05, 09:25/09:25), because they start together and grow at the same rate.
# One replica restarting is harmless (nginx fails over, the other serves); both at once is a gap.
# A planned restart of the older one, while the other is healthy, turns an uncontrolled abort into a
# graceful SIGTERM with a survivor — and desynchronises the pair for good.
#
# This is a mitigation, not the fix: the cause (what fills the last ~200 MB of heap) is still open.
# --heapsnapshot-near-heap-limit was switched OFF on 2026-09-21 (docker-compose.override.yml): on
# this host every snapshot came out 0 bytes and the attempt itself set off the swap storms that
# starved the api's JDBC pool. The pruning below stays, so leftovers from before do not accumulate.
#
# Cron (root), hourly:
#   0 * * * * /opt/weathervio/deploy/frontend-recycle.sh >> /opt/weathervio/logs/frontend-recycle.log 2>&1
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), SERVICE (default frontend),
# MIN_UPTIME (s, default 5400 = 90 min — never restart a younger replica), HEALTH_TIMEOUT (s, 180),
# POLL_INTERVAL (s, 3), STOP_TIMEOUT (s, 30 — grace for in-flight requests), HEAP_DIR (default
# $COMPOSE_DIR/logs/heap), HEAP_KEEP (default 2), BUSY_CHECK (command; exit 0 = a deploy/roll is
# running, skip), DOCKER / COMPOSE (binaries, overridable for tests), NOW (epoch, for tests).
set -euo pipefail

COMPOSE_DIR=${COMPOSE_DIR:-/opt/weathervio}
SERVICE=${SERVICE:-frontend}
MIN_UPTIME=${MIN_UPTIME:-5400}
HEALTH_TIMEOUT=${HEALTH_TIMEOUT:-180}
POLL_INTERVAL=${POLL_INTERVAL:-3}
STOP_TIMEOUT=${STOP_TIMEOUT:-30}
HEAP_DIR=${HEAP_DIR:-$COMPOSE_DIR/logs/heap}
HEAP_KEEP=${HEAP_KEEP:-2}
# Anchored at the START of the command line: an unanchored `pgrep -f "deploy/vps-update.sh"` also
# matches every shell whose command line merely MENTIONS the script — e.g. a
# `bash -c 'while pgrep -f deploy/vps-update.sh …'` wait loop, which then matches itself forever.
# Three such stale loops were found on the VPS on 2026-09-13; unanchored, this check would have
# skipped every hour. The real runs are `bash deploy/vps-update.sh` and
# `bash /opt/weathervio/deploy/rolling-frontend.sh` (also via `env SERVICE=… bash …`).
BUSY_CHECK=${BUSY_CHECK:-pgrep -f "^(/usr/bin/|/bin/)?bash (/opt/weathervio/)?deploy/(vps-update|rolling-frontend)\.sh"}
DOCKER=${DOCKER:-docker}
COMPOSE=${COMPOSE:-$DOCKER compose}

ts() { date -Is; }
log() { echo "$(ts) [recycle] $*"; }
die() { echo "$(ts) [recycle] ABORT: $*" >&2; exit 1; }
now() { echo "${NOW:-$(date +%s)}"; }

cd "$COMPOSE_DIR" 2>/dev/null || die "compose dir not found: $COMPOSE_DIR"

# ── 1. keep the heap-snapshot directory small ──────────────────────────────────────────────────
# One snapshot is ~1–1.5 GB. Each process writes at most one, but every abort starts a new process,
# so without this the directory would grow by several GB a day.
if [ -d "$HEAP_DIR" ]; then
  mapfile -t snaps < <(ls -1t "$HEAP_DIR"/*.heapsnapshot 2>/dev/null || true)
  if [ "${#snaps[@]}" -gt "$HEAP_KEEP" ]; then
    for old in "${snaps[@]:$HEAP_KEEP}"; do rm -f -- "$old"; log "pruned heap snapshot $(basename "$old")"; done
  fi
fi

# ── 2. never interfere with a deploy or a roll ─────────────────────────────────────────────────
if eval "$BUSY_CHECK" >/dev/null 2>&1; then
  log "deploy/roll in progress — skipping"
  exit 0
fi

replica_ids() { $COMPOSE ps -q "$SERVICE" 2>/dev/null | tr -d '\r'; }
health_of() {
  $DOCKER inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{if .State.Running}}none{{else}}down{{end}}{{end}}' "$1" 2>/dev/null || echo "down"
}
is_serving() { case "$(health_of "$1")" in healthy|none) return 0 ;; *) return 1 ;; esac; }
started_epoch() { date -d "$($DOCKER inspect -f '{{.State.StartedAt}}' "$1" 2>/dev/null)" +%s 2>/dev/null || echo 0; }

mapfile -t ids < <(replica_ids)
if [ "${#ids[@]}" -lt 2 ]; then
  log "${#ids[@]} replica(s) of '$SERVICE' — nothing to stagger, skipping"
  exit 0
fi

# ── 3. pick the replica that has run the longest ───────────────────────────────────────────────
oldest="" oldest_start=0
for id in "${ids[@]}"; do
  s=$(started_epoch "$id")
  if [ -z "$oldest" ] || [ "$s" -lt "$oldest_start" ]; then oldest=$id; oldest_start=$s; fi
done
age=$(( $(now) - oldest_start ))
if [ "$age" -lt "$MIN_UPTIME" ]; then
  log "oldest replica ${oldest:0:12} has run ${age}s (< ${MIN_UPTIME}s) — nothing to do"
  exit 0
fi

# ── 4. only with a survivor ────────────────────────────────────────────────────────────────────
survivors=0
for other in "${ids[@]}"; do
  [ "$other" = "$oldest" ] && continue
  is_serving "$other" && survivors=$((survivors + 1))
done
if [ "$survivors" -eq 0 ]; then
  log "no other healthy replica — NOT restarting ${oldest:0:12} (would be an outage); skipping"
  exit 0
fi

# ── 5. graceful restart and wait for it to serve again ─────────────────────────────────────────
log "restarting ${oldest:0:12} after ${age}s uptime (${survivors} other replica(s) serving)"
$DOCKER restart -t "$STOP_TIMEOUT" "$oldest" >/dev/null
start=$(date +%s); deadline=$((start + HEALTH_TIMEOUT))
# A restarted container reports "starting" until its first healthcheck passes; give it a moment.
until is_serving "$oldest"; do
  [ "$(date +%s)" -ge "$deadline" ] && die "replica ${oldest:0:12} not healthy ${HEALTH_TIMEOUT}s after restart (status: $(health_of "$oldest"))"
  sleep "$POLL_INTERVAL"
done
log "done: ${oldest:0:12} serving again after $(( $(date +%s) - start ))s"
