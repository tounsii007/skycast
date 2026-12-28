#!/usr/bin/env bash
# Test fuer web/scripts/health-probe.sh — die Container-Sonde. Kein Docker, kein Netz: ein Stub
# `wget` protokolliert, OB der Rueckfallweg ueberhaupt betreten wurde, und mit welchem Ausgang.
# Run: bash deploy/health-probe.test.sh
#
# Der Test fuehrt das ECHTE Skript aus und baut sich keine eigene Kopie des Kommandos. Genau daran
# ist hier schon einmal etwas vorbeigelaufen: eine Pruefung, die ihre eigene Fassung des Aufrufs
# mitbringt, bestaetigt sich selbst und nicht das, was im Container liegt. Der zweite Teil unten
# haelt deshalb zusaetzlich fest, dass Dockerfile UND docker-compose.yml wirklich dieses Skript
# aufrufen, bereichsweise geprueft und nicht per Teilstring ueber die ganze Datei.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
PROBE="$ROOT/web/scripts/health-probe.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

fail() { echo "FAIL: $1"; exit 1; }
pass() { echo "ok: $1"; }

[ -f "$PROBE" ] || fail "Sonde nicht gefunden: $PROBE"

# --- Stub fuer den Rueckfallweg ---------------------------------------------------------------
# Schreibt seine Argumente nach $WORK/wget.calls und beendet sich mit $WORK/wget.exit (Vorgabe 0).
cat > "$WORK/wget" <<'STUB'
#!/usr/bin/env bash
echo CALL >> "${STUB_DIR}/wget.count"
echo "$*" >> "${STUB_DIR}/wget.args"
exit "$(cat "${STUB_DIR}/wget.exit" 2>/dev/null || echo 0)"
STUB
chmod +x "$WORK/wget"
cat > "$WORK/node" <<'STUB'
#!/usr/bin/env bash
echo CALL >> "${STUB_DIR}/node.count"
echo "node $*" >> "${STUB_DIR}/node.args"
exit "$(cat "${STUB_DIR}/node.exit" 2>/dev/null || echo 0)"
STUB
chmod +x "$WORK/node"

# --- feste Uhr ---------------------------------------------------------------------------------
# Die Sonde fragt `date +%s`. Ohne gestellte Uhr ist der Grenzfall ein Rennen: ein Schlag, der als
# "34 s alt" geschrieben wird, ist beim Lesen 35 s alt, sobald zwischen beidem eine Sekunde
# umschlaegt — der Test faellt dann je Durchlauf anders aus und ist damit wertlos. Genau das ist
# hier einmal passiert, und beim naechsten Lauf war er von selbst wieder gruen, was schlimmer ist.
# Nur `date` wird ersetzt; cat und command finden sich weiter im echten PATH.
mkdir -p "$WORK/bin"
cat > "$WORK/bin/date" <<'STUB'
#!/usr/bin/env bash
if [ "${1:-}" = "+%s" ]; then cat "${STUB_DIR}/now"; else exec /usr/bin/date "$@"; fi
STUB
chmod +x "$WORK/bin/date"
NOW=1000000000
echo "$NOW" > "$WORK/now"

BEAT="$WORK/beat"
reset() {
  rm -f "$WORK"/wget.count "$WORK"/wget.args "$WORK"/node.count "$WORK"/node.args "$BEAT"
  echo 0 > "$WORK/wget.exit"; echo 0 > "$WORK/node.exit"
}
run() {
  set +e
  PATH="$WORK/bin:$PATH" STUB_DIR="$WORK" HEALTH_BEAT_FILE="$BEAT" HEALTH_PROBE_WGET="$WORK/wget" \
    HEALTH_PROBE_NODE="$WORK/node" \
    sh "$PROBE" > "$WORK/out.log" 2> "$WORK/err.log"
  RC=$?
  set -e
}

# HEALTH_BEAT_MAX_AGE_S wird ABSICHTLICH NICHT gesetzt: die Grenzfaelle unten pruefen die VORGABE
# des Skripts, also die Zahl, die im Container wirklich gilt. Mit gesetztem Limit war der Test
# gegen eine Aenderung der Vorgabe blind — eine Mutation von 35 auf 40 lief gruen durch.
# Schlag mit einem Alter RELATIV ZUR GESTELLTEN UHR.
age_beat() { printf '%s\n' "$(( NOW - $1 ))" > "$BEAT"; }
# Aufrufe zaehlen, NICHT Zeilen: das node-Kommando ist mehrzeilig, `wc -l` haette daraus acht
# Aufrufe gemacht und der Test waere an seiner eigenen Zaehlweise gescheitert.
count_calls() { if [ -f "$1" ]; then grep -c CALL "$1"; else echo 0; fi; }
wget_calls() { count_calls "$WORK/wget.count"; }
node_calls() { count_calls "$WORK/node.count"; }

# 1) Frischer Schlag -> gesund, und der teure Weg wird NICHT betreten.
reset
age_beat 5
run
[ "$RC" -eq 0 ] || fail "frischer Schlag muss 0 liefern, war $RC"
[ "$(wget_calls)" = "0" ] || fail "frischer Schlag darf keine HTTP-Anfrage stellen"
pass "frischer Schlag: gesund ohne jeden Prozessstart"

# 2) Veralteter Schlag -> Rueckfallweg.
reset
age_beat 400
run
[ "$(wget_calls)" = "1" ] || fail "veralteter Schlag muss den Rueckfallweg betreten"
[ "$RC" -eq 0 ] || fail "Rueckfall mit antwortendem Dienst muss 0 liefern, war $RC"
pass "veralteter Schlag: fragt nach und glaubt der Antwort"

# 3) Genau an der Grenze: 34 s gesund, 36 s nicht mehr (MAX_AGE=35).
reset
age_beat 34
run
[ "$(wget_calls)" = "0" ] || fail "34 s muessen noch als frisch gelten"
reset
age_beat 36
run
[ "$(wget_calls)" = "1" ] || fail "36 s duerfen nicht mehr als frisch gelten"
reset
age_beat 35
run
[ "$(wget_calls)" = "1" ] || fail "35 s ist das Limit selbst und gilt nicht mehr als frisch"
pass "Alterslimit greift genau bei 35 s (34 frisch, 35 und 36 nicht)"

# 4) Datei fehlt -> Rueckfallweg, nicht Urteil. Das ist der Fall "altes Image ohne Schreiber,
#    neue Sonde": ohne diesen Weg waeren beide Replicas nach dem Ausbringen sofort krank.
reset
run
[ "$(wget_calls)" = "1" ] || fail "fehlende Datei muss nachfragen statt zu verurteilen"
[ "$RC" -eq 0 ] || fail "fehlende Datei + antwortender Dienst = gesund, war $RC"
pass "fehlende Datei: Ausbringreihenfolge kostet keine Replica"

# 5) Muell und Zukunft gelten als kein Schlag, nicht als Fehler.
for content in "nicht-numerisch" "" "12ab34" "$(( NOW + 600 ))"; do
  reset
  printf '%s\n' "$content" > "$BEAT"
  run
  [ "$(wget_calls)" = "1" ] || fail "Inhalt '$content' muss den Rueckfallweg betreten"
done
pass "halber, leerer oder zukuenftiger Inhalt fuehrt zur Nachfrage"

# 6) Der Rueckfallweg entscheidet wirklich: antwortet der Dienst nicht, ist der Container krank.
reset
age_beat 400
echo 1 > "$WORK/wget.exit"
run
[ "$RC" -ne 0 ] || fail "stiller Dienst bei veraltetem Schlag muss krank melden"
pass "veralteter Schlag + stiller Dienst: krank"

# 7) Fehlt `wget` im Image, faellt die Sonde auf node zurueck und NICHT auf Shell-Code 127.
reset
age_beat 400
set +e
PATH="$WORK/bin:$PATH" STUB_DIR="$WORK" HEALTH_BEAT_FILE="$BEAT" HEALTH_PROBE_WGET="wget-gibt-es-hier-nicht" \
  HEALTH_PROBE_NODE="$WORK/node" sh "$PROBE" > "$WORK/out.log" 2> "$WORK/err.log"
RC=$?
set -e
[ "$RC" -ne 127 ] || fail "fehlendes Werkzeug darf nicht als 127 durchschlagen"
[ "$RC" -eq 0 ] || fail "node-Rueckfall mit antwortendem Dienst muss 0 liefern, war $RC"
[ "$(node_calls)" = "1" ] || fail "node-Rueckfall wurde nicht betreten"
grep -q "wget fehlt im Image" "$WORK/err.log" || fail "fehlendes wget muss im Log stehen"
pass "fehlendes wget: node statt Shell-Code 127"

# --- Ratsche: beide Aufrufstellen zeigen auf dieses Skript ------------------------------------
# Bereichsweise, nicht per Teilstring: ein `node -e` irgendwo sonst in der Datei ist kein Befund,
# ein `node -e` IM healthcheck-Block eines Dienstes mit diesem Image ist einer.
service_block() {
  awk -v svc="$1" '
    $0 ~ "^  " svc ":[[:space:]]*$" { inblk = 1; next }
    inblk && /^  [a-zA-Z_-]+:[[:space:]]*$/ { inblk = 0 }
    inblk { print }
  ' "$ROOT/docker-compose.yml"
}

fe="$(service_block frontend)"
[ -n "$fe" ] || fail "frontend-Block in docker-compose.yml nicht gefunden"
printf '%s\n' "$fe" | grep -q 'health-probe.sh' \
  || fail "frontend-healthcheck ruft health-probe.sh nicht auf"
printf '%s\n' "$fe" | grep -q 'node", "-e' \
  && fail "frontend-healthcheck ist wieder ein node -e Einzeiler"
printf '%s\n' "$fe" | grep -q '/tmp/skycast-health' \
  || fail "frontend hat keine tmpfs-Ablage fuer den Herzschlag"
pass "frontend ruft die Sonde als Skript auf"

# Praesenzpruefung + eigener Rueckfallweg IM Compose-Kommando. Grund: diese Datei und das Image
# koennen auseinanderlaufen, und der dokumentierte Rollback macht das absichtlich (altes Image
# unter neue Compose-Datei). Fehlt das Skript, waere `sh` 127 — krank, in Dauerschleife, ohne
# dass ein Neustart eine fehlende Datei heilen koennte.
printf '%s\n' "$fe" | grep -q 'if \[ -f /app/scripts/health-probe.sh \]' \
  || fail "frontend-healthcheck prueft nicht, ob das Skript im Image liegt"
printf '%s\n' "$fe" | grep -q 'wget -q -T' \
  || fail "frontend-healthcheck hat keinen eigenen Rueckfallweg fuer ein Image ohne Skript"
pass "frontend-healthcheck ueberlebt ein Image ohne die Sonde"

# Und den else-Zweig WIRKLICH ausfuehren: ihn betritt sonst nie jemand, und dann faellt erst im
# Rollback auf, dass er nicht laeuft. Das Kommando wird aus der Compose-Datei GELESEN, nicht
# nachgebaut; nur die beiden Pfade werden auf die Testablage umgebogen.
cmd="$(printf '%s\n' "$fe" | awk '/if \[ -f \/app/,/fi$/' | tr '\n' ' ')"
[ -n "$cmd" ] || fail "Compose-Kommando nicht aus der Datei lesbar"
probe_cmd() { # $1 = Pfad, den die Praesenzpruefung sehen soll
  printf '%s' "$cmd" \
    | sed -e "s|/app/scripts/health-probe.sh|$1|g" -e "s|wget |$WORK/wget |g" -e 's|\$\$|$|g'
}
reset
age_beat 5
set +e
PATH="$WORK/bin:$PATH" STUB_DIR="$WORK" HEALTH_BEAT_FILE="$BEAT" PORT=3000 \
  sh -c "$(probe_cmd "$PROBE")" >/dev/null 2>&1
rc_da=$?
PATH="$WORK/bin:$PATH" STUB_DIR="$WORK" PORT=3000 \
  sh -c "$(probe_cmd "$WORK/gibt-es-nicht.sh")" >/dev/null 2>&1
rc_weg=$?
set -e
[ "$rc_da" -eq 0 ] || fail "Compose-Kommando scheitert, obwohl Skript da und Schlag frisch ist"
[ "$rc_weg" -ne 127 ] || fail "fehlendes Skript schlaegt als 127 durch — genau der Rollback-Fall"
[ "$rc_weg" -eq 0 ] || fail "Rueckfallweg bei fehlendem Skript liefert $rc_weg statt 0"
pass "Compose-Kommando: beide Zweige laufen, auch der ohne Skript"

be="$(service_block backend)"
[ -n "$be" ] || fail "backend-Block in docker-compose.yml nicht gefunden"
printf '%s\n' "$be" | grep -qE '^    healthcheck:' \
  && fail "backend hat wieder einen eigenen healthcheck-Block (die Logik gehoert ins Skript)"
printf '%s\n' "$be" | grep -q '/tmp/skycast-health' \
  || fail "backend hat keine tmpfs-Ablage fuer den Herzschlag"
pass "backend erbt die Sonde aus dem Image, ohne eigene Kopie"

grep -q 'CMD sh /app/scripts/health-probe.sh' "$ROOT/Dockerfile" \
  || fail "Dockerfile-HEALTHCHECK ruft health-probe.sh nicht auf"
grep -qE '^HEALTHCHECK .*--timeout=10s' "$ROOT/Dockerfile" \
  || fail "Dockerfile-HEALTHCHECK steht nicht auf dem Zeitlimit der Skript-Sonde"
pass "Dockerfile-HEALTHCHECK ruft dieselbe Sonde auf"

# Der Schreiber muss am HTTP-Pfad haengen, nicht an einem nackten Timer: ohne die Antwortpruefung
# bezeugt der Herzschlag nur, dass ein setInterval laeuft.
BEATSRC="$ROOT/web/src/lib/server/health-beat.ts"
[ -f "$BEATSRC" ] || fail "Herzschlag-Schreiber fehlt: $BEATSRC"
grep -q 'status < 300' "$BEATSRC" || fail "Herzschlag schreibt ohne 2xx-Pruefung (messe den Timer, nicht HTTP)"
# node:http und NICHT das von Next ersetzte `fetch`: eine aus einem Cache beantwortete Anfrage
# bezeugt nichts. Dass kein no-store hier steht, prueft NICHT dieser Test, sondern
# src/lib/api/render-path-caching.test.ts — der entfernt vorher die Kommentare. Ein naives grep
# darauf schlug hier zuerst Alarm wegen des Wortes im Kommentarkopf des Schreibers.
grep -q 'from "node:http"' "$BEATSRC" || fail "Herzschlag benutzt nicht node:http"
grep -q 'setTimeout(timeoutMs' "$BEATSRC" || fail "Herzschlag hat kein Socket-Zeitlimit"
grep -q 'renameSync' "$BEATSRC" || fail "Herzschlag wird nicht atomar umbenannt"
grep -q 'startHealthBeat' "$ROOT/web/src/instrumentation.ts" \
  || fail "instrumentation.ts startet den Herzschlag nicht"
pass "Herzschlag haengt am HTTP-Pfad und wird atomar geschrieben"

echo "alle Tests bestanden"
