package com.weathervio.api.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * A Web-Push subscription row (severe-weather alerts). Mirrors the Next.js PushSubscriptionRow
 * 1:1 so the sender + subscribe routes map without an adapter. endpoint/p256dh/auth are the
 * standard Web-Push credentials; lat/lon/lang/units/name/countryCode tag the subscribed place;
 * lastAlert/lastSentAt dedupe a standing warning.
 */
@Schema(description = "A Web-Push subscription (for severe-weather alerts).")
@JsonInclude(JsonInclude.Include.ALWAYS)
public record PushSubscriptionDto(
        @NotBlank @Size(max = 512) String endpoint,
        @NotBlank @Size(max = 256) String p256dh,
        @NotBlank @Size(max = 256) String auth,
        double lat,
        double lon,
        String lang,
        String units,
        String name,
        String countryCode,
        String lastAlert,
        String lastSentAt
) {}
