# syntax=docker/dockerfile:1
# SkyCast app (Next.js) — multi-stage build to a slim standalone runtime image.
# Build context is the repo root; the app lives in web/.

FROM node:26.14.0-alpine AS base
RUN npm install --global npm@12.2.3

# --- deps: install with a clean, reproducible lockfile ----------------------
FROM base AS deps
WORKDIR /app
COPY web/package.json web/package-lock.json ./
# BuildKit npm cache mount. We bump the app version on EVERY commit, and the version
# is embedded in both package.json and package-lock.json — so this layer's COPY is
# invalidated on every release and `npm ci` re-runs each rebuild (~46s of it is just
# re-downloading unchanged packages). The persistent cache mount keeps npm's tarball +
# metadata cache across builds, so the re-run reuses already-fetched packages instead of
# hitting the registry again (measured deps step ~53s → ~15-20s on a version-only bump).
# `npm ci` still wipes node_modules for a clean, lockfile-exact install — only the
# download cache is shared, so reproducibility is unchanged.
RUN --mount=type=cache,target=/root/.npm npm ci

# --- build: compile the Next standalone server ------------------------------
FROM base AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# 6144, not 4096: next.config documents that each SSG worker (cpus:3) holds a ~2.3 GB
# copy of the in-memory place set and needs a 6 GB V8 heap cap to survive dataset +
# render peaks. 4096 let a worker OOM ("heap out of memory") during "Collecting page data".
ENV NODE_OPTIONS="--max-old-space-size=6144 --require /app/patch-fetch.cjs"
# PRIMARY weather source: the WEATHERVIO Spring-Boot backend. NEXT_PUBLIC_* is
# baked into the browser bundle at BUILD time, so this must be a build arg, and
# it must be the PUBLIC URL of the backend (e.g. https://weathervio.example/api/v1
# — nginx routes /api/v1/ to the api container). Empty (default) = no backend:
# the app then uses its same-origin /api/* proxy routes exclusively.
ARG NEXT_PUBLIC_WEATHERVIO_API=
ENV NEXT_PUBLIC_WEATHERVIO_API=$NEXT_PUBLIC_WEATHERVIO_API
# Public contact email (imprint / contact mailto). NEXT_PUBLIC_* is inlined at build time.
ARG NEXT_PUBLIC_CONTACT_EMAIL=
ENV NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL
# ── Site identity + search-engine ownership ──────────────────────────────────────────────
# These four were read by the app (web/src/lib/site.ts, lib/seo/site-verification.ts) but had
# no ARG here and no build arg in compose, so whatever the operator put in .env could never
# reach the bundle: NEXT_PUBLIC_* is substituted at BUILD time, and an undefined one compiles
# to empty. The consequence was silent — Organization.sameAs shipped empty on all ~1.15M pages
# (it is the strongest single lever for a Knowledge Panel), the §5 TMG imprint shipped without
# a postal address, and the Bing verification tag was never emitted. Empty stays the default:
# nothing is invented, the operator sets real values or gets nothing.
ARG NEXT_PUBLIC_SITE_URL=
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# Used only by the explicit local sample runner; production leaves it empty.
ARG NEXT_PUBLIC_LOCAL_PREVIEW=
ENV NEXT_PUBLIC_LOCAL_PREVIEW=$NEXT_PUBLIC_LOCAL_PREVIEW
ARG NEXT_PUBLIC_SITE_OPERATOR=
ENV NEXT_PUBLIC_SITE_OPERATOR=$NEXT_PUBLIC_SITE_OPERATOR
ARG NEXT_PUBLIC_SITE_ADDRESS=
ENV NEXT_PUBLIC_SITE_ADDRESS=$NEXT_PUBLIC_SITE_ADDRESS
# Comma-separated list of REAL public brand profiles → Organization.sameAs.
ARG NEXT_PUBLIC_SITE_SAMEAS=
ENV NEXT_PUBLIC_SITE_SAMEAS=$NEXT_PUBLIC_SITE_SAMEAS
ARG NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
ENV NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=$NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
ARG NEXT_PUBLIC_BING_SITE_VERIFICATION=
ENV NEXT_PUBLIC_BING_SITE_VERIFICATION=$NEXT_PUBLIC_BING_SITE_VERIFICATION
# Web-Push public VAPID key (the severe-weather push opt-in is OFF without it) and the
# AirWatch API origin. Same reason as the block above: read via NEXT_PUBLIC_* in the app,
# so without an ARG here they are empty in every image regardless of .env. Empty = feature off.
ARG NEXT_PUBLIC_VAPID_PUBLIC_KEY=
ENV NEXT_PUBLIC_VAPID_PUBLIC_KEY=$NEXT_PUBLIC_VAPID_PUBLIC_KEY
ARG NEXT_PUBLIC_AIRWATCH_API=
ENV NEXT_PUBLIC_AIRWATCH_API=$NEXT_PUBLIC_AIRWATCH_API
# SSG build parallelism (next.config reads NEXT_BUILD_CPUS). Default 3 fits a 16 GB
# builder; drop to 1 on a RAM-constrained one so page-data collection runs in the main
# process (which honors the 6 GB NODE_OPTIONS cap) instead of ~2 GB-capped worker_threads:
#   docker compose build --build-arg NEXT_BUILD_CPUS=1 backend
ARG NEXT_BUILD_CPUS=3
ENV NEXT_BUILD_CPUS=$NEXT_BUILD_CPUS
# SKIP_DETAIL_PRERENDER=1 makes the data-heavy [slug] detail routes emit no static
# params, so their SSG "page data" step (which fetches Open-Meteo / MET Norway / alert
# feeds and stalls on an offline/rate-limited builder) is skipped — they render on
# demand at runtime instead. Unset = full production SSG. See web/src/lib/build-flags.ts.
ARG SKIP_DETAIL_PRERENDER=
ENV SKIP_DETAIL_PRERENDER=$SKIP_DETAIL_PRERENDER
ARG BUILD_FETCH_DEBUG=
ENV BUILD_FETCH_DEBUG=$BUILD_FETCH_DEBUG
# Presence of REDIS_URL at BUILD time makes next.config bake in the shared Redis cacheHandler
# (cache-handler.cjs). The value need not be reachable during the build — the handler is Redis-down
# safe and falls back to memory while prerendering; the SAME value is set at RUNTIME (compose) where
# the redis service IS reachable. Empty (default) = plain per-instance cache, unchanged behaviour.
ARG REDIS_URL=
ENV REDIS_URL=$REDIS_URL
# Google AdSense (WEATHERVIO account). NEXT_PUBLIC_* is inlined into the browser bundle at BUILD
# time, so each must be a build arg. Namespaced with WEATHERVIO so it never collides with the
# WetterGetter frontend's own AdSense config. Empty (default) = the whole ad layer stays off.
ARG NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED=
ENV NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED=$NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_RECTANGLE=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_RECTANGLE=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_RECTANGLE
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_SIDEBAR=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_SIDEBAR=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_SIDEBAR
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_MOBILE=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_MOBILE=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_MOBILE
ARG NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_IN_ARTICLE=
ENV NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_IN_ARTICLE=$NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_IN_ARTICLE
# Ahrefs Web Analytics (WEATHERVIO property). The site key is public by design — it ships as
# `data-key` in the HTML of every page — and lib/ahrefs-analytics.ts carries a working default,
# so empty (default) still emits the tag. It needs the build arg anyway: a NEXT_PUBLIC_* set
# only in the runtime environment compiles to an empty string, so without these two lines the
# override could never take effect. Set it to point a fork or a staging deploy at another
# Ahrefs project.
ARG NEXT_PUBLIC_WEATHERVIO_AHREFS_ANALYTICS_KEY=
ENV NEXT_PUBLIC_WEATHERVIO_AHREFS_ANALYTICS_KEY=$NEXT_PUBLIC_WEATHERVIO_AHREFS_ANALYTICS_KEY
COPY --from=deps /app/node_modules ./node_modules
COPY web/ ./
# NOTE: on a RAM-constrained builder (~10 GB) this "Collecting page data" step OOMs —
# the Next 16 SSG worker_threads cap their V8 old-space near ~2 GB and DON'T honor the
# parent heap flag (verified: NODE_OPTIONS, CLI --max-old-space-size, cpus=1 and freeing
# RAM all still crash at ~2 GB), while each worker needs ~2.3 GB for the in-memory place
# set. The durable fix is the SEO→Postgres migration (see web/next.config.ts); until then
# this image must be built on a ≥16 GB host. NEXT_BUILD_CPUS lets that host dial workers.
# Next 16 spawns the SSG "page data" workers with isolatedMemory:true, which DELETES
# --max-old-space-size (next/dist/lib/worker.js:73), pinning each worker to Node's
# ~2 GB default. Our world-places SEO set parses to ~2.3 GB, so page-data collection
# OOMs on any <16 GB host (Node's *default* heap only exceeds 2 GB with ≥16 GB RAM).
# Disable that isolation so the worker honors NODE_OPTIONS=6144 (set above).
# Durable fix = the SEO→Postgres migration that retires the in-memory set.
RUN sed -i 's/isolatedMemory: true/isolatedMemory: false/g' node_modules/next/dist/build/index.js
RUN npm run build

# --- runner: minimal image, non-root ----------------------------------------
FROM base AS runner
WORKDIR /app
ARG GIT_REVISION=unknown
ENV WEATHERVIO_BUILD_REVISION=$GIT_REVISION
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
# Ops scripts (dependency-free, ~KB) — the `warmer` sidecar runs scripts/warm-cache.mjs on a loop.
COPY --from=build --chown=app:app /app/scripts ./scripts
USER app
EXPOSE 3000
# Liveness probe. Targets the dependency-free /api/healthz — the old /api/map/anchors target
# needs Postgres, which the DB-less `frontend` tier lacks, so it logged a spurious error every
# 15s AND would have hidden a real DB outage behind a graceful-degrade 200.
#
# THE PROBE IS A SCRIPT, NOT A `node -e` ONE-LINER (05.10.2026). Starting a node per check
# measures the HOST'S MEMORY PRESSURE, not the app: the same command took 0,08 s at 12:18 UTC
# and 37,5 s at 11:04 UTC with 3,8 GB in swap, and at a 25s timeout Docker scores that as a
# failure on a container that is serving. scripts/health-probe.sh carries the full measurement;
# its fast path is a file-age test (one busybox, no process start) and only a stale heartbeat
# costs an HTTP request — via busybox `wget`, which IS in this image. It is `curl` that is
# missing, and the old parenthetical here ("no curl — use node") drew the wrong conclusion from
# that: wget was there the whole time.
#
# THESE TIMINGS ARE WHAT THE `backend` TIER RUNS. It has no healthcheck override in
# docker-compose.yml, so it inherited this block — including, until today, the 5s timeout that
# v1.37.45 had already diagnosed as wrong for the `frontend` and fixed only there.
HEALTHCHECK --interval=15s --timeout=10s --start-period=60s --retries=2 \
  CMD sh /app/scripts/health-probe.sh
CMD ["node", "server.js"]
