#!/usr/bin/env bash
# Test for frontend-recycle.sh — no real Docker needed. A stub `docker` keeps the replicas in a file
# ("<id> <health> <startedEpoch> [rssMiB]") and records every restart. Die vierte Spalte ist das
# RSS, das `docker stats` melden soll; fehlt sie, meldet der Stub nichts und es muss wieder allein
# das Alter entscheiden. Run: bash deploy/frontend-recycle.test.sh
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
if [ "$1" = "stats" ]; then
  # Nur Zeilen fuer Replicas, die ueberhaupt ein RSS gesetzt haben.
  awk 'NF >= 4 { print $1, $4 "MiB / 1.953GiB" }' "$R"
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
# Die Zahl am Ende wurde bis 08.10.2026 von Hand gepflegt und stand bei 15, waehrend es 16
# Faelle waren. Eine behauptete Trefferzahl, die niemand nachrechnet, ist keine Zusicherung.
ASSERTIONS=0
ok() { ASSERTIONS=$((ASSERTIONS + 1)); echo "  ok   — $1"; }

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

# 7. Speicherdruck schlaegt das Alter: die HEISSE Replica wird erneuert, auch wenn sie die JUENGERE
#    ist. Das ist der Fall vom 07.10.2026 — zwoelf Haldenabbrueche je Replica an einem Tag, waehrend
#    MIN_UPTIME (90 min) ueber der gemessenen Lebensdauer von 10-20 min lag und nie ausloeste.
printf 'cold healthy %s 400
hot healthy %s 1450
' $((NOW - 4 * 3600)) $((NOW - 300)) > "$WORK/replicas"
run || fail "pressure run exited non-zero"
[ "$(cat "$WORK/restarts")" = "hot" ] || fail "expected the HOT replica restarted, got: $(tr '
' ' ' < "$WORK/restarts")"
grep -q "heap pressure" "$WORK/out" || fail "pressure run did not name the pressure trigger"
ok "restarts the replica under heap pressure, not the oldest"

# 8. unter der Schwelle (1.250 < 1.300) und jung → nichts tun (der Druckauslöser darf nicht zum
#    Dauerneustart werden). 1.380 → 1.250 (08.10.2026): der alte Wert lag unter 1.400 und liegt
#    ueber 1.300, hat also nach der Senkung das Gegenteil geprueft — hier ist die Suite rot
#    geworden und hat es gezeigt, anders als bei Fall 13/14, wo das Band nur verrutscht waere.
printf 'a healthy %s 900
b healthy %s 1250
' $((NOW - 600)) $((NOW - 1200)) > "$WORK/replicas"
run || fail "below-threshold run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted a replica below MAX_RSS_MIB"
ok "leaves replicas below the RSS threshold alone"

# 9. MAX_RSS_MIB=0 stellt das alte Verhalten wieder her: nur das Alter zaehlt.
printf 'cold healthy %s 400
hot healthy %s 1500
' $((NOW - 4 * 3600)) $((NOW - 300)) > "$WORK/replicas"
: > "$WORK/restarts"
STUB_DIR="$WORK" STUB_NOW="$NOW" DOCKER="$WORK/docker" COMPOSE="$WORK/docker compose" COMPOSE_DIR="$WORK" HEAP_DIR="$WORK/heap" NOW="$NOW" POLL_INTERVAL=0 HEALTH_TIMEOUT=2 MAX_RSS_MIB=0 BUSY_CHECK=false bash "$SCRIPT" > "$WORK/out" 2>&1 || fail "MAX_RSS_MIB=0 run exited non-zero"
[ "$(cat "$WORK/restarts")" = "cold" ] || fail "with MAX_RSS_MIB=0 expected the OLDEST restarted, got: $(tr '
' ' ' < "$WORK/restarts")"
ok "MAX_RSS_MIB=0 restores the pure age behaviour"

# 10. kein `docker stats` (altes Docker) → RSS bleibt 0, das Alter entscheidet. Eine ausgefallene
#     Probe darf nicht der Grund sein, dass die Bremse gar nicht mehr greift.
printf 'young healthy %s
old healthy %s
' $((NOW - 3600)) $((NOW - 3 * 3600)) > "$WORK/replicas"
run || fail "no-stats run exited non-zero"
[ "$(cat "$WORK/restarts")" = "old" ] || fail "without stats expected 'old' restarted, got: $(tr '
' ' ' < "$WORK/restarts")"
ok "falls back to the age trigger when stats report nothing"

# 11. kein Ueberlebender, aber das ZIEL bedient selbst nicht → trotzdem erneuern. Ein Neustart kann
#     nichts verschlechtern, was ohnehin aus der Rotation ist.
printf 'hot unhealthy %s 1450
other starting %s 400
' $((NOW - 300)) $((NOW - 60)) > "$WORK/replicas"
run || fail "sick-target run exited non-zero"
[ "$(cat "$WORK/restarts")" = "hot" ] || fail "expected the non-serving hot replica restarted, got: $(tr '
' ' ' < "$WORK/restarts")"
grep -q "not serving either" "$WORK/out" || fail "sick-target run did not name the reason"
ok "restarts a non-serving replica even without a survivor"

# 12. kein Ueberlebender, Ziel bedient — aber ueber CRIT_RSS_MIB. Der Abbruch ist unmittelbar, also
#     ist es besser, ihn geordnet vorzuziehen. Das ist der Zustand vom 07.10.2026, 21:21 UTC:
#     1.542 und 1.564 MiB, beide unhealthy, und die alte Regel verweigerte.
printf 'hot healthy %s 1550
other starting %s 400
' $((NOW - 300)) $((NOW - 60)) > "$WORK/replicas"
run || fail "critical-pressure run exited non-zero"
[ "$(cat "$WORK/restarts")" = "hot" ] || fail "expected the critical replica restarted, got: $(tr '
' ' ' < "$WORK/restarts")"
grep -q "abort is imminent" "$WORK/out" || fail "critical run did not name the reason"
ok "restarts a serving replica without a survivor once it is past CRIT_RSS_MIB"

# 13. ... aber NUR dann. Unter CRIT bleibt es bei der Verweigerung: ein geordneter Neustart der
#     einzigen bedienenden Replica waere sonst ein selbstgemachter Ausfall.
#     1450 → 1330 (08.10.2026): der Wert muss ZWISCHEN MAX_RSS_MIB und CRIT_RSS_MIB liegen, und
#     dieses Band ist mit 1300/1360 ein anderes als mit 1400/1500. 1450 lag vorher darin und
#     liegt jetzt darueber — der Fall haette ab heute das Gegenteil geprueft, ohne rot zu werden.
printf 'hot healthy %s 1330
other starting %s 400
' $((NOW - 300)) $((NOW - 600)) > "$WORK/replicas"
run || fail "sub-critical run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted the only serving replica below CRIT_RSS_MIB"
grep -q "would be an outage" "$WORK/out" || fail "sub-critical run did not refuse"
ok "still refuses below CRIT_RSS_MIB while it is the only one serving"

# 14. das Paar NICHT hintereinander erneuern. Am 07.10.2026 wurden um 21:42 und 21:44 beide
#     Replicas erneuert (1.259 und 1.293 MiB) — in der Minute darauf standen 47 nginx-504, weil
#     beide zugleich eine kalte Halde hatten. Eine frisch gestartete Replica antwortet, traegt aber
#     die Last allein und aus leeren Caches; sie ist kein Ueberlebender im gemeinten Sinn.
printf 'hot healthy %s 1330
fresh healthy %s 300
' $((NOW - 1800)) $((NOW - 60)) > "$WORK/replicas"
run || fail "peer-warmup run exited non-zero"
[ ! -s "$WORK/restarts" ] || fail "restarted while the other replica was still cold"
grep -q "warm up" "$WORK/out" || fail "peer-warmup run did not say it was waiting"
ok "waits for the other replica to warm up before a pressure recycle"

# 15. ... aber nicht ueber CRIT_RSS_MIB. Dann ist der Abbruch naeher als die Aufwaermzeit.
printf 'hot healthy %s 1550
fresh healthy %s 300
' $((NOW - 1800)) $((NOW - 60)) > "$WORK/replicas"
run || fail "critical-vs-warmup run exited non-zero"
[ "$(cat "$WORK/restarts")" = "hot" ] || fail "expected the critical replica restarted despite a cold peer, got: $(tr '
' ' ' < "$WORK/restarts")"
ok "ignores the warm-up wait once past CRIT_RSS_MIB"

# 16. EINE RATSCHE AUF DIE SCHWELLEN — und ausdruecklich KEINE Sicherheitszusage.
#
# Zu pruefen waere gern: Ausloeser + groesster Zuwachs je Abtastschritt < Fatal-Schwelle. Mit 1400
# war das verletzt (1400 + 178 = 1578 > 1550) und kein Test fragte danach.
#
# ABER: die 178 MiB sind eine UNTERGRENZE. Sie stammen aus den ruhigen Zeilen ZWISCHEN zwei
# Recycles. Unmittelbar nach einem Wiederanlauf saugt eine Replica den aufgestauten Rueckstand auf
# und wuchs gemessen mit ~10 MiB/s (1.815 MiB 90 s nach dem Start) — bei 2 Minuten Takt bis zu
# ~1.200 MiB je Schritt. Ein Ausloeser, der DAS abfaengt, muesste unter 350 MiB liegen, also unter
# dem Grundbedarf einer frischen Replica. Eine sichere Schwelle gibt es nicht; die Ursache ist die
# Zulassungssteuerung (135,5 gleichzeitige Renders im Mittel, max. 243, gegen einen nicht
# bindenden `limit_conn globalconn 8`).
#
# Dieser Fall prueft deshalb nur, was er wirklich pruefen kann, und behauptet nichts darueber:
#   (a) die Ordnung MAX_RSS_MIB < CRIT_RSS_MIB — sonst waere die Notschwelle unter dem Ausloeser
#       und damit wirkungslos;
#   (b) dass beide den RUHIGEN Fall aushalten. Das ist eine Ratsche gegen ein stilles Anheben,
#       KEIN Nachweis, dass ein Fatal ausgeschlossen ist.
QUIET_GROWTH_PER_TICK_MIB=178  # Untergrenze: ruhige Zeilen zwischen zwei Recycles (08.10.)
SURGE_GROWTH_PER_TICK_MIB=1200 # ~10 MiB/s nach einem Wiederanlauf — von keiner Schwelle abfangbar
FATAL_RSS_MIB=1550             # beobachtete Fatal-Schwelle bei 1.624 MiB Haldendeckel
def_max=$(sed -n 's/^MAX_RSS_MIB=${MAX_RSS_MIB:-\([0-9]\+\)}.*/\1/p' "$SCRIPT")
def_crit=$(sed -n 's/^CRIT_RSS_MIB=${CRIT_RSS_MIB:-\([0-9]\+\)}.*/\1/p' "$SCRIPT")
[ -n "$def_max" ] && [ -n "$def_crit" ] || fail "konnte die Vorgabewerte nicht aus $SCRIPT lesen (Zeilenform geaendert?)"
[ "$def_max" -lt "$def_crit" ] || fail "MAX_RSS_MIB ($def_max) muss unter CRIT_RSS_MIB ($def_crit) liegen"
for v in "$def_max" "$def_crit"; do
  if [ $((v + QUIET_GROWTH_PER_TICK_MIB)) -ge "$FATAL_RSS_MIB" ]; then
    fail "Ausloeser $v + ruhiger Zuwachs $QUIET_GROWTH_PER_TICK_MIB = $((v + QUIET_GROWTH_PER_TICK_MIB)) >= Fatal $FATAL_RSS_MIB — schon im RUHIGEN Fall zu spaet"
  fi
done
# Die Gegenprobe, damit niemand (a)+(b) fuer eine Zusicherung haelt: im Sturmfall reicht es nicht,
# und das soll hier schwarz auf weiss stehen, statt als gruener Haken missverstanden zu werden.
[ $((def_max + SURGE_GROWTH_PER_TICK_MIB)) -ge "$FATAL_RSS_MIB" ] \
  || fail "unerwartet: $def_max + $SURGE_GROWTH_PER_TICK_MIB < $FATAL_RSS_MIB — ist die Sturmrate neu gemessen? Dann diesen Fall und den Kommentar im Skript nachziehen"
ok "thresholds are ordered and survive the QUIET case ($def_max/$def_crit + $QUIET_GROWTH_PER_TICK_MIB < $FATAL_RSS_MIB); the surge case ($def_max + $SURGE_GROWTH_PER_TICK_MIB) is knowingly NOT covered"

echo
echo "$ASSERTIONS assertions passed"
