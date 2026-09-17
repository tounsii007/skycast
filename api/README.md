# SKYCAST API

Weather-intelligence aggregation backend for the SKYCAST web + mobile apps.

- **Stack:** Spring Boot 3 (Java 21+ virtual threads), Apache HttpClient 5, Caffeine cache, SpringDoc/OpenAPI.
- **Upstreams (all keyless):** Open-Meteo (forecast / geocoding / air-quality / marine / flood), MET Norway. (No radar: the rain radar is served by the web origin from DWD / NOAA / ECCC / FMI — RainViewer forbids commercial use.)
- **Port:** `8080`, base path `/api/v1` — e.g. `GET /api/v1/forecast?lat=…&lon=…`.

The apps call this as a **best-effort** source and **fall back to the public APIs
directly** when it is unavailable, so it is optional for local development. Web
client: `web/src/lib/skycast-api.ts` (override base via `NEXT_PUBLIC_SKYCAST_API`).

## Run

```sh
cd api
mvn spring-boot:run                                   # http://localhost:8080
```

Headless aggregation without Tomcat — for environments where the JVM NIO selector
self-pipe is unavailable:

```sh
mvn spring-boot:run -Dspring-boot.run.profiles=smoke  # web-application-type=none
```

API docs (Swagger UI): http://localhost:8080/swagger-ui.html

> Built in CI by the `api` job in `.github/workflows/ci.yml` (`mvn -B clean package`).
