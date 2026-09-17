package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.ExploreCategory;
import com.weathervio.api.dto.RankedDestination;
import com.weathervio.api.service.ExploreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.API_V1)
@RequiredArgsConstructor
@StandardErrorResponses
@Tag(name = "Discovery", description = "Travel-destination rankings")
public class DiscoveryController {

    private final ExploreService exploreService;

    @GetMapping("/explore")
    @Operation(summary = "Best weather today", description = "Curated destinations ranked live for a category: cities, beaches or ski.")
    public List<RankedDestination> explore(
            @Parameter(description = "Destination category")
            @RequestParam(defaultValue = "cities") ExploreCategory category) {
        return exploreService.rank(category);
    }
}
