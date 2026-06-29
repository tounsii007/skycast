package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.client.RainViewerClient;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.dto.RadarData;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RadarService {

    private final RainViewerClient client;
    private final WeathervioProperties props;

    public RadarData radar() {
        JsonNode root = client.weatherMaps();
        WeathervioProperties.Radar cfg = props.radar();
        String host = root.path("host").asText(cfg.fallbackHost());

        List<RadarData.Frame> radar = new ArrayList<>();
        collect(root.at("/radar/past"), host, false, cfg.radarTileSuffix(), radar);
        collect(root.at("/radar/nowcast"), host, true, cfg.radarTileSuffix(), radar);

        List<RadarData.Frame> satellite = new ArrayList<>();
        collect(root.at("/satellite/infrared"), host, false, cfg.satelliteTileSuffix(), satellite);

        return new RadarData(host, radar, satellite);
    }

    private void collect(JsonNode arr, String host, boolean nowcast, String suffix, List<RadarData.Frame> out) {
        if (arr == null || !arr.isArray()) return;
        for (JsonNode f : arr) {
            String path = f.path("path").asText();
            out.add(new RadarData.Frame(f.path("time").asLong(), path, nowcast, host + path + suffix));
        }
    }
}
