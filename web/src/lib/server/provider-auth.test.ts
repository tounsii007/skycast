import { afterEach, describe, expect, it, vi } from "vitest";
import { captureProviderAuth, noteProviderAuthFailure, providerAuthFailure, providerAuthResponse, providerFamily } from "./provider-auth";

afterEach(() => vi.useRealTimers());
describe("provider configuration cooldown", () => {
  it("uses the same forecast family for customer and keyless hosts", () => {
    expect(providerFamily("https://customer-api.open-meteo.com/v1/forecast")).toBe("forecast");
    expect(providerFamily("https://api.open-meteo.com/v1/forecast")).toBe("forecast");
    expect(providerFamily("https://example.com/v1/forecast")).toBeNull();
  });
  it("recognizes a sanitized backend failure as a configuration cooldown", async () => {
    vi.useFakeTimers();
    const response = await captureProviderAuth(Response.json({ error: "upstream_configuration" }, {
      status: 503, headers: { "x-upstream-failure": "configuration", "x-upstream-status": "403", "retry-after": "45" },
    }), "backend-test");
    expect(response?.status).toBe(503);
    expect(response?.headers.get("x-upstream-status")).toBe("403");
    expect(response?.headers.get("retry-after")).toBe("45");
    vi.advanceTimersByTime(45_000);
    expect(providerAuthResponse("backend-test")).toBeNull();
  });
  it("recognizes invalid credentials without misclassifying invalid coordinates", () => {
    expect(providerAuthFailure(400, '{"reason":"The supplied API key is invalid."}')).toBe(true);
    expect(providerAuthFailure(400, "latitude must be between -90 and 90")).toBe(false);
    expect(providerAuthFailure(502, "invalid API key")).toBe(false);
  });
  it("bounds a stalled error body and cancels its reader", async () => {
    vi.useFakeTimers();
    const cancel = vi.fn();
    const pending = captureProviderAuth(new Response(new ReadableStream({ cancel }), { status: 400 }), "stalled-body-test");
    await vi.advanceTimersByTimeAsync(250);
    expect(await pending).toBeNull();
    expect(cancel).toHaveBeenCalledOnce();
  });
  it("reads only the bounded prefix of a provider error", async () => {
    const cancel = vi.fn();
    const response = new Response(new ReadableStream({
      start(controller) { controller.enqueue(new TextEncoder().encode('x'.repeat(4096) + ' invalid API key')); }, cancel,
    }), { status: 400 });
    expect(await captureProviderAuth(response, "large-body-test")).toBeNull();
    expect(cancel).toHaveBeenCalledOnce();
  });
  it("isolates families, hides provider bodies and permits recovery after five minutes", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-29T12:00:00Z"));
    noteProviderAuthFailure("air-test", 400);
    const response = providerAuthResponse("air-test")!;
    expect(response.status).toBe(503);
    expect(response.headers.get("x-upstream-status")).toBe("400");
    expect(response.headers.get("retry-after")).toBe("300");
    expect(await response.json()).toEqual({ error: "upstream_configuration" });
    expect(providerAuthResponse("forecast-test")).toBeNull();
    vi.advanceTimersByTime(300_000);
    expect(providerAuthResponse("air-test")).toBeNull();
  });
});
