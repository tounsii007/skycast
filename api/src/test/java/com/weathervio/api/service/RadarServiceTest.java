package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.weathervio.api.client.RainViewerClient;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.dto.RadarData;
import com.weathervio.api.exception.UpstreamException;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Hermetic coverage of {@link RadarService}: the happy path maps RainViewer's radar/satellite frame
 * index into {@link RadarData} (host + tile-URL templates), and a guarded null/empty/malformed body —
 * surfaced by {@link RainViewerClient} as an {@link UpstreamException} (→ 502) — propagates cleanly
 * instead of NPE-ing to a generic 500. No sockets; the client is mocked.
 */
class RadarServiceTest {

    private static final ObjectMapper M = new ObjectMapper();

    private static final WeathervioProperties.Radar RADAR = new WeathervioProperties.Radar(
            "https://tilecache.rainviewer.com",
            "/256/{z}/{x}/{y}/4/1_1.png",
            "/256/{z}/{x}/{y}/0/0_0.png");

    private static final String FIXTURE = """
            {
              "host": "https://tilecache.rainviewer.com",
              "radar": {
                "past": [
                  {"time": 1718000000, "path": "/v2/radar/1718000000"},
                  {"time": 1718000600, "path": "/v2/radar/1718000600"}
                ],
                "nowcast": [
                  {"time": 1718001200, "path": "/v2/radar/nowcast_1718001200"}
                ]
              },
              "satellite": {
                "infrared": [
                  {"time": 1718000000, "path": "/v2/satellite/1718000000"}
                ]
              }
            }
            """;

    private static WeathervioProperties props() {
        return new WeathervioProperties("ua", "*", null, null, null, RADAR, null);
    }

    private static RadarService service(RainViewerClient client) {
        return new RadarService(client, props());
    }

    @Test
    void mapsRadarAndSatelliteFramesWithTileTemplates() throws Exception {
        JsonNode fixture = M.readTree(FIXTURE);
        RainViewerClient client = Mockito.mock(RainViewerClient.class);
        Mockito.when(client.weatherMaps()).thenReturn(fixture);

        RadarData data = service(client).radar();

        assertThat(data.host()).isEqualTo("https://tilecache.rainviewer.com");

        // 2 past + 1 nowcast frame, in collection order; nowcast flagged.
        assertThat(data.radar()).hasSize(3);
        RadarData.Frame firstPast = data.radar().get(0);
        assertThat(firstPast.time()).isEqualTo(1718000000L);
        assertThat(firstPast.nowcast()).isFalse();
        assertThat(firstPast.tileUrlTemplate())
                .isEqualTo("https://tilecache.rainviewer.com/v2/radar/1718000000/256/{z}/{x}/{y}/4/1_1.png");
        assertThat(data.radar().get(2).nowcast()).isTrue();

        // Satellite uses the satellite tile suffix.
        assertThat(data.satellite()).hasSize(1);
        assertThat(data.satellite().get(0).tileUrlTemplate())
                .isEqualTo("https://tilecache.rainviewer.com/v2/satellite/1718000000/256/{z}/{x}/{y}/0/0_0.png");
    }

    @Test
    void missingFrameSectionsYieldEmptyListsNotNpe() throws Exception {
        // A 200 object body that simply omits radar/satellite must degrade to empty frame lists,
        // using the configured fallback host (the body has no "host").
        JsonNode body = M.readTree("{}");
        RainViewerClient client = Mockito.mock(RainViewerClient.class);
        Mockito.when(client.weatherMaps()).thenReturn(body);

        RadarData data = service(client).radar();

        assertThat(data.host()).isEqualTo("https://tilecache.rainviewer.com"); // fallback
        assertThat(data.radar()).isEmpty();
        assertThat(data.satellite()).isEmpty();
    }

    @Test
    void nullOrEmptyBodyPropagatesAsUpstreamException() {
        // RainViewerClient.guardBody rejects a null/empty/non-object 200 body as an UpstreamException
        // (→ 502). The service must let it propagate rather than dereferencing a null root → 500.
        RainViewerClient client = Mockito.mock(RainViewerClient.class);
        Mockito.when(client.weatherMaps())
                .thenThrow(new UpstreamException("RainViewer returned no usable weather-maps body"));

        assertThatThrownBy(() -> service(client).radar())
                .isInstanceOf(UpstreamException.class)
                .hasMessageContaining("RainViewer");
    }
}
