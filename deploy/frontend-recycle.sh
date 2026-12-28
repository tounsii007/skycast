#!/usr/bin/env bash
# Planned, staggered restart of ONE frontend replica — the one that has run the longest — so the two
# replicas never reach their V8 heap ceiling at the same moment.
#
# WHY: both frontends abort with "JavaScript heap out of memory" once their working set reaches the
# 1344 MB ceiling (docker-compose.override.yml). Measured on 2026-09-13: every 2.5–4.3 h per replica,
# ten aborts on the day of the v1.26.42 deploy — and three times BOTH replicas within one minute
# (02:10/02:11, 05:04/05:05, 09:25/09:25), because they start together and grow at the same rate.
# One replica restarting is harmless (nginx fails over, the other serves); both at once is a gap.
# A planned restart of the older one, while the other is healthy, turns an uncontrolled abort into a
# graceful SIGTERM with a survivor — and desynchronises the pair for good.
#
# WARUM DAS ALTER ALLEIN NICHT REICHT (07.10.2026). Am 07.10. starben beide Replicas mit
# `FATAL ERROR: Ineffective mark-compacts near heap limit` bei ~1.550 MB von 1.624 MB — und zwar
# ZWOELFMAL JE REPLICA an einem Tag, also etwa alle 10-20 Minuten. MIN_UPTIME stand auf 5400 s
# (90 min) und lag damit UEBER der gemessenen Lebensdauer: das geplante Recycle konnte strukturell
# nie zum Zug kommen, es hat an diesem Tag kein einziges Mal ausgeloest. Die Bremse war da, aber
# sie griff in einem Bereich, den der Prozess nie erreichte.
#
# Teurer als der Absturz selbst ist, was ihm vorausgeht: die letzten Protokollzeilen nennen
# `average mu = 0.27 … 0.36`, der Prozess verbrachte also 64-73 % seiner Zeit in der GC. Genau das
# ist die Latenzklippe (gemessen am 07.10.: volle Halde Median 11,96 s / p90 61 s, frische Halde
# 4,11 s / p90 21,88 s) — und damit die Quelle von 5.716 nginx-504 in 24 h. Jede 504 kappt die
# Upstream-Verbindung, Next.js bricht den Render ab, und ein nachlaufender Chunk schreibt in den
# geschlossenen HTML-TransformStream: `controller[kState].transformAlgorithm is not a function`.
# Eine Kette aus einer Ursache, nicht drei Befunde.
#
# Deshalb entscheidet jetzt der SPEICHERDRUCK, nicht nur das Alter: ueberschreitet eine Replica
# MAX_RSS_MIB, wird sie erneuert, egal wie jung sie ist. Der Cron laeuft dazu alle zwei Minuten
# statt stuendlich.
#
# WIE DIE ZAHLEN ZUSTANDE KAMEN, und warum die erste falsch war. 1.200 MB war der erste Versuch,
# gerechnet als "400 MB Abstand zur Grenze von 1.624, bei 80-120 MB/min also drei Minuten
# Vorlauf". Die Rechnung stimmte und die Zahl war trotzdem falsch, weil ich das NORMALE
# Arbeitsset nicht gemessen hatte: eine halbe Stunde Protokoll zeigte beide Replicas ruhig
# zwischen 810 MB und 1.280 MB schwingen, mit funktionierender GC und ohne jeden Fatal. 1.200 lag
# MITTEN IN DIESER SCHWINGUNG. Der Ausloeser feuerte damit im Zwei-Minuten-Takt — um 21:42 und
# 21:44 beide Replicas hintereinander (1.259 und 1.293 MB), und in der Minute danach standen
# 47 nginx-504, weil das Paar nie zugleich eine warme Halde hatte. Eine Bremse, die im Normalbetrieb
# greift, ist keine Bremse, sondern eine zweite Stoerquelle.
#
# 1.400 MB liegt oberhalb der gemessenen Schwingung und ~150-200 MB (also 1,5-2 min) unter der
# Klippe; MIN_PEER_UPTIME verhindert zusaetzlich, dass das Paar hintereinander erneuert wird.
# Beide Zahlen gehoeren gegen eine NEUE Messung geprueft, nicht gegen diese Begruendung.
#
# This is a mitigation, not the fix: the cause (what fills the last ~200 MB of heap) is still open.
# --heapsnapshot-near-heap-limit was switched OFF on 2026-09-21 (docker-compose.override.yml): on
# this host every snapshot came out 0 bytes and the attempt itself set off the swap storms that
# starved the api's JDBC pool. The pruning below stays, so leftovers from before do not accumulate.
#
# Cron (root), every two minutes (see MAX_RSS_MIB above for why not hourly):
#   */2 * * * * /opt/weathervio/deploy/frontend-recycle.sh >> /opt/weathervio/logs/frontend-recycle.log 2>&1
#
# Tunables (env): COMPOSE_DIR (default /opt/weathervio), SERVICE (default frontend),
# MIN_UPTIME (s, default 5400 = 90 min — the AGE trigger), MAX_RSS_MIB (default 1300 — the
# PRESSURE trigger; 0 disables it and restores the pure age behaviour), CRIT_RSS_MIB (default
# 1360 — above this the survivor rule yields, see below), MIN_PEER_UPTIME (s, 300 — the other
# replica must have warmed up this long before a pressure recycle), HEALTH_TIMEOUT (s, 180),
# POLL_INTERVAL (s, 3), STOP_TIMEOUT (s, 30 — grace for in-flight requests), HEAP_DIR (default
# $COMPOSE_DIR/logs/heap), HEAP_KEEP (default 2), BUSY_CHECK (command; exit 0 = a deploy/roll is
# running, skip), DOCKER / COMPOSE (binaries, overridable for tests), NOW (epoch, for tests).
set -euo pipefail

COMPOSE_DIR=${COMPOSE_DIR:-/opt/weathervio}
SERVICE=${SERVICE:-frontend}
MIN_UPTIME=${MIN_UPTIME:-5400}
# 1400 → 1300 und 1500 → 1360 (08.10.2026). DER AUSLOeSER WAR GROESSER ALS DER VORLAUF.
#
# Aus `frontend-recycle.log` selbst gerechnet, Fenster 23:00-00:30 UTC: das Protokoll schreibt den
# RSS alle zwei Minuten, also stehen die Zuwaechse je Replica direkt darin. Sie sind nicht
# gleichmaessig, sondern sprunghaft — c67e9fbcc659 zwischen 23:42 und 23:50:
#
#     23:42 1171 · 23:44 1204 (+33) · 23:46 1293 (+89) · 23:48 1331 (+38) · 23:50 1497 (+166)
#     d6759c355493:  00:08 1239 · 00:10 1417 (+178)
#
# Der groesste Zuwachs in EINEM Abtastschritt ist dort 178 MiB, und der Fatal faellt bei rund
# 1.550 von 1.624 MiB. 1400 + 178 = 1578 liegt darueber: eine Replica mit 1.399 MiB bei einer
# Pruefung kann bei der naechsten schon abgebrochen sein — der Ausloeser sieht sie nie.
# Vermutlich dieselbe Luecke hinter den 109 x exitCode 139 am 07.10. trotz laufendem Recycle.
#
# ABER DIE 178 SIND EINE UNTERGRENZE, und das ist der wichtigere Teil (nachgemessen am 08.10.,
# siehe [[recycle-schwelle-kleiner-als-die-zuwachsrate]]). Sie stammen aus den ruhigen Zeilen
# ZWISCHEN zwei Recycles, also von Replicas, die gerade NICHT den aufgestauten Rueckstand
# aufsaugen. Die Zeile unmittelbar nach einem Wiederanlauf sagt etwas anderes:
#
#     00:30:43  done: c67e9fbcc659 serving again after 9s
#     00:32:04  c67e9fbcc659 is at 1815 MiB (>= 1500 MiB) — an abort is imminent
#
# Dieselbe Replica, 90 s nach dem Wiederanlauf, bei 1.815 MiB: ~915 MiB in 90 s, also ~10 MiB/s.
# Bei zwei Minuten Abtasttakt sind das bis zu ~1.200 MiB je Schritt. Ein Ausloeser, der das
# abfangen soll, muesste unter 1.550 - 1.200 = 350 MiB liegen — unter dem Grundbedarf einer
# frischen Replica. ES GIBT ALSO KEINE SICHERE SCHWELLE; eine Senkung verkleinert die Angriffs-
# flaeche, sie beseitigt sie nicht. Wer hier eine Zusicherung hineinliest, liest sie falsch.
#
# 1300/1360 bleiben trotzdem richtig: sie halten die Bedingung fuer den ruhigen Fall (1478 und
# 1538 unter 1.550) und nehmen im Sturmfall ~100 MiB mehr Vorlauf mit. CRIT MUSS mitwandern: es
# ist die Grenze, oberhalb derer NICHT mehr auf die Aufwaermzeit des Nachbarn gewartet wird —
# bliebe es auf 1500, waere genau dieses Warten der Pfad in den Fatal.
#
# Die URSACHE ist nicht die Schwelle, sondern die Zulassungssteuerung: 135,5 gleichzeitige Renders
# im Mittel, Maximum 243, gegen `limit_conn globalconn 8`, der nicht bindet. 200+ Renders
# allozieren gleichzeitig — die Halde ist das Symptom.
#
# Der Preis ist ~10 % mehr Neustarts (Zyklus ab ~266 MiB bei ~100 MiB/min: 11,3 statt 10,3 min),
# und das ist nicht gratis: jeder Tausch wirft den prozesslokalen L1-Speicher weg, `getHeroImage`
# faellt dann bis zum api durch. Das ist bewusst in Kauf genommen — ein kalter Cache kostet
# Latenz, ein Fatal kostet die laufenden Anfragen.
#
# Auch der TAKT loest es nicht: bei ~10 MiB/s braucht selbst ein 60-Sekunden-Takt noch ~600 MiB
# Vorlauf, und die Reihe ist zudem sprunghaft (+33, +89, +38, +166), also aus einem
# 2-Minuten-Protokoll nicht auf eine Minute herunterrechenbar. Schneller abtasten hilft, es
# genuegt nur nicht.
#
# Was es wirklich loest, in dieser Reihenfolge:
#   1. ZULASSUNGSSTEUERUNG — ein bindender Deckel auf gleichzeitige Renders. Ohne ihn allozieren
#      200+ Anfragen gleichzeitig, und keine Schwelle kommt dagegen an.
#   2. Ein Ausloeser IM Prozess (web/src/lib/server/heap-watch.ts), der die Halde stetig kennt,
#      statt sie von aussen abzutasten. Braucht einen Image-Build.
# Diese Schwelle ist eine Bremse, keine Loesung — sie kauft Zeit fuer 1. und 2.
#
# Wer MAX_RSS_MIB oder CRIT_RSS_MIB ANHEBT, muss die Rechnung oben nachziehen;
# deploy/frontend-recycle.test.sh Fall 16 haelt die Ordnung und den ruhigen Fall fest — und sagt
# ausdruecklich, dass er den Sturmfall NICHT abdeckt.
MAX_RSS_MIB=${MAX_RSS_MIB:-1300}
CRIT_RSS_MIB=${CRIT_RSS_MIB:-1360}
MIN_PEER_UPTIME=${MIN_PEER_UPTIME:-300}
HEALTH_TIMEOUT=${HEALTH_TIMEOUT:-180}
POLL_INTERVAL=${POLL_INTERVAL:-3}
STOP_TIMEOUT=${STOP_TIMEOUT:-30}
HEAP_DIR=${HEAP_DIR:-$COMPOSE_DIR/logs/heap}
HEAP_KEEP=${HEAP_KEEP:-2}
# Anchored at the START of the command line: an unanchored `pgrep -f "deploy/vps-update.sh"` also
# matches every shell whose command line merely MENTIONS the script — e.g. a
# `bash -c 'while pgrep -f deploy/vps-update.sh …'` wait loop, which then matches itself forever.
# Three such stale loops were found on the VPS on 2026-09-13; unanchored, this check would have
# skipped every hour. The real runs are `bash deploy/vps-update.sh` and
# `bash /opt/weathervio/deploy/rolling-frontend.sh` (also via `env SERVICE=… bash …`).
BUSY_CHECK=${BUSY_CHECK:-pgrep -f "^(/usr/bin/|/bin/)?bash (/opt/weathervio/)?deploy/(vps-update|rolling-frontend)\.sh"}
DOCKER=${DOCKER:-docker}
COMPOSE=${COMPOSE:-$DOCKER compose}

ts() { date -Is; }
log() { echo "$(ts) [recycle] $*"; }
die() { echo "$(ts) [recycle] ABORT: $*" >&2; exit 1; }
now() { echo "${NOW:-$(date +%s)}"; }

cd "$COMPOSE_DIR" 2>/dev/null || die "compose dir not found: $COMPOSE_DIR"

# ── 1. keep the heap-snapshot directory small ──────────────────────────────────────────────────
# One snapshot is ~1–1.5 GB. Each process writes at most one, but every abort starts a new process,
# so without this the directory would grow by several GB a day.
if [ -d "$HEAP_DIR" ]; then
  mapfile -t snaps < <(ls -1t "$HEAP_DIR"/*.heapsnapshot 2>/dev/null || true)
  if [ "${#snaps[@]}" -gt "$HEAP_KEEP" ]; then
    for old in "${snaps[@]:$HEAP_KEEP}"; do rm -f -- "$old"; log "pruned heap snapshot $(basename "$old")"; done
  fi
fi

# ── 2. never interfere with a deploy or a roll ─────────────────────────────────────────────────
if eval "$BUSY_CHECK" >/dev/null 2>&1; then
  log "deploy/roll in progress — skipping"
  exit 0
fi

replica_ids() { $COMPOSE ps -q "$SERVICE" 2>/dev/null | tr -d '\r'; }
health_of() {
  $DOCKER inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{if .State.Running}}none{{else}}down{{end}}{{end}}' "$1" 2>/dev/null || echo "down"
}
is_serving() { case "$(health_of "$1")" in healthy|none) return 0 ;; *) return 1 ;; esac; }
started_epoch() { date -d "$($DOCKER inspect -f '{{.State.StartedAt}}' "$1" 2>/dev/null)" +%s 2>/dev/null || echo 0; }

# RSS je Container in MiB, aus EINER `docker stats`-Probe (jede Probe kostet rund eine Sekunde, also
# nicht eine pro Replica). `docker stats` druckt KURZE Ids, `compose ps -q` lange — daher der
# Praefix-Vergleich. Faellt die Probe aus (altes Docker, Teststub), bleibt alles 0 und es entscheidet
# wieder allein das Alter: der Druckauslöser darf nie der Grund sein, dass gar nichts mehr passiert.
declare -A RSS_MIB=()
read_rss() {
  local id mem num unit
  while read -r id mem _; do
    [ -z "$id" ] && continue
    num=${mem%%[A-Za-z]*}
    unit=${mem#"$num"}
    case "$unit" in
      GiB|GB) num=$(awk -v n="$num" 'BEGIN{printf "%d", n * 1024}') ;;
      MiB|MB) num=$(awk -v n="$num" 'BEGIN{printf "%d", n}') ;;
      *)      num=0 ;;
    esac
    RSS_MIB["$id"]=$num
  done < <($DOCKER stats --no-stream --format '{{.ID}} {{.MemUsage}}' 2>/dev/null || true)
}
rss_of() {
  local full=$1 k
  for k in "${!RSS_MIB[@]}"; do
    case "$full" in "$k"*) echo "${RSS_MIB[$k]}"; return ;; esac
  done
  echo 0
}

mapfile -t ids < <(replica_ids)
if [ "${#ids[@]}" -lt 2 ]; then
  log "${#ids[@]} replica(s) of '$SERVICE' — nothing to stagger, skipping"
  exit 0
fi

# ── 3. pick the target: HEAP PRESSURE first, age second ────────────────────────────────────────
read_rss
hottest="" hottest_mib=-1
for id in "${ids[@]}"; do
  m=$(rss_of "$id")
  if [ "$m" -gt "$hottest_mib" ]; then hottest=$id; hottest_mib=$m; fi
done

oldest="" oldest_start=0
for id in "${ids[@]}"; do
  s=$(started_epoch "$id")
  if [ -z "$oldest" ] || [ "$s" -lt "$oldest_start" ]; then oldest=$id; oldest_start=$s; fi
done
age=$(( $(now) - oldest_start ))

target="" reason=""
if [ "$MAX_RSS_MIB" -gt 0 ] && [ "$hottest_mib" -ge "$MAX_RSS_MIB" ]; then
  target=$hottest
  reason="RSS ${hottest_mib} MiB >= ${MAX_RSS_MIB} MiB (heap pressure)"
elif [ "$age" -ge "$MIN_UPTIME" ]; then
  target=$oldest
  reason="uptime ${age}s >= ${MIN_UPTIME}s (age)"
else
  log "hottest replica ${hottest:0:12} at ${hottest_mib} MiB (< ${MAX_RSS_MIB} MiB) and oldest ${oldest:0:12} has run ${age}s (< ${MIN_UPTIME}s) — nothing to do"
  exit 0
fi

# ── 3b. das Paar nicht hintereinander erneuern ─────────────────────────────────────────────────
# Gemessen am 07.10.2026: um 21:42:03 und 21:44:04 wurde erst die eine, dann die andere Replica
# erneuert (1.259 und 1.293 MB) — und in der Minute darauf standen 47 nginx-504, weil beide
# gleichzeitig kalt waren. Eine frisch gestartete Replica ist kein Ueberlebender im gemeinten
# Sinn: sie antwortet, aber ihre Halde ist leer, ihr ISR-Cache kalt, und sie allein traegt die
# ganze Last. Unter CRIT_RSS_MIB wird deshalb gewartet, bis die ANDERE warm ist. Darueber nicht:
# dann ist der Abbruch naeher als die Aufwaermzeit.
# `is_serving "$target"` gehoert in die Bedingung: bedient das Ziel selbst nicht, ist Warten auf
# die Aufwaermzeit des Nachbarn sinnlos — es traegt ohnehin nichts, und solange es steht, traegt
# der Nachbar die Last mit oder ohne diesen Neustart.
if [ "$target" = "$hottest" ] && [ "$hottest_mib" -lt "$CRIT_RSS_MIB" ] && [ "$MIN_PEER_UPTIME" -gt 0 ] && is_serving "$target"; then
  youngest_peer=-1
  for other in "${ids[@]}"; do
    [ "$other" = "$target" ] && continue
    a=$(( $(now) - $(started_epoch "$other") ))
    if [ "$youngest_peer" -lt 0 ] || [ "$a" -lt "$youngest_peer" ]; then youngest_peer=$a; fi
  done
  if [ "$youngest_peer" -ge 0 ] && [ "$youngest_peer" -lt "$MIN_PEER_UPTIME" ]; then
    log "${target:0:12} at ${hottest_mib} MiB, but the other replica has only run ${youngest_peer}s (< ${MIN_PEER_UPTIME}s) — waiting for it to warm up"
    exit 0
  fi
fi

# ── 4. only with a survivor ────────────────────────────────────────────────────────────────────
survivors=0
for other in "${ids[@]}"; do
  [ "$other" = "$target" ] && continue
  is_serving "$other" && survivors=$((survivors + 1))
done
if [ "$survivors" -eq 0 ]; then
  # WARUM DIE REGEL HIER NACHGIBT (07.10.2026, beim ersten scharfen Lauf gemessen). Die
  # Ueberlebensregel ist fuer den ALTERSAUSLOeSER geschrieben: eine gesunde, nur alte Replica
  # anzufassen, waehrend keine zweite bedient, waere ein selbstgemachter Ausfall. Unter
  # SPEICHERDRUCK stimmt die Annahme dahinter nicht mehr. Beim ersten Lauf standen beide Replicas
  # bei 1.542 und 1.564 MiB, waren deshalb BEIDE "unhealthy" — und die Regel verweigerte genau in
  # dem Zustand, fuer den sie gebaut wurde. Die Alternative war aber nicht "weiter bedienen",
  # sondern "in etwa einer Minute hart mit einem Haldenfehler abbrechen", mitten in den laufenden
  # Anfragen. Ein SIGTERM mit 30 s Auslaufzeit ist dagegen in jeder Hinsicht das mildere Ereignis.
  #
  # Also gibt die Regel in zwei klar benannten Faellen nach, und nur in diesen:
  #   (a) das Ziel bedient selbst nicht — dann kann ein Neustart nichts verschlechtern, es ist
  #       ohnehin aus der Rotation;
  #   (b) das Ziel steht ueber CRIT_RSS_MIB — der Abbruch ist dann unmittelbar, und ihn geordnet
  #       vorzuziehen ist besser, als auf ihn zu warten.
  # Sonst bleibt es bei der Verweigerung.
  if ! is_serving "$target"; then
    log "no healthy survivor, but ${target:0:12} is not serving either (status: $(health_of "$target")) — restarting it anyway"
  elif [ "$MAX_RSS_MIB" -gt 0 ] && [ "$target" = "$hottest" ] && [ "$hottest_mib" -ge "$CRIT_RSS_MIB" ]; then
    log "no healthy survivor, but ${target:0:12} is at ${hottest_mib} MiB (>= ${CRIT_RSS_MIB} MiB) — an abort is imminent; restarting it anyway"
  else
    log "no other healthy replica — NOT restarting ${target:0:12} (would be an outage); skipping"
    exit 0
  fi
fi

# ── 5. graceful restart and wait for it to serve again ─────────────────────────────────────────
log "restarting ${target:0:12} — ${reason}, ${survivors} other replica(s) serving"
$DOCKER restart -t "$STOP_TIMEOUT" "$target" >/dev/null
start=$(date +%s); deadline=$((start + HEALTH_TIMEOUT))
# A restarted container reports "starting" until its first healthcheck passes; give it a moment.
until is_serving "$target"; do
  [ "$(date +%s)" -ge "$deadline" ] && die "replica ${target:0:12} not healthy ${HEALTH_TIMEOUT}s after restart (status: $(health_of "$target"))"
  sleep "$POLL_INTERVAL"
done
log "done: ${target:0:12} serving again after $(( $(date +%s) - start ))s"
