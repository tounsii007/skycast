"use client";
import { useEffect, useState } from "react";
import { fetchOfficialWarningsResult, type WarningResult } from "./warnings";
import type { GeoPlace } from "./types";
import { useLocationGate } from "./location-gate";

const pending: WarningResult = { status: "loading", warnings: [], checkedAt: null };
export function useOfficialWarnings(place: GeoPlace, lang: string) {
  const deferred = useLocationGate(place.latitude, place.longitude);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([place.id, place.latitude, place.longitude, place.countryCode, place.name, place.admin1, lang]);
  const [stored, setStored] = useState<{ key: string; attempt: number; result: WarningResult } | null>(null);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") setAttempt(n => n + 1); };
    const timer = setInterval(refresh, 5 * 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  useEffect(() => {
    if (deferred) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    let active = true;
    void fetchOfficialWarningsResult(place, lang, ctrl.signal, true).then(result => {
      if (active) setStored({ key, attempt, result });
    }).finally(() => clearTimeout(timer));
    return () => { active = false; clearTimeout(timer); ctrl.abort(); };
    // key includes every request input; object identity must not restart a request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt, deferred]);
  const available = stored?.result.status === "ok" || stored?.result.status === "partial";
  const result = stored?.key === key && !deferred && (stored.attempt === attempt || available) ? stored.result : pending;
  return { ...result, retry: () => setAttempt(n => n + 1) };
}
