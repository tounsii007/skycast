import type { Metadata } from "next";
import { clampTitle } from "@/lib/seo/title-clamp";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath, cityHitMatchesSlug, cityHitYieldsToRegion, PRIMARY_CITY_MIN_POP } from "@/lib/seo/place-format";
import { citiesInRegion } from "@/lib/db/seo";
// Dieselbe Auflösung braucht generateMetadata UND der Seitenkörper; die Schicht darüber
// macht daraus EINEN Abruf je Anfrage. Siehe lib/seo/resolve-request-cached.
import { resolveCityLooseOnce, resolveCityServerOnce, resolveRegionOnce, placeStoreOutage, resolveCityGeocodeCappedOnce } from "@/lib/seo/resolve-request-cached";
import { canonicalCityPath } from "@/lib/seo/city-canonical";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { ogCityImage } from "@/lib/seo/og-url";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { isForecastVariant, hasVariantLocale, variantStrings, VARIANT_MIN_POP, type ForecastVariant } from "@/lib/seo/forecast-variant";
import { CityWeather } from "@/components/seo/CityWeather";
import { RegionHub } from "@/components/seo/RegionHub";
import { getForecastCached } from "@/lib/seo/air-cached";
import { primaryCityRobots, bareCityPathRobots } from "@/lib/seo/robots";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { hasForecastData } from "@/lib/seo/data-quality";
import { windowVariantDescription } from "@/lib/seo/city-vertical-meta";
import { cityDescOverride } from "@/lib/seo/city-desc-overrides";
import { deCityProfile, deCityTitle, deVariantTitle } from "@/lib/seo/de-city-copy";
import { alpineCityTitle, alpineVariantTitle } from "@/lib/seo/alpine-city-copy";
import { nlCityProfile, nlCityTitle } from "@/lib/seo/nl-city-copy";
import { fiCityCopy, fiCityTitle } from "@/lib/seo/fi-city-copy";
import { svCityCopy, svCityTitle, svVariantTitle } from "@/lib/seo/sv-city-copy";
import { daCityCopy, daCityProfile, daCityTitle } from "@/lib/seo/da-city-copy";
import { frCityCopy, frCityTitle, frQuartierPhrase } from "@/lib/seo/fr-city-copy";
import { maghrebCityCopy, maghrebCityTitle } from "@/lib/seo/maghreb-city-copy";
import { ptCityCopy, ptCityTitle, ptVariantTitle } from "@/lib/seo/pt-city-copy";
import { brCityCopy, brCityTitle } from "@/lib/seo/br-city-copy";
import { lusoCityCopy, lusoCityTitle } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy, itCityTitle } from "@/lib/seo/it-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { elCityCopy, elCityTitle } from "@/lib/seo/el-city-copy";
import { ruCityCopy, ruCityTitle } from "@/lib/seo/ru-city-copy";
import { trCityCopy, trCityTitle } from "@/lib/seo/tr-city-copy";
import { plCityProfile, plCityTitle } from "@/lib/seo/pl-city-copy";
import { jaCityCopy, jaCityTitle } from "@/lib/seo/ja-city-copy";
import { composeMetaDesc, fitMetaDesc } from "@/lib/seo/meta-description";
import { countrySlugHint } from "@/lib/seo/country-slug-hint";
import { NotFoundView } from "@/components/seo/NotFoundView";

// Split a trailing time-variant (tomorrow/weekend/14-days/hourly) off the slug.
// Variant pages are localized ONLY for languages in `hasVariantLocale` (ar/fa);
// for any other language the variant stays unresolved → 404, so we never publish a
// localized variant URL whose copy would be English.
function parseVariant(slug: string[]): { variant: ForecastVariant | null; citySegs: string[] } {
  const last = slug[slug.length - 1] ?? "";
  if (slug.length >= 2 && isForecastVariant(last)) return { variant: last, citySegs: slug.slice(0, -1) };
  return { variant: null, citySegs: slug };
}

// Localized city pages /<lang>/weather/<country>/<city>. The [lang] segment is a
// dynamic root sibling of the static routes (weather, country, …), which win for
// their own first segment; [lang] only ever matches an unknown first segment, and
// the strict isSeoLang() gate 404s anything that is not a supported language.
export const revalidate = 1800;

// Pure ISR — no build-time fan-out across langs × cities; rendered on first hit.
export async function generateStaticParams(): Promise<{ lang: string; slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Weather — not found" };
  const { variant, citySegs } = parseVariant(slug);
  // A variant suffix is only honoured for languages with localized variant copy.
  if (variant && !hasVariantLocale(lang)) return { title: "Weather — not found" };
  const r = await resolveCityLooseOnce(variant ? citySegs : slug);
  // Same precedence rule as the (en) twin: a loose city hit that is not the slug asked for may be
  // a REGION HUB the city resolver captured. resolveRegion runs only for that mismatching minority.
  const segs = variant ? citySegs : slug;
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, segs) || cityHitYieldsToRegion(r.city)) ? await resolveRegionOnce(slug) : null;
  if (r && !regionFirst) {
    const t = seoDict(lang);
    // The name and country as THIS page's language writes them. The body always localized both,
    // but the metadata did not: measured live on 22.08.2026, /de/weather/italy/rome/tomorrow was
    // headed "Wetter in Rom morgen" while its <title> read "Wetter Rome morgen" and its
    // description "Das Wetter morgen für Rome, Italy" — English city AND English country inside a
    // German sentence, on the two fields that ARE the search result. Same on all 8 cities checked.
    // countryName stays as the fallback for a code Intl has no display name for.
    const cityLoc = localizedCity(r.city.name, lang, r.city.countryCode);
    const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
    const vs = variant ? variantStrings(lang) : null;
    // Mirror the EN title rule, with the region rendered in THIS page's language:
    // "Wetter Friedberg (Bayern)" — see place-disambiguation.ts. It takes the LOCALIZED name:
    // passing the raw one is exactly how the English spelling reached the title.
    const label = cityLabelWithRegion(cityLoc, r.city, lang);
    // clampTitle on the FINISHED title, not on the template. The clamp already runs over the
    // locale TABLES (maybeClampTitle), which covers the secondary verticals — but these titles are
    // built by interpolating a place name into a template, and a long place name is exactly what
    // pushes them over. Measured live 01.09.2026 on a 330-URL sample: 13 titles over 70 characters,
    // 6 of them region-qualified city pages. See lib/seo/title-clamp.
    // Deutsche Orte auf der deutschen Fassung bekommen einen eigenen Titel: die gemeinsame
    // Vorlage verlor ihren Schwanz „& 16-Tage-Vorhersage“ an den Längendeckel, und das war der
    // Begriff mit der höchsten gemessenen Nachfrage. Siehe lib/seo/de-city-copy (deCityTitle).
    // Zeitvarianten behalten ihren eigenen, absichtsgenauen Titel — aber für deutsche Orte
    // einen eigenen: zwei der vier gemeinsamen Vorlagen drehten die Wortstellung der Suchformel
    // um UND trugen kein Trennzeichen, konnten also nicht gekürzt werden (37 überbreite Titel
    // allein bei „Stündliche Wettervorhersage für {c}“). Siehe de-city-copy (deVariantTitle).
    const deTitle = variant
      ? deVariantTitle(variant, label, lang, r.city)
      : deCityTitle(label, lang, r.city);
    // Und die Schweiz, auf Deutsch UND auf Franzoesisch — der eine Markt, der durch beide Tore
    // darueber faellt (sie verlangen DE bzw. FR). Ausgeliefert wurde deshalb weiter
    // „Wetter Zuerich heute – stuendlich" und „Météo Zurich — Aujourd'hui, par heure": in beiden
    // fehlte der staerkste gemessene Begriff des jeweiligen Sprachraums (`morgen` 56,5 und
    // `demain` 52,5), und das Kantonskuerzel, mit dem die Schweizer Wettbewerber titeln, kam
    // nirgends vor. Siehe lib/seo/alpine-city-copy.
    const alpineTitle = variant
      ? alpineVariantTitle(variant, label, lang, r.city)
      : alpineCityTitle(label, lang, r.city);
    // Même chose pour les communes françaises sur la version française : le titre commun
    // portait « par heure et sur 16 jours », deux formules que la recherche française
    // n'emploie pas, et il lui manquait « demain ». Voir lib/seo/fr-city-copy (frCityTitle).
    const frTitle = variant ? undefined : frCityTitle(label, lang, r.city);
    // Et pour les villes du Maghreb sur la version française. Mesuré le 08.10.2026 : les six
    // concurrents de la première page portent TOUS la subdivision — « Maroc (Marrakech-Safi) :
    // Prévisions Meteo GRATUITE à 15 jours », « Prévisions météo pour Casablanca,
    // Casablanca-Settat » — et le titre commun n'en portait aucune. Là où la wilaya porte le
    // nom de son chef-lieu, c'est son NUMÉRO qui prend la place, comme le « (74000) » des
    // titres français. Voir lib/seo/maghreb-city-copy (maghrebCityTitle).
    const maghrebTitle = variant ? undefined : maghrebCityTitle(label, lang, r.city);
    // E o mesmo do lado portugues. O titulo comum dizia «{c}: tempo hoje, por hora e a 16
    // dias», e dois tercos da sua cauda nao sao pesquisas portuguesas: no Google Trends
    // Portugal, media de doze meses, «tempo amanha» vale 77,2 e nao figurava no titulo,
    // «tempo hora a hora» vale 0 e ocupava-lhe o lugar, e «16 dias» nao aparece em nenhuma
    // SERP portuguesa — tempo.pt, otempo.pt e Ventusky titulam todos a 14 dias. Ver
    // lib/seo/pt-city-copy (ptCityTitle).
    const ptTitle = variant
      ? ptVariantTitle(variant, label, lang, r.city)
      : ptCityTitle(label, lang, r.city);
    // En hetzelfde voor Nederlandse plaatsen op de Nederlandse versie. De gedeelde sjabloon
    // beloofde "16-daagse verwachting" — een formule die in het Nederlands nul keer wordt
    // gezocht (Trends NL 0,0, en in geen van de 199 aanvullijsten) — en zij paste bovendien
    // bij GEEN van de 56 steden boven de 50.000 binnen het budget, zodat clampTitle haar
    // staart bij elke stad afkapte. Zie lib/seo/nl-city-copy.
    //
    // De variant-titels (/tomorrow, /weekend, …) blijven voorlopig de gedeelde sjabloon,
    // anders dan aan Duitse en Portugese kant: zij zijn nog niet gemeten. Wat er wel al van
    // bekend is, staat haaks op de aanname — "weekend" haalt 2 van de 199 aanvullijsten,
    // terwijl een WEEKDAG er 153 haalt ("weer rotterdam zaterdag"). Dat is een eigen passage.
    const nlTitle = variant ? undefined : nlCityTitle(label, lang, r.city);
    const plTitle = variant ? undefined : plCityTitle(label, lang, r.city);
    // Og det samme paa dansk. Den faelles danske skabelon lovede "16-dages prognose" — nul
    // maalt efterspoergsel (Trends DK 0,00 og nul forekomster i 51 autofuldfoerelseslister for
    // danske byer) — og laengdedaekslet skar den oven i koebet vaek, saa den aldrig naaede frem:
    // levende maalt leverede siden "Vejret i Koebenhavn – i dag, time for time". Det, der
    // manglede, var `14 dage` (29 af 51) og `i morgen` (28 af 51). Varianterne beholder
    // indtil videre den faelles skabelon; de er ikke maalt hver for sig, men det, der ER
    // maalt, taler imod en af dem: `vejr weekend` vejer 0,08 mod `vejr loerdag` 4,32.
    // Se lib/seo/da-city-copy.
    const daTitle = variant ? undefined : daCityTitle(label, lang, r.city);
    // Und dasselbe für japanische Orte auf der japanischen Fassung. Die gemeinsame Vorlage sagt
    // 「16日間予報」, und 16日間 kommt in Japan in NULL von 132 gemessenen
    // Autovervollständigungslisten vor; umgekehrt fehlte 「明日」, die häufigste Fortsetzung
    // überhaupt (125 von 132). Dazu die Präfektur, die der japanische Markt als Sortierebene
    // führt und die die Seite nirgends trug. Siehe lib/seo/ja-city-copy (jaCityTitle).
    const jaTitle = variant ? undefined : jaCityTitle(label, lang, r.city);
    // E lo stesso per le localita italiane sulla versione italiana. Il titolo comune diceva
    // «Meteo {c}: oggi, ora per ora e a 16 giorni», e due dei suoi tre posti erano occupati da
    // formule che la ricerca italiana non usa. Misurato il 06.10.2026 su Google Trends Italia,
    // media di dodici mesi: «meteo ora per ora» vale 0,3 e «meteo 16 giorni» 0,0 — e «16 giorni»
    // non compare in nessuna delle quindici liste di suggerimenti misurate ne in un solo titolo
    // dei primi dieci risultati di «meteo roma» (3bmeteo titola «Fino a 15 Giorni», iLMeteo
    // «Prossimi 15 Giorni»). Mancava invece «domani», che da solo vale 63,7 — piu di tutte le
    // formule di orizzonte sommate. Vedi lib/seo/it-city-copy (itCityTitle).
    const itTitle = variant ? undefined : itCityTitle(label, lang, r.city);
    // Και το ίδιο στην ελληνική πλευρά. Ο κοινός τίτλος έλεγε «Καιρός: {c} — Σήμερα, ωριαία και
    // πρόγνωση 16 ημερών», και τρία από τα τέσσερα κομμάτια της ουράς του δεν είναι ελληνικές
    // αναζητήσεις: το «αύριο» έλειπε αν και είναι η μεγαλύτερη χρονική παραλλαγή της ελληνικής
    // αναζήτησης, η «ωριαία» δεν εμφανίζεται σε κανέναν ελληνικό τίτλο (η αγορά γράφει «ανά
    // ώρα») και το «16 ημερών» σε κανέναν επίσης — Ventusky, okairos.gr και kairosradar.gr
    // γράφουν όλοι 14. Δες lib/seo/el-city-copy (elCityTitle).
    const elTitle = variant ? undefined : elCityTitle(label, lang, r.city);
    // E o mesmo do lado brasileiro, com outros numeros: la o horizonte que o mercado escreve
    // e 15 (Climatempo titula «Previsao do Tempo para 15 Dias») e nao 14, que e o numero de
    // Portugal, nem 16, que veio da vorlage comum. E a SIGLA DA UF e obrigatoria: nenhum
    // concorrente brasileiro a omite, e o proprio Google rotula «Belo Horizonte, MG».
    // Ver lib/seo/br-city-copy (brCityTitle).
    const brTitle = variant ? undefined : brCityTitle(label, lang, r.city);
    // E os restantes seis paises de lingua portuguesa, que ate aqui eram os UNICOS da lusofonia
    // sem titulo proprio: as suas paginas saiam com a vorlage comum e com o seu «a 16 dias», um
    // numero que nao e de nenhum mercado portugues — e o 16 ja tinha sido trocado por 14 em
    // Portugal e por 15 no Brasil. Medido a 08.10.2026: em Angola e em Mocambique os portais da
    // primeira pagina titulam todos a 14 dias, e as duas listas de pesquisas relacionadas pedem
    // «amanha» e «chuva <lugar> hoje». Ver lib/seo/lusofonia-city-copy (lusoCityTitle).
    const lusoTitle = variant ? undefined : lusoCityTitle(label, lang, r.city);
    // Und der finnische Titel, und er ist der wertvollste dieser Kette: die Hauptseite ist
    // die einzige Ansicht, die unterhalb von 50.000 Einwohnern ueberhaupt indexiert, und die
    // gemeinsame finnische Vorlage endet auf „16 päivän ennuste“ — ein Horizontwort, das in
    // NULL von 199 gemessenen Autovervollstaendigungslisten vorkommt. Und die Kappung schneidet
    // genau diesen Schwanz ab: die Produktion liefert am 09.10.2026
    // „Tampere: sää – tänään, tunneittain“, also GAR KEIN Horizontwort, waehrend jeder
    // finnische Wettbewerber eines im Titel fuehrt (Foreca „Sää Tampere 10 vrk“). Darum steht
    // das gemessene Wort hier VORNE, wo die Kappung es nicht erreicht.
    // Siehe lib/seo/fi-city-copy.
    const fiTitle = variant ? undefined : fiCityTitle(label, lang, r.city);
    // Und der russische Titel. Der gemeinsame lautete «{Ort}: погода сегодня, почасовой» und ist
    // dreifach gemessen falsch fuer diesen Markt: er traegt KEIN Horizontwort (`на 10 дней` steht
    // in 20 von 20 Vervollstaendigungen, `на месяц` fuehrt Trends mit 67,0), er stellt den Ort in
    // den NOMINATIV (alle zehn organischen Treffer schreiben «Погода в <Praepositiv>»), und
    // «почасовой» ist die schwaechere der beiden Formen (`по часам` 6,3 gegen `почасовая` 2,4).
    // Dazu waren 15 der 813 Titel gekappt, drei bis auf den blossen Ortsnamen. Siehe
    // lib/seo/ru-city-copy (ruCityTitle).
    const ruTitle = variant ? undefined : ruCityTitle(lang, r.city);
    // Ve ayni sey Turk yerlerinin Turkce sayfasinda. Ortak sablon «{c} Hava Durumu – Bugun,
    // Saatlik ve 16 Gunluk Tahmin» yaziyordu: 56 birim, govde butcesi 49, yani clampTitle
    // kuyrugu atiyor ve UFUK KELIMESI uretimde 247 yerin 247'sinde kayboluyordu. Ustelik «16
    // gunluk» olculen Turkce tamamlamalarin HICBIRINDE gecmiyor (basamaklar 5, 7, 10, 15, 20,
    // 30, 45, 60, 90, 120). Turkiye bu projede olculen en UZUN ufuk pazari, bu yuzden ufuk
    // tirenin ONUNDE durur — Yunan katmaninin tam tersi, cunku orada birinci kelime «yarin».
    // Bkz. lib/seo/tr-city-copy (trCityTitle).
    const trTitle = variant ? undefined : trCityTitle(label, lang, r.city);
    // Och den svenska titeln, som till skillnad från de flesta andra också täcker
    // TIDSVARIANTERNA. Den gemensamma mallen löd `Väder i {c} – idag, timme för timme och
    // 16-dygnsprognos` och var fel på tre sätt samtidigt, allt mätt 09.10.2026 över alla 76
    // svenska sitemap-orter: den rymdes hos NOLL av dem (49 enheters budget mot 52 som
    // kortast, så clampTitle kapade hela svansen — `/sv/weather/sweden/akersberga` gick ut
    // som `Väder i Åkersberga – idag, timme för timme`), `16` förekommer inte i en enda mätt
    // förslagslista och får 0 på Trends där `14 dagar` får 49, och ordet `dygn` får likaså 0
    // mot `dagar`. Därtill kostar `i` en enhet utan att ge något: Trends `väder stockholm` 60
    // mot `väder i stockholm` 3. Se lib/seo/sv-city-copy (svCityTitle).
    const svTitle = variant
      ? svVariantTitle(variant, label, lang, r.city)
      : svCityTitle(label, lang, r.city);
    const title = clampTitle(alpineTitle ?? deTitle ?? frTitle ?? maghrebTitle ?? ptTitle ?? brTitle ?? lusoTitle ?? nlTitle ?? plTitle ?? fiTitle ?? svTitle ?? daTitle ?? jaTitle ?? itTitle ?? elTitle ?? ruTitle ?? trTitle ?? (vs ? vs.metaTitle[variant!](label) : t.metaTitle(label)));
    const description = variant
      ? windowVariantDescription(variant, lang, r.city, vs!.metaDesc[variant](cityLoc, country))
      // Base page: lead with the hand-written profile where one exists (same rule as the (en) twin).
      // Handgeschriebenes Portraet zuerst, danach das aus den Ortsfakten gebaute. Ohne das
      // zweite bekaemen die deutschen Staedte ohne Portraet als Beschreibung die auf 160
      // Zeichen gekappte Vorlage - ein Satzfragment. Siehe lib/seo/de-city-copy.
      // Et le troisième étage pour les communes françaises : sans lui, les 94 communes de
      // fr-city-facts qui n'ont pas de portrait écrit à la main entraient dans la SERP avec la
      // même modèle coupé à 160 caractères, exactement comme les villes allemandes avant
      // deCityProfile. C'est la même chaîne que CityWeather pose dans le corps de la page, donc
      // le snippet et le premier paragraphe disent la même chose. Voir lib/seo/fr-city-copy.
      : composeMetaDesc(
          cityDescOverride(r.city, lang, cityLoc) ?? deCityProfile(lang, r.city) ?? frCityCopy("weather", lang, r.city) ?? frQuartierPhrase(lang, r.city) ?? maghrebCityCopy("weather", lang, r.city) ?? ptCityCopy("weather", lang, r.city) ?? brCityCopy("weather", lang, r.city) ?? lusoCityCopy("weather", lang, r.city) ?? nlCityProfile(lang, r.city) ?? plCityProfile(lang, r.city) ?? itCityCopy("weather", lang, r.city) ?? esCityCopy("weather", lang, r.city) ?? jaCityCopy("weather", lang, r.city) ?? elCityCopy("weather", lang, r.city) ?? daCityProfile(lang, r.city) ?? fiCityCopy("weather", lang, r.city) ?? ruCityCopy("weather", lang, r.city) ?? svCityCopy("weather", lang, r.city) ?? trCityCopy("weather", lang, r.city),
          t.metaDesc(cityLoc, country),
        );
    // VERIFIED canonical — same rule as the (en) twin (lib/seo/city-canonical).
    const path = await canonicalCityPath(r.city, segs);
    const canonical = `${SITE_URL}/${lang}${path}${variant ? `/${variant}` : ""}`;
    const robots = bareCityPathRobots(segs) ?? primaryCityRobots(r.city, hasForecastData(await getForecastCached(r.city.lat, r.city.lon, r.city.timezone)), variant ? VARIANT_MIN_POP : PRIMARY_CITY_MIN_POP);
    const indexable = !robots;
    return {
      title,
      description,
      // Mirror the EN population, shadow and data gates so hreflang never points an indexed
      // page at a noindex alternate. Time variants use the higher VARIANT_MIN_POP floor.
      robots,
      // hreflang cluster at the SAME path form as the canonical: for a variant, the
      // per-language VARIANT URLs (every SEO language carries variant copy now), else
      // the base city path. Keeps canonical + alternates consistent (no base↔variant
      // mismatch).
      alternates: indexable
        ? { canonical, languages: pathHreflang(variant ? `${path}/${variant}` : path, SITE_URL) }
        : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(r.city.name, country, lang, title, { variant: variant ?? undefined, kind: "weather", cc: r.city.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country, lang, title, { variant: variant ?? undefined, kind: "weather", cc: r.city.countryCode }) },
    };
  }
  // Region hubs have no time-variants; only attempt region resolution for a bare path. `regionFirst`
  // is reused when the precedence rule above already resolved it — never resolved twice.
  const reg = regionFirst ?? (variant ? null : await resolveRegionOnce(slug));
  if (reg) {
    // Region hubs had the same split as the city branch: a German page titled "Bavaria Wetter"
    // (measured live 22.08.2026 on /de/weather/germany/bavaria) because both the region and the
    // country came through raw. localizedRegion is the same helper the city label already uses.
    const country = localizedCountry(reg.countryCode, lang, countryName(reg.countryCode));
    const vars = { region: localizedRegion(reg.regionName, lang, reg.countryCode) || reg.regionName, country };
    const path = `/weather/${reg.countrySlug}/${reg.regionSlug}`;
    const canonical = `${SITE_URL}/${lang}${path}`;
    const title = ps(lang, "region.metaTitle", vars);
    const description = fitMetaDesc(ps(lang, "region.metaDesc", vars));
    const indexable = (await citiesInRegion(reg.countryCode, reg.regionSlug, 5)).length >= 5;
    return {
      title,
      description,
      robots: indexable ? undefined : { index: false, follow: true },
      alternates: indexable ? { canonical, languages: pathHreflang(path, SITE_URL) } : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(reg.regionName, country, lang, title, { kind: "weather", cc: reg.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(reg.regionName, country, lang, title, { kind: "weather", cc: reg.countryCode }) },
    };
  }
  // Not in the curated dataset (e.g. a reverse-geocoded admin name) — geocode it so the
  // localized page is reachable + (if populated) indexable instead of 404ing. Canonical
  // points at the resolved city's clean path so Google consolidates messy aliases.
  // ── AUSFALLWEICHE (10.10.2026) ─────────────────────────────────────────────────────────────
  // Steht der Ortsspeicher fest als unerreichbar, fuehrt der normale Weg nur zweimal gegen
  // dieselbe Wand: resolveCityDbSafe und resolveCityServerOnce fragen BEIDE den Speicher, beide
  // mit Wiederholungen. Stattdessen genau EINE Geocode-Abfrage mit harter Frist, die den
  // Speicher gar nicht anfasst. Greift sie nicht, bleibt es beim 5xx — siehe Kettenende.
  const outage = placeStoreOutage();
  const fb = outage
    ? await resolveCityGeocodeCappedOnce(variant ? citySegs : slug)
    : await resolveCityServerOnce(variant ? citySegs : slug);
  if (fb) {
    const t = seoDict(lang);
    // Same treatment as the curated branch above — a geocoded place is no less German on a
    // German page.
    const cityLoc = localizedCity(fb.name, lang, fb.countryCode);
    const country = localizedCountry(fb.countryCode, lang, countryName(fb.countryCode));
    const vs = variant ? variantStrings(lang) : null;
    const path = cityPath(fb);
    const canonical = `${SITE_URL}/${lang}${path}${variant ? `/${variant}` : ""}`;
    // Der Titel gehoert mit zu diesem „same treatment": der Kommentar oben versprach die
    // Gleichbehandlung, der Titel bekam sie nicht — ein geokodierter deutscher Ort trug weiter
    // die gemeinsame Vorlage, waehrend der kuratierte Nachbar den deutschen Titel bekam.
    // Dieselbe Gleichbehandlung fuer den geokodierten Schweizer Ort wie fuer den kuratierten.
    const alpineFbTitle = variant
      ? alpineVariantTitle(variant, cityLoc, lang, fb)
      : alpineCityTitle(cityLoc, lang, fb);
    const deFbTitle = variant
      ? deVariantTitle(variant, cityLoc, lang, fb)
      : deCityTitle(cityLoc, lang, fb);
    // Uma localidade geocodificada nao e menos portuguesa do que a vizinha curada, e esta
    // linha e o cumprimento da promessa do comentario acima — do lado alemao ela ja existia.
    const ptFbTitle = variant
      ? ptVariantTitle(variant, cityLoc, lang, fb)
      : ptCityTitle(cityLoc, lang, fb);
    const nlFbTitle = variant ? undefined : nlCityTitle(cityLoc, lang, fb);
    const plFbTitle = variant ? undefined : plCityTitle(cityLoc, lang, fb);
    // Dieselbe Gleichbehandlung für den japanischen Titel: ein geokodierter japanischer Ort
    // bekommt ihn ebenso wie der kuratierte Nachbar, sonst trägt genau er weiter 「16日間」.
    const jaFbTitle = variant ? undefined : jaCityTitle(cityLoc, lang, fb);
    // E una localita italiana geocodificata non e meno italiana della vicina curata: senza questa
    // riga avrebbe continuato a portare «ora per ora e a 16 giorni», le due formule misurate a
    // 0,3 e 0,0. Stessa promessa, stesso adempimento del lato tedesco e portoghese.
    const itFbTitle = variant ? undefined : itCityTitle(cityLoc, lang, fb);
    // Ένας γεωκωδικοποιημένος τόπος δεν είναι λιγότερο ελληνικός από τον γειτονικό επιμελημένο.
    const elFbTitle = variant ? undefined : elCityTitle(cityLoc, lang, fb);
    const brFbTitle = variant ? undefined : brCityTitle(cityLoc, lang, fb);
    // A mesma igualdade de tratamento que o ramo curado acima acaba de receber — e aqui ela pesa
    // mais do que la: o nome vem do GEOCODIFICADOR e nao da tabela, e e por este ramo que um
    // nome mais largo do que o orcamento inteiro pode chegar. E para esse caso que lusoCityTitle
    // tem o degrau que abdica, em vez de publicar um titulo largo.
    const lusoFbTitle = variant ? undefined : lusoCityTitle(cityLoc, lang, fb);
    // DIESE ZWEITE KETTE HAETTE ICH FAST UEBERSEHEN, und gefunden hat sie der Waechter
    // finished-title-length: er nagelt BEIDE Ketten dieser Route woertlich fest, und seine
    // zweite Nadel wurde rot, obwohl die erste schon stimmte. Ohne diese Zeile haette der
    // finnische Titel auf dem Rueckfallzweig gefehlt — still, und nur dort.
    const fiFbTitle = variant ? undefined : fiCityTitle(cityLoc, lang, fb);
    // Ein geokodierter russischer Ort ist nicht weniger russisch als der kuratierte Nachbar.
    // Greifen wird es hier selten: `ruCityTitle` verlangt einen Slug aus der Faktentabelle, und
    // dieser Zweig bekommt seinen Namen vom GEOKODIERER — dann bleibt es beim gemeinsamen Titel.
    const ruFbTitle = variant ? undefined : ruCityTitle(lang, fb);
    // Geokodlanmis bir Turk yeri, yanindaki kurate komsusundan daha az Turk degildir —
    // bu satir olmadan tam o yer «16 Gunluk» tasimaya devam ederdi.
    const trFbTitle = variant ? undefined : trCityTitle(cityLoc, lang, fb);
    // Samma likabehandling på den svenska sidan: en geokodad svensk ort är inte mindre svensk
    // än den kurerade grannen, och utan den här raden vore det just den som fortsatte gå ut
    // med `16-dygnsprognos` — en formulering som inte förekommer i någon mätt förslagslista.
    // Varken `svCityTitle` eller `svVariantTitle` kräver en rad i sv-city-facts, så den här
    // grenen fungerar även för en ort tabellen aldrig hört talas om.
    const svFbTitle = variant
      ? svVariantTitle(variant, cityLoc, lang, fb)
      : svCityTitle(cityLoc, lang, fb);
    // Samme ligebehandling paa dansk: et geokodet dansk sted er ikke mindre dansk end
    // den kuraterede nabo, og uden denne linje ville netop det blive ved med at baere
    // "16-dages prognose".
    const daFbTitle = variant ? undefined : daCityTitle(cityLoc, lang, fb);
    const title = clampTitle(alpineFbTitle ?? deFbTitle ?? ptFbTitle ?? brFbTitle ?? lusoFbTitle ?? nlFbTitle ?? plFbTitle ?? fiFbTitle ?? svFbTitle ?? daFbTitle ?? jaFbTitle ?? itFbTitle ?? elFbTitle ?? ruFbTitle ?? trFbTitle ?? (vs ? vs.metaTitle[variant!](cityLoc) : t.metaTitle(cityLoc)));
    // E a descricao recebe o mesmo tratamento que o titulo acaba de receber. Ate aqui este
    // ramo entregava a vorlage crua, igual para todas as cidades que por aqui passam, enquanto
    // o ramo curado acima ja liderava com o paragrafo proprio do lugar. Medido a 06.10.2026 no
    // servidor local: /pt/weather/portugal/porto resolve por ESTE ramo quando o armazem de
    // lugares nao responde, e saia com a descricao-modelo apesar de o corpo da pagina trazer o
    // paragrafo portugues. Para a pagina base (sem variante) o lead e o mesmo que o corpo poe.
    const fbLead = variant ? undefined : (ptCityCopy("weather", lang, fb) ?? brCityCopy("weather", lang, fb) ?? lusoCityCopy("weather", lang, fb) ?? itCityCopy("weather", lang, fb) ?? esCityCopy("weather", lang, fb) ?? elCityCopy("weather", lang, fb) ?? daCityCopy("weather", lang, fb) ?? fiCityCopy("weather", lang, fb) ?? ruCityCopy("weather", lang, fb) ?? svCityCopy("weather", lang, fb) ?? trCityCopy("weather", lang, fb));
    const fbBase = vs ? vs.metaDesc[variant!](cityLoc, country) : t.metaDesc(cityLoc, country);
    const description = fbLead
      ? composeMetaDesc(fbLead, fbBase)
      : windowVariantDescription(variant, lang, fb, fbBase);
    const robots = bareCityPathRobots(segs) ?? primaryCityRobots(fb, hasForecastData(await getForecastCached(fb.lat, fb.lon, fb.timezone)), variant ? VARIANT_MIN_POP : PRIMARY_CITY_MIN_POP);
    const indexable = !robots;
    return {
      title,
      description,
      robots,
      // hreflang cluster at the SAME path form as the canonical: for a variant, the
      // per-language VARIANT URLs (every SEO language carries variant copy now), else
      // the base city path. Keeps canonical + alternates consistent (no base↔variant
      // mismatch).
      alternates: indexable
        ? { canonical, languages: pathHreflang(variant ? `${path}/${variant}` : path, SITE_URL) }
        : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(fb.name, country, lang, title, { variant: variant ?? undefined, kind: "weather", cc: fb.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(fb.name, country, lang, title, { variant: variant ?? undefined, kind: "weather", cc: fb.countryCode }) },
    };
  }
  // Nichts aufgeloest — und ab hier wird unterschieden, WARUM. Ein 500 sagt dem Crawler "komm
  // wieder", ein 404 sagt ihm, die Seite existiere nicht; fuer eine Stoerung ist nur das erste
  // richtig, und auf der meistbesuchten Route der Seite ist es der teurere Unterschied.
  if (outage) throw outage;
  return { title: "Weather — location not found" };
}

export default async function LocalizedCityWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const { variant, citySegs } = parseVariant(slug);
  // A variant suffix is only honoured for languages with localized variant copy.
  if (variant && !hasVariantLocale(lang)) notFound();
  const r = await resolveCityLooseOnce(variant ? citySegs : slug);
  // Same precedence rule as the (en) twin: a loose city hit that is not the slug asked for may be
  // a REGION HUB the city resolver captured. resolveRegion runs only for that mismatching minority.
  const segs = variant ? citySegs : slug;
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, segs) || cityHitYieldsToRegion(r.city)) ? await resolveRegionOnce(slug) : null;
  if (regionFirst) return <RegionHub region={regionFirst} lang={lang} />;
  if (r) return <CityWeather city={r.city} lang={lang} variant={variant ?? undefined} />;
  // Region hubs have no time-variants.
  const reg = variant ? null : await resolveRegionOnce(slug);
  if (reg) return <RegionHub region={reg} lang={lang} />;
  // ── AUSFALLWEICHE (10.10.2026) ─────────────────────────────────────────────────────────────
  // Steht der Ortsspeicher fest als unerreichbar, fuehrt der normale Weg nur zweimal gegen
  // dieselbe Wand: resolveCityDbSafe und resolveCityServerOnce fragen BEIDE den Speicher, beide
  // mit Wiederholungen. Stattdessen genau EINE Geocode-Abfrage mit harter Frist, die den
  // Speicher gar nicht anfasst. Greift sie nicht, bleibt es beim 5xx — siehe Kettenende.
  const outage = placeStoreOutage();
  const fb = outage
    ? await resolveCityGeocodeCappedOnce(variant ? citySegs : slug)
    : await resolveCityServerOnce(variant ? citySegs : slug);
  if (fb) return <CityWeather city={fb} lang={lang} variant={variant ?? undefined} />;
  // Nichts aufgeloest — und ab hier wird unterschieden, WARUM. Ein 500 sagt dem Crawler "komm
  // wieder", ein 404 sagt ihm, die Seite existiere nicht; fuer eine Stoerung ist nur das erste
  // richtig, und auf der meistbesuchten Route der Seite ist es der teurere Unterschied.
  if (outage) throw outage;
  // Der Pfad hat nichts getroffen. War das EINE Segment der Slug eines Landes, bekommt
  // die Nicht-gefunden-Seite den Verweis auf /country/<slug> statt eine Sackgasse zu sein —
  // Messung und Begruendung an `countrySlugHint`. Sonst bleibt es beim gebrandeten 404.
  const hint = countrySlugHint(variant ? citySegs : slug);
  if (hint) return <NotFoundView countryHint={hint} />;
  notFound();
}
