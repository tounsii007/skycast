package com.weathervio.api.provider.freeweather;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/controlled-weather")
public class ControlledWeatherController {
    private final ControlledWeatherService weather;

    public ControlledWeatherController(ControlledWeatherService weather) { this.weather = weather; }

    public record ForecastRequest(Double lat, Double lon, String country, Integer elevation, String timezone,
                                  int days, boolean current, boolean cacheOnly) {}

    @GetMapping("/status")
    ResponseEntity<java.util.List<ControlledWeatherService.ProductStatus>> status() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(weather.status());
    }

    @PostMapping("/forecast")
    ResponseEntity<WeatherData.Result> forecast(@RequestBody ForecastRequest request) {
        if (request.lat() == null || request.lon() == null) {
            return ResponseEntity.badRequest().cacheControl(CacheControl.noStore()).build();
        }
        try {
            var result = weather.forecast(new WeatherData.Location(request.lat(), request.lon(), request.country(),
                    request.elevation(), request.timezone()), request.days(), request.current(), request.cacheOnly());
            return ResponseEntity.status(result == null ? 204 : 200).cacheControl(CacheControl.noStore()).body(result);
        } catch (IllegalArgumentException | java.time.DateTimeException invalid) {
            return ResponseEntity.badRequest().cacheControl(CacheControl.noStore()).build();
        }
    }
}
