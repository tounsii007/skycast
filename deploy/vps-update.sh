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
# A failed build restarts only the containers paused for build capacity. After the rollout
# begins, failures stop the run for inspection and operator-directed image rollback.
#
# Usage (on the server, as the user that owns /opt/weathervio):
#   bash deploy/vps-update.sh                 # full run
#   DRY_RUN=1 bash deploy/vps-update.sh       # print every command, touch nothing
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), WATCH_INTERVAL (s between telemetry
# lines, default 120), DISK_WARN_MB / DISK_ABORT_MB (free-space floors during the build,
# default 5120 / 2048), BUILD_TIMEOUT (s, default 5400), SKIP_PRUNE=1, SKIP_PROXY=1,
# FORCE_API=1 / SKIP_API=1 (override the api rebuild decision), STRICT_ENV=1 (abort when the
# server .env overrides a compose default without an allow-list entry), DOCKER / COMPOSE / GIT /
# PYTHON (binaries, overridable for tests). STAGING_WEATHER_ORIGIN is the tested staging proxy.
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
FORCE_API="${FORCE_API:-}"
SKIP_API="${SKIP_API:-}"
STRICT_ENV="${STRICT_ENV:-}"
PYTHON="${PYTHON:-python3}"
STAGING_WEATHER_ORIGIN="${STAGING_WEATHER_ORIGIN:-}"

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

# EIN Abruf fuer Status UND Rumpf, mit Geduld gegen die eigene Per-IP-Bremse.
#
# Beide Proben im Verify-Schritt holten bis v1.35.5 ihre Antwort in ZWEI getrennten
# curl-Aufrufen — und beide haben deshalb zweimal in Folge falsch gemeldet:
#
#   25.09.2026  "NOT-FOUND-SCHUTZ WEG: … antwortet 200 OHNE noindex"
#               Der Rumpf-Abruf scheiterte im Kaltstart (`|| true` -> leer), der
#               Status-Abruf danach lieferte 200. Nachgemessen zwei Minuten spaeter:
#               200 MIT noindex. Es war nie etwas kaputt.
#   26.09.2026  "served: <not read>" und "NOT-FOUND-SCHUTZ WEG: … antwortet 429"
#               Der Verify-Schritt feuert mehrere Abrufe kurz hintereinander gegen
#               127.0.0.1 und loest damit die eigene `edge`-Bremse aus (die 429-Quote des
#               Hosts lag an diesem Tag ohnehin bei ~20 %).
#
# Deshalb: ein Aufruf, Rumpf in eine Datei, Status per -w, und bei 429 kurz warten und noch
# einmal — eine Bremse ist ein Messartefakt, kein Befund. Gibt den Status auf stdout aus;
# ein leerer Status heisst, dass curl selbst nicht durchkam.
probe_get() {
  local url=$1 out=$2 status="" attempt
  for attempt in 1 2 3; do
    status="$(curl -sS --max-time 25 -k -o "$out" -w '%{http_code}' \
                   "$url" -H 'Host: weathervio.com' 2>/dev/null || true)"
    case "$status" in
      429) [ "$attempt" = 3 ] || sleep 5 ;;
      *) break ;;
    esac
  done
  printf '%s' "$status"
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

# ── image revisions ─────────────────────────────────────────────────────────────────────────
# docker-compose.yml stamps both images with the commit they were built from (GIT_REVISION, set
# below). That stamp — not the previous checkout — is what the api decision and the verify step
# compare against: commits can be pulled without ever being built, and then before..after of the
# checkout shows nothing. That is exactly how the api stayed on 06.09. until 15.09.2026.
REV_LABEL="org.opencontainers.image.revision"
image_label_rev() { # <image> — the commit the image was built from; empty when unlabelled
  local rev
  rev="$($DOCKER image inspect -f "{{index .Config.Labels \"$REV_LABEL\"}}" "$1" 2>/dev/null | tr -d '\r' || true)"
  case "$rev" in "<no value>"|unknown) rev="" ;; esac
  echo "$rev"
}
# Is skycast-api:latest current for the checkout? Sets api_reason and returns 0 when it is NOT, i.e.
# when a build is needed. With a known stamp: any change under api/ since that commit. Without one
# (hand build, a commit this clone lacks, or an image from before the stamp existed): the last api/
# commit is newer than the image.
api_decide() {
  local rev created built_at last_api
  rev="$(image_label_rev skycast-api:latest)"
  if [ -n "$rev" ] && $GIT cat-file -e "${rev}^{commit}" 2>/dev/null; then
    if $GIT diff --quiet "$rev" HEAD -- api/ 2>/dev/null; then
      api_reason="image built from ${rev:0:12}, no api/ change since"; return 1
    fi
    api_reason="api/ changed since the image's commit ${rev:0:12}"; return 0
  fi
  created="$($DOCKER image inspect -f '{{.Created}}' skycast-api:latest 2>/dev/null | tr -d '\r' || true)"
  [ -n "$created" ] || { api_reason="no skycast-api:latest image yet"; return 0; }
  built_at="$(date -d "$created" +%s 2>/dev/null || echo 0)"
  last_api="$($GIT log -1 --format=%ct -- api/ 2>/dev/null | tr -d '\r' || true)"
  if [ "${last_api:-0}" -gt "$built_at" ]; then
    api_reason="image from $created without a known revision is older than the last api/ commit"
    return 0
  fi
  api_reason="image from $created without a known revision is not older than the last api/ commit"
  return 1
}
api_needs_build() {
  if [ -n "$SKIP_API" ]; then api_reason="SKIP_API set"; return 1; fi
  if [ -n "$FORCE_API" ]; then api_reason="FORCE_API set"; return 0; fi
  api_decide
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
dirty="$($GIT status --porcelain)" || die "could not read checkout status"
[ -z "$dirty" ] || die "working tree is not clean — commit, stash or restore first:"$'\n'"$dirty"

step "Pull"
before_sha="$($GIT rev-parse --short HEAD)"
run $GIT pull --ff-only || die "ff-only pull failed — the checkout has diverged from origin"
after_sha="$($GIT rev-parse --short HEAD)"
log "HEAD ${before_sha} → ${after_sha}"
GIT_REVISION="$($GIT rev-parse HEAD | tr -d '\r')"
export GIT_REVISION

$COMPOSE config --quiet || die "docker compose config is invalid — fix that before touching the running stack"
web_expected="$(node -p 'require(process.argv[1]).version' "$COMPOSE_DIR/web/package.json")"

step "Weather readiness"
if [ -z "$DRY_RUN" ]; then
  # Pipe Compose output directly to the check. It includes secrets.
  if ! $COMPOSE config --format json | node --input-type=module -e '
    import { readFileSync } from "node:fs";
    const api = JSON.parse(readFileSync(0, "utf8")).services?.api?.environment ?? {};
    const ready = api.WEATHER_PROVIDERS_ENABLED === "true" && api.WEATHER_PROVIDERS_CACHE_ONLY === "false";
    const global = ["MET", "OPENWEATHER", "WEATHERAPI", "VISUAL_CROSSING"];
    const now = new Date();
    const configured = global.some(name => {
      const read = suffix => api[name + "_" + suffix];
      const start = Date.parse(read("VERIFIED_AT"));
      const end = Date.parse(read("VERIFIED_UNTIL"));
      const external = read("EXTERNAL_UNITS");
      const credential = read(name === "MET" ? "USER_AGENT" : "API_KEY");
      return ["ENABLED", "LICENSE_REVIEWED", "ATTRIBUTION_READY", "ZERO_COST_VERIFIED", "EXCLUSIVE_ACCOUNT"]
        .every(suffix => read(suffix) === "true")
        && credential?.trim() && /^\d+$/.test(external ?? "") && Number(external) <= 1000000
        && start <= +now && end > +now && end - start <= 86400000
        && new Date(start).toISOString().slice(0, 7) === now.toISOString().slice(0, 7);
    });
    process.exitCode = ready && configured ? 0 : 1;
  ' 2>/dev/null; then
    die "the production API needs live fetching and a currently approved global weather source; no service has been restarted"
  fi
  [ -n "$STAGING_WEATHER_ORIGIN" ] || die "set STAGING_WEATHER_ORIGIN to the isolated, tested staging proxy"
  node "$COMPOSE_DIR/web/scripts/data-health.mjs" --base="$STAGING_WEATHER_ORIGIN" \
    --expected-version="$web_expected" --expected-revision="$GIT_REVISION" --controlled-only --cache-only ||
    die "staging did not return a fresh cached forecast from this revision; no service has been restarted"
else
  log "[dry-run] would validate the production weather profile and staging revision and forecast"
fi

if [ -f "$COMPOSE_DIR/.env" ] && [ -f "$COMPOSE_DIR/deploy/env-drift.py" ]; then
  step "Server .env vs compose defaults"
  if ! "$PYTHON" "$COMPOSE_DIR/deploy/env-drift.py" --env "$COMPOSE_DIR/.env" \
        --allow "$COMPOSE_DIR/deploy/env-overrides.allow" ${STRICT_ENV:+--strict}; then
    die "could not validate the server .env against deploy/env-overrides.allow — nothing was built"
  fi
fi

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

# ── api image vs checkout ───────────────────────────────────────────────────────────────────
# The api is its own image (skycast-api, built from ./api), and until v1.26.58 this script never
# built it: "Java change → build the api" was left to the operator and was forgotten three times —
# 14.08. (region breadcrumb never rendered), 29.08. (tiers on commits weeks apart), 15.09.2026 (the
# sitemap kept the 2.000 population floor and advertised ~61.000 noindex city pages).
step "api image vs checkout"
api_build=""
if api_needs_build; then
  api_build=1
  log "api: REBUILD — $api_reason"
else
  log "api: keep the image — $api_reason"
fi

# ── nginx config gate ───────────────────────────────────────────────────────────────────────
# Without the certs mount this test fails ALWAYS, which trains the operator to ignore it — so
# the mount is not optional here either.
step "nginx config test"
# Das Proxy-Image wird SELBST gebaut (deploy/proxy/Dockerfile: das gepinnte offizielle Image
# plus die zwei brotli-Module), und deploy/nginx.conf laedt diese Module im Hauptkontext.
# Gegen das nackte nginx:1.30.4-alpine — wie hier bis v1.35.1 getestet wurde — scheitert sie
# deshalb ab jetzt IMMER mit `dlopen() failed`, also erst bauen und dann GEGEN DAS GEBAUTE
# IMAGE testen. Eine Probe gegen das falsche Image ist schlimmer als keine: sie meldet einen
# Fehler, den es nicht gibt, und versteckt einen echten bis zum Ersetzen des laufenden Proxys.
run $COMPOSE build proxy ||
  die "the proxy image (deploy/proxy/Dockerfile) does not build — NOT recreating the proxy"
# Woertlich, NICHT aus `compose config --images proxy` gelesen: dieses Kommando ignoriert den
# Dienstnamen und gibt die Images ALLER Dienste aus (am 26.09.2026 auf dem Host nachgesehen —
# `head -1` lieferte skycast-app:latest). Ein Tippfehler faellt gleich darunter auf: ohne das
# Image bricht `docker run` ab und die Probe stirbt mit klarer Meldung.
proxy_image="skycast-proxy:latest"
# Nur im Echtlauf pruefbar: unter DRY_RUN hat `run … build proxy` oben nichts gebaut, ein
# `image inspect` wuerde hier also genau im Trockenlauf sterben.
if [ -z "$DRY_RUN" ]; then
  $DOCKER image inspect "$proxy_image" >/dev/null 2>&1 ||
    die "$proxy_image existiert nach dem Build nicht — stimmt der image-Name in docker-compose.yml noch?"
fi
log "nginx.conf wird gegen $proxy_image geprueft (traegt die brotli-Module)"
run $DOCKER run --rm \
  -v "$COMPOSE_DIR/deploy/nginx.conf:/etc/nginx/nginx.conf:ro" \
  -v "$COMPOSE_DIR/deploy/certs:/etc/nginx/certs:ro" \
  -v "$COMPOSE_DIR/runtime:/etc/nginx/runtime:ro" \
  --entrypoint nginx "$proxy_image" -t ||
  die "nginx.conf does not parse — NOT recreating the proxy (a syntax error takes the whole site offline)"

# ── free RAM for the build ──────────────────────────────────────────────────────────────────
# The host is structurally overbooked (~130 % of the limits). A build alongside the full fleet
# drives it into swap thrash. The warmer is pure background work and the second replica is
# redundancy — both are affordable for the length of one build; the FIRST replica is not, so it
# keeps serving throughout.
step "Free RAM for the build"
mapfile -t replicas < <($COMPOSE ps -q "$SERVICE" 2>/dev/null | tr -d '\r' || true)
[ "${#replicas[@]}" -ge 1 ] || die "no $SERVICE replica is running — refusing to build blind"
mapfile -t active_warmers < <($COMPOSE ps --status running -q warmer | tr -d '\r')
if [ "${#active_warmers[@]}" -gt 0 ]; then
  run $COMPOSE stop warmer || warn "could not stop warmer — continuing"
fi
stopped_replica=""
if [ "${#replicas[@]}" -ge 2 ]; then
  replica_to_pause="${replicas[-1]}"
  log "stopping the last $SERVICE replica ${replica_to_pause:0:12} (${#replicas[@]} running, 1 keeps serving)"
  if run $DOCKER stop "$replica_to_pause"; then
    stopped_replica="$replica_to_pause"
  else
    warn "could not stop replica — continuing"
  fi
else
  warn "only one $SERVICE replica is running — leaving it up; the build will share RAM with it"
fi
telemetry

restore_paused_containers() {
  if [ -n "$stopped_replica" ]; then
    run $DOCKER start "$stopped_replica" || warn "restart the paused replica manually: $DOCKER start $stopped_replica"
  fi
  if [ "${#active_warmers[@]}" -gt 0 ]; then
    run $DOCKER start "${active_warmers[@]}" || warn "restart the previous warmer manually"
  fi
}

# ── build ───────────────────────────────────────────────────────────────────────────────────
# Detached via setsid+nohup so a dropped SSH session does not take the build with it, and awaited
# in full: no recreate may start while this runs.
step "Build (image skycast-app:latest via the backend service${api_build:+, skycast-api first})"
BUILD_LOG="$COMPOSE_DIR/build.log"
# The api FIRST and one after the other: compose builds services in parallel by default, and a
# Maven build next to a Next build is exactly the RAM overbooking the step above exists to avoid.
# The api build is the short one (3-6 min), so a broken Java build stops the run before the long
# one starts — and `&&` makes sure the web image is not built on top of a failed api.
build_cmd="$COMPOSE build backend"
if [ -n "$api_build" ]; then
  run $DOCKER tag skycast-api:latest skycast-api:prev || warn "no skycast-api:latest to tag — first api build?"
  build_cmd="$COMPOSE build api && $COMPOSE build backend"
fi
if [ -n "$DRY_RUN" ]; then
  echo "$(ts) [dry-run] setsid nohup bash -c '$build_cmd' > $BUILD_LOG"
  build_pid=""
else
  : > "$BUILD_LOG"
  setsid nohup bash -c "$build_cmd; echo BUILD_EXIT=\$? >> '$BUILD_LOG'" \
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
      restore_paused_containers
      die "build aborted on low disk. Reclaim space, then re-run. The previous images are still tagged."
    elif [ "${free_mb:-0}" -lt "$DISK_WARN_MB" ]; then
      warn "disk down to ${free_mb}MiB (warn floor ${DISK_WARN_MB}MiB)"
    fi

    if [ "$elapsed" -ge "$BUILD_TIMEOUT" ]; then
      kill -TERM "-$build_pid" 2>/dev/null || kill -TERM "$build_pid" 2>/dev/null || true
      restore_paused_containers
      die "build stopped after ${elapsed}s (timeout ${BUILD_TIMEOUT}s) — inspect $BUILD_LOG"
    fi
  done
  build_exit="$(grep '^BUILD_EXIT=' "$BUILD_LOG" | tail -1 | cut -d= -f2)"
  [ "$build_exit" = "0" ] || {
    warn "build FAILED (exit $build_exit) — the fleet still runs the old image, nothing was rolled"
    tail -n 40 "$BUILD_LOG" >&2
    restore_paused_containers
    die "stopping before any running image was replaced"
  }
  log "build finished, exit 0 (${elapsed}s)"
  telemetry
fi

# ── roll out ────────────────────────────────────────────────────────────────────────────────
step "Roll out"
# The api FIRST. The web tier's page gate and the api's sitemap gate have to move together, and the
# only order that never advertises a page the web tier marks noindex is "api, then web"
# (sitemap-floor-raised-20k). It is a single replica, so a recreate is a short hard gap for place
# lookups (~20-60 s) that the frontends ride out on their caches. Run unconditionally: `up -d` is a
# no-op when neither the image nor the service config changed, and it does pick up a config change.
run $COMPOSE up -d --no-deps api
wait_fleet_healthy api 1
if [ -z "$DRY_RUN" ] && [ "$(serving_count api)" -lt 1 ]; then
  die "the api is not healthy after the update — NOT rolling the web fleet onto it. Inspect: $COMPOSE logs --tail 100 api${api_build:+ · api rollback: $DOCKER tag skycast-api:prev skycast-api:latest && $COMPOSE up -d --no-deps api} · restore the stopped replica: $COMPOSE up -d --no-deps --no-recreate --scale $SERVICE=2 $SERVICE"
fi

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
  home_body="$(mktemp)"
  home_status="$(probe_get "https://127.0.0.1/" "$home_body")"
  served="$(grep -o '<meta name="version" content="[^"]*"' "$home_body" 2>/dev/null | head -1 |
            sed -E 's/.*content="([^"]*)".*/\1/' || true)"
  rm -f "$home_body"
  log "version — package.json: ${expected:-?} · served: ${served:-<not read>} (status ${home_status:-<leer>})"
  if [ -n "$served" ] && [ "$served" = "$expected" ]; then
    :
  elif [ -z "$served" ]; then
    # Kein Wert heisst NICHT "falsche Version" — die Startseite kam gar nicht an.
    warn "served version NICHT MESSBAR (status ${home_status:-<leer>}) — von Hand nachmessen, nicht als Abweichung lesen"
  else
    warn "served version does not match the checkout yet — a cached edge response can lag; re-check in a minute"
  fi

  # ── Die Nicht-gefunden-Seite muss noindex tragen ──────────────────────────────────────────
  # Ein `notFound()` unterhalb von app/(en)/loading.tsx kann KEINEN 404 mehr senden: die
  # Suspense-Grenze startet den Strom, die Kopfzeilen sind raus, und Next antwortet mit 200.
  # Das ist dokumentiert (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/
  # loading.md, Abschnitt "Status Codes") und kein Fehler — ABER die ganze Schutzwirkung haengt
  # dann an einem einzigen `<meta name="robots" content="noindex">`, das Next in den Strom
  # einfuegt. Faellt das weg, ist jeder erfundene Slug eine indexierbare 200er-Seite, und zwar
  # ohne Obergrenze: /weather/germany/<was-auch-immer>.
  #
  # Gemessen am 23.09.2026: acht erfundene Slugs quer durch die Vertikalen, alle 200, alle
  # noindex. Genau das prueft diese Zeile bei jedem Deploy nach — sie kostet einen Abruf und
  # faengt eine Aenderung, die man sonst erst in der Search Console sieht.
  nf_file="$(mktemp)"
  nf_status="$(probe_get "https://127.0.0.1/weather/germany/kein-ort-mit-diesem-namen-xyz" "$nf_file")"
  nf_bytes="$(wc -c < "$nf_file" 2>/dev/null | tr -d ' ' || echo 0)"
  if grep -q 'name="robots" content="noindex' "$nf_file" 2>/dev/null; then
    log "not-found guard — erfundener Slug: status=${nf_status:-?}, noindex vorhanden"
  elif [ "$nf_status" = "404" ]; then
    log "not-found guard — erfundener Slug: echter 404 (kein Streaming), noindex nicht noetig"
  elif [ "${nf_bytes:-0}" -lt 1000 ]; then
    # Ein leerer oder abgebrochener Rumpf sagt NICHTS ueber das noindex. Bis v1.35.5 lief
    # genau dieser Fall in die Alarmzeile darunter und hat zweimal Zeit gekostet.
    warn "not-found guard NICHT MESSBAR: status=${nf_status:-<leer>}, Rumpf nur ${nf_bytes:-0} Byte — Kaltstart oder eigene Bremse; von Hand nachmessen"
  else
    warn "NOT-FOUND-SCHUTZ WEG: erfundener Slug antwortet ${nf_status:-?} OHNE noindex — jeder Muell-Slug ist ab jetzt indexierbar"
  fi
  rm -f "$nf_file"

  # Every app container must run the image this deploy left behind, and each image must be current
  # for the checkout: skycast-app carries exactly its revision (it is rebuilt on every run), the api
  # has no api/ change since its stamp. Unlike the served version this cannot lag behind a cache,
  # so a mismatch fails the run. Run on any day between 07.09. and 15.09.2026, it would have failed.
  mismatch=0
  app_id="$($DOCKER image inspect -f '{{.Id}}' skycast-app:latest 2>/dev/null | tr -d '\r' || true)"
  api_id="$($DOCKER image inspect -f '{{.Id}}' skycast-api:latest 2>/dev/null | tr -d '\r' || true)"
  app_rev="$(image_label_rev skycast-app:latest)"
  if [ "$app_rev" != "$GIT_REVISION" ]; then
    warn "skycast-app:latest carries revision ${app_rev:-<none>}, the checkout is $GIT_REVISION"
    mismatch=1
  fi
  for svc in api backend frontend warmer; do
    want="$app_id"; [ "$svc" = api ] && want="$api_id"
    for id in $($COMPOSE ps -q "$svc" 2>/dev/null | tr -d '\r'); do
      if [ "$($DOCKER inspect -f '{{.Image}}' "$id" 2>/dev/null | tr -d '\r')" != "$want" ]; then
        warn "$svc ${id:0:12} does not run the current image"
        mismatch=1
      fi
    done
  done
  if api_decide; then
    if [ -n "$SKIP_API" ]; then
      warn "the api image is behind the checkout (SKIP_API set) — $api_reason"
    else
      warn "the api image is behind the checkout — $api_reason"
      mismatch=1
    fi
  else
    log "api image current — $api_reason"
  fi
  # The api's OWN word on its version (build-info → /actuator/info) against api/pom.xml: the image
  # checks above prove the container runs skycast-api:latest, this proves the JVM inside is that
  # build. Read from the "build" object — /actuator/info also carries java.version.
  api_expected="$(sed -n '/<artifactId>weathervio-api<\/artifactId>/{n;s/.*<version>\([^<]*\)<\/version>.*/\1/p;q;}' "$COMPOSE_DIR/api/pom.xml" 2>/dev/null || true)"
  api_info="$($COMPOSE exec -T api wget --timeout=6 -qO- http://127.0.0.1:8080/actuator/info 2>/dev/null || true)"
  api_served="$(printf '%s' "$api_info" | grep -o '"build":{[^}]*}' | grep -o '"version":"[^"]*"' | head -1 | cut -d'"' -f4 || true)"
  if [ -n "$api_expected" ] && [ "$api_served" != "$api_expected" ]; then
    if [ -n "$SKIP_API" ]; then
      warn "api reports version ${api_served:-<none>}, api/pom.xml says $api_expected (SKIP_API set)"
    else
      warn "api reports version ${api_served:-<none>}, api/pom.xml says $api_expected"
      mismatch=1
    fi
  else
    log "api version — api/pom.xml: ${api_expected:-?} · served: ${api_served:-?}"
  fi
  [ "$mismatch" = 0 ] || die "the running stack does not match the checkout ${GIT_REVISION:0:12} — see the warnings above"
  log "every app container runs the image built for ${GIT_REVISION:0:12}"
  $COMPOSE ps
  # A healthy container can still serve missing provider data. Report this as a
  # separate rollout check so an external provider outage does not trigger a restart.
  node "$COMPOSE_DIR/web/scripts/data-health.mjs" --base=https://weathervio.com \
    --expected-version="$web_expected" --expected-revision="$GIT_REVISION" --controlled-only ||
    die "the public forecast failed after rollout; investigate or restore the previous API and web images"
  node "$COMPOSE_DIR/web/scripts/data-health.mjs" --base=https://weathervio.com --expected-version="$web_expected" ||
    warn "live data check failed — investigate endpoint results before accepting the rollout"
fi

log "done. Rollback if needed: docker tag skycast-app:prev skycast-app:latest && bash deploy/rolling-frontend.sh"
# Not run here on purpose: straight after a roll it would measure its own load on cold containers.
log "in ~10 min, once the warmer has been round: python3 deploy/sitemap-watch.py — does the live sitemap still only offer indexable, self-canonical 200s?"
