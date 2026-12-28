package com.weathervio.api.persistence;

import com.weathervio.api.dto.StatsDtos.ApiDelta;
import com.weathervio.api.dto.StatsDtos.DimDelta;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mockito;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;

/**
 * Stats batches go to Postgres SORTED BY PRIMARY KEY (21.09.2026). Two replicas flushing the same
 * rows in opposite orders deadlocked on api_stats; one global lock order makes that impossible.
 */
class StatsRepositoryOrderTest {

    @SuppressWarnings("unchecked")
    private static List<Object[]> batchOf(JdbcTemplate jdbc) {
        ArgumentCaptor<List<Object[]>> rows = ArgumentCaptor.forClass(List.class);
        verify(jdbc).batchUpdate(anyString(), rows.capture());
        return rows.getValue();
    }

    @Test
    void apiDeltasAreSentInKeyOrder() {
        JdbcTemplate jdbc = Mockito.mock(JdbcTemplate.class);
        new StatsRepository(jdbc, Mockito.mock(DatabaseMigrations.class)).recordApi(List.of(
                new ApiDelta("location", "GET", 1, 0, 5, 0),
                new ApiDelta("air", "POST", 1, 0, 5, 0),
                new ApiDelta("air", "GET", 1, 0, 5, 0)));
        List<Object[]> sent = batchOf(jdbc);
        assertThat(sent).extracting(r -> r[0] + " " + r[1]).containsExactly("air GET", "air POST", "location GET");
    }

    @Test
    void dimDeltasAreSentInKeyOrder() {
        JdbcTemplate jdbc = Mockito.mock(JdbcTemplate.class);
        new StatsRepository(jdbc, Mockito.mock(DatabaseMigrations.class)).recordDim(List.of(
                new DimDelta("lang", "ja", 1, 0),
                new DimDelta("lang", "de", 1, 0),
                new DimDelta("device", "mobile", 1, 0)));
        assertThat(batchOf(jdbc)).extracting(r -> r[0] + "=" + r[1])
                .containsExactly("device=mobile", "lang=de", "lang=ja");
    }
}
