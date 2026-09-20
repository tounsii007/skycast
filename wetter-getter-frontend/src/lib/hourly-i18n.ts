// Section titles for the "Stündlich & Minuten" view, localized for all 15 app locales.
// Metric labels (wind, humidity, UV, …) are reused from the central dict — only the handful
// of view-specific headings live here, so translations stay lean and professional.
export interface HourlyStrings {
  title: string;   // page H1
  sub: string;     // page subtitle / meta description
  minutes: string; // minutely nowcast section
  minutesSub: string;
  hours: string;   // hourly section
  hoursSub: string;
  trends: string;  // charts heading
  details: string; // full table heading
  dry: string;     // "no rain" note for the minutely strip
  colTemp: string; // table-header tooltip: temperature column
  colTime: string; // table-header tooltip: time-of-day column
}

const EN: HourlyStrings = {
  title: "Hourly & minute forecast",
  sub: "Minute by minute and hour by hour — every weather detail at a glance.",
  minutes: "Minute precision", minutesSub: "Next 2 hours",
  hours: "Hour by hour", hoursSub: "Next 48 hours",
  trends: "Trends", details: "All values", dry: "No rain expected in the next 2 hours.",
  colTemp: "Temperature", colTime: "Time",
};

export const HOURLY_I18N: Record<string, HourlyStrings> = {
  de: {
    title: "Stündlich & Minutengenau",
    sub: "Minute für Minute und Stunde für Stunde – alle Wetterdaten im Detail.",
    minutes: "Minutengenau", minutesSub: "Nächste 2 Stunden",
    hours: "Stunde für Stunde", hoursSub: "Nächste 48 Stunden",
    trends: "Verläufe", details: "Alle Werte", dry: "In den nächsten 2 Stunden bleibt es trocken.",
    colTemp: "Temperatur", colTime: "Uhrzeit",
  },
  en: EN,
  "en-us": EN,
  fr: {
    title: "Prévisions horaires et minute par minute",
    sub: "Minute par minute et heure par heure — toutes les données météo en détail.",
    minutes: "À la minute", minutesSub: "2 prochaines heures",
    hours: "Heure par heure", hoursSub: "48 prochaines heures",
    trends: "Tendances", details: "Toutes les valeurs", dry: "Pas de pluie prévue dans les 2 prochaines heures.",
    colTemp: "Température", colTime: "Heure",
  },
  es: {
    title: "Pronóstico por horas y minutos",
    sub: "Minuto a minuto y hora a hora: todos los datos meteorológicos en detalle.",
    minutes: "Al minuto", minutesSub: "Próximas 2 horas",
    hours: "Hora a hora", hoursSub: "Próximas 48 horas",
    trends: "Tendencias", details: "Todos los valores", dry: "No se espera lluvia en las próximas 2 horas.",
    colTemp: "Temperatura", colTime: "Hora",
  },
  it: {
    title: "Previsioni ora per ora e al minuto",
    sub: "Minuto per minuto e ora per ora: tutti i dati meteo nel dettaglio.",
    minutes: "Al minuto", minutesSub: "Prossime 2 ore",
    hours: "Ora per ora", hoursSub: "Prossime 48 ore",
    trends: "Andamento", details: "Tutti i valori", dry: "Nessuna pioggia prevista nelle prossime 2 ore.",
    colTemp: "Temperatura", colTime: "Ora",
  },
  nl: {
    title: "Uur- en minuutverwachting",
    sub: "Minuut voor minuut en uur voor uur — alle weergegevens in detail.",
    minutes: "Per minuut", minutesSub: "Komende 2 uur",
    hours: "Uur voor uur", hoursSub: "Komende 48 uur",
    trends: "Verloop", details: "Alle waarden", dry: "Komende 2 uur blijft het droog.",
    colTemp: "Temperatuur", colTime: "Tijd",
  },
  pt: {
    title: "Previsão hora a hora e ao minuto",
    sub: "Minuto a minuto e hora a hora — todos os dados meteorológicos em detalhe.",
    minutes: "Ao minuto", minutesSub: "Próximas 2 horas",
    hours: "Hora a hora", hoursSub: "Próximas 48 horas",
    trends: "Tendências", details: "Todos os valores", dry: "Sem chuva prevista nas próximas 2 horas.",
    colTemp: "Temperatura", colTime: "Hora",
  },
  tr: {
    title: "Saatlik ve dakikalık tahmin",
    sub: "Dakika dakika ve saat saat — tüm hava durumu verileri ayrıntılı.",
    minutes: "Dakikalık", minutesSub: "Önümüzdeki 2 saat",
    hours: "Saat saat", hoursSub: "Önümüzdeki 48 saat",
    trends: "Seyir", details: "Tüm değerler", dry: "Önümüzdeki 2 saat yağış beklenmiyor.",
    colTemp: "Sıcaklık", colTime: "Saat",
  },
  ru: {
    title: "Прогноз по часам и минутам",
    sub: "Минута за минутой и час за часом — все данные о погоде в деталях.",
    minutes: "По минутам", minutesSub: "Ближайшие 2 часа",
    hours: "Час за часом", hoursSub: "Ближайшие 48 часов",
    trends: "Динамика", details: "Все значения", dry: "В ближайшие 2 часа осадков не ожидается.",
    colTemp: "Температура", colTime: "Время",
  },
  el: {
    title: "Πρόγνωση ανά ώρα και λεπτό",
    sub: "Λεπτό προς λεπτό και ώρα προς ώρα — όλα τα καιρικά δεδομένα αναλυτικά.",
    minutes: "Ανά λεπτό", minutesSub: "Επόμενες 2 ώρες",
    hours: "Ώρα προς ώρα", hoursSub: "Επόμενες 48 ώρες",
    trends: "Εξέλιξη", details: "Όλες οι τιμές", dry: "Δεν αναμένεται βροχή τις επόμενες 2 ώρες.",
    colTemp: "Θερμοκρασία", colTime: "Ώρα",
  },
  sv: {
    title: "Prognos per timme och minut",
    sub: "Minut för minut och timme för timme — alla väderdata i detalj.",
    minutes: "Minutprecision", minutesSub: "Kommande 2 timmar",
    hours: "Timme för timme", hoursSub: "Kommande 48 timmar",
    trends: "Utveckling", details: "Alla värden", dry: "Inget regn väntas de närmaste 2 timmarna.",
    colTemp: "Temperatur", colTime: "Tid",
  },
  nb: {
    title: "Værvarsel time for time og minutt for minutt",
    sub: "Minutt for minutt og time for time — alle værdata i detalj.",
    minutes: "Minutt for minutt", minutesSub: "Neste 2 timer",
    hours: "Time for time", hoursSub: "Neste 48 timer",
    trends: "Utvikling", details: "Alle verdier", dry: "Ingen nedbør ventet de neste 2 timene.",
    colTemp: "Temperatur", colTime: "Tid",
  },
  fi: {
    title: "Sää tunneittain ja minuutilleen",
    sub: "Minuutti minuutilta ja tunti tunnilta — kaikki säätiedot yksityiskohtaisesti.",
    minutes: "Minuutilleen", minutesSub: "Seuraavat 2 tuntia",
    hours: "Tunti tunnilta", hoursSub: "Seuraavat 48 tuntia",
    trends: "Kehitys", details: "Kaikki arvot", dry: "Seuraavan 2 tunnin aikana ei odoteta sadetta.",
    colTemp: "Lämpötila", colTime: "Aika",
  },
  pl: {
    title: "Prognoza godzinowa i co do minuty",
    sub: "Minuta po minucie i godzina po godzinie — wszystkie dane pogodowe w szczegółach.",
    minutes: "Co do minuty", minutesSub: "Najbliższe 2 godziny",
    hours: "Godzina po godzinie", hoursSub: "Najbliższe 48 godzin",
    trends: "Przebieg", details: "Wszystkie wartości", dry: "W ciągu najbliższych 2 godzin nie przewiduje się opadów.",
    colTemp: "Temperatura", colTime: "Godzina",
  },
};

export function hourlyStrings(locale: string): HourlyStrings {
  return HOURLY_I18N[locale] ?? EN;
}

// ── Live minute-by-minute nowcast strings (client-side, ticking headline) ──────────────
export interface HourlyLiveStrings {
  badge: string;      // "LIVE" pill
  badgeHint: string;  // tooltip on the LIVE pill
  rainingNow: string; // headline while it is raining
  dryNow: string;     // headline while dry
  startsIn: string;   // prefix before a minutes countdown until rain begins
  stopsIn: string;    // prefix before a minutes countdown until rain ends
  min: string;        // short "minutes" unit
  rate: string;       // intensity unit, mm per hour
  chance: string;     // precipitation probability label
}

const LIVE_EN: HourlyLiveStrings = {
  badge: "LIVE", badgeHint: "Updates automatically in real time",
  rainingNow: "Raining now", dryNow: "Currently dry",
  startsIn: "Rain in", stopsIn: "Rain stops in", min: "min", rate: "mm/h", chance: "Chance of rain",
};

export const HOURLY_LIVE_I18N: Record<string, HourlyLiveStrings> = {
  de: { badge: "LIVE", badgeHint: "Aktualisiert sich automatisch in Echtzeit", rainingNow: "Es regnet gerade", dryNow: "Aktuell kein Regen", startsIn: "Regen in", stopsIn: "Regen endet in", min: "Min.", rate: "mm/h", chance: "Regenwahrscheinlichkeit" },
  en: LIVE_EN,
  "en-us": LIVE_EN,
  fr: { badge: "EN DIRECT", badgeHint: "Mise à jour automatique en temps réel", rainingNow: "Il pleut actuellement", dryNow: "Actuellement sec", startsIn: "Pluie dans", stopsIn: "Fin de la pluie dans", min: "min", rate: "mm/h", chance: "Probabilité de pluie" },
  es: { badge: "EN VIVO", badgeHint: "Se actualiza automáticamente en tiempo real", rainingNow: "Está lloviendo", dryNow: "Ahora sin lluvia", startsIn: "Lluvia en", stopsIn: "La lluvia termina en", min: "min", rate: "mm/h", chance: "Probabilidad de lluvia" },
  it: { badge: "LIVE", badgeHint: "Si aggiorna automaticamente in tempo reale", rainingNow: "Sta piovendo", dryNow: "Ora asciutto", startsIn: "Pioggia tra", stopsIn: "La pioggia finisce tra", min: "min", rate: "mm/h", chance: "Probabilità di pioggia" },
  nl: { badge: "LIVE", badgeHint: "Wordt automatisch in realtime bijgewerkt", rainingNow: "Het regent nu", dryNow: "Nu droog", startsIn: "Regen over", stopsIn: "Regen stopt over", min: "min", rate: "mm/u", chance: "Kans op regen" },
  pt: { badge: "AO VIVO", badgeHint: "Atualiza automaticamente em tempo real", rainingNow: "A chover agora", dryNow: "Sem chuva agora", startsIn: "Chuva em", stopsIn: "A chuva para em", min: "min", rate: "mm/h", chance: "Probabilidade de chuva" },
  tr: { badge: "CANLI", badgeHint: "Gerçek zamanlı olarak otomatik güncellenir", rainingNow: "Şu an yağmur yağıyor", dryNow: "Şu an yağış yok", startsIn: "Yağmura", stopsIn: "Yağmurun bitişine", min: "dk", rate: "mm/sa", chance: "Yağış olasılığı" },
  ru: { badge: "ОНЛАЙН", badgeHint: "Обновляется автоматически в реальном времени", rainingNow: "Сейчас идёт дождь", dryNow: "Сейчас без осадков", startsIn: "Дождь через", stopsIn: "Дождь закончится через", min: "мин", rate: "мм/ч", chance: "Вероятность дождя" },
  el: { badge: "ΖΩΝΤΑΝΑ", badgeHint: "Ενημερώνεται αυτόματα σε πραγματικό χρόνο", rainingNow: "Βρέχει τώρα", dryNow: "Χωρίς βροχή τώρα", startsIn: "Βροχή σε", stopsIn: "Η βροχή σταματά σε", min: "λεπτά", rate: "mm/ώ", chance: "Πιθανότητα βροχής" },
  sv: { badge: "LIVE", badgeHint: "Uppdateras automatiskt i realtid", rainingNow: "Det regnar nu", dryNow: "Uppehåll just nu", startsIn: "Regn om", stopsIn: "Regnet slutar om", min: "min", rate: "mm/h", chance: "Risk för regn" },
  nb: { badge: "DIREKTE", badgeHint: "Oppdateres automatisk i sanntid", rainingNow: "Det regner nå", dryNow: "Oppholdsvær nå", startsIn: "Regn om", stopsIn: "Regnet slutter om", min: "min", rate: "mm/t", chance: "Sjanse for regn" },
  fi: { badge: "LIVE", badgeHint: "Päivittyy automaattisesti reaaliajassa", rainingNow: "Sataa nyt", dryNow: "Poutaa nyt", startsIn: "Sadetta", stopsIn: "Sade loppuu", min: "min", rate: "mm/h", chance: "Sateen todennäköisyys" },
  pl: { badge: "NA ŻYWO", badgeHint: "Aktualizuje się automatycznie w czasie rzeczywistym", rainingNow: "Teraz pada", dryNow: "Teraz bez opadów", startsIn: "Deszcz za", stopsIn: "Deszcz ustanie za", min: "min", rate: "mm/h", chance: "Szansa na deszcz" },
};

export function hourlyLive(locale: string): HourlyLiveStrings {
  return HOURLY_LIVE_I18N[locale] ?? LIVE_EN;
}
