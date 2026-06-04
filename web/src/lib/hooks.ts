"use client";

import { useEffect, useRef, useState } from "react";
import { getAirQuality, getCurrentBrief, getForecast, type CurrentBrief } from "./open-meteo";
import type { Destination } from "./travel-data";
import type { AirQuality, Forecast } from "./types";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useForecast(lat: number, lon: number): AsyncState<Forecast> {
  const [state, setState] = useState<AsyncState<Forecast>>({
    data: null,
    loading: true,
    error: null,
  });
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const lastKey = useRef("");

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    getForecast(lat, lon, ctrl.signal)
      .then((data) => {
        lastKey.current = key;
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load forecast",
        });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}

export interface DestBrief {
  dest: Destination;
  brief: CurrentBrief;
}

// Fetch current conditions for many destinations in parallel (best-effort).
export function useDestinationBriefs(dests: Destination[]): {
  data: DestBrief[];
  loading: boolean;
} {
  const [data, setData] = useState<DestBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const key = dests.map((d) => `${d.lat},${d.lon}`).join("|");

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    Promise.all(
      dests.map((dest) =>
        getCurrentBrief(dest.lat, dest.lon, ctrl.signal)
          .then((brief) => ({ dest, brief }))
          .catch(() => null),
      ),
    ).then((rows) => {
      if (ctrl.signal.aborted) return;
      setData(rows.filter((r): r is DestBrief => r !== null));
      setLoading(false);
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, loading };
}

export function useAirQuality(lat: number, lon: number): AsyncState<AirQuality> {
  const [state, setState] = useState<AsyncState<AirQuality>>({
    data: null,
    loading: true,
    error: null,
  });
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    getAirQuality(lat, lon, ctrl.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load air quality",
        });
      });
    return () => ctrl.abort();
  }, [key]);

  return state;
}
