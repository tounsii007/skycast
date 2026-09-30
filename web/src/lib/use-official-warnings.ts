"use client";
import { useEffect, useState } from "react";
import { fetchOfficialWarningsResult, type WarningResult } from "./warnings";
import type { GeoPlace } from "./types";
import { useLocationGate } from "./location-gate";

const pending: WarningResult = { status: "loading", warnings: [], checkedAt: null };
export function useOfficialWarnings(place: GeoPlace, lang: string) {
  const deferred = useLocationGate(place.latitude, place.longitude);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([place.id, place.latitude, place.longitude, place.countryCode, place.name, place.admin1, lang, attempt]);
  const [stored, setStored] = useState<{ key: string; result: WarningResult } | null>(null);
  useEffect(() => {
    if (deferred) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    let active = true;
    void fetchOfficialWarningsResult(place, lang, ctrl.signal, true).then(result => {
      if (active) setStored({ key, result });
    }).finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); ctrl.abort(); };
    // key includes every request input; object identity must not restart a request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, deferred]);
  return { ...(stored?.key === key && !deferred ? stored.result : pending), retry: () => setAttempt(n => n + 1) };
}
