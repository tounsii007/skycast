#!/usr/bin/env bash
# One command for the Weathervio update runbook (DEPLOYMENT.md, "Weathervio-Update auf einen
# neuen Stand"), with the three things that runbook leaves to the operator's attention span:
# disk reclaimed BEFORE the build, host telemetry sampled THROUGHOUT it, and a fixed check-in
# cadence so a wedged build is noticed in two minutes instead of three hours.
#
# WHY A SCRIPT AND NOT THE COPY-PASTE BLOCK: every step in that block exists because of an
# incident, and the two that hurt most were ordering mistakes a tired operator makes at 23:00 —
# starting a recreate while the build still ran (07.08.2026, host frozen for three hours), and
# recreating both frontend replicas at once (18.08.2026, 573 x 502 in one hour). Neither is
# possible here: the build is awaited by construction, and the roll goes through
# rolling-frontend.sh, which never lets the fleet reach zero serving replicas.
#
# WHAT IT DOES NOT DO: it does not decide anything. No rollback on failure, no retry, no
# "helpful" cleanup beyond the two prunes below. A failed step stops the run with the host in a
# known state and prints the rollback command, because an unattended rollback of a half-rolled
# fleet is how a bad deploy becomes an outage.
#
# Usage (on the server, as the user that owns /opt/weathervio):
#   bash deploy/vps-update.sh                 # full run
#   DRY_RUN=1 bash deploy/vps-update.sh       # print every command, touch nothing
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), WATCH_INTERVAL (s between telemetry
# lines, default 120), DISK_WARN_MB / DISK_ABORT_MB (free-space floors during the build,
# default 5120 / 2048), BUILD_TIMEOUT (s, default 5400), SKIP_PRUNE=1, SKIP_PROXY=1,
# DOCKER / COMPOSE / GIT (binaries, overridable for tests).
set -euo pipefail

COMPOSE_DIR="${COMPOSE_DIR:-/opt/weathervio}"
WATCH_INTERVAL="${WATCH_INTERVAL:-120}"
DISK_WARN_MB="${DISK_WARN_MB:-5120}"
DISK_ABORT_MB="${DISK_ABORT_MB:-2048}"
BUILD_TIMEOUT="${BUILD_TIMEOUT:-5400}"
SERVICE="${SERVICE:-frontend}"
DOCKER="${DOCKER:-docker}"
COMPOSE="${COMPOSE:-$DOCKER compose}"
GIT="${GIT:-git}"
DRY_RUN="${DRY_RUN:-}"
SKIP_PRUNE="${SKIP_PRUNE:-}"
SKIP_PROXY="${SKIP_PROXY:-}"

ts()   { date -Is; }
log()  { echo "$(ts) [deploy] $*"; }
warn() { echo "$(ts) [deploy] WARN: $*" >&2; }
die()  { echo "$(ts) [deploy] ABORT: $*" >&2; exit 1; }
step() { echo; echo "$(ts) [deploy] ── $* ─────────────────────────────"; }

# Every mutating command goes through run(), so DRY_RUN=1 is a real dry run rather than a
# promise of one.
run() {
  if [ -n "$DRY_RUN" ]; then echo "$(ts) [dry-run] $*"; return 0; fi
  "$@"
}

# `compose up --scale` returns when a replica has STARTED, not when it is HEALTHY, and
# rolling-frontend.sh refuses to take a replica down while no OTHER one is serving. Between those
# two facts sits a window in which a correct deploy fails at the last step. Measured 22.08.2026,
# after a 22-minute build that had already succeeded:
#
#   Container weathervio-frontend-25 Started
#   [rolling] rolling 2 replica(s) of 'frontend' one at a time
#   [rolling] ABORT: no other healthy replica of 'frontend' — refusing to remove 5353b213ca5f
#
# It is deterministic here rather than a rare race: the "Free RAM for the build" step above stops a
# replica, so the fleet is down to ONE for the whole build and the replacement is always brand new
# when the roller starts. Waiting for it to settle is this script's job — it created the state.
#
# On timeout it WARNS and hands over anyway: the roller has its own guard and will abort safely, so
# a genuinely broken fleet still stops the deploy rather than being papered over here.
FLEET_TIMEOUT="${FLEET_TIMEOUT:-180}"
serving_count() {
  local svc=$1 id n=0
  for id in $($COMPOSE ps -q "$svc" 2>/dev/null | tr -d '\r'); do
    case "$($DOCKER inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{if .State.Running}}none{{else}}down{{end}}{{end}}' "$id" 2>/dev/null)" in
      healthy|none) n=$((n + 1)) ;;
    esac
  done
  echo "$n"
}
wait_fleet_healthy() { # <service> <expected> — block until that many replicas serve
  local svc=$1 want=$2 deadline serving
  [ -n "$DRY_RUN" ] && { echo "$(ts) [dry-run] wait for $want serving replica(s) of '$svc'"; return 0; }
  deadline=$(( $(date +%s) + FLEET_TIMEOUT ))
  while :; do
    serving=$(serving_count "$svc")
    [ "$serving" -ge "$want" ] && { log "'$svc' fleet settled: $serving/$want serving"; return 0; }
    if [ "$(date +%s)" -ge "$deadline" ]; then
      warn "'$svc' has only $serving/$want serving after ${FLEET_TIMEOUT}s — handing over to the roller, which will refuse if that is not enough"
      return 0
    fi
    sleep 3
  done
}

cd "$COMPOSE_DIR" 2>/dev/null || die "compose dir not found: $COMPOSE_DIR"

# ── telemetry ───────────────────────────────────────────────────────────────────────────────
# Free MiB on the filesystem that actually holds the Docker data root — not on /, which on this
# host is a different device and would report reassuring numbers while the build fills the other.
docker_root() { $DOCKER info --format '{{.DockerRootDir}}' 2>/dev/null || echo /var/lib/docker; }
# Never fails and never returns non-zero: it is read into variables under `set -e`, so a df that
# cannot stat its target must yield an empty string, not kill the run before anything happened.
disk_free_mb() {
  local root; root="$(docker_root)"
  [ -d "$root" ] || root=/
  df -Pm "$root" 2>/dev/null | awk 'NR==2 {print $4}' || true
}
mem_line() {
  free -m 2>/dev/null | awk '
    /^Mem:/  {printf "RAM %s/%s MiB used, %s avail", $3, $2, $7}
    /^Swap:/ {printf " · Swap %s/%s MiB", $3, $2}'
}
load_line() { awk '{printf "load %s %s %s", $1, $2, $3}' /proc/loadavg 2>/dev/null; }
# Top three processes by resident memory — during a Next build these are the compile workers, and
# their RSS is the number that decides whether this host swaps.
top_rss() {
  ps -eo rss=,comm= --sort=-rss 2>/dev/null | head -3 |
    awk '{printf "%s%s %dMiB", (NR>1 ? ", " : ""), $2, $1/1024}'
}

telemetry() {
  local free_mb; free_mb="$(disk_free_mb)"
  log "$(mem_line) · $(load_line) · disk ${free_mb:-?}MiB free · top: $(top_rss)"
}

# ── preflight ───────────────────────────────────────────────────────────────────────────────
step "Preflight"
# A modified deploy/nginx.conf is the classic reason the ff-pull fails halfway; catching it here
# costs a second and saves a half-updated checkout.
dirty="$($GIT status --porcelain 2>/dev/null || true)"
[ -z "$dirty" ] || die "working tree is not clean — commit, stash or restore first:"$'\n'"$dirty"

$COMPOSE config --quiet || die "docker compose config is invalid — fix that before touching the running stack"

free_before="$(disk_free_mb)"
log "disk before prune: ${free_before:-?}MiB free on $(docker_root)"
telemetry

# ── rollback point, then reclaim ────────────────────────────────────────────────────────────
# Order matters: tag :prev FIRST so the rollback point is safe, and the image it displaces
# becomes untagged — which is exactly what `image prune` then reclaims. Prune first and the old
# :prev would survive as a tagged image, reclaiming nothing.
step "Rollback point and cache reclaim"
run $DOCKER tag skycast-app:latest skycast-app:prev || warn "no skycast-app:latest to tag — first deploy?"

if [ -z "$SKIP_PRUNE" ]; then
  # Build cache only: safe by construction, it is regenerated by the build itself. This is
  # normally the largest reclaimable item on the host by a wide margin.
  run $DOCKER builder prune -af || warn "builder prune failed — continuing"
  # Dangling images only. NOT `image prune -a` and NOT `system prune -a`: both delete tagged
  # images no container currently runs, and skycast-app:prev is precisely such an image. The
  # rollback point must survive its own cleanup step.
  run $DOCKER image prune -f || warn "image prune failed — continuing"
else
  log "SKIP_PRUNE set — leaving build cache and dangling images alone"
fi

free_after="$(disk_free_mb)"
log "disk after prune: ${free_after:-?}MiB free (reclaimed $(( ${free_after:-0} - ${free_before:-0} ))MiB)"
[ "${free_after:-0}" -ge "$DISK_WARN_MB" ] ||
  warn "only ${free_after:-?}MiB free, below the ${DISK_WARN_MB}MiB comfort floor — the build may not fit"

# ── pull ────────────────────────────────────────────────────────────────────────────────────
step "Pull"
before_sha="$($GIT rev-parse --short HEAD)"
run $GIT pull --ff-only || die "ff-only pull failed — the checkout has diverged from origin"
after_sha="$($GIT rev-parse --short HEAD)"
log "HEAD ${before_sha} → ${after_sha}"

# ── nginx config gate ───────────────────────────────────────────────────────────────────────
# Without the certs mount this test fails ALWAYS, which trains the operator to ignore it — so
# the mount is not optional here either.
step "nginx config test"
run $DOCKER run --rm \
  -v "$COMPOSE_DIR/deploy/nginx.conf:/etc/nginx/nginx.conf:ro" \
  -v "$COMPOSE_DIR/deploy/certs:/etc/nginx/certs:ro" \
  --entrypoint nginx nginx:1.30.4-alpine -t ||
  die "nginx.conf does not parse — NOT recreating the proxy (a syntax error takes the whole site offline)"

# ── free RAM for the build ──────────────────────────────────────────────────────────────────
# The host is structurally overbooked (~130 % of the limits). A build alongside the full fleet
# drives it into swap thrash. The warmer is pure background work and the second replica is
# redundancy — both are affordable for the length of one build; the FIRST replica is not, so it
# keeps serving throughout.
step "Free RAM for the build"
mapfile -t replicas < <($COMPOSE ps -q "$SERVICE" 2>/dev/null | tr -d '\r' || true)
[ "${#replicas[@]}" -ge 1 ] || die "no $SERVICE replica is running — refusing to build blind"
run $COMPOSE stop warmer || warn "could not stop warmer — continuing"
stopped_replica=""
if [ "${#replicas[@]}" -ge 2 ]; then
  stopped_replica="${replicas[-1]}"
  log "stopping the last $SERVICE replica ${stopped_replica:0:12} (${#replicas[@]} running, 1 keeps serving)"
  run $DOCKER stop "$stopped_replica" || warn "could not stop replica — continuing"
else
  warn "only one $SERVICE replica is running — leaving it up; the build will share RAM with it"
fi
telemetry

# ── build ───────────────────────────────────────────────────────────────────────────────────
# Detached via setsid+nohup so a dropped SSH session does not take the build with it, and awaited
# in full: no recreate may start while this runs.
step "Build (image skycast-app:latest via the backend service)"
BUILD_LOG="$COMPOSE_DIR/build.log"
if [ -n "$DRY_RUN" ]; then
  echo "$(ts) [dry-run] setsid nohup bash -c '$COMPOSE build backend' > $BUILD_LOG"
  build_pid=""
else
  : > "$BUILD_LOG"
  setsid nohup bash -c "$COMPOSE build backend; echo BUILD_EXIT=\$? >> '$BUILD_LOG'" \
    >> "$BUILD_LOG" 2>&1 < /dev/null &
  build_pid=$!
  log "build started (pid $build_pid), log: $BUILD_LOG"
fi

# Watch loop. Emits one telemetry line per WATCH_INTERVAL plus the build's own last line, and
# enforces the disk floor — a build that fills the Docker data root does not merely fail, it can
# wedge every container on the host, so hitting the floor stops the build rather than the host.
elapsed=0
if [ -z "$DRY_RUN" ]; then
  while ! grep -q '^BUILD_EXIT=' "$BUILD_LOG" 2>/dev/null; do
    sleep "$WATCH_INTERVAL"
    elapsed=$(( elapsed + WATCH_INTERVAL ))
    telemetry
    log "build ${elapsed}s · $(tail -n 1 "$BUILD_LOG" 2>/dev/null | cut -c1-120)"

    free_mb="$(disk_free_mb)"
    if [ "${free_mb:-0}" -lt "$DISK_ABORT_MB" ]; then
      warn "only ${free_mb}MiB free — below the ${DISK_ABORT_MB}MiB abort floor; killing the build"
      kill -TERM "-$build_pid" 2>/dev/null || kill -TERM "$build_pid" 2>/dev/null || true
      die "build aborted on low disk. Reclaim space, then re-run. Fleet is untouched; :prev still tagged."
    elif [ "${free_mb:-0}" -lt "$DISK_WARN_MB" ]; then
      warn "disk down to ${free_mb}MiB (warn floor ${DISK_WARN_MB}MiB)"
    fi

    if [ "$elapsed" -ge "$BUILD_TIMEOUT" ]; then
      die "build still running after ${elapsed}s (timeout ${BUILD_TIMEOUT}s) — inspect $BUILD_LOG by hand"
    fi
  done
  build_exit="$(grep '^BUILD_EXIT=' "$BUILD_LOG" | tail -1 | cut -d= -f2)"
  [ "$build_exit" = "0" ] || {
    warn "build FAILED (exit $build_exit) — the fleet still runs the old image, nothing was rolled"
    tail -n 40 "$BUILD_LOG" >&2
    die "stopping here. Restart the stopped replica with: $COMPOSE up -d --no-deps --no-recreate --scale $SERVICE=2 $SERVICE"
  }
  log "build finished, exit 0 (${elapsed}s)"
  telemetry
fi

# ── roll out ────────────────────────────────────────────────────────────────────────────────
step "Roll out"
# The replica we stopped must be REMOVED, not started: it would come back on the old image and
# rolling-frontend.sh would then consider the fleet already at scale.
if [ -n "$stopped_replica" ]; then
  run $DOCKER rm "$stopped_replica" || warn "could not remove the stopped replica — continuing"
fi
run $COMPOSE up -d --no-deps --no-recreate --scale "$SERVICE=2" "$SERVICE"
# The replica above was just created; the roller needs it SERVING before it may touch its sibling.
wait_fleet_healthy "$SERVICE" 2
run bash "$COMPOSE_DIR/deploy/rolling-frontend.sh"
# `SERVICE=backend run …` would be ambiguous: a variable assignment prefixing a FUNCTION call
# persists after the call in POSIX mode and does not in default bash. $SERVICE is read again
# below, so the ambiguity is not academic — `env` removes it.
run env SERVICE=backend bash "$COMPOSE_DIR/deploy/rolling-frontend.sh"

# nginx.conf is bind-mounted as a SINGLE FILE. `git pull` gives it a new inode, so the running
# container keeps reading the old one and `nginx -s reload` re-reads that same stale inode.
# --force-recreate is the only thing that picks the change up.
if [ -z "$SKIP_PROXY" ]; then
  if [ -n "$DRY_RUN" ] || ! $GIT diff --quiet "$before_sha" "$after_sha" -- deploy/nginx.conf 2>/dev/null; then
    log "deploy/nginx.conf changed between $before_sha and $after_sha — force-recreating the proxy"
    run $COMPOSE up -d --force-recreate proxy
  else
    log "deploy/nginx.conf unchanged — leaving the proxy alone"
  fi
fi

# ── caches the new build invalidates ────────────────────────────────────────────────────────
# Not optional: the ISR cache survives the deploy by design, and a cached body references
# /_next/static/chunks/* of the OLD build. See the script header for the v1.20.64 measurement.
step "Post-deploy cache"
purge_ok=1
run bash "$COMPOSE_DIR/deploy/post-deploy-cache.sh" || purge_ok=0
# The warmer starts only NOW. Recreated before the purge (as it was until v1.26.36), its first sweep
# begins 20 s after start and could fill the cache moments before post-deploy-cache dropped every
# page entry again — whenever the proxy recreate above took longer than that — and the next sweep
# is WARM_INTERVAL (240 s) plus a full run away. Started here, the first sweep lands on the purged
# cache and refills it for the new build. Restarted even when the purge failed (it was stopped for
# the build), and only then does a failed purge abort.
run $COMPOSE up -d --force-recreate warmer
[ "$purge_ok" = 1 ] || die "post-deploy-cache failed — the old build's pages may still be cached; see its log above"

# ── verify ──────────────────────────────────────────────────────────────────────────────────
step "Verify"
telemetry
if [ -z "$DRY_RUN" ]; then
  expected="$(node -p "require('$COMPOSE_DIR/web/package.json').version" 2>/dev/null || echo '?')"
  served="$(curl -sS --max-time 20 -k https://127.0.0.1/ 2>/dev/null |
            grep -o '<meta name="version" content="[^"]*"' | head -1 |
            sed -E 's/.*content="([^"]*)".*/\1/' || true)"
  log "version — package.json: ${expected:-?} · served: ${served:-<not read>}"
  [ -n "$served" ] && [ "$served" = "$expected" ] ||
    warn "served version does not match the checkout yet — a cached edge response can lag; re-check in a minute"
  $COMPOSE ps
fi

log "done. Rollback if needed: docker tag skycast-app:prev skycast-app:latest && bash deploy/rolling-frontend.sh"
