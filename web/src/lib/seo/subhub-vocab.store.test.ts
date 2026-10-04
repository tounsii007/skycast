import { describe, it, expect, vi, beforeEach } from "vitest";

// Nur den Laender-Lader uebersteuern, alles andere an placesApi echt lassen (db/seo importiert
// viele davon) — dieselbe Form wie in db/seo.countries.test.ts.
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, allCountrySlugs: vi.fn() };
});

import { allCountrySlugs as apiCountrySlugs } from "@/lib/api/places";
import { allCountrySlugs } from "@/lib/db/seo";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { countrySlugFromCode } from "@/lib/slug";
import { __clearKvMem } from "@/lib/server/kv-cache";
import { isUnknownSubhubPath, COUNTRY_HUB_VERTICALS, COUNTRY_SUBHUB_VERTICALS } from "./subhub-vocab";

/**
 * DIE RATSCHE UNTER DER LAENDER-SONDE.
 *
 * `lib/seo/subhub-vocab.ts` entscheidet im Proxy — vor dem ersten Byte —, ob ein Laender-Slug
 * ueberhaupt eine Seite sein kann, und schickt ihn sonst auf einen echten 404. Diese Sonde liest
 * eine Tabelle im Repo; die Seiten lesen den ORTSSPEICHER:
 *
 *     countryCodeForSlug(slug) = placesApi.countryCodeForSlug(slug) ?? countryCcFromSlug(slug)
 *
 * Die Intl-Haelfte ist in der Sonde vollstaendig (intlCountrySlugs), die Speicher-Haelfte nur als
 * Momentaufnahme (COUNTRIES_STATIC). Genau an dieser Naht kann die Sonde Schaden anrichten: ein
 * Slug, den der Speicher kennt und die Momentaufnahme nicht, wuerde hart auf 404 fallen, obwohl
 * seine Seite rendert. Dieser Test ist die Naht.
 *
 * `allCountrySlugs()` ist dafuer der richtige Zeuge: dieselbe Liste speist die Sitemap UND
 * `generateStaticParams` der vier Hubs. Was dort hineindarf, muss durch die Sonde kommen —
 * sonst bewirbt die Seite eine Adresse, die ihr eigener Proxy verwirft.
 */

const api = vi.mocked(apiCountrySlugs);
beforeEach(() => {
  api.mockReset();
  __clearKvMem();
});

/** Jede Hub-Form, in der dieser Laender-Slug auftaucht — beide Segmentstellen. */
const shapes = (slug: string) => [
  ...[...COUNTRY_HUB_VERTICALS].map((v) => `/${v}/${slug}`),
  ...[...COUNTRY_SUBHUB_VERTICALS].map((v) => `/${v}/country/${slug}`),
];

/** Die Slugs, die die Sonde von dieser Liste verwerfen wuerde — mit ihrer Form, damit die
 *  Fehlermeldung die Stelle nennt und nicht nur eine Zahl. */
const rejected = (slugs: readonly string[]) =>
  slugs.flatMap((s) => shapes(s).filter(isUnknownSubhubPath));

describe("allCountrySlugs() passiert die Sonde", () => {
  // DER CI-FALL. Ist der Speicher unerreichbar, liefert `placesApi.allCountrySlugs()` null und
  // db/seo faellt auf die gebuendelte Liste zurueck — genau der Stand, gegen den die Sonde gebaut
  // ist. Das ist der deterministische Teil und laeuft ueberall.
  it("gegen die gebuendelte Liste: kein einziger Slug wird verworfen", async () => {
    api.mockResolvedValue(COUNTRIES_STATIC.map((c) => c.slug));
    const slugs = await allCountrySlugs();
    expect(slugs.length).toBeGreaterThan(200);
    expect(rejected(slugs)).toEqual([]);
  });

  // Und die SPEICHER-Schreibweise, bevor `allCountrySlugs` sie umschluesselt: /country/turkey
  // erreicht die Sonde nur, wenn der 301 aus country-canonical nicht greift — die Sonde muss ihn
  // trotzdem durchlassen, sonst haengt ein echter 404 an der Reihenfolge zweier Proxy-Regeln.
  it("auch die un-umgeschluesselte Speicher-Schreibweise", () => {
    expect(rejected(COUNTRIES_STATIC.map((c) => c.slug))).toEqual([]);
  });

  // Und die Intl-Form jedes Landes, die der Rueckfall `countryCcFromSlug` aufloest. Sie wird
  // ebenfalls durch das echte `allCountrySlugs()` geschickt, damit die Umschluesselung mitlaeuft.
  it("auch jede Intl-Form", async () => {
    const intl = COUNTRIES_STATIC.map((c) => countrySlugFromCode(c.cc)).filter((s): s is string => !!s);
    api.mockResolvedValue(intl);
    const slugs = await allCountrySlugs();
    expect(slugs.length).toBe(intl.length);
    expect(rejected(slugs)).toEqual([]);
  });

  // Der Ausfall-Fall, nur um ihn nicht zu verwechseln: `allCountrySlugs()` hat KEINEN gebuendelten
  // Rueckfall (anders als `allCountriesDetailed()`) und liefert bei unerreichbarem Speicher eine
  // leere Liste. Dann bewirbt die Seite nichts, und es gibt auch nichts zu verwerfen.
  it("eine leere Roster-Antwort hat nichts zu verwerfen", async () => {
    api.mockResolvedValue(null);
    expect(await allCountrySlugs()).toEqual([]);
  });

  // DER LIVE-FALL. Nur wo der Speicher erreichbar ist; sonst ausdruecklich uebersprungen, damit
  // ein fehlender Lauf nicht wie ein gruener aussieht. Eine runde Null ist hier ein Selbstbefund:
  // eine leere Antwort muss ROT sein, nicht leise durchgehen.
  describe.skipIf(!process.env.WEATHERVIO_BACKEND_ORIGIN)("gegen den echten Ortsspeicher", () => {
    it("kein einziger Slug wird verworfen", async () => {
      api.mockRestore();
      const { allCountrySlugs: live } = await import("@/lib/api/places");
      const slugs = (await live()) ?? [];
      expect(slugs.length, "leere Roster-Antwort — der Speicher ist der Befund, nicht der Code").toBeGreaterThan(200);
      expect(rejected(slugs)).toEqual([]);
    });
  });
});

describe("was die Sonde an dieser Naht NICHT kann", () => {
  // Die Grenze ausdruecklich festgehalten, damit sie beim Lesen nicht fuer einen Fehler gehalten
  // wird: ein Slug, den NUR der Speicher kennt, faellt. Der Weg dahin ist eine Neugenerierung von
  // COUNTRIES_STATIC (scripts/gen-countries-static.mjs), nicht ein Patch an der Sonde.
  it("ein Slug, den weder die Momentaufnahme noch Intl kennt, wird verworfen", () => {
    expect(isUnknownSubhubPath("/country/neuland")).toBe(true);
    expect(isUnknownSubhubPath("/weather-records/neuland")).toBe(true);
  });

  it("ein gueltiges Land unter dem MENGENTOR bleibt dagegen unangetastet", () => {
    // /severe-weather/<land> verlangt zusaetzlich `cc in MA` (nur MeteoAlarm-Laender). Das ist ein
    // Tor, kein Vokabular — die Sonde darf es nicht nachbilden.
    expect(isUnknownSubhubPath("/severe-weather/japan")).toBe(false);
    expect(isUnknownSubhubPath("/severe-weather/brazil")).toBe(false);
  });
});
