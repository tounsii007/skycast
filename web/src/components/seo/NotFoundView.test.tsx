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

  it("STAYS on the 404 — no automatic redirect to the overview", () => {
    // It used to router.replace() to the overview after 2.5 s. An unknown or mistyped place
    // ("/de/weather/germany/xyzqwertz-dorf") then silently became the home page of the visitor's
    // own city, without a word that the place was not found (live, 12.09.2026).
    renderNF();
    act(() => vi.advanceTimersByTime(10_000));
    expect(replace).not.toHaveBeenCalled();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("404");
  });

  it("offers the overview as the first onward link, at the canonical URL for the locale", () => {
    // English is the UN-PREFIXED tree, so its overview is "/" and not "/en". A /en/… URL answers
    // 200 and cross-canonicalises, i.e. it is a crawlable duplicate of the canonical one.
    renderNF();
    const overview = screen.getByRole("link", { name: /overview|dashboard/i });
    expect(overview.getAttribute("href")).toBe("/");
  });

  it("offers the search as an onward link", () => {
    renderNF();
    const links = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(links).toContain("/search");
  });
});
