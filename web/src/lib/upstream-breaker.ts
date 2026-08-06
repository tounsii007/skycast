/**
 * Circuit breaker for the weather upstream.
 *
 * Retrying a 429 is right when the throttle is a momentary burst limit. It is pure waste when the
 * upstream has cut us off for the DAY, which is the state this deployment is actually in whenever
 * OPEN_METEO_API_KEY is unset: the free tier's daily quota is gone and every request will be
 * refused until it resets. The old behaviour still paid full price for that answer — the client
 * retries a 429 three times with backoff, honouring Retry-After up to 8 s, so a single failing
 * call could take ~24 s, and each attempt travelled all the way to the provider. Measured on a
 * cold city page: 10.5 s; on a compare page: 13.3 s. All of it spent to be told "no" four times.
 *
 * So: after a few consecutive throttles, stop asking. While the circuit is open the proxy answers
 * immediately from its stale cache, or with a 429 that tells the client NOT to retry — the view
 * falls back to last-known-good in milliseconds instead of blocking for seconds. One probe request
 * is let through after each cooldown; a success closes the circuit at once.
 *
 * PER-FAMILY. The circuit is keyed by Open-Meteo family (forecast / air-quality / archive /
 * ensemble / flood / …). This matters once a commercial OPEN_METEO_API_KEY is set: the keyed
 * families (forecast, air, archive, marine, climate, …) get a 5-million-call budget and effectively
 * stop being throttled, but `ensemble` and `flood` have NO customer-* host, so they stay on the free
 * tier and still 429 daily. A single shared circuit would let those two drag the paid families down
 * with them — a flood 429 would open the gate and instantly reject air/forecast too. Keying per
 * family keeps each one's throttle to itself, so the paid families never inherit a free family's cap.
 *
 * Deliberately per-process and in-memory. Two replicas learn independently, which costs at most a
 * few extra probes and keeps the hot path free of a Redis round-trip. A shared breaker would be
 * strictly better and is the obvious upgrade if replica count grows.
 */

/** Consecutive throttles before the circuit opens. Below this, a burst still self-heals. */
const TRIP_THRESHOLD = 3;

/** Cooldowns per successive trip. A daily quota won't reset inside minutes, so this climbs fast. */
const COOLDOWN_LADDER_MS = [30_000, 120_000, 600_000, 1_800_000];

/** Never trust a huge Retry-After over our own ladder — but do respect a longer one, capped. */
const MAX_COOLDOWN_MS = 3_600_000;

interface BreakerState {
  /** Consecutive throttled responses since the last success. */
  strikes: number;
  /** Epoch ms until which the circuit stays open; 0 when closed. */
  openUntil: number;
  /** How many times it has tripped without an intervening success — indexes the ladder. */
  trips: number;
  /** True while a half-open probe is in flight, so only ONE request tests the water. */
  probing: boolean;
}

// One circuit per Open-Meteo family. A missing key is created closed (the default state) on first
// touch, so a never-seen family always proceeds.
const DEFAULT_FAMILY = "default";
const circuits = new Map<string, BreakerState>();
function circuit(family: string): BreakerState {
  let s = circuits.get(family);
  if (!s) {
    s = { strikes: 0, openUntil: 0, trips: 0, probing: false };
    circuits.set(family, s);
  }
  return s;
}

// Injectable clock so the cooldown logic is testable without real time.
let _now: () => number = () => Date.now();

/** TEST ONLY: override the clock (null → real time). */
export function __setBreakerClock(fn: (() => number) | null): void {
  _now = fn ?? (() => Date.now());
}

/** TEST ONLY: back to a closed, unblemished circuit (all families). */
export function __resetBreaker(): void {
  circuits.clear();
}

/** Current state, for diagnostics and tests. */
export function breakerStatus(family: string = DEFAULT_FAMILY): { open: boolean; remainingMs: number; strikes: number; trips: number } {
  const state = circuit(family);
  const remaining = Math.max(0, state.openUntil - _now());
  return { open: remaining > 0, remainingMs: remaining, strikes: state.strikes, trips: state.trips };
}

/**
 * May this request go upstream?
 *
 * Returns 0 to proceed, or the remaining cooldown in ms to skip. Exactly one caller per cooldown
 * gets through as a half-open probe: without that the circuit could never learn that the quota has
 * reset, and would keep serving stale data long after the upstream recovered.
 */
export function upstreamBlockedMs(family: string = DEFAULT_FAMILY): number {
  const state = circuit(family);
  const remaining = state.openUntil - _now();
  if (remaining <= 0) {
    if (state.openUntil !== 0 && !state.probing) {
      // Cooldown elapsed → let this one through as the probe.
      state.probing = true;
    }
    return 0;
  }
  return remaining;
}

/**
 * Record a throttled/refused upstream response.
 *
 * `retryAfterSeconds` is honoured when it exceeds our own ladder — a provider that says "come back
 * in an hour" knows better than we do — but never beyond MAX_COOLDOWN_MS, so a hostile or
 * mistaken header can't take the app offline.
 */
export function noteUpstreamThrottled(retryAfterSeconds?: number | null, family: string = DEFAULT_FAMILY): void {
  const state = circuit(family);
  state.probing = false;
  state.strikes += 1;
  const wasOpen = state.openUntil > _now();
  if (state.strikes < TRIP_THRESHOLD && !wasOpen && state.trips === 0) return;

  // A failed probe (or a fresh trip) escalates to the next rung.
  const rung = Math.min(state.trips, COOLDOWN_LADDER_MS.length - 1);
  let cooldown = COOLDOWN_LADDER_MS[rung];
  const advised = Number(retryAfterSeconds);
  if (Number.isFinite(advised) && advised > 0) cooldown = Math.max(cooldown, advised * 1000);
  state.openUntil = _now() + Math.min(cooldown, MAX_COOLDOWN_MS);
  state.trips += 1;
}

/** Record a healthy upstream response — closes that family's circuit immediately. */
export function noteUpstreamOk(family: string = DEFAULT_FAMILY): void {
  const state = circuit(family);
  state.strikes = 0;
  state.trips = 0;
  state.openUntil = 0;
  state.probing = false;
}

/**
 * Headers for a response produced while the circuit is open.
 *
 * `x-circuit-open` is the signal the client's retry loop keys off: retrying a circuit-open 429
 * would just re-spend the seconds this whole mechanism exists to save.
 */
export function breakerHeaders(remainingMs: number): Record<string, string> {
  return {
    "x-circuit-open": String(Math.ceil(remainingMs / 1000)),
    "retry-after": String(Math.max(1, Math.ceil(remainingMs / 1000))),
  };
}
