package com.weathervio.api.persistence;

import com.weathervio.api.dto.CityCursor;
import com.weathervio.api.dto.CityPage;
import com.weathervio.api.dto.CityParam;
import com.weathervio.api.dto.CountryAnchorDto;
import com.weathervio.api.dto.CountryCoverageDto;
import com.weathervio.api.dto.CountryDetailDto;
import com.weathervio.api.dto.PlaceDto;
import com.weathervio.api.dto.RegionRefDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * SQL access to the SEO place set (Postgres {@code places}/{@code countries}/{@code regions}/
 * {@code place_aliases}). Direct port of the hand-tuned queries in the Next.js
 * {@code web/src/lib/db/seo.ts} — same semantics: most-populous wins a same-name collision
 * (the loader marks non-primary same-(country,slug) rows {@code is_shadowed}), exonyms via
 * {@code place_aliases}, region disambiguation via {@code region_slug}.
 *
 * Raw SQL (JdbcTemplate), NOT JPA: the query set uses keyset pagination, window functions
 * and NOT-EXISTS dedup that an ORM would fight. Every method is READ-ONLY.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class PlaceRepository {

    private final JdbcTemplate jdbc;

    // name, country_code, latitude, longitude, population, region_slug, slug, is_shadowed,
    // timezone → PlaceDto. (placeCols() derives the aliased form from this, so both paths
    // stay in sync automatically.)
    /**
     * A place whose CANONICAL slug matches and that is at least this populous wins outright,
     * ahead of any alias candidate. Below it, slug and alias candidates simply compete on
     * population.
     *
     * Both halves are needed, and the measurement is the argument. Ranking slug and alias
     * candidates purely by population — the obvious fix — repaired the exonym cases but broke
     * others, because place_aliases holds plenty of loose or historical alternate names:
     * /weather/zaragoza started resolving to Tijuana, /weather/cancun to Changchun,
     * /weather/islamabad to Chattogram. Across the 3,049 places over 200k, that raised the
     * number failing to resolve to THEMSELVES from 48 to 95.
     *
     * An exact canonical-slug hit on a real city is simply stronger evidence than an alias,
     * which is what the original slug-first order got right. It only failed when the slug
     * belonged to a hamlet. This threshold keeps that strength where it is justified: with it,
     * the same measurement gives 48 — no regression against the old behaviour — while the
     * 10,092 exonym slugs still get fixed.
     *
     * 23.09.2026 — VON 100.000 AUF 20.000 GESENKT. Die Schwelle war richtig gedacht, aber zu hoch
     * angesetzt: zwischen 20.000 und 100.000 Einwohnern liegen 252 Orte, deren eigener Slug von
     * einem Alias auf eine ANDERE Stadt uebernommen wurde. Eine Zufallsstichprobe von 16 aus
     * diesem Band war ausnahmslos falsch — es sind durchweg eigenstaendige Staedte, nicht
     * Schreibvarianten:
     *
     *   /weather/united-states/milwaukie  Milwaukie, Oregon (20.830)  lieferte Milwaukee, Wisconsin
     *   /weather/india/bopal              Bopal (37.635)              lieferte Bhopal
     *   /weather/united-states/san-luis   San Luis (31.520)           lieferte St. Louis
     *   /weather/japan/hida               Hida (22.538)               lieferte Hita
     *   /weather/canada/cartierville      Cartierville (34.667)       lieferte Ahuntsic-Cartierville
     *
     * WARUM NICHT TIEFER. Unter 20.000 stehen die Aliase, fuer die diese Tabelle gebaut wurde:
     * `guanzhou` (6.978) → Guangzhou, `nagapur` (11.790) → Nagpur, `baroda` (18.437) → Vadodara
     * sind Umschriften und historische Namen, keine Verdraengung. Und ganz unten, unter 1.000,
     * liegen die Faelle aus dem Absatz oben — `moskva` (17 Einwohner) gegen Moskau, `perlin` (414)
     * gegen Berlin, `roma` (87) gegen Rom. Der Abstand zu 20.000 ist dort ein Faktor von ueber 20.
     *
     * DIE EICHKENNZAHL BLEIBT UNVERAENDERT. Dieselbe Messung wie oben, gegen die Produktionsdaten
     * simuliert: von 3.032 Orten ueber 200.000 Einwohnern loesen sich 27 nicht auf sich selbst auf
     * — bei 100.000, bei 20.000 UND bei 5.000 exakt dieselben 27. Das Absenken kann diese Zahl
     * nicht verschlechtern, denn prio 1 fuegt nur Treffer des eigenen Slugs hinzu, und eine grosse
     * Stadt besitzt ihren Slug ohnehin.
     */
    private static final int SLUG_TRUMPS_ALIAS_POP = 20_000;

    private static final String COLS =
            "name, country_code, latitude, longitude, population, region_slug, slug, is_shadowed,"
            + " timezone, feature_code";

    private static final RowMapper<PlaceDto> PLACE = (rs, i) -> {
        String region = rs.getString("region_slug");
        return new PlaceDto(
                rs.getString("name"),
                rs.getString("country_code"),
                rs.getDouble("latitude"),
                rs.getDouble("longitude"),
                rs.getLong("population"),
                (region == null || region.isEmpty()) ? null : region,
                rs.getString("slug"),
                rs.getBoolean("is_shadowed"),
                emptyToNull(rs.getString("timezone")),
                emptyToNull(rs.getString("feature_code")),
                null,   // regionName — populated only by SeoService on the /resolve path
                null);  // regionHubIndexable — idem
    };

    // Radians-per-degree + great-circle distance (mirrors db/seo.ts haversine) for the
    // in-JVM re-ranking of a bbox candidate window.
    private static final double DEG = Math.PI / 180;

    static double haversine(double aLat, double aLon, double bLat, double bLon) {
        double dLat = (bLat - aLat) * DEG;
        double dLon = (bLon - aLon) * DEG;
        double s = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(aLat * DEG) * Math.cos(bLat * DEG) * Math.pow(Math.sin(dLon / 2), 2);
        return 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
    }

    // Common short-form country aliases → ISO code (mirror web/src/lib/db/seo.ts).
    //
    // The `countries` table indexes ~30 countries under a different English name than the SITE
    // uses. The site's form is Intl-derived ("turkiye", "cote-divoire", "myanmar-burma"); the
    // store's is the gazetteer's ("turkey", "ivory-coast", "myanmar"). Every URL the site emits
    // carries the Intl form — the sitemap route runs each path through canonicalCountryPath() —
    // so every endpoint here that resolves a country BY SLUG had a blind spot for exactly those
    // countries.
    //
    // WHERE IT SHOWED, measured 2026-08-31: /region answered `turkey/tokat-province` and refused
    // `turkiye/tokat-province`. Of the 2.039 region-hub URLs in the sitemap, 124 carry a rewritten
    // country across 18 countries; of the 121 that canonicalised somewhere else, the 57 that
    // survived a frontend-side precedence fix were 57/57 rewritten countries and the 64 it
    // repaired were 0/64. For each of those regions the hub had NO reachable URL: the advertised
    // /weather/turkiye/tokat-province fell through to a loose city match and canonicalised onto
    // /weather/turkiye/tokat, which is the CITY Tokat, not the province.
    //
    // Fixing it HERE rather than only in the caller is the point: the asymmetry is a property of
    // this lookup, so it would have waited in every other consumer of countryCodeForSlug —
    // resolveCountryCity, the region lists, anything added later. The frontend keeps its own
    // retry as a belt-and-braces measure (lib/db/seo.ts), which also covers an api that has not
    // been redeployed yet.
    //
    // Generated from the same source the frontend derives its table from: for every row of
    // COUNTRIES_STATIC where countrySlugFromCode(cc) differs from the store slug. Keep it that
    // way — hand-adding one entry is how the two lists start to drift.
    private static final Map<String, String> COUNTRY_ALIASES = Map.ofEntries(
            Map.entry("usa", "US"), Map.entry("us", "US"), Map.entry("uk", "GB"),
            Map.entry("uae", "AE"), Map.entry("south-korea", "KR"), Map.entry("north-korea", "KP"),
            Map.entry("russia", "RU"), Map.entry("czechia", "CZ"), Map.entry("czech-republic", "CZ"),
            // ── Intl-canonical forms the site links, which the store indexes differently ──
            Map.entry("antigua-barbuda", "AG"),
            Map.entry("bosnia-herzegovina", "BA"),
            Map.entry("cape-verde", "CV"),
            Map.entry("caribbean-netherlands", "BQ"),
            Map.entry("cocos-keeling-islands", "CC"),
            Map.entry("congo-brazzaville", "CG"),
            Map.entry("congo-kinshasa", "CD"),
            Map.entry("cote-divoire", "CI"),
            Map.entry("hong-kong-sar-china", "HK"),
            Map.entry("macao-sar-china", "MO"),
            Map.entry("myanmar-burma", "MM"),
            Map.entry("netherlands", "NL"),
            Map.entry("palestinian-territories", "PS"),
            Map.entry("pitcairn-islands", "PN"),
            Map.entry("sao-tome-principe", "ST"),
            Map.entry("south-georgia-south-sandwich-islands", "GS"),
            Map.entry("st-barthelemy", "BL"),
            Map.entry("st-helena", "SH"),
            Map.entry("st-kitts-nevis", "KN"),
            Map.entry("st-lucia", "LC"),
            Map.entry("st-martin", "MF"),
            Map.entry("st-pierre-miquelon", "PM"),
            Map.entry("st-vincent-grenadines", "VC"),
            Map.entry("svalbard-jan-mayen", "SJ"),
            Map.entry("trinidad-tobago", "TT"),
            Map.entry("turkiye", "TR"),
            Map.entry("turks-caicos-islands", "TC"),
            Map.entry("us-outlying-islands", "UM"),
            Map.entry("vatican-city", "VA"),
            Map.entry("wallis-futuna", "WF"));

    // country slug → ISO code, cached once per process (~252 rows + aliases). Loaded lazily;
    // a failed load is NOT cached (the DB may be transiently down at first touch).
    private volatile Map<String, String> ccBySlug;

    private Map<String, String> ccBySlug() {
        Map<String, String> m = ccBySlug;
        if (m != null) return m;
        Map<String, String> loaded = new ConcurrentHashMap<>();
        jdbc.query("SELECT slug, code FROM countries",
                (rs) -> { loaded.put(rs.getString("slug"), rs.getString("code")); });
        loaded.putAll(COUNTRY_ALIASES);
        ccBySlug = loaded;
        return loaded;
    }

    /** country slug ('germany', 'usa') → ISO code ('DE', 'US'), or empty. */
    public Optional<String> countryCodeForSlug(String slug) {
        return Optional.ofNullable(ccBySlug().get(slug));
    }

    /**
     * Resolve a bare slug: exonyms (place_aliases) compete WITH the canonical slug rather than
     * being a fallback consulted only when the slug found nothing — subject to
     * {@link #SLUG_TRUMPS_ALIAS_POP}, which keeps a real city's own slug ahead of any alias.
     *
     * The alias table MUST be part of the same ranking, not a second attempt after the direct
     * slug lookup. Trying `slug` first and only consulting aliases when it returned NOTHING
     * meant any village whose canonical slug happened to match beat a city reachable only via
     * its exonym — the comparison never happened, because a non-empty first result ended it.
     *
     * That is not a corner case: canonical slugs are largely English/transliterated, so most
     * non-English names ARE aliases. Measured on production before this fix, 11 of 20 German
     * exonyms resolved to the wrong country — /de/weather/moskau served "Moskau, Deutschland"
     * (a German hamlet outranking Moscow), /de/weather/wien served "Wien, Deutschland",
     * es/weather/roma served "Roma, Lesotho". English was largely unaffected precisely because
     * its names tend to be the canonical slug.
     *
     * NULLS LAST is deliberate: `population DESC` puts NULLs FIRST in Postgres, so a row with
     * an unknown population would otherwise outrank every real city.
     */
    public Optional<PlaceDto> resolveBareSlug(String slug) {
        List<PlaceDto> rows = jdbc.query(
                "SELECT " + COLS + " FROM ("
                        + "SELECT " + COLS + ", 1 AS prio, id FROM places WHERE slug = ? AND population >= " + SLUG_TRUMPS_ALIAS_POP
                        + " UNION ALL "
                        + "SELECT " + COLS + ", 2 AS prio, id FROM places WHERE slug = ?"
                        + " UNION ALL "
                        + "SELECT " + placeCols("p") + ", 2 AS prio, p.id FROM place_aliases a"
                        + " JOIN places p ON p.id = a.place_id WHERE a.alias_slug = ?"
                        + ") c ORDER BY prio, population DESC NULLS LAST, " + SEAT_TIEBREAK + " LIMIT 1",
                PLACE, slug, slug, slug);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    /**
     * Der Stichentscheid, wenn `population DESC` nichts entscheidet — und das ist kein Randfall.
     *
     * GeoNames fuehrt fuer 12.048 Verwaltungssitze GAR KEINE Einwohnerzahl. Teilt sich so ein Sitz
     * seinen Slug mit einem gleichnamigen Stadtteil, der ebenfalls auf null steht, dann ist
     * `ORDER BY population DESC` ein Gleichstand — und Postgres liefert eine BELIEBIGE der Zeilen.
     * Der Resolver war an dieser Stelle nicht deterministisch.
     *
     * Gemessen am 06.09.2026: 223 Sitemap-URLs haben diese Form (alle Zeilen ohne Einwohnerzahl,
     * mindestens eine kein Sitz), und bei NEUN davon griff der Resolver zum Stadtteil. Ergebnis
     * war jedes Mal derselbe Widerspruch: die Sitemap bewarb die URL ueber die Sitz-Zeile — ihr
     * DEDUP zaehlt nur BERECHTIGTE Zeilen —, waehrend die Seite die Stadtteil-Zeile rendert und
     * darum `noindex` traegt. Betroffen waren u. a. /weather/turkiye/altinordu (Sitz des Kreises
     * Ordu), /weather/spain/urretxu, /weather/poland/kozielice und /weather/vietnam/dak-ha.
     *
     * Die Reihenfolge ist bewusst NACH der Einwohnerzahl: wo es eine gibt, bleibt sie das Signal,
     * und keine Seite wechselt ihren Ort. Der Sitz entscheidet nur den Gleichstand — genau das,
     * was ELIGIBLE_P auf der Sitemap-Seite ohnehin schon tut.
     *
     * DANACH DIE HERKUNFT, und die Reihenfolge dieser beiden Stufen ist gemessen, nicht geraten:
     * 198.590 der 244.295 mehrdeutigen Slugs haben einen Gleichstand an der Spitze, und in 33.707
     * davon stehen OSM- und GeoNames-Zeilen nebeneinander. OSM-Zeilen tragen NEGATIVE ids — ein
     * blosses `ORDER BY id` haette also systematisch die OSM-Zeile gewaehlt, ausgerechnet die
     * Quelle mit dem dokumentierten Laender-Fehlzuordnungsproblem. `(id > 0) DESC` bevorzugt
     * GeoNames, `id` macht den Rest eindeutig.
     *
     * Ohne diese letzte Stufe war die Sortierung UNTERBESTIMMT: bei Gleichstand entschied der
     * Ausfuehrungsplan, nicht eine Regel. Dieselbe URL konnte je nach Plan einen anderen Ort
     * liefern, und keine Ratsche haette das je gefangen.
     */
    private static final String SEAT_TIEBREAK =
            "(feature_code IN ('PPLC','PPLA','PPLA2','PPLA3','PPLG')) DESC, (id > 0) DESC, id";

    /** Resolve country/city (+ optional region) → a place. Mirrors resolveCountryCity. */
    public Optional<PlaceDto> resolveCountryCity(String countrySlug, String citySlug, String regionSlug) {
        Optional<String> cc = countryCodeForSlug(countrySlug);
        if (cc.isEmpty()) return Optional.empty();
        if (regionSlug != null && !regionSlug.isEmpty()) {
            // Auch hier NULLS LAST und der Stichentscheid: (Land, Slug, Region) ist NICHT eindeutig,
            // und `population DESC` allein stellt in Postgres eine unbekannte Einwohnerzahl VOR
            // jede echte Stadt — dieselbe Falle, die weiter unten fuer die anderen Zweige schon
            // ausgeschrieben steht. Ohne den Stichentscheid entschiede auch hier der Plan.
            List<PlaceDto> r = jdbc.query(
                    "SELECT " + COLS + " FROM places WHERE country_code = ? AND slug = ? AND region_slug = ?"
                            + " ORDER BY population DESC NULLS LAST, " + SEAT_TIEBREAK + " LIMIT 1",
                    PLACE, cc.get(), citySlug, regionSlug);
            if (!r.isEmpty()) return Optional.of(r.get(0));
        }
        // Same rule as resolveBareSlug, scoped to the country: a sufficiently populous exact
        // slug wins outright, otherwise slug and alias candidates compete on population.
        // Collisions are rarer inside one country, but a village still outranked a city that
        // was only reachable through its exonym there.
        List<PlaceDto> rows = jdbc.query(
                "SELECT " + COLS + " FROM ("
                        + "SELECT " + COLS + ", 1 AS prio, id FROM places"
                        + " WHERE country_code = ? AND slug = ? AND population >= " + SLUG_TRUMPS_ALIAS_POP
                        + " UNION ALL "
                        + "SELECT " + COLS + ", 2 AS prio, id FROM places WHERE country_code = ? AND slug = ?"
                        + " UNION ALL "
                        + "SELECT " + placeCols("p") + ", 2 AS prio, p.id FROM place_aliases a"
                        + " JOIN places p ON p.id = a.place_id WHERE a.country_code = ? AND a.alias_slug = ?"
                        + ") c ORDER BY prio, population DESC NULLS LAST, " + SEAT_TIEBREAK + " LIMIT 1",
                PLACE, cc.get(), citySlug, cc.get(), citySlug, cc.get(), citySlug);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0));
    }

    /** Top-N most-populous places worldwide (pop-desc). Mirrors topWorldCities. */
    public List<PlaceDto> topWorldCities(int n) {
        return jdbc.query("SELECT " + COLS + " FROM places ORDER BY population DESC LIMIT ?", PLACE, n);
    }

    /** Top-N most-populous places of a country (pop-desc). Mirrors topCitiesOf. */
    public List<PlaceDto> topCitiesOf(String countryCode, int n) {
        return jdbc.query(
                "SELECT " + COLS + " FROM places WHERE country_code = ? ORDER BY population DESC LIMIT ?",
                PLACE, countryCode, n);
    }

    // ── country metadata (code → English name + canonical slug) ──────────────────
    // countries.name/slug are the authoritative English name + slugify(name) — verified
    // identical to the front-end's Intl.DisplayNames('en') + slugify. Cached once (~252 rows).
    private volatile Map<String, String[]> countryByCode; // code → [name, slug]

    private Map<String, String[]> countryByCode() {
        Map<String, String[]> m = countryByCode;
        if (m != null) return m;
        Map<String, String[]> loaded = new ConcurrentHashMap<>();
        jdbc.query("SELECT code, name, slug FROM countries", (rs) -> {
            String code = rs.getString("code");
            if (code != null) loaded.put(code, new String[]{rs.getString("name"), rs.getString("slug")});
        });
        countryByCode = loaded;
        return loaded;
    }

    /** English display name for an ISO-2 code (countries.name), or the code itself. */
    public String countryName(String cc) {
        String[] a = countryByCode().get(cc);
        return (a != null && a[0] != null && !a[0].isEmpty()) ? a[0] : cc;
    }

    /** Canonical country slug for an ISO-2 code (countries.slug), or empty. */
    public Optional<String> countrySlug(String cc) {
        String[] a = countryByCode().get(cc);
        return (a != null && a[1] != null && !a[1].isEmpty()) ? Optional.of(a[1]) : Optional.empty();
    }

    /** Distinct canonical country slugs that have ≥1 place (sitemap + SSG). Mirrors allCountrySlugs. */
    public List<String> allCountrySlugs() {
        return jdbc.query(
                "SELECT DISTINCT c.slug FROM places p JOIN countries c ON c.code = p.country_code"
                        + " WHERE c.slug IS NOT NULL AND c.slug <> '' ORDER BY c.slug",
                (rs, i) -> rs.getString(1));
    }

    /** Every country as {slug,name,cc,lat,lon} (coords = its most-populous place), name-sorted.
     *  Mirrors allCountriesDetailed.
     *
     *  <p>Driven from the ~250-row {@code countries} table with a LATERAL top-1 lookup per country,
     *  NOT a {@code DISTINCT ON} over the 7.4M-row places table. The old form merge-joined + sorted
     *  every place (external-sorted ~60 MB to disk → ~14 s); this does ~250 index probes on
     *  {@code places_cc_pop (country_code, population DESC)} → ~10 ms. A country with no places is
     *  dropped by the inner LATERAL join, matching the old places-driven semantics. */
    public List<CountryDetailDto> allCountriesDetailed() {
        List<CountryDetailDto> rows = jdbc.query(
                "SELECT c.slug, c.name, c.code AS country_code, p.latitude, p.longitude"
                        + " FROM countries c"
                        + " JOIN LATERAL ("
                        + "   SELECT latitude, longitude FROM places"
                        + "   WHERE country_code = c.code ORDER BY population DESC LIMIT 1"
                        + " ) p ON true"
                        + " ORDER BY c.name",
                (rs, i) -> new CountryDetailDto(
                        rs.getString("slug"), rs.getString("name"), rs.getString("country_code"),
                        rs.getDouble("latitude"), rs.getDouble("longitude")));
        // Re-sort in the JVM with case-insensitive, null-last ordering (SQL ORDER BY c.name is a
        // fast first pass but collates differently); keeps the exact prior output order.
        rows = new ArrayList<>(rows);
        rows.sort(Comparator.comparing(CountryDetailDto::name, Comparator.nullsLast(String::compareToIgnoreCase)));
        return rows;
    }

    /** Distinct-place count per country ({@code count(DISTINCT slug)}) for the WHOLE set in ONE
     *  query — the /cities directory needs every country's coverage; a per-country round-trip
     *  would be ~200 queries. Mirrors cityCountOf applied across all countries. */
    public Map<String, Integer> cityCountsAll() {
        Map<String, Integer> m = new ConcurrentHashMap<>();
        jdbc.query("SELECT country_code, count(DISTINCT slug) AS n FROM places GROUP BY country_code",
                (rs) -> {
                    String cc = rs.getString("country_code");
                    if (cc != null) m.put(cc, rs.getInt("n"));
                });
        return m;
    }

    /** Distinct-place count for one country. Mirrors cityCountOf. */
    public int cityCountOf(String countryCode) {
        Integer n = jdbc.queryForObject(
                "SELECT count(DISTINCT slug) FROM places WHERE country_code = ?", Integer.class, countryCode);
        return n == null ? 0 : n;
    }

    /** Admin1 regions of a country that have ≥1 place, name-sorted, top-N. Mirrors regionsOf. */
    public List<RegionRefDto> regionsOf(String countryCode, int n) {
        return jdbc.query(
                "SELECT DISTINCT r.slug, r.name FROM places p"
                        + " JOIN regions r ON r.country_code = p.country_code AND r.slug = p.region_slug"
                        + " WHERE p.country_code = ? AND p.region_slug <> '' ORDER BY r.name LIMIT ?",
                (rs, i) -> new RegionRefDto(rs.getString("slug"), rs.getString("name")),
                countryCode, n);
    }

    /** Top-N most-populous places of an admin1 region. Mirrors citiesInRegion. */
    public List<PlaceDto> citiesInRegion(String countryCode, String regionSlug, int n) {
        return jdbc.query(
                "SELECT " + COLS + " FROM places WHERE country_code = ? AND region_slug = ?"
                        + " ORDER BY population DESC LIMIT ?",
                PLACE, countryCode, regionSlug, n);
    }

    /** Region display name IF the region exists AND has ≥1 place — else empty (the hub 404s).
     *  Mirrors resolveRegion's existence gate. */
    public Optional<String> regionNameIfHasPlaces(String countryCode, String regionSlug) {
        List<String> rows = jdbc.query(
                "SELECT r.name FROM regions r WHERE r.country_code = ? AND r.slug = ?"
                        + " AND EXISTS (SELECT 1 FROM places p WHERE p.country_code = ? AND p.region_slug = ?) LIMIT 1",
                (rs, i) -> rs.getString(1), countryCode, regionSlug, countryCode, regionSlug);
        return rows.isEmpty() ? Optional.empty() : Optional.of(rows.get(0) == null ? "" : rows.get(0));
    }

    /** English admin1 display name for a region slug, or the slug as fallback. Mirrors regionDisplayName. */
    public String regionDisplayName(String countryCode, String regionSlug) {
        List<String> rows = jdbc.query(
                "SELECT name FROM regions WHERE country_code = ? AND slug = ? LIMIT 1",
                (rs, i) -> rs.getString(1), countryCode, regionSlug);
        String name = rows.isEmpty() ? null : rows.get(0);
        return (name == null || name.isEmpty()) ? regionSlug : name;
    }

    /** Region display name + whether its hub is INDEXABLE, in ONE round-trip — the exact gate of
     *  {@link #regionHubPaths} (≥ minCities places AND no same-slug city collision). Feeds the
     *  city → region breadcrumb: link the hub only when indexable, so we never point at a
     *  noindex/unreachable region. {@code name} is null if the region is absent from `regions`. */
    public RegionHubInfo regionHubInfo(String countryCode, String regionSlug, int minCities) {
        return jdbc.queryForObject(
                "SELECT (SELECT r.name FROM regions r WHERE r.country_code = ? AND r.slug = ? LIMIT 1) AS region_name,"
                        // Counts only up to minCities: the caller asks "at least N?", not "how many?".
                        // The full count(*) ran on EVERY /places/resolve and walked the whole region
                        // (tens of thousands of rows for a big admin1) while holding a pool connection
                        // (21.09.2026, pool exhaustion).
                        + " (SELECT count(*) FROM (SELECT 1 FROM places pc WHERE pc.country_code = ? AND pc.region_slug = ?"
                        + " LIMIT ?) capped) AS city_count,"
                        + " EXISTS (SELECT 1 FROM places px WHERE px.country_code = ? AND px.slug = ?) AS slug_collision",
                (rs, i) -> {
                    String name = rs.getString("region_name");
                    boolean indexable = rs.getLong("city_count") >= minCities && !rs.getBoolean("slug_collision");
                    return new RegionHubInfo((name == null || name.isEmpty()) ? null : name, indexable);
                },
                countryCode, regionSlug, countryCode, regionSlug, Math.max(1, minCities), countryCode, regionSlug);
    }

    /** {@link #regionHubInfo} result: admin1 display name (nullable) + region-hub indexability. */
    public record RegionHubInfo(String name, boolean indexable) {}

    // ── Geo proximity (internal linking) ─────────────────────────────────────────
    // A cos-lat-corrected bbox window (widened once if sparse) fetched via the places_lat_lon
    // index, then haversine-ranked in the JVM. Direct port of db/seo.ts nearbyCities /
    // nearestCityToCoord / nearestNamedPlace.

    /** Nearest OTHER places to a coordinate (excluding the same NAME), haversine-ranked. */
    public List<PlaceDto> nearbyCities(double lat, double lon, String excludeName, int n) {
        return nearbyCities(lat, lon, excludeName, n, 0);
    }

    /**
     * Nearest OTHER places, optionally restricted to those of at least {@code minPop} inhabitants.
     *
     * <p>WHY THE FLOOR EXISTS. Plain distance ordering is useless for internal linking inside a big
     * city: the 100 places nearest Florence are all its own quarters — Centro Storico, Oltrarno,
     * San Frediano, Campo di Marte — every one stored with population 0. The caller then filters
     * them out (they render noindex), keeps fewer than its three-link floor and emits NOTHING,
     * while Prato (195k) and Pistoia (90k) sit 20 km away, fully indexable, and never appear in the
     * first hundred rows. Pushing the floor into SQL makes the query answer the question the caller
     * actually asks — "nearest places worth linking" — instead of "nearest rows".
     *
     * <p>The radius ladder widens for the same reason: with a floor, the tight box can legitimately
     * come back empty (a small town has no 50k neighbour within ~1.6°), so a third, wider step is
     * tried before giving up.
     */
    public List<PlaceDto> nearbyCities(double lat, double lon, String excludeName, int n, int minPop) {
        double cosLat = Math.max(0.05, Math.cos(lat * DEG));
        double[] ladder = minPop > 0 ? new double[]{1.6, 5, 12} : new double[]{1.6, 5};
        for (double d : ladder) {
            List<PlaceDto> rows = jdbc.query(
                    "SELECT " + COLS + " FROM places"
                            + " WHERE latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ? AND name <> ?"
                            + " AND COALESCE(population, 0) >= ?"
                            + " ORDER BY (latitude - ?) ^ 2 + ((longitude - ?) * ?) ^ 2 ASC LIMIT 300",
                    PLACE, lat - d, lat + d, lon - d / cosLat, lon + d / cosLat,
                    excludeName == null ? "" : excludeName, minPop, lat, lon, cosLat);
            if (rows.size() >= n || d == ladder[ladder.length - 1]) {
                return rows.stream()
                        .sorted(Comparator.comparingDouble(b -> haversine(lat, lon, b.lat(), b.lon())))
                        .limit(n).toList();
            }
        }
        return List.of();
    }

    /** The single nearest place to arbitrary coordinates. Mirrors nearestCityToCoord. */
    public Optional<PlaceDto> nearestCityToCoord(double lat, double lon) {
        double cosLat = Math.max(0.05, Math.cos(lat * DEG));
        for (double d : new double[]{1.2, 6}) {
            List<PlaceDto> rows = jdbc.query(
                    "SELECT " + COLS + " FROM places"
                            + " WHERE latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?"
                            + " ORDER BY (latitude - ?) ^ 2 + ((longitude - ?) * ?) ^ 2 ASC LIMIT 60",
                    PLACE, lat - d, lat + d, lon - d / cosLat, lon + d / cosLat, lat, lon, cosLat);
            if (!rows.isEmpty()) {
                return rows.stream().min(Comparator.comparingDouble(b -> haversine(lat, lon, b.lat(), b.lon())));
            }
        }
        return Optional.empty();
    }

    /** Nearest REAL town/city (population ≥ 1000 AND admin1-tagged) to a coordinate — skips the
     *  micro districts that sit closer than the city centre. Mirrors nearestNamedPlace. */
    public Optional<PlaceDto> nearestNamedPlace(double lat, double lon) {
        double cosLat = Math.max(0.05, Math.cos(lat * DEG));
        for (double d : new double[]{0.25, 1.0, 3.0}) {
            List<PlaceDto> rows = jdbc.query(
                    "SELECT " + COLS + " FROM places"
                            + " WHERE latitude BETWEEN ? AND ? AND longitude BETWEEN ? AND ?"
                            + " AND region_slug IS NOT NULL AND population >= 1000"
                            + " ORDER BY (latitude - ?) ^ 2 + ((longitude - ?) * ?) ^ 2 ASC LIMIT 30",
                    PLACE, lat - d, lat + d, lon - d / cosLat, lon + d / cosLat, lat, lon, cosLat);
            if (!rows.isEmpty()) {
                return rows.stream().min(Comparator.comparingDouble(b -> haversine(lat, lon, b.lat(), b.lon())));
            }
        }
        return Optional.empty();
    }

    // ── Sitemap path generators ──────────────────────────────────────────────────
    // Paths are assembled IN SQL ('/weather/' || c.slug || '/' || p.slug) — c.slug is the
    // canonical country slug (== the front-end's countrySlugFromCode), verified equal. All
    // streams are keyed off the places_indexable / places_pop partial indexes.

    // Sitemap / index eligibility. A place earns an entry when it clears the population floor OR
    // is the SEAT of an administrative division. GeoNames records no population at all for 12,048
    // district capitals, so a size-only rule silently kept every one of them out of the sitemap and
    // out of the index — although their pages carry the same full forecast as any other city. The
    // parameter count is unchanged (still one `?`), so every caller passes the floor exactly as
    // before. Mirrors cityIsIndexable / isAdminSeat on the web side.
    // PPLG ("seat of government of a political entity") nachgetragen 27.09.2026 — vollstaendig
    // ausgezaehlt im ganzen Gazetteer: NEUN Zeilen weltweit, fuenf davon unter 20.000 Einwohnern,
    // zwei davon echte Regierungssitze (Brades/MS, Lobamba/SZ). Begruendung und Zahlen stehen an
    // ADMIN_SEAT_CODES in web/src/lib/seo/place-format.ts; die Liste steht AUCH zweimal in
    // web/db/schema.sql als Teilindex-Praedikat, und ein Teilindex, der die Codeliste der Abfrage
    // nicht mehr umfasst, ist fuer den Planer unbenutzbar (Sitemap-Zaehler 0,16 s -> 3,6 s).
    private static final String ADMIN_SEATS = "('PPLC','PPLA','PPLA2','PPLA3','PPLG')";
    private static final String ELIGIBLE_P =
            "(p.population >= ? OR p.feature_code IN " + ADMIN_SEATS + ")";
    private static final String ELIGIBLE_P2 =
            "(p2.population >= ? OR p2.feature_code IN " + ADMIN_SEATS + ")";
    private static final String ELIGIBLE =
            "(population >= ? OR feature_code IN " + ADMIN_SEATS + ")";

    // The dedupe predicate shared by count / keyset / boundaries: keep only the lowest-id
    // primary row of each (country_code, slug) group at/above the floor — so the three agree.
    private static final String DEDUP =
            " AND NOT EXISTS (SELECT 1 FROM places p2 WHERE p2.country_code = p.country_code"
                    + " AND p2.slug = p.slug AND NOT p2.is_shadowed AND " + ELIGIBLE_P2 + " AND p2.id < p.id)";

    /**
     * Positional district labels that are not place names. Mirrors robots.ts
     * (GENERIC_DISTRICT_SLUGS + BARE_DISTRICT_RE + the PPLX requirement) — the page-level gate
     * these rows already fail.
     *
     * Why the SITEMAP has to know a rule the PAGE already applies: the page answers `noindex` and
     * the sitemap kept advertising the URL anyway. Measured 06.09.2026 by fetching every one of
     * them: 504 sitemap URLs carry such a slug, 478 answer `noindex`. They are the largest single
     * class of "Submitted URL marked noindex" the property can produce, and they are entirely
     * predictable from two columns — which is what makes them the sitemap's business and not the
     * data's. (Contrast the projection-dependent gates, which genuinely cannot be predicted; see
     * lib/seo/sitemap-gate.ts on that split.)
     *
     * PPLX is load-bearing in BOTH directions. Without it "Ciudad Vieja" (a real Guatemalan town),
     * "Old Town" (Maine) and "Nordstadt" (Germany) would be dropped — all three verified indexable
     * in the same sweep. With it, Manhattan-style sections keep their pages because the NAME list
     * stays short and explicit.
     */
    private static final String DISTRICT_NAMES =
            "('innenstadt','altstadt','stadtmitte','zentrum','nordstadt','sudstadt','weststadt',"
            + "'oststadt','neustadt-nord','neustadt-sud','downtown','city-centre','old-town',"
            + "'centre-ville','vieille-ville','centro-storico','ciudad-vieja')";
    private static final String DISTRICT_ORDINAL_RE =
            "^(\\d+(e|er|a|o)?-)?(arrondissement|stadtbezirk|bezirk|ortsbezirk|municipio|distrito|"
            + "distrikt|sector|district|circoscrizione|quartier)(-\\d+)?$";
    private static final String NOT_DISTRICT_P =
            " AND NOT (p.feature_code = 'PPLX' AND (p.slug IN " + DISTRICT_NAMES
                    + " OR p.slug ~ '" + DISTRICT_ORDINAL_RE + "'))";

    /**
     * Does the two-level URL built from this row lead BACK to this row?
     *
     * A sitemap entry is a promise that the URL is the canonical address of the page behind it.
     * `'/weather/' || c.slug || '/' || p.slug` is assembled from the row and never checked against
     * the lookup that will actually serve it — and {@link #resolveCountryCity} does not rank rows
     * the way this query does. Its order is `prio, population DESC`, where prio 1 is an exact slug
     * hit on a place of at least {@link #SLUG_TRUMPS_ALIAS_POP} and prio 2 is every remaining exact
     * slug hit TOGETHER WITH every {@code place_aliases} hit. So a small place whose canonical slug
     * happens to be a bigger place's alternate name loses its own URL.
     *
     * Measured live 06.09.2026 — each of these is a sitemap entry serving a different city:
     *
     *     /weather/yemen/sah              → Sanaa
     *     /weather/united-states/linn     → Lynn
     *     /weather/peru/huancaya          → Huancayo
     *     /weather/united-states/old-town → Las Vegas
     *     /weather/china/rongcheng        → Jieyang
     *
     * ~0.7% of the corpus, and each one hands whatever the advertised URL earns to a city that
     * never asked for it. The alias ranking itself is right and stays (removing it broke 10,092
     * exonym slugs — see SLUG_TRUMPS_ALIAS_POP); what is wrong is ADVERTISING the loser's URL.
     *
     * The loser is not orphaned by this. Its region-qualified URL
     * `/weather/<country>/<region>/<slug>` resolves to it directly (resolveCountryCity queries
     * region_slug FIRST) and canonical-city-path.ts already keeps that form as the canonical
     * precisely when the short one resolves elsewhere. Whether it is also LISTED is the separate
     * shadowed-twin question, which has its own population floor.
     *
     * Faithful to the ranking above, a row keeps its URL when no strictly more populous candidate
     * exists — same-slug first (that covers a shadowed twin outranking its primary), then aliases,
     * which prio 1 makes irrelevant at or above the threshold.
     */
    private static final String OWNS_BARE_URL_P =
            " AND NOT EXISTS (SELECT 1 FROM places q WHERE q.country_code = p.country_code"
                    + " AND q.slug = p.slug AND q.population > p.population)"
            + " AND (p.population >= " + SLUG_TRUMPS_ALIAS_POP
                    + " OR NOT EXISTS (SELECT 1 FROM place_aliases a JOIN places q2 ON q2.id = a.place_id"
                    + " WHERE a.country_code = p.country_code AND a.alias_slug = p.slug"
                    + " AND q2.population > p.population))";

    /**
     * Der Slug-Gewinner: eine Zeile je `(country_code, slug)`, und zwar DIE, die der Resolver
     * nimmt.
     *
     * `'/weather/' || c.slug || '/' || p.slug` ist aus EINER Zeile gebaut, aber `(country_code,
     * slug)` ist nicht eindeutig -- es gibt kein UNIQUE darauf, mit Absicht (fix-atomic-letter-slugs
     * schreibt genau darum `--with-collisions` nicht ohne Ansage). Zwei nicht-geschattete Zeilen
     * desselben Landes mit demselben Slug erzeugen deshalb BUCHSTAEBLICH dieselbe Zeichenkette, und
     * eine Liste ohne diese Bedingung nennt sie zweimal.
     *
     * GEMESSEN AM 10.10.2026 gegen die Produktion: der Sitemap-Index trug 142.134 <loc>-Eintraege
     * bei 142.122 eindeutigen. Die zwoelf Dubletten waren drei Slugs -- jingan (CN),
     * benito-juarez (MX), szczecin (PL) -- je zweimal in jeder der vier Dateien
     * localized-{ja,zh,ko,vi}-cities-0.xml, der einzigen Kategorie, die aus {@link #topCityPaths}
     * gespeist wird. Jede andere Stadtstrecke hat ihre eigene Entdopplung ({@link #DEDUP} beim
     * Zaehlen und Blaettern, {@link #OWNS_BARE_URL_P} bei den Schwellenlisten); die beiden
     * Top-N-Abfragen waren die einzigen ohne. Google dedupliziert still und meldete 142.122 -- in
     * der Search Console war der Defekt also unsichtbar.
     *
     * WARUM NICHT `DISTINCT ON (c.slug, p.slug)`: das verlangt `ORDER BY c.slug, p.slug` an erster
     * Stelle und zerstoert damit die Einwohner-Sortierung, an der das `LIMIT n` haengt -- die
     * Abfrage muesste die ganze nicht-geschattete Menge sortieren, statt den Teilindex
     * `places_indexable` geordnet abzulaufen und nach n Zeilen aufzuhoeren. Ein nacktes
     * `SELECT DISTINCT` ginge ohnehin nicht, weil `p.id` aus der Projektion fehlt und Postgres
     * jede ORDER-BY-Spalte in der DISTINCT-Liste verlangt. Das NOT EXISTS laesst die Sortierung in
     * Ruhe und kostet je gelieferter Zeile eine Indexsonde auf `places_country_slug`.
     *
     * WELCHE DER ZWEI ZEILEN GEWINNT, und warum das nicht beliebig sein darf: fuer den PFAD ist die
     * Wahl gleichgueltig (beide Zeilen bauen dieselbe Zeichenkette), fuer die MITGLIEDSCHAFT in den
     * Top-N aber nicht. Entschiede hier die kleinste id -- wie in {@link #DEDUP} --, truege die
     * Liste die Einwohnerzahl der OSM-Zeile (OSM-Zeilen haben NEGATIVE ids, sind also immer die
     * kleinste), und Szczecin wuerde mit 387.700 statt mit 395.513 einsortiert. Diese Bedingung
     * benutzt deshalb GENAU die Ordnung des Resolvers: `population DESC`, dann der Verwaltungssitz,
     * dann GeoNames vor OSM, dann die id -- das ist {@link #SEAT_TIEBREAK}, nur als vergleichbare
     * ROW geschrieben. Innerhalb einer Slug-Gruppe ist das die VOLLSTAENDIGE Resolver-Ordnung: die
     * prio-Stufe in {@link #resolveCountryCity} trennt nur Slug- von Alias-Treffern und kann zwei
     * Zeilen DESSELBEN Slugs nie umdrehen (ein Slug-Treffer ueber der Schwelle hat auch die
     * groessere Einwohnerzahl).
     *
     * Das ist eine EINDEUTIGKEITS-, keine Eigentumsbedingung, und daran haengen zwei Grenzen.
     * Der Alias-Teil von {@link #OWNS_BARE_URL_P} gehoert nicht dazu -- er wuerde die Liste
     * inhaltlich beschneiden, und das ist eine andere Frage als die Dublette. Und der Vergleich
     * laeuft nur gegen NICHT-geschattete Zeilen: ohne diese Einschraenkung wuerde eine geschattete,
     * aber einwohnerstaerkere Zeile desselben Slugs BEIDE Kandidaten verdraengen und der Pfad fiele
     * ganz aus der Liste -- eine verlorene URL statt einer entdoppelten. Dass der Resolver eine
     * solche geschattete Zeile tatsaechlich servieren wuerde (er filtert `is_shadowed` nicht), ist
     * genau der Fall, den {@link #OWNS_BARE_URL_P} mit seinen eigenen Schwellen behandelt; diese
     * Bedingung uebernimmt ihn nicht, sondern macht die Liste eindeutig und nichts weiter.
     */
    private static String resolverRank(String a) {
        return "ROW(" + a + ".population,"
                + " CASE WHEN " + a + ".feature_code IS NULL THEN 2"
                + " WHEN " + a + ".feature_code IN " + ADMIN_SEATS + " THEN 1 ELSE 0 END,"
                + " CASE WHEN " + a + ".id > 0 THEN 1 ELSE 0 END, -" + a + ".id)";
    }

    /**
     * DER BODEN, DER DEN TEILINDEX AUFSCHLIESST -- und er ist Teil des Dubletten-Fixes, nicht ein
     * Extra. `places_indexable` ist partiell: `(population DESC, id) WHERE NOT is_shadowed AND
     * population >= 1`. Ohne den zweiten Teil im WHERE ist er fuer den Planer unbenutzbar, und
     * beide Top-N-Abfragen lasen schon VORHER die ganze nicht-geschattete Menge sequenziell und
     * sortierten sie -- nur rettete sie das `LIMIT` in einen top-N-Heapsort (843 kB). Mit dem
     * NOT EXISTS darueber kann der Planer das LIMIT nicht mehr unter die Sortierung schieben: der
     * Anti-Join landet UEBER dem Gather Merge, und aus dem Heapsort wird eine externe Sortierung
     * mit 92 MB auf Platte.
     *
     * Gemessen am 10.10.2026 gegen 7.392.043 Zeilen (Dump vom 08.07.2026), n = 4.000:
     *     alt, ohne Bedingung .................. 1,1-1,3 s  (Seq Scan + top-N-Heapsort)
     *     mit Bedingung, ohne Boden ............ 2,9-5,2 s  (Seq Scan + externe Sortierung, 92 MB)
     *     mit Bedingung UND Boden ..............   0,17 s  (Parallel Index Scan, KEINE Sortierung)
     * Der Anti-Join selbst kostet fast nichts: 4.004 Indexsonden a 0,012 ms, zusammen ~50 ms.
     *
     * DIE EINSCHRAENKUNG, ausgeschrieben: der Boden aendert das Ergebnis erst, wenn n groesser ist
     * als die Zahl der nicht-geschatteten Zeilen mit Einwohnern -- 427.726 im gemessenen Stand.
     * Der groesste Aufrufer ist die Sitemap mit 4.000 (LOCALIZED_LOC_TOP_CITIES), alle anderen
     * stehen bei 8 bis 50; zwei Groessenordnungen Luft. Und was der Boden wegnimmt, will kein
     * Aufrufer: eine Zeile ohne Einwohnerzahl in einer Rangliste NACH Einwohnerzahl, deren Seite
     * ohnehin `noindex` traegt.
     */
    private static final String HAS_POPULATION_P = " AND p.population >= 1";

    static final String SLUG_WINNER_P =
            " AND NOT EXISTS (SELECT 1 FROM places q WHERE q.country_code = p.country_code"
                    + " AND q.slug = p.slug AND NOT q.is_shadowed"
                    + " AND " + resolverRank("q") + " > " + resolverRank("p") + ")";

    /** Every region-hub path (`/weather/<country>/<region>`) with ≥1 place. Mirrors allRegionPaths. */
    public List<String> allRegionPaths() {
        return jdbc.query(
                "SELECT DISTINCT '/weather/' || c.slug || '/' || p.region_slug AS path"
                        + " FROM places p JOIN countries c ON c.code = p.country_code"
                        + " WHERE p.region_slug IS NOT NULL AND p.region_slug <> ''",
                (rs, i) -> rs.getString("path"));
    }

    /** INDEXABLE region-hub paths (`/weather/<country>/<region>`) — the sitemap counterpart to the
     *  page's index gate (`weather/[...slug]/page.tsx`: indexable iff citiesInRegion(...) has ≥
     *  REGION_HUB_MIN_CITIES places). Two rules make the sitemap match reachability EXACTLY:
     *   • HAVING count(*) >= minCities — same population/shadow-agnostic count as citiesInRegion.
     *   • NOT EXISTS a place whose slug == the region_slug in the same country — because the city
     *     resolver runs BEFORE resolveRegion, so `/weather/<c>/<slug>` where a same-slug CITY exists
     *     renders that city (the region hub is unreachable) and its URL already lives in the city
     *     stream; listing it here would be a phantom + a cross-file duplicate. */
    public List<String> regionHubPaths(int minCities) {
        return jdbc.query(
                "SELECT '/weather/' || c.slug || '/' || p.region_slug AS path"
                        + " FROM places p JOIN countries c ON c.code = p.country_code"
                        + " WHERE p.region_slug IS NOT NULL AND p.region_slug <> ''"
                        + " AND NOT EXISTS (SELECT 1 FROM places pc"
                        + "   WHERE pc.country_code = p.country_code AND pc.slug = p.region_slug)"
                        + " GROUP BY c.slug, p.region_slug HAVING count(*) >= ?",
                (rs, i) -> rs.getString("path"), minCities);
    }

    /** Top-N canonical city paths by population -- EXACTLY ONE row per (country, slug), the one
     *  the resolver serves. `NOT is_shadowed` alone does not give that; see {@link #SLUG_WINNER_P}
     *  for the three duplicate URLs this used to put into the localized sitemaps. */
    public List<String> topCityPaths(int n) {
        return jdbc.query(TOP_CITY_PATHS_SQL, (rs, i) -> rs.getString("path"), n);
    }

    static final String TOP_CITY_PATHS_SQL =
            "SELECT '/weather/' || c.slug || '/' || p.slug AS path FROM places p"
                    + " JOIN countries c ON c.code = p.country_code WHERE NOT p.is_shadowed"
                    + HAS_POPULATION_P + SLUG_WINNER_P
                    + " ORDER BY p.population DESC, p.id LIMIT ?";

    /** Top-N canonical city paths as {country, city} segments for generateStaticParams -- the same
     *  set as {@link #topCityPaths}, split into segments.
     *
     *  Der Doc-Kommentar behauptete hier "deduped top-N by population", und das war er nicht: die
     *  Abfrage trug kein DISTINCT und keine Eindeutigkeitsbedingung, nur `NOT is_shadowed`. Was
     *  dedupliziert wurde, war das Ergebnis -- generateStaticParams toleriert einen doppelten
     *  Parametersatz, es wird nur zweimal derselbe Pfad vorgerendert. Sichtbar wurde der Defekt
     *  darum erst an der Schwesterabfrage, deren Ergebnis in eine Sitemap geht. */
    public List<CityParam> topCityParams(int n) {
        return jdbc.query(TOP_CITY_PARAMS_SQL,
                (rs, i) -> new CityParam(rs.getString("cs"), rs.getString("city")), n);
    }

    static final String TOP_CITY_PARAMS_SQL =
            "SELECT c.slug AS cs, p.slug AS city FROM places p"
                    + " JOIN countries c ON c.code = p.country_code WHERE NOT p.is_shadowed"
                    + HAS_POPULATION_P + SLUG_WINNER_P
                    + " ORDER BY p.population DESC, p.id LIMIT ?";

    /** Up to `cap` canonical city paths, pop-desc, ALL with population >= minPop. Mirrors cityPathsAbovePop. */
    public List<String> cityPathsAbovePop(long minPop, int cap) {
        return cityPathsAbovePop(minPop, cap, false);
    }

    /** As above, but `strict` drops the admin-seat exemption so the floor is a PURE population test.
     *
     *  ELIGIBLE_P reads `population >= ? OR feature_code IN (PPLC, PPLA, PPLA2, PPLA3)` — the right
     *  predicate for the 50k secondary floor, where a provincial capital earns a page whatever the
     *  census says. It is the WRONG one for the micro-niche floor: microNicheRobots on the web side
     *  gates at 300k WITHOUT that exemption, so the ~46k admin seats came back from this query and
     *  went straight into the sitemap as noindex URLs. soaring-weather, forecast-confidence and
     *  air-quality-history carried 47,280 entries each — 141,840 of the sitemap's 326,806 URLs,
     *  43%, every one of them noindex. A sitemap must never advertise what the page refuses to
     *  index, so the micro-niche caller asks for the strict form. */
    public List<String> cityPathsAbovePop(long minPop, int cap, boolean strict) {
        String eligible = strict ? "p.population >= ?" : ELIGIBLE_P;
        return jdbc.query(
                "SELECT '/weather/' || c.slug || '/' || p.slug AS path FROM places p"
                        + " JOIN countries c ON c.code = p.country_code"
                        + " WHERE NOT p.is_shadowed AND " + eligible
                        + NOT_DISTRICT_P + OWNS_BARE_URL_P
                        + " ORDER BY p.population DESC, p.id LIMIT ?",
                (rs, i) -> rs.getString("path"), minPop, cap);
    }

    /** Region-qualified 3-level paths for SHADOWED same-name twins (deduped), population >= floor.
     *
     *  The floor is not optional. A shadowed twin's page is indexable only from
     *  SHADOWED_TWIN_MIN_POP on the web side (robots.primaryCityRobots); ungated this query returns
     *  1,032,821 paths, and advertising them would repeat the mistake cityPathsAbovePop(strict)
     *  just fixed — a sitemap must never list what the page refuses to index. */
    public List<String> shadowedCityPaths(long minPop) {
        return jdbc.query(
                "SELECT DISTINCT '/weather/' || c.slug || '/' || p.region_slug || '/' || p.slug AS path"
                        + " FROM places p JOIN countries c ON c.code = p.country_code"
                        + " WHERE p.is_shadowed AND p.region_slug IS NOT NULL AND p.region_slug <> ''"
                        + " AND p.population >= ?",
                (rs, i) -> rs.getString("path"), minPop);
    }

    /** Count of distinct INDEXABLE city pages (primary, population >= floor). Mirrors indexableCityPathCount.
     *
     *  COUNT, KEYSET AND BOUNDARIES MUST CARRY THE IDENTICAL PREDICATE. The boundaries are row
     *  numbers over this same ordering and the keyset page simply takes `chunkSize` rows after a
     *  cursor — so a filter present in one and missing in another does not just miscount, it makes
     *  a page overrun its boundary and repeat rows the next chunk also emits.
     *
     *  That is why {@link #OWNS_BARE_URL_P} is deliberately NOT here. It belongs (it would remove
     *  the ~0.5% of /weather URLs that serve a different city — measured 4 of 792 sampled on
     *  06.09.2026), but this trio includes a window function over the whole eligible set, its cold
     *  run already sits inside the bulk timeout, and an empty `cities` category is a far worse
     *  outcome than the URLs it would remove. The cheap half ships here; the alias half wants a
     *  precomputed column (like country_anchors) rather than two correlated sub-queries per row. */
    public long indexableCityPathCount(long floor) {
        Long n = jdbc.queryForObject(
                "SELECT count(*) FROM places p WHERE NOT p.is_shadowed AND " + ELIGIBLE_P + NOT_DISTRICT_P + DEDUP,
                Long.class, floor, floor);
        return n == null ? 0 : n;
    }

    /** Next keyset page of indexable city paths after `cursor` (null = first page), ordered
     *  population DESC, id ASC. Mirrors indexableCityPathsAfter. */
    public CityPage indexableCityPathsAfter(CityCursor cursor, int limit, long floor) {
        String sql = "SELECT '/weather/' || c.slug || '/' || p.slug AS path, p.population AS pop, p.id AS id"
                + " FROM places p JOIN countries c ON c.code = p.country_code"
                + " WHERE NOT p.is_shadowed AND " + ELIGIBLE_P + NOT_DISTRICT_P
                + (cursor != null ? " AND (p.population < ? OR (p.population = ? AND p.id > ?))" : "")
                + DEDUP
                + " ORDER BY p.population DESC, p.id LIMIT ?";
        Object[] args = (cursor != null)
                ? new Object[]{floor, cursor.pop(), cursor.pop(), cursor.id(), floor, limit}
                : new Object[]{floor, floor, limit};
        List<Object[]> rows = jdbc.query(sql,
                (rs, i) -> new Object[]{rs.getString("path"), rs.getLong("pop"), rs.getLong("id")}, args);
        List<String> paths = new ArrayList<>(rows.size());
        for (Object[] r : rows) paths.add((String) r[0]);
        CityCursor next = null;
        if (rows.size() == limit && !rows.isEmpty()) {
            Object[] last = rows.get(rows.size() - 1);
            next = new CityCursor((long) last[1], (long) last[2]);
        }
        return new CityPage(paths, next);
    }

    /** Keyset START cursors before each chunk of size `chunkSize`. Mirrors cityChunkBoundaries.
     *  Cached per (chunkSize, floor). */
    private final Map<String, List<CityCursor>> boundaryCache = new ConcurrentHashMap<>();

    public List<CityCursor> cityChunkBoundaries(int chunkSize, long floor) {
        return boundaryCache.computeIfAbsent(chunkSize + ":" + floor, k -> jdbc.query(
                "SELECT population, id FROM ("
                        + "  SELECT p.population, p.id, row_number() OVER (ORDER BY p.population DESC, p.id) AS rn"
                        + "    FROM places p WHERE NOT p.is_shadowed AND " + ELIGIBLE_P + NOT_DISTRICT_P + DEDUP
                        + " ) t WHERE rn % ? = 0 ORDER BY rn",
                (rs, i) -> new CityCursor(rs.getLong("population"), rs.getLong("id")),
                floor, floor, chunkSize));
    }

    // ── Map selection (replaces the Next.js in-memory map-cities) ────────────────
    /** Top-`cap` places in the bbox above the population floor, most-populous first.
     *  Antimeridian-aware: e < w means the view straddles ±180°. Mirrors selectPlacesInView.
     *  The caller passes the already-computed population floor (popFloor(zoom)). */
    public List<PlaceDto> placesInView(double s, double n, double w, double e, long minPop, int cap) {
        if (cap <= 0) return List.of();
        String lonCond = (e < w)
                ? "(longitude >= ? OR longitude <= ?)"     // straddles the antimeridian
                : "(longitude >= ? AND longitude <= ?)";
        return jdbc.query(
                "SELECT " + COLS + " FROM places"
                        + " WHERE latitude >= ? AND latitude <= ? AND " + lonCond + " AND population >= ?"
                        + " ORDER BY population DESC LIMIT ?",
                PLACE, s, n, w, e, minPop, cap);
    }

    /** Per-country label anchors (population-weighted centroids), pop-sorted, from the
     *  country_anchors materialized view. Mirrors countryAnchors. */
    public List<CountryAnchorDto> countryAnchors() {
        return jdbc.query(
                "SELECT cc, lat, lon, pop FROM country_anchors ORDER BY pop DESC",
                (rs, i) -> new CountryAnchorDto(rs.getString("cc"), rs.getDouble("lat"),
                        rs.getDouble("lon"), rs.getLong("pop")));
    }

    /** The single most-populous place of EVERY country (≈ its primary city). Mirrors the Next.js
     *  primaryCityPerCountry — DISTINCT ON keeps the top row per country. Drives the compare-pairs
     *  sitemap builder. */
    public List<PlaceDto> primaryCityPerCountry() {
        return jdbc.query(
                "SELECT DISTINCT ON (country_code) " + COLS + " FROM places"
                        + " ORDER BY country_code, population DESC",
                PLACE);
    }

    /** Top-N countries by indexable (non-shadowed, pop >= floor) city count. Mirrors the Next.js
     *  lib/seo/inventory countryBreakdown top query — same floor + non-shadowed rule as the sitemap
     *  so the dashboard denominator agrees with what Google is actually served. */
    public List<CountryCoverageDto> topCountryCoverage(long minPop, int limit) {
        return jdbc.query(
                "SELECT p.country_code AS cc, c.slug AS slug, c.name AS name, count(*)::bigint AS n"
                        + " FROM places p JOIN countries c ON c.code = p.country_code"
                        + " WHERE NOT p.is_shadowed AND " + ELIGIBLE_P
                        + " GROUP BY p.country_code, c.slug, c.name"
                        + " ORDER BY n DESC LIMIT ?",
                (rs, i) -> new CountryCoverageDto(rs.getString("cc"), rs.getString("slug"),
                        rs.getString("name"), rs.getLong("n")),
                minPop, limit);
    }

    /** Distinct countries with ≥1 indexable place (the coverage denominator's total). */
    public int distinctIndexableCountries(long minPop) {
        Integer n = jdbc.queryForObject(
                "SELECT count(DISTINCT country_code)::int FROM places WHERE NOT is_shadowed AND " + ELIGIBLE,
                Integer.class, minPop);
        return n == null ? 0 : n;
    }

    // COLS with a table alias prefix (for the place_aliases JOINs).
    /** Blank DB values are the same as "unknown" here — collapse them so the DTO omits the field
     *  (NON_NULL) instead of shipping "" and defeating the caller's `tz ? … : …` checks. */
    private static String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s;
    }

    private static String placeCols(String alias) {
        String[] parts = COLS.split(", ");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) sb.append(", ");
            sb.append(alias).append('.').append(parts[i]);
        }
        return sb.toString();
    }
}
