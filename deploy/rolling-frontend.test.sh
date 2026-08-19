#!/usr/bin/env bash
# Test for rolling-frontend.sh — no real Docker needed. A stub `docker` keeps the replica set in a
# file, so we can assert the invariant that matters: at no point during the roll does the fleet drop
# to zero serving replicas. Run: bash deploy/rolling-frontend.test.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/rolling-frontend.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# --- stub docker -------------------------------------------------------------------------------
# State: $WORK/replicas holds "<id> <health>" per line. The stub implements the four calls the
# script makes — `compose ps -q`, `compose up`, `rm -f`, `inspect -f` — and after every mutation
# appends the count of SERVING replicas to $WORK/serving.trace, which is what we assert on.
cat > "$WORK/docker" <<'STUB'
#!/usr/bin/env bash
R="${STUB_DIR}/replicas"
trace_serving() { awk '$2=="healthy"||$2=="none"' "$R" | wc -l | tr -d ' ' >> "${STUB_DIR}/serving.trace"; }

if [ "$1" = "compose" ]; then
  shift
  if [ "$1" = "ps" ]; then awk '{print $1}' "$R"; exit 0; fi
  if [ "$1" = "up" ]; then
    # Fill the fleet back up to --scale SERVICE=N with a fresh replica.
    want=0
    for a in "$@"; do case "$a" in *=*) want="${a##*=}" ;; esac; done
    have=$(wc -l < "$R" | tr -d ' ')
    n=$((want - have))
    while [ "$n" -gt 0 ]; do
      echo "new$(date +%s%N)$RANDOM ${STUB_NEW_HEALTH:-healthy}" >> "$R"
      n=$((n - 1))
    done
    trace_serving
    exit 0
  fi
  exit 0
fi
if [ "$1" = "rm" ]; then
  id="$3"
  grep -v "^$id " "$R" > "$R.tmp" 2>/dev/null || true
  mv "$R.tmp" "$R"
  trace_serving
  exit 0
fi
if [ "$1" = "inspect" ]; then
  id="$4"
  awk -v i="$id" '$1==i{print $2}' "$R" | grep . || echo down
  exit 0
fi
exit 0
STUB
chmod +x "$WORK/docker"

run() {
  STUB_DIR="$WORK" DOCKER="$WORK/docker" COMPOSE="$WORK/docker compose" \
  COMPOSE_DIR="$WORK" SERVICE=frontend POLL_INTERVAL=0 HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-5}" \
  bash "$SCRIPT" > "$WORK/out" 2>&1
}
fail() { echo "FAIL: $1"; echo "--- output ---"; cat "$WORK/out" 2>/dev/null; exit 1; }
pass() { echo "ok: $1"; }
reset() { : > "$WORK/serving.trace"; unset STUB_NEW_HEALTH; }

# --- case 1: two healthy replicas roll without ever dropping to zero ---------------------------
printf 'a healthy\nb healthy\n' > "$WORK/replicas"; reset
run || fail "roll of two healthy replicas should succeed"
[ "$(wc -l < "$WORK/replicas" | tr -d ' ')" = "2" ] || fail "fleet should end at 2 replicas"
if grep -qx '0' "$WORK/serving.trace"; then
  fail "fleet dropped to ZERO serving replicas during the roll (trace: $(tr '\n' ' ' < "$WORK/serving.trace"))"
fi
pass "never drops to zero serving replicas"

# --- case 2: both original replicas are actually replaced -------------------------------------
grep -qE '^(a|b) ' "$WORK/replicas" && fail "original replicas should all be gone after the roll"
pass "replaces every original replica"

# --- case 3: refuses to start when no sibling is healthy --------------------------------------
printf 'a healthy\nb unhealthy\n' > "$WORK/replicas"; reset
if run; then fail "should refuse to roll when the only sibling is unhealthy"; fi
grep -q "no other healthy replica" "$WORK/out" || fail "expected the no-healthy-sibling abort message"
[ "$(wc -l < "$WORK/replicas" | tr -d ' ')" = "2" ] || fail "aborted run must not have removed a replica"
pass "refuses to roll into an outage"

# --- case 4: a replacement that never turns healthy aborts, it does not roll on ----------------
printf 'a healthy\nb healthy\n' > "$WORK/replicas"; reset
STUB_NEW_HEALTH=starting HEALTH_TIMEOUT=1 run && fail "should abort when a replacement never becomes healthy"
grep -q "not healthy after" "$WORK/out" || fail "expected the health-timeout abort message"
pass "aborts on an unhealthy replacement instead of rolling on"

# --- case 5: single replica still works, but warns it is a hard gap ----------------------------
printf 'solo healthy\n' > "$WORK/replicas"; reset
run || fail "single-replica roll should still succeed"
grep -q "single replica" "$WORK/out" || fail "expected the single-replica warning"
pass "warns honestly at a single replica"

echo "ALL PASS"
