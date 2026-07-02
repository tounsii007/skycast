# WetterGetter.de (Next.js 15) — Multi-Stage-Build zum Standalone-Laufzeitimage,
# gleiches Muster wie das Weathervio-Image im Repo-Root. Build-Kontext ist
# wetter-getter-frontend/ (siehe docker-compose.yml). Die App liest zur LAUFZEIT
# Postgres (Suche/SEO-Städteseiten) und BACKEND_URL (weathervio-Backend, primäre
# Wetterquelle) — beides serverseitig, daher reine Runtime-Env, keine Build-Args.
# Beim Build sind DB/Backend nicht erreichbar; die Datenschicht degradiert dann
# auf kuratierte Städte + Open-Meteo/Mock, die SSG-Seiten bauen also offline.
# syntax=docker/dockerfile:1

# --- deps: install with a clean, reproducible lockfile ----------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- build: compile the Next standalone server ------------------------------
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# ipv4first: next/font/google lädt die Inter-woff2 beim Build von fonts.gstatic.com;
# im Docker-Builder schlägt der Fetch über IPv6 fehl (leerer Fehlergrund, 3 Retries).
ENV NODE_OPTIONS="--max-old-space-size=4096 --dns-result-order=ipv4first"
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- runner: minimal image, non-root ----------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
# /de ist die kanonische Startseite (Root 308-redirected dorthin).
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/de').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
