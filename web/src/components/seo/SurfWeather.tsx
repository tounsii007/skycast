// Locale-aware surf / marine sea-state page body — rendered by /surf-weather/<…> and its
// /<lang>/ twins. Server component, ISR. Built on the Open-Meteo MARINE model: total wave height
// & period, the swell (groundswell) split from the local wind-wave chop, wave direction and
// sea-surface temperature, plus a 5-day wave outlook and a coarse surf-quality read. All copy is
// localized through ps(). The marine grid is coastal-only, so inland points fall back to a
// friendly "coastal view" notice rather than an empty page.
import { ViewTitle } from "@/components/shell/ViewTitle";
import { dtf } from "@/lib/intl-cache";
import Link from "next/link";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { countryName, cityPath, countrySlug } from "@/lib/seo/place-format";
import { tstr } from "@/lib/i18n-server";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { jaViewH1Klammer } from "@/lib/seo/ja-city-copy";
import { topCitiesOf } from "@/lib/db/seo";
import { citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { getSurfCached } from "@/lib/seo/surf-cached";
import { surfQuality } from "@/lib/surf-server";
import { HourlyBarStrip, type HourBar } from "@/components/seo/HourlyBarStrip";
import { aqiUi } from "@/lib/seo/seo-page-labels";
import { formatHours } from "@/lib/seo/tz-offset";
import { numRange, labelSep } from "@/lib/i18n-punctuation";
import { nearbySurfSpotsWithKm } from "@/lib/seo/surf-spots";
import { slugify } from "@/lib/slug";
import { hasSurfData } from "@/lib/seo/data-quality";
import { compass, fmtNum, fmtPercent } from "@/lib/units";
import { ACCENTS, tint } from "@/lib/colors";
import { HoverTip } from "@/components/ui/chart-tooltip";
import { ScrubOverlay, type ScrubCol } from "@/components/ui/ScrubOverlay";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { ExploreMore, ExploreGroup } from "./ExploreMore";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { nlCityCopy } from "@/lib/seo/nl-city-copy";
import { fiCityCopy } from "@/lib/seo/fi-city-copy";
import { plCityCopy } from "@/lib/seo/pl-city-copy";
import { daCityCopy } from "@/lib/seo/da-city-copy";
import { ViewHero } from "@/components/seo/ViewHero";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { dayColumnLabel } from "@/lib/day-column";
import type { City } from "@/lib/world-cities";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { ptCityCopy } from "@/lib/seo/pt-city-copy";
import { brCityCopy } from "@/lib/seo/br-city-copy";
import { lusoCityCopy } from "@/lib/seo/lusofonia-city-copy";
import { frCityCopy } from "@/lib/seo/fr-city-copy";
import { itCityCopy } from "@/lib/seo/it-city-copy";

// Surf palette: teal for the sea, info-blue for swell.
const SEA = ACCENTS.teal;
const SWELL = ACCENTS.info;

// Die fuenf Guete-Stufen als Farbrampe — flach und schlecht treten zurueck, gut und episch
// leuchten. Dieselbe Einstufung, die surfQuality() liefert; die Ansicht erfindet keine zweite.
const TIER_COLOR: Record<string, string> = {
  flat: ACCENTS.info,
  poor: ACCENTS.info,
  fair: ACCENTS.mod,
  good: ACCENTS.good,
  epic: ACCENTS.teal,
};

// `slug` (the requested segments) is still accepted for route parity but deliberately NOT read:
// every URL this page publishes about itself is derived from the RESOLVED `city`.
export async function SurfWeather({ city, lang }: { city: City; lang: PageLang; slug: string[] }) {
  const bcp = BCP47[lang];
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang, city.countryCode);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Die H1-Klammer trug das LAND; die Praefektur ist die Sortierebene der japanischen Suche.
  // `jaViewH1Klammer` liefert sie fuer ja+JP und sonst `undefined` — dann bleibt es beim Land.
  // Siehe lib/seo/ja-city-copy (jaViewH1Klammer) fuer die Messung, welche Ansichten das betrifft.
  const h1Land = jaViewH1Klammer(cityLabel, lang, city) ?? country;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, `surf.${k}`, vars);
  // Nederlandse alinea voor Nederlandse kustplaatsen (lib/seo/nl-city-copy). Deze weergave had
  // tot 07.10.2026 in GEEN enkele taallaag een alinea. Undefined overal elders — en ook
  // landinwaarts, want een zin over golven hoort niet onder een plaats in Twente.
  const nlContext = nlCityCopy("surf", lang, city);
  // Polski akapit, wyłącznie dla polskich miejscowości na polskiej wersji tej strony
  // (lib/seo/pl-city-copy). Wszędzie indziej undefined, a wywołujący wtedy go pomija — w
  // najgorszym razie brakuje więc akapitu, nigdy nie pojawia się akapit błędny.
  const plContext = plCityCopy("surf", lang, city);
  // Finnischer Absatz, nur fuer finnische Orte auf der finnischen Fassung dieser Seite
  // (lib/seo/fi-city-copy). Die gemeinsame finnische Reihe sagt „16 päivän ennuste" — ein
  // Horizontwort, das in NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt;
  // gesucht werden 10 vrk und 15 vrk. undefined ueberall sonst, und ViewProse verwirft das.
  const fiContext = fiCityCopy("surf", lang, city);
  // Dansk afsnit, kun for danske steder paa den danske udgave af denne side
  // (lib/seo/da-city-copy). Overalt ellers undefined, og linjen falder bort.
  const daContext = daCityCopy("surf", lang, city);
  // Y el español, solo para municipios A ORILLAS del mar. Medido el 07.10.2026: lo que España
  // busca de su costa son las MAREAS (1,00 en Trends ES) antes que las olas (0,55), y desde
  // luego antes que «altura de las olas», que como formulación vale 0. Véase es-city-copy.
  const esContext = esCityCopy("surf", lang, city);
  // E o portugues, em tres camadas e so a beira-mar. MEDIDO a 08.10.2026: Portugal pesquisa
  // «ondas» (60,2) e «mares» no PLURAL (37,1); o Brasil pesquisa «mare» no SINGULAR (51,4) com
  // «mares» a valer ZERO, e ali as ondas sao termo fraco (1,7). A mesma lingua, a ordem
  // invertida — por isso sao duas camadas e nao uma. «previsao de ondas» nao existe como
  // pesquisa em nenhum dos dois (0,1 e 1,0), ainda que a Surfguru titule exactamente assim.
  const ptContext = ptCityCopy("surf", lang, city);
  const brContext = brCityCopy("surf", lang, city);
  const lusoContext = lusoCityCopy("surf", lang, city);
  // E l'italiano, solo per i comuni SUL mare: lo strato porta `acqua: "mare"` su 190
  // schede, e fuori da quelle itCityCopy non torna niente — un paragrafo sull'onda non sta
  // sotto un comune dell'interno, nemmeno su una pagina a noindex.
  const itContext = itCityCopy("surf", lang, city);
  // Et le français, pour les 76 communes AU BORD de la mer — la porte est le champ `eau`, qui
  // est renseigné à la main commune par commune. La proposition sur la mer vient de la façade
  // (HOULE dans fr-city-facts) : océanique, méditerranéenne, tropicale et équatoriale sont
  // quatre mers différentes, et une seule phrase pour les quatre aurait été fausse quelque part.
  const frContext = frCityCopy("surf", lang, city);
  const n = (v: number | null, digits = 0) => (v == null ? "—" : fmtNum(v, bcp, { maximumFractionDigits: digits }));
  const mtr = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 1 })} m`);
  const sec = (v: number | null) => (v == null ? "—" : `${fmtNum(v, bcp, { maximumFractionDigits: 0 })} s`);
  const dir = (v: number | null) => (v == null ? "—" : compass(v, lang));

  const data = await getSurfCached(city.lat, city.lon);
  // Built ONCE and reused by the inland exit above, the breadcrumb crumb and the sibling chips,
  // all of which rebuilt it: cityPath() costs 13.1 us per call (a fresh Intl.DisplayNames per
  // country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  // ONE canonical path per render, built from the RESOLVED place: the breadcrumb leaf, the WebPage
  // @id/url and the Dataset url below all reuse this value. It was assembled from the REQUEST
  // segments before, so a superseded or mis-cased slug declared ITSELF canonical while the city
  // rung above it already named the resolved place. null ⇒ no publishable URL for this place in
  // this view; the url-bearing nodes are then dropped rather than aimed at a guess.
  const path = viewPagePath("surf-weather", city, prefix);

  // Inland / no-marine-grid → friendly coastal-only notice (this is a coastal view by design).
  if (!data || !hasSurfData(data)) {
    return (
      <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="pb-6">
        <ViewTitle view="surf" title={p("h1", { city: cityLabel, country: h1Land })} summary={p("unavailable", { city: cityName })} />
        {/* The copy tells the visitor to "try a coastal town nearby" — so offer them. Without
            these the empty state named an action it did not provide, and the only way on was
            back to the plain forecast. Curated breaks, nearest first. */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={weatherHref} className="chip">
            {ps(lang, "common.weatherForecast")}
          </Link>
          {/* Two more exits that do not depend on the coast: this city's hourly page and its
              country hub. On an inland page these are the only per-place links there can be. */}
          <Link href={`${weatherHref}/hourly`} className="chip">
            {tstr(lang, "page.hourlyTitle")}
          </Link>
          <Link href={`${prefix}/country/${countrySlug(city.countryCode)}`} className="chip">
            {country}
          </Link>
        </div>
        {/* The breaks themselves, as a LIST with distances rather than three bare chips. An inland
            page is by definition a dead end for its own topic, so what it offers instead is the
            whole content it has: naming the distance turns "try somewhere coastal" into a decision
            the visitor can actually make, and six entries give Googlebot six ways onward instead of
            three. Measured before this: 266 visible words on every inland city — Marburg, Berlin,
            Munich, Vienna, Bern, Prague, Hamburg all rendered the identical stub. */}
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {nearbySurfSpotsWithKm(city.lat, city.lon, 6).map(({ spot, km }) => (
            <li key={spot.name}>
              <Link
                href={`${prefix}/surf-spots/${slugify(spot.name)}`}
                className="inset-surface flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-sm text-ink-soft transition hover:text-ink"
              >
                <span className="min-w-0 truncate">{localizedCity(spot.name, lang, spot.countryCode)}</span>
                <span className="tnum shrink-0 text-xs text-ink-dim">{fmtNum(Math.round(km), bcp, { maximumFractionDigits: 0 })} km</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const cur = data.current;
  const q = data.quality;
  const qTier = q?.tier ?? "flat";

  // The SWELL SHARE the second FAQ answer asks the reader to weigh and never gives. Both heights
  // sit on the page as separate cards; nobody divides them. Share is taken over ENERGY (H², the
  // way the sea state itself combines), not height — the answer talks about long-period ENERGY,
  // so the number has to be energy too. Silent below 10 cm of total wave, where the ratio is noise.
  const swellShare = (() => {
    const sw = cur.swellH, ww = cur.windWaveH;
    if (sw == null || ww == null) return null;
    const e = sw * sw + ww * ww;
    return e > 0.01 ? (sw * sw) / e : null;
  })();
  const qLabel = p(`quality.${qTier}`);
  const qColor = TIER_COLOR[qTier];

  // ── Der Tagesverlauf ────────────────────────────────────────────────────────────────────
  // data.hours liegt seit jeher im Datensatz — Wellenhoehe, Periode, Duenung und Windsee je
  // Stunde — und wurde von dieser Ansicht NIE gezeichnet. Die Seite zeigte einen Momentanwert
  // und einen Tagesausblick; dazwischen lag genau das Fenster, in dem man ins Wasser geht.
  const hourWin = data.hours.slice(data.nowIndex, data.nowIndex + 24).filter((h) => h.waveH != null);
  const hm = (iso: string) => dtf(bcp, { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
  const maxHourWave = Math.max(0.5, ...hourWin.map((h) => h.waveH ?? 0));
  const hourTiers = hourWin.map((h) => surfQuality(h.waveH, h.waveP)?.tier ?? "flat");
  const hourBars: HourBar[] = hourWin.map((h, i) => {
    // Der Duenungsanteil, ueber die ENERGIE gerechnet (H²) — genau wie fuer die Kachel oben:
    // er trennt sauberen Grundseegang von windgepeitschtem Kabbelwasser.
    const sw = h.swellH, ww = h.windWaveH;
    const e = sw != null && ww != null ? sw * sw + ww * ww : 0;
    const share = e > 0.01 ? (sw as number) * (sw as number) / e : null;
    return {
      t: h.time,
      pct: Math.max(4, Math.round(((h.waveH ?? 0) / maxHourWave) * 100)),
      color: TIER_COLOR[hourTiers[i]],
      label: `${hm(h.time)} · ${mtr(h.waveH)} · ${sec(h.waveP)}${share != null ? ` · ${p("swell")} ${fmtPercent(Math.round(share * 100), bcp)}` : ""}`,
    };
  });
  const goodHours = hourTiers.filter((t) => t === "good" || t === "epic").length;
  const flatHours = hourTiers.filter((t) => t === "flat" || t === "poor").length;
  const hourSpansText = (() => {
    const spans: Array<{ k: string; from: string; to: string }> = [];
    hourWin.forEach((h, i) => {
      const k = hourTiers[i];
      const last = spans[spans.length - 1];
      if (last && last.k === k) last.to = h.time;
      else spans.push({ k, from: h.time, to: h.time });
    });
    // numRange statt eines selbstgebauten Halbgeviertstrichs: die Bereichsschreibung haengt an
    // der Sprache (japanisch 〜, arabisch mit eigener Richtung). Ein Waechter prueft genau das.
    return spans.map((sp) => `${p(`quality.${sp.k}`)}${labelSep(lang)}${numRange(hm(sp.from), hm(sp.to), lang)}`).join(". ");
  })();

  const summary = p("summary", {
    city: cityName,
    quality: qLabel.toLowerCase(),
    wave: mtr(cur.waveH),
    period: sec(cur.waveP),
  });

  // Cross-links: this country's other cities' surf-weather pages.
  // Only link siblings/cross-verticals that are indexable (50k gate); wider fetch keeps the
  // country strip full for small countries. Same predicate gates the same-city cross-vertical chips.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter((c) => citySecondaryIndexableLang(c, lang)).slice(0, 12);
  const updatedIso = new Date().toISOString();

  const faqs = [
    { q: p("faqQ1", { city: cityName }), a: p("faqA1", { city: cityName, wave: mtr(cur.waveH), period: sec(cur.waveP), quality: qLabel.toLowerCase() }) },
    {
      q: p("faqQ2"),
      a: swellShare != null
        ? `${p("faqA2")} ${p("faqA2Site", { pct: fmtPercent(Math.round(swellShare * 100), bcp) })}`
        : p("faqA2"),
    },
    { q: p("faqQ3", { city: cityName }), a: p("faqA3", { city: cityName }) },
  ];

  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: cityName, url: weatherHref },
      { name: p("breadcrumb"), url: path },
    ]),
    placeLd(city, prefix, placeLabels(city, lang)),
    path ? webPageLd({ path, name: p("h1", { city: cityLabel, country: h1Land }), description: p("metaDesc", { city: cityName, country }), dateModified: updatedIso, inLanguage: bcp }) : null,
    path ? datasetLd({
      name: p("metaTitle", { city: cityLabel }),
      description: p("metaDesc", { city: cityName, country }),
      path,
      variables: dsVars(lang, ["Wave height (m)", "Wave period (s)", "Swell height (m)", "Wind-wave height (m)", "Sea-surface temperature (°C)"]),
      dateModified: updatedIso,
      inLanguage: bcp,
    }) : null,
    faqLd(faqs),
  ]);

  // 5-day wave outlook scrub columns.
  const days = data.days.filter((d) => d.waveMaxM != null);
  const maxWave = Math.max(0.5, ...days.map((d) => d.waveMaxM ?? 0));
  const outlookCols: ScrubCol[] = days.map((d, i) => {
    // Auch der Tooltip nennt die Stufe — dieselbe Einstufung wie die Saeule darunter.
    const dTier = surfQuality(d.waveMaxM, d.wavePeriodMaxS)?.tier ?? "flat";
    return {
    xPct: ((i + 0.5) / days.length) * 100,
    accent: TIER_COLOR[dTier],
    content: {
      label: dtf(bcp, { weekday: "short" }).format(new Date(`${d.date}T12:00:00`)),
      value: `${mtr(d.waveMaxM)} · ${p(`quality.${dTier}`)}`,
      sub: `${p("period")}${labelSep(lang)}${sec(d.wavePeriodMaxS)}${d.waveDirDeg != null ? ` · ${dir(d.waveDirDeg)}` : ""}`,
      accent: TIER_COLOR[dTier],
    },
    };
  });

  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityName}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("breadcrumb")}</span>
      </nav>

      <ViewHero view="surf" title={p("h1", { city: cityLabel, country: h1Land })} summary={summary} />

      {/* ── Now: quality + wave / swell / wind-wave / temperature ───────────── */}
      {/* Die Karte traegt die Bewertung: Schleier und Guetepille in der Farbe der Stufe. Vorher
          war die Pille immer dieselbe (tint(SEA)) — "flach" sah aus wie "episch". */}
      <section className="relative overflow-hidden rounded-3xl glass p-5" aria-labelledby="surf-weather-now-heading">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32" style={{ background: `linear-gradient(to bottom, ${tint(qColor, 14)}, transparent)` }} />
        <div className="relative mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="surf-weather-now-heading" className="text-sm font-semibold text-ink">{p("nowHeading")}</h2>
          <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: tint(qColor, 16), color: qColor }}>
            {p("qualityLabel")}{labelSep(lang)}{qLabel}
            {q != null && <span className="ms-1.5 tnum font-medium opacity-80">{n(q.score)}</span>}
          </span>
        </div>
        <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <HoverTip className="block" ariaLabel={`${p("waveHeight")}${labelSep(lang)}${mtr(cur.waveH)} · ${p("period")}${labelSep(lang)}${sec(cur.waveP)} · ${dir(cur.waveDir)}`} tip={{ label: p("waveHeight"), value: mtr(cur.waveH), sub: p("waveHeightNote"), accent: SEA }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("waveHeight")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.waveH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("period")}{labelSep(lang)}{sec(cur.waveP)} · {dir(cur.waveDir)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("swell")}${labelSep(lang)}${mtr(cur.swellH)} · ${sec(cur.swellP)} · ${dir(cur.swellDir)}`} tip={{ label: p("swell"), value: mtr(cur.swellH), sub: p("swellNote"), accent: SWELL }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("swell")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.swellH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{sec(cur.swellP)} · {dir(cur.swellDir)}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("windWave")}${labelSep(lang)}${mtr(cur.windWaveH)} · ${cur.windWaveP != null ? sec(cur.windWaveP) : "—"}`} tip={{ label: p("windWave"), value: mtr(cur.windWaveH), sub: p("windWaveNote"), accent: ACCENTS.mod }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("windWave")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{mtr(cur.windWaveH)}</div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{cur.windWaveP != null ? sec(cur.windWaveP) : "—"}</div>
            </div>
          </HoverTip>
          <HoverTip className="block" ariaLabel={`${p("waterTemp")}${labelSep(lang)}${n(cur.sst, 1)} °C · ${p("direction")}${labelSep(lang)}${dir(cur.waveDir)}`} tip={{ label: p("waterTemp"), value: `${n(cur.sst, 1)} °C`, sub: p("waterTempNote"), accent: ACCENTS.info }}>
            <div className="metric-tile px-3.5 py-3">
              <div className="text-[11px] font-medium text-ink-dim">{p("waterTemp")}</div>
              <div className="tnum mt-1 text-2xl font-semibold text-ink">{n(cur.sst, 1)}<span className="text-sm">°</span></div>
              <div className="mt-0.5 text-[11px] text-ink-dim">{p("direction")}{labelSep(lang)}{dir(cur.waveDir)}</div>
            </div>
          </HoverTip>
        </div>
        {/* Der Duenungsanteil wurde fuer die FAQ berechnet und nie gezeigt — dabei ist er die
            Antwort auf "sauber oder Kabbelwasser". Als Leiste ueber dem erklaerenden Satz:
            Duenung gegen Windsee, nach Energie (H²) geteilt, wie die FAQ ihn rechnet. */}
        {swellShare != null && (
          <div className="relative mt-4">
            <div className="flex h-2.5 gap-px overflow-hidden rounded-full" aria-hidden="true">
              <span style={{ width: `${swellShare * 100}%`, background: SWELL }} />
              <span style={{ width: `${(1 - swellShare) * 100}%`, background: ACCENTS.mod }} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
              <span className="inline-flex items-center gap-1.5" style={{ color: SWELL }}>
                <span className="inline-block size-2 rounded-sm" style={{ background: SWELL }} aria-hidden="true" />
                {p("swell")} <span className="tnum font-semibold">{fmtPercent(Math.round(swellShare * 100), bcp)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink-dim">
                <span className="inline-block size-2 rounded-sm" style={{ background: ACCENTS.mod }} aria-hidden="true" />
                {p("windWave")} <span className="tnum font-semibold">{fmtPercent(100 - Math.round(swellShare * 100), bcp)}</span>
              </span>
            </div>
          </div>
        )}
        <p className="relative mt-3 text-[12px] leading-relaxed text-ink-dim">{p("splitNote")}</p>
      </section>

      {esContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{esContext}</p>
      )}
      {nlContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{nlContext}</p>
      )}
      {plContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{plContext}</p>
      )}
      {fiContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{fiContext}</p>
      )}
      {daContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{daContext}</p>
      )}
      {ptContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{ptContext}</p>
      )}
      {brContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{brContext}</p>
      )}
      {lusoContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{lusoContext}</p>
      )}
      {itContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{itContext}</p>
      )}
      {frContext && (
        <p className="max-w-[75ch] px-1 text-sm leading-relaxed text-ink-soft">{frContext}</p>
      )}

      {/* ── Der Tagesverlauf: die Stunden, in denen man tatsaechlich ins Wasser geht ───── */}
      {hourBars.length >= 4 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-weather-next24h">
          {/* Keine Unterzeile: der Satz, der hier gestanden haette (splitNote), steht wortgleich
              in der Karte darueber. Zwei Karten hintereinander mit demselben Satz lesen sich wie
              ein Fehler; Ueberschrift und Chips sagen ohnehin, was die Reihe zeigt. */}
          <h2 id="surf-weather-next24h" className="mb-3 text-sm font-semibold text-ink">{aqiUi(lang, "next24h")}</h2>
          {/* Zwei Chips aus derselben Reihe: die brauchbaren Stunden und die flachen. Jeder nur,
              wenn er etwas zu melden hat. */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {goodHours > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(TIER_COLOR.good, 14), color: TIER_COLOR.good }}>
                {p("quality.good")}<span className="tnum font-medium opacity-80">{formatHours(goodHours, bcp)}</span>
              </span>
            )}
            {flatHours > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: tint(TIER_COLOR.poor, 14), color: TIER_COLOR.poor }}>
                {p("quality.flat")}<span className="tnum font-medium opacity-80">{formatHours(flatHours, bcp)}</span>
              </span>
            )}
          </div>
          <HourlyBarStrip heading={p("waveHeight")} bars={hourBars} markFirst />
          <p className="sr-only">{hourSpansText}</p>
        </section>
      )}

      <AdInArticle />

      {/* ── 5-day wave outlook (the hero) ───────────────────────────────────── */}
      {days.length >= 2 && (
        <section className="rounded-3xl glass p-5" aria-labelledby="surf-weather-outlook-heading">
          <h2 id="surf-weather-outlook-heading" className="mb-1 text-sm font-semibold text-ink">{p("outlookHeading")}</h2>
          <p className="mb-4 text-[12px] leading-relaxed text-ink-dim">{p("outlookNote")}</p>
          <ScrubOverlay ariaLabel={p("outlookHeading")} cols={outlookCols}>
            <div className="flex items-end justify-between gap-2" dir="ltr">
              {days.map((d) => {
                const wave = d.waveMaxM ?? 0;
                // Der Tag wird EINGESTUFT, nicht nur gemessen: dieselbe Regel wie fuer die
                // Kachel und das Stundenband (surfQuality aus Hoehe und Periode). Vorher
                // entschied allein "Periode ab 11 s" ueber die Farbe — ein 4-m-Brecher mit
                // 12 s sah damit genauso einladend aus wie 1,5 m mit 12 s.
                const dq = surfQuality(d.waveMaxM, d.wavePeriodMaxS);
                const dTier = dq?.tier ?? "flat";
                const dColor = TIER_COLOR[dTier];
                return (
                  <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                    <span className="tnum text-[11px] font-semibold text-ink">{mtr(d.waveMaxM)}</span>
                    <div className="flex h-28 w-full items-end justify-center">
                      <div
                        className="w-full max-w-[2.5rem] rounded-t-md"
                        style={{
                          height: `${Math.max(6, (wave / maxWave) * 100)}%`,
                          background: `linear-gradient(to top, ${dColor}, ${tint(dColor, 45)})`,
                        }}
                      />
                    </div>
                    <span className="text-[10px] font-medium capitalize text-ink-soft">{dayColumnLabel(d.date, bcp)}</span>
                    <span className="tnum text-[10px] text-ink-dim">{sec(d.wavePeriodMaxS)}</span>
                    <span className="text-[10px] font-medium" style={{ color: dColor }}>{p(`quality.${dTier}`)}</span>
                  </div>
                );
              })}
            </div>
          </ScrubOverlay>
          <div className="mt-2 text-[10px] text-ink-dim">{p("waveHeight")} · {p("period")}</div>
        </section>
      )}

      {/* ── Weiter erkunden: Ansichten dieser Stadt, dieselbe Ansicht anderswo ─── */}
      <ExploreMore heading={ps(lang, "common.exploreMore")}>
        <ExploreGroup label={ps(lang, "common.moreFor", { city: cityName })}>
          {/* The beach twin is the closest sibling of this page's intent and the shared cluster
              deliberately leaves it out (it gates on a marine data check, so linking it blind from
              an inland city lands on an empty page). Here the city already HAS surf data, so the
              coast is not in question.
              Vorgezogen, seit die Reihe auf drei bis fuenf Chips deckelt: sonst
              verschwaende genau der kuratierte Ausgang als erster. */}
          {secondaryIndexable && (
            <Link href={weatherHref.replace("/weather/", "/beach-weather/")} className="chip">{p("beachLink")}</Link>
          )}
          {cityMoreForLinks(city, lang).map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </ExploreGroup>
        {others.length > 0 && (
          <ExploreGroup label={`${p("breadcrumb")} · ${country}`}>
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/surf-weather/")}`} className="chip-icon">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang, c.countryCode)}
              </Link>
            ))}
          </ExploreGroup>
        )}
        <WorldViewStrip lang={lang} view="surf-weather" heading={ps(lang, "common.worldwide")} prefix={prefix} asGroup />
      </ExploreMore>


      {/* Second native unit before the FAQ — a 3rd ad on desktop AND mobile for this long,
          high-intent page, well separated from the first in-article unit up by the live data. */}
      <AdInArticle />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <p className="px-1 text-[11px] leading-relaxed text-ink-dim">{p("source")}</p>
      <Link href={`${prefix}/about`} className="block px-1 py-1 text-[11px] text-ink-dim transition hover:text-ink-soft">{ps(lang, "common.freshness")}</Link>
    </div>
    </AdsAllowedProvider>
  );
}
