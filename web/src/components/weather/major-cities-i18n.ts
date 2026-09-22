// Localized copy for the SSR "current conditions in major cities" table under the
// weather map (see MajorCitiesTable). Column headers + caption across the full SEO
// language set; the weather-condition cell localizes separately via localizedCondition().
// English is the x-default fallback for any locale not listed. `high`/`low` use each
// language's conventional short form for the daily max/min temperature.

export interface MajorCitiesCopy {
  caption: string;
  city: string;
  now: string;
  high: string;
  low: string;
  conditions: string;
}

export const MAJOR_CITIES_COPY: Record<string, MajorCitiesCopy> = {
  en: { caption: "Current weather in major cities", city: "City", now: "Now", high: "High", low: "Low", conditions: "Conditions" },
  de: { caption: "Aktuelles Wetter in Metropolen", city: "Stadt", now: "Jetzt", high: "Max", low: "Min", conditions: "Wetterlage" },
  es: { caption: "Tiempo actual en grandes ciudades", city: "Ciudad", now: "Ahora", high: "Máx", low: "Mín", conditions: "Estado" },
  fr: { caption: "Météo actuelle dans les grandes villes", city: "Ville", now: "Actuel", high: "Max", low: "Min", conditions: "Conditions" },
  it: { caption: "Meteo attuale nelle principali città", city: "Città", now: "Ora", high: "Max", low: "Min", conditions: "Condizioni" },
  pt: { caption: "Tempo atual nas principais cidades", city: "Cidade", now: "Agora", high: "Máx", low: "Mín", conditions: "Condições" },
  nl: { caption: "Actueel weer in grote steden", city: "Stad", now: "Nu", high: "Max", low: "Min", conditions: "Weer" },
  pl: { caption: "Aktualna pogoda w dużych miastach", city: "Miasto", now: "Teraz", high: "Maks.", low: "Min.", conditions: "Pogoda" },
  ru: { caption: "Текущая погода в крупных городах", city: "Город", now: "Сейчас", high: "Макс.", low: "Мин.", conditions: "Погода" },
  uk: { caption: "Поточна погода у великих містах", city: "Місто", now: "Зараз", high: "Макс.", low: "Мін.", conditions: "Погода" },
  ro: { caption: "Vremea actuală în marile orașe", city: "Oraș", now: "Acum", high: "Max", low: "Min", conditions: "Condiții" },
  el: { caption: "Τρέχων καιρός σε μεγάλες πόλεις", city: "Πόλη", now: "Τώρα", high: "Μέγ.", low: "Ελάχ.", conditions: "Συνθήκες" },
  sk: { caption: "Aktuálne počasie vo veľkých mestách", city: "Mesto", now: "Teraz", high: "Max", low: "Min", conditions: "Počasie" },
  sv: { caption: "Aktuellt väder i storstäder", city: "Stad", now: "Nu", high: "Max", low: "Min", conditions: "Väder" },
  fi: { caption: "Sää suurkaupungeissa nyt", city: "Kaupunki", now: "Nyt", high: "Ylin", low: "Alin", conditions: "Sää" },
  nb: { caption: "Været nå i storbyer", city: "By", now: "Nå", high: "Maks", low: "Min", conditions: "Vær" },
  bg: { caption: "Текущо време в големите градове", city: "Град", now: "Сега", high: "Макс.", low: "Мин.", conditions: "Условия" },
  hr: { caption: "Trenutačno vrijeme u velikim gradovima", city: "Grad", now: "Sada", high: "Maks.", low: "Min.", conditions: "Uvjeti" },
  lv: { caption: "Pašreizējie laikapstākļi lielajās pilsētās", city: "Pilsēta", now: "Tagad", high: "Maks.", low: "Min.", conditions: "Apstākļi" },
  et: { caption: "Praegune ilm suurlinnades", city: "Linn", now: "Praegu", high: "Max", low: "Min", conditions: "Ilm" },
  ca: { caption: "Temps actual a les grans ciutats", city: "Ciutat", now: "Ara", high: "Màx.", low: "Mín.", conditions: "Estat" },
  is: { caption: "Núverandi veður í stórborgum", city: "Borg", now: "Núna", high: "Hám.", low: "Lágm.", conditions: "Aðstæður" },
  tr: { caption: "Büyük şehirlerde güncel hava durumu", city: "Şehir", now: "Şimdi", high: "En yüksek", low: "En düşük", conditions: "Durum" },
  ar: { caption: "الطقس الحالي في المدن الكبرى", city: "المدينة", now: "الآن", high: "العظمى", low: "الصغرى", conditions: "الحالة" },
  cs: { caption: "Aktuální počasí ve velkých městech", city: "Město", now: "Nyní", high: "Max", low: "Min", conditions: "Počasí" },
  hu: { caption: "Aktuális időjárás a nagyvárosokban", city: "Város", now: "Most", high: "Max", low: "Min", conditions: "Időjárás" },
  da: { caption: "Aktuelt vejr i storbyer", city: "By", now: "Nu", high: "Maks", low: "Min", conditions: "Vejr" },
  sl: { caption: "Trenutno vreme v velikih mestih", city: "Mesto", now: "Zdaj", high: "Najv.", low: "Najn.", conditions: "Razmere" },
  lt: { caption: "Dabartinis oras didmiesčiuose", city: "Miestas", now: "Dabar", high: "Maks.", low: "Min.", conditions: "Sąlygos" },
  fa: { caption: "آب‌وهوای کنونی در کلان‌شهرها", city: "شهر", now: "اکنون", high: "بیشینه", low: "کمینه", conditions: "وضعیت" },
  ja: { caption: "主要都市の現在の天気", city: "都市", now: "現在", high: "最高", low: "最低", conditions: "天気" },
  zh: { caption: "主要城市当前天气", city: "城市", now: "当前", high: "最高", low: "最低", conditions: "天气" },
  ko: { caption: "주요 도시의 현재 날씨", city: "도시", now: "현재", high: "최고", low: "최저", conditions: "날씨" },
  vi: { caption: "Thời tiết hiện tại ở các thành phố lớn", city: "Thành phố", now: "Hiện tại", high: "Cao", low: "Thấp", conditions: "Thời tiết" },
};

export function majorCitiesCopy(lang: string): MajorCitiesCopy {
  return MAJOR_CITIES_COPY[lang] ?? MAJOR_CITIES_COPY.en;
}
