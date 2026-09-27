import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

/**
 * ── When a flag is the only thing saying which country ────────────────────────────────────────
 *
 * Ahrefs reported 76.770 images "without alt text". Measured live on 01.09.2026, EVERY one of them
 * is a country flag: /beach-weather 354 of 354, /weather-cities 77 of 77, /country/japan 60 of 60,
 * a city page 24 of 24. There is not a single photo among them — the site's other imagery is
 * inline SVG, which Ahrefs does not count at all.
 *
 * So the finding is one component, and `alt=""` is not automatically wrong there. WCAG says an
 * image that repeats adjacent text is decorative, and a flag next to its own country name is
 * exactly that; giving all 76.770 an alt would make a screen reader announce "Germany Germany".
 * Chasing the Ahrefs number would make the site worse.
 *
 * What IS wrong is the other case, and the measurement separates them cleanly:
 *
 *   /beach-weather      flag → "Bahamas"            country named next to it  → decorative, correct
 *   /weather-cities     flag → "Shanghai"           no country anywhere       → the flag IS the country
 *   a city page         flag → "Lüdenscheid 18 °"   no country anywhere       → the flag IS the country
 *
 * On a chip that shows only a city name, a sighted reader gets the country from the flag and a
 * screen-reader user got nothing. Those chips now pass `label`; everything else stays decorative.
 *
 * NOTE ON SEO: this is an accessibility fix, not an image-search one. Country flags are commodity
 * images and this site will not rank for them; the Ahrefs count will barely move: the
 * decorative majority stays aria-hidden (since 17.09.2026 with the ISO code as alt, see below).
 */

/** The chip components measured to render a flag with no country name beside it. */
const CITY_CHIPS = [
  // Der gemeinsame Chip der Uebersicht — hier steht das <Flag> selbst.
  "src/components/dashboard/CityChip.tsx",
  // Diese drei RENDERN ihn nur noch (v1.35.56). Sie muessen den Landesnamen durchreichen.
  "src/components/dashboard/NearbyCities.tsx",
  "src/components/dashboard/CitySurroundings.tsx",
  "src/components/dashboard/WorldMetros.tsx",
  "src/components/seo/AirCityList.tsx",
  "src/components/dashboard/TravelCard.tsx",
  "src/components/seo/CitiesDirectory.tsx",
];

/**
 * DER WAECHTER FOLGT DER DELEGATION.
 *
 * Bis v1.35.56 trug jede dieser Dateien ihr eigenes `<Flag …>`. Seitdem reichen drei von ihnen
 * den Chip an components/dashboard/CityChip weiter — und der Waechter las weiter nur nach
 * "<Flag", fand nichts und meldete drei falsche Verstoesse auf main. Die EIGENSCHAFT galt die
 * ganze Zeit; nur die Stelle hatte sich verschoben.
 *
 * Also drei Faelle statt einem, nach der Frage "wer BAUT den Namen":
 *   • Die Datei setzt das Flag und baut den Namen  -> `label={…localizedCountry(…)}`.
 *   • Die Datei delegiert an CityChip              -> `countryLabel={…localizedCountry(…)}`.
 *   • CityChip selbst BEKOMMT den Namen als Prop   -> `label={countryLabel}`; ein
 *     `localizedCountry(` kann dort gar nicht stehen, und es dort zu verlangen hiesse, die
 *     Lokalisierung in das falsche Bauteil zu ziehen.
 *
 * Wer weder <Flag> noch <CityChip> rendert, faellt durch — eine Delegation an ein drittes
 * Bauteil waere wieder unsichtbar, und dann muss dieser Waechter erneut nachgezogen werden.
 */
describe("flags that carry the country are named", () => {
  for (const f of CITY_CHIPS) {
    it(`${f} labels its flag`, () => {
      const src = readFileSync(f, "utf8");
      const eigen = src.includes("<Flag");
      const delegiert = src.includes("<CityChip");
      expect(
        eigen || delegiert,
        `${f} rendert weder <Flag> noch <CityChip> — traegt es noch einen Ortschip?`,
      ).toBe(true);
      const marke = eigen ? "<Flag" : "<CityChip";
      const block = src.slice(src.indexOf(marke), src.indexOf(marke) + 500);
      expect(
        block,
        "a city chip shows no country name — its flag must say the country",
      ).toMatch(eigen ? /label=\{/ : /countryLabel=\{/);
      // Bekommt die Datei den Namen als Prop, muss sie ihn DURCHBINDEN; baut sie ihn selbst,
      // muss es der LOKALISIERTE sein ("Deutschland", nicht "DE").
      const bekommtIhn = /countryLabel[?]?:\s*string/.test(src);
      expect(block).toMatch(bekommtIhn ? /label=\{countryLabel\}/ : /localizedCountry\(/);
    });
  }
});

describe("the decorative majority stays decorative", () => {
  it("a flag next to its own country name carries no label", () => {
    // BeachHubView renders <Flag code={g.cc}/> beside <span>{g.country}</span>. Labelling it would
    // make a screen reader read the country twice.
    const src = readFileSync("src/components/seo/BeachHubView.tsx", "utf8");
    const i = src.indexOf("<Flag code={g.cc}");
    expect(i).toBeGreaterThan(-1);
    expect(src.slice(i, i + 120)).not.toMatch(/label=/);
    expect(src.slice(i, i + 400)).toMatch(/\{g\.country\}/);
  });

  it("Flag still defaults to decorative", () => {
    // The default matters more than any call site: 100+ uses rely on it, and flipping it would
    // add 76.770 redundant announcements in one commit.
    //
    // 17.09.2026: the decorative alt is the ISO code, no longer "". Bing Webmaster's "<img> has
    // no ALT attribute" rule counts alt="" as missing (19 pages, up to 60 flags each). aria-hidden
    // is what makes a flag decorative for assistive tech, and it stays, so nothing is announced
    // twice; the alt only speaks when the image itself fails to load, the same "DE" the chip
    // fallback shows.
    const src = readFileSync("src/components/ui/Flag.tsx", "utf8");
    expect(src).toMatch(/alt=\{label \?\? cc\.toUpperCase\(\)\}/);
    expect(src).not.toMatch(/alt=\{label \?\? ""\}/);
    expect(src).toMatch(/aria-hidden=\{label \? undefined : true\}/);
  });
});

describe("what is NOT labelled yet — the same shape elsewhere", () => {
  /**
   * The class is bigger than the chips fixed here: a scan for "<Flag> immediately followed by a
   * city name and no country expression" found 37 more sites on 01.09.2026 — the per-vertical
   * nearby strips (UvIndex, SolarWeather, SurfWeather, WindEnergy, RainNowcast, HeatStress,
   * FireWeather, FarmingWeather, MountainWeather, RiverFlood, SoaringWeather), the hub city lists
   * (SkiHubView, BestTimeHubView, MountainsHub, SurfSpotsHubView, CountryCities, WeatherRecords*)
   * and the shell search/topbar.
   *
   * They are untouched on purpose. Each needs the ROUTE language in scope to name the country in
   * the page's own language, and several are server components that take `lang` as a prop while
   * others read it from useLocale() — plumbing 37 call sites in one change, for an accessibility
   * improvement whose SEO value is close to zero, is the worse trade. This number keeps the rest
   * visible; a RISE means a new chip copied the pattern.
   */
  it("counts the flags still standing alone beside a city name", () => {
    const files = execSync('git grep -l "<Flag" -- "src/components" || true', { encoding: "utf8" })
      .split(String.fromCharCode(10))
      .filter((f) => f && !f.includes(".test."));
    let alone = 0;
    for (const f of files) {
      const src = readFileSync(f, "utf8");
      for (const m of src.matchAll(/<Flag[^A-Za-z][^>]*>/g)) {
        const after = src.slice(m.index! + m[0].length, m.index! + m[0].length + 320);
        const hasLabel = m[0].includes("label=");
        const countryNear = /\{\w+\.country\}|\{g\.label\}|localizedCountry\(|countryName\(/.test(after);
        const cityNear = /localizedCity\(|\{c\.label\}|\{cityName\}|\{c\.name\}/.test(after);
        if (!hasLabel && cityNear && !countryNear) alone++;
      }
    }
    // Measured 01.09.2026: 42 such flags, 7 labelled here, 35 left. The threshold is the exact
    // count, so a new chip that copies the pattern fails this immediately.
    expect(alone, "a flag beside a bare city name is the only thing saying which country").toBeLessThanOrEqual(35);
  });
});
