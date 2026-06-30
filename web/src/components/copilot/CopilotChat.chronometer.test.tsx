// @vitest-environment jsdom
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

// The chat "chronometer" at the UI level: when streamCopilot reports that EVERY
// provider is rate-limited, the composer must show a countdown banner, disable the
// input + send, count DOWN second-by-second, cap the visible wait at 60s, and
// re-enable the instant it elapses. Driven by a mocked streamCopilot so the test
// is deterministic (no network, no providers) and fake timers so the countdown is
// exact. The value math is also covered in copilot-chronometer.test.ts.

// framer-motion → plain tags so AnimatePresence/motion don't gate on animation.
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = ["animate", "initial", "transition", "exit", "variants", "whileHover", "whileTap", "whileInView", "drag", "layout"];
  const make = (tag: string) => (p: Record<string, unknown>) => {
    const c: Record<string, unknown> = {};
    for (const k in p) if (!STRIP.includes(k)) c[k] = p[k];
    return createElement(tag, c);
  };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    // `m` is framer-motion's lightweight LazyMotion API (components import `m as motion`).
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    useReducedMotion: () => false,
  };
});

// The one mock that matters: streamCopilot's resolved value drives the UI state.
const { streamCopilot } = vi.hoisted(() => ({ streamCopilot: vi.fn() }));
vi.mock("@/lib/copilot-client", () => ({ streamCopilot }));

// Deterministic copilot context (forecast/location/air) so the component mounts
// with a ready ctx and a greeting, independent of the real data hooks.
// IMPORTANT: build the forecast/place objects ONCE inside the factory closure and
// return the SAME reference every call. The component's greeting effect depends on
// [forecast, code]; a fresh object each render would re-fire it forever (the real
// context memoizes these — a new ref each render is purely a mock artifact).
vi.mock("@/lib/forecast-context", () => {
  const forecast = {
    latitude: 52.52, longitude: 13.4, timezone: "Europe/Berlin",
    current: { time: "2026-06-04T12:00", temperature: 18, apparentTemperature: 17, weatherCode: 2, isDay: true, windSpeed: 14, windDirection: 250, windGusts: 28, humidity: 60, pressure: 1013, precipitation: 0, cloudCover: 40, uvIndex: 4, visibility: 24000 },
    hourly: [],
    daily: [{ date: "2026-06-04", weatherCode: 2, tempMax: 22, tempMin: 12, precipitationProbability: 10, precipitationSum: 0, sunrise: "2026-06-04T05:00", sunset: "2026-06-04T20:00", uvIndexMax: 5, windSpeedMax: 30 }],
  };
  return { useForecastData: () => ({ forecast }) };
});
vi.mock("@/lib/location-context", () => {
  const place = { id: 1, name: "Berlin", latitude: 52.52, longitude: 13.4, country: "Germany", countryCode: "DE", admin1: "Berlin", timezone: "Europe/Berlin" };
  return { useLocation: () => ({ place, units: "metric" }) };
});
vi.mock("@/lib/hooks", () => ({ useAirQuality: () => ({ data: undefined }) }));
// Keep the greeting trivial so the test never depends on the rule-engine output.
vi.mock("@/lib/copilot-engine", () => ({
  answer: () => "Hi! Ask me about the weather.",
  summarize: () => "Mild and partly cloudy in Berlin.",
}));

import { LocaleProvider } from "@/lib/i18n";
import { CopilotChat } from "./CopilotChat";

// jsdom doesn't implement Element.scrollTo (the chat auto-scrolls on new messages).
if (!HTMLElement.prototype.scrollTo) HTMLElement.prototype.scrollTo = () => {};

// The English copy of chat.rateLimit (LocaleProvider defaults to en).
const RATE_LIMIT_PREFIX = "Rate limit reached";

const renderChat = () => render(<LocaleProvider><CopilotChat /></LocaleProvider>);
const ta = (c: HTMLElement) => c.querySelector("textarea") as HTMLTextAreaElement;
const sendBtn = (c: HTMLElement) => c.querySelector('button[type="submit"]') as HTMLButtonElement;
// The status pill is the only <span> carrying both rounded-full + font-medium
// (the "New chat" button now owns ms-auto, the avatar uses rounded-2xl).
const pill = () => document.querySelector("span.rounded-full.font-medium") as HTMLElement;

/** Type a question and submit the composer, flushing the (mocked) async send. */
async function ask(container: HTMLElement, text = "Is it windy in Berlin?") {
  await act(async () => {
    fireEvent.change(ta(container), { target: { value: text } });
    fireEvent.submit(ta(container).closest("form")!);
    await Promise.resolve();
    await Promise.resolve();
  });
}

afterEach(() => {
  vi.useRealTimers();
  streamCopilot.mockReset();
  sessionStorage.clear(); // the chat now persists to sessionStorage — keep tests isolated
  cleanup();
});

describe("CopilotChat · rate-limit chronometer", () => {
  it("baseline: a fresh chat has the composer ENABLED, no countdown banner", () => {
    const { container } = renderChat();
    expect(ta(container).disabled).toBe(false);
    expect(screen.queryByRole("status")).toBeNull();
    // The intro quick-prompts are offered when idle and not cooling.
    expect(container.querySelectorAll("div.flex-wrap > button").length).toBeGreaterThan(0);
  });

  it("rate-limited → banner with the seconds, Timer pill, input + send DISABLED, prompts hidden", async () => {
    streamCopilot.mockResolvedValue({ status: "rate_limited", text: "", retryAfter: 30 });
    const { container } = renderChat();
    await ask(container);

    const banner = screen.getByRole("status");
    expect(banner.textContent).toContain(RATE_LIMIT_PREFIX);
    expect(banner.textContent).toContain("30s");
    // composer fully locked
    expect(ta(container).disabled).toBe(true);
    expect(sendBtn(container).disabled).toBe(true);
    // placeholder mirrors the countdown
    expect(ta(container).getAttribute("placeholder")).toContain("30s");
    // status pill collapses to the compact "{n}s" timer (not the misleading
    // "local answer shown" text)
    expect(pill().textContent).toContain("30s");
    expect(pill().textContent).not.toContain("answer");
    // quick prompts are hidden while cooling
    expect(container.querySelectorAll("div.flex-wrap > button").length).toBe(0);
  });

  it("counts DOWN as time advances", async () => {
    vi.useFakeTimers();
    streamCopilot.mockResolvedValue({ status: "rate_limited", text: "", retryAfter: 30 });
    const { container } = renderChat();
    await ask(container);
    expect(screen.getByRole("status").textContent).toContain("30s");

    await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
    expect(screen.getByRole("status").textContent).toContain("27s");

    await act(async () => { await vi.advanceTimersByTimeAsync(10_000); });
    expect(screen.getByRole("status").textContent).toContain("17s");
  });

  it("re-enables the composer the instant the countdown elapses", async () => {
    vi.useFakeTimers();
    streamCopilot.mockResolvedValue({ status: "rate_limited", text: "", retryAfter: 5 });
    const { container } = renderChat();
    await ask(container);
    expect(ta(container).disabled).toBe(true);
    expect(screen.getByRole("status")).toBeInTheDocument();

    await act(async () => { await vi.advanceTimersByTimeAsync(5500); });
    expect(screen.queryByRole("status")).toBeNull();
    expect(ta(container).disabled).toBe(false);
    expect(ta(container).getAttribute("placeholder")).not.toContain("5s");
  });

  it("caps the VISIBLE wait at 60s even when the server asks for 900s", async () => {
    streamCopilot.mockResolvedValue({ status: "rate_limited", text: "", retryAfter: 900 });
    const { container } = renderChat();
    await ask(container);
    const banner = screen.getByRole("status");
    expect(banner.textContent).toContain("60s");
    expect(banner.textContent).not.toContain("900s");
  });

  it("blocks further sends while the chronometer is running (no extra requests)", async () => {
    streamCopilot.mockResolvedValue({ status: "rate_limited", text: "", retryAfter: 30 });
    const { container } = renderChat();
    await ask(container, "first question");
    expect(streamCopilot).toHaveBeenCalledTimes(1);

    // Try to ask again while cooling — the send guard must drop it.
    await ask(container, "second question");
    expect(streamCopilot).toHaveBeenCalledTimes(1);
  });

  it("an online answer does NOT start a countdown", async () => {
    streamCopilot.mockResolvedValue({ status: "online", text: "Breezy, ~14 km/h from the west." });
    const { container } = renderChat();
    await ask(container);
    expect(screen.queryByRole("status")).toBeNull();
    expect(ta(container).disabled).toBe(false);
    expect(screen.getByText("Breezy, ~14 km/h from the west.")).toBeInTheDocument();
  });
});

const STORE_KEY = "weathervio.copilot.conversation";

describe("CopilotChat · conversation persistence", () => {
  it("restores a saved conversation on mount (and suppresses the fresh greeting)", async () => {
    sessionStorage.setItem(
      STORE_KEY,
      JSON.stringify([
        { id: 10, role: "user", text: "Earlier wind question" },
        { id: 11, role: "assistant", text: "Earlier grounded answer" },
      ]),
    );
    renderChat();
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText("Earlier wind question")).toBeInTheDocument();
    expect(screen.getByText("Earlier grounded answer")).toBeInTheDocument();
    // The mocked greeting must NOT have been appended over the restored chat.
    expect(screen.queryByText(/Hi! Ask me about the weather/)).toBeNull();
  });

  it("persists new messages so they survive a remount", async () => {
    streamCopilot.mockResolvedValue({ status: "online", text: "It is 12 °C and breezy." });
    const first = renderChat();
    await ask(first.container, "How windy is Berlin?");
    expect(screen.getByText("It is 12 °C and breezy.")).toBeInTheDocument();
    cleanup();

    // Remount (e.g. navigated back) — the conversation comes back from storage.
    renderChat();
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText("How windy is Berlin?")).toBeInTheDocument();
    expect(screen.getByText("It is 12 °C and breezy.")).toBeInTheDocument();
  });

  it("New chat clears the conversation and the saved history", async () => {
    sessionStorage.setItem(STORE_KEY, JSON.stringify([{ id: 10, role: "user", text: "Old conversation msg" }]));
    const { container } = renderChat();
    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText("Old conversation msg")).toBeInTheDocument();

    const newChatBtn = container.querySelector('button[aria-label="New chat"]') as HTMLButtonElement;
    expect(newChatBtn).toBeTruthy();
    await act(async () => { fireEvent.click(newChatBtn); await Promise.resolve(); });

    expect(screen.queryByText("Old conversation msg")).toBeNull();
    // Storage no longer holds the old chat (it may hold the fresh greeting instead).
    expect(sessionStorage.getItem(STORE_KEY) ?? "").not.toContain("Old conversation msg");
  });
});
