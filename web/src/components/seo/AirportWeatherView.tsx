import { ViewTitle } from "@/components/shell/ViewTitle";
import type { Metadata } from "next";
import { clampTitle } from "@/lib/seo/title-clamp";
import Link from "next/link";
import { notFound } from "next/navigation";
import { airportByIata, airportPath, nearbyAirports, isIndexableAirport } from "@/lib/seo/airports";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { tint } from "@/lib/colors";
import { estimateCeilingFt, flightCategory, categoryColor } from "@/lib/flugwetter";
import { operability, delayRisk, aviationWarnings, metarStyle } from "@/lib/seo/aviation-ops";
import { AirportOps } from "@/components/seo/AirportOps";
import { WindRose } from "@/components/seo/WindRose";
import { MetarCard } from "@/components/seo/MetarCard";
import { SunPanel } from "@/components/seo/SunPanel";
import { AirportConditions, type AirportMetric } from "@/components/seo/AirportConditions";
import { AirportRunways } from "@/components/seo/AirportRunways";
import { airportRunways } from "@/lib/seo/airport-runways";
import { compass, dewPoint, fmtNum, speedUnit } from "@/lib/units";
import { conditionLabel, inlineCondition, weatherInfo } from "@/lib/weather-codes";
import { AirportPlanes } from "@/components/seo/AirportPlanes";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { apKindStr, airportKindLabel, hasAirportLocale } from "@/lib/seo/airport-locales";
import { AIRPORT_ALIAS } from "@/lib/seo/airport-alias";
import { airportProfile } from "@/lib/seo/airport-profiles";
import { airportLabel, localizedAirportName } from "@/lib/seo/airport-label";
import { ogCityImage } from "@/lib/seo/og-url";
import { airportLd, airportBreadcrumbLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { FaqList } from "@/components/seo/FaqList";
import { AirportKindBadge } from "@/components/seo/AirportKindBadge";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { labelSep } from "@/lib/i18n-punctuation";

const round = (n: number) => Math.round(n);
const CAT_KEY: Record<string, string> = { VFR: "catVFR", MVFR: "catMVFR", IFR: "catIFR", LIFR: "catLIFR" };
const normIata = (iata: string) => iata.replace(/-airport$/i, "");

/** The IATA code this page really lives under, or null when the request already used it.
 *
 *  Ninety pages were keyed by ICAO ident — /airport-weather/kord for Chicago O'Hare. The key
 *  moved to the IATA code; the old address must 301 rather than 404, because it is what any
 *  existing link and every crawled copy still points at. */
export function aliasTarget(iata: string): string | null {
  return AIRPORT_ALIAS[normIata(iata).toLowerCase()] ?? null;
}

/** Where a moved airport page now lives. The 301 itself is NOT issued here.
 *
 *  It used to be, from inside AirportWeatherView, and it never redirected: app/(en)/loading.tsx
 *  wraps every page in the group in a Suspense boundary, so the shell is flushed before the page
 *  function runs and Next can only fall back to a client-side hop. Measured on
 *  /de/airport-weather/lfoz: HTTP 200, the TARGET's <title>, NEXT_REDIRECT buried in the stream —
 *  and zero <h1>, 1,770 characters of bare navigation. A crawler without JavaScript saw a soft 404
 *  wearing another page's title, on all 96 alias URLs; worse than the 404 the alias prevents.
 *
 *  The redirect now lives in canonicalPath, above the streaming boundary, which also stops the
 *  sitemap advertising the old address. This lookup stays because the metadata for an alias URL
 *  must still describe the target on the way through. */
export async function airportWeatherMetadata(iata: string, lang: PageLang): Promise<Metadata> {
  const alias = aliasTarget(iata);
  const a = airportByIata(alias ?? normIata(iata));
  if (!a) return { title: "Airport weather — not found" };
  const s = (k: string, v?: Record<string, string | number>) => apKindStr(lang, a.kind, k, v);
  const country = localizedCountry(a.countryCode, lang, countryName(a.countryCode));
  // "Austin (Nevada)" where a bare "Austin" would be one of two. Only 80 rows carry a region;
  // for every other airport this is a.name unchanged. See lib/seo/airport-label.
  const label = airportLabel(a, lang);
  // clampTitle on the FINISHED title, not on the template. The clamp already runs over the
    // locale TABLES (maybeClampTitle), which covers the secondary verticals — but these titles are
    // built by interpolating a place name into a template, and a long place name is exactly what
    // pushes them over. Measured live 01.09.2026 on a 330-URL sample: 13 titles over 70 characters,
    // 6 of them region-qualified city pages. See lib/seo/title-clamp.
    // The IATA code is what makes this title not the other 8,605. Eleven languages write the
    // template intent-first ("Pogoda i kategoria lotu: lotnisko {airport} ({iata})"), so cutting
    // at the first separator dropped the code — on 100 % of Latvian, Lithuanian and Slovenian
    // pages. Handing the clamp the token it must protect fixes all of them at once.
    const title = clampTitle(s("metaTitle", { airport: label, iata: a.iata }), undefined, a.iata);
  const description = s("metaDesc", { airport: label, iata: a.iata, country });
  const enPath = airportPath(a);
  const translated = lang !== "en" && hasAirportLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  // `country` — the LOCALIZED name, which this function already computed three lines up — not
  // countryName(), which is English. The German card said "Germany"; BeachView and BestTimeView
  // were passing the localized one all along.
  // No explicit eyebrow: OG_KINDS.airport already carries a LOCALIZED kicker (ui key
  // "nav.flight" — "Flugwetter", "Météo aéronautique", "航空気象"), and an explicit eyebrow
  // overrides it. The hardcoded "Aviation" therefore defeated a translation that was already
  // there, and every social card in all 33 localized languages showed an English word.
  const images = ogCityImage(`${label} (${a.iata})`, country, (translated ? lang : "en"), title, { kind: "airport", cc: a.countryCode });
  const fc = await getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon));
  const hasData = hasForecastData(fc);
  return {
    title,
    description,
    robots: hasData && isIndexableAirport(a) ? undefined : { index: false, follow: true },
    alternates: hasData && isIndexableAirport(a) ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasAirportLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function AirportWeatherView({ iata, lang }: { iata: string; lang: PageLang }) {
  // No alias handling here: the proxy has already 301'd a moved key via canonicalPath. A redirect
  // thrown from this component cannot work — see aliasTarget above for what it did instead.
  const a = airportByIata(normIata(iata));
  if (!a) notFound();
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => apKindStr(lang, a.kind, k, v);
  const label = airportLabel(a, lang);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const country = localizedCountry(a.countryCode, lang, countryName(a.countryCode));
  // Only airports whose own page is indexable get a crawlable chip (isIndexableAirport).
  const near = nearbyAirports(a.lat, a.lon, 24, a.iata).filter(isIndexableAirport).slice(0, 6);
  // THREE network stages ran one behind the other here, and only the last pair had a reason to:
  // the nearest city, the timezone and the forecast are ALL reachable from `a` alone — airportByIata
  // is an in-memory registry lookup, so every coordinate they need is known before the first hop.
  // The nearest city feeds nothing the forecast reads; it was simply awaited first, so a cold page
  // paid its hop PLUS the timezone's PLUS the forecast's in sequence. Started HERE and awaited
  // where it is first needed, it runs underneath the other two and the cold path costs the LONGER
  // of the two chains instead of their sum — the shape CompareDetailView was put into on
  // 06.10.2026. The timezone → forecast step below stays sequential because that IS a real
  // dependency: without the zone the met.no fallback buckets days by a longitude-guessed offset
  // (see forecast-tz-wiring.test.ts).
  const nearCityPromise = nearestCityToCoord(a.lat, a.lon);
  // The no-forecast branch below returns WITHOUT awaiting it. An eagerly started promise that
  // nobody awaits reports an unhandled rejection and takes the render with it, so the rejection is
  // marked handled here — on a DERIVED promise, which leaves the `await` further down throwing the
  // real error exactly as the sequential version did.
  void nearCityPromise.catch(() => {});
  const apath = `${prefix}${airportPath(a)}`;
  const kindLabel = airportKindLabel(lang, a.kind);
  const profile = airportProfile(a.iata, lang, a.name);

  const tz = await timezoneForCoords(a.lat, a.lon);
  const fc = await getForecastCached(a.lat, a.lon, tz);

  if (!fc || !hasForecastData(fc)) {
    const apName = localizedAirportName(a.name, lang, a.countryCode);
    const ld = jsonLdScript([airportBreadcrumbLd(a, prefix, { home: s("home"), country }, apName), airportLd(a, apName)]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <SetPagePlace name={`${label} (${a.iata})`} countryCode={a.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        <ViewTitle view="airport" title={s("h1", { airport: label, iata: a.iata })} summary={s("fallbackBody")} />
      </div>
    );
  }

  // Awaited where it is first needed — the FAQ's location answer and the "weather near" block.
  const nearCity = await nearCityPromise;

  const c = fc.current;
  const dew = dewPoint(c.temperature, c.humidity);
  const ceilingFt = estimateCeilingFt(c.temperature, dew, c.cloudCover);
  const visSm = c.visibility > 0 ? c.visibility / 1609.34 : 10;
  const cat = flightCategory(ceilingFt, visSm);
  const catColor = categoryColor(cat);
  const catDesc = s(CAT_KEY[cat] ?? "catVFR");
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang);
  const visKm = c.visibility > 0 ? round(c.visibility / 1000) : null;

  // ── Die Flugkategorie im Verlauf ──────────────────────────────────────────────────────
  // Die Seite nannte die Kategorie fuer JETZT und hoerte da auf. Wer entscheidet, ob er
  // startet, fragt als naechstes, wann sie kippt - und darauf antwortete nichts auf dieser
  // Seite. Die Stundenreihe liegt seit jeher im Datensatz: Temperatur, Feuchte, Bewoelkung und
  // Sicht, also genau die vier Groessen, aus denen oben die aktuelle Kategorie faellt.
  // Gerechnet wird mit DENSELBEN Funktionen (dewPoint, estimateCeilingFt, flightCategory), damit
  // die Reihe der Kachel darueber nicht widersprechen kann.
  //
  // Ohne stuendliche Sicht gibt es keine Reihe: flightCategory() wuerde dann fuer jede Stunde
  // 10 SM unterstellen und eine gleichmaessig gruene Wand zeichnen, die nichts misst. Die
  // met.no-Ersatzquelle liefert keine Sicht, also faellt die Karte dort ganz weg, statt eine
  // Zuversicht zu behaupten, die die Daten nicht tragen.
  // Verankert an der EIGENEN Zeitangabe des Modells, nicht an der Uhr dieses Rechners - wie
  // surf-server es fuer seinen nowIndex haelt. Ohne sie beginnt die Reihe schlicht vorn: eine
  // gerenderte Seite ist ohnehin auf den Stand ihres Datensatzes datiert, und die Systemuhr
  // eines Render-Knotens ist keine bessere Auskunft ueber "jetzt" als er.
  const nowMs = Date.parse(c.time ?? "");
  const fromNow = (t: string) => !Number.isFinite(nowMs) || Date.parse(t) >= nowMs - 30 * 60_000;
  const catHours = fc.hourly
    .filter((h) => fromNow(h.time) && Number.isFinite(h.visibility) && (h.visibility as number) > 0)
    .slice(0, 12)
    .map((h) => {
      const hDew = dewPoint(h.temperature, h.humidity);
      const hCeil = estimateCeilingFt(h.temperature, hDew, h.cloudCover);
      return { time: h.time, cat: flightCategory(hCeil, (h.visibility as number) / 1609.34) };
    });
  // Der Umschlagpunkt: die erste Stunde, die eine ANDERE Kategorie traegt als jetzt. Das ist
  // die eine Auskunft, wegen der man eine solche Reihe ueberhaupt liest.
  const catFlip = catHours.find((h) => h.cat !== catHours[0]?.cat) ?? null;
  const hhmmOf = (iso: string) => iso.slice(11, 16);
  // Vorgelesen: Stunde und Kategorie, und - wo er existiert - der Umschlagpunkt vorneweg.
  const catOutlookText = catHours.length >= 3
    ? `${catFlip ? `${hhmmOf(catFlip.time)}${labelSep(lang)}${catFlip.cat}. ` : ""}${catHours.map((h) => `${hhmmOf(h.time)}${labelSep(lang)}${h.cat}`).join(", ")}`
    : null;

  // Iteration 1 — operational status derived from the surface forecast (pure, tested).
  const opsInput = {
    windKmh: c.windSpeed, gustKmh: c.windGusts, visM: c.visibility,
    precipMm: c.precipitation, weatherCode: c.weatherCode, tempC: c.temperature,
  };
  const ops = operability(opsInput);
  const delay = delayRisk(opsInput);
  const warnings = aviationWarnings(opsInput);

  // Iteration 2 — wind-compass props (labels localized server-side, no SSR-English leak).
  const windCalm = c.windSpeed < 2;
  const windLabels = {
    gusts: s("factGusts"), from: s("dirFrom"), calm: s("windCalm"),
    n: s("dirN"), e: s("dirE"), s: s("dirS"), w: s("dirW"),
  };
  // Iteration 3 — METAR-style coded line from the model surface data.
  const metar = metarStyle({
    station: a.iata, windDir: c.windDirection, windKmh: c.windSpeed, gustKmh: c.windGusts,
    visM: c.visibility, cloudPct: c.cloudCover, ceilingFt, tempC: c.temperature, dewC: dew, qnhHpa: c.pressure,
  });
  // Iteration 4 — sun panel data (first daily day carries sunrise/sunset/uvMax).
  const day0 = fc.daily?.[0];

  // Iteration 5 — runway / ICAO / elevation data (OurAirports), null when we have none.
  const rwyData = airportRunways(a.iata);

  // Iteration 6 — the modernised conditions grid (icons + accents + mini-viz), localized + formatted
  // server-side; `raw` drives the animated compass/ring/scale in the client component.
  const conditionMetrics: AirportMetric[] = [
    // Kein nackter Strich mehr (19.09.2026): fehlt die Sicht, steht da, DASS sie fehlt — und
    // warum das fuer die Flugkategorie zaehlt, sagt `visibilityNoneNote` an derselben Zelle.
    // Dieselbe Behandlung wie in der Kachelreihe des Hubs (lib/seo/airport-tiles.ts).
    visKm != null
      ? { key: "visibility", label: s("factVisibility"), value: `${num(visKm)} km`, raw: Math.min(1, visKm / 20) }
      : { key: "visibility", label: s("factVisibility"), value: s("factVisibilityNone"), note: s("visibilityNoneNote") },
    { key: "ceiling", label: s("factCeiling"), value: Number.isFinite(ceilingFt) ? `${num(ceilingFt)} ft` : s("ceilingUnlimited") },
    { key: "wind", label: s("factWind"), value: `${num(c.windSpeed)} ${speedUnit("metric", lang)} ${compass(c.windDirection, lang)}`, raw: c.windDirection },
    // „Böen —" hiess nicht „keine Meldung", sondern „keine Boeen ueber dem mittleren Wind".
    // Das ist eine AUSSAGE und steht deshalb ausgeschrieben da, wie „Unbegrenzt" eine Zeile
    // darueber.
    { key: "gusts", label: s("factGusts"), value: c.windGusts > c.windSpeed ? `${num(c.windGusts)} ${speedUnit("metric", lang)}` : s("gustsNone") },
    { key: "cloud", label: s("factCloud"), value: `${num(c.cloudCover)} %`, raw: c.cloudCover },
    { key: "temp", label: s("factTemp"), value: `${num(c.temperature)} °C` },
    { key: "dew", label: s("factDew"), value: `${num(dew)} °C` },
    { key: "pressure", label: s("factPressure"), value: `${num(c.pressure)} hPa` },
  ];

  const summary = s("summary", {
    airport: a.name, iata: a.iata, country, temp: num(c.temperature), cond: cond.toLowerCase(),
    wind: num(c.windSpeed), dir: compass(c.windDirection, lang),
    vis: visKm != null ? s("visClause", { visKm: num(visKm) }) : "", catDesc,
  });

  const faqs = [
    { q: s("faqCatQ", { airport: a.name, iata: a.iata }), a: s("faqCatA", { cat, catDesc }) },
    // The weather answer used to be the page lead verbatim; it now reads the same values in
    // its own words and ties them back to the flight category, which is why a visitor is here.
    { q: s("faqWeatherQ", { airport: a.name }), a: s("faqWeatherA", { airport: a.name, temp: num(c.temperature), cond: inlineCondition(c.weatherCode, lang), wind: num(c.windSpeed), dir: compass(c.windDirection, lang), cat }) },
    { q: s("faqLocQ", { airport: a.name }), a: s("faqLocA", { airport: a.name, iata: a.iata, country, nearClause: nearCity ? s("faqLocNear", { city: localizedCity(nearCity.name, lang, nearCity.countryCode) }) : "" }) },
    { q: s("faqCatsQ"), a: s("faqCatsA") },
    { q: s("faqMetarQ"), a: s("faqMetarA") },
  ];
  const ldFull = jsonLdScript([
    airportBreadcrumbLd(a, prefix, { home: s("home"), country }, localizedAirportName(a.name, lang, a.countryCode)),
    airportLd(a, localizedAirportName(a.name, lang, a.countryCode)),
    // Was the English literal on every twin; s("h1") is the SAME string the <h1> renders.
    webPageLd({ path: apath, name: s("h1", { airport: label, iata: a.iata }), description: s("metaDesc", { airport: label, iata: a.iata, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    // Anzeigen nur, wo wir auch indexieren — dieselbe Funktion, die oben das robots-Meta setzt
    // (isIndexableAirport, Zeile 102). 5.048 der 8.601 Flughafenseiten antworten seit dem
    // 16.09.2026 `noindex, follow` und trugen trotzdem zwei Anzeigenplaetze; das ist dieselbe
    // Regel, fuer die AdsAllowedContext gebaut wurde, nur auf dieser Familie nie angewandt.
    <AdsAllowedProvider value={isIndexableAirport(a)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={`${label} (${a.iata})`} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldFull }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={`${prefix}/country/${countrySlug(a.countryCode)}`} className="crumb-link">{country}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{a.iata}</span>
      </nav>

      <header className="relative min-h-[7.5rem]">
        <AirportPlanes accent={categoryColor(cat)} />
        <div className="relative z-10">
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{s("h1", { airport: label, iata: a.iata })}</h1>
          {a.kind && kindLabel ? (
            <AirportKindBadge
              lang={lang}
              kind={a.kind}
              label={kindLabel.label}
              note={kindLabel.note}
              officialName={a.officialName}
              officialLabel={s("officialNameLabel")}
            />
          ) : null}
          <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        </div>
      </header>

      {/* The hand-written profile, where one exists: one-line answer, then WHY this field
          behaves the way it does, then the numbers. Reading order matters more than proximity
          to the grid — someone who has just been told "MVFR" is better served by the marine
          layer explaining it than by scrolling past eight tiles to find it.
          Full width on purpose: prose in these views is not clamped (see the house rule). */}
      {profile ? (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-profile">
          <h2 id="airport-profile" className="text-sm font-semibold text-ink">{s("profileTitle")}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{profile}</p>
        </section>
      ) : null}

      {/* Iteration 6 — modernised, animated flight-category + conditions panel. */}
      <AirportConditions
        category={cat}
        categoryColor={catColor}
        categoryDesc={s("conditionsAre", { catDesc })}
        categoryLabel={s("flightCategory")}
        conditionsLabel={s("conditionsAre", { catDesc })}
        note={s("estimateNote")}
        metrics={conditionMetrics}
      />

      {/* Iteration 1 — takeoff/landing traffic light, delay-risk meter, animated warnings. */}
      {/* Not on a closed field. The weather above is real — the site exists and so does its
          sky — but "delay risk: low" and a takeoff traffic light describe an OPERATION, and at
          Donetsk, Nicosia or Tripoli there is none. Saying it anyway is the same class of error
          as calling an air base an airport, one screen further down. */}
      {a.kind === "closed" ? null : (
        <AirportOps lang={lang} ops={ops} delay={a.kind === "mil" ? null : delay} warnings={warnings} />
      )}

      {/* Iteration 12 — die Flugkategorie im Verlauf. Steht direkt unter der Kachel, die sie fuer
          JETZT nennt: wer "MVFR" gelesen hat, fragt als naechstes, wie lange das so bleibt. */}
      {catHours.length >= 3 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-weather-view-flight-category">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <h2 id="airport-weather-view-flight-category" className="text-sm font-semibold text-ink">{s("flightCategory")}</h2>
            {/* Der Umschlagpunkt als Chip - stumm, wenn die Kategorie das ganze Fenster haelt. */}
            {catFlip && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(categoryColor(catFlip.cat), 14), color: categoryColor(catFlip.cat) }}>
                <span className="tnum" dir="ltr">{hhmmOf(catFlip.time)}</span>
                {catFlip.cat}
              </span>
            )}
          </div>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{s("estimateNote")}</p>
          <div className="flex items-end gap-1" dir="ltr">
            {catHours.map((h) => (
              <div key={h.time} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="tnum text-[9px] font-semibold" style={{ color: categoryColor(h.cat) }}>{h.cat}</span>
                <div className="h-8 w-full rounded-md" style={{ background: categoryColor(h.cat) }} />
                <span className="tnum text-[9px] text-ink-dim">{hhmmOf(h.time).slice(0, 2)}</span>
              </div>
            ))}
          </div>
          {catOutlookText && <p className="sr-only">{catOutlookText}</p>}
        </section>
      )}

      {/* Iteration 2 — animated wind compass. */}
      <section className="rounded-3xl glass p-5" aria-labelledby="airport-weather-view-wind-title">
        <h2 id="airport-weather-view-wind-title" className="text-sm font-semibold text-ink">{s("windTitle")}</h2>
        <div className="mt-3">
          <WindRose
            deg={c.windDirection}
            speedText={num(c.windSpeed)}
            gustText={c.windGusts > c.windSpeed ? num(c.windGusts) : null}
            unit={speedUnit("metric", lang)}
            dirAbbr={compass(c.windDirection, lang)}
            calm={windCalm}
            labels={windLabels}
          />
        </div>
      </section>

      {/* Iteration 3 — coded METAR-style observation. */}
      <MetarCard lang={lang} code={metar} category={cat} categoryColor={catColor} />

      {/* Iteration 4 — sun & light (golden/blue hour, UV, pilot glare). */}
      {day0?.sunrise && day0?.sunset && (
        <SunPanel lang={lang} sunriseIso={day0.sunrise} sunsetIso={day0.sunset} uvMax={day0.uvIndexMax ?? c.uvIndex} tz={fc.timezone} />
      )}

      {/* Mid-content ad — between the sun panel and the runway/info block, never over the
          weather data or the hero (AdBanner = desktop, AdMobileBanner = mobile). */}
      <AdBanner />
      <AdMobileBanner />

      {/* Iteration 5 — airport info (ICAO/elevation/coords/tz) + runways + active-runway crosswind. */}
      {rwyData && (
        <AirportRunways lang={lang} kind={a.kind} iata={a.iata} data={rwyData} lat={a.lat} lon={a.lon} tzLabel={fc.timezone} windDir={c.windDirection} windKmh={c.windSpeed} />
      )}

      <section className="rounded-3xl glass p-5" aria-labelledby="airport-weather-view-nearby-airports">
        <h2 id="airport-weather-view-nearby-airports" className="text-sm font-semibold text-ink">{s("nearbyAirports")}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {near.map((n) => (
            <Link key={n.iata} href={`${prefix}${airportPath(n)}`} className="chip">{airportLabel(n, lang)} ({n.iata})</Link>
          ))}
        </div>
      </section>

      {nearCity && (
        <section className="rounded-3xl glass p-5" aria-labelledby="airport-weather-view-near">
          <h2 id="airport-weather-view-near" className="text-sm font-semibold text-ink">{s("weatherNear", { airport: a.name })}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={`${prefix}${cityPath(nearCity)}`} className="chip">{s("linkCityWeather", { city: localizedCity(nearCity.name, lang, nearCity.countryCode) })}</Link>
            <Link href={`${prefix}/country/${countrySlug(a.countryCode)}`} className="chip">{s("linkAllCities", { country })}</Link>
          </div>
        </section>
      )}

      <FaqList faqs={faqs} heading={s("faqTitle")} />

      {/* Pre-footer ad — after the FAQ, at the very end of the view. */}
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
