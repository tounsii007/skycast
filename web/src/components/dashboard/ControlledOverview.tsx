"use client";

import { useEffect, useState } from "react";
import { ControlledReading } from "@/components/weather/ControlledReading";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLocale } from "@/lib/i18n";
import { useLocation } from "@/lib/location-context";
import type { WeatherResult } from "@/lib/controlled-weather-data";

type WeatherState = { key: string; result: WeatherResult | null; receivedAt: number };

export function ControlledOverview() {
  const { place, resolved, units } = useLocation();
  const { code, tag } = useLocale();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<WeatherState | null>(null);
  const body = JSON.stringify({ lat: place.latitude, lon: place.longitude,
    country: /^[A-Za-z]{2}$/.test(place.countryCode) ? place.countryCode : undefined, timezone: place.timezone });
  const key = `${attempt}:${body}`;

  useEffect(() => {
    if (!resolved) return;
    const request = new AbortController();
    let expiry: ReturnType<typeof setTimeout> | undefined;
    async function read() {
      try {
        const response = await fetch("/api/weather/forecast", {
          method: "POST", headers: { "content-type": "application/json" }, body, signal: request.signal,
        });
        const result = response.status === 200 ? await response.json() as WeatherResult : null;
        if (request.signal.aborted) return;
        const receivedAt = Date.now();
        const remaining = result ? Date.parse(result.validUntil) - receivedAt : 0;
        setState({ key, result: remaining > 0 ? result : null, receivedAt });
        if (remaining > 0) expiry = setTimeout(() => {
          setState({ key, result: null, receivedAt });
        }, remaining);
      } catch {
        if (!request.signal.aborted) setState({ key, result: null, receivedAt: Date.now() });
      }
    }
    void read();
    return () => {
      request.abort();
      clearTimeout(expiry);
    };
  }, [resolved, key, body]);

  if (!resolved || state?.key !== key) return <Skeleton className="h-48 rounded-3xl" />;
  if (!state.result) return <ErrorState onRetry={() => setAttempt(value => value + 1)} />;
  return <ControlledReading result={state.result} renderedAt={state.receivedAt} lang={code} locale={tag}
    requestedDays={5} mode="dashboard" units={units} placeName={place.name} />;
}
