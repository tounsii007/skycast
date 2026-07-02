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

  // Node ≥22 ships an experimental `localStorage` global that shadows jsdom's
  // and is inert without `--localstorage-file` (methods missing / throwing).
  // Components that persist preferences (theme, units, place) need a real
  // Storage — install an in-memory implementation whenever the ambient one
  // isn't fully functional.
  const makeMemoryStorage = (): Storage => {
    const map = new Map<string, string>();
    return {
      get length() {
        return map.size;
      },
      clear: () => map.clear(),
      getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
      key: (i: number) => [...map.keys()][i] ?? null,
      removeItem: (k: string) => {
        map.delete(k);
      },
      setItem: (k: string, v: string) => {
        map.set(k, String(v));
      },
    } as Storage;
  };
  const storageBroken = (s: unknown) => {
    try {
      const st = s as Storage;
      st.setItem("__probe__", "1");
      st.removeItem("__probe__");
      return false;
    } catch {
      return true;
    }
  };
  for (const name of ["localStorage", "sessionStorage"] as const) {
    if (storageBroken(window[name])) {
      Object.defineProperty(window, name, { value: makeMemoryStorage(), configurable: true });
    }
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
