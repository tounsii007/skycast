import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONTINENT_SUBHUB_VOCAB,
  COUNTRY_HUB_VERTICALS,
  COUNTRY_SUBHUB_VERTICALS,
  isKnownCountrySubhubSlug,
  isUnknownSubhubPath,
} from "./subhub-vocab";
import { COUNTRY_AT_2_HUB } from "./country-canonical";
import { intlCountrySlugs } from "./country-slug";
import { BEACH_CONTINENT_SLUGS, beachContinentParams, beachCountryParams } from "./beach-region";
import { SKI_CONTINENT_SLUGS, skiContinentParams, skiCountryParams } from "./ski-region";
import { SURF_CONTINENT_SLUGS, surfContinentParams, surfCountryParams } from "./surf-region";
import { BT_CONTINENT_SLUGS, bestTimeContinentParams, bestTimeCountryParams } from "./besttime-region";
import { EVENT_CONTINENT_SLUGS, eventContinentParams, eventCountryParams } from "./event-region";
import { MOUNTAIN_CONTINENT_SLUGS } from "./mountains";
import { continentParams as mountainContinentParams, countryParams as mountainCountryParams } from "./mountains-region";

/**
 * Die Ratsche unter lib/seo/subhub-vocab.ts.
 *
 * Dort stehen die Kontinent-Vokabulare als reine Zeichenketten, damit der Proxy sie ohne einen
 * einzigen Seed-Import lesen kann. Eine Abschrift darf nicht driften: wer in einer Vertikalen
 * einen Kontinent hinzufuegt oder umbenennt und die Abschrift vergisst, wuerde seine neue,
 * gueltige Seite im Proxy auf 404 schicken. Dieser Test haelt beide Seiten gleich.
 */

// Der eigene Ort, nicht process.cwd(): dieser Test laeuft aus `web/` UND aus der Worktree-Wurzel,
// und ein relatives "src/app" trifft dann nur in einem der beiden Faelle.
const APP_EN = resolve(dirname(fileURLToPath(import.meta.url)), "../../app/(en)");

/** Jede Vertikale unter app/(en) mit einem `<kind>/`-Unterordner. */
const viewsWith = (kind: string) =>
  readdirSync(APP_EN, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("("))
    .map((e) => e.name)
    .filter((v) => {
      try {
        return readdirSync(resolve(APP_EN, v)).includes(kind);
      } catch {
        return false;
      }
    })
    .sort();

const SOURCE: Record<string, readonly string[]> = {
  "beach-weather": BEACH_CONTINENT_SLUGS,
  "ski-weather": SKI_CONTINENT_SLUGS,
  "surf-spots": SURF_CONTINENT_SLUGS,
  "best-time-to-visit": BT_CONTINENT_SLUGS,
  "event-weather": EVENT_CONTINENT_SLUGS,
  mountains: MOUNTAIN_CONTINENT_SLUGS,
};

describe("continent sub-hub vocabulary", () => {
  it("covers exactly the verticals that have a continent sub-hub route", () => {
    expect(viewsWith("continent")).toEqual(Object.keys(CONTINENT_SUBHUB_VOCAB).sort());
  });

  for (const [view, slugs] of Object.entries(SOURCE)) {
    it(`${view}: the copy matches the vertical`, () => {
      expect([...(CONTINENT_SUBHUB_VOCAB[view] ?? [])].sort()).toEqual([...slugs].sort());
    });
  }

  // Das Vokabular ist absichtlich WEITER als das Mengentor: ein gueltiger, aber zu duenner Slug
  // bleibt beim dokumentierten 200 + noindex, weil der Proxy die Mengen nicht sehen kann.
  it("never cuts a slug the vertical actually serves", async () => {
    const gated: Array<[string, Array<{ continent: string }>]> = [
      ["beach-weather", beachContinentParams()],
      ["ski-weather", skiContinentParams()],
      ["surf-spots", surfContinentParams()],
      ["best-time-to-visit", await bestTimeContinentParams()],
      ["event-weather", eventContinentParams()],
      ["mountains", mountainContinentParams()],
    ];
    for (const [view, params] of gated) {
      for (const { continent } of params) {
        expect(isUnknownSubhubPath(`/${view}/continent/${continent}`), `${view}/${continent}`).toBe(false);
      }
    }
  });

  // Der Befund, der die Sonde ausgeloest hat: die drei Einteilungen sind nicht deckungsgleich, und
  // der Nachbar-Slug war ein 200 ohne Inhalt. Gemessen 04.10.2026 am Dev-Server.
  it("cuts the slug of a NEIGHBOURING vertical's division", () => {
    expect(isUnknownSubhubPath("/beach-weather/continent/south-america")).toBe(true);
    expect(isUnknownSubhubPath("/ski-weather/continent/north-america")).toBe(true);
    expect(isUnknownSubhubPath("/surf-spots/continent/antarctica")).toBe(true);
    expect(isUnknownSubhubPath("/best-time-to-visit/continent/north-america")).toBe(true);
    expect(isUnknownSubhubPath("/event-weather/continent/americas")).toBe(true);
    expect(isUnknownSubhubPath("/mountains/continent/americas")).toBe(true);
  });

  it("cuts an invented slug in every family", () => {
    for (const view of Object.keys(CONTINENT_SUBHUB_VOCAB)) {
      expect(isUnknownSubhubPath(`/${view}/continent/atlantis`), view).toBe(true);
    }
  });
});

describe("country sub-hub vocabulary", () => {
  it("covers exactly the verticals that have a country sub-hub route", () => {
    expect(viewsWith("country")).toEqual([...COUNTRY_SUBHUB_VERTICALS].sort());
  });

  it("never cuts a country slug the vertical actually serves", async () => {
    const gated: Array<[string, Array<{ country: string }>]> = [
      ["beach-weather", beachCountryParams()],
      ["ski-weather", skiCountryParams()],
      ["surf-spots", surfCountryParams()],
      ["best-time-to-visit", await bestTimeCountryParams()],
      ["event-weather", eventCountryParams()],
      ["mountains", mountainCountryParams()],
    ];
    for (const [view, params] of gated) {
      for (const { country } of params) {
        expect(isUnknownSubhubPath(`/${view}/country/${country}`), `${view}/${country}`).toBe(false);
      }
    }
  });

  // BEIDE Schreibweisen muessen durch: die Seiten loesen den Intl-Slug auf, der Ortsspeicher
  // indexiert seinen eigenen, und canonicalCountryPath leitet diese Familien nicht um.
  it("accepts the Intl slug AND the place-store spelling", () => {
    for (const slug of ["turkiye", "turkey", "netherlands", "the-netherlands", "cote-divoire", "ivory-coast", "germany", "france"]) {
      expect(isKnownCountrySubhubSlug(slug), slug).toBe(true);
    }
  });

  it("cuts an invented country slug in every family", () => {
    for (const view of COUNTRY_SUBHUB_VERTICALS) {
      expect(isUnknownSubhubPath(`/${view}/country/atlantis`), view).toBe(true);
    }
  });
});

describe("two-segment country hubs", () => {
  // Dieselbe Aussage, zwei Orte: „Segment 2 ist ein Land". Laufen die Listen auseinander, wird
  // entweder ein Alias nicht umgeschluesselt oder ein gueltiges Land hart auf 404 gelegt.
  it("carries the same list as COUNTRY_AT_2_HUB", () => {
    expect([...COUNTRY_HUB_VERTICALS].sort()).toEqual([...COUNTRY_AT_2_HUB].sort());
  });

  it("cuts an invented slug in every family", () => {
    for (const view of COUNTRY_HUB_VERTICALS) {
      expect(isUnknownSubhubPath(`/${view}/atlantis`), view).toBe(true);
    }
  });

  it("leaves every real country alone, in both spellings", () => {
    for (const view of COUNTRY_HUB_VERTICALS) {
      for (const slug of ["germany", "france", "turkiye", "turkey", "netherlands", "the-netherlands", "japan", "brazil"]) {
        expect(isUnknownSubhubPath(`/${view}/${slug}`), `${view}/${slug}`).toBe(false);
      }
    }
  });

  // Die Intl-Karte ist der Rueckfall von `countryCodeForSlug` — sie muss VOLLSTAENDIG durch, nicht
  // als 248er-Teilmenge: sie laeuft ueber alle AA..ZZ, die CLDR als Region fuehrt.
  it("accepts the WHOLE Intl map, not a 248-code subset", () => {
    const intl = [...intlCountrySlugs()];
    expect(intl.length).toBeGreaterThan(240);
    for (const slug of intl) {
      expect(isKnownCountrySubhubSlug(slug), slug).toBe(true);
      expect(isUnknownSubhubPath(`/country/${slug}`), slug).toBe(false);
      expect(isUnknownSubhubPath(`/beach-weather/country/${slug}`), slug).toBe(false);
    }
  });
});

describe("the probe keeps its hands off everything else", () => {
  it("leaves other segment counts and other families alone", () => {
    for (const path of [
      "/beach-weather",
      "/beach-weather/continent",
      "/beach-weather/tarifa",
      "/weather/germany/berlin",
      "/climate/berlin/future",
      "/weather-maps/radar",
      "/air-quality/germany/berlin",
      "/continent/europe/x",
    ]) {
      expect(isUnknownSubhubPath(path), path).toBe(false);
    }
  });

  it("leaves a sub-hub of a vertical we do not list alone", () => {
    expect(isUnknownSubhubPath("/weather/continent/atlantis")).toBe(false);
    expect(isUnknownSubhubPath("/pollen/country/atlantis")).toBe(false);
  });
});
