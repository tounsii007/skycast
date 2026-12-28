import { test, expect } from "@playwright/test";
import { seedApp, mockWeatherApis } from "./helpers";

// KEIN WAAGERECHTES ROLLEN auf einem Telefon (§24: 320–359 px muss ohne horizontales Scrollen
// funktionieren).
//
// Warum das ein EIGENER Test ist und nicht nebenbei mitgeprüft wird: der Fehler, der ihn
// gebaut hat, war in keiner Unit zu sehen und in keinem Screenshot eindeutig. Die geteilte
// Stundenleiste (components/weather/HourlyForecast) verlor beim Zusammenlegen der beiden
// Leisten das `overflow-hidden` der alten Übersichtskarte. Die automatische Mindestbreite
// eines Rasterelements ist seine min-content-Breite — es sei denn, sein `overflow` ist nicht
// `visible`, dann ist sie null. Vierundzwanzig nicht schrumpfende Stundenzellen ergeben rund
// 1.600 px min-content, und damit zog die Leiste die Rasterspur der Startseite auf 1.670 px
// statt 343. Gemessen am 21.09.2026 gegen die Live-Seite, die den Fehler nicht hat.
//
// GEMESSEN WIRD NICHT `scrollWidth`, und das ist der Kern dieses Tests. `body` trägt
// `overflow-x: hidden` (globals.css), also rollt die Seite NIE waagerecht: sie schneidet
// stattdessen ab. `documentElement.scrollWidth` bleibt darum auch dann gleich `clientWidth`,
// wenn eine Karte 1.670 px breit ist und ihre rechten 1.300 px unsichtbar sind. Ein Test auf
// `scrollWidth` lief hier grün, während der Fehler live vor der Nase stand — zweimal
// nachgestellt, einmal mit und einmal ohne die Korrektur.
//
// Gemessen wird deshalb das EINZELNE ELEMENT: kein Nachfahre, der nicht in einem
// Rollbehälter sitzt, darf über die Viewport-Breite hinausragen. Das ist zugleich die
// Fehlermeldung, mit der man etwas anfangen kann — sie nennt das Element.

const BREITEN = [320, 375] as const;

/** Die zwei Flächen, die diese Kampagne umgebaut hat. */
const SEITEN = [
  { name: "Übersicht", url: "/" },
  { name: "Ortsseite", url: "/weather/germany/berlin" },
] as const;

test("mobile weather hero leaves space for the forecast", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedApp(page);
  await mockWeatherApis(page);
  await page.goto("/");
  const hero = page.locator("[data-weather-hero]").first();
  await expect(hero).toBeVisible();
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeLessThan(430);
  const pressure = hero.locator("dt").filter({ hasText: "Pressure" });
  await expect(pressure).toBeHidden();
  await hero.getByRole("button", { expanded: false }).press("Enter");
  await expect(pressure).toBeVisible();
  await expect(hero.getByRole("button", { expanded: true })).toBeVisible();
  await expect(page.locator("[class*='snap-x']").first()).toBeVisible();
});

/**
 * §26: „4–6 Stunden gleichzeitig sichtbar" auf dem Telefon.
 *
 * Die Zahl war bei 320 px drei, und der Grund stand als SCHÄTZUNG im Quelltext: der Leiste
 * blieben angeblich „rund 290" Pixel, tatsächlich sind es 248 — die Schätzung hatte den
 * Kartenrand (`p-5`) vergessen. Eine Zahl, die niemand nachmisst, hält sich lange; deshalb
 * misst sie jetzt ein Test.
 */
test.describe("genug Stunden auf einen Blick", () => {
  for (const breite of BREITEN) {
    for (const seite of SEITEN) {
      test(`${seite.name} zeigt bei ${breite} px mindestens vier Stunden`, async ({ page }) => {
        await page.setViewportSize({ width: breite, height: 780 });
        await seedApp(page);
        await mockWeatherApis(page);
        await page.goto(seite.url);
        await page.waitForSelector("#main-content");

        const strip = page.locator("[class*='snap-x']").first();
        await strip.waitFor({ state: "visible", timeout: 20_000 });

        const sichtbar = await strip.evaluate((el) => {
          const c = el.getBoundingClientRect();
          return [...el.children].filter((k) => {
            const b = k.getBoundingClientRect();
            return b.left >= c.left - 0.5 && b.right <= c.right + 0.5;
          }).length;
        });

        expect(sichtbar, `${seite.url} bei ${breite} px: nur ${sichtbar} Stunden sichtbar`).toBeGreaterThanOrEqual(4);
      });
    }
  }
});

test.describe("kein waagerechtes Rollen auf schmalen Geräten", () => {
  for (const breite of BREITEN) {
    for (const seite of SEITEN) {
      test(`${seite.name} bei ${breite} px`, async ({ page }) => {
        await page.setViewportSize({ width: breite, height: 780 });
        await seedApp(page);
        await mockWeatherApis(page);
        await page.goto(seite.url);
        await page.waitForSelector("#main-content");

        // Auf den ersten Inhalt warten, der breit werden KANN: die Stundenleiste ist der
        // Kandidat, und vor ihrem Erscheinen misst der Test eine leere Seite.
        await expect(page.locator("[class*='snap-x']").first()).toBeVisible();

        const { client, scroll, breiteste } = await page.evaluate(() => {
          const de = document.documentElement;
          // Den schlimmsten Übeltäter gleich mitnennen: ein „336 > 320" ohne Element ist eine
          // Fehlermeldung, mit der niemand etwas anfangen kann.
          const drin = (el: Element): boolean => {
            let p = el.parentElement;
            while (p && p !== document.body) {
              const cs = getComputedStyle(p);
              if (cs.overflowX === "auto" || cs.overflowX === "scroll" || cs.overflowX === "hidden") return true;
              p = p.parentElement;
            }
            return false;
          };
          const schuldige = [...document.querySelectorAll<HTMLElement>("body *")]
            .filter((el) => {
              const cs = getComputedStyle(el);
              // Fest positionierte Schmuckebenen hängen am Fenster, nicht am Layout.
              if (cs.position === "fixed") return false;
              const b = el.getBoundingClientRect();
              return b.height > 0 && b.right > de.clientWidth + 1 && !drin(el);
            })
            .map((el) => `${el.tagName}.${String(el.className).slice(0, 60)} → ${Math.round(el.getBoundingClientRect().right)}px`);
          return { client: de.clientWidth, scroll: de.scrollWidth, breiteste: schuldige.slice(0, 5) };
        });

        expect(
          breiteste,
          `${seite.url} läuft bei ${breite} px über die Breite hinaus (clientWidth ${client}, scrollWidth ${scroll})`,
        ).toEqual([]);
      });
    }
  }
});
