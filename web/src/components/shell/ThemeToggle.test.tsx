// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme-context";
import { THEME_COLORS, THEME_STORAGE_KEY } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

afterEach(cleanup);
beforeEach(() => {
  window.localStorage.removeItem(THEME_STORAGE_KEY);
  delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.remove();
});

const wrap = () =>
  render(
    <ThemeProvider>
      <LocaleProvider>
        <ThemeToggle />
      </LocaleProvider>
    </ThemeProvider>,
  );

describe("ThemeToggle", () => {
  it("mounts on the brand default (dark) and stamps data-theme + theme-color", async () => {
    const { findByTestId } = wrap();
    const btn = await findByTestId("theme-toggle");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
    ).toBe(THEME_COLORS.dark);
    // Not pressed = dark active (pressed means "light on").
    expect(btn.getAttribute("aria-pressed")).toBe("false");
  });

  it("click flips to light: DOM attribute, meta color, storage and ARIA all update", async () => {
    const { findByTestId } = wrap();
    const btn = await findByTestId("theme-toggle");
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content,
    ).toBe(THEME_COLORS.light);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    await waitFor(() => expect(btn.getAttribute("aria-pressed")).toBe("true"));
    // And back:
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("honors a stored light preference on mount", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    const { findByTestId } = wrap();
    const btn = await findByTestId("theme-toggle");
    expect(document.documentElement.dataset.theme).toBe("light");
    await waitFor(() => expect(btn.getAttribute("aria-pressed")).toBe("true"));
  });

  it("exposes a non-empty localized action label", async () => {
    const { findByTestId } = wrap();
    const btn = await findByTestId("theme-toggle");
    expect((btn.getAttribute("aria-label") ?? "").length).toBeGreaterThan(0);
  });
});
