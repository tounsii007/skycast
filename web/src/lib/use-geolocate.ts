"use client";

import { useCallback, useRef, useState } from "react";
import type { GeoPlace } from "./types";
import { useLocale } from "./i18n";
import { reverseLocalizePlace } from "./geo-relocalize";

export type GeoStatus = "idle" | "locating" | "denied" | "unavailable" | "done";

/**
 * On-demand precise device geolocation for a user gesture (a "locate me" button).
 * Wraps getCurrentPosition with high accuracy and reverse-geocodes the fix into a
 * localized GeoPlace via {@link reverseLocalizePlace}. It returns the place but
 * does NOT itself call setPlace — the caller applies it, so the precise-zoom
 * framing can be set up synchronously alongside the place change. On
 * denial/unavailability (or a superseded request) it resolves null and changes
 * nothing, so the IP/auto-detected place stands.
 */
export function useGeolocate() {
  const { code } = useLocale();
  const [status, setStatus] = useState<GeoStatus>("idle");
  const ctrlRef = useRef<AbortController | null>(null);

  const locate = useCallback((): Promise<GeoPlace | null> => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unavailable");
      return Promise.resolve(null);
    }
    setStatus("locating");
    // A second click supersedes the first: abort the in-flight reverse-geocode so
    // a stale fix can't land after a newer one.
    ctrlRef.current?.abort();
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (ctrl.signal.aborted) return resolve(null); // superseded before we got the fix
          const { latitude, longitude } = pos.coords;
          const seed: GeoPlace = {
            id: Math.round(latitude * 1000 + longitude),
            name: "Current location",
            latitude,
            longitude,
            country: "",
            countryCode: "",
            timezone: "auto",
          };
          // Reuse the keyless BigDataCloud reverse-geocoder (localized to the
          // active language); falls back to the seed on any failure.
          const place = await reverseLocalizePlace(seed, code, ctrl.signal);
          if (ctrl.signal.aborted) return resolve(null); // superseded during reverse-geocode
          setStatus("done");
          resolve(place);
        },
        (err) => {
          setStatus(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable");
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      );
    });
  }, [code]);

  return { locate, status };
}
