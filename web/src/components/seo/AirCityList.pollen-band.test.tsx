import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AirCityList, type AirCityItem } from "./AirCityList";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

/**
 * ── Eine nackte Null ist keine Aussage ───────────────────────────────────────────────────────
 *
 * Befund 11.10.2026, gemessen am ausgelieferten HTML von /pollen (Produktion v1.40.94): von den
 * 22 Staedtechips trugen **21** den Wert „0" — London, Birmingham, Glasgow, Manchester, …, nur
 * Paris „1". Die Zahl ist RICHTIG: Oktober liegt ausserhalb jeder Pollensaison. Aber die
 * Ueberschrift der Seite verspricht „today's pollen count", und was ankam, war ein Wall aus
 * Nullen, dem nichts ansieht, ob gerade nichts fliegt oder ob nichts gemessen wurde. Genau
 * diesen Eindruck hat der AdSense-Pruefcrawl am 01.10.2026 von der Seite mitgenommen.
 *
 * Der Chip traegt deshalb jetzt das BANDWORT. Bei Rang 0 ersetzt es die Zahl („None" statt „0"
 * — Rang 0 heisst genau 0 Koerner, die Zahl sagt also nichts, was das Wort nicht sagt), ab
 * Rang 1 steht es hinter ihr.
 *
 * Geprueft wird am gerenderten Markup und ueber `ps()`, nicht gegen eine Zeichenkette im Test:
 * die Bandwoerter stehen in der Sprachtabelle, und ein Test, der „None" literal erwartet,
 * wuerde eine Umbenennung dort nicht bemerken.
 */

const item = (o: Partial<AirCityItem> & { name: string; countryCode: string }): AirCityItem => ({
  lat: 0,
  lon: 0,
  brief: null,
  slug: o.name.toLowerCase(),
  ...o,
});

const brief = (pollen: number | null) => ({ pollen } as AirCityItem["brief"]);

const render = (items: AirCityItem[], lang: Parameters<typeof AirCityList>[0]["lang"], kind: "pollen" | "air-quality" = "pollen") =>
  renderToStaticMarkup(<AirCityList kind={kind} heading="Worldwide" items={items} lang={lang} prefix="" />);

/** Der sichtbare Text des Chips, ohne Tags. */
const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

describe("der Pollen-Chip sagt, was die Zahl bedeutet", () => {
  it("Rang 0: das Bandwort STEHT, und die nackte Null steht nicht mehr", () => {
    const none = ps("en", "pollen.risk.0");
    expect(none).toBeTruthy();
    expect(none).not.toBe("pollen.risk.0"); // das Wort existiert in der Tabelle
    const t = text(render([item({ name: "London", countryCode: "GB", brief: brief(0) })], "en"));
    expect(t).toContain("London");
    expect(t).toContain(none);
    // Die „0" darf nicht mehr auftauchen — sie war der ganze Befund.
    expect(t).not.toMatch(/\b0\b/);
  });

  it("ab Rang 1: Zahl UND Bandwort", () => {
    // 42 Koerner ⇒ Rang 3 (Baender 10/30/100, siehe lib/seo/pollen-rank).
    const t = text(render([item({ name: "Paris", countryCode: "FR", brief: brief(42) })], "en"));
    expect(t).toContain("42");
    expect(t).toContain(ps("en", "pollen.risk.3"));
  });

  it("ohne Messwert bleibt der Chip ein reiner Verweis — kein erfundenes Band", () => {
    // `brief: null` heisst „nicht gemessen". Daraus „keine Belastung" zu machen waere eine
    // Entwarnung, die niemand gegeben hat — dieselbe Unterscheidung, die lib/status-copy
    // zwischen „geprueft" und „nicht pruefbar" zieht.
    const t = text(render([item({ name: "Lisbon", countryCode: "PT", brief: null })], "en"));
    expect(t).toContain("Lisbon");
    for (const r of [0, 1, 2, 3, 4]) expect(t).not.toContain(ps("en", `pollen.risk.${r}`));
  });

  it("das Band ist in jeder Sprache ein WORT, nie der rohe Schluessel", () => {
    const raw: string[] = [];
    for (const lang of SEO_LANGS) {
      const t = text(render([item({ name: "London", countryCode: "GB", brief: brief(0) })], lang));
      if (t.includes("pollen.risk")) raw.push(lang);
    }
    expect(raw, "diese Sprachen zeichnen den Schluessel statt des Wortes").toEqual([]);
  });

  it("die Luftguete-Liste bleibt unveraendert eine Zahl", () => {
    // Der US-AQI ist eine Skala, die die Bandtabelle auf derselben Seite erklaert; dort war
    // die Zahl nie das Problem. Das Band gehoert NUR an den Pollen-Chip.
    const t = text(render([item({ name: "Tokyo", countryCode: "JP", brief: { usAqi: 75 } as AirCityItem["brief"] })], "en", "air-quality"));
    expect(t).toContain("75");
    expect(t).not.toContain(ps("en", "pollen.risk.3"));
  });
});
