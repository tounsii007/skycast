// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { Flag } from "./Flag";

// Behaviour of the flag renderer: it serves the BUNDLED static SVG first, RETRIES it up to 4×
// (with backoff) on a transient load error, then falls back to the flagcdn proxy (also retried),
// then to the ISO-code chip — the chain that keeps the /countries grid (~250 flags at once) from
// showing empty placeholders when some loads drop under the burst. See also
// src/lib/flag-bundle.test.ts (asset coverage).
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  cleanup();
});
const img = () => document.querySelector("img");
/** Fire a load error, then flush the scheduled backoff so the retry (or fallthrough) applies. */
const errorThenAdvance = () => {
  fireEvent.error(img()!);
  act(() => vi.advanceTimersByTime(1000));
};

describe("Flag", () => {
  it("renders the bundled static SVG for a valid ISO-2 code (case-insensitive)", () => {
    render(<Flag code="DE" />);
    expect(img()?.getAttribute("src")).toBe("/flags/de.svg");
  });

  // React 19 emits a <link rel="preload" as="image"> for every SSR <img> that is not
  // loading="lazy" / fetchPriority="low". With ~250 flags on /weather-countries that put
  // 1.4 MB of icons at LCP priority in <head>. Lazy keeps on-screen flags immediate and
  // drops both the preloads and the off-screen fetches — so this attribute is load-bearing.
  it("marks the flag lazy so it never becomes a head preload", () => {
    render(<Flag code="fr" />);
    expect(img()?.getAttribute("loading")).toBe("lazy");
    expect(img()?.getAttribute("decoding")).toBe("async");
  });

  it("shows the ISO-code chip (no img) for an invalid / missing code", () => {
    render(<Flag code="X" />);
    expect(img()).toBeNull();
    expect(screen.getByText("X")).toBeTruthy();

    cleanup();
    render(<Flag />);
    expect(img()).toBeNull();
    expect(screen.getByText("🏳")).toBeTruthy();
  });

  it("retries the bundled SVG up to 4× (cache-busted) before leaving the bundle", () => {
    render(<Flag code="fr" />);
    expect(img()?.getAttribute("src")).toBe("/flags/fr.svg");
    // 4 retries: each error schedules a backoff, then re-requests the SAME bundle with a ?r= buster.
    for (const r of [1, 2, 3, 4]) {
      errorThenAdvance();
      expect(img()?.getAttribute("src")).toBe(`/flags/fr.svg?r=${r}`);
    }
    // Only AFTER the 4th retry also fails does it fall through to the flagcdn proxy.
    errorThenAdvance();
    expect(img()?.getAttribute("src")).toBe("/api/tiles/flag/fr.svg");
  });

  it("recovers from a single transient error without leaving the bundled flag", () => {
    render(<Flag code="fr" />);
    errorThenAdvance(); // one blip → retry the SAME bundled asset, do NOT downgrade
    expect(img()?.getAttribute("src")).toBe("/flags/fr.svg?r=1");
    // If the retry loads, the <img> simply stays — no fallback img/text is ever shown.
    expect(screen.queryByText("FR")).toBeNull();
  });

  it("falls back bundle → flagcdn proxy → ISO-code chip once each source's retries are exhausted", () => {
    render(<Flag code="fr" />);
    // Exhaust the bundle (initial + 4 retries = 5 errors) → proxy.
    for (let i = 0; i < 5; i++) errorThenAdvance();
    expect(img()?.getAttribute("src")).toBe("/api/tiles/flag/fr.svg");
    // Exhaust the proxy (initial + 4 retries = 5 errors) → ISO code chip.
    for (let i = 0; i < 5; i++) errorThenAdvance();
    expect(img()).toBeNull();
    expect(screen.getByText("FR")).toBeTruthy();
  });

  it("re-resets the fallback chain + retry budget when the country code changes", () => {
    const { rerender } = render(<Flag code="fr" />);
    errorThenAdvance(); // fr → retrying the bundle (?r=1)
    expect(img()?.getAttribute("src")).toBe("/flags/fr.svg?r=1");
    rerender(<Flag code="jp" />); // new country → clean bundled asset, attempt reset
    expect(img()?.getAttribute("src")).toBe("/flags/jp.svg");
  });

  it("labels the flag for assistive tech, or hides it decoratively", () => {
    render(<Flag code="it" label="Italy" />);
    expect(img()!.getAttribute("alt")).toBe("Italy");

    cleanup();
    render(<Flag code="it" />); // decorative (sits next to its own country name)
    // Never alt="": Bing Webmaster counts an empty alt as missing. The ISO code is the alt, and
    // aria-hidden keeps it silent beside the country name.
    expect(img()?.getAttribute("alt")).toBe("IT");
    expect(img()?.getAttribute("aria-hidden")).toBe("true");
  });
});
