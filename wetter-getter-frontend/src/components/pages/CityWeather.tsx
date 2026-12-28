import Link from "next/link";
import { ChevronRight, MapPin } from "lucide-react";
import type { CityRef } from "@/lib/types";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { getForecast, getAir, getAlerts } from "@/lib/api";
import { codeToLabel } from "@/lib/weather";
import { nearbyLinkedPlaces, cityDistricts } from "@/lib/db";
import { forecastNarrative, getClimate, climateTableLabels, climateProse, monthName, quickFactLabels, dataSourceNote } from "@/lib/city-content";
import { SITE, cityPath, countryPath, countryDisplayName, breadcrumbLd, placeLd, webPageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { HeroCard } from "@/components/weather/HeroCard";
import { HourlyStrip } from "@/components/weather/HourlyStrip";
import { NowcastCard } from "@/components/weather/NowcastCard";
import { ForecastFeedback } from "@/components/weather/ForecastFeedback";
import { DaypartStrip } from "@/components/weather/DaypartStrip";
import { DailyList } from "@/components/weather/DailyList";
import { Card, CardTitle } from "@/components/ui/Card";
import { LocalClock } from "@/components/ui/LocalClock";
import { SunPathCard, SevereCard, AqiCard, MoonCard, PrecipCard, UvCard } from "@/components/dashboard/cards";
import { SetActiveLocation } from "@/components/providers/SetActiveLocation";
import { SECTIONS } from "@/components/shell/nav";
import { AdBanner, AdSidebar, AdMobileBanner, AdInArticle } from "@/components/ads";
import { ControlledWeatherCard } from "@/components/weather/ControlledWeatherCard";
import { controlledWeather, readControlledWeather } from "@/lib/controlled-weather";

// H1 phrasing per the brief: "Wetter Berlin heute" / "Weather in Berlin today".
export function cityH1(city: string, locale: Locale): string {
  return locale === "de" ? `Wetter ${city} heute` : locale === "fr" ? `Météo à ${city} aujourd’hui` : locale === "es" ? `El tiempo en ${city} hoy` : locale === "it" ? `Meteo ${city} oggi` : locale === "nl" ? `Weer in ${city} vandaag` : locale === "tr" ? `${city} hava durumu bugün` : locale === "ru" ? `Погода в городе ${city} сегодня` : locale === "el" ? `Ο καιρός στην πόλη ${city} σήμερα` : locale === "sv" ? `Vädret i ${city} idag` : locale === "nb" ? `Været i ${city} i dag` : locale === "fi" ? `Sää ${city} tänään` : locale === "pl" ? `Pogoda ${city} dzisiaj` : locale === "pt" ? `Tempo em ${city} hoje` : `Weather in ${city} today`;
}

export function cityFaq(city: CityRef, locale: Locale, tempMax: number, tempMin: number, cond: string): { q: string; a: string }[] {
  if (locale === "en" || locale === "en-us") return [
    { q: `What is the weather like in ${city.name} today?`, a: `Today's forecast for ${city.name}: ${cond.toLowerCase()}, with highs around ${Math.round(tempMax)}°C and lows near ${Math.round(tempMin)}°C.` },
    { q: `Will it rain in ${city.name} today?`, a: `The hourly forecast above shows the chance of rain in ${city.name} throughout the day.` },
    { q: `How accurate is the ${city.name} forecast?`, a: `Our forecasts combine several weather models — Open-Meteo and, where available, MET Norway — to build a reliable consensus.` },
  ];
  if (locale === "fr") return [
    { q: `Quel temps fait-il à ${city.name} aujourd’hui ?`, a: `Aujourd’hui à ${city.name}, au programme : ${cond.toLowerCase()}, avec des maximales proches de ${Math.round(tempMax)}°C et des minimales autour de ${Math.round(tempMin)}°C.` },
    { q: `Va-t-il pleuvoir à ${city.name} aujourd’hui ?`, a: `Les prévisions heure par heure ci-dessus indiquent la probabilité de précipitations à ${city.name} tout au long de la journée.` },
    { q: `Quelle est la fiabilité des prévisions pour ${city.name} ?`, a: `Nos prévisions croisent plusieurs modèles météo — Open-Meteo et, lorsqu’il est disponible, MET Norway — afin d’en dégager le scénario le plus fiable.` },
  ];
  if (locale === "pt") return [
    { q: `Como está o tempo hoje em ${city.name}?`, a: `Hoje, em ${city.name}, a previsão aponta para ${cond.toLowerCase()}, com a temperatura máxima a rondar os ${Math.round(tempMax)}°C e a mínima próxima dos ${Math.round(tempMin)}°C.` },
    { q: `Vai chover hoje em ${city.name}?`, a: `Consulte a previsão hora a hora, mais acima, para ver a evolução da probabilidade de precipitação ao longo do dia em ${city.name}.` },
    { q: `Qual é a fiabilidade da previsão para ${city.name}?`, a: `A nossa previsão cruza vários modelos meteorológicos (Open-Meteo e, quando disponível, MET Norway) para obter um consenso mais fiável.` },
  ];
  if (locale === "es") return [
    { q: `¿Qué tiempo hace hoy en ${city.name}?`, a: `Para hoy en ${city.name} la previsión es «${cond.toLowerCase()}», con máximas que rondarán los ${Math.round(tempMax)}°C y mínimas en torno a los ${Math.round(tempMin)}°C.` },
    { q: `¿Va a llover hoy en ${city.name}?`, a: `Consulta la previsión hora a hora, un poco más arriba, para ver cómo evoluciona la probabilidad de lluvia en ${city.name} a lo largo del día.` },
    { q: `¿Qué fiabilidad tiene la previsión para ${city.name}?`, a: `Nuestra previsión combina varios modelos meteorológicos —Open-Meteo y, cuando está disponible, MET Norway— para ofrecer un pronóstico de consenso lo más fiable posible.` },
  ];
  if (locale === "it") return [
    { q: `Che tempo fa oggi a ${city.name}?`, a: `Ecco cosa prevede il bollettino di oggi per ${city.name}: ${cond.toLowerCase()}, con temperature massime intorno ai ${Math.round(tempMax)}°C e minime sui ${Math.round(tempMin)}°C.` },
    { q: `Pioverà oggi a ${city.name}?`, a: `Per scoprire se e quando pioverà a ${city.name}, consulta le previsioni orarie qui sopra: mostrano la probabilità di precipitazioni ora per ora.` },
    { q: `Quanto sono affidabili le previsioni per ${city.name}?`, a: `Le nostre previsioni mettono a confronto più modelli meteorologici (Open-Meteo e, dove disponibile, MET Norway) per offrire un quadro il più affidabile possibile.` },
  ];
  if (locale === "nl") return [
    { q: `Wat voor weer is het vandaag in ${city.name}?`, a: `Het weer in ${city.name} vandaag: ${cond.toLowerCase()}, met een maximum rond ${Math.round(tempMax)}°C en een minimum rond ${Math.round(tempMin)}°C.` },
    { q: `Gaat het vandaag regenen in ${city.name}?`, a: `In de uurverwachting hierboven zie je per uur hoe groot de neerslagkans in ${city.name} is.` },
    { q: `Hoe betrouwbaar is de weersverwachting voor ${city.name}?`, a: `We combineren meerdere weermodellen (Open-Meteo en, waar beschikbaar, MET Norway) tot één zo betrouwbaar mogelijke verwachting.` },
  ];
  if (locale === "tr") return [
    { q: `${city.name} şehrinde bugün hava nasıl?`, a: `Bugün ${city.name} şehrinde beklenen hava durumu ${cond.toLocaleLowerCase("tr-TR")}; sıcaklık gün boyunca en düşük ${Math.round(tempMin)}°C ile en yüksek ${Math.round(tempMax)}°C arasında seyredecek.` },
    { q: `${city.name} şehrinde bugün yağmur yağacak mı?`, a: `Gün içindeki yağış olasılığını saat saat görmek için yukarıdaki saatlik tahmine göz atabilirsiniz.` },
    { q: `${city.name} hava durumu tahmini ne kadar güvenilir?`, a: `Tahminlerimizde tek bir kaynağa bağlı kalmıyor, birden fazla hava durumu modelini (Open-Meteo ve mümkün olan yerlerde MET Norway) bir arada değerlendiriyoruz; bu sayede daha tutarlı ve güvenilir sonuçlar sunuyoruz.` },
  ];
  if (locale === "ru") return [
    { q: `Какая сегодня погода в городе ${city.name}?`, a: `Сегодня в городе ${city.name} — ${cond.toLowerCase()}, температура от ${Math.round(tempMin)} до ${Math.round(tempMax)}°C.` },
    { q: `Будет ли сегодня дождь в городе ${city.name}?`, a: `Загляните в почасовой прогноз выше — там показана вероятность осадков в городе ${city.name} на каждый час дня.` },
    { q: `Насколько точен прогноз погоды для города ${city.name}?`, a: `Мы объединяем данные сразу нескольких метеомоделей — Open-Meteo, а там, где это возможно, ещё и MET Norway, — поэтому прогноз получается заметно надёжнее.` },
  ];
  if (locale === "el") return [
    { q: `Τι καιρό κάνει σήμερα στην πόλη ${city.name};`, a: `Ο καιρός σήμερα στην πόλη ${city.name}: ${cond.toLowerCase()}, με μέγιστη θερμοκρασία γύρω στους ${Math.round(tempMax)}°C και ελάχιστη κοντά στους ${Math.round(tempMin)}°C.` },
    { q: `Θα βρέξει σήμερα στην πόλη ${city.name};`, a: `Συμβουλευτείτε την ωριαία πρόγνωση παραπάνω για να δείτε την πιθανότητα βροχής στην πόλη ${city.name} ώρα προς ώρα.` },
    { q: `Πόσο αξιόπιστη είναι η πρόγνωση για την πόλη ${city.name};`, a: `Η πρόγνωσή μας συνδυάζει περισσότερα από ένα μετεωρολογικά μοντέλα (Open-Meteo και, όπου διατίθεται, MET Norway), ώστε το αποτέλεσμα να είναι όσο το δυνατόν πιο αξιόπιστο.` },
  ];
  if (locale === "sv") return [
    { q: `Hur blir vädret i ${city.name} i dag?`, a: `I dag blir det ${cond.toLowerCase()} i ${city.name}. Temperaturen når som högst omkring ${Math.round(tempMax)}°C och som lägst runt ${Math.round(tempMin)}°C.` },
    { q: `Blir det regn i ${city.name} i dag?`, a: `I timprognosen ovan ser du nederbördsrisken timme för timme i ${city.name} under dagen.` },
    { q: `Hur tillförlitlig är prognosen för ${city.name}?`, a: `Vi väger samman flera vädermodeller – Open-Meteo och, där täckning finns, MET Norway – för att ge en så tillförlitlig helhetsbild som möjligt.` },
  ];
  if (locale === "nb") return [
    { q: `Hvordan blir været i ${city.name} i dag?`, a: `I dag blir det ${cond.toLowerCase()} i ${city.name}, med temperaturer opp mot ${Math.round(tempMax)}°C på det varmeste og ned mot ${Math.round(tempMin)}°C på det kaldeste.` },
    { q: `Blir det regn i ${city.name} i dag?`, a: `Time-for-time-varselet ovenfor viser hvor sannsynlig det er med nedbør utover dagen i ${city.name}.` },
    { q: `Hvor nøyaktig er værvarselet for ${city.name}?`, a: `Vi kombinerer flere værmodeller – Open-Meteo og, der det er tilgjengelig, Meteorologisk institutt (MET Norway) – for å gi deg et så treffsikkert varsel som mulig.` },
  ];
  if (locale === "fi") return [
    { q: `Millainen sää paikkakunnalla ${city.name} on tänään?`, a: `Tänään paikkakunnalla ${city.name} on luvassa ${cond.toLowerCase()}. Päivän ylin lämpötila on noin ${Math.round(tempMax)} °C ja alin noin ${Math.round(tempMin)} °C.` },
    { q: `Sataako paikkakunnalla ${city.name} tänään?`, a: `Yllä olevasta tuntiennusteesta näet, miten sateen todennäköisyys kehittyy päivän mittaan paikkakunnalla ${city.name}.` },
    { q: `Kuinka tarkka ennuste paikkakunnalle ${city.name} on?`, a: `Ennusteemme perustuu useisiin säämalleihin (Open-Meteo ja alueesta riippuen myös MET Norway), mikä parantaa sen luotettavuutta.` },
  ];
  if (locale === "pl") return [
    { q: `Jaka jest dziś pogoda w mieście ${city.name}?`, a: `Dziś w mieście ${city.name}: ${cond.toLowerCase()}. Temperatura maksymalna wyniesie około ${Math.round(tempMax)}°C, a minimalna około ${Math.round(tempMin)}°C.` },
    { q: `Czy będzie dziś padać w mieście ${city.name}?`, a: `Sprawdź w prognozie godzinowej powyżej, jak w ciągu dnia zmienia się prawdopodobieństwo opadów w mieście ${city.name}.` },
    { q: `Jak dokładna jest prognoza dla miasta ${city.name}?`, a: `Łączymy dane z kilku modeli pogodowych — Open-Meteo, a tam, gdzie to możliwe, także MET Norway — dzięki czemu prognoza jest jak najbardziej wiarygodna.` },
  ];
  return [
    { q: `Wie ist das Wetter in ${city.name} heute?`, a: `Heute ist es in ${city.name} ${cond.toLowerCase()} mit Höchstwerten um ${Math.round(tempMax)}°C und Tiefstwerten nahe ${Math.round(tempMin)}°C.` },
    { q: `Regnet es heute in ${city.name}?`, a: `Die stündliche Vorhersage oben zeigt die Regenwahrscheinlichkeit im Tagesverlauf für ${city.name}.` },
    { q: `Wie genau ist die Wettervorhersage für ${city.name}?`, a: `Unsere Vorhersage kombiniert mehrere Wettermodelle (Open-Meteo und, wo verfügbar, MET Norway) zu einem verlässlichen Konsens.` },
  ];
}

export async function CityWeather({ city, locale }: { city: CityRef; locale: Locale }) {
  const dict = getDict(locale);
  if (controlledWeather) {
    const forecast = await readControlledWeather(city);
    const country = countryDisplayName(city.countryCode, locale) ?? city.country;
    const path = `${SITE}${cityPath(locale, city.countrySlug, city.slug)}`;
    return <div className="mx-auto max-w-[1400px] space-y-4">
      <SetActiveLocation name={city.name} lat={city.lat} lon={city.lon} cc={city.countryCode} slug={city.slug} countrySlug={city.countrySlug} />
      <nav className="flex items-center gap-1.5 text-xs text-ink-muted">
        <Link href={`/${locale}`}>{dict.nav.overview}</Link><ChevronRight className="size-3" />
        <Link href={countryPath(locale, city.countrySlug)}>{country}</Link><ChevronRight className="size-3" />
        <span>{city.name}</span>
      </nav>
      <h1 data-speakable className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{cityH1(city.name, locale)}</h1>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          <ControlledWeatherCard result={forecast} locale={locale} heading={dict.cards.hourly} />
          <AdInArticle className="hidden md:block" context={{ pageType: "city-weather", position: "after-hourly" }} />
          <AdBanner className="hidden md:block" context={{ pageType: "city-weather", position: "after-15day" }} />
          <AdMobileBanner context={{ pageType: "city-weather", position: "after-15day" }} />
          <AdInArticle className="hidden md:block" context={{ pageType: "city-weather", position: "before-faq" }} />
        </div>
        <aside><AdSidebar context={{ pageType: "city-weather", position: "rail" }} /></aside>
      </div>
      <AdBanner className="hidden md:block" context={{ pageType: "city-weather", position: "before-footer" }} />
      <JsonLd data={[
        breadcrumbLd([{ name: dict.nav.overview, url: `${SITE}/${locale}` }, { name: country, url: `${SITE}${countryPath(locale, city.countrySlug)}` }, { name: city.name, url: path }]),
        placeLd(city.name, country, city.lat, city.lon, path),
        ...(forecast ? [webPageLd(path, cityH1(city.name, locale), forecast.checkedAt, locale)] : []),
      ]} />
    </div>;
  }
  const isCity = (city.population ?? 0) >= 15000;
  const forecastPromise = getForecast(city.lat, city.lon);
  const airPromise = getAir(city.lat, city.lon);
  const nearbyPromise = nearbyLinkedPlaces(city.lat, city.lon, city.slug, 12);
  const districtsPromise = isCity
    ? cityDistricts(city.lat, city.lon, city.countryCode, 12, city.name)
    : Promise.resolve([]);
  const climatePromise = getClimate(city.lat, city.lon);

  // Alerts may derive from the forecast. Start every independent request first, then
  // overlap alert resolution with any DB/climate request that is still in flight.
  const forecast = await forecastPromise;
  const [air, alerts, nearby, districts, climate] = await Promise.all([
    airPromise,
    getAlerts(city.lat, city.lon, forecast, locale),
    nearbyPromise,
    districtsPromise,
    climatePromise,
  ]);
  const cond = codeToLabel(forecast.current.weatherCode, locale, forecast.current.isDay);
  const day = forecast.daily[0];
  const faq = cityFaq(city, locale, day.tempMax, day.tempMin, cond);
  const narrative = forecastNarrative(city.name, forecast, locale);
  const climateLabels = climate ? climateTableLabels(city.name, locale) : null;
  const climateP = climate ? climateProse(city.name, climate, locale) : null;
  const qf = quickFactLabels(locale);
  const countryLabel = countryDisplayName(city.countryCode, locale) ?? city.country;
  const canonicalUrl = `${SITE}${cityPath(locale, city.countrySlug, city.slug)}`;
  // ISR render time = last-regenerated timestamp; a freshness signal for search + AI.
  const dateModified = new Date().toISOString();

  return (
    <div className="mx-auto max-w-[1400px]">
      {/* Persist this city so Pollen/Air-quality/… follow it when navigated to next. */}
      <SetActiveLocation name={city.name} lat={city.lat} lon={city.lon} cc={city.countryCode} slug={city.slug} countrySlug={city.countrySlug} />
      {/* Breadcrumb + H1 */}
      <nav className="mb-2 flex items-center gap-1.5 text-xs text-ink-muted">
        <Link href={`/${locale}`} className="hover:text-ink">{dict.nav.overview}</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={countryPath(locale, city.countrySlug)} className="hover:text-ink">{countryLabel}</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{city.name}</span>
      </nav>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 data-speakable className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{cityH1(city.name, locale)}</h1>
        <LocalClock timeZone={forecast.timezone} locale={locale} />
      </div>

      {/* Quick facts — a compact, machine-extractable key/value block for answer
          engines and featured snippets (stable place facts + today's range). */}
      <Card className="card-pad mb-4" hover={false}>
        <h2 className="mb-2 text-sm font-semibold text-ink">{qf.heading} · {city.name}</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm sm:grid-cols-3 lg:grid-cols-5">
          <div><dt className="text-xs text-ink-muted">{qf.country}</dt><dd className="text-ink">{countryLabel}</dd></div>
          <div><dt className="text-xs text-ink-muted">{qf.coords}</dt><dd className="text-ink">{city.lat.toFixed(2)}, {city.lon.toFixed(2)}</dd></div>
          <div><dt className="text-xs text-ink-muted">{qf.timezone}</dt><dd className="text-ink">{forecast.timezone}</dd></div>
          <div><dt className="text-xs text-ink-muted">{qf.today}</dt><dd className="text-ink">{Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°</dd></div>
          <div><dt className="text-xs text-ink-muted">{qf.conditions}</dt><dd className="text-ink">{cond}</dd></div>
        </dl>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-4">
          <HeroCard city={city} forecast={forecast} dict={dict} locale={locale} />
          <NowcastCard minutely={forecast.minutely} dict={dict} />
          <DaypartStrip hours={forecast.hourly} locale={locale} />
          <Card className="card-pad"><CardTitle className="mb-3">{dict.cards.hourly}</CardTitle><HourlyStrip hours={forecast.hourly} dict={dict} locale={locale} count={24} timezone={forecast.timezone} /></Card>

          {/* Ad — native in-article after the hourly forecast (desktop/tablet only). */}
          <AdInArticle className="hidden md:block" context={{ pageType: "city-weather", position: "after-hourly" }} />

          <Card className="card-pad">
            <CardTitle className="mb-1" right={<Link href={`/${locale}/${SECTIONS.forecast14}/${city.countrySlug}/${city.slug}`} className="flex items-center gap-1 text-sm text-cyan hover:underline">{dict.common.showMore}<ChevronRight className="h-4 w-4" /></Link>}>{dict.cards.forecast14Title}</CardTitle>
            <DailyList days={forecast.daily} dict={dict} locale={locale} detailed />
          </Card>

          {/* Ad — after the 15-day forecast. Banner on desktop/tablet, the single mobile ad here. */}
          <AdBanner className="hidden md:block" context={{ pageType: "city-weather", position: "after-15day" }} />
          <AdMobileBanner context={{ pageType: "city-weather", position: "after-15day" }} />

          {/* Data-driven forecast narrative (unique, indexable text per place). Rendered
              only where a native-language version exists — never foreign-language prose. */}
          {narrative && (
            <Card className="card-pad" hover={false}>
              <h2 className="mb-2 text-base font-semibold text-ink">{narrative.heading}</h2>
              {narrative.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="mt-2 text-sm leading-relaxed text-ink-muted">{p}</p>
              ))}
            </Card>
          )}

          {/* Forecast-accuracy feedback — a light user engagement signal per place. */}
          <ForecastFeedback slug={city.slug} cc={city.countryCode} city={city.name} dict={dict} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MoonCard dict={dict} locale={locale} />
            <PrecipCard forecast={forecast} dict={dict} />
            <UvCard forecast={forecast} dict={dict} locale={locale} />
          </div>

          {/* Climate: monthly normals from the last 12 measured months. The table (localized
              data) shows on every locale; the free-text prose only where it is native. */}
          {climate && climateLabels && (
            <Card className="card-pad" hover={false}>
              <h2 className="mb-2 text-base font-semibold text-ink">{climateLabels.heading}</h2>
              {climateP && (
                <>
                  <p className="text-sm leading-relaxed text-ink-muted">{climateP.current}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{climateP.yearly}</p>
                </>
              )}
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs uppercase tracking-wide text-ink-muted">
                      <th className="py-1.5 pr-2 font-medium">{climateLabels.colMonth}</th>
                      <th className="py-1.5 pr-2 font-medium">{climateLabels.colMax}</th>
                      <th className="py-1.5 pr-2 font-medium">{climateLabels.colMin}</th>
                      <th className="py-1.5 font-medium">{climateLabels.colRain}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {climate.map((m) => (
                      <tr key={m.month} className="border-b border-white/4 text-ink-muted">
                        <td className="py-1.5 pr-2 text-ink">{monthName(m.month, locale)}</td>
                        <td className="py-1.5 pr-2">{Math.round(m.tMax)}°C</td>
                        <td className="py-1.5 pr-2">{Math.round(m.tMin)}°C</td>
                        <td className="py-1.5">{m.rainDays}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* E-E-A-T data provenance + editorial responsibility (localized transparency). */}
          <p className="px-1 text-xs leading-relaxed text-ink-muted">{dataSourceNote(city.name, locale)}</p>

          {/* Ad — native in-article before the FAQ (desktop/tablet only). */}
          <AdInArticle className="hidden md:block" context={{ pageType: "city-weather", position: "before-faq" }} />

          {/* FAQ */}
          <Card className="card-pad">
            <CardTitle className="mb-3">{dict.faq}</CardTitle>
            <div className="divide-y divide-white/6">
              {faq.map((f) => (
                <details key={f.q} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink">
                    {f.q}
                    <ChevronRight className="h-4 w-4 text-ink-muted transition group-open:rotate-90" />
                  </summary>
                  <p className="mt-2 text-sm text-ink-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </Card>

          {/* Internal linking: districts + neighbouring places (crawl paths into the long tail). */}
          {districts.length > 0 && (
            <Card className="card-pad" hover={false}>
              <h2 className="mb-3 text-base font-semibold text-ink">
                {dict.cityPage.districts.replace("{city}", city.name)}
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                {districts.map((d) => (
                  <li key={d.id}>
                    <Link href={cityPath(locale, city.countrySlug, d.slug)} className="flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink">
                      <MapPin className="h-3 w-3 shrink-0 text-cyan/60" />
                      <span className="truncate">{d.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {nearby.length > 0 && (
            <Card className="card-pad" hover={false}>
              <h2 className="mb-3 text-base font-semibold text-ink">
                {dict.cityPage.nearby.replace("{city}", city.name)}
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
                {nearby.map((n) => (
                  <li key={`${n.countrySlug}-${n.slug}`}>
                    <Link href={cityPath(locale, n.countrySlug, n.slug)} className="flex items-center gap-1.5 text-sm text-ink-muted transition hover:text-ink">
                      <MapPin className="h-3 w-3 shrink-0 text-cyan/60" />
                      <span className="truncate">{n.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <SunPathCard forecast={forecast} dict={dict} />
          <SevereCard alerts={alerts} dict={dict} locale={locale} city={city} />
          <AqiCard air={air} cityName={`${city.name}, ${city.countryCode}`} dict={dict} locale={locale} city={city} />
          {/* Ad — desktop sidebar rail only. */}
          <AdSidebar context={{ pageType: "city-weather", position: "rail" }} />
        </aside>
      </div>

      {/* Ad — final banner before the footer (desktop/tablet). */}
      <AdBanner className="hidden md:block" context={{ pageType: "city-weather", position: "before-footer" }} />

      {/* JSON-LD */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd
        data={breadcrumbLd([
          { name: dict.nav.overview, url: `${SITE}/${locale}` },
          { name: countryLabel, url: `${SITE}${countryPath(locale, city.countrySlug)}` },
          { name: city.name, url: canonicalUrl },
        ])}
      />
      <JsonLd data={placeLd(city.name, countryLabel, city.lat, city.lon, canonicalUrl)} />
      <JsonLd data={webPageLd(canonicalUrl, cityH1(city.name, locale), dateModified, locale)} />
    </div>
  );
}
