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
  bash "$SCRIPT" > "$WORK/out.log" 2>&1
}
output() { cat "$WORK/out.log" 2>/dev/null || true; }
calls() { cat "$WORK/restart.calls" 2>/dev/null || true; }
reset_calls() { : > "$WORK/restart.calls"; }
reset_state() { rm -rf "$WORK/state"; }   # forget prior per-container cooldown stamps

fail() { echo "FAIL: $1"; exit 1; }
pass() { echo "ok: $1"; }

# --- case 1: two unhealthy REPLICAS of one service → only ONE is restarted per run ------------
# The 05.10.2026 outage: both frontend replicas unhealthy from one shared cause, both restarted 12 s
# apart, no upstream left for nginx. A shared cause may degrade the site, never stop it.
printf 'weathervio-frontend-116\nweathervio-frontend-117\n' > "$WORK/unhealthy"
: > "$WORK/restarting"; reset_calls; reset_state
run
[ "$(calls | wc -l | tr -d ' ')" = "1" ] \
  || fail "only one replica of a service may be restarted per run (got: $(calls | tr '\n' ' '))"
case "$(calls)" in weathervio-frontend-11[67]) : ;; *) fail "unexpected restart target: $(calls)" ;; esac
output | grep -q 'hold (one replica of weathervio-frontend already restarted this run)' \
  || fail "the held sibling should be logged (got: $(output))"
pass "restarts one replica per service and holds the sibling"

# --- case 1b: the sibling stays held on the NEXT run while the first is still warming up -------
reset_calls
run
[ -z "$(calls)" ] || fail "sibling must stay held within the cooldown (got: $(calls))"
output | grep -q 'hold (sibling replica of weathervio-frontend restarted' \
  || fail "the group cooldown should be logged (got: $(output))"
pass "group cooldown holds the sibling across runs"

# --- case 1c: unrelated services with container_name are NOT folded into one group -------------
# `${name%-*}` would make skycast-api and skycast-proxy one group and let one block the other.
printf 'skycast-api\nskycast-proxy\n' > "$WORK/unhealthy"
reset_calls; reset_state
run
[ "$(calls | sort | tr '\n' ' ')" = "skycast-api skycast-proxy " ] \
  || fail "distinct single-container services must both be restarted (got: $(calls | tr '\n' ' '))"
pass "distinct services are not folded into one replica group"

printf 'weathervio-frontend-1\n' > "$WORK/unhealthy"; reset_state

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
