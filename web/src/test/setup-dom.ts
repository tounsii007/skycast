// Vitest setup: jest-dom matchers + minimal browser polyfills for the jsdom
// component/integration tests (data-only tests run in the node env and are
// unaffected — the polyfills are guarded by `typeof window`).
import "@testing-library/jest-dom/vitest";

if (typeof window !== "undefined") {
  if (!window.matchMedia) {
    // Minimal matchMedia stub. Report prefers-reduced-motion = true so motion-gated
    // components (e.g. CountUp via useReducedMotion) render their FINAL value
    // synchronously instead of a rAF tween that never ticks under jsdom — keeps
    // value assertions deterministic. All other queries stay unmatched.
    window.matchMedia = ((query: string) => ({
      matches: /prefers-reduced-motion/.test(query),
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return false;
      },
    })) as unknown as typeof window.matchMedia;
  }

  const g = globalThis as unknown as Record<string, unknown>;
  if (!g.ResizeObserver) {
    g.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  if (!g.IntersectionObserver) {
    g.IntersectionObserver = class {
      root = null;
      rootMargin = "";
      thresholds: number[] = [];
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    };
  }
}
