#!/usr/bin/env bash
# Replace the frontend replicas ONE AT A TIME, so the site never loses every renderer at once.
#
# WHY: `docker compose up -d` recreates both frontend replicas simultaneously. nginx proxies to the
# Docker DNS name `frontend` and does have `proxy_next_upstream error timeout http_502 http_503
# http_504` — but failing over needs somewhere to fail over TO, and during a plain recreate there is
# no healthy replica left. Measured on 2026-08-18: the 12:36 build produced 573 x 502 in that one
# hour, and the 17.08 evening deploys 95 more, every one of them a real request (`ut=-` — nginx
# never reached an upstream at all). Recovery itself is quick, ~7 minutes, so the fix is not to make
# the render faster but to keep one replica serving throughout.
#
# HOW: for each replica in turn — remove it, let compose recreate just that one from the current
# image (`--no-recreate` leaves its sibling alone), wait for it to report healthy, then move on.
# Peak memory is unchanged: the replica count never exceeds its steady-state value, which matters on
# a host already ~4 GB into swap. A third, temporary replica would be the textbook blue/green move
# and is exactly what this host cannot afford.
#
# Usage (after `docker compose build`):
#   deploy/rolling-frontend.sh              # roll the `frontend` service
#   SERVICE=wetter-getter deploy/rolling-frontend.sh
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), SERVICE (default frontend),
# HEALTH_TIMEOUT (s per replica, default 180), POLL_INTERVAL (s, default 3),
# DOCKER / COMPOSE (binaries, overridable for tests).
set -euo pipefail

COMPOSE_DIR=${COMPOSE_DIR:-/opt/weathervio}
SERVICE=${SERVICE:-frontend}
HEALTH_TIMEOUT=${HEALTH_TIMEOUT:-180}
POLL_INTERVAL=${POLL_INTERVAL:-3}
DOCKER=${DOCKER:-docker}
COMPOSE=${COMPOSE:-$DOCKER compose}

ts() { date -Is; }
log() { echo "$(ts) [rolling] $*"; }
die() { echo "$(ts) [rolling] ABORT: $*" >&2; exit 1; }

cd "$COMPOSE_DIR" 2>/dev/null || die "compose dir not found: $COMPOSE_DIR"

# Container ids of the service, oldest first so the roll order is stable across runs.
replica_ids() { $COMPOSE ps -q "$SERVICE" 2>/dev/null | tr -d '\r'; }

# "healthy" | "unhealthy" | "starting" | "none" (no healthcheck defined) for one container.
health_of() {
  $DOCKER inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{if .State.Running}}none{{else}}down{{end}}{{end}}' "$1" 2>/dev/null || echo "down"
}

# A replica counts as serving when it is healthy, or running with no healthcheck at all.
is_serving() { case "$(health_of "$1")" in healthy|none) return 0 ;; *) return 1 ;; esac; }

wait_healthy() { # <id> — block until it serves, or bail out after HEALTH_TIMEOUT
  # Deadline off the WALL CLOCK, not an accumulator over POLL_INTERVAL: with POLL_INTERVAL=0 (how
  # the tests run) an accumulator never advances and the loop spins forever.
  local id=$1 start deadline
  start=$(date +%s); deadline=$((start + HEALTH_TIMEOUT))
  while ! is_serving "$id"; do
    [ "$(date +%s)" -ge "$deadline" ] && die "replica ${id:0:12} not healthy after ${HEALTH_TIMEOUT}s (status: $(health_of "$id"))"
    sleep "$POLL_INTERVAL"
  done
  log "replica ${id:0:12} healthy after $(( $(date +%s) - start ))s"
}

mapfile -t START_IDS < <(replica_ids)
SCALE=${#START_IDS[@]}
[ "$SCALE" -gt 0 ] || die "service '$SERVICE' has no running containers — use a normal 'compose up' for a cold start"

if [ "$SCALE" -eq 1 ]; then
  # Nothing to roll ACROSS. Say so plainly instead of pretending a single-replica restart is
  # zero-downtime — the operator should know the gap is unavoidable at this scale.
  log "WARNING: '$SERVICE' runs a single replica; a restart is a hard gap no matter the order"
fi

log "rolling $SCALE replica(s) of '$SERVICE' one at a time"

rolled=0
for id in "${START_IDS[@]}"; do
  # Refuse to take a replica down unless a DIFFERENT one is currently serving — otherwise this
  # script would produce exactly the outage it exists to prevent.
  if [ "$SCALE" -gt 1 ]; then
    survivors=0
    for other in $(replica_ids); do
      [ "$other" = "$id" ] && continue
      is_serving "$other" && survivors=$((survivors + 1))
    done
    [ "$survivors" -gt 0 ] || die "no other healthy replica of '$SERVICE' — refusing to remove ${id:0:12} (fix the fleet first, or deploy with a plain 'compose up' and accept the gap)"
  fi

  log "replacing replica ${id:0:12} ($((rolled + 1))/$SCALE)"
  $DOCKER rm -f "$id" >/dev/null

  # `--no-recreate` is what keeps this a ROLL: compose fills the missing slot from the current image
  # and leaves the sibling replicas untouched, even though their image id is now stale.
  $COMPOSE up -d --no-deps --no-recreate --scale "$SERVICE=$SCALE" "$SERVICE" >/dev/null

  # Trust nothing: find the replica that is actually new and wait on THAT one.
  mapfile -t now_ids < <(replica_ids)
  [ "${#now_ids[@]}" -eq "$SCALE" ] || die "expected $SCALE replicas after recreate, found ${#now_ids[@]}"
  fresh=""
  for cand in "${now_ids[@]}"; do
    case " ${START_IDS[*]} " in *" $cand "*) : ;; *) fresh=$cand ;; esac
  done
  [ -n "$fresh" ] || die "compose did not create a replacement replica for ${id:0:12}"

  wait_healthy "$fresh"
  # The replacement joins the known set, so the next iteration counts it as a survivor.
  START_IDS+=("$fresh")
  rolled=$((rolled + 1))
done

# Final assertion: the fleet is at strength and every member is serving.
mapfile -t final_ids < <(replica_ids)
[ "${#final_ids[@]}" -eq "$SCALE" ] || die "finished with ${#final_ids[@]} replicas, expected $SCALE"
for id in "${final_ids[@]}"; do
  is_serving "$id" || die "replica ${id:0:12} is ${health_of "$id"} after the roll"
done

log "done: $rolled replica(s) replaced, $SCALE serving"
