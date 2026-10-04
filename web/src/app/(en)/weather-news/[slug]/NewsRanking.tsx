"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { conditionLabel, weatherInfo } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { METRIC_CFG, type NewsMetric } from "@/lib/seo/news-metrics";

export interface NewsRow {
  name: string;
  value: number; // the ranked + displayed metric value (°C / km/h / AQI / grains / µg/m³ / mm / cm / UV)
  temp?: number;
  tempMax?: number;
  tempMin?: number;
  wind?: number;
  code?: number;
  href?: string;
}

const round = (n: number) => Math.round(n);

// Localized column headers + per-metric section title & value-column header. Column headers (the
// live condition/hi-lo/wind values themselves) localize via conditionLabel; numbers are
// locale-independent. The per-metric `section*`/`vh*` fields are OPTIONAL: a language that has not
// been translated for a newer metric falls back to English (H.en), so a topic never renders a blank
// heading. `temp`/`wind` double as the value header for heat|cold / wind.
type HEntry = {
  rank: string; city: string; cond: string; hilo: string; wind: string; temp: string;
  hottest: string; windiest: string;
  coldest?: string; mostPolluted?: string; dustiest?: string; highestPollen?: string; wettest?: string; snowiest?: string; highestUv?: string;
  warmestNights?: string; highestFeels?: string; muggiest?: string;
  // Section titles for the whole-country metrics added in news-metrics.ts (sea/sun/fire/drought/
  // windChill/frost/fog). Optional like the rest — untranslated languages fall back to H.en (see
  // the `section` lookup below), matching the existing en-fallback pattern.
  warmestSeas?: string; sunniest?: string; highestFire?: string; driest?: string; coldestWindChill?: string; hardestFrost?: string; foggiest?: string;
  vhPollen?: string; vhRain?: string; vhSnow?: string; vhNight?: string; vhFeels?: string; vhDew?: string;
};

// metric → which HEntry field supplies the ranking section title.
const SECTION: Record<NewsMetric, keyof HEntry> = {
  heat: "hottest", cold: "coldest", wind: "windiest", aqi: "mostPolluted", dust: "dustiest", pollen: "highestPollen", rain: "wettest", snow: "snowiest", uv: "highestUv",
  warmNight: "warmestNights", feels: "highestFeels", mugginess: "muggiest",
  sea: "warmestSeas", sun: "sunniest", fire: "highestFire", drought: "driest", windChill: "coldestWindChill", frost: "hardestFrost", fog: "foggiest",
};
// metric → value-column header. UV/AQI/PM10 are universal tokens (no translation); the rest map to a
// localized field.
const VHEAD: Record<NewsMetric, keyof HEntry | string> = {
  heat: "temp", cold: "temp", wind: "wind", uv: "UV", aqi: "AQI", dust: "PM10", pollen: "vhPollen", rain: "vhRain", snow: "vhSnow",
  warmNight: "vhNight", feels: "vhFeels", mugginess: "vhDew",
  // Universal tokens (used verbatim, like UV/AQI/PM10): sea=SST °C, sun=sunshine hours,
  // fire=danger score, drought=dry days, windChill/frost=°C, fog=visibility km.
  sea: "SST", sun: "Sun", fire: "Fire", drought: "Dry", windChill: "Chill", frost: "Frost", fog: "Fog",
};

const H: Record<string, HEntry> = {
  en: { rank: "#", city: "City", cond: "Condition", hilo: "High / Low", wind: "Wind", temp: "Now", hottest: "Hottest cities right now", windiest: "Windiest cities right now", coldest: "Coldest cities right now", mostPolluted: "Most polluted cities right now", dustiest: "Dustiest cities right now", highestPollen: "Highest pollen right now", wettest: "Wettest cities right now", snowiest: "Deepest fresh snow right now", highestUv: "Strongest UV right now", warmestNights: "Warmest nights right now", highestFeels: "Highest feels-like right now", muggiest: "Muggiest cities right now", warmestSeas: "Warmest seas right now", sunniest: "Sunniest cities right now", highestFire: "Highest fire danger right now", driest: "Longest dry spell right now", coldestWindChill: "Coldest wind chill right now", hardestFrost: "Hardest overnight frost right now", foggiest: "Foggiest cities right now", vhPollen: "Pollen", vhRain: "Rain", vhSnow: "Fresh", vhNight: "Night", vhFeels: "Feels", vhDew: "Dew" },
  de: { rank: "#", city: "Stadt", cond: "Wetter", hilo: "Höchst / Tief", wind: "Wind", temp: "Jetzt", hottest: "Heißeste Städte gerade jetzt", windiest: "Windigste Städte gerade jetzt", coldest: "Kälteste Städte gerade jetzt", mostPolluted: "Am stärksten belastete Städte", dustiest: "Staubigste Städte gerade jetzt", highestPollen: "Höchste Pollenbelastung jetzt", wettest: "Nasseste Städte gerade jetzt", snowiest: "Tiefster Neuschnee gerade jetzt", highestUv: "Stärkste UV-Strahlung jetzt", warmestNights: "Wärmste Nächte gerade jetzt", highestFeels: "Höchste gefühlte Temperatur", muggiest: "Schwülste Städte gerade jetzt", vhPollen: "Pollen", vhRain: "Regen", vhSnow: "Neu", vhNight: "Nacht", vhFeels: "Gefühlt", vhDew: "Taupunkt" },
  es: { rank: "#", city: "Ciudad", cond: "Tiempo", hilo: "Máx / Mín", wind: "Viento", temp: "Ahora", hottest: "Ciudades más calurosas ahora", windiest: "Ciudades más ventosas ahora" },
  fr: { rank: "#", city: "Ville", cond: "Temps", hilo: "Max / Min", wind: "Vent", temp: "Actuel", hottest: "Villes les plus chaudes maintenant", windiest: "Villes les plus venteuses maintenant" },
  it: { rank: "#", city: "Città", cond: "Meteo", hilo: "Max / Min", wind: "Vento", temp: "Ora", hottest: "Città più calde in questo momento", windiest: "Città più ventose in questo momento" },
  pt: { rank: "#", city: "Cidade", cond: "Tempo", hilo: "Máx / Mín", wind: "Vento", temp: "Agora", hottest: "Cidades mais quentes agora", windiest: "Cidades mais ventosas agora" },
  nl: { rank: "#", city: "Stad", cond: "Weer", hilo: "Max / Min", wind: "Wind", temp: "Nu", hottest: "Heetste steden op dit moment", windiest: "Winderigste steden op dit moment" },
  pl: { rank: "#", city: "Miasto", cond: "Pogoda", hilo: "Maks. / Min.", wind: "Wiatr", temp: "Teraz", hottest: "Najgorętsze miasta w tej chwili", windiest: "Najbardziej wietrzne miasta w tej chwili" },
  ru: { rank: "#", city: "Город", cond: "Погода", hilo: "Макс. / Мин.", wind: "Ветер", temp: "Сейчас", hottest: "Самые жаркие города прямо сейчас", windiest: "Самые ветреные города прямо сейчас" },
  uk: { rank: "#", city: "Місто", cond: "Стан неба", hilo: "Макс. / Мін.", wind: "Вітер", temp: "Зараз", hottest: "Найгарячіші міста просто зараз", windiest: "Найвітряніші міста просто зараз" },
  ro: { rank: "#", city: "Oraș", cond: "Condiții", hilo: "Maximă / Minimă", wind: "Vânt", temp: "Acum", hottest: "Cele mai calde orașe acum", windiest: "Cele mai vântoase orașe acum" },
  el: { rank: "#", city: "Πόλη", cond: "Συνθήκες", hilo: "Μέγ. / Ελάχ.", wind: "Άνεμος", temp: "Τώρα", hottest: "Πιο ζεστές πόλεις αυτή τη στιγμή", windiest: "Πιο ανεμώδεις πόλεις αυτή τη στιγμή" },
  sk: { rank: "#", city: "Mesto", cond: "Počasie", hilo: "Max / Min", wind: "Vietor", temp: "Teraz", hottest: "Najteplejšie mestá práve teraz", windiest: "Najveternejšie mestá práve teraz" },
  sv: { rank: "#", city: "Stad", cond: "Väder", hilo: "Högst / Lägst", wind: "Vind", temp: "Nu", hottest: "Hetaste städerna just nu", windiest: "Blåsigaste städerna just nu" },
  fi: { rank: "#", city: "Kaupunki", cond: "Sää", hilo: "Ylin / Alin", wind: "Tuuli", temp: "Nyt", hottest: "Kuumimmat kaupungit juuri nyt", windiest: "Tuulisimmat kaupungit juuri nyt" },
  nb: { rank: "#", city: "By", cond: "Vær", hilo: "Maks / Min", wind: "Vind", temp: "Nå", hottest: "Varmeste byer akkurat nå", windiest: "Mest vindfulle byer akkurat nå" },
  bg: { rank: "#", city: "Град", cond: "Условия", hilo: "Макс. / Мин.", wind: "Вятър", temp: "Сега", hottest: "Най-горещите градове в момента", windiest: "Най-ветровитите градове в момента" },
  hr: { rank: "#", city: "Grad", cond: "Vrijeme", hilo: "Najviša / Najniža", wind: "Vjetar", temp: "Sada", hottest: "Najtopliji gradovi upravo sada", windiest: "Najvjetrovitiji gradovi upravo sada" },
  lv: { rank: "#", city: "Pilsēta", cond: "Laikapstākļi", hilo: "Augstākā / Zemākā", wind: "Vējš", temp: "Tagad", hottest: "Karstākās pilsētas šobrīd", windiest: "Vējainākās pilsētas šobrīd" },
  et: { rank: "#", city: "Linn", cond: "Ilm", hilo: "Kõrgeim / Madalaim", wind: "Tuul", temp: "Praegu", hottest: "Kõige kuumemad linnad praegu", windiest: "Kõige tuulisemad linnad praegu" },
  ca: { rank: "#", city: "Ciutat", cond: "Estat", hilo: "Màx. / Mín.", wind: "Vent", temp: "Ara", hottest: "Ciutats més caloroses ara mateix", windiest: "Ciutats més ventoses ara mateix" },
  is: { rank: "#", city: "Borg", cond: "Veður", hilo: "Hæst / Lægst", wind: "Vindur", temp: "Núna", hottest: "Heitustu borgir núna", windiest: "Mestur vindur núna" },
  tr: { rank: "#", city: "Şehir", cond: "Durum", hilo: "En Yüksek / En Düşük", wind: "Rüzgâr", temp: "Şimdi", hottest: "Şu an en sıcak şehirler", windiest: "Şu an en rüzgârlı şehirler" },
  ar: { rank: "#", city: "المدينة", cond: "الحالة", hilo: "العظمى / الصغرى", wind: "الرياح", temp: "الآن", hottest: "أحرّ المدن الآن", windiest: "أكثر المدن رياحًا الآن" },
  cs: { rank: "#", city: "Město", cond: "Počasí", hilo: "Max. / Min.", wind: "Vítr", temp: "Nyní", hottest: "Nejteplejší města právě teď", windiest: "Největrnější města právě teď" },
  hu: { rank: "#", city: "Város", cond: "Időjárás", hilo: "Max / Min", wind: "Szél", temp: "Most", hottest: "A legmelegebb városok most", windiest: "A legszelesebb városok most" },
  da: { rank: "#", city: "By", cond: "Forhold", hilo: "Maks. / Min.", wind: "Vind", temp: "Nu", hottest: "Varmeste byer lige nu", windiest: "Mest blæsende byer lige nu" },
  sl: { rank: "#", city: "Mesto", cond: "Vreme", hilo: "Najv. / Najn.", wind: "Veter", temp: "Zdaj", hottest: "Trenutno najtoplejša mesta", windiest: "Trenutno najbolj vetrovna mesta" },
  lt: { rank: "#", city: "Miestas", cond: "Sąlygos", hilo: "Maks. / Min.", wind: "Vėjas", temp: "Dabar", hottest: "Karščiausi miestai dabar", windiest: "Vėjuočiausi miestai dabar" },
  fa: { rank: "#", city: "شهر", cond: "وضعیت", hilo: "بیشینه / کمینه", wind: "باد", temp: "اکنون", hottest: "گرم‌ترین شهرها در این لحظه", windiest: "بادخیزترین شهرها در این لحظه" },
};

// ja/zh/ko/vi ranking headers (appended so the big literal above stays untouched).
Object.assign(H, {
  ja: { rank: "#", city: "都市", cond: "天気", hilo: "最高/最低", wind: "風", temp: "現在", hottest: "今最も暑い都市", windiest: "今最も風が強い都市" },
  zh: { rank: "#", city: "城市", cond: "天气", hilo: "最高/最低", wind: "风力", temp: "当前", hottest: "此刻最热城市", windiest: "此刻风力最强城市" },
  ko: { rank: "#", city: "도시", cond: "날씨", hilo: "최고/최저", wind: "바람", temp: "현재", hottest: "지금 가장 더운 도시", windiest: "지금 바람이 가장 강한 도시" },
  vi: { rank: "#", city: "Thành phố", cond: "Thời tiết", hilo: "Cao / Thấp", wind: "Gió", temp: "Hiện tại", hottest: "Thành phố nóng nhất lúc này", windiest: "Thành phố gió mạnh nhất lúc này" },
});

export function NewsRanking({ rows, metric, lang }: { rows: NewsRow[]; metric: NewsMetric; lang?: string }) {
  // `lang` (passed by the /<lang> SEO twin) forces SSR into that language for crawlers; without it
  // (the English root) we localize to the app language on the client via useLocale.
  const { locale } = useLocale();
  const lc = lang ?? locale.code;
  const h = H[lc] ?? H.en;
  const cfg = METRIC_CFG[metric];
  const section = (h[SECTION[metric]] as string | undefined) ?? (H.en[SECTION[metric]] as string) ?? h.hottest;
  const vhKey = VHEAD[metric];
  // A VHEAD entry is either a universal token (UV/AQI/PM10 — used verbatim) or an HEntry field name.
  // Test against the canonical H.en so an untranslated language still resolves the field via English.
  const isFieldHead = vhKey in H.en;
  const valueHead = isFieldHead ? ((h[vhKey as keyof HEntry] as string | undefined) ?? (H.en[vhKey as keyof HEntry] as string)) : String(vhKey);

  // Which secondary columns to render, driven by what the metric's data actually carries.
  const showCond = rows.some((r) => r.code != null);
  const showHilo = rows.some((r) => r.tempMax != null);
  const showWind = metric !== "wind" && rows.some((r) => r.wind != null); // for a wind ranking the lead column already IS wind

  // Bar domain for the lead-value column (so the ranking reads as a chart, not just numbers).
  const vals = rows.map((r) => r.value);
  const vMax = Math.max(...vals), vMin = Math.min(...vals);
  const span = Math.max(1e-6, vMax - vMin);
  // Cold ranks ascending → the leader is the LOW end, so fill the bar from the low side there.
  const barPct = (v: number) => 15 + (cfg.dir === "asc" ? (vMax - v) / span : (v - vMin) / span) * 85;

  return (
    <section className="overflow-hidden rounded-3xl glass" aria-labelledby="news-ranking-section">
      <h2 id="news-ranking-section" className="px-5 pb-1 pt-5 text-sm font-semibold text-ink">{section}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-start text-[10px] uppercase tracking-wide text-ink-dim">
            <th scope="col" className="py-2 ps-5 pe-2 font-semibold">{h.rank}</th>
            <th scope="col" className="px-2 py-2 font-semibold">{h.city}</th>
            {showCond && <th scope="col" className="hidden px-2 py-2 font-semibold sm:table-cell">{h.cond}</th>}
            {showHilo && <th scope="col" className="hidden px-2 py-2 text-end font-semibold md:table-cell">{h.hilo}</th>}
            {showWind && <th scope="col" className="hidden px-2 py-2 text-end font-semibold sm:table-cell">{h.wind}</th>}
            <th scope="col" className="py-2 ps-2 pe-5 text-end font-semibold">{valueHead}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const lead = cfg.fmt(r.value);
            const isAlarm = cfg.alarm(r.value);
            // Podium colours for the top three, consistent with the best-weather rankings.
            const medal = i === 0 ? "var(--color-medal-gold)" : i === 1 ? "var(--color-medal-silver)" : i === 2 ? "var(--color-medal-bronze)" : null;
            return (
              <tr key={r.name} className="border-t border-veil-strong transition hover:bg-veil">
                <th scope="row" className={`py-2.5 ps-5 pe-2 text-start text-xs font-normal tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{i + 1}</th>
                <td className="px-2 py-2.5 font-medium text-ink">
                  {/* min-h-6: 30 bare text links of ~17 px height were the page's whole tap surface. */}
                  {r.href ? <Link href={r.href} className="inline-flex min-h-6 min-w-6 items-center transition hover:underline">{r.name}</Link> : r.name}
                </td>
                {showCond && <td className="hidden px-2 py-2.5 text-ink-dim sm:table-cell">{r.code != null ? conditionLabel(weatherInfo(r.code).kind, lc) : "—"}</td>}
                {showHilo && <td className="hidden px-2 py-2.5 text-end tnum text-ink-soft md:table-cell">{r.tempMax != null ? `${round(r.tempMax)}° / ${round(r.tempMin ?? r.tempMax)}°` : "—"}</td>}
                {showWind && <td className="hidden px-2 py-2.5 text-end tnum text-ink-dim sm:table-cell">{r.wind != null ? `${round(r.wind)} km/h` : "—"}</td>}
                <td className="py-2.5 ps-2 pe-5">
                  <div className="flex items-center justify-end gap-2">
                    <span className="relative block h-2 w-9 shrink-0 overflow-hidden rounded-full bg-veil-strong sm:w-14 lg:w-20">
                      <span className="news-bar absolute inset-y-0 left-0 rounded-full" style={{ width: `${barPct(r.value)}%`, background: cfg.color(r.value), animationDelay: `${Math.min(i * 25, 600)}ms` }} />
                    </span>
                    <span
                      className={`tnum w-16 text-end font-semibold ${isAlarm ? "weathervio-alarm" : ""}`}
                      style={{ color: isAlarm ? ACCENTS.bad : i === 0 ? cfg.color(r.value) : undefined }}
                    >
                      {lead}
                    </span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

// cold-snap-europe section title per language (merged into H).
const NEWS_COLDEST: Record<string, string> = {
  nl: `Koudste steden op dit moment`,
  sv: `Kallaste städerna just nu`,
  da: `Koldeste byer lige nu`,
  nb: `Kaldeste byer akkurat nå`,
  is: `Köldustu borgirnar núna`,
  fr: `Villes les plus froides en ce moment`,
  es: `Ciudades más frías ahora mismo`,
  it: `Città più fredde in questo momento`,
  pt: `Cidades mais frias neste momento`,
  ro: `Cele mai reci orașe chiar acum`,
  ca: `Ciutats més fredes ara mateix`,
  pl: `Najzimniejsze miasta teraz`,
  ru: `Самые холодные города прямо сейчас`,
  uk: `Найхолодніші міста просто зараз`,
  cs: `Nejchladnější města právě teď`,
  sk: `Najchladnejšie mestá práve teraz`,
  hr: `Najhladniji gradovi upravo sada`,
  sl: `Najhladnejša mesta prav zdaj`,
  bg: `Най-студените градове сега`,
  lt: `Šalčiausi miestai dabar`,
  lv: `Aukstākās pilsētas tieši tagad`,
  et: `Külmimad linnad just praegu`,
  fi: `Kylmimmät kaupungit juuri nyt`,
  hu: `A leghidegebb városok most`,
  el: `Οι πιο κρύες πόλεις αυτή τη στιγμή`,
  ja: `いま最も寒い都市`,
  zh: `此刻最冷的城市`,
  ko: `지금 가장 추운 도시`,
  vi: `Thành phố lạnh nhất lúc này`,
  ar: `أبرد المدن الآن`,
  fa: `سردترین شهرها همین حالا`,
  tr: `Şu anda en soğuk şehirler`,
};
for (const [l, v] of Object.entries(NEWS_COLDEST)) if (H[l]) H[l].coldest = v;

// GENERATED (topics: aqi, dust) — NewsRanking section titles + value headers (32 non-en/de langs).
const NEWS_SECTION_2: Record<string, Partial<HEntry>> = {
  nl: { mostPolluted: `Zwaarst vervuilde steden nu`, dustiest: `Stoffigste steden nu` },
  sv: { mostPolluted: `Mest förorenade städerna nu`, dustiest: `Dammigaste städerna nu` },
  da: { mostPolluted: `Mest forurenede byer nu`, dustiest: `Mest støvede byer nu` },
  nb: { mostPolluted: `Mest forurensede byer nå`, dustiest: `Mest støvete byer nå` },
  is: { mostPolluted: `Mest menguðu borgirnar núna`, dustiest: `Rykugustu borgir núna` },
  fr: { mostPolluted: `Villes les plus polluées maintenant`, dustiest: `Villes les plus poussiéreuses maintenant` },
  es: { mostPolluted: `Ciudades más contaminadas ahora`, dustiest: `Ciudades más polvorientas ahora` },
  it: { mostPolluted: `Città più inquinate adesso`, dustiest: `Città più polverose adesso` },
  pt: { mostPolluted: `Cidades mais poluídas agora`, dustiest: `Cidades mais poeirentas agora` },
  ro: { mostPolluted: `Cele mai poluate orașe acum`, dustiest: `Cele mai prăfuite orașe acum` },
  ca: { mostPolluted: `Ciutats més contaminades ara`, dustiest: `Ciutats més polsegoses ara` },
  pl: { mostPolluted: `Najbardziej zanieczyszczone miasta teraz`, dustiest: `Najbardziej zapylone miasta teraz` },
  ru: { mostPolluted: `Самые загрязнённые города сейчас`, dustiest: `Самые запылённые города сейчас` },
  uk: { mostPolluted: `Найзабрудненіші міста зараз`, dustiest: `Найзапиленіші міста зараз` },
  cs: { mostPolluted: `Nejznečištěnější města právě teď`, dustiest: `Nejzaprášenější města právě teď` },
  sk: { mostPolluted: `Najznečistenejšie mestá práve teraz`, dustiest: `Najzaprášenejšie mestá práve teraz` },
  hr: { mostPolluted: `Najonečišćeniji gradovi sada`, dustiest: `Najprašniji gradovi sada` },
  sl: { mostPolluted: `Najbolj onesnažena mesta zdaj`, dustiest: `Najbolj prašna mesta zdaj` },
  bg: { mostPolluted: `Най-замърсените градове сега`, dustiest: `Най-запрашените градове сега` },
  lt: { mostPolluted: `Labiausiai užteršti miestai dabar`, dustiest: `Dulkėčiausi miestai dabar` },
  lv: { mostPolluted: `Piesārņotākās pilsētas tagad`, dustiest: `Putekļainākās pilsētas tagad` },
  et: { mostPolluted: `Kõige saastunumad linnad praegu`, dustiest: `Kõige tolmusemad linnad praegu` },
  fi: { mostPolluted: `Saastuneimmat kaupungit nyt`, dustiest: `Pölyisimmät kaupungit nyt` },
  hu: { mostPolluted: `Legszennyezettebb városok most`, dustiest: `Legporosabb városok most` },
  el: { mostPolluted: `Πιο επιβαρυμένες πόλεις τώρα`, dustiest: `Πιο σκονισμένες πόλεις τώρα` },
  ja: { mostPolluted: `いま最も汚染がひどい都市`, dustiest: `いま最も砂ぼこりが多い都市` },
  zh: { mostPolluted: `眼下污染最严重的城市`, dustiest: `眼下沙尘最重的城市` },
  ko: { mostPolluted: `지금 오염이 가장 심한 도시`, dustiest: `지금 먼지가 가장 짙은 도시` },
  vi: { mostPolluted: `Thành phố ô nhiễm nhất lúc này`, dustiest: `Thành phố nhiều bụi nhất lúc này` },
  ar: { mostPolluted: `أكثر المدن تلوّثًا الآن`, dustiest: `أكثر المدن غبارًا الآن` },
  fa: { mostPolluted: `آلوده‌ترین شهرها هم‌اکنون`, dustiest: `پرغبارترین شهرها هم‌اکنون` },
  tr: { mostPolluted: `Şu an en kirli şehirler`, dustiest: `Şu an en tozlu şehirler` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_2)) if (H[l]) Object.assign(H[l], m);

// GENERATED (topics: pollen) — NewsRanking section titles + value headers (32 non-en/de langs).
const NEWS_SECTION_3: Record<string, Partial<HEntry>> = {
  nl: { highestPollen: `Meeste pollen nu`, vhPollen: `Pollen` },
  sv: { highestPollen: `Högsta pollenhalten nu`, vhPollen: `Pollen` },
  da: { highestPollen: `Højeste pollental nu`, vhPollen: `Pollen` },
  nb: { highestPollen: `Høyeste pollenmengde nå`, vhPollen: `Pollen` },
  is: { highestPollen: `Mesta frjómagn núna`, vhPollen: `Frjó` },
  fr: { highestPollen: `Pollen le plus élevé maintenant`, vhPollen: `Pollen` },
  es: { highestPollen: `Mayor nivel de polen ahora`, vhPollen: `Polen` },
  it: { highestPollen: `Concentrazione di pollini più alta adesso`, vhPollen: `Pollini` },
  pt: { highestPollen: `Pólen mais alto agora`, vhPollen: `Pólen` },
  ro: { highestPollen: `Cel mai mult polen acum`, vhPollen: `Polen` },
  ca: { highestPollen: `Més pol·len ara`, vhPollen: `Pol·len` },
  pl: { highestPollen: `Najwyższe stężenie pyłków teraz`, vhPollen: `Pyłki` },
  ru: { highestPollen: `Больше всего пыльцы сейчас`, vhPollen: `Пыльца` },
  uk: { highestPollen: `Найбільше пилку зараз`, vhPollen: `Пилок` },
  cs: { highestPollen: `Nejvíc pylu právě teď`, vhPollen: `Pyl` },
  sk: { highestPollen: `Najviac peľu práve teraz`, vhPollen: `Peľ` },
  hr: { highestPollen: `Najviše peluda sada`, vhPollen: `Pelud` },
  sl: { highestPollen: `Največ cvetnega prahu zdaj`, vhPollen: `Pelod` },
  bg: { highestPollen: `Най-много полен сега`, vhPollen: `Полен` },
  lt: { highestPollen: `Didžiausias žiedadulkių kiekis dabar`, vhPollen: `Žiedadulkės` },
  lv: { highestPollen: `Vislielākais putekšņu daudzums tagad`, vhPollen: `Putekšņi` },
  et: { highestPollen: `Kõrgeim õietolmutase praegu`, vhPollen: `Õietolm` },
  fi: { highestPollen: `Eniten siitepölyä nyt`, vhPollen: `Siitepöly` },
  hu: { highestPollen: `Legmagasabb pollenszint most`, vhPollen: `Pollen` },
  el: { highestPollen: `Περισσότερη γύρη τώρα`, vhPollen: `Γύρη` },
  ja: { highestPollen: `いま花粉が最も多い都市`, vhPollen: `花粉` },
  zh: { highestPollen: `眼下花粉浓度最高的城市`, vhPollen: `花粉` },
  ko: { highestPollen: `지금 꽃가루가 가장 많은 도시`, vhPollen: `꽃가루` },
  vi: { highestPollen: `Nơi phấn hoa cao nhất lúc này`, vhPollen: `Phấn hoa` },
  ar: { highestPollen: `أعلى مستويات حبوب اللقاح الآن`, vhPollen: `حبوب لقاح` },
  fa: { highestPollen: `بیشترین گرده هم‌اکنون`, vhPollen: `گرده` },
  tr: { highestPollen: `Şu an en yüksek polen`, vhPollen: `Polen` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_3)) if (H[l]) Object.assign(H[l], m);

// GENERATED (topics: rain) — NewsRanking section titles + value headers (32 non-en/de langs).
const NEWS_SECTION_4: Record<string, Partial<HEntry>> = {
  nl: { wettest: `Natste steden nu`, vhRain: `Regen` },
  sv: { wettest: `Blötaste städerna nu`, vhRain: `Regn` },
  da: { wettest: `Vådeste byer nu`, vhRain: `Regn` },
  nb: { wettest: `Våteste byer nå`, vhRain: `Regn` },
  is: { wettest: `Blautustu borgir núna`, vhRain: `Rigning` },
  fr: { wettest: `Villes les plus arrosées maintenant`, vhRain: `Pluie` },
  es: { wettest: `Ciudades más lluviosas ahora`, vhRain: `Lluvia` },
  it: { wettest: `Città più piovose adesso`, vhRain: `Pioggia` },
  pt: { wettest: `Cidades mais chuvosas agora`, vhRain: `Chuva` },
  ro: { wettest: `Cele mai ploioase orașe acum`, vhRain: `Ploaie` },
  ca: { wettest: `Ciutats més plujoses ara`, vhRain: `Pluja` },
  pl: { wettest: `Najbardziej deszczowe miasta teraz`, vhRain: `Deszcz` },
  ru: { wettest: `Самые дождливые города сейчас`, vhRain: `Дождь` },
  uk: { wettest: `Найдощовіші міста зараз`, vhRain: `Дощ` },
  cs: { wettest: `Nejdeštivější města právě teď`, vhRain: `Déšť` },
  sk: { wettest: `Najdaždivejšie mestá práve teraz`, vhRain: `Dážď` },
  hr: { wettest: `Najkišovitiji gradovi sada`, vhRain: `Kiša` },
  sl: { wettest: `Mesta z največ dežja zdaj`, vhRain: `Dež` },
  bg: { wettest: `Най-мокрите градове сега`, vhRain: `Дъжд` },
  lt: { wettest: `Šlapiausi miestai dabar`, vhRain: `Lietus` },
  lv: { wettest: `Slapjākās pilsētas tagad`, vhRain: `Lietus` },
  et: { wettest: `Kõige vihmasemad linnad praegu`, vhRain: `Vihm` },
  fi: { wettest: `Sateisimmat kaupungit nyt`, vhRain: `Sade` },
  hu: { wettest: `Legesősebb városok most`, vhRain: `Eső` },
  el: { wettest: `Πιο βροχερές πόλεις τώρα`, vhRain: `Βροχή` },
  ja: { wettest: `いま最も雨が激しい都市`, vhRain: `雨` },
  zh: { wettest: `眼下雨势最猛的城市`, vhRain: `降雨` },
  ko: { wettest: `지금 비가 가장 많이 오는 도시`, vhRain: `비` },
  vi: { wettest: `Thành phố mưa nhiều nhất lúc này`, vhRain: `Mưa` },
  ar: { wettest: `أكثر المدن مطرًا الآن`, vhRain: `مطر` },
  fa: { wettest: `پرباران‌ترین شهرها هم‌اکنون`, vhRain: `باران` },
  tr: { wettest: `Şu an en yağışlı şehirler`, vhRain: `Yağmur` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_4)) if (H[l]) Object.assign(H[l], m);

// GENERATED (topics: snow, uv) — NewsRanking section titles + value headers (32 non-en/de langs).
const NEWS_SECTION_5: Record<string, Partial<HEntry>> = {
  nl: { snowiest: `Meeste verse sneeuw nu`, vhSnow: `Vers`, highestUv: `Sterkste UV nu` },
  sv: { snowiest: `Djupaste nysnön nu`, vhSnow: `Nysnö`, highestUv: `Starkaste UV-strålningen nu` },
  da: { snowiest: `Dybeste nysne nu`, vhSnow: `Nysne`, highestUv: `Stærkeste UV nu` },
  nb: { snowiest: `Dypeste nysnø nå`, vhSnow: `Nysnø`, highestUv: `Sterkeste UV nå` },
  is: { snowiest: `Dýpsti nýsnjór núna`, vhSnow: `Nýsnjór`, highestUv: `Sterkasta UV núna` },
  fr: { snowiest: `Neige fraîche la plus abondante maintenant`, vhSnow: `Neuve`, highestUv: `Rayonnement UV le plus fort maintenant` },
  es: { snowiest: `Más nieve fresca ahora`, vhSnow: `Nueva`, highestUv: `Radiación UV más fuerte ahora` },
  it: { snowiest: `Neve fresca più abbondante adesso`, vhSnow: `Fresca`, highestUv: `Radiazione UV più forte adesso` },
  pt: { snowiest: `Mais neve fresca agora`, vhSnow: `Nova`, highestUv: `Radiação UV mais forte agora` },
  ro: { snowiest: `Cea mai multă zăpadă proaspătă acum`, vhSnow: `Proaspătă`, highestUv: `Cea mai puternică radiație UV acum` },
  ca: { snowiest: `Més neu fresca ara`, vhSnow: `Nova`, highestUv: `Radiació UV més forta ara` },
  pl: { snowiest: `Najwięcej świeżego śniegu teraz`, vhSnow: `Świeży`, highestUv: `Najwyższy indeks UV teraz` },
  ru: { snowiest: `Самый глубокий свежий снег сейчас`, vhSnow: `Свежий`, highestUv: `Самый высокий УФ-индекс сейчас` },
  uk: { snowiest: `Найглибший свіжий сніг зараз`, vhSnow: `Свіжий`, highestUv: `Найсильніше УФ-випромінювання зараз` },
  cs: { snowiest: `Nejvíc čerstvého sněhu právě teď`, vhSnow: `Nový`, highestUv: `Nejsilnější UV právě teď` },
  sk: { snowiest: `Najviac čerstvého snehu práve teraz`, vhSnow: `Nový`, highestUv: `Najsilnejšie UV práve teraz` },
  hr: { snowiest: `Najviše svježeg snijega sada`, vhSnow: `Novi`, highestUv: `Najjače UV zračenje sada` },
  sl: { snowiest: `Največ svežega snega zdaj`, vhSnow: `Svež`, highestUv: `Najmočnejši UV zdaj` },
  bg: { snowiest: `Най-дълбок свеж сняг сега`, vhSnow: `Свеж`, highestUv: `Най-силно UV сега` },
  lt: { snowiest: `Giliausias šviežias sniegas dabar`, vhSnow: `Šviežias`, highestUv: `Stipriausias UV dabar` },
  lv: { snowiest: `Dziļākais svaigais sniegs tagad`, vhSnow: `Svaigs`, highestUv: `Spēcīgākais UV tagad` },
  et: { snowiest: `Sügavaim värske lumi praegu`, vhSnow: `Värske`, highestUv: `Tugevaim UV praegu` },
  fi: { snowiest: `Syvin tuore lumi nyt`, vhSnow: `Uusi`, highestUv: `Voimakkain UV nyt` },
  hu: { snowiest: `Legtöbb friss hó most`, vhSnow: `Friss`, highestUv: `Legerősebb UV most` },
  el: { snowiest: `Πιο βαθύ φρέσκο χιόνι τώρα`, vhSnow: `Φρέσκο`, highestUv: `Πιο ισχυρή UV τώρα` },
  ja: { snowiest: `いま新雪が最も深い場所`, vhSnow: `新雪`, highestUv: `いまUVが最も強い都市` },
  zh: { snowiest: `眼下新雪最深的雪场`, vhSnow: `新雪`, highestUv: `眼下紫外线最强的城市` },
  ko: { snowiest: `지금 새 눈이 가장 깊은 곳`, vhSnow: `새 눈`, highestUv: `지금 자외선이 가장 강한 도시` },
  vi: { snowiest: `Nơi tuyết mới dày nhất lúc này`, vhSnow: `Tuyết mới`, highestUv: `Nơi UV mạnh nhất lúc này` },
  ar: { snowiest: `أعمق ثلوج جديدة الآن`, vhSnow: `جديد`, highestUv: `أقوى إشعاع فوق بنفسجي الآن` },
  fa: { snowiest: `بیشترین برف تازه هم‌اکنون`, vhSnow: `تازه`, highestUv: `شدیدترین تابش فرابنفش هم‌اکنون` },
  tr: { snowiest: `Şu an en derin taze kar`, vhSnow: `Taze`, highestUv: `Şu an en güçlü UV` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_5)) if (H[l]) Object.assign(H[l], m);

// GENERATED (topics: night, feels, mug) — NewsRanking section titles + value headers (32 non-en/de langs).
const NEWS_SECTION_6: Record<string, Partial<HEntry>> = {
  nl: { warmestNights: `Warmste nachten op dit moment`, vhNight: `Nacht`, highestFeels: `Hoogste gevoelstemperatuur nu`, vhFeels: `Voelt als`, muggiest: `Benauwdste steden op dit moment`, vhDew: `Dauwpunt` },
  sv: { warmestNights: `Varmaste nätterna just nu`, vhNight: `Natt`, highestFeels: `Högsta upplevda temperaturen nu`, vhFeels: `Upplevd`, muggiest: `Kvavaste städerna just nu`, vhDew: `Daggpunkt` },
  da: { warmestNights: `Varmeste nætter lige nu`, vhNight: `Nat`, highestFeels: `Højeste følte temperatur nu`, vhFeels: `Følt`, muggiest: `Mest lumre byer lige nu`, vhDew: `Dugpunkt` },
  nb: { warmestNights: `Varmeste netter akkurat nå`, vhNight: `Natt`, highestFeels: `Høyeste følte temperatur nå`, vhFeels: `Følt`, muggiest: `Lummeste byer akkurat nå`, vhDew: `Duggpunkt` },
  is: { warmestNights: `Heitustu næturnar núna`, vhNight: `Nótt`, highestFeels: `Hæsti upplifaði hitinn núna`, vhFeels: `Upplifað`, muggiest: `Mollulegustu borgirnar núna`, vhDew: `Daggarmark` },
  fr: { warmestNights: `Nuits les plus chaudes en ce moment`, vhNight: `Nuit`, highestFeels: `Température ressentie la plus élevée`, vhFeels: `Ressenti`, muggiest: `Villes les plus moites en ce moment`, vhDew: `Rosée` },
  es: { warmestNights: `Noches más cálidas ahora mismo`, vhNight: `Noche`, highestFeels: `Mayor sensación térmica ahora`, vhFeels: `Sensación`, muggiest: `Ciudades más bochornosas ahora`, vhDew: `Rocío` },
  it: { warmestNights: `Notti più calde in questo momento`, vhNight: `Notte`, highestFeels: `Temperatura percepita più alta`, vhFeels: `Percepito`, muggiest: `Città più afose in questo momento`, vhDew: `Rugiada` },
  pt: { warmestNights: `Noites mais quentes neste momento`, vhNight: `Noite`, highestFeels: `Temperatura sentida mais alta`, vhFeels: `Sentida`, muggiest: `Cidades mais abafadas neste momento`, vhDew: `Orvalho` },
  ro: { warmestNights: `Cele mai calde nopți chiar acum`, vhNight: `Noapte`, highestFeels: `Cea mai ridicată temperatură resimțită`, vhFeels: `Resimțit`, muggiest: `Cea mai apăsătoare zăpușeală chiar acum`, vhDew: `Punct de rouă` },
  ca: { warmestNights: `Nits més càlides ara mateix`, vhNight: `Nit`, highestFeels: `Sensació tèrmica més alta`, vhFeels: `Sensació`, muggiest: `Ciutats més xafogoses ara mateix`, vhDew: `Rosada` },
  pl: { warmestNights: `Najcieplejsze noce teraz`, vhNight: `Noc`, highestFeels: `Najwyższa temperatura odczuwalna`, vhFeels: `Odczuwalna`, muggiest: `Najbardziej parne miasta teraz`, vhDew: `Punkt rosy` },
  ru: { warmestNights: `Самые тёплые ночи сейчас`, vhNight: `Ночь`, highestFeels: `Самая высокая ощущаемая температура`, vhFeels: `Ощущается`, muggiest: `Самые душные города сейчас`, vhDew: `Точка росы` },
  uk: { warmestNights: `Найтепліші ночі зараз`, vhNight: `Ніч`, highestFeels: `Найвища відчутна температура`, vhFeels: `Відчувається`, muggiest: `Найзадушливіші міста зараз`, vhDew: `Точка роси` },
  cs: { warmestNights: `Nejteplejší noci právě teď`, vhNight: `Noc`, highestFeels: `Nejvyšší pocitová teplota`, vhFeels: `Pocitová`, muggiest: `Nejdusnější města právě teď`, vhDew: `Rosný bod` },
  sk: { warmestNights: `Najteplejšie noci práve teraz`, vhNight: `Noc`, highestFeels: `Najvyššia pocitová teplota`, vhFeels: `Pocitová`, muggiest: `Najdusnejšie mestá práve teraz`, vhDew: `Rosný bod` },
  hr: { warmestNights: `Najtoplije noći sada`, vhNight: `Noć`, highestFeels: `Najviši osjet topline`, vhFeels: `Osjet`, muggiest: `Najsparniji gradovi sada`, vhDew: `Rosište` },
  sl: { warmestNights: `Najtoplejše noči zdaj`, vhNight: `Noč`, highestFeels: `Najvišja občutena temperatura`, vhFeels: `Občuteno`, muggiest: `Najbolj soparna mesta zdaj`, vhDew: `Rosišče` },
  bg: { warmestNights: `Най-топлите нощи сега`, vhNight: `Нощ`, highestFeels: `Най-висока усещана температура`, vhFeels: `Усещане`, muggiest: `Най-задушните градове сега`, vhDew: `Роса` },
  lt: { warmestNights: `Šilčiausios naktys dabar`, vhNight: `Naktis`, highestFeels: `Aukščiausia juntama temperatūra`, vhFeels: `Juntama`, muggiest: `Tvankiausi miestai dabar`, vhDew: `Rasos taškas` },
  lv: { warmestNights: `Siltākās naktis tagad`, vhNight: `Nakts`, highestFeels: `Augstākā sajūtu temperatūra`, vhFeels: `Sajūta`, muggiest: `Vissutīgākās pilsētas tagad`, vhDew: `Rasas punkts` },
  et: { warmestNights: `Soojimad ööd praegu`, vhNight: `Öö`, highestFeels: `Kõrgeim tajutav temperatuur`, vhFeels: `Tajutav`, muggiest: `Lämbeimad linnad praegu`, vhDew: `Kastepunkt` },
  fi: { warmestNights: `Lämpimimmät yöt juuri nyt`, vhNight: `Yö`, highestFeels: `Korkein tuntuva lämpötila`, vhFeels: `Tuntuu`, muggiest: `Tukalimmat kaupungit juuri nyt`, vhDew: `Kastepiste` },
  hu: { warmestNights: `Legmelegebb éjszakák most`, vhNight: `Éjszaka`, highestFeels: `Legmagasabb hőérzet most`, vhFeels: `Hőérzet`, muggiest: `Legfülledtebb városok most`, vhDew: `Harmatpont` },
  el: { warmestNights: `Πιο ζεστές νύχτες τώρα`, vhNight: `Νύχτα`, highestFeels: `Υψηλότερη αισθητή θερμοκρασία τώρα`, vhFeels: `Αίσθηση`, muggiest: `Πιο αποπνικτικές πόλεις τώρα`, vhDew: `Σημείο δρόσου` },
  ja: { warmestNights: `今、最も暑い夜`, vhNight: `夜間`, highestFeels: `今、最も高い体感温度`, vhFeels: `体感`, muggiest: `今、最も蒸し暑い都市`, vhDew: `露点` },
  zh: { warmestNights: `此刻最热的夜晚`, vhNight: `夜间`, highestFeels: `此刻体感最高`, vhFeels: `体感`, muggiest: `此刻最闷热的城市`, vhDew: `露点` },
  ko: { warmestNights: `지금 가장 더운 밤`, vhNight: `밤`, highestFeels: `지금 가장 높은 체감기온`, vhFeels: `체감`, muggiest: `지금 가장 후텁지근한 도시`, vhDew: `이슬점` },
  vi: { warmestNights: `Những đêm nóng nhất lúc này`, vhNight: `Đêm`, highestFeels: `Nhiệt độ cảm nhận cao nhất lúc này`, vhFeels: `Cảm nhận`, muggiest: `Những thành phố oi bức nhất lúc này`, vhDew: `Điểm sương` },
  ar: { warmestNights: `أدفأ الليالي الآن`, vhNight: `الليل`, highestFeels: `أعلى حرارة محسوسة الآن`, vhFeels: `المحسوسة`, muggiest: `أكثر المدن رطوبةً الآن`, vhDew: `نقطة الندى` },
  fa: { warmestNights: `گرم‌ترین شب‌ها هم‌اکنون`, vhNight: `شب`, highestFeels: `بیشترین دمای محسوس هم‌اکنون`, vhFeels: `محسوس`, muggiest: `شرجی‌ترین شهرها هم‌اکنون`, vhDew: `نقطهٔ شبنم` },
  tr: { warmestNights: `Şu anda en sıcak geceler`, vhNight: `Gece`, highestFeels: `Şu anda en yüksek hissedilen sıcaklık`, vhFeels: `Hissedilen`, muggiest: `Şu anda en bunaltıcı şehirler`, vhDew: `Çiy noktası` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_6)) if (H[l]) Object.assign(H[l], m);

// GENERATED (topics: sea, sun, fire, drought, windChill, frost, fog) — the seven newest ranking
// metrics shipped their section titles in English only; these are the native ones (33 langs).
const NEWS_SECTION_7: Record<string, Partial<HEntry>> = {
  de: { warmestSeas: `Wärmste Meere gerade jetzt`, sunniest: `Sonnigste Städte gerade jetzt`, highestFire: `Höchste Waldbrandgefahr jetzt`, driest: `Längste Trockenperiode jetzt`, coldestWindChill: `Kältester Windchill jetzt`, hardestFrost: `Strengster Nachtfrost jetzt`, foggiest: `Nebligste Städte gerade jetzt` },
  nl: { warmestSeas: `Warmste zeewater nu`, sunniest: `Zonnigste steden nu`, highestFire: `Hoogste natuurbrandgevaar nu`, driest: `Langste droge periode nu`, coldestWindChill: `Koudste windchill nu`, hardestFrost: `Strengste nachtvorst nu`, foggiest: `Mistigste steden nu` },
  sv: { warmestSeas: `Varmaste haven just nu`, sunniest: `Soligaste städerna just nu`, highestFire: `Högsta brandrisken nu`, driest: `Längsta torrperioden nu`, coldestWindChill: `Starkaste vindavkylningen nu`, hardestFrost: `Hårdaste nattfrosten nu`, foggiest: `Dimmigaste städerna just nu` },
  da: { warmestSeas: `Varmeste badevand lige nu`, sunniest: `Mest solrige byer lige nu`, highestFire: `Højeste brandfare lige nu`, driest: `Længste tørkeperiode lige nu`, coldestWindChill: `Stærkeste vindafkøling lige nu`, hardestFrost: `Hårdeste nattefrost lige nu`, foggiest: `Mest tågede byer lige nu` },
  nb: { warmestSeas: `Varmeste badevann nå`, sunniest: `Solrikeste byer nå`, highestFire: `Høyeste skogbrannfare nå`, driest: `Lengste tørkeperiode nå`, coldestWindChill: `Sterkeste vindavkjøling nå`, hardestFrost: `Strengeste nattefrost nå`, foggiest: `Mest tåkete byer nå` },
  is: { warmestSeas: `Hlýjasti sjórinn núna`, sunniest: `Sólríkustu borgir núna`, highestFire: `Mesta gróðureldahætta núna`, driest: `Lengsti þurrkakafli núna`, coldestWindChill: `Mesta vindkæling núna`, hardestFrost: `Mesta næturfrost núna`, foggiest: `Þokumestu borgir núna` },
  fr: { warmestSeas: `Mers les plus chaudes maintenant`, sunniest: `Villes les plus ensoleillées maintenant`, highestFire: `Risque d'incendie le plus élevé maintenant`, driest: `Période sèche la plus longue maintenant`, coldestWindChill: `Refroidissement éolien le plus fort maintenant`, hardestFrost: `Gelées nocturnes les plus fortes maintenant`, foggiest: `Villes les plus brumeuses maintenant` },
  es: { warmestSeas: `Mares más cálidos ahora`, sunniest: `Ciudades más soleadas ahora`, highestFire: `Mayor riesgo de incendio ahora`, driest: `Racha seca más larga ahora`, coldestWindChill: `Sensación térmica más fría ahora`, hardestFrost: `Heladas más fuertes ahora`, foggiest: `Ciudades con más niebla ahora` },
  it: { warmestSeas: `Mari più caldi in questo momento`, sunniest: `Città più soleggiate in questo momento`, highestFire: `Rischio incendi più alto adesso`, driest: `Periodo secco più lungo adesso`, coldestWindChill: `Freddo percepito più intenso adesso`, hardestFrost: `Gelate notturne più intense adesso`, foggiest: `Città più nebbiose in questo momento` },
  pt: { warmestSeas: `Mares mais quentes agora`, sunniest: `Cidades mais soalheiras agora`, highestFire: `Risco de incêndio mais alto agora`, driest: `Estiagem mais longa agora`, coldestWindChill: `Arrefecimento pelo vento mais intenso agora`, hardestFrost: `Geada noturna mais forte agora`, foggiest: `Cidades mais nevoentas agora` },
  ro: { warmestSeas: `Cele mai calde mări acum`, sunniest: `Cele mai însorite orașe acum`, highestFire: `Cel mai mare risc de incendiu acum`, driest: `Cea mai lungă perioadă fără ploaie acum`, coldestWindChill: `Cea mai puternică răcire eoliană acum`, hardestFrost: `Cel mai puternic ger nocturn acum`, foggiest: `Cele mai cețoase orașe acum` },
  ca: { warmestSeas: `Mars més càlids ara mateix`, sunniest: `Ciutats més assolellades ara mateix`, highestFire: `Risc d'incendi més alt ara`, driest: `Més dies sense pluja ara`, coldestWindChill: `Sensació tèrmica més freda ara`, hardestFrost: `Glaçades més fortes ara mateix`, foggiest: `Ciutats més boiroses ara mateix` },
  pl: { warmestSeas: `Najcieplejsze morza teraz`, sunniest: `Najbardziej słoneczne miasta teraz`, highestFire: `Najwyższe zagrożenie pożarowe teraz`, driest: `Najdłuższy okres bezopadowy teraz`, coldestWindChill: `Najniższa temperatura odczuwalna teraz`, hardestFrost: `Najsilniejszy nocny mróz teraz`, foggiest: `Najbardziej mgliste miasta teraz` },
  ru: { warmestSeas: `Самое тёплое море сейчас`, sunniest: `Самые солнечные города сейчас`, highestFire: `Самая высокая пожарная опасность сейчас`, driest: `Самый долгий период без дождя сейчас`, coldestWindChill: `Самая низкая ощущаемая температура сейчас`, hardestFrost: `Самые сильные ночные заморозки сейчас`, foggiest: `Самые туманные города сейчас` },
  uk: { warmestSeas: `Найтепліші моря зараз`, sunniest: `Найсонячніші міста зараз`, highestFire: `Найвища пожежна небезпека зараз`, driest: `Найдовший бездощовий період зараз`, coldestWindChill: `Найхолодніше на вітрі зараз`, hardestFrost: `Найсильніший нічний мороз зараз`, foggiest: `Найтуманніші міста зараз` },
  cs: { warmestSeas: `Nejteplejší moře právě teď`, sunniest: `Nejslunečnější města právě teď`, highestFire: `Nejvyšší riziko požárů právě teď`, driest: `Nejdelší sucho právě teď`, coldestWindChill: `Nejnižší pocitová teplota právě teď`, hardestFrost: `Nejsilnější noční mráz právě teď`, foggiest: `Nejmlhavější města právě teď` },
  sk: { warmestSeas: `Najteplejšie moria práve teraz`, sunniest: `Najslnečnejšie mestá práve teraz`, highestFire: `Najvyššie riziko požiaru práve teraz`, driest: `Najdlhšie sucho práve teraz`, coldestWindChill: `Najsilnejšie veterné ochladenie práve teraz`, hardestFrost: `Najsilnejší nočný mráz práve teraz`, foggiest: `Najhmlistejšie mestá práve teraz` },
  hr: { warmestSeas: `Najtoplije more sada`, sunniest: `Najsunčaniji gradovi sada`, highestFire: `Najveća opasnost od požara sada`, driest: `Najdulje sušno razdoblje sada`, coldestWindChill: `Najjači osjet hladnoće sada`, hardestFrost: `Najjači noćni mraz sada`, foggiest: `Najmaglovitiji gradovi sada` },
  sl: { warmestSeas: `Najtoplejša morja zdaj`, sunniest: `Najbolj sončna mesta zdaj`, highestFire: `Največja požarna ogroženost zdaj`, driest: `Najdaljše sušno obdobje zdaj`, coldestWindChill: `Največji občutek mraza zdaj`, hardestFrost: `Najhujša nočna zmrzal zdaj`, foggiest: `Najbolj meglena mesta zdaj` },
  bg: { warmestSeas: `Най-топлите морета сега`, sunniest: `Най-слънчевите градове сега`, highestFire: `Най-висока пожарна опасност сега`, driest: `Най-дълго засушаване сега`, coldestWindChill: `Най-силно ветрово охлаждане сега`, hardestFrost: `Най-силен нощен мраз сега`, foggiest: `Най-мъгливите градове сега` },
  lt: { warmestSeas: `Šilčiausios jūros dabar`, sunniest: `Saulėčiausi miestai dabar`, highestFire: `Didžiausias gaisrų pavojus dabar`, driest: `Ilgiausias sausas laikotarpis dabar`, coldestWindChill: `Stipriausia vėjo vėsa dabar`, hardestFrost: `Stipriausios naktinės šalnos dabar`, foggiest: `Tirščiausias rūkas dabar` },
  lv: { warmestSeas: `Siltākās jūras tagad`, sunniest: `Saulainākās pilsētas tagad`, highestFire: `Lielākā ugunsbīstamība tagad`, driest: `Ilgākais sausuma periods tagad`, coldestWindChill: `Zemākā vēja sajūtu temperatūra tagad`, hardestFrost: `Stiprākā nakts salna tagad`, foggiest: `Miglainākās pilsētas tagad` },
  et: { warmestSeas: `Soojimad mered praegu`, sunniest: `Kõige päikselisemad linnad praegu`, highestFire: `Suurim tuleoht praegu`, driest: `Pikim kuivaperiood praegu`, coldestWindChill: `Tugevaim tuulekülm praegu`, hardestFrost: `Kõvim öökülm praegu`, foggiest: `Kõige udusemad linnad praegu` },
  fi: { warmestSeas: `Lämpimimmät meret juuri nyt`, sunniest: `Aurinkoisimmat kaupungit nyt`, highestFire: `Suurin metsäpalovaara nyt`, driest: `Pisin poutajakso nyt`, coldestWindChill: `Purevin pakkanen nyt`, hardestFrost: `Kovimmat yöpakkaset nyt`, foggiest: `Sumuisimmat kaupungit juuri nyt` },
  hu: { warmestSeas: `Legmelegebb tengerek most`, sunniest: `Legnaposabb városok most`, highestFire: `Legnagyobb tűzveszély most`, driest: `Leghosszabb szárazság most`, coldestWindChill: `Leghidegebb hőérzet most`, hardestFrost: `Legerősebb éjszakai fagy most`, foggiest: `Legködösebb városok most` },
  el: { warmestSeas: `Πιο ζεστές θάλασσες τώρα`, sunniest: `Πιο ηλιόλουστες πόλεις τώρα`, highestFire: `Υψηλότερος κίνδυνος πυρκαγιάς τώρα`, driest: `Μεγαλύτερη ανομβρία τώρα`, coldestWindChill: `Εντονότερη αίσθηση ψύχους τώρα`, hardestFrost: `Δριμύτερος νυχτερινός παγετός τώρα`, foggiest: `Πιο ομιχλώδεις πόλεις τώρα` },
  ja: { warmestSeas: `いま海水温が最も高い都市`, sunniest: `いま日照時間が最も長い都市`, highestFire: `いま火災危険度が最も高い都市`, driest: `いま無降水日数が最も長い都市`, coldestWindChill: `いま体感温度が最も低い都市`, hardestFrost: `いま最も冷え込む都市`, foggiest: `いま最も霧が濃い都市` },
  zh: { warmestSeas: `眼下海水最暖的海滨`, sunniest: `眼下日照最长的城市`, highestFire: `眼下火险最高的城市`, driest: `眼下无雨最久的城市`, coldestWindChill: `此刻风寒最强的城市`, hardestFrost: `眼下霜冻最重的城市`, foggiest: `此刻雾最浓的城市` },
  ko: { warmestSeas: `지금 바다가 가장 따뜻한 곳`, sunniest: `지금 일조시간이 가장 긴 도시`, highestFire: `지금 산불 위험이 가장 높은 도시`, driest: `지금 비가 가장 오래 안 온 도시`, coldestWindChill: `지금 가장 낮은 체감기온`, hardestFrost: `오늘 밤 서리가 가장 심한 도시`, foggiest: `지금 안개가 가장 짙은 도시` },
  vi: { warmestSeas: `Vùng biển ấm nhất lúc này`, sunniest: `Thành phố nhiều nắng nhất lúc này`, highestFire: `Nơi nguy cơ cháy rừng cao nhất lúc này`, driest: `Đợt khô hạn dài nhất lúc này`, coldestWindChill: `Chỉ số gió lạnh thấp nhất lúc này`, hardestFrost: `Nơi sương giá nặng nhất lúc này`, foggiest: `Thành phố nhiều sương mù nhất lúc này` },
  ar: { warmestSeas: `أدفأ البحار الآن`, sunniest: `أكثر المدن شمسًا الآن`, highestFire: `أعلى خطر حرائق الآن`, driest: `أطول فترة جفاف الآن`, coldestWindChill: `أشدّ برودة محسوسة الآن`, hardestFrost: `أشدّ صقيع ليليّ الآن`, foggiest: `أكثر المدن ضبابًا الآن` },
  fa: { warmestSeas: `گرم‌ترین دریاها هم‌اکنون`, sunniest: `آفتابی‌ترین شهرها هم‌اکنون`, highestFire: `بیشترین خطر آتش‌سوزی هم‌اکنون`, driest: `طولانی‌ترین دوره بی‌بارشی هم‌اکنون`, coldestWindChill: `شدیدترین سوز باد هم‌اکنون`, hardestFrost: `شدیدترین یخبندان شبانه هم‌اکنون`, foggiest: `مه‌آلودترین شهرها هم‌اکنون` },
  tr: { warmestSeas: `Şu an en sıcak denizler`, sunniest: `Şu an en güneşli şehirler`, highestFire: `Şu an en yüksek yangın riski`, driest: `Şu an en uzun kurak dönem`, coldestWindChill: `Şu an en sert rüzgâr soğuğu`, hardestFrost: `Şu an en sert gece donu`, foggiest: `Şu an en sisli şehirler` },
};
for (const [l, m] of Object.entries(NEWS_SECTION_7)) if (H[l]) Object.assign(H[l], m);

// The assembled table, exported for the coverage guard only (NewsRanking.headings.test.ts). Every
// SEO language must carry a section title for EVERY metric: the component falls back to English
// per FIELD, so a missing one is an English heading on an otherwise localized page — invisible in
// review, and it went unnoticed for the seven newest metrics until this guard existed.
export const RANKING_HEADINGS: Readonly<Record<string, HEntry>> = H;
/** metric → the HEntry field holding its section title (the guard iterates these). */
export const RANKING_SECTION_FIELD: Readonly<Record<NewsMetric, keyof HEntry>> = SECTION;
