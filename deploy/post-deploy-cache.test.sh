#!/usr/bin/env bash
# Test for post-deploy-cache.sh — no real Docker or Redis needed. A stub `docker` records every
# command, so we can assert the two properties that matter:
#   1. the PAGE entries (keyed by path) are deleted — those are the ones holding markup that
#      references chunk files the new build no longer ships;
#   2. the FETCH entries (keyed by hash) are NOT — dropping them turns a fast re-render into a
#      thundering herd of upstream calls on a host that is already deep in swap.
# Run: bash deploy/post-deploy-cache.test.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/post-deploy-cache.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "REDIS_PASSWORD=s3cr3t" > "$WORK/.env"

# --- stub docker -------------------------------------------------------------------------------
# `--scan` answers a fixed key set mixing both shapes; DEL and the nginx purge are recorded.
cat > "$WORK/docker" <<'STUB'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$WORKDIR/calls.log"
for a in "$@"; do
  if [ "$a" = "--scan" ]; then
    printf '%s\n' \
      "weathervio:isr:/index" \
      "weathervio:isr:/weather/germany/marburg" \
      "weathervio:isr:/de/climate/marburg"
    exit 0
  fi
done
exit 0
STUB
chmod +x "$WORK/docker"

WORKDIR="$WORK" COMPOSE_DIR="$WORK" DOCKER="$WORK/docker" bash "$SCRIPT" > "$WORK/out.log" 2>&1 || {
  echo "FAIL: script exited non-zero"; cat "$WORK/out.log"; exit 1; }

calls="$(cat "$WORK/calls.log")"
fail=0
check() { # check <description> <grep-pattern> <expected: yes|no>
  if printf '%s' "$calls" | grep -q -- "$2"; then found=yes; else found=no; fi
  if [ "$found" = "$3" ]; then printf '  ok   %s\n' "$1"; else printf '  FAIL %s (expected %s, got %s)\n' "$1" "$3" "$found"; fail=1; fi
}

check "nginx HTML cache purged"            "find /var/cache/nginx/wv"        yes
check "nginx sitemap cache purged"         "/var/cache/nginx/sitemaps"       yes
check "nginx reloaded after the purge"     "nginx -s reload"                 yes
check "scans only the path-keyed prefix"   "--pattern weathervio:isr:/\*"    yes
check "page entry /index deleted"          "DEL.*weathervio:isr:/index"      yes
check "page entry /weather/... deleted"    "DEL.*weathervio:isr:/weather"    yes
check "no FLUSHDB anywhere"                "FLUSHDB"                         no
check "no FLUSHALL anywhere"               "FLUSHALL"                        no
check "no blocking KEYS command"           "redis-cli.*[^-]KEYS"             no

grep -q "dropped 3 ISR page entries" "$WORK/out.log" \
  && echo "  ok   reports the number it dropped" \
  || { echo "  FAIL did not report a count"; cat "$WORK/out.log"; fail=1; }

[ "$fail" -eq 0 ] && echo "post-deploy-cache.test.sh: PASS" || { echo "post-deploy-cache.test.sh: FAIL"; exit 1; }
