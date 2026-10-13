# Fix-Iteration 3 — ein Verbindungsknopf für zwei Dienste

**13.10.2026 · `docker-compose.yml`**

## Der Befund, und was von ihm übrig blieb

`POSTGRES_POOL_MAX` wird an **zwei** Stellen gelesen, mit **verschiedenen** Vorgaben:

    docker-compose.yml:176   api            ${POSTGRES_POOL_MAX:-10}
    docker-compose.yml:497   wetter-getter  ${POSTGRES_POOL_MAX:-6}

Die Server-`.env` setzt `POSTGRES_POOL_MAX=40` — mit Begründung im Kommentar dort: „10 was
exhausted by …". Also bekommt auch der zweite Dienst 40, obwohl 6 gedacht waren.

**Ich habe meinen eigenen Befund dabei korrigieren müssen.** Bevor ich Verbindungspools auf einem
Host anfasse, der laut Deploy-Skript „strukturell überbucht" ist, wollte ich wissen, was tatsächlich
läuft. `wetter-getter` steht seit **20.08.2026 hinter einem Profil** und ist stillgelegt; mit
`docker compose config` nachgerechnet erscheint im normalen Lauf **nur `api` mit 40**. Es belegt also
heute **null** Verbindungen, und meine erste Fassung des Kommentars („belegen zusammen 80") war
falsch. Sie ist ersetzt.

Damit ist die Lage: **kein Schaden heute, ein Schaden beim Wiederanschalten.** Wer
`docker compose --profile wettergetter up -d` ausführt, gibt dem Dienst still 40 statt 6
Verbindungen, und bei Postgres' Vorgabe `max_connections = 100` (nirgends überschrieben) wären
80 von 100 belegt.

## Die Änderung

Jeder Dienst hat seinen eigenen Namen, der geteilte bleibt als Rückfall:

    api            ${API_POSTGRES_POOL_MAX:-${POSTGRES_POOL_MAX:-10}}
    wetter-getter  ${WETTERGETTER_POSTGRES_POOL_MAX:-${POSTGRES_POOL_MAX:-6}}

Verschachtelte Interpolation ist vorher lokal mit `docker compose config` geprüft worden — sie
trägt in beide Richtungen.

**Kein Wert ändert sich durch diese Änderung.** Gemessen, mit eingerechnetem Profil:

| Setzung | api | wetter-getter |
|---|---|---|
| `POSTGRES_POOL_MAX=40` (heute) | 40 | 40 |
| dasselbe + `WETTERGETTER_POSTGRES_POOL_MAX=6` | 40 | **6** |
| keine Setzung (Repo-Vorgaben) | 10 | 6 |

Die Zeile 1 ist der heutige Zustand und bleibt es. Zeile 2 ist der Knopf, den es vorher nicht gab.

## Nebenwirkung: eine dauerhafte Deploy-Warnung ist weg

`deploy/env-drift.py` meldete bei **jedem** Deploy:

    WARN POSTGRES_POOL_MAX: the compose files disagree on its default
                            '10' at docker-compose.yml:176; '6' at docker-compose.yml:497

Nach der Änderung:

    no unlisted override of a compose default

Das ist der eigentliche Gewinn: eine Warnung, die immer kommt, liest irgendwann niemand mehr — und
dann geht die nächste darin unter.

## Nicht geändert

**Die Poolgrößen selbst.** Dass 40 für die API richtig ist, steht als Messung in der Server-`.env`;
dass 6 für das stillgelegte Frontend reicht, ist eine Annahme aus seinem eigenen Default. Eine
Änderung an den Zahlen bräuchte eine Lastmessung und wäre ein Eingriff in die Produktion — beides
nicht Teil dieser Iteration.
