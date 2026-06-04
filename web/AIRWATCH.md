# airwatch-api integration

SKYCAST can overlay **live aircraft** on the radar map, sourced from the
[`airwatch-api`](../airwatch-api) flight backend.

## How it is wired

```
RadarMap (Flights layer)
  → getFlights()            src/lib/airwatch.ts
  → fetch("/airwatch/api/flights")
  → Next rewrite proxy      next.config.ts:  /airwatch/:path*  →  http://localhost:18080/:path*
  → airwatch-api            GET /api/flights  →  { count, timestamp, data: Aircraft[] }
```

- **Client** — `src/lib/airwatch.ts`: `getFlights(bounds, max)` fetches, drops
  invalid coordinates, filters to the viewport, sorts by altitude and caps the
  result. `airwatchOnline()` probes `/api/health`. **Every call degrades to `[]`
  on any failure**, so the weather app never breaks when the backend is absent.
- **Proxy** — `next.config.ts` rewrites `/airwatch/*` to `AIRWATCH_API_ORIGIN`
  (default `http://localhost:18080`), so the browser stays same-origin (no CORS).
- **UI** — `RadarMap.tsx` "Flights" layer: a MapLibre symbol layer (plane glyph,
  `icon-rotate` = heading) plus a legend badge — `Connecting…` →
  `N aircraft · airwatch-api` → or `No data — start airwatch-api on :18080`.

## Verification

| What | How | Status |
|---|---|---|
| Client transform (parse, drop-invalid, viewport, cap+sort, error/health paths) | `src/lib/airwatch.test.ts` — 9 unit tests with an injected `fetch` | ✅ green |
| **Data → UI** (a sample flight payload reaches the on-map count badge) | `src/components/map/RadarMap.test.tsx` — renders, clicks Flights, asserts `3 aircraft · airwatch-api` | ✅ green |
| Graceful degradation (backend down → empty → "No data…") | client returns `[]` on throw / non-ok / malformed (tested) | ✅ green |
| Same-origin proxy rewrite | `next.config.ts` (`/airwatch/:path*` → `:18080`) | ✅ in place |

## Live backend — sandbox limitation (honest note)

A true end-to-end run against the **running** `airwatch-api` is **not possible in
this development sandbox**, for two reasons:

1. **Socket bind** — `airwatch-api` is Spring Boot 3.5 on Java 26 (Tomcat). In
   this Windows sandbox the JVM NIO selector can't bind a loopback server socket,
   so the embedded server can't accept connections here.
2. **External key** — `/api/flights` needs an `AIRLABS_KEY` (Airlabs free tier)
   to fetch real aircraft.

So the integration is verified up to the proxy boundary (client transform +
data→UI rendering + graceful-degradation), which is everything on the SKYCAST
side. To exercise the real backend on a normal machine:

```bash
cd ../airwatch-api
SPRING_PROFILES_ACTIVE=dev AIRLABS_KEY=your-key mvn spring-boot:run   # serves :18080
# then in skycast: open /map, pick the Flights layer → live aircraft appear
```

Point SKYCAST at a remote backend by setting `AIRWATCH_API_ORIGIN`
(build/runtime) — the client and proxy need no other change.
