#!/usr/bin/env bash
# Test for healthcheck.sh — no real Docker needed. A stub `docker` records restart calls and
# replays scripted `ps` output, so we can assert exactly which containers get restarted and that the
# per-container cooldown suppresses a second restart. Run: bash deploy/healthcheck.test.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/healthcheck.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# --- stub docker -----------------------------------------------------------------------------
# `ps --filter health=unhealthy` → contents of $WORK/unhealthy (one name per line, may be empty).
# `ps --filter status=restarting` → contents of $WORK/restarting.
# `restart <name>` → append the name to $WORK/restart.calls.
cat > "$WORK/docker" <<'STUB'
#!/usr/bin/env bash
if [ "$1" = "ps" ]; then
  case "$*" in
    *health=unhealthy*)  cat "${STUB_DIR}/unhealthy"  2>/dev/null || true ;;
    *status=restarting*) cat "${STUB_DIR}/restarting" 2>/dev/null || true ;;
  esac
  exit 0
fi
if [ "$1" = "restart" ]; then echo "$2" >> "${STUB_DIR}/restart.calls"; exit 0; fi
exit 0
STUB
chmod +x "$WORK/docker"

run() {
  STUB_DIR="$WORK" DOCKER="$WORK/docker" \
  HEALTHCHECK_STATE_DIR="$WORK/state" HEALTHCHECK_COOLDOWN="${1:-120}" \
  bash "$SCRIPT" >/dev/null 2>&1
}
calls() { cat "$WORK/restart.calls" 2>/dev/null || true; }
reset_calls() { : > "$WORK/restart.calls"; }
reset_state() { rm -rf "$WORK/state"; }   # forget prior per-container cooldown stamps

fail() { echo "FAIL: $1"; exit 1; }
pass() { echo "ok: $1"; }

# --- case 1: two unhealthy containers are both restarted --------------------------------------
printf 'weathervio-frontend-1\nweathervio-frontend-2\n' > "$WORK/unhealthy"
: > "$WORK/restarting"; reset_calls; reset_state
run
[ "$(calls | sort | tr '\n' ' ')" = "weathervio-frontend-1 weathervio-frontend-2 " ] \
  || fail "unhealthy containers should both be restarted (got: $(calls | tr '\n' ' '))"
pass "restarts every unhealthy container"

# --- case 2: nothing unhealthy → no restarts --------------------------------------------------
: > "$WORK/unhealthy"; reset_calls
run
[ -z "$(calls)" ] || fail "no restart expected when nothing is unhealthy (got: $(calls))"
pass "no-op when all healthy"

# --- case 3: cooldown suppresses a second restart of the same container -----------------------
printf 'weathervio-frontend-1\n' > "$WORK/unhealthy"; reset_calls; reset_state
run 120   # first run restarts and stamps state
[ "$(calls)" = "weathervio-frontend-1" ] || fail "first run should restart (got: $(calls))"
reset_calls
run 120   # second run within cooldown must NOT restart again
[ -z "$(calls)" ] || fail "cooldown should suppress the second restart (got: $(calls))"
pass "cooldown suppresses repeat restart"

# --- case 4: past the cooldown, it restarts again ---------------------------------------------
reset_calls
run 0     # COOLDOWN=0 → always eligible
[ "$(calls)" = "weathervio-frontend-1" ] || fail "should restart again once cooldown elapses (got: $(calls))"
pass "restarts again after cooldown elapses"

echo "ALL PASS"
