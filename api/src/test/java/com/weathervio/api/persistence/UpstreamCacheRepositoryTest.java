package com.weathervio.api.persistence;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.dao.DataAccessResourceFailureException;
import java.util.List;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class UpstreamCacheRepositoryTest {
    @Test void aHitRoundTripsAndMissingOrUnavailableCacheFallsBack() {
        var jdbc = mock(JdbcTemplate.class);
        var migrations = mock(DatabaseMigrations.class);
        var cache = new UpstreamCacheRepository(jdbc, migrations);
        when(jdbc.queryForList(anyString(), eq(String.class), eq("archive"), eq("hash"))).thenReturn(List.of("{\"value\":42}"));
        assertThat(cache.get("archive", "hash")).isEqualTo("{\"value\":42}");
        when(jdbc.queryForList(anyString(), eq(String.class), eq("archive"), eq("hash"))).thenReturn(List.of());
        assertThat(cache.get("archive", "hash")).isNull();
        cache.put("archive", "hash", "{}");
        verify(jdbc).update(contains("ON CONFLICT"), eq("archive"), eq("hash"), eq("{}"));
        doThrow(new DataAccessResourceFailureException("offline")).when(jdbc).queryForList(anyString(), eq(String.class), eq("archive"), eq("hash"));
        assertThat(cache.get("archive", "hash")).isNull();
        doThrow(new org.flywaydb.core.api.FlywayException("checksum mismatch")).when(migrations).ensureMigrated();
        assertThat(cache.get("archive", "hash")).isNull();
        assertThatCode(() -> cache.put("archive", "hash", "{}")).doesNotThrowAnyException();
        cache.close();
    }
}
