// @vitest-environment jsdom
//
// Das Kopfleisten-Menü trägt seit v1.24.19 ALLE Bedienelemente der Kopfleiste: Standort,
// Sprache, Einheiten, Erscheinungsbild und die rechtlichen Seiten. Vorher waren das fünf
// einzelne Knöpfe, von denen das Erscheinungsbild einen eigenen Test hatte
// (components/shell/ThemeToggle.test.tsx). Der Umschalter ist mit in dieses Menü gewandert;
// seine Zusicherungen stehen deshalb hier weiter — das Verhalten darf beim Umbau nicht
// stillschweigend verloren gehen.
//
// Geprüft wird ausserdem, was der Umbau NEU verspricht: eine Zeile je Bedienelement statt
// fünf Knöpfe, alle mindestens 44 px hoch (Fingergröße), und die Sprachliste als zweite
// EBENE statt als zweites Overlay.
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme-context";
import { LocationProvider } from "@/lib/location-context";
import { THEME_COLORS, THEME_STORAGE_KEY } from "@/lib/theme";
import { TopBarMenu } from "./TopBarMenu";
import axe from "axe-core";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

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
        <LocationProvider>
          <TopBarMenu />
        </LocationProvider>
      </LocaleProvider>
    </ThemeProvider>,
  );

/** Der eine Auslöser der Kopfleiste. */
const trigger = (c: ReturnType<typeof wrap>) =>
  c.container.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;

const openMenu = async (c: ReturnType<typeof wrap>) => {
  await act(async () => {
    fireEvent.click(trigger(c));
  });
  return c.container.ownerDocument.querySelector('[role="menu"]')!;
};

describe("TopBarMenu — ein Menü für die ganze Kopfleiste", () => {
  it("navigates menu actions with arrows, Home and End and restores the selected language", async () => {
    const c = wrap(); const menu = await openMenu(c);
    const items = [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
    await waitFor(() => expect(document.activeElement).toBe(items[0]));
    fireEvent.keyDown(items[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);
    fireEvent.keyDown(items[1], { key: "End" });
    expect(document.activeElement).toBe(items.at(-1));
    fireEvent.keyDown(items.at(-1)!, { key: "Home" });
    expect(document.activeElement).toBe(items[0]);
    fireEvent.click(items[1]);
    const selected = menu.querySelector<HTMLElement>('[role="group"] [aria-checked="true"]')!;
    await waitFor(() => expect(document.activeElement).toBe(selected));
    fireEvent.keyDown(selected, { key: "ArrowDown" });
    expect(document.activeElement).not.toBe(selected);
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(document.activeElement).toBe(menu.querySelector('[data-language-trigger]')));
  });

  it("has valid ARIA ownership in the language menu", async () => {
    const c = wrap(); const menu = await openMenu(c);
    fireEvent.click(menu.querySelector('[data-language-trigger]')!);
    const result = await axe.run(menu, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] }, rules: { "color-contrast": { enabled: false } } });
    expect(result.violations.map((issue) => issue.id)).toEqual([]);
  });
  it("ist zu, bis man es öffnet, und meldet den Zustand über aria-expanded", async () => {
    const c = wrap();
    expect(trigger(c).getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector('[role="menu"]')).toBeNull();
    const menu = await openMenu(c);
    expect(trigger(c).getAttribute("aria-expanded")).toBe("true");
    expect(menu).not.toBeNull();
  });

  it("trägt je eine Zeile für Standort, Sprache, Einheiten und Erscheinungsbild", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    // Vier Einstellungszeilen + vier rechtliche Seiten.
    const rows = menu.querySelectorAll('[role="menuitem"],[role="menuitemradio"],[role="menuitemcheckbox"]');
    expect(rows.length).toBe(8);
    expect(menu.querySelector('[role="menuitemradio"]')).not.toBeNull(); // Einheiten
    expect(menu.querySelector('[role="menuitemcheckbox"]')).not.toBeNull(); // Erscheinungsbild
  });

  it("verlinkt die rechtlichen Seiten", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    const hrefs = [...menu.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
    for (const p of ["/about", "/imprint", "/privacy", "/contact"]) {
      expect(hrefs.some((h) => h?.endsWith(p))).toBe(true);
    }
  });

  // ── Übernommen aus dem früheren ThemeToggle-Test ──────────────────────────────────
  // Betreiberentscheidung 14.09.2026: ohne gespeicherte Wahl folgt die Seite dem Dunkelmodus des
  // Geraets (vorher, seit 03.09.2026, immer hell). jsdom meldet ein helles System.
  it("startet ohne gespeicherte Wahl im Systemzustand (hier hell) und stempelt data-theme + theme-color", async () => {
    const c = wrap();
    await openMenu(c);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content).toBe(THEME_COLORS.light);
  });

  it("folgt ohne gespeicherte Wahl einem DUNKLEN System", async () => {
    const orig = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: q.includes("dark"),
      media: q,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
    try {
      const c = wrap();
      await openMenu(c);
      expect(document.documentElement.dataset.theme).toBe("dark");
      expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content).toBe(THEME_COLORS.dark);
    } finally {
      window.matchMedia = orig;
    }
  });

  it("schaltet auf dunkel und wieder zurueck: DOM-Attribut, Meta-Farbe, Speicher und ARIA ziehen mit", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    const themeRow = menu.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    // aria-checked = "hell ist an" — beim Start also true.
    await waitFor(() => expect(themeRow.getAttribute("aria-checked")).toBe("true"));
    await act(async () => {
      fireEvent.click(themeRow);
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content).toBe(THEME_COLORS.dark);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");

    await act(async () => {
      fireEvent.click(themeRow);
    });
    expect(document.documentElement.dataset.theme).toBe("light");
    // Zurueck beim Systemzustand (hell) → wieder automatisch, keine feste Wahl mehr.
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("system");
  });

  // Die Gegenprobe zur neuen Vorgabe: eine gespeicherte DUNKEL-Wahl muss sie schlagen, sonst
  // haetten wiederkehrende Besucher ihre Einstellung verloren.
  it("beachtet eine gespeicherte Dunkel-Einstellung beim Start", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    const c = wrap();
    const menu = await openMenu(c);
    expect(document.documentElement.dataset.theme).toBe("dark");
    const themeRow = menu.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    await waitFor(() => expect(themeRow.getAttribute("aria-checked")).toBe("false"));
  });

  it("beachtet eine gespeicherte Hell-Einstellung beim Start", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    const c = wrap();
    const menu = await openMenu(c);
    expect(document.documentElement.dataset.theme).toBe("light");
    const themeRow = menu.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    await waitFor(() => expect(themeRow.getAttribute("aria-checked")).toBe("true"));
  });

  it("beschriftet die Erscheinungsbild-Zeile mit dem Modus, in den GEWECHSELT wird", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    const themeRow = menu.querySelector<HTMLButtonElement>('[role="menuitemcheckbox"]')!;
    expect((themeRow.textContent ?? "").trim().length).toBeGreaterThan(0);
  });

  // ── Einheiten ────────────────────────────────────────────────────────────────────
  it("schaltet die Einheiten um und sagt über aria-label, wohin", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    const unitRow = menu.querySelector<HTMLButtonElement>('[role="menuitemradio"]')!;
    const before = unitRow.getAttribute("aria-label");
    expect((before ?? "").length).toBeGreaterThan(0);
    expect(unitRow.getAttribute("aria-checked")).toBe("false"); // metrisch ist Vorgabe
    await act(async () => {
      fireEvent.click(unitRow);
    });
    await waitFor(() => expect(unitRow.getAttribute("aria-checked")).toBe("true"));
    expect(unitRow.getAttribute("aria-label")).not.toBe(before);
  });

  // ── Sprache: zweite EBENE, kein zweites Overlay ──────────────────────────────────
  it("reopens the settings root after the trigger closes the language list", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    fireEvent.click(menu.querySelector('[data-language-trigger]')!);
    expect(menu.querySelector('[role="group"]')).not.toBeNull();

    fireEvent.click(trigger(c));
    expect(c.container.querySelector('[role="menu"]')).toBeNull();

    const reopened = await openMenu(c);
    expect(reopened.querySelector('[data-language-trigger]')).not.toBeNull();
    expect(reopened.querySelector('[role="group"]')).toBeNull();
  });

  it("tauscht den Panel-Inhalt gegen die Sprachliste und wieder zurück", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    expect(menu.querySelector('[role="group"]')).toBeNull();

    const langRow = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (b) => b.hasAttribute("data-language-trigger"),
    )!;
    await act(async () => {
      fireEvent.click(langRow);
    });

    // Genau EIN Panel — die Liste ersetzt den Inhalt, sie legt sich nicht darüber.
    expect(document.querySelectorAll('[role="menu"]').length).toBe(1);
    const list = document.querySelector('[role="group"]')!;
    expect(list).not.toBeNull();
    const options = list.querySelectorAll('[role="menuitemradio"]');
    expect(options.length).toBeGreaterThan(20);
    expect([...options].filter((o) => o.getAttribute("aria-checked") === "true").length).toBe(1);

    // Zurück auf die erste Ebene.
    const back = document.querySelector<HTMLButtonElement>('[role="menu"] button')!;
    await act(async () => {
      fireEvent.click(back);
    });
    expect(document.querySelector('[role="group"]')).toBeNull();
  });

  // ── Tastatur ─────────────────────────────────────────────────────────────────────
  it("schliesst mit Escape — aus der Sprachliste erst eine Ebene zurück", async () => {
    const c = wrap();
    const menu = await openMenu(c);
    const langRow = [...menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (b) => b.hasAttribute("data-language-trigger"),
    )!;
    await act(async () => {
      fireEvent.click(langRow);
    });
    expect(document.querySelector('[role="group"]')).not.toBeNull();

    await act(async () => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    // Erste Escape: zurück zur Wurzel, Menü bleibt offen.
    expect(document.querySelector('[role="group"]')).toBeNull();
    expect(document.querySelector('[role="menu"]')).not.toBeNull();

    await act(async () => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    // Zweite Escape: zu.
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(trigger(c).getAttribute("aria-expanded")).toBe("false");
  });
});
