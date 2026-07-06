# SkyCast app (Next.js) — multi-stage build to a slim standalone runtime image.
# Build context is the repo root; the app lives in web/.
# syntax=docker/dockerfile:1

# --- deps: install with a clean, reproducible lockfile ----------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY web/package.json web/package-lock.json ./
RUN npm ci

# --- build: compile the Next standalone server ------------------------------
FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# 6144, not 4096: next.config documents that each SSG worker (cpus:3) holds a ~2.3 GB
# copy of the in-memory place set and needs a 6 GB V8 heap cap to survive dataset +
# render peaks. 4096 let a worker OOM ("heap out of memory") during "Collecting page data".
ENV NODE_OPTIONS=--max-old-space-size=6144
# PRIMARY weather source: the WEATHERVIO Spring-Boot backend. NEXT_PUBLIC_* is
# baked into the browser bundle at BUILD time, so this must be a build arg, and
# it must be the PUBLIC URL of the backend (e.g. https://weathervio.example/api/v1
# — nginx routes /api/v1/ to the api container). Empty (default) = no backend:
# the app then uses its same-origin /api/* proxy routes exclusively.
ARG NEXT_PUBLIC_WEATHERVIO_API=
ENV NEXT_PUBLIC_WEATHERVIO_API=$NEXT_PUBLIC_WEATHERVIO_API
COPY --from=deps /app/node_modules ./node_modules
COPY web/ ./
RUN npm run build

# --- runner: minimal image, non-root ----------------------------------------
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# The standalone server binds HOSTNAME:PORT; 0.0.0.0 so the proxy can reach it.
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
RUN addgroup -S app && adduser -S app -G app
# Standalone server + its traced node_modules, then the static assets it serves.
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
# Lightweight liveness probe (no curl in alpine node image — use node). Targets the
# dependency-free /api/healthz — the old /api/map/anchors target needs Postgres, which
# the DB-less `frontend` tier lacks, so it logged a spurious error every 15s AND would
# have hidden a real DB outage behind a graceful-degrade 200.
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
