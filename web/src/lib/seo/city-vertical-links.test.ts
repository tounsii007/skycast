import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { cityVerticalLinks, cityMoreForLinks, MORE_FOR_KEYS } from "./city-vertical-links";
import { SECONDARY_CITY_MIN_POP, MICRO_NICHE_MIN_POP } from "./robots";
import type { City } from "@/lib/world-cities";
import type { PageLang } from "./i18n-seo";

// Marburg an der Lahn — the case that exposed the gap: a real 77k Kreisstadt whose
// /heat-stress, /fire-weather and /soaring-weather pages all render full data but were
// linked from nowhere in the UI.
const marburg: City = {
  name: "Marburg an der Lahn",
  countryCode: "DE",
  lat: 50.81,
  lon: 8.77,
  pop: 77_000,
  slug: "marburg-an-der-lahn",
};

const metro: City = { ...marburg, name: "Berlin", slug: "berlin", pop: 3_600_000 };
const village: City = { ...marburg, name: "Wetter", slug: "wetter", pop: 8_000, featureCode: "PPL" };

describe("cityVerticalLinks", () => {
  it("links the secondary verticals for a city above the 50k gate", () => {
    const views = cityVerticalLinks(marburg, "en").map((v) => v.view);
    // mountain + windenergy are retired (retired-views.ts, 16.09.2026) and no longer linked.
    expect(views).toEqual(["uv", "heatstress", "nowcast", "fire", "solar", "farming"]);
  });

  it("never links a retired view, not even for a metro (retired-views.ts, 16.09.2026)", () => {
    for (const lang of ["en", "de"] as const) {
      const views = cityVerticalLinks(metro, lang).map((v) => v.view);
      for (const retired of ["soaring", "confidence", "mountain", "windenergy"]) expect(views, `${lang}/${retired}`).not.toContain(retired);
      const more = cityMoreForLinks(metro, lang).map((l) => l.view);
      for (const retired of ["soaring", "confidence", "mountain", "windenergy"]) expect(more, `${lang}/${retired}`).not.toContain(retired);
    }
    expect(cityVerticalLinks(marburg, "de").map((v) => v.view)).not.toContain("soaring");
    expect(marburg.pop).toBeLessThan(MICRO_NICHE_MIN_POP);
    expect(marburg.pop).toBeGreaterThan(SECONDARY_CITY_MIN_POP);
  });

  it("emits nothing for a place below the secondary gate — never links a noindex page", () => {
    expect(cityVerticalLinks(village, "de")).toEqual([]);
  });

  // GSC 16.09.2026: 60,721 URLs "Excluded by noindex", 169 of 180 samples localized twins — ein
  // Verweis auf eine noindex-Seite hilft ihr nicht, er laedt Googlebot nur ein.
  //
  // SEIT 02.10.2026 entscheidet nicht mehr „lokalisiert ja/nein", sondern ob die Sprache die
  // Sprache VOR ORT ist (lang-country.ts). Marburg ist eine DEUTSCHE Stadt ueber 50k: „Regenradar
  // Marburg" ist eine echte deutsche Anfrage, die deutsche Seite ist indexierbar und wird
  // verlinkt. Die 500k-Schranke gilt unveraendert fuer jede FREMDE Sprache — und genau das ist
  // der Fall, fuer den sie geschrieben wurde.
  it("gates by the page LANGUAGE: die Sprache vor Ort wird verlinkt, die fremde nicht", () => {
    expect(cityVerticalLinks(marburg, "de").length).toBeGreaterThan(0);
    expect(cityVerticalLinks(marburg, "en").length).toBeGreaterThan(0);
    expect(cityVerticalLinks(marburg, "ja")).toEqual([]);
    expect(cityVerticalLinks(marburg, "fi")).toEqual([]);
    // Ueber 500k traegt auch die fremde Sprache.
    expect(cityVerticalLinks(metro, "de").length).toBeGreaterThan(0);
    expect(cityVerticalLinks(metro, "ja").length).toBeGreaterThan(0);
  });

  it("targets the vertical route, not /weather, and keeps the language prefix", () => {
    const heat = cityVerticalLinks(metro, "de").find((v) => v.view === "heatstress");
    expect(heat?.href).toBe("/de/heat-stress/germany/berlin");
    const heatEn = cityVerticalLinks(marburg, "en").find((v) => v.view === "heatstress");
    expect(heatEn?.href).toBe("/heat-stress/germany/marburg-an-der-lahn");
  });

  it("labels natively — a German page must never show an English chip", () => {
    const byView = Object.fromEntries(cityVerticalLinks(metro, "de").map((v) => [v.view, v.label]));
    expect(byView.heatstress).toBe("Hitzestress");
    expect(byView.fire).toBe("Waldbrandwetter");
    expect(byView.nowcast).toBe("Regen-Nowcast");
  });

  it("never emits a raw i18n key as a label, in any SEO language", () => {
    for (const lang of ["en", "de", "fr", "ja", "ar", "vi"] as const) {
      for (const v of cityVerticalLinks(metro, lang)) {
        expect(v.label).not.toContain(".breadcrumb");
        expect(v.label.length).toBeGreaterThan(1);
      }
    }
  });
});

describe("cityMoreForLinks", () => {
  it("gives a vertical page the same cluster its city page has, minus itself", () => {
    const keys = cityMoreForLinks(metro, "de", "nowcast").map((l) => l.view);
    // The gap this closes: /de/rain-nowcast/germany/marburg-an-der-lahn shipped THREE chips
    // (weather · mountain · solar) while /de/weather/germany/marburg-an-der-lahn shipped 14.
    // (Measured on Marburg; asserted on Berlin, since a 77k town's German verticals are noindex.)
    expect(keys).toContain("hourly");
    expect(keys).toContain("pollen");
    expect(keys).toContain("air-quality");
    expect(keys).toContain("best-time");
    expect(keys).toContain("farming");
    expect(keys).toContain("climate");
    // history / longrange / outdoor / faq standen hier bis zum 19.09.2026. Sie sind im RUHESTAND
    // (retired-views): noindex,follow, aus der Sitemap und aus den crawlbaren Verweisen. Dass der
    // Verweisbauer sie nicht mehr emittiert, ist die Absicht und wird unten gegengeprueft.
    expect(keys).not.toContain("history");
    expect(keys).not.toContain("longrange");
    expect(keys.length).toBeGreaterThan(8);
    // Never a self-link — that is the whole job of the exclude argument.
    expect(keys).not.toContain("nowcast");
  });

  it("keeps only the PRIMARY-tier exits on a FOREIGN-language page below the 500k floor", () => {
    // Seit 02.10.2026 ist „lokalisiert" nicht mehr die Frage, sondern „fremd": die japanische
    // Seite einer 77k-Stadt in Deutschland bleibt noindex, ihre deutsche nicht.
    expect(cityMoreForLinks(marburg, "ja", "nowcast").map((l) => l.view)).toEqual(["weather", "hourly"]);
    expect(cityMoreForLinks(marburg, "de", "nowcast").map((l) => l.view).length).toBeGreaterThan(2);
  });

  // ── climate-risk + flood-risk, seit 10.10.2026 im Cluster ────────────────────────────────
  //
  // Beide standen in der Sitemap (3.914 bzw. 4.302 URLs) und bekamen von der Stadtseite keinen
  // einzigen internen Verweis — gemessen am 10.10.2026 an /de/weather/germany/berlin, das 108
  // interne Links traegt, davon 25 mit Ortsbezug ueber 15 Ansichten, und keinen auf diese zwei.
  // `climate-risk` fehlte ohne Begruendung, `flood-risk` mit einer, die im Chip-Band nicht
  // zutrifft (88 von 88 indexierbar ueber der 50k-Schranke, 25 von 25 noindex darunter — dort
  // entsteht wegen `tier: "secondary"` ohnehin kein Chip).
  it("fuehrt climate-risk und flood-risk — und nur ueber der Sekundaerschranke", () => {
    const de = cityMoreForLinks(marburg, "de");
    const byView = new Map(de.map((l) => [l.view, l.href]));
    // Einsegment-Form, wie /climate/<ort> — climate-risk traegt kein Landsegment.
    expect(byView.get("climate-risk")).toBe("/de/climate-risk/marburg-an-der-lahn");
    // Zweisegment-Form, wie die uebrigen Stadtvertikalen.
    expect(byView.get("flood-risk")).toBe("/de/flood-risk/germany/marburg-an-der-lahn");
    // Direkt hinter climate, damit der Normalzustand und seine Projektion beieinander stehen.
    const views = de.map((l) => l.view);
    expect(views[views.indexOf("climate") + 1]).toBe("climate-risk");

    // Unter der Schranke: kein Chip. Das ist die Haelfte, die den alten Einwand entkraeftet —
    // dort antwortet /flood-risk ohnehin noindex, und genau dort entsteht kein Verweis.
    const small = cityMoreForLinks(village, "de").map((l) => l.view);
    expect(small).not.toContain("climate-risk");
    expect(small).not.toContain("flood-risk");
    // Fremde Sprache unter 500k: ebenfalls kein Chip (Sprache-vor-Ort-Regel).
    const ja = cityMoreForLinks(marburg, "ja").map((l) => l.view);
    expect(ja).not.toContain("climate-risk");
    expect(ja).not.toContain("flood-risk");
  });

  // /river-weather bleibt draussen: es teilt sein Canonical mit /flood-risk, und zwei Chips auf
  // ein Canonical sind ein Chip zu viel. RiverFlood.tsx verlinkt den Zwilling selbst.
  it("nimmt river-weather NICHT mit auf — ein Canonical, ein Chip", () => {
    expect(MORE_FOR_KEYS).toContain("flood-risk");
    expect(MORE_FOR_KEYS).toContain("climate-risk");
    expect(MORE_FOR_KEYS).not.toContain("river-weather");
    expect(MORE_FOR_KEYS).not.toContain("river");
    // Und die Seite, die beide Varianten rendert, muss den Schluessel ausschliessen — sonst
    // verlinkt die flood-Variante sich selbst und die river-Variante doppelt.
    const src = readFileSync(join(process.cwd(), "src/components/seo/RiverFlood.tsx"), "utf8");
    expect(src).toContain('cityMoreForLinks(city, lang, "flood-risk")');
    const cr = readFileSync(join(process.cwd(), "src/components/seo/ClimateRiskProfile.tsx"), "utf8");
    expect(cr).toContain('"climate-risk"');
  });

  it("keeps the PRIMARY-tier exits on a place below every secondary gate", () => {
    // The dead-end case: an 8k town's secondary verticals are all noindex, but its own
    // forecast and hourly page clear the far lower primary gate, so the cluster is never empty.
    const keys = cityMoreForLinks(village, "de", "nowcast").map((l) => l.view);
    expect(keys).toEqual(["weather", "hourly"]);
  });

  // Das EN-Paar (/outdoor-weather, /faq) stand bis zum 19.09.2026 auf englischen Seiten und
  // nicht auf lokalisierten. Beide sind jetzt im Ruhestand, also steht es NIRGENDS mehr — und
  // das muss fuer beide Sprachen gelten: ein Verweis auf eine noindex-Seite hilft ihr nicht, er
  // laedt Googlebot nur ein.
  it("verweist in KEINER Sprache mehr auf die Familien im Ruhestand", () => {
    for (const lang of ["de", "en"]) {
      const keys = cityMoreForLinks(marburg, lang as never).map((l) => l.view);
      for (const dead of ["outdoor", "faq", "history", "longrange", "windenergy", "mountain"]) {
        expect(keys, `${lang} verweist noch auf ${dead}`).not.toContain(dead);
      }
    }
    // Gegenprobe: der Verweisbau ist nicht einfach leer geworden.
    expect(cityMoreForLinks(metro, "en").length, "gar keine Verweise mehr").toBeGreaterThan(5);
  });

  it("builds each href from the canonical view path, with the language prefix", () => {
    const byView = Object.fromEntries(cityMoreForLinks(metro, "de").map((l) => [l.view, l.href]));
    expect(byView.weather).toBe("/de/weather/germany/berlin");
    expect(byView.hourly).toBe("/de/weather/germany/berlin/hourly");
    expect(byView.pollen).toBe("/de/pollen/germany/berlin");
    expect(byView.farming).toBe("/de/farming-weather/germany/berlin");
    // The two BARE-SLUG views carry no country segment — see BARE_SLUG_VIEWS.
    expect(byView.climate).toBe("/de/climate/berlin");
    expect(byView["best-time"]).toBe("/de/best-time-to-visit/berlin");
    // longrange stand hier — die Familie ist im Ruhestand und wird nicht mehr verlinkt.
    expect(byView.longrange).toBeUndefined();
  });

  it("maps en-US to the BARE prefix, like every other URL rule in the app", () => {
    // /climate-risk still passes "en-US". A hand-rolled `lang === "en"` test turns that into
    // "/en-US/weather/...", which is not a route; withLangPrefix is the one rule that knows it.
    for (const l of cityMoreForLinks(marburg, "en-US" as PageLang)) {
      expect(l.href, l.view).not.toContain("/en-US/");
      expect(l.href.startsWith("/"), l.view).toBe(true);
    }
  });

  it("labels natively in every SEO language, never a raw key", () => {
    const de = Object.fromEntries(cityMoreForLinks(metro, "de").map((l) => [l.view, l.label]));
    expect(de["best-time"]).toBe("Beste Reisezeit");
    expect(de.hourly).toBe("Stündliche Vorhersage");
    expect(de.farming).toBe("Agrarwetter");
    for (const lang of ["en", "de", "fr", "ja", "ar", "vi", "ko", "zh"] as const) {
      for (const l of cityMoreForLinks(metro, lang)) {
        expect(l.label, `${lang}/${l.view}`).not.toMatch(/^(nav|page|common)\./);
        expect(l.label, `${lang}/${l.view}`).not.toContain(".breadcrumb");
        expect(l.label.length, `${lang}/${l.view}`).toBeGreaterThan(1);
      }
    }
  });

  it("is called with a key the cluster actually knows — a typo would self-link", () => {
    // The exclude argument is a bare string, so a misspelling fails silently: the page keeps
    // linking itself and nothing errors. Pin every call site against the real vocabulary.
    const dir = join(import.meta.dirname, "..", "..", "components", "seo");
    const calls: string[] = [];
    for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(join(dir, f), "utf8");
      for (const m of src.matchAll(/cityMoreForLinks\(city, lang, "([^"]+)"\)/g)) calls.push(m[1]);
    }
    expect(calls.length).toBeGreaterThan(10);
    for (const key of calls) expect(MORE_FOR_KEYS, key).toContain(key);
  });
});
