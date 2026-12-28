package com.weathervio.api.persistence;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import java.sql.ResultSet;
import java.util.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** The operations UI must preserve large counts and compute shares within the right population. */
class StatsRepositoryReadTest {
    private final JdbcTemplate jdbc = mock(JdbcTemplate.class);
    private final StatsRepository store = new StatsRepository(jdbc, mock(DatabaseMigrations.class));

    @SuppressWarnings({"rawtypes", "unchecked"})
    private void rows(List<Map<String, Object>> data) throws Exception {
        var answer = (org.mockito.stubbing.Answer<List<?>>) call -> {
            RowMapper mapper = call.getArgument(1);
            List<Object> out = new ArrayList<>();
            for (var row : data) {
                ResultSet rs = mock(ResultSet.class);
                when(rs.getString(anyString())).thenAnswer(q -> Objects.toString(row.get(q.getArgument(0)), null));
                when(rs.getLong(anyString())).thenAnswer(q -> ((Number) row.getOrDefault(q.getArgument(0), 0L)).longValue());
                when(rs.getInt(anyString())).thenAnswer(q -> ((Number) row.getOrDefault(q.getArgument(0), 0)).intValue());
                out.add(mapper.mapRow(rs, out.size()));
            }
            return out;
        };
        doAnswer(answer).when(jdbc).query(anyString(), any(RowMapper.class));
        doAnswer(answer).when(jdbc).query(anyString(), any(RowMapper.class), anyInt());
    }

    @Test void apiTotalsNeverLoseBigintPrecisionOrOverflowTheirSum() throws Exception {
        rows(List.of(Map.of("endpoint", "forecast", "method", "GET", "call_count", Long.MAX_VALUE, "err_count", 2L, "total_ms", 100L),
                     Map.of("endpoint", "air", "method", "GET", "call_count", Long.MAX_VALUE, "err_count", 3L, "total_ms", 200L)));
        var result = store.apiStats();
        assertThat(result.totals().calls()).isEqualTo("18446744073709551614");
        assertThat(result.totals().errors()).isEqualTo("5");
        assertThat(result.endpoints().getFirst().calls()).isEqualTo(Long.toString(Long.MAX_VALUE));
    }

    @Test void emptyAndZeroCountersHaveFiniteRates() throws Exception {
        rows(List.of(Map.of("endpoint", "forecast", "method", "GET")));
        var endpoint = store.apiStats().endpoints().getFirst();
        assertThat(endpoint.errorRate()).isZero();
        assertThat(endpoint.avgMs()).isZero();
        rows(List.of());
        assertThat(store.pageStats(0).totals().hits()).isEqualTo("0");
        assertThat(store.categoryStats().totals().pages()).isZero();
        assertThat(store.viewStats().totals().hits()).isEqualTo("0");
    }

    @Test void viewSharesUseAllViews() throws Exception {
        rows(List.of(Map.of("view", "weather", "hit_count", 30L), Map.of("view", "map", "hit_count", 20L)));
        var result = store.viewStats();
        assertThat(result.totals().hits()).isEqualTo("50");
        assertThat(result.views()).extracting(v -> v.share()).containsExactly(.6, .4);
    }

    @Test void pageAndCategorySharesUseTheGrandTotalRatherThanTheLimitedRows() throws Exception {
        when(jdbc.queryForObject(contains("SUM(hit_count)"), eq(Long.class))).thenReturn(100L);
        when(jdbc.queryForObject(contains("COUNT(*)"), eq(Integer.class))).thenReturn(20);
        rows(List.of(Map.of("path", "/weather/de/berlin", "category", "weather", "hit_count", 40L, "hits", 40L, "pages", 5)));
        assertThat(store.pageStats(9000).pages().getFirst().share()).isEqualTo(.4);
        assertThat(store.categoryStats().categories().getFirst().share()).isEqualTo(.4);
        verify(jdbc).query(anyString(), any(RowMapper.class), eq(5000));
    }

    @Test void dimensionSharesDoNotMixCountryAndDevicePopulations() throws Exception {
        rows(List.of(Map.of("dim", "device", "value", "mobile", "hit_count", 80L),
                     Map.of("dim", "device", "value", "desktop", "hit_count", 20L),
                     Map.of("dim", "country", "value", "DE", "hit_count", 40L)));
        assertThat(store.dimStats().dims()).extracting(v -> v.share()).containsExactly(.8, .2, 1.0);
    }
}
