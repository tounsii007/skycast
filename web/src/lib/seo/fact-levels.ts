/**
 * Classifies a current-conditions metric into one of four magnitude bands —
 * low / normal / high / very-high — each with a colour and a localized label,
 * so the SEO city-page fact cards can colour-code their values by interval.
 *
 * Bands are value-magnitude (low value → blue, very-high → red); the label
 * describes WHERE the value sits, not whether it is "good" or "bad" (excellent
 * visibility and scorching heat both read as the top band — the colour just
 * tracks the number's height, which is the intuitive reading for temperature,
 * wind, UV, etc.).
 */
import { ACCENTS } from "@/lib/colors";
import { uvBandIndexOf } from "@/lib/weather/uv-scale";

export type FactMetric = "temp" | "humidity" | "pressure" | "wind" | "cloud" | "uv" | "visibility";
export type FactLevel = 0 | 1 | 2 | 3;

// [low/normal boundary, normal/high boundary, high/very-high boundary]
// UV is absent on purpose: it is not ours to band. Its scale is the WHO one and it has FIVE
// bands, not four, so it comes from lib/weather/uv-scale below — a fourth copy of 3/6/8 here
// is exactly how "UV 2 — Low" and "UV 2 — Moderate" ended up on the same page.
const BANDS: Record<Exclude<FactMetric, "uv">, [number, number, number]> = {
  temp: [8, 20, 30], // °C: cold | mild | warm | hot
  humidity: [30, 55, 80], // %: dry | comfortable | humid | muggy
  pressure: [1005, 1018, 1028], // hPa: low | normal | high | very high
  wind: [12, 30, 50], // km/h: calm | breezy | windy | strong (≈ Beaufort 3/5/7)
  cloud: [20, 55, 90], // %: clear | partly | cloudy | overcast
  visibility: [4, 10, 20], // km: poor | moderate | good | excellent
};

/**
 * Magnitude band of a metric value, for the colour + the four-step LevelBar.
 *
 * UV delegates to the shared WHO scale and its top band (extreme, 11+) folds onto level 3 —
 * the BAR has four steps, so 11+ pins the bar at full. The visible LABEL must still say
 * "Extreme" there, which is why the UV card reads its text from UV_LABELS (five bands) and
 * only its bar from this function. Callers that print an integer get the integer's band.
 */
export function factLevel(metric: FactMetric, v: number): FactLevel {
  if (metric === "uv") return Math.min(3, uvBandIndexOf(v, 0)) as FactLevel;
  const [a, b, c] = BANDS[metric];
  return v < a ? 0 : v < b ? 1 : v < c ? 2 : 3;
}

const LEVEL_LABELS: Record<string, readonly [string, string, string, string]> = {
  en: ["Low", "Normal", "High", "Very high"],
  de: ["Niedrig", "Normal", "Hoch", "Sehr hoch"],
  es: ["Bajo", "Normal", "Alto", "Muy alto"],
  fr: ["Bas", "Normal", "Élevé", "Très élevé"],
  it: ["Basso", "Normale", "Alto", "Molto alto"],
  pt: ["Baixo", "Normal", "Alto", "Muito alto"],
  nl: ["Laag", "Normaal", "Hoog", "Zeer hoog"],
  pl: ["Niski", "Normalny", "Wysoki", "Bardzo wysoki"],
  ru: ["Низкий", "Нормальный", "Высокий", "Очень высокий"],
  uk: ["Низький", "Нормальний", "Високий", "Дуже високий"],
  ro: ["Scăzut", "Normal", "Ridicat", "Foarte ridicat"],
  el: ["Χαμηλό", "Κανονικό", "Υψηλό", "Πολύ υψηλό"],
  cs: ["Nízká", "Normální", "Vysoká", "Velmi vysoká"],
  sk: ["Nízka", "Normálna", "Vysoká", "Veľmi vysoká"],
  hu: ["Alacsony", "Normál", "Magas", "Nagyon magas"],
  sv: ["Låg", "Normal", "Hög", "Mycket hög"],
  da: ["Lav", "Normal", "Høj", "Meget høj"],
  fi: ["Matala", "Normaali", "Korkea", "Hyvin korkea"],
  nb: ["Lav", "Normal", "Høy", "Svært høy"],
  bg: ["Ниско", "Нормално", "Високо", "Много високо"],
  hr: ["Nizak", "Normalan", "Visok", "Vrlo visok"],
  sl: ["Nizko", "Normalno", "Visoko", "Zelo visoko"],
  lt: ["Žemas", "Normalus", "Aukštas", "Labai aukštas"],
  lv: ["Zems", "Normāls", "Augsts", "Ļoti augsts"],
  et: ["Madal", "Normaalne", "Kõrge", "Väga kõrge"],
  ca: ["Baix", "Normal", "Alt", "Molt alt"],
  is: ["Lágt", "Eðlilegt", "Hátt", "Mjög hátt"],
  tr: ["Düşük", "Normal", "Yüksek", "Çok Yüksek"],
  ar: ["منخفض", "عادي", "مرتفع", "مرتفع جدًا"],
  fa: ["کم", "عادی", "زیاد", "بسیار زیاد"],
  ja: ["低い", "標準", "高い", "非常に高い"],
  zh: ["低", "正常", "高", "很高"],
  ko: ["낮음", "보통", "높음", "매우 높음"],
  vi: ["Thấp", "Bình thường", "Cao", "Rất cao"],
};

export function levelLabel(lang: string, level: FactLevel): string {
  return (LEVEL_LABELS[lang] ?? LEVEL_LABELS.en)[level];
}

// ── Natural-language descriptors ─────────────────────────────────────────────
// Premium, human badge copy per metric+band ("Light Wind", "Comfortable Air",
// "Above Average") instead of the technical Low/Normal/High. Same 7-locale depth
// as the labels above; falls back to English for the long-tail locales.
export type FactDescriptorKey = "temp" | "wind" | "humidity" | "dew" | "pressure" | "cloud" | "uv" | "visibility";
type DescTable = Record<FactDescriptorKey, readonly [string, string, string, string]>;
const FACT_DESCRIPTORS: Record<string, DescTable> = {
  en: {
    wind: ["Calm", "Light Wind", "Breezy", "Strong Wind"],
    humidity: ["Dry", "Comfortable", "Humid", "Muggy"],
    dew: ["Dry Air", "Comfortable Air", "Humid Air", "Muggy Air"],
    pressure: ["Below Average", "Steady", "Above Average", "High Pressure"],
    cloud: ["Clear", "Partly Cloudy", "Cloudy", "Overcast"],
    visibility: ["Poor", "Moderate", "Good", "Excellent"],
    temp: ["Cold", "Mild", "Warm", "Hot"],
    uv: ["Low", "Moderate", "High", "Very High"],
  },
  de: {
    wind: ["Windstill", "Leichter Wind", "Frische Brise", "Starker Wind"],
    humidity: ["Trocken", "Angenehm", "Feucht", "Schwül"],
    dew: ["Trockene Luft", "Angenehme Luft", "Feuchte Luft", "Schwüle Luft"],
    pressure: ["Unter Normal", "Stabil", "Über Normal", "Hochdruck"],
    cloud: ["Klar", "Leicht bewölkt", "Bewölkt", "Bedeckt"],
    visibility: ["Schlecht", "Mäßig", "Gut", "Ausgezeichnet"],
    temp: ["Kalt", "Mild", "Warm", "Heiß"],
    uv: ["Niedrig", "Mäßig", "Hoch", "Sehr hoch"],
  },
  es: {
    wind: ["En calma", "Viento ligero", "Brisa", "Viento fuerte"],
    humidity: ["Seco", "Agradable", "Húmedo", "Bochornoso"],
    dew: ["Aire seco", "Aire agradable", "Aire húmedo", "Aire bochornoso"],
    pressure: ["Bajo lo normal", "Estable", "Sobre lo normal", "Alta presión"],
    cloud: ["Despejado", "Parcialmente nublado", "Nublado", "Cubierto"],
    visibility: ["Mala", "Moderada", "Buena", "Excelente"],
    temp: ["Frío", "Templado", "Cálido", "Caluroso"],
    uv: ["Bajo", "Moderado", "Alto", "Muy alto"],
  },
  fr: {
    wind: ["Calme", "Vent léger", "Brise", "Vent fort"],
    humidity: ["Sec", "Agréable", "Humide", "Lourd"],
    dew: ["Air sec", "Air agréable", "Air humide", "Air lourd"],
    pressure: ["Sous la normale", "Stable", "Au-dessus de la normale", "Haute pression"],
    cloud: ["Dégagé", "Partiellement nuageux", "Nuageux", "Couvert"],
    visibility: ["Mauvaise", "Modérée", "Bonne", "Excellente"],
    temp: ["Froid", "Doux", "Chaud", "Très chaud"],
    uv: ["Faible", "Modéré", "Élevé", "Très élevé"],
  },
  it: {
    wind: ["Calmo", "Vento leggero", "Brezza", "Vento forte"],
    humidity: ["Secco", "Confortevole", "Umido", "Afoso"],
    dew: ["Aria secca", "Aria confortevole", "Aria umida", "Aria afosa"],
    pressure: ["Sotto la media", "Stabile", "Sopra la media", "Alta pressione"],
    cloud: ["Sereno", "Parzialmente nuvoloso", "Nuvoloso", "Coperto"],
    visibility: ["Scarsa", "Moderata", "Buona", "Eccellente"],
    temp: ["Freddo", "Mite", "Caldo", "Molto caldo"],
    uv: ["Basso", "Moderato", "Alto", "Molto alto"],
  },
  pt: {
    wind: ["Calmo", "Vento fraco", "Brisa", "Vento forte"],
    humidity: ["Seco", "Confortável", "Húmido", "Abafado"],
    dew: ["Ar seco", "Ar confortável", "Ar húmido", "Ar abafado"],
    pressure: ["Abaixo da média", "Estável", "Acima da média", "Alta pressão"],
    cloud: ["Limpo", "Parcialmente nublado", "Nublado", "Encoberto"],
    visibility: ["Fraca", "Moderada", "Boa", "Excelente"],
    temp: ["Frio", "Ameno", "Quente", "Muito quente"],
    uv: ["Baixo", "Moderado", "Alto", "Muito alto"],
  },
  nl: {
    wind: ["Windstil", "Lichte wind", "Briesje", "Harde wind"],
    humidity: ["Droog", "Aangenaam", "Vochtig", "Drukkend"],
    dew: ["Droge lucht", "Aangename lucht", "Vochtige lucht", "Drukkende lucht"],
    pressure: ["Onder normaal", "Stabiel", "Boven normaal", "Hoge druk"],
    cloud: ["Helder", "Half bewolkt", "Bewolkt", "Betrokken"],
    visibility: ["Slecht", "Matig", "Goed", "Uitstekend"],
    temp: ["Koud", "Mild", "Warm", "Heet"],
    uv: ["Laag", "Matig", "Hoog", "Zeer hoog"],
  },
  pl: {
    wind: ["Cisza", "Słaby wiatr", "Umiarkowany wiatr", "Silny wiatr"],
    humidity: ["Sucho", "Komfortowo", "Wilgotno", "Parno"],
    dew: ["Suche powietrze", "Komfortowe powietrze", "Wilgotne powietrze", "Parne powietrze"],
    pressure: ["Poniżej normy", "Stabilne", "Powyżej normy", "Wysokie ciśnienie"],
    cloud: ["Bezchmurnie", "Częściowe zachmurzenie", "Zachmurzenie", "Pełne zachmurzenie"],
    visibility: ["Słaba", "Umiarkowana", "Dobra", "Doskonała"],
    temp: ["Zimno", "Łagodnie", "Ciepło", "Gorąco"],
    uv: ["Niski", "Umiarkowany", "Wysoki", "Bardzo wysoki"],
  },
  ru: {
    wind: ["Штиль", "Слабый ветер", "Свежий ветер", "Сильный ветер"],
    humidity: ["Сухо", "Комфортно", "Влажно", "Душно"],
    dew: ["Сухой воздух", "Комфортный воздух", "Влажный воздух", "Душный воздух"],
    pressure: ["Ниже нормы", "Нормальное", "Выше нормы", "Высокое давление"],
    cloud: ["Ясно", "Малооблачно", "Облачно", "Пасмурно"],
    visibility: ["Плохая", "Средняя", "Хорошая", "Отличная"],
    temp: ["Холодно", "Прохладно", "Тепло", "Жарко"],
    uv: ["Низкий", "Средний", "Высокий", "Очень высокий"],
  },
  uk: {
    wind: ["Штиль", "Слабкий вітер", "Свіжий вітер", "Сильний вітер"],
    humidity: ["Сухо", "Комфортно", "Волого", "Задушливо"],
    dew: ["Сухе повітря", "Комфортне повітря", "Вологе повітря", "Задушливе повітря"],
    pressure: ["Нижче норми", "Стабільний", "Вище норми", "Високий тиск"],
    cloud: ["Ясно", "Мінлива хмарність", "Хмарно", "Похмуро"],
    visibility: ["Погана", "Помірна", "Добра", "Відмінна"],
    temp: ["Холодно", "Прохолодно", "Тепло", "Спекотно"],
    uv: ["Низький", "Помірний", "Високий", "Дуже високий"],
  },
  ro: {
    wind: ["Calm", "Vânt slab", "Vânt moderat", "Vânt puternic"],
    humidity: ["Uscat", "Confortabil", "Umed", "Apăsător"],
    dew: ["Aer uscat", "Aer confortabil", "Aer umed", "Aer apăsător"],
    pressure: ["Sub medie", "Stabilă", "Peste medie", "Presiune ridicată"],
    cloud: ["Senin", "Parțial înnorat", "Înnorat", "Acoperit"],
    visibility: ["Slabă", "Moderată", "Bună", "Excelentă"],
    temp: ["Frig", "Blând", "Cald", "Caniculă"],
    uv: ["Scăzut", "Moderat", "Ridicat", "Foarte ridicat"],
  },
  el: {
    wind: ["Άπνοια", "Ασθενής άνεμος", "Μέτριος άνεμος", "Ισχυρός άνεμος"],
    humidity: ["Ξηρή", "Άνετη", "Υγρή", "Αποπνικτική"],
    dew: ["Ξηρός αέρας", "Άνετος αέρας", "Υγρός αέρας", "Αποπνικτικός αέρας"],
    pressure: ["Κάτω του μέσου", "Σταθερή", "Άνω του μέσου", "Υψηλή πίεση"],
    cloud: ["Αίθριος", "Λίγα σύννεφα", "Νεφελώδης", "Συννεφιά"],
    visibility: ["Κακή", "Μέτρια", "Καλή", "Άριστη"],
    temp: ["Κρύο", "Ήπιο", "Ζεστό", "Πολύ ζεστό"],
    uv: ["Χαμηλός", "Μέτριος", "Υψηλός", "Πολύ υψηλός"],
  },
  cs: {
    wind: ["Bezvětří", "Slabý vítr", "Čerstvý vítr", "Silný vítr"],
    humidity: ["Sucho", "Příjemná vlhkost", "Vlhko", "Dusno"],
    dew: ["Suchý vzduch", "Příjemný vzduch", "Vlhký vzduch", "Dusný vzduch"],
    pressure: ["Podprůměrný", "Ustálený", "Nadprůměrný", "Vysoký tlak"],
    cloud: ["Jasno", "Polojasno", "Oblačno", "Zataženo"],
    visibility: ["Špatná", "Zhoršená", "Dobrá", "Výborná"],
    temp: ["Chladno", "Příjemně", "Teplo", "Horko"],
    uv: ["Nízký", "Střední", "Vysoký", "Velmi vysoký"],
  },
  sk: {
    wind: ["Bezvetrie", "Slabý vietor", "Čerstvý vietor", "Silný vietor"],
    humidity: ["Sucho", "Príjemne", "Vlhko", "Dusno"],
    dew: ["Suchý vzduch", "Príjemný vzduch", "Vlhký vzduch", "Dusný vzduch"],
    pressure: ["Podpriemerný", "Ustálený", "Nadpriemerný", "Vysoký tlak"],
    cloud: ["Jasno", "Polojasno", "Oblačno", "Zamračené"],
    visibility: ["Slabá", "Mierna", "Dobrá", "Vynikajúca"],
    temp: ["Chladno", "Mierne", "Teplo", "Horúco"],
    uv: ["Nízky", "Stredný", "Vysoký", "Veľmi vysoký"],
  },
  hu: {
    wind: ["Szélcsend", "Gyenge szél", "Élénk szél", "Erős szél"],
    humidity: ["Száraz", "Kellemes", "Párás", "Fülledt"],
    dew: ["Száraz levegő", "Kellemes levegő", "Párás levegő", "Fülledt levegő"],
    pressure: ["Átlag alatti", "Átlagos", "Átlag feletti", "Magas nyomás"],
    cloud: ["Derült", "Gyengén felhős", "Felhős", "Borult"],
    visibility: ["Gyenge", "Mérsékelt", "Jó", "Kiváló"],
    temp: ["Hideg", "Enyhe", "Meleg", "Forró"],
    uv: ["Alacsony", "Mérsékelt", "Magas", "Nagyon magas"],
  },
  sv: {
    wind: ["Vindstilla", "Svag vind", "Frisk vind", "Hård vind"],
    humidity: ["Torrt", "Behagligt", "Fuktigt", "Kvavt"],
    dew: ["Torr luft", "Behaglig luft", "Fuktig luft", "Kvav luft"],
    pressure: ["Under normalt", "Stabilt", "Över normalt", "Högtryck"],
    cloud: ["Klart", "Halvklart", "Molnigt", "Mulet"],
    visibility: ["Dålig", "Måttlig", "God", "Utmärkt"],
    temp: ["Kallt", "Milt", "Varmt", "Hett"],
    uv: ["Låg", "Måttlig", "Hög", "Mycket hög"],
  },
  da: {
    wind: ["Vindstille", "Svag vind", "Frisk vind", "Kraftig vind"],
    humidity: ["Tør", "Behagelig", "Fugtig", "Lummer"],
    dew: ["Tør luft", "Behagelig luft", "Fugtig luft", "Lummer luft"],
    pressure: ["Under normalen", "Stabil", "Over normalen", "Højtryk"],
    cloud: ["Klart", "Let skyet", "Skyet", "Overskyet"],
    visibility: ["Dårlig", "Moderat", "God", "Fremragende"],
    temp: ["Koldt", "Mildt", "Varmt", "Hedt"],
    uv: ["Lav", "Moderat", "Høj", "Meget høj"],
  },
  fi: {
    wind: ["Tyyni", "Heikko tuuli", "Tuulista", "Kova tuuli"],
    humidity: ["Kuiva", "Mukava", "Kostea", "Tunkkainen"],
    dew: ["Kuiva ilma", "Mukava ilma", "Kostea ilma", "Tunkkainen ilma"],
    pressure: ["Alle keskiarvon", "Vakaa", "Yli keskiarvon", "Korkeapaine"],
    cloud: ["Selkeää", "Puolipilvistä", "Pilvistä", "Täysin pilvistä"],
    visibility: ["Huono", "Kohtalainen", "Hyvä", "Erinomainen"],
    temp: ["Kylmä", "Leuto", "Lämmin", "Kuuma"],
    uv: ["Matala", "Kohtalainen", "Korkea", "Hyvin korkea"],
  },
  nb: {
    wind: ["Vindstille", "Svak vind", "Frisk bris", "Sterk vind"],
    humidity: ["Tørt", "Behagelig", "Fuktig", "Klamt"],
    dew: ["Tørr luft", "Behagelig luft", "Fuktig luft", "Klam luft"],
    pressure: ["Under normalt", "Stabilt", "Over normalt", "Høytrykk"],
    cloud: ["Klart", "Delvis skyet", "Skyet", "Overskyet"],
    visibility: ["Dårlig", "Moderat", "God", "Utmerket"],
    temp: ["Kaldt", "Mildt", "Varmt", "Hett"],
    uv: ["Lav", "Moderat", "Høy", "Svært høy"],
  },
  bg: {
    wind: ["Тихо", "Слаб вятър", "Умерен вятър", "Силен вятър"],
    humidity: ["Сухо", "Комфортно", "Влажно", "Задушно"],
    dew: ["Сух въздух", "Приятен въздух", "Влажен въздух", "Задушен въздух"],
    pressure: ["Под средното", "Стабилно", "Над средното", "Високо налягане"],
    cloud: ["Ясно", "Разкъсана облачност", "Облачно", "Плътна облачност"],
    visibility: ["Слаба", "Умерена", "Добра", "Отлична"],
    temp: ["Студено", "Меко", "Топло", "Горещо"],
    uv: ["Нисък", "Умерен", "Висок", "Много висок"],
  },
  hr: {
    wind: ["Bez vjetra", "Slab vjetar", "Umjeren vjetar", "Jak vjetar"],
    humidity: ["Suho", "Ugodno", "Vlažno", "Sparno"],
    dew: ["Suh zrak", "Ugodan zrak", "Vlažan zrak", "Sparan zrak"],
    pressure: ["Ispod prosjeka", "Stabilan", "Iznad prosjeka", "Visok tlak"],
    cloud: ["Vedro", "Djelomično oblačno", "Oblačno", "Potpuno oblačno"],
    visibility: ["Loša", "Osrednja", "Dobra", "Odlična"],
    temp: ["Hladno", "Blago", "Toplo", "Vruće"],
    uv: ["Nizak", "Umjeren", "Visok", "Vrlo visok"],
  },
  sl: {
    wind: ["Brezvetrje", "Šibak veter", "Vetrovno", "Močan veter"],
    humidity: ["Suho", "Prijetno", "Vlažno", "Soparno"],
    dew: ["Suh zrak", "Prijeten zrak", "Vlažen zrak", "Soparen zrak"],
    pressure: ["Podpovprečen", "Stabilen", "Nadpovprečen", "Visok tlak"],
    cloud: ["Jasno", "Delno oblačno", "Oblačno", "Pretežno oblačno"],
    visibility: ["Slaba", "Zmerna", "Dobra", "Odlična"],
    temp: ["Mrzlo", "Milo", "Toplo", "Vroče"],
    uv: ["Nizek", "Zmeren", "Visok", "Zelo visok"],
  },
  lt: {
    wind: ["Štilis", "Silpnas vėjas", "Vidutinis vėjas", "Stiprus vėjas"],
    humidity: ["Sausa", "Komfortiška", "Drėgna", "Tvanku"],
    dew: ["Sausas oras", "Komfortiškas oras", "Drėgnas oras", "Tvankus oras"],
    pressure: ["Žemesnis", "Stabilus", "Aukštesnis", "Aukštas slėgis"],
    cloud: ["Giedra", "Mažai debesuota", "Debesuota", "Apsiniaukę"],
    visibility: ["Prasta", "Vidutinė", "Gera", "Puiki"],
    temp: ["Šalta", "Vėsu", "Šilta", "Karšta"],
    uv: ["Žemas", "Vidutinis", "Aukštas", "Labai aukštas"],
  },
  lv: {
    wind: ["Bezvējš", "Vājš vējš", "Svaigs vējš", "Stiprs vējš"],
    humidity: ["Sauss", "Komfortabls", "Mitrs", "Smacīgs"],
    dew: ["Sauss gaiss", "Patīkams gaiss", "Mitrs gaiss", "Smacīgs gaiss"],
    pressure: ["Zem normas", "Stabils", "Virs normas", "Augsts spiediens"],
    cloud: ["Skaidrs", "Daļēji mākoņains", "Mākoņains", "Apmācies"],
    visibility: ["Slikta", "Vidēja", "Laba", "Teicama"],
    temp: ["Auksts", "Mērens", "Silts", "Karsts"],
    uv: ["Zems", "Mērens", "Augsts", "Ļoti augsts"],
  },
  et: {
    wind: ["Tüüne", "Nõrk tuul", "Tuuline", "Tugev tuul"],
    humidity: ["Kuiv", "Mugav", "Niiske", "Lämbe"],
    dew: ["Kuiv õhk", "Mugav õhk", "Niiske õhk", "Lämbe õhk"],
    pressure: ["Alla keskmise", "Ühtlane", "Üle keskmise", "Kõrgrõhk"],
    cloud: ["Selge", "Vahelduv pilvisus", "Pilvine", "Täispilves"],
    visibility: ["Halb", "Keskmine", "Hea", "Suurepärane"],
    temp: ["Külm", "Mahe", "Soe", "Kuum"],
    uv: ["Madal", "Keskmine", "Kõrge", "Väga kõrge"],
  },
  ca: {
    wind: ["Calma", "Vent fluix", "Ventós", "Vent fort"],
    humidity: ["Sec", "Confortable", "Humit", "Xafogós"],
    dew: ["Aire sec", "Aire confortable", "Aire humit", "Aire xafogós"],
    pressure: ["Sota la mitjana", "Estable", "Sobre la mitjana", "Alta pressió"],
    cloud: ["Serè", "Poc ennuvolat", "Ennuvolat", "Cobert"],
    visibility: ["Dolenta", "Moderada", "Bona", "Excel·lent"],
    temp: ["Fred", "Suau", "Càlid", "Calorós"],
    uv: ["Baix", "Moderat", "Alt", "Molt alt"],
  },
  is: {
    wind: ["Logn", "Andvari", "Hvasst", "Rok"],
    humidity: ["Þurrt", "Þægilegt", "Rakt", "Mollulegt"],
    dew: ["Þurrt loft", "Þægilegt loft", "Rakt loft", "Mollulegt loft"],
    pressure: ["Undir meðallagi", "Stöðugt", "Yfir meðallagi", "Háþrýstingur"],
    cloud: ["Heiðskírt", "Léttskýjað", "Skýjað", "Alskýjað"],
    visibility: ["Lélegt", "Sæmilegt", "Gott", "Frábært"],
    temp: ["Kalt", "Milt", "Hlýtt", "Heitt"],
    uv: ["Lágt", "Miðlungs", "Hátt", "Mjög hátt"],
  },
  tr: {
    wind: ["Sakin", "Hafif Rüzgâr", "Esintili", "Kuvvetli Rüzgâr"],
    humidity: ["Kuru", "Konforlu", "Nemli", "Bunaltıcı"],
    dew: ["Kuru Hava", "Konforlu Hava", "Nemli Hava", "Bunaltıcı Hava"],
    pressure: ["Ortalamanın Altında", "Sabit", "Ortalamanın Üstünde", "Yüksek Basınç"],
    cloud: ["Açık", "Parçalı Bulutlu", "Bulutlu", "Kapalı"],
    visibility: ["Zayıf", "Orta", "İyi", "Mükemmel"],
    temp: ["Soğuk", "Ilıman", "Sıcak", "Çok Sıcak"],
    uv: ["Düşük", "Orta", "Yüksek", "Çok Yüksek"],
  },
  ar: {
    wind: ["هادئة", "رياح خفيفة", "رياح نشطة", "رياح قوية"],
    humidity: ["جاف", "معتدل", "رطب", "شديد الرطوبة"],
    dew: ["هواء جاف", "هواء معتدل", "هواء رطب", "هواء شديد الرطوبة"],
    pressure: ["دون المتوسط", "مستقر", "فوق المتوسط", "ضغط مرتفع"],
    cloud: ["صافٍ", "غائم جزئيًا", "غائم", "ملبّد بالغيوم"],
    visibility: ["ضعيفة", "متوسطة", "جيدة", "ممتازة"],
    temp: ["بارد", "معتدل", "دافئ", "حار"],
    uv: ["منخفض", "متوسط", "مرتفع", "مرتفع جدًا"],
  },
  fa: {
    wind: ["آرام", "باد ملایم", "نسیم", "باد شدید"],
    humidity: ["خشک", "مطبوع", "مرطوب", "شرجی"],
    dew: ["هوای خشک", "هوای مطبوع", "هوای مرطوب", "هوای شرجی"],
    pressure: ["زیر میانگین", "پایدار", "بالای میانگین", "فشار زیاد"],
    cloud: ["صاف", "نیمه‌ابری", "ابری", "تمام‌ابری"],
    visibility: ["ضعیف", "متوسط", "خوب", "عالی"],
    temp: ["سرد", "معتدل", "گرم", "داغ"],
    uv: ["کم", "متوسط", "زیاد", "بسیار زیاد"],
  },
  ja: {
    wind: ["静穏", "弱い風", "やや強い風", "強い風"],
    humidity: ["乾燥", "快適", "多湿", "蒸し暑い"],
    dew: ["乾いた空気", "快適な空気", "湿った空気", "蒸し暑い空気"],
    pressure: ["平年より低い", "平年並み", "平年より高い", "高気圧"],
    cloud: ["快晴", "晴れ", "くもり", "本曇り"],
    visibility: ["不良", "やや不良", "良好", "非常に良好"],
    temp: ["寒い", "穏やか", "暖かい", "暑い"],
    uv: ["弱い", "中程度", "強い", "非常に強い"],
  },
  zh: {
    wind: ["无风", "微风", "清风", "大风"],
    humidity: ["干燥", "舒适", "潮湿", "闷湿"],
    dew: ["空气干燥", "空气舒适", "空气潮湿", "空气闷湿"],
    pressure: ["偏低", "平稳", "偏高", "高压"],
    cloud: ["晴", "少云", "多云", "阴"],
    visibility: ["较差", "一般", "良好", "极佳"],
    temp: ["寒冷", "温和", "温暖", "炎热"],
    uv: ["弱", "中等", "强", "很强"],
  },
  ko: {
    wind: ["고요", "약한 바람", "다소 강한 바람", "강한 바람"],
    humidity: ["건조", "쾌적", "다습", "무더움"],
    dew: ["건조한 공기", "쾌적한 공기", "다습한 공기", "후텁지근한 공기"],
    pressure: ["평년 이하", "보통", "평년 이상", "고기압"],
    cloud: ["맑음", "구름 조금", "구름 많음", "흐림"],
    visibility: ["나쁨", "보통", "좋음", "매우 좋음"],
    temp: ["추움", "선선함", "따뜻함", "더움"],
    uv: ["낮음", "보통", "높음", "매우 높음"],
  },
  vi: {
    wind: ["Lặng gió", "Gió nhẹ", "Gió vừa", "Gió mạnh"],
    humidity: ["Khô", "Dễ chịu", "Ẩm", "Oi bức"],
    dew: ["Không khí khô", "Không khí dễ chịu", "Không khí ẩm", "Không khí oi bức"],
    pressure: ["Dưới trung bình", "Ổn định", "Trên trung bình", "Áp cao"],
    cloud: ["Quang mây", "Ít mây", "Nhiều mây", "Âm u"],
    visibility: ["Kém", "Trung bình", "Tốt", "Rất tốt"],
    temp: ["Lạnh", "Mát", "Ấm", "Nóng"],
    uv: ["Thấp", "Trung bình", "Cao", "Rất cao"],
  },
};

/** Natural-language descriptor for a metric's band (e.g. "Light Wind"). */
export function factDescriptor(key: FactDescriptorKey, lang: string, level: FactLevel): string {
  return (FACT_DESCRIPTORS[lang] ?? FACT_DESCRIPTORS.en)[key][level];
}

// ── Air quality ─────────────────────────────────────────────────────────────
// Pollutants read "more = worse", so the scale runs good → hazardous (green→red),
// unlike the magnitude scale above. Bands are µg/m³ breakpoints per pollutant.
export type Pollutant = "pm25" | "pm10" | "ozone" | "no2" | "so2" | "co" | "dust";
// Exportiert seit v1.33.77: air-load rechnet die Messwerte auf eine GEMEINSAME Achse um und
// braucht dafuer genau diese Grenzen. Eine zweite Kopie waere die Stelle, an der PM10 auf der
// Kachel "hoch" und auf dem Balken "maessig" stuende.
export const POLLUTANT_BANDS: Record<Pollutant, [number, number, number]> = {
  pm25: [10, 25, 50],
  pm10: [20, 50, 100],
  ozone: [60, 120, 180],
  no2: [40, 90, 150],
  so2: [20, 80, 250],
  co: [4000, 10000, 30000],
  dust: [25, 75, 200], // Saharan/desert dust (µg/m³) — coarse particulate, PM10-like banding.
};
export function pollutantLevel(p: Pollutant, v: number): FactLevel {
  const [a, b, c] = POLLUTANT_BANDS[p];
  return v < a ? 0 : v < b ? 1 : v < c ? 2 : 3;
}

// Air-quality band ramp — drawn from the app's shared ACCENTS palette (good →
// very-high) so the AQI/pollutant cards speak the SAME colour language as the
// AQI marker (units AQI_COLORS), the Pollen risk ramp, and the rest of the app.
export const AQ_COLORS: readonly [string, string, string, string] = [ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad];

const AQ_LABELS: Record<string, readonly [string, string, string, string]> = {
  en: ["Good", "Moderate", "High", "Very high"],
  de: ["Gut", "Mäßig", "Hoch", "Sehr hoch"],
  es: ["Buena", "Moderada", "Alta", "Muy alta"],
  fr: ["Bonne", "Modérée", "Élevée", "Très élevée"],
  it: ["Buona", "Moderata", "Alta", "Molto alta"],
  pt: ["Boa", "Moderada", "Alta", "Muito alta"],
  nl: ["Goed", "Matig", "Hoog", "Zeer hoog"],
  pl: ["Dobra", "Umiarkowana", "Wysoka", "Bardzo wysoka"],
  ru: ["Хорошее", "Умеренное", "Высокое", "Очень высокое"],
  uk: ["Добра", "Помірна", "Висока", "Дуже висока"],
  ro: ["Bună", "Moderată", "Ridicată", "Foarte ridicată"],
  el: ["Καλή", "Μέτρια", "Υψηλή", "Πολύ υψηλή"],
  cs: ["Dobrá", "Střední", "Vysoká", "Velmi vysoká"],
  sk: ["Dobrá", "Mierna", "Vysoká", "Veľmi vysoká"],
  hu: ["Jó", "Mérsékelt", "Magas", "Nagyon magas"],
  sv: ["God", "Måttlig", "Hög", "Mycket hög"],
  da: ["God", "Moderat", "Høj", "Meget høj"],
  fi: ["Hyvä", "Kohtalainen", "Korkea", "Hyvin korkea"],
  nb: ["God", "Moderat", "Høy", "Svært høy"],
  bg: ["Добро", "Умерено", "Високо", "Много високо"],
  hr: ["Dobra", "Umjerena", "Visoka", "Vrlo visoka"],
  sl: ["Dobra", "Zmerna", "Visoka", "Zelo visoka"],
  lt: ["Gera", "Vidutinė", "Aukšta", "Labai aukšta"],
  lv: ["Laba", "Vidēja", "Augsts", "Ļoti augsts"],
  et: ["Hea", "Keskmine", "Kõrge", "Väga kõrge"],
  ca: ["Bona", "Moderada", "Alta", "Molt alta"],
  is: ["Gott", "Miðlungs", "Hátt", "Mjög hátt"],
  tr: ["İyi", "Orta", "Yüksek", "Çok Yüksek"],
  ar: ["جيدة", "متوسطة", "مرتفعة", "مرتفعة جدًا"],
  fa: ["خوب", "متوسط", "زیاد", "بسیار زیاد"],
  ja: ["良好", "並", "高い", "非常に高い"],
  zh: ["优", "中等", "高", "很高"],
  ko: ["좋음", "보통", "나쁨", "매우 나쁨"],
  vi: ["Tốt", "Trung bình", "Cao", "Rất cao"],
};
export function aqLevelLabel(lang: string, level: FactLevel): string {
  return (AQ_LABELS[lang] ?? AQ_LABELS.en)[level];
}

/** True when `lang` has its OWN (non-English-fallback) qualitative-label tables.
 *  Guards the "every app language is localized" invariant (see fact-levels.test). */
export function factLocaleCovered(lang: string): boolean {
  return lang in FACT_DESCRIPTORS && lang in LEVEL_LABELS && lang in AQ_LABELS;
}
