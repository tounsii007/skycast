package com.weathervio.api.service;

import com.weathervio.api.exception.UpstreamException;
import com.weathervio.api.client.OpenMeteoUrls;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.persistence.UpstreamCacheRepository;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Generic same-shape passthrough to upstream providers the Weathervio clients
 * use. The web app (and mobile) route their data fetches through here instead of calling
 * a provider directly, so no client — browser, web server or device — ever touches a
 * weather/geocode provider: all provider access, the contact User-Agent, connection
 * pooling, retry and circuit-breaking is centralised in this backend. The body is the
 * RAW upstream JSON (status + payload forwarded verbatim), so each client's existing
 * mapper consumes it unchanged.
 */
@Slf4j
@Service
public class UpstreamProxyService {

    /** Upstream endpoints the clients build requests from (mirrors web `OM`/`REVGEO`/met.no). */
    public enum Host {
        // Open-Meteo family
        FORECAST("https://api.open-meteo.com/v1/forecast", true),
        AIR_QUALITY("https://air-quality-api.open-meteo.com/v1/air-quality", true),
        MARINE("https://marine-api.open-meteo.com/v1/marine", true),
        ARCHIVE("https://archive-api.open-meteo.com/v1/archive", true),
        ENSEMBLE("https://ensemble-api.open-meteo.com/v1/ensemble", true),
        FLOOD("https://flood-api.open-meteo.com/v1/flood", true),
        CLIMATE("https://climate-api.open-meteo.com/v1/climate", true),
        SATELLITE("https://satellite-api.open-meteo.com/v1/archive", true),
        GEOCODING("https://geocoding-api.open-meteo.com/v1/search", true),
        // Other keyless providers
        MET_NO("https://api.met.no/weatherapi/locationforecast/2.0/compact"),
        REVGEO("https://api.bigdatacloud.net/data/reverse-geocode-client"),
        ATLAS("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");

        private final String base;
        private final boolean openMeteo;

        Host(String base) {
            this(base, false);
        }

        Host(String base, boolean openMeteo) {
            this.base = base;
            this.openMeteo = openMeteo;
        }
    }

    /** #6 Concurrency cap shared by the heavy, un-keyable upstreams (ENSEMBLE + FLOOD/GloFAS): neither
     *  has a customer-* host, so a paid key can't lift their 429 ceiling. This bounds simultaneous
     *  in-flight heavy calls so a crawl/warm burst can't open dozens at once and trip the shared quota. */
    private static final java.util.concurrent.Semaphore HEAVY_GATE = new java.util.concurrent.Semaphore(4);

    private final RestClient http;
    private final String openMeteoApiKey;
    private record AuthFailure(long until, int status) { }
    private final java.util.concurrent.ConcurrentMap<Host, AuthFailure> authFailures =
            new java.util.concurrent.ConcurrentHashMap<>();
    private static final Pattern INVALID_KEY = Pattern.compile(
            "api[ _-]?key.{0,60}(invalid|missing|expired)|(invalid|missing|expired).{0,60}api[ _-]?key",
            Pattern.CASE_INSENSITIVE);
    /** CARTO-Basemaps-Schluessel (seit 2026 Pflicht, sonst "API KEY REQUIRED" auf jeder Kachel).
     *  Nur hier, serverseitig — er steht nie in einer Client-Adresse und nie in einem Log. */
    private final String cartoKey;
    /** #3 durable L2 cache for immutable upstream bodies (archive/climate/flood); null in unit tests. */
    private final UpstreamCacheRepository upstreamCache;
    /** Source of the per-host {@code ext-json:<host>} breakers (see {@link #fetchExtJson}); null in
     *  focused unit tests, which then call the host directly. */
    private CircuitBreakerRegistry breakers;

    @Autowired(required = false)
    void setCircuitBreakerRegistry(CircuitBreakerRegistry breakers) {
        this.breakers = breakers;
    }

    @Autowired
    public UpstreamProxyService(RestClient.Builder builder, WeathervioProperties props,
                                UpstreamCacheRepository upstreamCache,
                                @Value("${CARTO_BASEMAPS_KEY:}") String cartoKey) {
        this(builder, props.upstream() == null ? null : props.upstream().apiKey(), upstreamCache, cartoKey);
    }

    /** Backwards-compatible constructor for focused unit tests (free-tier URLs, no L2 cache). */
    public UpstreamProxyService(RestClient.Builder builder) {
        this(builder, (String) null, null, null);
    }

    private UpstreamProxyService(RestClient.Builder builder, String openMeteoApiKey,
                                 UpstreamCacheRepository upstreamCache, String cartoKey) {
        this.http = builder.build();
        this.openMeteoApiKey = openMeteoApiKey;
        this.upstreamCache = upstreamCache;
        this.cartoKey = cartoKey;
    }

    /**
     * Forwards {@code query} (the raw inbound query string) to {@code host} and returns the upstream
     * response verbatim — body and status. HTTP error statuses (e.g. 429) are propagated, NOT thrown,
     * so the caller sees the real upstream status; only connection-level failures throw (and are then
     * retried / circuit-broken).
     */
    /** Upper bound on the forwarded query string — a bound against a truly abusive megabyte query,
     *  NOT a per-request cap. It must fit LEGITIMATE multi-location requests: the SEO country /
     *  countries grids batch up to ~200 coordinates into ONE Open-Meteo forecast call
     *  (latitude=…,…,… &longitude=…,…,…), which runs ~3–4 KB. The old 512 rejected any batch past
     *  ~35 cities with a 400, so France's 60-city grid fell back to the slow per-city MET Norway
     *  path and only the first chunk got temperatures. 8 KB (~570 coords) keeps a sane bound while
     *  letting the efficient single-request batch through (fewer upstream calls = better quota). */
    private static final int MAX_QUERY_LEN = 8192;

    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> fetch(Host host, String query) {
        return doFetch(host, query);
    }

    /**
     * Cached ERA5 archive passthrough. The climatology date ranges the SEO climate / best-time
     * pages request are FIXED and immutable, so a 7-day cache (see application.yml) keeps them warm
     * across ALL frontend replicas and survives frontend redeploys — the frontend's own in-memory
     * brief cache is per-replica and lost on restart, which is why a cold archive pull (~5–6 s each)
     * was showing up on every deploy. Keyed by the raw query; only 2xx bodies are cached (a 429/5xx
     * must not be pinned). Its own breaker and no retry — see the note on {@link #fetchArchive}. */
    /** An archive end_date older than this is treated as immutable ERA5 (safe to persist forever). */
    private static final long IMMUTABLE_BEFORE_DAYS = 30;
    private static final Pattern END_DATE = Pattern.compile("(?:^|&)end_date=(\\d{4}-\\d{2}-\\d{2})");

    /** The archive's OWN breaker (application.yml). Every other Open-Meteo call shares "open-meteo";
     *  the archive host fails in its own way — measured 14.09.2026: 10-s read timeouts from its tail
     *  latency and instant nginx 502 pages, neither of which the forecast host shows — so a bad hour
     *  on the archive must never open the breaker the site's forecasts run through. Deliberately NO
     *  {@code @Retry}: a ten-year pull that timed out is not re-sent (it would only hold a pooled
     *  connection for another full budget), and an upstream 502 is forwarded as a status, which the
     *  retry never sees anyway. The web caller negative-caches the place instead. */
    @Cacheable(cacheNames = "om-archive", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @CircuitBreaker(name = "open-meteo-archive")
    public ResponseEntity<String> fetchArchive(String query) {
        // #3 two-level cache: Caffeine L1 (this @Cacheable) → durable Postgres L2 → Open-Meteo. Only
        // IMMUTABLE ranges (end_date well in the past) are persisted; recent/incomplete ranges keep the
        // L1-only path since the reanalysis can still revise them.
        boolean immutable = upstreamCache != null && isImmutableArchive(query);
        return l2("archive", query, immutable, Host.ARCHIVE);
    }

    /**
     * #3 durable L2 read-through: on an immutable query, serve from Postgres if present; otherwise fetch
     * upstream and persist a 2xx body. Non-immutable queries pass straight through. The @Cacheable L1 on
     * the caller sits in front of this, so this only runs on an L1 miss. */
    private ResponseEntity<String> l2(String source, String query, boolean immutable, Host host) {
        String hash = immutable ? sha256(query) : null;
        if (immutable) {
            String cached = upstreamCache.get(source, hash);
            if (cached != null) {
                return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(cached);
            }
        }
        ResponseEntity<String> res = doFetch(host, query);
        if (immutable && res.getStatusCode().is2xxSuccessful() && res.getBody() != null) {
            upstreamCache.put(source, hash, res.getBody());
        }
        return res;
    }

    /** True when the query's end_date is old enough that the reanalysis/archive no longer revises it. */
    private static boolean isImmutableArchive(String query) {
        if (query == null) return false;
        Matcher m = END_DATE.matcher(query);
        if (!m.find()) return false;
        try {
            LocalDate end = LocalDate.parse(m.group(1));
            return end.isBefore(LocalDate.now(ZoneOffset.UTC).minusDays(IMMUTABLE_BEFORE_DAYS));
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** A flood query carrying forecast/past-day params is a live forecast (changes daily) → NOT immutable. */
    private static boolean hasForecastParams(String query) {
        return query != null && (query.contains("forecast_days") || query.contains("past_days"));
    }

    /** SHA-256 hex of the raw query — a short, btree-index-safe primary key for the L2 archive cache. */
    private static String sha256(String s) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(64);
            for (byte b : d) {
                sb.append(Character.forDigit((b >> 4) & 0xF, 16));
                sb.append(Character.forDigit(b & 0xF, 16));
            }
            return sb.toString();
        } catch (Exception e) {
            return Integer.toHexString(s.hashCode());
        }
    }

    /**
     * Cached Open-Meteo FORECAST passthrough. Unlike the archive this data changes, so a SHORT TTL
     * (application.yml). Its value is de-duping BURSTY cold renders — a crawler sweep, both frontend
     * replicas rendering the same city, or an ISR-revalidation storm — into one upstream call, which
     * spares Open-Meteo's easily-exhausted keyless daily quota and keeps the circuit breaker closed
     * so real traffic isn't pushed onto the slower MET Norway path. Keyed by the raw query (a single
     * coordinate OR a multi-location batch); only 2xx bodies cached. */
    @Cacheable(cacheNames = "om-forecast-pass", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    public ResponseEntity<String> fetchForecastPass(String query) {
        return doFetch(Host.FORECAST, query);
    }

    /**
     * Cached Open-Meteo AIR-QUALITY passthrough — the SOLE pollen source (CAMS Europe; MET Norway has
     * no pollen). Short TTL (data changes). De-dupes bursty pollen/AQI renders into one upstream call
     * so fewer requests hit the easily-throttled air-quality quota, whose 429s otherwise render an
     * empty "keine Pollendaten" page that ISR then caches. Keyed by the raw query; only 2xx cached. */
    @Cacheable(cacheNames = "om-air-pass", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-air")
    public ResponseEntity<String> fetchAirPass(String query) {
        return doFetch(Host.AIR_QUALITY, query);
    }

    /**
     * Cached + concurrency-capped ENSEMBLE passthrough (#4/#6). Ensemble members (the long-range
     * confidence cone, flood/river seasonal outlook) refresh only a few times a day, so a multi-hour
     * cache (om-ensemble) de-dupes the HEAVY responses across renders and both frontend replicas.
     * ensemble-api has NO customer-* host → a paid key can't lift its 429 ceiling, so a small
     * semaphore ({@link #HEAVY_GATE}) caps in-flight ensemble calls; on saturation it sheds with a
     * 503 (the client degrades) instead of piling threads onto the throttled upstream. Only 2xx cached. */
    @Cacheable(cacheNames = "om-ensemble", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-ensemble")
    public ResponseEntity<String> fetchEnsemble(String query) {
        boolean acquired;
        try {
            acquired = HEAVY_GATE.tryAcquire(6, java.util.concurrent.TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.status(503).body("{\"error\":\"interrupted\"}");
        }
        if (!acquired) {
            return ResponseEntity.status(503).body("{\"error\":\"ensemble_busy\"}");
        }
        try {
            return doFetch(Host.ENSEMBLE, query);
        } finally {
            HEAVY_GATE.release();
        }
    }

    /**
     * Cached MARINE passthrough (#4). Wave/marine data changes slowly, so a short TTL (om-marine)
     * de-dupes the bursty beach/surf renders into one upstream call — marine-api is easily throttled
     * (it showed 429s under the warm+crawl load). Only 2xx bodies cached. */
    @Cacheable(cacheNames = "om-marine", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-marine")
    public ResponseEntity<String> fetchMarine(String query) {
        return doFetch(Host.MARINE, query);
    }

    /**
     * Cached + concurrency-capped FLOOD (GloFAS river-discharge) passthrough (#4/#6/#3). GloFAS forecast
     * refreshes about once a day (L1 cache); flood-api has NO customer-* host, so it shares
     * {@link #HEAVY_GATE} and sheds with 503 on saturation. The HISTORICAL discharge queries (old
     * end_date, no forecast params) are IMMUTABLE and additionally persisted in the durable L2 so they
     * are fetched at most once ever (checked BEFORE the gate, so an L2 hit costs no permit). */
    @Cacheable(cacheNames = "om-flood", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-flood")
    public ResponseEntity<String> fetchFlood(String query) {
        boolean immutable = upstreamCache != null && isImmutableArchive(query) && !hasForecastParams(query);
        String hash = immutable ? sha256(query) : null;
        if (immutable) {
            String cached = upstreamCache.get("flood", hash);
            if (cached != null) {
                return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON).body(cached);
            }
        }
        boolean acquired;
        try {
            acquired = HEAVY_GATE.tryAcquire(6, java.util.concurrent.TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ResponseEntity.status(503).body("{\"error\":\"interrupted\"}");
        }
        if (!acquired) {
            return ResponseEntity.status(503).body("{\"error\":\"flood_busy\"}");
        }
        try {
            ResponseEntity<String> res = doFetch(Host.FLOOD, query);
            if (immutable && res.getStatusCode().is2xxSuccessful() && res.getBody() != null) {
                upstreamCache.put("flood", hash, res.getBody());
            }
            return res;
        } finally {
            HEAVY_GATE.release();
        }
    }

    /**
     * Cached CLIMATE (CMIP6 projection) passthrough (#4/#3). The multi-model climate projections are
     * FIXED per model release, so they are ALWAYS immutable — beyond the L1 TTL they are persisted in the
     * durable L2 (keyed "climate"), making each /climate-risk coordinate hit Open-Meteo at most once ever
     * and survive restarts. (The future end_date up to 2050 is NOT a reason to skip persistence.) */
    @Cacheable(cacheNames = "om-climate", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-climate")
    public ResponseEntity<String> fetchClimate(String query) {
        boolean immutable = upstreamCache != null && query != null && !query.isBlank();
        return l2("climate", query, immutable, Host.CLIMATE);
    }

    /**
     * Cached SATELLITE (archive) passthrough (#4). Short TTL — de-dupes bursty renders. Only 2xx cached. */
    @Cacheable(cacheNames = "om-satellite", key = "#query == null ? '' : #query",
            unless = "#result == null || !#result.getStatusCode().is2xxSuccessful()")
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo-satellite")
    public ResponseEntity<String> fetchSatellite(String query) {
        return doFetch(Host.SATELLITE, query);
    }

    /** Shared upstream GET — kept private (no self-invocation proxy loss): both the plain
     *  {@link #fetch} and the cached {@link #fetchArchive} call it after their own AOP wrappers. */
    private ResponseEntity<String> doFetch(Host host, String query) {
        if (query != null && query.length() > MAX_QUERY_LEN) {
            return ResponseEntity.badRequest().body("{\"error\":\"query_too_long\"}");
        }
        if (host.openMeteo && query != null
                && query.matches("(?i)(?:^|.*&)apikey(?:=.*)?(?:&.*|$)")) {
            return ResponseEntity.badRequest().body("{\"error\":\"reserved_parameter\"}");
        }
        AuthFailure failure = authFailures.get(host);
        if (failure != null) {
            if (failure.until() > System.currentTimeMillis()) return authUnavailable(failure);
            authFailures.remove(host, failure);
        }
        String base = host.openMeteo
                ? OpenMeteoUrls.endpoint(host.base, openMeteoApiKey)
                : host.base;
        String url = base + (query == null || query.isBlank() ? "" : "?" + query);
        if (host.openMeteo) url = OpenMeteoUrls.authenticate(url, openMeteoApiKey);
        // Build a concrete URI so RestClient does NOT treat a crafted '{' in the raw query as a
        // URI-template placeholder (that path threw a 500; the host itself stays fixed, so this
        // is not an SSRF, only input-hygiene + a clean 400 on malformed queries).
        final java.net.URI uri;
        try {
            uri = java.net.URI.create(url);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\":\"bad_query\"}");
        }
        try {
            ResponseEntity<String> response = http.get()
                    .uri(uri)
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { /* forward all statuses; do not throw */ })
                    .toEntity(String.class);
            int status = response.getStatusCode().value();
            String body = response.getBody();
            if (host.openMeteo && (status == 401 || status == 403 || (status == 400 && body != null
                    && INVALID_KEY.matcher(body.substring(0, Math.min(body.length(), 4096))).find()))) {
                AuthFailure rejected = new AuthFailure(System.currentTimeMillis() + 300_000, status);
                authFailures.put(host, rejected);
                log.warn("Upstream credentials rejected: family={}, status={}", host, status);
                return authUnavailable(rejected);
            }
            return response;
        } catch (RestClientException e) {
            throw new UpstreamException("upstream proxy failed: " + host);
        }
    }

    private ResponseEntity<String> authUnavailable(AuthFailure failure) {
        long seconds = Math.max(1, (failure.until() - System.currentTimeMillis() + 999) / 1000);
        return ResponseEntity.status(503).contentType(MediaType.APPLICATION_JSON)
                .header("Cache-Control", "no-store")
                .header("Retry-After", Long.toString(seconds))
                .header("X-Upstream-Failure", "configuration")
                .header("X-Upstream-Status", Integer.toString(failure.status()))
                .header("X-Circuit-Open", Long.toString(seconds))
                .body("{\"error\":\"upstream_configuration\"}");
    }

    /** MeteoAlarm legacy ATOM feed — the country slug is part of the path (no query). */
    @Retry(name = "upstream")
    @CircuitBreaker(name = "meteoalarm")
    public ResponseEntity<String> fetchMeteoalarm(String slug) {
        if (slug == null || !slug.matches("[a-z-]{2,40}")) {
            return ResponseEntity.notFound().build();
        }
        String url = "https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-" + slug;
        try {
            return http.get()
                    .uri(url)
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { })
                    .toEntity(String.class);
        } catch (RestClientException e) {
            throw new UpstreamException("meteoalarm proxy failed");
        }
    }

    /** Hostnames the allow-listed JSON passthrough ({@code /ext/data?url=}) may fetch: the keyless
     *  IP-geo providers and the national severe-weather authorities. A strict allow-list keeps the
     *  {@code ?url=} forwarder from ever becoming an open relay (no SSRF to arbitrary hosts). Suffix
     *  matches (`.dwd.de` etc.) cover the authorities' varying subdomains. */
    private static boolean extHostAllowed(String host) {
        if (host == null) return false;
        return host.equals("ipwho.is")                    // IP-geo
                || host.equals("ipapi.co")
                || host.equals("get.geojs.io")
                || host.equals("api.weather.gov")         // NWS (US)
                || host.endsWith(".dwd.de")               // DWD (DE)
                || host.endsWith(".weather.gc.ca")        // ECCC (CA)
                || host.endsWith(".jma.go.jp")            // JMA (JP)
                || host.equals("api.weather.bom.gov.au")  // BOM (AU)
                || host.equals("alerts.metservice.com")   // MetService (NZ)
                || host.equals("severeweather.wmo.int");  // WMO (global fallback)
    }

    /** Upper bound on the forwarded external URL. */
    private static final int MAX_EXT_URL_LEN = 2048;

    /**
     * Allow-listed JSON passthrough: forwards a FULL external URL (IP-geo provider or national
     * warning feed) and returns the response verbatim. Same SSRF-safe shape as {@link #fetchTile}
     * — validate one parsed URI and fetch that exact object; scheme+host allow-list enforced.
     *
     * <p>ONE BREAKER PER HOST ({@code ext-json:<host>}, thresholds copied from the {@code ext-json}
     * instance in application.yml) — measured 21.09.2026. A single {@code ext-json} breaker used to
     * gate all ten hosts, and it was OPEN 38,123 times on 20.09. and 10,678 times by 14:00 on 21.09.:
     * one slow warning feed (severeweather.wmo.int, 10 s timeouts) was enough to refuse the IP-geo
     * lookups of every visitor for 30 s at a time. /api/location then answered 502 in under 100 ms
     * without asking a single provider, because all three geo hosts were refused by the breaker of
     * a host they have nothing to do with — the same failure the Open-Meteo families were split for
     * on 18.09. The hosts are allow-listed, so the number of breakers is bounded.
     */
    @Retry(name = "upstream")
    public ResponseEntity<String> fetchExtJson(String url) {
        if (url == null || url.length() > MAX_EXT_URL_LEN) {
            return ResponseEntity.badRequest().body("{\"error\":\"bad_url\"}");
        }
        java.net.URI u;
        try {
            u = java.net.URI.create(url);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
        if (!"https".equalsIgnoreCase(u.getScheme()) || !extHostAllowed(u.getHost())) {
            return ResponseEntity.notFound().build();
        }
        final java.net.URI target = u;
        if (breakers == null) return fetchExtJsonNow(target);
        io.github.resilience4j.circuitbreaker.CircuitBreaker template = breakers.circuitBreaker("ext-json");
        return breakers.circuitBreaker(extBreakerName(target.getHost()), template.getCircuitBreakerConfig())
                .executeSupplier(() -> fetchExtJsonNow(target));
    }

    /** Breaker name for one allow-listed ext host — lower-cased so {@code DWD.de} and {@code dwd.de}
     *  share a window. Package-private for the test. */
    static String extBreakerName(String host) {
        return "ext-json:" + host.toLowerCase(java.util.Locale.ROOT);
    }

    private ResponseEntity<String> fetchExtJsonNow(java.net.URI u) {
        try {
            return http.get()
                    .uri(u)
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { })
                    .toEntity(String.class);
        } catch (RestClientException e) {
            throw new UpstreamException("ext proxy failed");
        }
    }

    /** Hostnames the tile proxy may stream from — map basemaps and flags. A strict host
     *  allow-list keeps the {@code ?url=} streamer from ever becoming an open relay (no SSRF
     *  to arbitrary hosts). No radar host: RainViewer forbids commercial use, and the rain
     *  radar (DWD, NOAA/NWS, ECCC/MSC, FMI) is served by the web origin's own validated proxy
     *  (web/src/lib/radar, /api/tiles/radar/…), which the mobile app calls too. */
    static boolean tileHostAllowed(String host) {
        if (host == null) return false;
        return host.endsWith(".basemaps.cartocdn.com")
                || host.equals("server.arcgisonline.com")
                || host.endsWith(".earthdata.nasa.gov")
                || host.equals("flagcdn.com");
    }

    /** Streams a single map tile from an allow-listed host, body + content type forwarded. */
    @Retry(name = "upstream")
    @CircuitBreaker(name = "ext-tile")
    public ResponseEntity<byte[]> fetchTile(String url) {
        java.net.URI u;
        try {
            u = java.net.URI.create(url);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
        if (!"https".equalsIgnoreCase(u.getScheme()) || !tileHostAllowed(u.getHost())) {
            return ResponseEntity.notFound().build();
        }
        try {
            return http.get()
                    // Fetch the VALIDATED URI object, not the raw string: validating one parse and
                    // fetching another is the classic SSRF-bypass shape. Passing the URI also skips
                    // RestClient's string-template expansion of any {..} in the value.
                    .uri(withCartoKey(u, cartoKey))
                    .retrieve()
                    .onStatus(status -> true, (req, res) -> { })
                    .toEntity(byte[].class);
        } catch (RestClientException e) {
            // Bewusst OHNE Adresse: die traegt bei Carto den Schluessel.
            throw new UpstreamException("tile proxy failed");
        }
    }

    /**
     * Haengt den CARTO-Schluessel an eine Basemap-Adresse ({@code ?key=…}, so dokumentiert auf
     * carto.com/basemaps/apikey). Seit CARTO den Schluessel verlangt, liefert jede Kachel ohne ihn
     * ein Bild mit dem Aufdruck "API KEY REQUIRED" — mit Status 200, also ohne dass ein Fehler
     * irgendwo auffaellt. Gemessen am 21.09.2026 auf weathervio.com: alle Grundkarten betroffen.
     *
     * Erst NACH der Host-Pruefung angewandt, auf das bereits validierte URI-Objekt; andere Hosts
     * und eine schon vorhandene Abfrage bleiben unberuehrt. Ohne Schluessel: unveraendert.
     */
    static java.net.URI withCartoKey(java.net.URI u, String key) {
        if (key == null || key.isBlank() || u.getHost() == null) return u;
        if (!u.getHost().endsWith(".basemaps.cartocdn.com") || u.getRawQuery() != null) return u;
        return java.net.URI.create(u.toString() + "?key="
                + java.net.URLEncoder.encode(key.trim(), StandardCharsets.UTF_8));
    }
}
