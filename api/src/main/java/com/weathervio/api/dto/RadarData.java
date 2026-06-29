package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Live radar & satellite frame index from RainViewer.")
public record RadarData(
        String host,
        List<Frame> radar,
        List<Frame> satellite
) {
    public record Frame(
            long time,
            String path,
            boolean nowcast,
            String tileUrlTemplate
    ) {}
}
