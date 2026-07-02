// @vitest-environment jsdom
import { render, screen, cleanup, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { NotFoundView } from "./NotFoundView";

// Capture router.replace so we can assert the 404 → overview default redirect.
const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace, prefetch: vi.fn() }),
  usePathname: () => "/",
}));

afterEach(() => {
  cleanup();
  replace.mockReset();
  vi.useRealTimers();
});
beforeEach(() => {
  vi.useFakeTimers();
  // Pin the resolved locale to plain "en": with a functional Storage (see
  // setup-dom.ts) the provider would otherwise fall through to
  // navigator.language (jsdom: "en-US") and the /<lang> assertions drift.
  window.localStorage.setItem("weathervio.locale", "en");
});

const renderNF = () =>
  render(
    <LocaleProvider>
      <NotFoundView />
    </LocaleProvider>,
  );

describe("NotFoundView — overview is the default landing for invalid paths / 404", () => {
  it("shows the branded 404 (status + context stay visible)", () => {
    renderNF();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("404");
  });

  it("redirects to the language overview route (/<lang>) after the beat", () => {
    renderNF();
    expect(replace).not.toHaveBeenCalled(); // not immediate — the 404 is shown first
    act(() => vi.advanceTimersByTime(2500));
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/en"); // default locale → prefixed overview
  });

  it("offers the overview as the first onward link, prefixed with the locale", () => {
    renderNF();
    const overview = screen.getByRole("link", { name: /overview|dashboard/i });
    expect(overview.getAttribute("href")).toBe("/en");
  });

  it("does not redirect if it unmounts before the timer fires (no stray navigation)", () => {
    const { unmount } = renderNF();
    unmount();
    act(() => vi.advanceTimersByTime(5000));
    expect(replace).not.toHaveBeenCalled();
  });
});
