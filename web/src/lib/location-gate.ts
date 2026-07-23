"use client";

import { useEffect, useState } from "react";

// Guard against fetching for the San-Francisco placeholder location.
//
// LocationProvider starts every session on a hard-coded default place (San Francisco) and only
// then resolves the REAL one — from localStorage, then coarse IP geolocation, then the precise
// device fix. Coordinate-driven hooks fire immediately on that placeholder, so every
// location-aware view issued a full round of upstream requests for San Francisco, aborted them
// mid-flight, and issued a second round for the actual place. Measured on /professional-weather:
// 2.3 s for a forecast nobody would ever see, plus 2.1 s for the pro board. The client aborts,
// but the SERVER has already done the upstream work — so the waste also doubled our load on the
// rate-limited weather providers, which is one reason they were returning 429.
//
// The gate is deliberately narrow: it defers a fetch ONLY while the coordinates are still the
// placeholder AND resolution is genuinely in flight. An explicit coordinate (an airport page, a
// city page, a user-picked place) is never affected, and a user who really is in San Francisco
// simply fetches once resolution confirms it.

let pending = true;
const waiters = new Set<() => void>();

/** The placeholder LocationProvider starts on — kept in sync with its DEFAULT_PLACE. */
export const PLACEHOLDER_LAT = 37.7749;
export const PLACEHOLDER_LON = -122.4194;

/** True while the user's real location is still being resolved. */
export function locationPending(): boolean {
  return pending;
}

/** Called once the real location is known — or once we give up waiting for it. */
export function settleLocation(): void {
  if (!pending) return;
  pending = false;
  // Snapshot and clear FIRST, then notify defensively: one waiter throwing must not strand the
  // rest, or the views behind them would sit on a spinner for the whole session.
  const pendingWaiters = [...waiters];
  waiters.clear();
  for (const fn of pendingWaiters) {
    try {
      fn();
    } catch {
      /* a broken subscriber is not worth blocking every other view for */
    }
  }
}

/** Run `cb` when resolution settles (immediately if it already has). Returns an unsubscribe. */
export function onLocationSettled(cb: () => void): () => void {
  if (!pending) {
    cb();
    return () => {};
  }
  waiters.add(cb);
  return () => {
    waiters.delete(cb);
  };
}

/** Are these the untouched placeholder coordinates? Compared at ~10 m precision. */
export function isPlaceholderCoord(lat: number, lon: number): boolean {
  return Math.abs(lat - PLACEHOLDER_LAT) < 1e-4 && Math.abs(lon - PLACEHOLDER_LON) < 1e-4;
}

/**
 * Should a fetch for these coordinates wait? Only for the placeholder, only while pending.
 *
 * If resolution never completes — geolocation denied AND the IP lookup failed — settleLocation
 * fires on a deadline so the app still loads San Francisco rather than hanging on a spinner.
 */
export function shouldDeferFetch(lat: number, lon: number): boolean {
  return pending && isPlaceholderCoord(lat, lon);
}

/**
 * React binding for the gate: true while a fetch for these coordinates should wait.
 *
 * Re-renders the caller when resolution settles. That subscription is what covers the case where
 * resolution FAILS and the coordinates therefore never change — without it the effect would never
 * re-run and the view would stay blank forever.
 *
 * Usage in an effect-based fetcher:
 *   const deferred = useLocationGate(place.latitude, place.longitude);
 *   useEffect(() => { if (deferred) return; …fetch… }, [deferred, …]);
 */
export function useLocationGate(lat: number, lon: number): boolean {
  const [, bump] = useState(0);
  const deferred = shouldDeferFetch(lat, lon);
  useEffect(() => {
    if (!deferred) return;
    return onLocationSettled(() => bump((n) => n + 1));
  }, [deferred]);
  return deferred;
}

/** Test seam: restore the initial "still resolving" state. */
export function __resetLocationGate(): void {
  pending = true;
  waiters.clear();
}
