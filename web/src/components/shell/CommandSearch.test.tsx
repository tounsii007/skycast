// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, act, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

// framer-motion → plain DOM elements so AnimatePresence/motion don't gate the
// overlay behind animation lifecycles (we just want the static structure).
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = [
    "animate", "initial", "transition", "exit", "variants",
    "whileHover", "whileTap", "whileInView", "drag", "layout",
  ];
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
  };
});

// Shared mock fns declared via vi.hoisted so they exist before the hoisted
// vi.mock factories below reference them.
const { setPlace, geocode, toggleFavorite, saved, routerPush } = vi.hoisted(() => ({
  setPlace: vi.fn(),
  toggleFavorite: vi.fn(),
  routerPush: vi.fn(), 
  saved: { favorites: [] as Array<{ id: number; name: string; countryCode: string; country: string }>, recents: [] as Array<{ id: number; name: string; countryCode: string; country: string }> },
  // Geocode resolves to a single realistic GeoPlace (every required field of
  // the GeoPlace type is present) so typing yields a deterministic result row.
  geocode: vi.fn().mockResolvedValue([
    {
      id: 1,
      name: "Berlin",
      latitude: 52.52,
      longitude: 13.4,
      country: "Germany",
      countryCode: "DE",
      admin1: "Berlin",
      timezone: "Europe/Berlin",
      featureCode: "PPLC",
    },
  ]),
}));

// Location context: hand the component a no-op setter and no recents, so the
// list is driven purely by the (mocked) geocode results.
vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({ setPlace, ...saved, isFavorite: () => false, toggleFavorite }),
}));

vi.mock("@/lib/open-meteo", () => ({ geocode }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush }),
})); 

import { LocaleProvider } from "@/lib/i18n";
import { CommandSearch } from "./CommandSearch";

// The real English placeholder resolves from STRINGS.en (which wins over the
// EXTRA fallback in i18n's `t`). Match the stable shared prefix so the test is
// not brittle about the trailing word / ellipsis.
const PLACEHOLDER_PREFIX = "Search any city, town or village";

// Auto-cleanup is not wired up globally (vitest `globals` is off), so unmount
// between tests to avoid duplicate dialogs leaking across cases.
afterEach(() => {
  cleanup();
  saved.favorites = [];
  saved.recents = [];
  routerPush.mockClear();
});  

const renderOpen = (open: boolean) =>
  render(
    <LocaleProvider>
      <CommandSearch open={open} onClose={vi.fn()} />
    </LocaleProvider>,
  );

/**
 * Die Tastaturbedienung des Dialogs, live nachgestellt (27.09.2026 auf /de/uv-index):
 * Ausloeser fokussiert -> Enter oeffnet -> Fokus steht im Suchfeld -> 15x Tab bleiben alle im
 * Dialog -> Escape schliesst -> der Fokus kehrt zum Ausloeser zurueck. Das ist das
 * WAI-ARIA-Dialogmuster, und es sass. Nur stand davon nichts im Test — und genau solche
 * Zusagen fallen bei einem Umbau lautlos weg.
 *
 * NICHT hier festgehalten: dass der Fokus beim Oeffnen INS Suchfeld springt und beim
 * Schliessen zum Ausloeser zurueckkehrt. Beides macht die Komponente selbst (useEffect auf
 * `open`, `restoreRef`), und beides ist live belegt — in jsdom aber nicht: dort bleibt
 * `document.activeElement` nach dem Mount auf <body>, der Fokusaufruf des Effekts kommt nicht
 * an. Eine gruene Zusage, die das Verhalten gar nicht ausfuehrt, waere schlechter als keine.
 */
describe("CommandSearch: Tastatur", () => {
  it("offers a favorite before recents in empty search and selects it with the keyboard", () => {
    const paris = { id: 2, name: "Paris", countryCode: "FR", country: "France" };
    const berlin = { id: 1, name: "Berlin", countryCode: "DE", country: "Germany" };
    saved.favorites = [paris];
    saved.recents = [berlin, paris];
    setPlace.mockClear();
    renderOpen(true);
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0].textContent).toContain("Paris");
    expect(options[1].textContent).toContain("Berlin");
    const input = () => screen.getByRole("combobox");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(input()).toHaveAttribute("aria-activedescendant", options[1].id);
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(setPlace).toHaveBeenCalledExactlyOnceWith(paris);
  });

  it("does not select a place when Enter confirms an IME composition", async () => {
    setPlace.mockClear();
    renderOpen(true);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Berlin" } });
    await screen.findByRole("option");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter", isComposing: true });
    expect(setPlace).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter", keyCode: 229 });
    expect(setPlace).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(setPlace).toHaveBeenCalledOnce();
  });

  it("keeps the favorite action outside the listbox and never selects a place on its Enter key", async () => {
    setPlace.mockClear(); toggleFavorite.mockClear();
    renderOpen(true);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Berlin" } });
    await screen.findByRole("option");
    const favorite = screen.getByRole("button", { name: /add.*favou?rite.*Berlin/i });
    expect(screen.getByRole("listbox").contains(favorite)).toBe(false);
    fireEvent.keyDown(favorite, { key: "Enter" });
    fireEvent.click(favorite);
    expect(toggleFavorite).toHaveBeenCalledOnce();
    expect(setPlace).not.toHaveBeenCalled();
    const { default: axe } = await import("axe-core");
    const result = await axe.run(screen.getByRole("dialog"), { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] }, rules: { "color-contrast": { enabled: false } } });
    expect(result.violations.map((issue) => issue.id)).toEqual([]);
  });
  it("schliesst auf Escape", () => {
    const onClose = vi.fn();
    render(
      <LocaleProvider>
        <CommandSearch open onClose={onClose} />
      </LocaleProvider>,
    );
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });

  it("haelt Tab im Dialog: hinter dem letzten Element geht es wieder zum ersten", () => {
    renderOpen(true);
    const dialog = screen.getByRole("dialog");
    const fokussierbar = [...dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    expect(fokussierbar.length).toBeGreaterThan(1);
    const letztes = fokussierbar[fokussierbar.length - 1];
    letztes.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement).toBe(fokussierbar[0]);
  });

  it("haelt Shift+Tab im Dialog: vor dem ersten Element geht es zum letzten", () => {
    renderOpen(true);
    const dialog = screen.getByRole("dialog");
    const fokussierbar = [...dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
    fokussierbar[0].focus();
    fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(fokussierbar[fokussierbar.length - 1]);
  });
});

describe("CommandSearch overlay", () => {
  it("does not select results belonging to the previous query while the new query is pending", async () => {
    setPlace.mockClear();
    renderOpen(true);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Berlin" } });
    await screen.findByRole("option", { name: /Berlin/ });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Frankfurt" } });
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(setPlace).not.toHaveBeenCalled();
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
  });

  it("ignores a superseded response even if the geocoder completes after cancellation", async () => {
    let resolveOld!: (value: unknown[]) => void;
    const old = new Promise<unknown[]>(resolve => { resolveOld = resolve; });
    geocode.mockClear();
    geocode.mockImplementationOnce(() => old);
    renderOpen(true);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Paris" } });
    await waitFor(() => expect(geocode).toHaveBeenCalledOnce());
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Berlin" } });
    await screen.findByRole("option", { name: /Berlin/ });
    await act(async () => { resolveOld([]); await old; });
    expect(screen.getByRole("option", { name: /Berlin/ })).toBeInTheDocument();
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "false");
  });

  it("exposes a modal dialog with the search field and current-location row when open", () => {
    renderOpen(true);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");

    // Search input is present with the English placeholder.
    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    expect(input).toBeInTheDocument();

    // The "Use my current location" action row is rendered.
    expect(
      screen.getByText("Use my current location"),
    ).toBeInTheDocument();
  });

  it("does NOT render the dialog when open={false}", () => {
    renderOpen(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Use my current location"),
    ).not.toBeInTheDocument();
  });

  it("calls geocode (debounced) with the typed query after the user types", async () => {
    geocode.mockClear();
    // Pin the resolved locale to plain "en": with a functional Storage (see
    // setup-dom.ts) the provider would otherwise fall through to
    // navigator.language (jsdom: "en-US"); an explicit saved choice wins over
    // nav detection, keeping the third-arg assertion below deterministic.
    window.localStorage.setItem("weathervio.locale", "en");
    renderOpen(true);

    const input = screen.getByPlaceholderText(
      new RegExp(PLACEHOLDER_PREFIX),
    ) as HTMLInputElement;

    fireEvent.change(input, { target: { value: "Berlin" } });
    expect(input.value).toBe("Berlin");

    // 240ms debounce in the component → wait for the effect's timeout to fire.
    await waitFor(() => expect(geocode).toHaveBeenCalled());

    // First positional arg is the query string; the active language ("en") is
    // forwarded as the third arg.
    const call = geocode.mock.calls[0];
    expect(call[0]).toBe("Berlin");
    expect(call[2]).toBe("en");
  });

  it("debounce holds: geocode is NOT fired before the 240ms timer elapses (fake timers)", () => {
    vi.useFakeTimers();
    try {
      geocode.mockClear();

      act(() => {
        render(
          <LocaleProvider>
            <CommandSearch open={true} onClose={vi.fn()} />
          </LocaleProvider>,
        );
      });

      const input = screen.getByPlaceholderText(
        new RegExp(PLACEHOLDER_PREFIX),
      ) as HTMLInputElement;

      act(() => {
        fireEvent.change(input, { target: { value: "Berlin" } });
      });

      // Just before the debounce window closes: still not called.
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(geocode).not.toHaveBeenCalled();

      // Cross the 240ms threshold: the geocode call is dispatched.
      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(geocode).toHaveBeenCalledTimes(1);
      expect(geocode.mock.calls[0][0]).toBe("Berlin");
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders the geocoded result row (Berlin) after typing", async () => {
    geocode.mockClear();
    renderOpen(true);

    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    fireEvent.change(input, { target: { value: "Berlin" } });

    // Result list is populated from the resolved geocode promise.
    expect(await screen.findByRole("option", { name: /Berlin/ })).toBeInTheDocument();
  });

  it("shows the empty-state hint when there is no query and no recents", () => {
    // Location context mock supplies recents: [] → with an empty query the panel
    // would otherwise be blank apart from the "use my location" row. (U3)
    renderOpen(true);
    expect(screen.getByText("Search for a place")).toBeInTheDocument();
  });

  it("surfaces a localized message when geolocation permission is denied (U1)", async () => {
    // Stub the geolocation API: getCurrentPosition invokes the error callback
    // with a PERMISSION_DENIED code, the silent dead end we now report.
    const getCurrentPosition = vi.fn((_ok, err) =>
      err({ code: 1, PERMISSION_DENIED: 1 }),
    );
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition },
    });
    try {
      renderOpen(true);
      fireEvent.click(screen.getByText("Use my current location"));

      // The denied copy (map.locateDenied) is announced inline via role="alert".
      const alert = await screen.findByRole("alert");
      expect(alert).toHaveTextContent("Location access denied");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps the selected place when an older device-location request finishes", async () => {
    let providePosition!: PositionCallback;
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("navigator", { ...navigator, geolocation: {
      getCurrentPosition: (success: PositionCallback) => { providePosition = success; },
    } });
    const paris = { id: 2, name: "Paris", countryCode: "FR", country: "France" };
    saved.favorites = [paris];
    setPlace.mockClear();
    try {
      renderOpen(true);
      fireEvent.click(screen.getByText("Use my current location"));
      fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
      await act(async () => providePosition({ coords: { latitude: 52.52, longitude: 13.4 } } as GeolocationPosition));
      expect(setPlace).toHaveBeenCalledExactlyOnceWith(paris);
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("aborts a reverse-geocode lookup when the dialog closes", async () => {
    let providePosition!: PositionCallback;
    let complete!: (result: Response) => void;
    const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
      new Promise(resolve => { complete = resolve; }),
    );
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("navigator", { ...navigator, geolocation: {
      getCurrentPosition: (success: PositionCallback) => { providePosition = success; },
    } });
    setPlace.mockClear();
    try {
      renderOpen(true);
      fireEvent.click(screen.getByText("Use my current location"));
      const callback = providePosition({ coords: { latitude: 52.52, longitude: 13.4 } } as GeolocationPosition);
      const signal = fetch.mock.calls[0][1].signal;
      fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
      expect(signal?.aborted).toBe(true);
      await act(async () => { complete(Response.json({ city: "Berlin" })); await callback; });
      expect(setPlace).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("keeps the panel busy while the debounced search is on its way (U6)", async () => {
    // Between the second character and the response there is no hint, no results and — before
    // this — nothing at all: the panel body collapsed to the location row and jumped back open
    // when results landed. Placeholder rows hold the height and mark the listbox busy.
    geocode.mockClear();
    renderOpen(true);
    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    fireEvent.change(input, { target: { value: "Ber" } });

    expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "true");
    // The pre-search hint must NOT be what fills the gap — a search IS running.
    expect(screen.queryByText("Search for a place")).not.toBeInTheDocument();

    await screen.findByRole("option", { name: /Berlin/ });
    await waitFor(() => expect(screen.getByRole("listbox")).toHaveAttribute("aria-busy", "false"));
  });

  it("announces the result COUNT once the search lands, and stays silent before that", async () => {
    geocode.mockClear();
    renderOpen(true);
    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    fireEvent.change(input, { target: { value: "Berlin" } });

    // Announcing on every keystroke drowns out the result; it used to read out the PLACEHOLDER.
    expect(screen.getByRole("status")).toHaveTextContent("");

    await screen.findByRole("option", { name: /Berlin/ });
    // ONE result reads "1 place found": search.resultCount is an ICU plural and the call
    // site fills it through icuFormat(), so the live region no longer announces "1 places".
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("1 place found"));
  });

  it("gives the search field a real accessible name and input hygiene (U9)", () => {
    renderOpen(true);
    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    expect(input).toHaveAccessibleName(new RegExp(PLACEHOLDER_PREFIX));
    expect(input).toHaveAttribute("type", "search");
    expect(input).toHaveAttribute("autocomplete", "off");
    expect(input).toHaveAttribute("spellcheck", "false");
    expect(input).toHaveAttribute("enterkeyhint", "search");
    // /api/geocode 400s past 120 chars, and the UI could only report that as an outage with a
    // Retry button that could never succeed. The field no longer lets the query get there.
    expect(input).toHaveAttribute("maxlength", "120");
  });
  it("forgets the query when the dialog closes, so reopening starts clean", async () => {
    // The reset hung on requestAnimationFrame, which a backgrounded tab never runs — closing
    // and reopening then showed the previous search still sitting there.
    geocode.mockClear();
    const { rerender } = render(
      <LocaleProvider>
        <CommandSearch open onClose={vi.fn()} />
      </LocaleProvider>,
    );
    const input = screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX));
    fireEvent.change(input, { target: { value: "Berlin" } });
    await screen.findByRole("option", { name: /Berlin/ });

    rerender(
      <LocaleProvider>
        <CommandSearch open={false} onClose={vi.fn()} />
      </LocaleProvider>,
    );
    rerender(
      <LocaleProvider>
        <CommandSearch open onClose={vi.fn()} />
      </LocaleProvider>,
    );

    expect(screen.getByPlaceholderText(new RegExp(PLACEHOLDER_PREFIX))).toHaveValue("");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });
});

describe("CommandSearch: kanonische Stadt-URL", () => {
  async function waehleBerlin() {
    renderOpen(true);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "Berlin" } });
    const option = await screen.findByRole("option", { name: /Berlin/ });
    fireEvent.click(option);
  }

  it("navigiert nach der Auswahl zur Stadt-URL (en ohne Praefix) und setzt den Ort", async () => {
    window.localStorage.setItem("weathervio.locale", "en");
    setPlace.mockClear();
    const fetch = vi.fn(async () =>
      Response.json({ path: "/weather/de/berlin" }),
    );
    vi.stubGlobal("fetch", fetch);
    try {
      await waehleBerlin();
      await waitFor(() => expect(routerPush).toHaveBeenCalledExactlyOnceWith("/weather/de/berlin"));
      expect(fetch).toHaveBeenCalledWith(
        "/api/place?lat=52.52&lon=13.4",
        expect.objectContaining({ signal: expect.anything() }),
      );
      // setPlace (Enrichment/Persistenz) laeuft wie bisher, sofort bei der Auswahl.
      expect(setPlace).toHaveBeenCalledOnce();
      expect(setPlace.mock.calls[0][0]).toMatchObject({ name: "Berlin", latitude: 52.52 });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("stellt der Stadt-URL das Sprachpraefix voran (de)", async () => {
    window.localStorage.setItem("weathervio.locale", "de");
    const fetch = vi.fn(async () => Response.json({ path: "/weather/de/berlin" }));
    vi.stubGlobal("fetch", fetch);
    try {
      await waehleBerlin();
      await waitFor(() => expect(routerPush).toHaveBeenCalledExactlyOnceWith("/de/weather/de/berlin"));
    } finally {
      vi.unstubAllGlobals();
      window.localStorage.setItem("weathervio.locale", "en");
    }
  });

  it("bleibt beim bisherigen setPlace-Verhalten, wenn /api/place fehlschlaegt", async () => {
    window.localStorage.setItem("weathervio.locale", "en");
    setPlace.mockClear();
    const fetch = vi.fn(async () => {
      throw new Error("offline");
    });
    vi.stubGlobal("fetch", fetch);
    try {
      await waehleBerlin();
      await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
      // Kurz warten, damit ein (fehlerhafter) spaeter Push noch auffallen wuerde.
      await act(async () => {
        await Promise.resolve();
      });
      expect(setPlace).toHaveBeenCalledOnce();
      expect(routerPush).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
}); 
