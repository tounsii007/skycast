# WEATHERVIO Spring-Boot-Backend (api/) — Multi-Stage-Build auf ein schlankes
# Alpine-JRE-Laufzeitimage. Build-Kontext ist api/ (siehe docker-compose.yml).
# Das Backend ist ein zustandsloser Wetter-Aggregator mit Ortsspeicher (JdbcTemplate
# auf Postgres); ausgehend nur Open-Meteo / MET Norway.
# syntax=docker/dockerfile:1

# --- build: Maven + supported JDK 25 (matches pom and CI) --------------------
FROM maven:3.9-eclipse-temurin-26 AS build
WORKDIR /build
# Dependencies zuerst — bleibt gecacht, solange sich nur src/ ändert.
COPY pom.xml ./
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Tests laufen in der Entwicklungs-/CI-Schleife (mvn test); das Image-Packaging
# bleibt schnell und deterministisch.
RUN mvn -q -B package -DskipTests && \
    cp target/*.jar /build/app.jar

# Das Fat-JAR ENTSCHACHTELN, statt es geschachtelt zu starten (06.10.2026).
#
# WARUM: `java -jar app.jar` laedt jede Klasse durch Spring Boots eigenen
# Nested-JAR-Klassenlader — die Abhaengigkeiten liegen als JARs INNERHALB des JARs, und
# `org.springframework.boot.loader.net.protocol.jar.UrlNestedJarFile` synchronisiert den
# Zugriff darauf auf einem Monitor. Am 06.10.2026 stand `skycast-api` 2¾ Stunden bei 0,14 %
# CPU und bediente NICHTS: fuenf Threads `BLOCKED (on object monitor)` auf einer solchen
# UrlNestedJarFile, alle in `NestedJarFile.hasEntry` → `JarUrlConnection.open` →
# `URLClassLoader.findClass`. Im Dump stand KEIN Halter — der Halter war ein virtueller
# Thread, den ein SIGQUIT-Dump nicht listet (die App laeuft mit
# `spring.threads.virtual.enabled=true`). Da jeder weitere Klassenladevorgang hinter
# demselben Monitor blockierte, konnte Tomcat nicht einmal einen Worker erzeugen: es gab
# KEINEN einzigen `http-nio-8080-exec`-Thread, nur Acceptor und Poller. Live war die Folge:
# Startseite 200 aus dem Kanten-Cache, aber jede Ortsseite 503. Dump:
# /root/api-wedge-20261006-dump.txt. Ausgeloest hat es kein Deploy — der Host war um
# 07:19 UTC neu gestartet, der api kam auf einer kalten Kiste hoch.
#
# Nach dem Entpacken gibt es diesen Monitor NICHT MEHR: die Abhaengigkeiten liegen als
# normale Dateien in lib/, das Manifest des entpackten JARs traegt `Class-Path` und die
# Anwendungs-Hauptklasse, und geladen wird vom AppClassLoader des JDK ueber
# `java.util.jar.JarFile` — Spring Boots loader-Code wird nie geladen.
#
# Die Pruefungen danach sind KEINE Zierde. Ohne sie koennte eine kuenftige Boot-Fassung (oder
# ein versehentliches `--launcher`) wieder ein Launcher-JAR erzeugen und den Monitor still
# zurueckbringen: das Image sieht unveraendert aus, startet, meldet UP — und faellt erst
# irgendwann in Produktion aus. Darum scheitert hier der BUILD. Geprueft wird mit `jar` aus
# dem JDK, nicht mit `unzip` (das im Basisimage nicht zugesagt ist).
RUN set -eu; \
    java -Djarmode=tools -jar app.jar extract --destination /build/extracted; \
    cd /build/extracted; \
    echo "--- extract erzeugt:"; ls -la; \
    jar xf app.jar META-INF/MANIFEST.MF; \
    mf=META-INF/MANIFEST.MF; \
    grep -q '^Main-Class: com\.weathervio\.api\.' "$mf" \
      || { echo "FATAL: entpacktes app.jar startet nicht die Anwendungsklasse:"; \
           grep '^Main-Class' "$mf" || true; exit 1; }; \
    grep -q 'lib/' "$mf" \
      || { echo "FATAL: Manifest verweist nicht auf lib/ — Class-Path fehlt, die Abhaengigkeiten waeren unerreichbar"; exit 1; }; \
    entries="$(jar --list --file app.jar)"; \
    case "$entries" in *'BOOT-INF/lib/'*) \
      echo "FATAL: app.jar enthaelt weiterhin geschachtelte JARs unter BOOT-INF/lib"; exit 1 ;; esac; \
    case "$entries" in *'org/springframework/boot/loader/'*) \
      echo "FATAL: app.jar enthaelt weiterhin den Spring-Boot-Loader — der Monitor ist zurueck"; exit 1 ;; esac; \
    case "$entries" in *'META-INF/build-info.properties'*) : ;; *) \
      echo "FATAL: build-info.properties fehlt — /actuator/info meldet keine Version und der Deploy scheitert daran"; exit 1 ;; esac; \
    rm -rf META-INF; \
    echo "entschachtelt: $(ls lib/ | wc -l) Abhaengigkeiten in lib/, Loader weg, Hauptklasse im Manifest"

# --- runner: minimales JRE, non-root -----------------------------------------
FROM eclipse-temurin:25-jre-alpine AS runner
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
# Zwei Schichten mit Absicht: lib/ wechselt nur mit pom.xml, app.jar bei jeder
# Quellaenderung. Eine Codeaenderung exportiert damit ein paar MB statt ~60.
COPY --from=build --chown=app:app /build/extracted/lib ./lib
COPY --from=build --chown=app:app /build/extracted/app.jar ./app.jar
USER app
EXPOSE 8080
# Heap an das Container-Limit koppeln statt an den Host-RAM (Standard wären 25 %).
# ExitOnOutOfMemoryError (21.09.2026): nach einem "OutOfMemoryError: Java heap space" lief der
# Prozess bisher halbtot weiter — Anfragen scheiterten, der Pool blieb belegt — bis healthcheck.sh
# ihn Minuten spaeter als "unhealthy" neu startete (4-6x am Tag). Jetzt beendet sich die JVM sofort,
# `restart: unless-stopped` holt sie in ~11 s zurueck. Kein HeapDumpOnOutOfMemoryError: ein Abzug von
# ~1,2 GB auf einem Host mit 300-500 MB frei ist dieselbe Falle wie die V8-Snapshots im Frontend.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0 -XX:+ExitOnOutOfMemoryError"
# Actuator health ist exponiert (application.yml: include health, info).
#
# `wget --timeout` liegt UNTER dem Docker-Timeout, damit die Pruefung sich selbst beendet statt von
# aussen gekillt zu werden: ein Kill hinterlaesst wget+grep als Waisen, und die sammelte die JVM als
# PID 1 nie ein (52 Zombies in 27 h, gemessen am 28.08.2026 — siehe `init: true` beim api-Service in
# docker-compose.yml, das die strukturelle Haelfte des Fixes traegt). Das Docker-Timeout steigt auf
# 10 s, weil der Host unter Speicherdruck (4 GB im Swap) allein fuer den Prozessstart im Container
# mehrere Sekunden braucht, waehrend /actuator/health selbst in unter 10 ms antwortet.
HEALTHCHECK --interval=15s --timeout=10s --start-period=30s --retries=5 \
  CMD wget --timeout=6 -qO- http://127.0.0.1:8080/actuator/health | grep -q '"UP"' || exit 1
# `java -jar app.jar` auf dem ENTPACKTEN JAR: das Manifest nennt die Anwendungsklasse direkt
# und verweist per Class-Path auf ./lib — kein JarLauncher, kein Nested-JAR, kein Monitor.
# Die Hauptklasse steht bewusst NICHT hier (sonst zwei Wahrheiten, die auseinanderlaufen
# koennen); dass das Manifest sie traegt, prueft die Build-Stufe oben und scheitert sonst.
ENTRYPOINT ["java", "-jar", "app.jar"]
