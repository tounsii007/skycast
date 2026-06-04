import type { CopilotContext } from "./copilot-engine";

export interface CopilotTurn {
  role: "user" | "assistant";
  text: string;
}

/**
 * Streams an answer from the server-side Claude copilot (`/api/copilot`),
 * invoking [onChunk] for each text fragment as it arrives. Passes the recent
 * conversation as memory so follow-ups resolve in context. Returns the full
 * answer text, or `null` on any failure (unconfigured 503, network error,
 * timeout, empty stream) so the caller can fall back to the on-device rule
 * engine. Never throws. The API key lives only on the server.
 */
export async function streamCopilot(
  question: string,
  ctx: CopilotContext,
  history: CopilotTurn[],
  onChunk: (chunk: string) => void,
): Promise<string | null> {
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
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok || !res.body) return null;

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
    return t.length > 0 ? t : null;
  } catch {
    const t = acc.trim();
    return t.length > 0 ? t : null;
  }
}
