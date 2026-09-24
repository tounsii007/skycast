// Local 34-locale labels for the internal compare-suggestion modules (city page +
// "holiday comparisons" on compare/beach/destination pages). Kept as a local table — same
// pattern as CompareView's SUGGEST_LABELS / BestWeatherRanking TITLES — so it needs no
// app-i18n coverage-gate key. `city` carries a {city} placeholder.
export interface CompareSuggestLabels {
  /** City-page heading, e.g. "Compare Marburg with…" — {city} placeholder. */
  city: string;
  /** Generic section heading, e.g. "Weather comparisons". */
  weather: string;
  /** Holiday/destination heading, e.g. "Holiday comparisons". */
  holiday: string;
}

const L: Record<string, CompareSuggestLabels> = {
  en: { city: "Compare {city} with…", weather: "Weather comparisons", holiday: "Holiday comparisons" },
  de: { city: "{city} vergleichen mit…", weather: "Wettervergleiche", holiday: "Urlaubsvergleiche" },
  fr: { city: "Comparer {city} avec…", weather: "Comparaisons météo", holiday: "Comparaisons vacances" },
  es: { city: "Comparar {city} con…", weather: "Comparativas del tiempo", holiday: "Comparativas de vacaciones" },
  it: { city: "Confronta {city} con…", weather: "Confronti meteo", holiday: "Confronti per le vacanze" },
  pt: { city: "Comparar {city} com…", weather: "Comparações de tempo", holiday: "Comparações de férias" },
  nl: { city: "{city} vergelijken met…", weather: "Weervergelijkingen", holiday: "Vakantievergelijkingen" },
  pl: { city: "Porównaj {city} z…", weather: "Porównania pogody", holiday: "Porównania wakacyjne" },
  ru: { city: "Сравнить город {city} с…", weather: "Сравнения погоды", holiday: "Сравнения для отпуска" },
  uk: { city: "Порівняти {city} з…", weather: "Порівняння погоди", holiday: "Порівняння для відпустки" },
  ro: { city: "Compară {city} cu…", weather: "Comparații meteo", holiday: "Comparații de vacanță" },
  el: { city: "Σύγκριση της πόλης {city} με…", weather: "Συγκρίσεις καιρού", holiday: "Συγκρίσεις διακοπών" },
  cs: { city: "Porovnat {city} s…", weather: "Srovnání počasí", holiday: "Srovnání dovolených" },
  sk: { city: "Porovnať mesto {city} s…", weather: "Porovnania počasia", holiday: "Porovnania dovoleniek" },
  hu: { city: "{city} összehasonlítása…", weather: "Időjárás-összehasonlítások", holiday: "Nyaralási összehasonlítások" },
  sv: { city: "Jämför {city} med…", weather: "Väderjämförelser", holiday: "Semesterjämförelser" },
  da: { city: "Sammenlign {city} med…", weather: "Vejrsammenligninger", holiday: "Feriesammenligninger" },
  fi: { city: "Vertaa kaupunkia {city}…", weather: "Säävertailut", holiday: "Lomavertailut" },
  nb: { city: "Sammenlign {city} med…", weather: "Værsammenligninger", holiday: "Feriesammenligninger" },
  bg: { city: "Сравни {city} с…", weather: "Сравнения на времето", holiday: "Сравнения за почивка" },
  hr: { city: "Usporedi {city} s…", weather: "Usporedbe vremena", holiday: "Usporedbe za odmor" },
  sl: { city: "Primerjaj {city} z…", weather: "Primerjave vremena", holiday: "Primerjave za počitnice" },
  lt: { city: "Palyginti miestą {city} su…", weather: "Orų palyginimai", holiday: "Atostogų palyginimai" },
  lv: { city: "Salīdzināt {city} ar…", weather: "Laikapstākļu salīdzinājumi", holiday: "Brīvdienu salīdzinājumi" },
  et: { city: "Võrdle linna {city}…", weather: "Ilmavõrdlused", holiday: "Puhkusevõrdlused" },
  ca: { city: "Compara {city} amb…", weather: "Comparacions del temps", holiday: "Comparacions de vacances" },
  is: { city: "Bera {city} saman við…", weather: "Veðursamanburður", holiday: "Frísamanburður" },
  tr: { city: "{city} ile karşılaştır…", weather: "Hava durumu karşılaştırmaları", holiday: "Tatil karşılaştırmaları" },
  ar: { city: "قارن {city} مع…", weather: "مقارنات الطقس", holiday: "مقارنات العطلات" },
  fa: { city: "مقایسه {city} با…", weather: "مقایسه‌های آب‌وهوا", holiday: "مقایسه‌های سفر" },
  ja: { city: "{city}を比較…", weather: "天気の比較", holiday: "旅行先の比較" },
  zh: { city: "对比{city}与…", weather: "天气对比", holiday: "度假目的地对比" },
  ko: { city: "{city} 비교…", weather: "날씨 비교", holiday: "휴가지 비교" },
  vi: { city: "So sánh {city} với…", weather: "So sánh thời tiết", holiday: "So sánh điểm đến nghỉ dưỡng" },
};

/** Compare-suggestion labels for a language, falling back to English. */
export function compareSuggestLabels(lang?: string): CompareSuggestLabels {
  return (lang && L[lang]) || L.en;
}
