package com.skycast.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.client.RainViewerClient;
import com.skycast.api.dto.RadarData;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RadarService {

    private final RainViewerClient client;

    public RadarData radar() {
        JsonNode root = client.weatherMaps();
        String host = root.path("host").asText("https://tilecache.rainviewer.com");

        List<RadarData.Frame> radar = new ArrayList<>();
        collect(root.at("/radar/past"), host, false, "/256/{z}/{x}/{y}/4/1_1.png", radar);
        collect(root.at("/radar/nowcast"), host, true, "/256/{z}/{x}/{y}/4/1_1.png", radar);

        List<RadarData.Frame> satellite = new ArrayList<>();
        collect(root.at("/satellite/infrared"), host, false, "/256/{z}/{x}/{y}/0/0_0.png", satellite);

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
