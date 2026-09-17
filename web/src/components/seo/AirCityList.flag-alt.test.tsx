import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AirCityList, type AirCityItem } from "./AirCityList";

/**
 * ── Does the alt actually reach the DOM? ──────────────────────────────────────────────────────
 *
 * lib/seo/flag-alt.guard.test.ts pins that the seven city-chip components PASS `label` to <Flag>.
 * That is a source-text check, and it cannot see the difference between a prop that is written and
 * a prop that is rendered: Flag could ignore it, the expression could resolve to "", or a later
 * refactor could drop the attribute while keeping the call site intact. Every one of those leaves
 * the grep green and the screen-reader user exactly where they started.
 *
 * So this renders one of the seven for real and reads the markup. AirCityList is the honest choice
 * for it: a plain server component with plain props, no dataset, no fetch — the same <Flag …
 * label={localizedCountry(…)} /> call the other six make.
 *
 * The case being defended: on a chip that shows only "Shanghai", the flag is the ONLY thing saying
 * which country. Measured live 01.09.2026 across /beach-weather, /weather-cities, /country/japan
 * and a city page, every one of the 76.770 images Ahrefs reported "without alt text" was a country
 * flag — so the fix is not to label all of them (a flag beside its own country name would be read
 * twice) but to label exactly these.
 */

const item = (o: Partial<AirCityItem> & { name: string; countryCode: string }): AirCityItem => ({
  lat: 0,
  lon: 0,
  brief: null,
  slug: o.name.toLowerCase(),
  ...o,
});

const render = (items: AirCityItem[], lang: Parameters<typeof AirCityList>[0]["lang"]) =>
  renderToStaticMarkup(
    <AirCityList kind="air-quality" heading="Other cities" items={items} lang={lang} prefix="" />,
  );

/** The <img> tags the markup contains, so an assertion can look at the attribute and not the page. */
const flagImgs = (html: string): string[] => html.match(/<img[^>]*flags\/[a-z]{2}\.svg[^>]*>/g) ?? [];

describe("the flag on a city chip carries the country into the markup", () => {
  it("emits a non-empty alt — not just a prop in the source", () => {
    const html = render([item({ name: "Shanghai", countryCode: "CN", slug: "shanghai" })], "en");
    const imgs = flagImgs(html);
    expect(imgs, "the chip must render a flag at all").toHaveLength(1);
    expect(imgs[0]).toMatch(/alt="China"/);
  });

  it("and drops aria-hidden, which would otherwise hide the alt it just set", () => {
    // Flag's default is `aria-hidden` + the ISO code as alt. Setting a label must replace that alt AND drop aria-hidden;
    // an alt on an aria-hidden image is announced by nobody.
    const html = render([item({ name: "Shanghai", countryCode: "CN" })], "en");
    expect(flagImgs(html)[0]).not.toMatch(/aria-hidden/);
  });

  it("names the country in the PAGE's language, not in English", () => {
    // The whole point of localizedCountry(): a German page that announces "China, Germany, Japan"
    // in English is a different bug wearing the same fix.
    const items = [
      item({ name: "Berlin", countryCode: "DE", slug: "berlin" }),
      item({ name: "Tokyo", countryCode: "JP", slug: "tokyo" }),
    ];
    const alts = flagImgs(render(items, "de")).map((i) => i.match(/alt="([^"]*)"/)?.[1]);
    expect(alts).toEqual(["Deutschland", "Japan"]);
  });

  it("labels every chip in the list, not only the first", () => {
    const items = ["CN", "DE", "FR", "JP", "BR"].map((cc, i) =>
      item({ name: `City${i}`, countryCode: cc, slug: `city${i}` }),
    );
    const imgs = flagImgs(render(items, "en"));
    expect(imgs).toHaveLength(5);
    for (const img of imgs) expect(img, img).toMatch(/alt="[^"]+"/);
  });
});
