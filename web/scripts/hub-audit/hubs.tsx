// ── Was diese Pruefung anfasst: die Sammel- und Verzeichnisseiten (Tier 3) ────────────────────
//
// Die Hubs sind die Seiten, die auf alles andere zeigen: der Strand-Hub auf 2.405 Strandseiten,
// das Staedteverzeichnis auf ~660 Ortsseiten, der Laenderatlas auf ~250 Laender. Sie tragen
// deshalb die laengsten Namen, die meisten Kacheln und die dichtesten Chipreihen der App — und
// genau dort bricht ein Layout zuerst. Gemessen wird nicht "sieht gut aus", sondern: ragt ein
// Element ueber den Rand, wird ein Name abgeschnitten, ist ein Ziel kleiner als 24 px.
//
// Die Requisiten kommen, wo immer moeglich, aus den ECHTEN Ladefunktionen der Seiten, damit die
// gemessenen Breiten die echten Namen tragen ("Vereinigte Arabische Emirate", nicht "Land 3").
// Wo eine Ladefunktion Live-Daten braucht, die es in der Pruefung nicht gibt, springt ein Satz
// ein, der bewusst die LAENGSTEN echten Namen der Gattung fuehrt.
import type { ReactElement } from "react";

/** Eine Ansicht, die geprueft wird. */
export interface HubCase {
  /** Dateiname-taugliche Kennung, zugleich der Name im Bericht. */
  name: string;
  /** Baut das Element. Server-Komponenten mit `async` werden direkt aufgerufen und abgewartet. */
  build: (lang: string) => Promise<ReactElement> | ReactElement;
}

/** Laender, deren lokalisierter Name in mehreren Sprachen zu den laengsten gehoert. */
const LONG_CC = ["AE", "BA", "CF", "DO", "GB", "KN", "VC", "US", "CZ", "MK", "PS", "TT", "VA", "VG"];

/** Ortsnamen, an denen die Kachelbreite frueher gerissen ist (siehe lib/place-grid). */
const LONG_CITIES = [
  "Neumarkt in der Oberpfalz", "Garmisch-Partenkirchen", "Villingen-Schwenningen",
  "Berlin", "Nizhny Novgorod", "Sankt Peter-Ording", "Bad Mergentheim",
];

export async function hubCases(): Promise<HubCase[]> {
  const cases: HubCase[] = [];
  const { countrySlugFromCode } = await import("@/lib/slug");
  const { countryName } = await import("@/lib/seo/place-format");

  // ── Strand ────────────────────────────────────────────────────────────────────────────────
  const { BeachHubView } = await import("@/components/seo/BeachHubView");
  const { beachSeeds } = await import("@/lib/seo/beach-hub");
  const beaches = beachSeeds();
  cases.push({ name: "beach-hub", build: (lang) => <BeachHubView lang={lang} places={beaches} /> });

  // ── Ski ───────────────────────────────────────────────────────────────────────────────────
  const { SkiHubView } = await import("@/components/seo/SkiHubView");
  const { skiResortSeeds } = await import("@/lib/seo/ski-hub");
  const resorts = skiResortSeeds();
  cases.push({ name: "ski-hub", build: (lang) => <SkiHubView lang={lang} resorts={resorts} /> });

  // ── Veranstaltungen: Welt-Hub UND ein Regional-Hub — die beiden Gestalten der Ansicht ──────
  const { EventsHubView } = await import("@/components/seo/EventsHubView");
  const { buildEventCards } = await import("@/lib/seo/event-cards");
  const { EVENT_HUB_EN } = await import("@/lib/seo/event-hub-i18n");
  const cards = buildEventCards();
  cases.push({
    name: "events-hub",
    build: () => <EventsHubView cards={cards} intro={EVENT_HUB_EN.intro} faq={EVENT_HUB_EN.faq} faqHeading={EVENT_HUB_EN.faqHeading} />,
  });
  cases.push({
    name: "events-region-hub",
    build: () => <EventsHubView cards={cards.slice(0, 40)} regionName="Bosnien und Herzegowina" />,
  });

  // ── Server-Hubs, die nur ihre Sprache brauchen ────────────────────────────────────────────
  const { OutdoorHubView } = await import("@/components/seo/OutdoorHubView");
  cases.push({ name: "outdoor-hub", build: (lang) => <OutdoorHubView lang={lang as never} /> });
  const { SurfSpotsHubView } = await import("@/components/seo/SurfSpotsHubView");
  cases.push({ name: "surf-hub", build: (lang) => <SurfSpotsHubView lang={lang as never} /> });
  const { MountainsHub } = await import("@/components/seo/MountainsHub");
  cases.push({ name: "mountains-hub", build: (lang) => <MountainsHub lang={lang as never} /> });
  const { AirportHubView } = await import("@/components/seo/AirportHubView");
  cases.push({ name: "airport-hub", build: (lang) => <AirportHubView lang={lang as never} /> });
  const { NewsHubView } = await import("@/components/seo/NewsHubView");
  cases.push({ name: "news-hub", build: (lang) => <NewsHubView lang={lang as never} /> });
  const { CompareHubView } = await import("@/components/seo/CompareHubView");
  cases.push({ name: "compare-hub", build: () => <CompareHubView /> });

  // Diese beiden sind `async` — eine Server-Komponente ist eine Funktion, also rufen wir sie auf.
  const { ClimateRiskHub } = await import("@/components/seo/ClimateRiskHub");
  cases.push({ name: "climate-risk-hub", build: (lang) => ClimateRiskHub({ lang: lang as never }) });
  const { WeatherRecordsHub } = await import("@/components/seo/WeatherRecordsHub");
  cases.push({ name: "records-hub", build: (lang) => WeatherRecordsHub({ lang: lang as never }) });

  // ── Beste Reisezeit ───────────────────────────────────────────────────────────────────────
  const { BestTimeHubView } = await import("@/components/seo/BestTimeHubView");
  const { bestTimeSeeds } = await import("@/lib/seo/best-time-hub");
  const dests = await bestTimeSeeds();
  cases.push({ name: "best-time-hub", build: (lang) => <BestTimeHubView lang={lang} dests={dests} /> });

  // ── Laenderatlas ──────────────────────────────────────────────────────────────────────────
  // Der Satz traegt DIE LAENGSTEN Laendernamen und bei jedem zweiten Land einen Temperatur-Chip —
  // genau die Kachel, auf der sich Name und Wert die Breite streitig machen.
  const { CountriesExplorer } = await import("@/components/seo/CountriesExplorer");
  const { ALL_CC } = await import("./fixture-cc");
  const countries = ALL_CC.map((cc, i) => ({
    slug: countrySlugFromCode(cc), name: countryName(cc), cc, lat: (i % 80) - 40, lon: (i % 160) - 80,
  }));
  const temps: Record<string, { min: number; max: number; code?: number; isDay?: boolean }> = {};
  countries.forEach((c, i) => { if (i % 2 === 0) temps[c.cc] = { min: -8 - (i % 5), max: 28 + (i % 9), code: i % 4 === 0 ? 3 : 0, isDay: true }; });
  cases.push({ name: "countries-explorer", build: (lang) => <CountriesExplorer countries={countries} temps={temps} lang={lang} /> });

  // ── Staedteverzeichnis ────────────────────────────────────────────────────────────────────
  const { CitiesDirectory } = await import("@/components/seo/CitiesDirectory");
  const groups = [...LONG_CC, ...ALL_CC.slice(0, 40)].map((cc, gi) => ({
    cc,
    countrySlug: countrySlugFromCode(cc),
    count: 120 + gi * 37,
    cities: LONG_CITIES.map((n, i) => ({
      name: n, cc, slug: `c${gi}-${i}`, path: `/weather/${countrySlugFromCode(cc)}/c${gi}-${i}`,
      lat: (gi % 80) - 40, lon: (i % 160) - 80,
    })),
  }));
  cases.push({
    name: "cities-directory",
    build: (lang) => <CitiesDirectory groups={groups} popular={groups.slice(0, 12).map((g) => g.cities[0])} lang={lang} />,
  });

  // ── Regional-Hubs der Verticals ───────────────────────────────────────────────────────────
  // Ein Kontinent-Hub (viele Eintraege, Land je Eintrag) ist die dichteste Gestalt dieser Seiten.
  const REGION = "Bosnien und Herzegowina";
  const related = {
    neighbors: LONG_CC.slice(0, 8).map((cc, i) => ({ cc, slug: countrySlugFromCode(cc), label: countryName(cc), count: 9 + i })),
    european: LONG_CC.slice(2, 8).map((cc, i) => ({ cc, slug: countrySlugFromCode(cc), label: countryName(cc), count: 4 + i })),
    continents: [["europe", "Europa"], ["asia", "Asien"], ["americas", "Amerika"], ["africa", "Afrika"], ["oceania", "Ozeanien"]]
      .map(([slug, label], i) => ({ key: slug, slug, label, count: 12 + i })),
  };

  const { BeachRegionHub } = await import("@/components/seo/BeachRegionHub");
  const beachSeedsRegion = beaches.slice(0, 48).map((b) => ({ slug: b.slug, cc: b.cc, name: b.name, country: b.country, lat: b.lat, lon: b.lon }));
  cases.push({
    name: "beach-region-hub",
    build: (lang) => <BeachRegionHub lang={lang as never} regionName={REGION} beaches={beachSeedsRegion} showCountry related={related as never} latSpan={{ south: "12,4° S", north: "48,9° N" }} />,
  });

  const { SkiRegionHub } = await import("@/components/seo/SkiRegionHub");
  const resortSeedsRegion = resorts.slice(0, 48).map((r) => ({ slug: r.slug, cc: r.cc, name: r.name, country: r.country, lat: r.lat, lon: r.lon }));
  cases.push({
    name: "ski-region-hub",
    build: (lang) => <SkiRegionHub lang={lang as never} regionName={REGION} resorts={resortSeedsRegion} showCountry related={related as never} latSpan={{ south: "42,1° N", north: "61,7° N" }} />,
  });

  const { SurfRegionHub } = await import("@/components/seo/SurfRegionHub");
  const { SURF_SPOTS } = await import("@/lib/seo/surf-spots");
  const { slugify } = await import("@/lib/slug");
  const surfSeeds = SURF_SPOTS.slice(0, 40).map((s) => ({ slug: slugify(s.name), name: s.name, cc: s.countryCode, country: s.country, lat: s.lat, lon: s.lon }));
  cases.push({
    name: "surf-region-hub",
    build: (lang) => SurfRegionHub({ lang: lang as never, regionName: REGION, spots: surfSeeds as never, showCountry: true, related: related as never }),
  });

  const { MountainRegionHub } = await import("@/components/seo/MountainRegionHub");
  const peaks = LONG_CC.flatMap((cc, gi) =>
    ["Zugspitze", "Grossglockner", "Piz Bernina", "Mont Blanc de Courmayeur"].map((n, i) => ({
      slug: `p${gi}-${i}`, cc, name: n, country: countryName(cc), summitM: 4810 - gi * 37 - i * 11, lat: (gi % 80) - 40, lon: (i % 160) - 80,
    })),
  );
  cases.push({
    name: "mountain-region-hub",
    build: (lang) => <MountainRegionHub lang={lang as never} regionName={REGION} peaks={peaks} showCountry related={related as never} />,
  });

  const { BestTimeRegionHub } = await import("@/components/seo/BestTimeRegionHub");
  const btSeeds = dests.slice(0, 48).map((d) => ({ slug: d.slug, name: d.name, cc: d.cc, country: countryName(d.cc) }));
  cases.push({
    name: "best-time-region-hub",
    build: (lang) => <BestTimeRegionHub lang={lang as never} regionName={REGION} dests={btSeeds} showCountry related={related as never} />,
  });

  return cases;
}
