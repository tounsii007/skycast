package com.weathervio.api.service;

import tools.jackson.databind.ObjectMapper;
import com.weathervio.api.client.OpenMeteoClient;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class GeocodingServiceTest {
    @Test void preservesLocalizedRegionsAndNullablePopulationAndBoundsTheSearchWindow() throws Exception {
        var client = mock(OpenMeteoClient.class);
        when(client.geocode("Berlin", "de", 100)).thenReturn(new ObjectMapper().readTree("""
                {"results":[{"id":2950159,"name":"Berlin","latitude":52.5,"longitude":13.4,
                 "country":"Deutschland","country_code":"DE","admin1":"Land Berlin","timezone":"Europe/Berlin","feature_code":"PPLC"}]}
                """));
        var result = new GeocodingService(client).search("Berlin", "de", 500);
        assertThat(result).hasSize(1);
        assertThat(result.getFirst().admin1()).isEqualTo("Land Berlin");
        assertThat(result.getFirst().population()).isNull();
        assertThat(new GeocodingService(client).search("missing", " ", 0)).isEmpty();
        verify(client).geocode("missing", "en", 1);
        assertThat(new GeocodingService(client).search("missing", null)).isEmpty();
        verify(client).geocode("missing", "en", 10);
    }
}
