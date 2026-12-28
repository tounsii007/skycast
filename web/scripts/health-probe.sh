#!/bin/sh
# Container-Sonde fuer das Next-Image. BEIDE Tiers benutzen sie (`frontend` und `backend`), die
# HEALTHCHECK im Dockerfile und der Block in docker-compose.yml rufen nur noch diese Datei auf —
# die Logik steht an einer Stelle, nicht zweimal als YAML-Einzeiler.
#
# WARUM NICHT MEHR `node -e "fetch(...)"`
#
# Die alte Sonde startete je Pruefung einen neuen Node. Auf einer auslagernden Maschine muss die
# ~110 MB grosse node-Binaerdatei dafuer erst wieder eingelesen werden, und dann misst die Sonde die
# Speicherlage des Hosts statt die Gesundheit der Anwendung. GEMESSEN am 05.10.2026 um 11:04 UTC,
# dreimal hintereinander in einem Container, der gleichzeitig mit 200 in 0,2 s bediente:
#
#   dasselbe Probe-Kommando von Hand: 37,5 s / 29,5 s / 7,1 s — und jedes Mal `status 200`
#
# v1.37.45 hat daraufhin das Zeitlimit von 5 s auf 25 s gehoben. Das war die richtige Diagnose und
# die falsche Konsequenz: ein Zeitlimit macht aus einer Messung, die das Falsche misst, keine, die
# das Richtige misst. Sie verschiebt nur die Schwelle, ab der sie luegt.
#
# WAS DIE SONDE JETZT KOSTET, UND WARUM DAS DER PUNKT IST
#
# Der schnelle Weg ist ein Alterstest auf eine Datei: eine busybox, kein node. GEMESSEN am
# 05.10.2026 um 12:18 UTC in `weathervio-frontend-120`, Host bei Lastmittel 4,38 mit 179 MB frei
# und 5.390 MB im Swap, jeweils inklusive des `docker exec`-Aufschlags:
#
#   docker exec … sh -c 'date +%s'      0,07 s / 0,08 s / 0,05 s
#   docker exec … node -e 'exit(0)'     0,08 s / 0,10 s
#
# Die beiden Zahlen sind an diesem Punkt fast gleich — der node-Start war in diesem Moment NICHT
# teuer. Das ist genau der Grund, die Sonde umzubauen und nicht das Zeitlimit zu stellen: die
# Prozessstartkosten schwanken zwischen 0,08 s und 37,5 s, je nach Speicherlage des Hosts, und eine
# Sonde darf nicht von einer Groesse abhaengen, die um den Faktor 400 schwankt. Der Alterstest
# haengt an keiner.
#
# WER DEN HERZSCHLAG SCHREIBT
#
# web/src/lib/server/health-beat.ts, gestartet aus instrumentation.ts, also IM Server-Prozess. Alle
# 10 s holt er `/api/healthz` ueber 127.0.0.1 und schreibt den Zeitstempel erst NACH einer 2xx-
# Antwort. Damit bezeugt die Datei nicht, dass ein Timer laeuft, sondern dass HTTP bedient wurde —
# der Unterschied, an dem ein reiner Zeitstempel-Herzschlag scheitern wuerde. Ein blockierter
# Event-Loop laesst weder den Timer feuern noch die Anfrage durch, ein beendeter Listener laesst die
# Anfrage scheitern, und ein 5xx zaehlt nicht als Schlag.
#
# UND WARUM ES TROTZDEM EINEN ZWEITEN WEG GIBT
#
# Ist die Datei alt oder fehlt sie, faellt die Sonde auf eine echte HTTP-Anfrage zurueck. Das deckt
# zwei Faelle: den Wedge (Herzschlag steht, Anfrage kommt auch nicht durch -> krank, richtig) und
# die Reihenfolge beim Ausbringen (altes Image ohne Schreiber + neue Sonde -> die Anfrage antwortet,
# also gesund, richtig). Ohne diesen zweiten Weg wuerde ein Image ohne Schreiber beide Replicas
# sofort als krank melden; das waere eine schlimmere Fehlmessung als die, die hier behoben wird.
#
# Der Rueckfallweg ist `wget`, NICHT node. GEMESSEN am 05.10.2026 um 12:19 UTC im laufenden
# Frontend-Container: `wget` liegt als busybox-Applet unter /usr/bin/wget, `nc`, `stat` und `date`
# ebenso; es fehlt `curl`. Ein `docker exec … curl` scheitert deshalb in 0,00 s mit Shell-Code 127
# und sieht wie ein Totalausfall aus, obwohl nur das Werkzeug fehlt — die Sonde darf auf so etwas
# nicht hereinfallen, also prueft sie vorher und nimmt node nur, wenn `wget` wirklich weg ist.
# Damit enthaelt der haeufige Weg keinen Prozessstart und der seltene nur einen von ~1 ms.
set -u

BEAT_FILE=${HEALTH_BEAT_FILE:-/tmp/skycast-health/beat}
# 35 s = drei verpasste Schlaege bei 10 s Abstand. Knapp genug, dass ein echter Wedge mit
# retries=2 nach ~65 s auffaellt (vorher ~105 s), und weit genug, dass eine einzelne lange
# GC-Pause ihn nicht ausloest. Eine Fehlmeldung braucht ab jetzt ZWEI unabhaengige Befunde:
# der Prozess bringt 35 s keinen Selbstaufruf durch UND eine Anfrage von aussen kommt nicht durch.
MAX_AGE_S=${HEALTH_BEAT_MAX_AGE_S:-35}
FALLBACK_TIMEOUT_S=${HEALTH_PROBE_FALLBACK_TIMEOUT_S:-8}
URL=${HEALTH_PROBE_URL:-http://127.0.0.1:${PORT:-3000}/api/healthz}
WGET=${HEALTH_PROBE_WGET:-wget}
NODE=${HEALTH_PROBE_NODE:-node}

# --- schneller Weg: Alter des Herzschlags ---------------------------------------------------
# Ein halb geschriebener oder nicht-numerischer Inhalt gilt als "kein Schlag" und nicht als Fehler:
# der Schreiber benennt atomar um, aber eine Sonde, die auf Muell mit einem Urteil antwortet, waere
# wieder eine, die das Falsche misst.
beat=$(cat "$BEAT_FILE" 2>/dev/null) || beat=
case $beat in
  '' | *[!0-9]*) beat= ;;
esac

if [ -n "$beat" ]; then
  age=$(( $(date +%s) - beat ))
  # age < 0 heisst Uhrsprung oder Zeitstempel aus der Zukunft — dann nicht glauben, sondern fragen.
  if [ "$age" -ge 0 ] && [ "$age" -lt "$MAX_AGE_S" ]; then
    exit 0
  fi
fi

# --- Rueckfallweg: eine echte Anfrage ------------------------------------------------------
if command -v "$WGET" >/dev/null 2>&1; then
  exec "$WGET" -q -T "$FALLBACK_TIMEOUT_S" -O /dev/null "$URL"
fi

# `wget` ist weg (Image geaendert). node ist in diesem Image strukturell vorhanden — es startet den
# Server selbst —, also ist das der letzte verlaessliche Weg, nicht Shell-Code 127.
echo "health-probe: wget fehlt im Image, Rueckfall auf node" >&2
exec "$NODE" -e '
  const ms = Number(process.env.HEALTH_PROBE_FALLBACK_TIMEOUT_S || 8) * 1000;
  fetch(process.env.HEALTH_PROBE_URL || "http://127.0.0.1:" + (process.env.PORT || 3000) + "/api/healthz", {
    signal: AbortSignal.timeout(ms),
  })
    .then((r) => process.exit(r.ok ? 0 : 1))
    .catch(() => process.exit(1));
'
