#!/usr/bin/env bash
# Test for vps-update.sh — no real Docker, no real git, nothing on the network. Stubbed `docker`,
# `git`, `df` and `curl` on PATH record every call, and the assertions are on the ORDER of that
# trace: ordering is what this script exists to guarantee, because the two production incidents it
# encodes (a build racing a recreate, both replicas recreated at once) were ordering mistakes
# rather than wrong commands.
#
# The script runs FOR REAL here (no DRY_RUN) — including the background build and its watch loop —
# so the failure paths are exercised too, not just the happy one.
# Run: bash deploy/vps-update.test.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

mkdir -p "$WORK/repo/deploy" "$WORK/repo/web" "$WORK/repo/api" "$WORK/bin"
cp "$HERE/vps-update.sh" "$HERE/env-drift.py" "$WORK/repo/deploy/"
# The real env-drift.py runs against a two-line compose file; its own suite covers the parsing.
printf 'services:\n  api:\n    environment:\n      SKYCAST_SITEMAP_MIN_POP: ${SITEMAP_MIN_POP:-20000}\n      OPEN_METEO_API_KEY: ${OPEN_METEO_API_KEY:-}\n' \
  > "$WORK/repo/docker-compose.yml"
PY="$(command -v python3 || command -v python)"
echo '{"version":"9.9.9"}' > "$WORK/repo/web/package.json"
# The parent's <version> comes first in the real pom; the check must read the api's own.
printf '<project>\n  <parent>\n    <artifactId>spring-boot-starter-parent</artifactId>\n    <version>3.5.16</version>\n  </parent>\n  <artifactId>weathervio-api</artifactId>\n  <version>9.9.9</version>\n</project>\n' \
  > "$WORK/repo/api/pom.xml"
: > "$WORK/repo/deploy/nginx.conf"
# The two delegates have their own tests; here they need only leave a mark.
for s in rolling-frontend post-deploy-cache; do
  printf '#!/usr/bin/env bash\necho "%s SERVICE=${SERVICE:-frontend}" >> "$TRACE"\n' "$s" \
    > "$WORK/repo/deploy/$s.sh"
  chmod +x "$WORK/repo/deploy/$s.sh"
done

HEAD_SHA="abc1234f00dfeed00000000000000000000000000"

# `inspect` answers "healthy" for every container. Without that answer the script's fleet wait
# found zero serving replicas and sat out FLEET_TIMEOUT (180 s) on every run — the suite took
# ~18 minutes and hung CI-less for weeks before anyone noticed (15.09.2026).
#
# A successful `compose build <svc>` stamps its image with the GIT_REVISION it was handed, the way
# the label in docker-compose.yml does, so the verify step sees what a real build leaves behind.
cat > "$WORK/bin/docker" <<'STUB'
#!/usr/bin/env bash
case "$1 ${2:-}" in
  "compose build") echo "docker $* rev=${GIT_REVISION:-}" >> "$TRACE" ;;
  *)               echo "docker $*" >> "$TRACE" ;;
esac
case "$1 ${2:-}" in
  "info --format")  echo "$STUB_DIR/dockerroot" ;;
  "compose ps")     cat "$STUB_DIR/replicas" ;;
  "compose config") exit 0 ;;
  "compose exec")   cat "$STUB_DIR/api_info" ;;
  "compose build")  # Der Proxy-Build gehoert zum nginx.conf-Tor und braucht seinen EIGENEN
                    # Schalter: `build_exit` meint den ANWENDUNGS-Build (api/backend). Bis zum
                    # 06.10.2026 galt er fuer JEDEN Build, also auch fuer den Proxy — der Fall
                    # "failed build" brach damit schon am Tor ab und pruefte nie, was er meint,
                    # und "api build fails" bestand leer, weil der Lauf den api nie erreichte.
                    if [ "${3:-}" = proxy ]; then
                      exit "$(cat "$STUB_DIR/proxy_build_exit" 2>/dev/null || echo 0)"
                    fi
                    sleep "$(cat "$STUB_DIR/build_secs" 2>/dev/null || echo 0)"
                    code="$(cat "$STUB_DIR/build_exit" 2>/dev/null || echo 0)"
                    if [ "$code" = 0 ]; then
                      [ "${3:-}" = api ]     && echo "${GIT_REVISION:-}" > "$STUB_DIR/api_rev"
                      [ "${3:-}" = backend ] && echo "${GIT_REVISION:-}" > "$STUB_DIR/app_rev"
                    fi
                    exit "$code" ;;
  "image inspect")  case "$*" in
                      *revision*skycast-api*) cat "$STUB_DIR/api_rev" ;;
                      *revision*skycast-app*) cat "$STUB_DIR/app_rev" ;;
                      *Created*)              cat "$STUB_DIR/api_created" ;;
                      *.Id*)                  echo sha256:current ;;
                    esac ;;
  "inspect -f")     case "$*" in
                      *Health*) echo healthy ;;
                      *.Image*) cat "$STUB_DIR/running_img" ;;
                    esac ;;
esac
exit 0
STUB
cat > "$WORK/bin/git" <<'STUB'
#!/usr/bin/env bash
echo "git $*" >> "$TRACE"
case "$1 ${2:-}" in
  "status --porcelain") cat "$STUB_DIR/dirty" 2>/dev/null || true ;;
  "rev-parse --short")  cat "$STUB_DIR/sha" ;;
  "rev-parse HEAD")     cat "$STUB_DIR/head_sha" ;;
  "cat-file -e")        exit 0 ;;
  "log -1")             cat "$STUB_DIR/api_last_commit" ;;
  "diff --quiet")       case "$*" in
                          # api/ diff between the image's stamp and HEAD: none when the stamp IS HEAD.
                          *" api/"*) [ "$3" = "$(cat "$STUB_DIR/head_sha")" ] && exit 0
                                     exit "$(cat "$STUB_DIR/api_changed" 2>/dev/null || echo 0)" ;;
                          *)         exit "$(cat "$STUB_DIR/nginx_changed" 2>/dev/null || echo 1)" ;;
                        esac ;;
esac
exit 0
STUB
# df is stubbed so the disk floors are testable at all; the format matches `df -Pm` closely enough
# for the script's `NR==2 {print $4}`.
cat > "$WORK/bin/df" <<'STUB'
#!/usr/bin/env bash
echo "Filesystem 1048576-blocks Used Available Capacity Mounted"
echo "/dev/stub 100000 0 $(cat "$STUB_DIR/free_mb" 2>/dev/null || echo 50000) 1% /"
STUB
cat > "$WORK/bin/curl" <<'STUB'
#!/usr/bin/env bash
echo '<meta name="version" content="9.9.9">'
STUB
# Stand-ins only where the host lacks the real tool (Git Bash on Windows has neither). On Linux the
# real setsid runs, so the process-group kill on the disk floor is exercised as in production.
if ! command -v setsid >/dev/null 2>&1; then
  printf '#!/usr/bin/env bash\nexec "$@"\n' > "$WORK/bin/setsid"
fi
if ! command -v free >/dev/null 2>&1; then
  printf '#!/usr/bin/env bash\necho "Mem: 7860 6000 300 10 1500 1500"\necho "Swap: 8191 4000 4191"\n' \
    > "$WORK/bin/free"
fi
chmod +x "$WORK/bin"/*
mkdir -p "$WORK/dockerroot"

reset_state() {
  printf 'aaa111\nbbb222\n' > "$WORK/replicas"
  printf 'abc1234\n'        > "$WORK/sha"
  echo "$HEAD_SHA"          > "$WORK/head_sha"
  echo "$HEAD_SHA"          > "$WORK/api_rev"      # api image built from the checkout
  echo "$HEAD_SHA"          > "$WORK/app_rev"
  echo 0                    > "$WORK/api_changed"
  echo 2026-09-14T00:00:00Z > "$WORK/api_created"
  date -d 2026-09-10T00:00:00Z +%s > "$WORK/api_last_commit"
  echo sha256:current       > "$WORK/running_img"
  # java.version FIRST: a naive `"version"` grep would read 25.0.1 instead of the build version.
  echo '{"java":{"version":"25.0.1"},"build":{"artifact":"weathervio-api","version":"9.9.9"}}' > "$WORK/api_info"
  printf 'OPEN_METEO_API_KEY=hunter2\nSITEMAP_MIN_POP=20000\n' > "$WORK/repo/.env"   # no drift
  T_STRICT_ENV=""
  : > "$WORK/dirty"
  echo 50000 > "$WORK/free_mb"
  echo 0     > "$WORK/build_exit"
  echo 0     > "$WORK/proxy_build_exit"
  echo 0     > "$WORK/build_secs"
  : > "$WORK/trace"
  : > "$WORK/out"
}

run_deploy() {
  TRACE="$WORK/trace" STUB_DIR="$WORK" PATH="$WORK/bin:$PATH" \
  COMPOSE_DIR="$WORK/repo" DOCKER="$WORK/bin/docker" COMPOSE="$WORK/bin/docker compose" \
  GIT="$WORK/bin/git" WATCH_INTERVAL=1 BUILD_TIMEOUT=60 FLEET_TIMEOUT=5 \
  PYTHON="$PY" STRICT_ENV="$T_STRICT_ENV" \
    bash "$WORK/repo/deploy/vps-update.sh" > "$WORK/out" 2>&1
}

pass=0
ok()   { echo "  ok   — $1"; pass=$((pass+1)); }
fail() { echo "  FAIL — $1" >&2; echo "--- trace ---" >&2; cat "$WORK/trace" >&2;
         echo "--- out ---" >&2; cat "$WORK/out" >&2; exit 1; }
at() {
  local n; n="$(grep -n -- "$1" "$WORK/trace" | head -1 | cut -d: -f1)"
  [ -n "$n" ] || fail "trace has no line matching: $1"
  echo "$n"
}
before() { [ "$(at "$1")" -lt "$(at "$2")" ] || fail "'$1' should come before '$2'"; }
absent() { ! grep -q -- "$1" "$WORK/trace" || fail "$2"; }
# `compose build proxy` gehoert seit v1.35.2 zum nginx.conf-Tor und laeuft VOR jedem Abbruch
# darunter: ein blosses `absent 'compose build'` trifft deshalb immer diese Zeile und ist
# dauerhaft rot, egal was der Code tut. Die Zusicherung meint "kein ANWENDUNGSBILD wurde
# gebaut", also wird genau das gefragt — jeder `compose build` ausser proxy, damit auch ein
# kuenftiger Dienst auffaellt statt still durchzurutschen.
no_app_build() {
  local built
  built="$(grep -E '^docker compose build ' "$WORK/trace" \
           | grep -vE '^docker compose build proxy([ ]|$)' || true)"
  [ -z "$built" ] || fail "$1: $(echo "$built" | tr '\n' ';')"
}

echo "happy path"
reset_state; run_deploy || fail "the happy path exited non-zero"

# The rollback point must exist BEFORE anything is pruned. Reversed, the prune reclaims nothing
# (the old :prev is still tagged) and a later failure has no image to fall back to.
before 'docker tag skycast-app:latest skycast-app:prev' 'builder prune'
ok "tags :prev before pruning"

before 'builder prune' 'compose build backend';        ok "reclaims disk before the build"
before 'entrypoint nginx' 'compose stop warmer';       ok "tests nginx.conf before touching the fleet"

# 07.08.2026: a recreate started while the build ran and froze the host for three hours.
for recreate in 'compose up -d --no-deps' 'rolling-frontend SERVICE=frontend' 'force-recreate warmer'; do
  before 'compose build backend' "$recreate"
done
ok "no recreate is ordered before the build"

stops="$(grep -c '^docker stop ' "$WORK/trace" || true)"
[ "$stops" = "1" ] || fail "stopped $stops replicas, expected exactly 1"
grep -q '^docker stop bbb222$' "$WORK/trace" || fail "stopped the wrong replica"
ok "stops exactly one replica, and it is the last — the first keeps serving"

# The stopped replica must be REMOVED: restarting it would bring back the old image.
before 'docker rm bbb222' 'compose up -d --no-deps --no-recreate'
ok "removes the stale replica before scaling back up"

grep -q 'rolling-frontend SERVICE=frontend' "$WORK/trace" || fail "frontend never rolled"
grep -q 'rolling-frontend SERVICE=backend'  "$WORK/trace" || fail "backend never rolled"
ok "rolls frontend and backend through rolling-frontend.sh"

# `SERVICE=backend run …` prefixing a FUNCTION call is a bash/POSIX ambiguity; if it leaked, the
# scale call below would name the wrong service.
grep -q -- '--scale frontend=2 frontend' "$WORK/trace" || fail "SERVICE leaked into the scale call"
ok "scale target is still frontend after the backend roll"

before 'rolling-frontend SERVICE=backend' 'post-deploy-cache'
ok "drops the ISR cache only after every replica is on the new image"

# Started before the purge, the warmer's first sweep could be dropped by it moments later.
before 'post-deploy-cache' 'force-recreate warmer'
ok "restarts the warmer only after the purge, so its first sweep fills the new build's cache"

# Both prunes must be the non-destructive variants: `image prune -a` and `system prune` delete
# tagged images no container runs, and skycast-app:prev is exactly that.
grep -qE 'system prune|image prune -a' "$WORK/trace" \
  && fail "uses a prune that would delete the :prev rollback image" \
  || ok "never uses a prune that would eat the rollback image"

# The telemetry the operator asked for has to actually appear, once per watch interval.
grep -q 'RAM .*MiB used' "$WORK/out" || fail "no RAM telemetry"
grep -q 'load '          "$WORK/out" || fail "no load telemetry"
grep -q 'top: '          "$WORK/out" || fail "no per-process telemetry"
ok "reports RAM, load and top processes"

# ── api image (P1, 15.09.2026) ───────────────────────────────────────────────────────────────
# The happy path's api image was built from the checkout: nothing to build, but `up -d api` still
# runs first so a changed service config is picked up before the web fleet rolls.
absent 'compose build api' "rebuilt an api whose image is current"
ok "keeps the api image when nothing under api/ changed since its stamp"
before 'compose up -d --no-deps api' 'rolling-frontend SERVICE=frontend'
ok "brings the api up to date before the web fleet rolls"
grep -q "compose build backend rev=$HEAD_SHA" "$WORK/trace" || fail "the build never received GIT_REVISION"
ok "stamps the build with the checkout's revision"
grep -q 'every app container runs the image built for' "$WORK/out" || fail "verify did not confirm the stack"
ok "verify confirms every container against the checkout"

echo
echo "api changed since the image's commit"
reset_state; echo "0ld0000000000000000000000000000000000000" > "$WORK/api_rev"; echo 1 > "$WORK/api_changed"
run_deploy || fail "run exited non-zero"
before 'docker tag skycast-api:latest skycast-api:prev' 'compose build api'
ok "tags the api rollback point before rebuilding it"
# Sequential and api first: a parallel Maven + Next build is the RAM overbooking of 07.08.2026.
before 'compose build api' 'compose build backend'
ok "builds the api first, then the web image"
before 'compose build backend' 'compose up -d --no-deps api'
before 'compose up -d --no-deps api' 'rolling-frontend SERVICE=frontend'
ok "rolls the new api out only after both builds, and before the web fleet"
grep -q 'api: REBUILD — api/ changed since' "$WORK/out" || fail "does not say why it rebuilds the api"
ok "names the reason for the rebuild"

echo
echo "the 15.09.2026 case: unlabelled api image older than the last api/ commit"
reset_state; : > "$WORK/api_rev"
echo 2026-09-06T14:34:01Z > "$WORK/api_created"
date -d 2026-09-14T07:40:32Z +%s > "$WORK/api_last_commit"
run_deploy || fail "run exited non-zero"
grep -q 'compose build api' "$WORK/trace" || fail "kept an api image that is older than the last Java commit"
grep -q 'older than the last api/ commit' "$WORK/out" || fail "does not explain the time-based decision"
ok "rebuilds an unlabelled api image that predates the last api/ commit"

echo
echo "unlabelled api image newer than the last api/ commit"
reset_state; : > "$WORK/api_rev"
echo 2026-09-15T00:00:00Z > "$WORK/api_created"
date -d 2026-09-14T00:00:00Z +%s > "$WORK/api_last_commit"
run_deploy || fail "run exited non-zero"
absent 'compose build api' "rebuilt an unlabelled api that is newer than every api/ commit"
ok "keeps an unlabelled api image that is newer than every api/ commit"

echo
echo "api build fails"
reset_state; echo "0ld0000000000000000000000000000000000000" > "$WORK/api_rev"
echo 1 > "$WORK/api_changed"; echo 1 > "$WORK/build_exit"
run_deploy && fail "a failed api build did not stop the run" || true
# Ohne diesen Anker sind die drei absent() darunter wertlos: ein Lauf, der VOR dem api-Build
# stirbt, erfuellt sie alle drei. Genau so bestand dieser Fall, solange die Attrappe auch den
# Proxy-Build scheitern liess.
grep -q 'compose build api' "$WORK/trace" || fail "the api build was never even attempted"
absent 'compose build backend' "built the web image on top of a failed api build"
absent 'compose up -d --no-deps api' "rolled out an api whose build failed"
absent 'rolling-frontend' "rolled the web fleet after a failed api build"
ok "a failed api build stops before the web build and rolls nothing out"

echo
echo "verify: a container left on an old image"
reset_state; echo sha256:stale > "$WORK/running_img"
run_deploy && fail "verify accepted containers on a stale image" || true
grep -q 'does not run the current image' "$WORK/out" || fail "no per-container mismatch warning"
grep -q 'does not match the checkout' "$WORK/out" || fail "no final mismatch verdict"
ok "fails the run when a container does not run the current image"

echo
echo "verify: the api's version"
reset_state; run_deploy || fail "run exited non-zero"
grep -q 'api version — api/pom.xml: 9.9.9 · served: 9.9.9' "$WORK/out" \
  || fail "did not read the api's build version (pom: the project's, info: the build object's)"
ok "reads the api's version from build-info, not java.version, and the pom's own, not the parent's"

echo
echo "verify: the api reports another version than api/pom.xml"
reset_state; echo '{"java":{"version":"25.0.1"},"build":{"version":"9.9.8"}}' > "$WORK/api_info"
run_deploy && fail "verify accepted an api that reports another version" || true
grep -q 'api reports version 9.9.8, api/pom.xml says 9.9.9' "$WORK/out" || fail "no api version warning"
ok "fails the run when the api reports another version than its pom"

echo
echo "verify: an api without build-info (image from before it existed)"
reset_state; echo '{"java":{"version":"25.0.1"}}' > "$WORK/api_info"
run_deploy && fail "verify accepted an api without a build version" || true
grep -q 'api reports version <none>' "$WORK/out" || fail "no warning for a missing build version"
ok "fails the run when the api reports no build version at all"

echo
echo "server .env overrides a compose default (the SITEMAP_MIN_POP=2000 of 15.09.2026)"
reset_state
run_deploy || fail "run exited non-zero"
grep -q 'no unlisted override of a compose default' "$WORK/out" || fail "the clean .env was not checked"
reset_state; printf 'OPEN_METEO_API_KEY=hunter2\nSITEMAP_MIN_POP=2000\n' > "$WORK/repo/.env"
run_deploy || fail "a warning must not stop the run"
grep -q "WARN SITEMAP_MIN_POP: the .env overrides the compose default '20000'" "$WORK/out" \
  || fail "the drifting .env value was not reported"
grep -q 'hunter2' "$WORK/out" && fail "printed a value from the .env" || true
grep -q 'compose build backend' "$WORK/trace" || fail "a warning stopped the build"
ok "reports an .env value that beats a compose default, without printing .env values"
reset_state; printf 'SITEMAP_MIN_POP=2000\n' > "$WORK/repo/.env"; T_STRICT_ENV=1
run_deploy && fail "STRICT_ENV did not stop the run" || true
grep -q 'deploy/env-overrides.allow does not list' "$WORK/out" || fail "no STRICT_ENV abort message"
no_app_build "built despite STRICT_ENV and a drifting .env"
ok "STRICT_ENV stops before anything is built"

echo
echo "nginx.conf unchanged"
reset_state; echo 0 > "$WORK/nginx_changed"   # git diff --quiet exits 0 == no change
run_deploy || fail "run exited non-zero"
grep -q 'force-recreate proxy' "$WORK/trace" && fail "recreated the proxy for an unchanged config" \
  || ok "leaves the proxy alone when nginx.conf did not change"
rm -f "$WORK/nginx_changed"

echo
echo "the proxy image does not build (the nginx.conf gate of v1.35.2)"
reset_state; echo 1 > "$WORK/proxy_build_exit"
run_deploy && fail "a proxy image that does not build did not stop the run" || true
grep -q 'the proxy image (deploy/proxy/Dockerfile) does not build' "$WORK/out"   || fail "no message naming the proxy image"
grep -q 'compose build proxy' "$WORK/trace" || fail "the proxy build was never attempted"
no_app_build "built the application although the proxy image failed"
# Die Probe gegen ein Image, das nicht existiert, meldet einen Fehler, den es nicht gibt —
# schlimmer als keine Probe (siehe den Kommentar am Tor in vps-update.sh).
absent 'entrypoint nginx' "tested nginx.conf against an image that was never built"
absent '^docker stop ' "took a replica out of service before the gate passed"
ok "stops at the nginx.conf gate when the proxy image does not build, fleet untouched"

echo
echo "dirty checkout"
reset_state; echo ' M deploy/nginx.conf' > "$WORK/dirty"
run_deploy && fail "a dirty working tree did not stop the run" || true
grep -q 'ABORT' "$WORK/out"           || fail "no abort message"
no_app_build "built anyway on a dirty checkout"
ok "refuses to run on a dirty checkout, and builds nothing"

echo
echo "failed build"
reset_state; echo 1 > "$WORK/build_exit"
run_deploy && fail "a failed build did not stop the run" || true
grep -q 'compose build backend' "$WORK/trace" || fail "the web build was never even attempted"
for forbidden in 'rolling-frontend' 'post-deploy-cache' 'docker rm '; do
  grep -q "$forbidden" "$WORK/trace" && fail "rolled out after a failed build ($forbidden)" || true
done
ok "a failed build rolls nothing out"
grep -q 'scale frontend=2' "$WORK/out" || fail "does not tell the operator how to restore the replica"
ok "names the command that restores the stopped replica"

echo
echo "disk floor during the build"
reset_state; echo 3 > "$WORK/build_secs"; echo 1000 > "$WORK/free_mb"   # below DISK_ABORT_MB
run_deploy && fail "the run continued past the abort floor" || true
grep -q 'abort floor' "$WORK/out"     || fail "no abort-floor message"
grep -q 'rolling-frontend' "$WORK/trace" && fail "rolled out after aborting on low disk" \
  || ok "aborts the build on low disk and rolls nothing out"

echo
echo "lone replica"
reset_state; printf 'aaa111\n' > "$WORK/replicas"
run_deploy || fail "run exited non-zero"
[ "$(grep -c '^docker stop ' "$WORK/trace" || true)" = "0" ] || fail "stopped the only replica"
grep -q 'WARN.*only one' "$WORK/out" || fail "no warning about the lone replica"
ok "leaves a lone replica serving, and says so"

echo
echo "$pass assertions passed"
