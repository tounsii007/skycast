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

mkdir -p "$WORK/repo/deploy" "$WORK/repo/web" "$WORK/bin"
cp "$HERE/vps-update.sh" "$WORK/repo/deploy/"
echo '{"version":"9.9.9"}' > "$WORK/repo/web/package.json"
: > "$WORK/repo/deploy/nginx.conf"
# The two delegates have their own tests; here they need only leave a mark.
for s in rolling-frontend post-deploy-cache; do
  printf '#!/usr/bin/env bash\necho "%s SERVICE=${SERVICE:-frontend}" >> "$TRACE"\n' "$s" \
    > "$WORK/repo/deploy/$s.sh"
  chmod +x "$WORK/repo/deploy/$s.sh"
done

cat > "$WORK/bin/docker" <<'STUB'
#!/usr/bin/env bash
echo "docker $*" >> "$TRACE"
case "$1 ${2:-}" in
  "info --format")  echo "$STUB_DIR/dockerroot" ;;
  "compose ps")     cat "$STUB_DIR/replicas" ;;
  "compose config") exit 0 ;;
  "compose build")  sleep "$(cat "$STUB_DIR/build_secs" 2>/dev/null || echo 0)"
                    exit "$(cat "$STUB_DIR/build_exit" 2>/dev/null || echo 0)" ;;
esac
exit 0
STUB
cat > "$WORK/bin/git" <<'STUB'
#!/usr/bin/env bash
echo "git $*" >> "$TRACE"
case "$1 ${2:-}" in
  "status --porcelain") cat "$STUB_DIR/dirty" 2>/dev/null || true ;;
  "rev-parse --short")  cat "$STUB_DIR/sha" ;;
  "diff --quiet")       exit "$(cat "$STUB_DIR/nginx_changed" 2>/dev/null || echo 1)" ;;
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
chmod +x "$WORK/bin"/*
mkdir -p "$WORK/dockerroot"

reset_state() {
  printf 'aaa111\nbbb222\n' > "$WORK/replicas"
  printf 'abc1234\n'        > "$WORK/sha"
  : > "$WORK/dirty"
  echo 50000 > "$WORK/free_mb"
  echo 0     > "$WORK/build_exit"
  echo 0     > "$WORK/build_secs"
  : > "$WORK/trace"
  : > "$WORK/out"
}

run_deploy() {
  TRACE="$WORK/trace" STUB_DIR="$WORK" PATH="$WORK/bin:$PATH" \
  COMPOSE_DIR="$WORK/repo" DOCKER="$WORK/bin/docker" COMPOSE="$WORK/bin/docker compose" \
  GIT="$WORK/bin/git" WATCH_INTERVAL=1 BUILD_TIMEOUT=60 \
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
before 'docker rm bbb222' 'compose up -d --no-deps'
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

echo
echo "nginx.conf unchanged"
reset_state; echo 0 > "$WORK/nginx_changed"   # git diff --quiet exits 0 == no change
run_deploy || fail "run exited non-zero"
grep -q 'force-recreate proxy' "$WORK/trace" && fail "recreated the proxy for an unchanged config" \
  || ok "leaves the proxy alone when nginx.conf did not change"
rm -f "$WORK/nginx_changed"

echo
echo "dirty checkout"
reset_state; echo ' M deploy/nginx.conf' > "$WORK/dirty"
run_deploy && fail "a dirty working tree did not stop the run" || true
grep -q 'ABORT' "$WORK/out"           || fail "no abort message"
grep -q 'compose build' "$WORK/trace" && fail "built anyway on a dirty checkout" \
  || ok "refuses to run on a dirty checkout, and builds nothing"

echo
echo "failed build"
reset_state; echo 1 > "$WORK/build_exit"
run_deploy && fail "a failed build did not stop the run" || true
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
