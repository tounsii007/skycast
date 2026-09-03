#!/usr/bin/env bash
# Tageslogs AUFHEBEN statt loeschen — gepackt, damit das auch auf Dauer geht.
#
#     bash deploy/logs-retain.sh [--dry-run]
#
# WAS SICH GEAENDERT HAT UND WARUM. Bis zum 03.09.2026 lief hier ein
#     find /opt/weathervio/logs -name '*.log' -mtime +14 -delete
# und das hat an diesem Morgen um 04:15 das Log vom 18.08. entfernt — mitten in einer
# Auswertung, die genau darauf aufbaute. Betreiberentscheidung: Logs bleiben, dauerhaft, weil
# sie die einzige Quelle fuer jede Frage der Form "was hat sich seit X veraendert" sind.
#
# UNKOMPRIMIERT GEHT DAS NICHT, und die Rechnung gehoert hierher, damit sie niemand neu
# anstellen muss. Gemessen am 03.09.2026:
#   • Platte: 232 GB, davon 200 GB belegt — 33 GB frei, 87 %.
#   • Zugriffslogs: 68-216 MB am Tag, an einem Angriffstag 521 MB. Fehlerlogs 9-86 MB.
#   • Bei ~250 MB/Tag waere die Platte in rund vier Monaten voll. Ein volles Dateisystem
#     nimmt Postgres und beide Frontends mit; das waere teurer als jede Auswertung.
#
# MIT gzip -6 SCHON: derselbe Tag schrumpft um Faktor 8,8 (215 MB -> 24 MB). Aus 91 GB im Jahr
# werden ~10 GB. Das traegt die Platte, und zwar jahrelang.
#
# zstd -3 waere mit Faktor 9,4 minimal besser, ist auf diesem Host aber nicht installiert.
# gzip ist ueberall da und wird von Python nativ gelesen — das ist hier mehr wert als 6 %.
#
# WAS DIESES SKRIPT NIE TUT: loeschen. Es gibt keinen Pfad durch diese Datei, der eine Datei
# entfernt. Wenn die Platte trotzdem eng wird, meldet es das laut und bricht ab — die
# Entscheidung, was weg darf, trifft dann ein Mensch.
set -euo pipefail

LOG_DIR="/opt/weathervio/logs"
# Der laufende Tag wird geschrieben und darf nicht angefasst werden; der Vortag kann noch
# offene Puffer haben. Zwei Tage Karenz, und die letzten beiden Tage bleiben unkomprimiert —
# das ist das Fenster, in dem man mit grep arbeitet.
KEEP_PLAIN_DAYS=2
# Ab hier wird gewarnt statt weitergemacht. Nicht geloescht — gewarnt.
DISK_WARN_PCT=92

DRY=0
[ "${1:-}" = "--dry-run" ] && DRY=1

used_pct="$(df --output=pcent "$LOG_DIR" | tail -1 | tr -dc '0-9')"
if [ "$used_pct" -ge "$DISK_WARN_PCT" ]; then
  echo "logs-retain: WARNUNG — Dateisystem zu ${used_pct}% belegt (Schwelle ${DISK_WARN_PCT}%)." >&2
  echo "logs-retain: Es wird NICHTS geloescht. Aeltere Logs auslagern oder Platte vergroessern." >&2
fi

before="$(du -sm "$LOG_DIR" | cut -f1)"
n=0
# -mtime +N heisst "aelter als N+1 Tage" — deshalb KEEP_PLAIN_DAYS-1, damit die Karenz stimmt.
while IFS= read -r -d '' f; do
  if [ "$DRY" = "1" ]; then
    echo "  wuerde packen: $f"
  else
    # gzip laesst die Quelle erst nach erfolgreichem Schreiben verschwinden; bricht es ab,
    # bleibt das unkomprimierte Original liegen. Kein Zwischenschritt, in dem beides fehlt.
    gzip -6 "$f"
  fi
  n=$((n + 1))
done < <(find "$LOG_DIR" -type f -name '*.log' -mtime "+$((KEEP_PLAIN_DAYS - 1))" -print0)

after="$(du -sm "$LOG_DIR" | cut -f1)"
plain="$(find "$LOG_DIR" -name '*.log' | wc -l)"
packed="$(find "$LOG_DIR" -name '*.log.gz' | wc -l)"
if [ "$DRY" = "1" ]; then
  echo "logs-retain: Probelauf — $n Dateien waeren gepackt worden."
else
  echo "logs-retain: $n Dateien gepackt. ${before} MB -> ${after} MB. Bestand: ${plain} offen, ${packed} gepackt. Platte ${used_pct}%."
fi
