#!/usr/bin/env bash
# Test for frontend-recycle.sh — no real Docker needed. A stub `docker` keeps the replicas in a file
# ("<id> <health> <startedEpoch>") and records every restart. Run: bash deploy/frontend-recycle.test.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/frontend-recycle.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cat > "$WORK/docker" <<'STUB'
#!/usr/bin/env bash
R="${STUB_DIR}/replicas"
if [ "$1" = "compose" ]; then
  shift
  if [ "$1" = "ps" ]; then awk '{print $1}' "$R"; fi
  exit 0
fi
if [ "$1" = "inspect" ]; then
  fmt="$3"; id="$4"
  case "$fmt" in
    *StartedAt*) e=$(awk -v i="$id" '$1==i{print $3}' "$R"); date -u -d "@$e" +%Y-%m-%dT%H:%M:%SZ ;;
    *) awk -v i="$id" '$1==i{print $2}' "$R" | grep . || echo down ;;
  esac
  exit 0
fi
if [ "$1" = "restart" ]; then
  id="${@: -1}"
  echo "$id" >> "${STUB_DIR}/restarts"
  # After a restart the replica is freshly started and (in the stub) immediately healthy.
  awk -v i="$id" -v n="${STUB_NOW}" '$1==i{$2="healthy";$3=n}1' "$R" > "$R.tmp" && mv "$R.tmp" "$R"
  exit 0
fi
exit 0
STUB
chmod +x "$WORK/docker"

NOW=2000000000
run() {
  : > "$WORK/restarts"
  STUB_DIR="$WORK" STUB_NOW="$NOW" DOCKER="$WORK/docker" COMPOSE="$WORK/docker compose" \
  COMPOSE_DIR="$WORK" HEAP_DIR="$WORK/heap" NOW="$NOW" POLL_INTERVAL=0 HEALTH_TIMEOUT=2 \
  BUSY_CHECK="${BUSY:-false}" bash "$SCRIPT" > "$WORK/out" 2>&1
}
fail() { echo "FAIL: $1"; echo "--- output ---"; cat "$WORK/out"; exit 1; }
ok() { echo "  ok   — $1"; }

# 1. restarts the OLDEST replica once it is past MIN_UPTIME (default 90 min), and only that one
printf 'young healthy %s\nold healthy %s\n' $((NOW - 3600)) $((NOW - 3 * 3600)) > "$WORK/replicas"
run || fail "normal run exited non-zero"
[ "$(cat "$WORK/restarts")" = "old" ] || fail "expected exactly 'old' restarted, got: $(tr '\n' ' ' < "$WORK/restarts")"
ok "restarts only the oldest replica"

# 2. both younger than MIN_UPTIME → no restart
printf 'a healthy %s\nb healthy %s\n' $((NOW - 600)) $((NOW - 1200)) > "$WORK/replicas"
run || fail "young-fleet run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted a replica younger than MIN_UPTIME"
ok "leaves replicas younger than 90 min alone"

# 3. the other replica is not healthy → refuse (a restart would be an outage)
printf 'old healthy %s\nsick starting %s\n' $((NOW - 3 * 3600)) $((NOW - 60)) > "$WORK/replicas"
run || fail "no-survivor run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted the only serving replica"
ok "never restarts without a healthy survivor"

# 4. a deploy or roll is running → skip entirely
printf 'young healthy %s\nold healthy %s\n' $((NOW - 3600)) $((NOW - 3 * 3600)) > "$WORK/replicas"
BUSY=true run || fail "busy run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted during a deploy"
grep -q "skipping" "$WORK/out" || fail "busy run did not say it skipped"
ok "skips while a deploy/roll is running"

# 5. a single replica → nothing to stagger
printf 'only healthy %s\n' $((NOW - 5 * 3600)) > "$WORK/replicas"
run || fail "single-replica run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted a lone replica"
ok "does not restart a lone replica"

# 6. heap snapshots: keeps the newest HEAP_KEEP (2), deletes the rest
mkdir -p "$WORK/heap"
for i in 1 2 3 4; do touch -d "@$((NOW - (5 - i) * 100))" "$WORK/heap/Heap.$i.heapsnapshot"; done
touch "$WORK/heap/notes.txt"
printf 'a healthy %s\nb healthy %s\n' $((NOW - 600)) $((NOW - 1200)) > "$WORK/replicas"
run || fail "prune run exited non-zero"
left=$(ls "$WORK/heap" | tr '\n' ' ')
[ "$left" = "Heap.3.heapsnapshot Heap.4.heapsnapshot notes.txt " ] || fail "expected newest 2 snapshots + unrelated file kept, got: $left"
ok "keeps the newest 2 heap snapshots, touches nothing else"

echo
echo "6 assertions passed"
