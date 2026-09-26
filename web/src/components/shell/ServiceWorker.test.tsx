// @vitest-environment jsdom
/**
 * Der Service Worker darf sich in einem automatisierten Browser NICHT registrieren.
 *
 * Warum das eine eigene Probe braucht: der Fehler ist vollstaendig unsichtbar. Die Seite
 * rendert, nichts wirft, und der einzige Beleg steht im Zugriffslog des Servers — am
 * 25.09.2026 waren es 21.092 Abrufe von /sw.js plus 21.923 und 21.722 der beiden Icons, die
 * sein `install` precacht (sw.js:51), zusammen ~47.000 Anfragen und ~128 MB an einem Tag.
 * 96 % davon von Agenten, die sich selbst als HeadlessChrome ausweisen. Ein Bot-Besuch
 * startet immer mit leerem Profil, liest den Cache also nie — die Arbeit ist reiner Verlust.
 *
 * Die Probe haelt beide Merkmale einzeln fest, weil keines allein genuegt: ein mit `--headless`
 * gestarteter Chrome setzt `navigator.webdriver` NICHT, und ein per CDP gesteuerter Browser
 * muss seinen UA nicht verraten.
 *
 * Und sie haelt den Normalfall fest: ein echter Browser MUSS weiter registrieren, sonst
 * verliert die App still ihre Offline-Huelle.
 */
import { render, cleanup, act } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { ServiceWorker } from "./ServiceWorker";
import { APP_VERSION } from "@/lib/version";

const REAL_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
// Wortgleich aus dem Zugriffslog vom 25.09.2026 (die volumenstaerkste Fassung).
const HEADLESS_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/141.0.7390.37 Safari/537.36";

/** Setzt navigator.serviceWorker/userAgent/webdriver und gibt das register()-Spion zurueck. */
function setupNavigator(opts: { ua: string; webdriver?: boolean }) {
  const register = vi.fn(() => Promise.resolve({ update: () => Promise.resolve() } as unknown as ServiceWorkerRegistration));
  Object.defineProperty(navigator, "serviceWorker", { value: { register }, configurable: true });
  Object.defineProperty(navigator, "userAgent", { value: opts.ua, configurable: true });
  Object.defineProperty(navigator, "webdriver", { value: opts.webdriver ?? false, configurable: true });
  return register;
}

/**
 * Die Komponente registriert erst, wenn das Dokument fertig geladen ist — in jsdom steht
 * readyState auf "complete", der Zweig ueber das load-Ereignis entfaellt also.
 */
async function mount() {
  await act(async () => {
    render(<ServiceWorker />);
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("ServiceWorker", () => {
  it("registriert in einem echten Browser", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const register = setupNavigator({ ua: REAL_UA });
    await mount();
    expect(register).toHaveBeenCalledTimes(1);
    // Die Version MUSS in der URL stehen: daran benennt der Worker seine Caches, und ohne sie
    // ueberlebt der alte Bestand jeden Deploy (der Fall vom 19.09.2026).
    expect(register).toHaveBeenCalledWith(`/sw.js?v=${encodeURIComponent(APP_VERSION)}`);
  });

  it("registriert NICHT, wenn der Agent sich als headless ausweist", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const register = setupNavigator({ ua: HEADLESS_UA });
    await mount();
    expect(register).not.toHaveBeenCalled();
  });

  it("registriert NICHT unter WebDriver-Steuerung, auch mit unverdaechtigem Agenten", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const register = setupNavigator({ ua: REAL_UA, webdriver: true });
    await mount();
    expect(register).not.toHaveBeenCalled();
  });

  it("registriert ausserhalb der Produktion nie", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const register = setupNavigator({ ua: REAL_UA });
    await mount();
    expect(register).not.toHaveBeenCalled();
  });

  it("die Icons, die das Precache holt, stehen wirklich in sw.js", async () => {
    // Haelt die Begruendung der Sperre an ihrer Quelle fest: verschwindet die PRECACHE-Liste,
    // ist die Rechnung oben veraltet und diese Probe soll auffallen.
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const sw = readFileSync(join(process.cwd(), "public", "sw.js"), "utf8");
    expect(sw).toContain('PRECACHE_URLS = ["/", "/pwa-icon.svg", "/icon-maskable.svg"]');
  });
});
