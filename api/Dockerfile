# WEATHERVIO Spring-Boot-Backend (api/) — Multi-Stage-Build auf ein schlankes
# Alpine-JRE-Laufzeitimage. Build-Kontext ist api/ (siehe docker-compose.yml).
# Das Backend ist ein zustandsloser Wetter-Aggregator: KEIN Postgres-Zugriff,
# nur ausgehende Calls zu Open-Meteo / MET Norway / RainViewer.
# syntax=docker/dockerfile:1

# --- build: Maven + supported JDK 25 (matches pom and CI) --------------------
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /build
# Dependencies zuerst — bleibt gecacht, solange sich nur src/ ändert.
COPY pom.xml ./
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Tests laufen in der Entwicklungs-/CI-Schleife (mvn test); das Image-Packaging
# bleibt schnell und deterministisch.
RUN mvn -q -B package -DskipTests && \
    cp target/*.jar /build/app.jar

# --- runner: minimales JRE, non-root -----------------------------------------
FROM eclipse-temurin:25-jre-alpine AS runner
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /build/app.jar ./app.jar
USER app
EXPOSE 8080
# Heap an das Container-Limit koppeln statt an den Host-RAM (Standard wären 25 %).
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0"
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
ENTRYPOINT ["java", "-jar", "app.jar"]
