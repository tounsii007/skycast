// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ForecastFeedback } from "./ForecastFeedback";

vi.mock("@/lib/i18n", () => ({ useLocale: () => ({ code: "en", tag: "en-US", t: (key: string) => ({
  "feedback.question": "Accurate for {city}?", "feedback.yes": "Yes", "feedback.no": "No",
  "feedback.thanks": "Thanks", "feedback.score": "{pct}% agree",
  "lbl.unavailable": "Unavailable", "error.retry": "Try again",
}[key] ?? key) }) }));

afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); });
const reply = (accurate: number, off: number) => new Response(JSON.stringify({ accurate, off, pct: 100 }));

describe("community feedback samples", () => {
  it("accepts one vote at a time and shows thanks only after the store confirms it", async () => {
    let finish!: (response: Response) => void;
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(reply(2, 1))
      .mockImplementationOnce(() => new Promise<Response>(resolve => { finish = resolve; }))
      .mockResolvedValueOnce(reply(3, 1));
    vi.stubGlobal("fetch", fetchMock);
    render(<ForecastFeedback slug="berlin" cc="DE" city="Berlin" />);
    const yes = screen.getByRole("button", { name: "Yes" });
    await waitFor(() => expect(yes).toBeEnabled());
    fireEvent.click(yes);
    expect(yes).toBeDisabled();
    expect(screen.getByRole("button", { name: "No" })).toBeDisabled();
    expect(screen.queryByText("Thanks")).toBeNull();
    expect(localStorage.getItem("weathervio.fb.DE.berlin")).toBeNull();

    await act(async () => finish(new Response(null, { status: 204 })));
    expect(screen.getByRole("status")).toHaveTextContent("Thanks");
    expect(localStorage.getItem("weathervio.fb.DE.berlin")).toBe("accurate");
    expect(await screen.findByText("3/4")).toBeTruthy();
    expect(fetchMock.mock.calls.filter(([, options]) => options?.method === "POST")).toHaveLength(1);
  });

  it("leaves a rejected vote available for retry while retaining the visible tally", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(reply(18, 2))
      .mockResolvedValueOnce(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ForecastFeedback slug="berlin" cc="DE" city="Berlin" />);
    const yes = screen.getByRole("button", { name: "Yes" });
    await waitFor(() => expect(yes).toBeEnabled());
    fireEvent.click(yes);
    expect(await screen.findByRole("status")).toHaveTextContent("Try again");
    expect(yes).toBeEnabled();
    expect(localStorage.getItem("weathervio.fb.DE.berlin")).toBeNull();
    expect(screen.getByText("18/20")).toBeTruthy();
  });
  it("shows two votes without a misleading 100 percent claim", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(2, 0)));
    render(<ForecastFeedback slug="berlin" cc="DE" city="Berlin" />);
    await screen.findByText("2/2");
    expect(screen.queryByText(/100%/)).toBeNull();
    expect(screen.getByText(/Community responses/).textContent).toContain("2/2 accurate");
  });
  it("derives a percentage from validated counts once twenty votes exist", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply(18, 2)));
    render(<ForecastFeedback slug="berlin" city="Berlin" />);
    await screen.findByText("18/20");
    expect(screen.getByText(/90% agree/)).toBeTruthy();
  });
  it("does not display a score when no votes exist", async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply(0, 0));
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ForecastFeedback slug="berlin" city="Berlin" />);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
    expect(container.querySelector("[data-feedback-sample]")).toBeNull();
  });
  it("isolates saved votes and ignores a late response from the previous city", async () => {
    localStorage.setItem("weathervio.fb.DE.berlin", "accurate");
    let resolveBerlin!: (value: Response) => void;
    const fetchMock = vi.fn().mockImplementationOnce(() => new Promise<Response>(resolve => { resolveBerlin = resolve; }))
      .mockResolvedValueOnce(reply(1, 1));
    vi.stubGlobal("fetch", fetchMock);
    const { rerender } = render(<ForecastFeedback slug="berlin" cc="DE" city="Berlin" />);
    await screen.findByText("Thanks");
    rerender(<ForecastFeedback slug="paris" cc="FR" city="Paris" />);
    await screen.findByText("1/2");
    expect(screen.queryByText("Thanks")).toBeNull();
    expect(fetchMock.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => { resolveBerlin(reply(50, 0)); });
    await waitFor(() => expect(screen.queryByText("50/50")).toBeNull());
    expect(screen.getByRole("button", { name: "Yes" })).toBeTruthy();
  });
});
