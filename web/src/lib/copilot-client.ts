import type { CopilotContext } from "./copilot-engine";
import type { RateLimitedResponse } from "./api-types";

export interface CopilotTurn {
  role: "user" | "assistant";
  text: string;
}

/** Where a copilot answer came from, so the UI can be honest about it.
 *   - `rate_limited` — EVERY provider is currently rate-limited; `retryAfter`
 *     carries the seconds until the soonest one frees up (the chat counts down
 *     and disables input until then, rather than falling back). */
export type CopilotStatus = "online" | "degraded" | "offline" | "rate_limited";

/**
 * Result of a copilot request. `status` distinguishes a live streamed answer
 * from a local fallback so the caller can surface it:
 *   - `online`   — streamed from the live `/api/copilot` Claude assistant.
 *   - `offline`  — the live assistant produced nothing (unconfigured 503,
 *                  network error, timeout, empty stream); the caller should
 *                  fall back to the on-device rule engine. When it does and an
 *                  answer is shown, it relabels the result as `degraded`.
 * `text` is the streamed answer for `online`, empty otherwise.
 */
export interface CopilotResult {
  status: CopilotStatus;
  text: string;
  /** Seconds until a provider is available again — set only for `rate_limited`. */
  retryAfter?: number;
}

// Client-side fetch timeout. Kept a few seconds ABOVE the server's DEADLINE_MS
// (currently 55s, in src/app/api/copilot/route.ts) so the server always finishes
// its tool loop and streams a real answer (or a graceful note) before this fires.
const CLIENT_TIMEOUT_MS = 60000;

/**
 * Streams an answer from the server-side Claude copilot (`/api/copilot`),
 * invoking [onChunk] for each text fragment as it arrives. Passes the recent
 * conversation as memory so follow-ups resolve in context. Returns a
 * {@link CopilotResult}: `online` with the full answer text when the live API
 * streamed something, or `offline` with empty text on any failure (unconfigured
 * 503, network error, timeout, empty stream) so the caller can fall back to the
 * on-device rule engine. Never throws. The API key lives only on the server.
 */
export async function streamCopilot(
  question: string,
  ctx: CopilotContext,
  history: CopilotTurn[],
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<CopilotResult> {
  let acc = "";
  try {
    const c = ctx.forecast.current;
    const res = await fetch("/api/copilot", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        question,
        lang: ctx.lang ?? "en",
        units: ctx.units,
        place: {
          name: ctx.place.name,
          admin1: ctx.place.admin1,
          country: ctx.place.country,
          latitude: ctx.place.latitude,
          longitude: ctx.place.longitude,
        },
        timezone: ctx.forecast.timezone,
        now: c.time,
        current: {
          temperature: c.temperature,
          apparentTemperature: c.apparentTemperature,
          weatherCode: c.weatherCode,
          humidity: c.humidity,
          windSpeed: c.windSpeed,
          windDirection: c.windDirection,
          windGusts: c.windGusts,
          uvIndex: c.uvIndex,
          isDay: c.isDay,
        },
        history: history.slice(-6),
      }),
      signal: mergeSignals(AbortSignal.timeout(CLIENT_TIMEOUT_MS), signal),
    });
    if (res.status === 429) {
      // Every provider is rate-limited. Surface the wait (Retry-After header, or
      // the JSON body's retryAfter) so the chat can count down + disable input.
      let secs = Number(res.headers.get("retry-after"));
      if (!Number.isFinite(secs) || secs <= 0) {
        try {
          secs = Number(((await res.json()) as RateLimitedResponse).retryAfter);
        } catch {
          /* no/!JSON body */
        }
      }
      const retryAfter = Number.isFinite(secs) && secs > 0 ? Math.ceil(secs) : 30;
      return { status: "rate_limited", text: "", retryAfter };
    }
    if (!res.ok || !res.body) return { status: "offline", text: "" };

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) {
        acc += chunk;
        onChunk(chunk);
      }
    }
    const t = acc.trim();
    return t.length > 0 ? { status: "online", text: t } : { status: "offline", text: "" };
  } catch {
    const t = acc.trim();
    return t.length > 0 ? { status: "online", text: t } : { status: "offline", text: "" };
  }
}

/**
 * Combines the internal timeout signal with an optional caller signal (so a new
 * send or unmount can abort the in-flight request) into one signal that aborts
 * when either does. Uses AbortSignal.any where available, with a manual fallback.
 */
function mergeSignals(timeout: AbortSignal, extra?: AbortSignal): AbortSignal {
  if (!extra) return timeout;
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === "function") return anyFn([timeout, extra]);
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  if (timeout.aborted || extra.aborted) ctrl.abort();
  timeout.addEventListener("abort", onAbort);
  extra.addEventListener("abort", onAbort);
  return ctrl.signal;
}
