// Compact "best weather today" ranking for the city page — three instances
// (worldwide / Europe / nearby). PRESENTATIONAL: the caller (CityWeather) fetches ONE
// combined briefs batch for all three pools and passes the relevant slice here, so a city
// page costs a single extra upstream call (not three) — keeps it light + 429-safe. Scores
// with the same weatherScore() as /best-weather/<country>, sorts, shows the top few.
import { speedUnit } from "@/lib/units";
import Link from "next/link";
import { ArrowDown, ArrowUp, Droplet, Wind } from "lucide-react";
import { cityPath } from "@/lib/seo/place-format";
import { weatherScore } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { localizedCity } from "@/lib/place-i18n";
import { ACCENTS } from "@/lib/colors";
import { hotCls, hotStyle } from "@/lib/hot";
import type { PageLang } from "@/lib/seo/i18n-seo";
import type { City } from "@/lib/world-cities";
import { AnimatedWeatherIcon } from "@/components/ui/AnimatedWeatherIcon";
import { RankBadge } from "@/components/ui/RankBadge";

export type BestPool = "world" | "europe" | "nearby";

/** Minimal brief shape this card needs — structurally satisfied by getBriefsDirect's rows. */
export interface RankBrief {
  temperature: number;
  tempMin: number;
  tempMax: number;
  weatherCode: number;
  isDay: boolean;
  windSpeed: number;
  precipProbMax: number;
}

const round = (n: number) => Math.round(n);
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad);

// Section titles for all 30 SEO languages (kept local so no app-i18n coverage gate applies).
const TITLES: Record<PageLang, Record<BestPool, string>> = {
  en: { world: "Best weather worldwide today", europe: "Best weather in Europe today", nearby: "Best weather nearby today" },
  de: { world: "Bestes Wetter weltweit heute", europe: "Bestes Wetter in Europa heute", nearby: "Bestes Wetter in der Nähe heute" },
  es: { world: "Mejor tiempo del mundo hoy", europe: "Mejor tiempo de Europa hoy", nearby: "Mejor tiempo cerca de ti hoy" },
  fr: { world: "Meilleure météo dans le monde aujourd'hui", europe: "Meilleure météo en Europe aujourd'hui", nearby: "Meilleure météo à proximité aujourd'hui" },
  it: { world: "Miglior meteo nel mondo oggi", europe: "Miglior meteo in Europa oggi", nearby: "Miglior meteo nelle vicinanze oggi" },
  pt: { world: "Melhor tempo do mundo hoje", europe: "Melhor tempo na Europa hoje", nearby: "Melhor tempo perto de si hoje" },
  nl: { world: "Beste weer wereldwijd vandaag", europe: "Beste weer in Europa vandaag", nearby: "Beste weer in de buurt vandaag" },
  pl: { world: "Najlepsza pogoda dziś na świecie", europe: "Najlepsza pogoda dziś w Europie", nearby: "Najlepsza pogoda dziś w pobliżu" },
  ru: { world: "Лучшая погода сегодня в мире", europe: "Лучшая погода сегодня в Европе", nearby: "Лучшая погода сегодня рядом" },
  uk: { world: "Найкраща погода у світі сьогодні", europe: "Найкраща погода в Європі сьогодні", nearby: "Найкраща погода поблизу сьогодні" },
  ro: { world: "Cea mai bună vreme din lume azi", europe: "Cea mai bună vreme din Europa azi", nearby: "Cea mai bună vreme din apropiere azi" },
  el: { world: "Ο καλύτερος καιρός στον κόσμο σήμερα", europe: "Ο καλύτερος καιρός στην Ευρώπη σήμερα", nearby: "Ο καλύτερος καιρός κοντά σας σήμερα" },
  sk: { world: "Najlepšie počasie na svete dnes", europe: "Najlepšie počasie v Európe dnes", nearby: "Najlepšie počasie v okolí dnes" },
  sv: { world: "Bäst väder i världen idag", europe: "Bäst väder i Europa idag", nearby: "Bäst väder i närheten idag" },
  fi: { world: "Maailman parhaat säät tänään", europe: "Euroopan parhaat säät tänään", nearby: "Parhaat säät lähistöllä tänään" },
  nb: { world: "Best vær i verden i dag", europe: "Best vær i Europa i dag", nearby: "Best vær i nærheten i dag" },
  bg: { world: "Най-добро време в света днес", europe: "Най-добро време в Европа днес", nearby: "Най-добро време наблизо днес" },
  hr: { world: "Danas najbolje vrijeme u svijetu", europe: "Danas najbolje vrijeme u Europi", nearby: "Danas najbolje vrijeme u blizini" },
  lv: { world: "Vislabākie laikapstākļi pasaulē šodien", europe: "Vislabākie laikapstākļi Eiropā šodien", nearby: "Vislabākie laikapstākļi tuvumā šodien" },
  et: { world: "Maailma parim ilm täna", europe: "Euroopa parim ilm täna", nearby: "Lähiümbruse parim ilm täna" },
  ca: { world: "El millor temps del món avui", europe: "El millor temps d'Europa avui", nearby: "El millor temps a prop avui" },
  is: { world: "Besta veðrið í heiminum í dag", europe: "Besta veðrið í Evrópu í dag", nearby: "Besta veðrið í nágrenninu í dag" },
  tr: { world: "Bugün dünyada en iyi hava", europe: "Bugün Avrupa'da en iyi hava", nearby: "Bugün yakın çevrede en iyi hava" },
  ar: { world: "أفضل طقس في العالم اليوم", europe: "أفضل طقس في أوروبا اليوم", nearby: "أفضل طقس بالقرب منك اليوم" },
  cs: { world: "Nejlepší počasí na světě dnes", europe: "Nejlepší počasí v Evropě dnes", nearby: "Nejlepší počasí v okolí dnes" },
  hu: { world: "A világ legjobb időjárása ma", europe: "Európa legjobb időjárása ma", nearby: "A környék legjobb időjárása ma" },
  da: { world: "Bedst vejr i verden i dag", europe: "Bedst vejr i Europa i dag", nearby: "Bedst vejr i nærheden i dag" },
  sl: { world: "Danes najlepše vreme po svetu", europe: "Danes najlepše vreme v Evropi", nearby: "Danes najlepše vreme v bližini" },
  lt: { world: "Geriausias oras pasaulyje šiandien", europe: "Geriausias oras Europoje šiandien", nearby: "Geriausias oras netoliese šiandien" },
  fa: { world: "بهترین آب‌وهوای جهان امروز", europe: "بهترین آب‌وهوای اروپا امروز", nearby: "بهترین آب‌وهوای اطراف شما امروز" },
  ja: { world: "今日の世界のベスト天気", europe: "今日のヨーロッパのベスト天気", nearby: "今日の近くのベスト天気" },
  zh: { world: "今日全球最佳天气", europe: "今日欧洲最佳天气", nearby: "今日附近最佳天气" },
  ko: { world: "오늘 전 세계 최고의 날씨", europe: "오늘 유럽 최고의 날씨", nearby: "오늘 주변 최고의 날씨" },
  vi: { world: "Thời tiết đẹp nhất thế giới hôm nay", europe: "Thời tiết đẹp nhất châu Âu hôm nay", nearby: "Thời tiết đẹp nhất gần bạn hôm nay" },
};

/** Die Sprachen, die dieser Abschnitt fuehrt — Grundlage der Deckungspruefung im Test. */
export const TITLES_LANGS = Object.keys(TITLES) as PageLang[];

/**
 * Kurzform derselben drei Bereiche, fuer den Umschalter unterhalb von xl. Die vollen Titel
 * oben passen dort nicht in einen Reiter ("Meilleure météo dans le monde aujourd'hui").
 *
 * NICHTS neu uebersetzt: die ersten 30 Sprachen sind woertlich die Werte von
 * `travel.worldwide` / `travel.europe` / `travel.nearby` aus i18n-extra.ts. Die vier, die
 * es dort nicht gibt — ja, zh, ko, vi, genau die vier, die im Haus oefter fehlen —, sind aus
 * den geprueften Langtiteln oben herausgeloest ("今日の近くのベスト天気" -> "近く").
 * Hier lokal statt aus dem App-Woerterbuch, aus demselben Grund wie TITLES: das
 * App-i18n-Tor kennt 30 Sprachen, diese Seite 34.
 */
export const SCOPE_LABELS: Record<PageLang, Record<BestPool, string>> = {
  en: { world: "Worldwide", europe: "Europe", nearby: "Nearby" },
  de: { world: "Weltweit", europe: "Europa", nearby: "In der Nähe" },
  es: { world: "En todo el mundo", europe: "Europa", nearby: "Cerca de ti" },
  fr: { world: "Monde", europe: "Europe", nearby: "À proximité" },
  it: { world: "Nel mondo", europe: "Europa", nearby: "Nelle vicinanze" },
  pt: { world: "Mundial", europe: "Europa", nearby: "Por perto" },
  nl: { world: "Wereldwijd", europe: "Europa", nearby: "In de buurt" },
  pl: { world: "Na świecie", europe: "Europa", nearby: "W pobliżu" },
  ru: { world: "Весь мир", europe: "Европа", nearby: "Поблизости" },
  uk: { world: "У світі", europe: "Європа", nearby: "Поблизу" },
  ro: { world: "Global", europe: "Europa", nearby: "În apropiere" },
  el: { world: "Παγκοσμίως", europe: "Ευρώπη", nearby: "Κοντά σας" },
  sk: { world: "Celosvetovo", europe: "Európa", nearby: "V okolí" },
  sv: { world: "Hela världen", europe: "Europa", nearby: "I närheten" },
  fi: { world: "Koko maailma", europe: "Eurooppa", nearby: "Lähellä" },
  nb: { world: "Verden", europe: "Europa", nearby: "I nærheten" },
  bg: { world: "По света", europe: "Европа", nearby: "Наблизо" },
  hr: { world: "Svijet", europe: "Europa", nearby: "U blizini" },
  lv: { world: "Pasaulē", europe: "Eiropa", nearby: "Tuvumā" },
  et: { world: "Maailmas", europe: "Euroopa", nearby: "Lähedal" },
  ca: { world: "Món", europe: "Europa", nearby: "A prop" },
  is: { world: "Um allan heim", europe: "Evrópa", nearby: "Nálægt" },
  tr: { world: "Dünya", europe: "Avrupa", nearby: "Yakındakiler" },
  ar: { world: "حول العالم", europe: "أوروبا", nearby: "بالقرب منك" },
  cs: { world: "Celosvětově", europe: "Evropa", nearby: "V okolí" },
  hu: { world: "Világszerte", europe: "Európa", nearby: "A közelben" },
  da: { world: "Globalt", europe: "Europa", nearby: "I nærheden" },
  sl: { world: "Po svetu", europe: "Evropa", nearby: "V bližini" },
  lt: { world: "Pasaulyje", europe: "Europa", nearby: "Netoliese" },
  fa: { world: "جهانی", europe: "اروپا", nearby: "اطراف شما" },
  ja: { world: "世界", europe: "ヨーロッパ", nearby: "近く" },
  zh: { world: "全球", europe: "欧洲", nearby: "附近" },
  ko: { world: "전 세계", europe: "유럽", nearby: "주변" },
  vi: { world: "Thế giới", europe: "Châu Âu", nearby: "Gần bạn" },
};

/**
 * Name der Reitergruppe (ARIA). Dieselbe Herkunft wie SCOPE_LABELS: 30 Sprachen woertlich
 * aus `nav.bestWeather`, die vier fehlenden aus den Langtiteln oben herausgeloest.
 */
export const GROUP_LABEL: Record<PageLang, string> = {
  en: "Best weather",
  de: "Bestes Wetter",
  es: "Mejor tiempo",
  fr: "Meilleure météo",
  it: "Meteo migliore",
  pt: "Melhor tempo",
  nl: "Beste weer",
  pl: "Najlepsza pogoda",
  ru: "Лучшая погода",
  uk: "Найкраща погода",
  ro: "Cea mai bună vreme",
  el: "Καλύτερος καιρός",
  sk: "Najlepšie počasie",
  sv: "Bästa vädret",
  fi: "Paras sää",
  nb: "Beste vær",
  bg: "Най-добро време",
  hr: "Najbolje vrijeme",
  lv: "Labākie laikapstākļi",
  et: "Parim ilm",
  ca: "Millor temps",
  is: "Besta veðrið",
  tr: "En iyi hava",
  ar: "أفضل طقس",
  cs: "Nejlepší počasí",
  hu: "Legjobb időjárás",
  da: "Bedste vejr",
  sl: "Najboljše vreme",
  lt: "Geriausias oras",
  fa: "بهترین آب‌وهوا",
  ja: "ベスト天気",
  zh: "最佳天气",
  ko: "최고의 날씨",
  vi: "Thời tiết đẹp nhất",
};

/**
 * Genau die Bedingung, unter der die Karte unten `null` liefert. Der Umschalter fragt sie,
 * bevor er einen Reiter anbietet — sonst stuende ein Reiter da, hinter dem nichts ist.
 */
export function hasRanking(cities: City[], briefs: (RankBrief | null)[]): boolean {
  return cities.length > 0 && briefs.length > 0 && briefs.some((b) => b !== null);
}

export function BestWeatherRanking({
  cities,
  briefs,
  lang,
  pool,
  limit = 5,
}: {
  cities: City[];
  briefs: (RankBrief | null)[];
  lang: PageLang;
  pool: BestPool;
  limit?: number;
}) {
  if (!cities.length || !briefs.length) return null;
  const prefix = lang === "en" ? "" : `/${lang}`;
  const title = TITLES[lang][pool];

  const ranked = cities
    .map((city, i) => {
      const b = briefs[i];
      return b
        ? { city, temp: b.temperature, tempMin: b.tempMin, tempMax: b.tempMax, code: b.weatherCode, isDay: b.isDay, windSpeed: b.windSpeed, precip: b.precipProbMax, score: weatherScore(b) }
        : null;
    })
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  if (!ranked.length) return null;

  return (
    <section className="min-w-0 rounded-3xl glass p-5" aria-labelledby={`best-weather-ranking-${pool}`}>
      <h2 id={`best-weather-ranking-${pool}`} className="mb-3 text-sm font-semibold text-ink">{title}</h2>
      <ol className="space-y-2">
        {ranked.map((r, i) => {
          const cond = conditionLabel(weatherInfo(r.code).kind, lang);
          const col = scoreColor(r.score);
          return (
            <li key={`${r.city.name}-${r.city.lat}`} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.04, 0.3)}s` }}>
              <Link
                href={`${prefix}${cityPath(r.city)}`}
                className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:ring-1 hover:ring-white/10 ${i === 0 ? "bg-[rgba(245,196,81,0.07)] ring-1 ring-[rgba(245,196,81,0.28)]" : "bg-veil"}`}
              >
                <RankBadge rank={i + 1} size="sm" />
                <AnimatedWeatherIcon code={r.code} isDay={r.isDay} temp={r.temp} windSpeed={r.windSpeed} label={cond} className="size-8 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{localizedCity(r.city.name, lang, r.city.countryCode)}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-ink-dim tnum">
                    <span className="text-ink-soft">{cond}</span>
                    <span className="inline-flex items-center gap-0.5">
                      <ArrowUp className="size-2.5 text-hot" aria-hidden="true" /><span className={hotCls("", r.tempMax)} style={hotStyle(r.tempMax)}>{round(r.tempMax)}°</span>
                      <ArrowDown className="ms-0.5 size-2.5 text-cold" aria-hidden="true" />{round(r.tempMin)}°
                    </span>
                    <span className="inline-flex items-center gap-0.5"><Wind className="size-2.5" aria-hidden="true" />{round(r.windSpeed)} {speedUnit("metric", lang)}</span>
                    <span className="inline-flex items-center gap-0.5"><Droplet className="size-2.5" aria-hidden="true" />{round(r.precip)}%</span>
                  </div>
                </div>
                <span className="w-12 shrink-0 text-end text-sm font-semibold tnum" style={{ color: col }}>
                  {r.score}
                  <span className="ms-0.5 text-[10px] font-normal text-ink-dim">/100</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
