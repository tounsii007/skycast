import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * DER AUSFALL MUSS SICH MESSEN LASSEN.
 *
 * Am 27.09.2026 lief der Copilot in Produktion im Notbetrieb — und von aussen war das
 * nicht zu sehen: POST /api/copilot antwortete mit **200, text/plain, 0 Byte** nach 4,4 s.
 * Ein Wächter, der auf den Statuscode schaut, sieht 200. Einer, der auf eine Ausnahme
 * wartet, sieht keine. Gefunden hat es ein Mensch, der die Seite aufgemacht hat.
 *
 * Diese Tests halten die eine Eigenschaft fest, die den Unterschied macht: der Kopf
 * `x-copilot` nennt die Ursachenklasse — auch dann, wenn der Rumpf leer bleibt.
 *
 * Der leere Rumpf selbst ist KEIN Fehler und wird hier nicht wegtestiert: der Besucher
 * soll eine lokale Antwort sehen statt einer Fehlermeldung. Nur soll der Betreiber es
 * merken.
 */

type J = Record<string, unknown>;

function reqBody(question = "Regnet es?"): J {
  return {
    question,
    lang: "de",
    units: "metric",
    place: { name: "Marburg", country: "Deutschland", latitude: 50.81, longitude: 8.77 },
    now: "2026-09-27T10:00",
    timezone: "Europe/Berlin",
    current: { temperature: 13, apparentTemperature: 12, weatherCode: 3, humidity: 70, windSpeed: 3, windDirection: 180, windGusts: 8, uvIndex: 2, isDay: true },
  };
}
const post = (body: J = reqBody()): Request =>
  new Request("http://test/api/copilot", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const keineSchluessel = () => {
  for (const k of ["ANTHROPIC_API_KEY", "COPILOT_LLM_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY", "WEATHERVIO_BACKEND_ORIGIN"]) {
    vi.stubEnv(k, "");
  }
};

describe("copilot · der Ausfall traegt eine Ursache im Kopf", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("gar kein Anbieter konfiguriert -> 503 + x-copilot: not_configured", async () => {
    keineSchluessel();
    const { POST } = await import("./route");
    const res = await POST(post());
    expect(res.status).toBe(503);
    expect(res.headers.get("x-copilot")).toBe("not_configured");
  });

  it("DER PRODUKTIONSFALL: Schluessel da, aber jeder Anbieter weist sie ab -> 200, leer, x-copilot: providers_unavailable", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq,gemini");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubEnv("GEMINI_API_KEY", "gmk");
    vi.spyOn(console, "error").mockImplementation(() => {});
    // 401 von beiden: genau das, was ein toter Schluessel oder ein leeres Guthaben liefert.
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { message: "invalid api key" } }), { status: 401, headers: { "content-type": "application/json" } })),
    );

    const { POST } = await import("./route");
    const res = await POST(post());

    // Der Besucher bekommt weiterhin 200 und faellt lokal zurueck — das ist Absicht.
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("");
    // ABER: der Betreiber sieht jetzt, WARUM.
    expect(res.headers.get("x-copilot")).toBe("providers_unavailable");
  });

  it("eine gelungene Antwort ist am selben Kopf zu erkennen", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ choices: [{ message: { role: "assistant", content: "Heute bleibt es trocken." }, finish_reason: "stop" }] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    const { POST } = await import("./route");
    const res = await POST(post());
    expect(await res.text()).toBe("Heute bleibt es trocken.");
    expect(res.headers.get("x-copilot")).toBe("answered");
  });

  it("eine Drosselung ist von einem toten Schluessel unterscheidbar", async () => {
    vi.stubEnv("COPILOT_PROVIDER_ORDER", "groq");
    vi.stubEnv("GROQ_API_KEY", "gk");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { code: 429 } }), { status: 429, headers: { "content-type": "application/json", "retry-after": "30" } })),
    );

    const { POST } = await import("./route");
    const res = await POST(post());
    expect(res.status).toBe(429);
    expect(res.headers.get("x-copilot")).toBe("rate_limited");
  });
});
