// Self-contained strings for the detailed hourly table's few NEW labels (the export button,
// the two column headers that have no existing key, and the show-more/less toggle). Every
// other column reuses the app's central i18n via t() ("m.wind", "m.humidity", "lbl.feelsLike",
// "chart.precip", …). Kept as a local Record with an English fallback so a missing locale
// degrades gracefully instead of breaking the coverage test — mirrors the pattern used
// elsewhere for feature-scoped strings.

export interface HourlyTableStrings {
  exportCsv: string; // download-button label + tooltip
  time: string;      // time column
  temp: string;      // temperature column
  rainChance: string; // precipitation-probability column
  showMore: string;   // reveal the rest of the 48-hour table (past the first 24h)
  showLess: string;   // collapse back to the first 24 hours
}

const EN: HourlyTableStrings = {
  exportCsv: "Export as CSV", time: "Time", temp: "Temperature", rainChance: "Chance of rain",
  showMore: "Show more", showLess: "Show less",
};

const HT: Record<string, HourlyTableStrings> = {
  en: EN,
  de: { exportCsv: "Als CSV exportieren", time: "Uhrzeit", temp: "Temperatur", rainChance: "Regenwahrscheinlichkeit", showMore: "Weiter anzeigen", showLess: "Weniger anzeigen" },
  fr: { exportCsv: "Exporter en CSV", time: "Heure", temp: "Température", rainChance: "Probabilité de pluie", showMore: "Afficher plus", showLess: "Afficher moins" },
  es: { exportCsv: "Exportar a CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilidad de lluvia", showMore: "Mostrar más", showLess: "Mostrar menos" },
  it: { exportCsv: "Esporta in CSV", time: "Ora", temp: "Temperatura", rainChance: "Probabilità di pioggia", showMore: "Mostra altro", showLess: "Mostra meno" },
  pt: { exportCsv: "Exportar para CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilidade de chuva", showMore: "Mostrar mais", showLess: "Mostrar menos" },
  nl: { exportCsv: "Exporteren als CSV", time: "Tijd", temp: "Temperatuur", rainChance: "Kans op regen", showMore: "Meer tonen", showLess: "Minder tonen" },
  pl: { exportCsv: "Eksportuj do CSV", time: "Godzina", temp: "Temperatura", rainChance: "Szansa na deszcz", showMore: "Pokaż więcej", showLess: "Pokaż mniej" },
  ru: { exportCsv: "Экспорт в CSV", time: "Время", temp: "Температура", rainChance: "Вероятность дождя", showMore: "Показать больше", showLess: "Показать меньше" },
  uk: { exportCsv: "Експорт у CSV", time: "Час", temp: "Температура", rainChance: "Ймовірність дощу", showMore: "Показати більше", showLess: "Показати менше" },
  ro: { exportCsv: "Exportă în CSV", time: "Oră", temp: "Temperatură", rainChance: "Probabilitate de ploaie", showMore: "Afișează mai mult", showLess: "Afișează mai puțin" },
  el: { exportCsv: "Εξαγωγή σε CSV", time: "Ώρα", temp: "Θερμοκρασία", rainChance: "Πιθανότητα βροχής", showMore: "Εμφάνιση περισσότερων", showLess: "Εμφάνιση λιγότερων" },
  cs: { exportCsv: "Exportovat do CSV", time: "Čas", temp: "Teplota", rainChance: "Pravděpodobnost deště", showMore: "Zobrazit více", showLess: "Zobrazit méně" },
  sk: { exportCsv: "Exportovať do CSV", time: "Čas", temp: "Teplota", rainChance: "Pravdepodobnosť dažďa", showMore: "Zobraziť viac", showLess: "Zobraziť menej" },
  hu: { exportCsv: "Exportálás CSV-be", time: "Idő", temp: "Hőmérséklet", rainChance: "Eső esélye", showMore: "Több megjelenítése", showLess: "Kevesebb megjelenítése" },
  sv: { exportCsv: "Exportera som CSV", time: "Tid", temp: "Temperatur", rainChance: "Risk för regn", showMore: "Visa mer", showLess: "Visa mindre" },
  da: { exportCsv: "Eksportér som CSV", time: "Tid", temp: "Temperatur", rainChance: "Regnsandsynlighed", showMore: "Vis mere", showLess: "Vis mindre" },
  fi: { exportCsv: "Vie CSV-muodossa", time: "Aika", temp: "Lämpötila", rainChance: "Sateen todennäköisyys", showMore: "Näytä lisää", showLess: "Näytä vähemmän" },
  nb: { exportCsv: "Eksporter som CSV", time: "Tid", temp: "Temperatur", rainChance: "Sjanse for regn", showMore: "Vis mer", showLess: "Vis mindre" },
  bg: { exportCsv: "Експорт в CSV", time: "Час", temp: "Температура", rainChance: "Вероятност за дъжд", showMore: "Показване на още", showLess: "Показване на по-малко" },
  hr: { exportCsv: "Izvezi u CSV", time: "Vrijeme", temp: "Temperatura", rainChance: "Vjerojatnost kiše", showMore: "Prikaži više", showLess: "Prikaži manje" },
  sl: { exportCsv: "Izvozi v CSV", time: "Čas", temp: "Temperatura", rainChance: "Verjetnost dežja", showMore: "Pokaži več", showLess: "Pokaži manj" },
  lt: { exportCsv: "Eksportuoti į CSV", time: "Laikas", temp: "Temperatūra", rainChance: "Lietaus tikimybė", showMore: "Rodyti daugiau", showLess: "Rodyti mažiau" },
  lv: { exportCsv: "Eksportēt uz CSV", time: "Laiks", temp: "Temperatūra", rainChance: "Lietus varbūtība", showMore: "Rādīt vairāk", showLess: "Rādīt mazāk" },
  et: { exportCsv: "Ekspordi CSV-sse", time: "Aeg", temp: "Temperatuur", rainChance: "Vihma tõenäosus", showMore: "Näita rohkem", showLess: "Näita vähem" },
  ca: { exportCsv: "Exporta a CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilitat de pluja", showMore: "Mostra més", showLess: "Mostra menys" },
  is: { exportCsv: "Flytja út sem CSV", time: "Tími", temp: "Hitastig", rainChance: "Líkur á rigningu", showMore: "Sýna meira", showLess: "Sýna minna" },
  tr: { exportCsv: "CSV olarak dışa aktar", time: "Saat", temp: "Sıcaklık", rainChance: "Yağış olasılığı", showMore: "Daha fazla göster", showLess: "Daha az göster" },
  ar: { exportCsv: "تصدير إلى CSV", time: "الوقت", temp: "درجة الحرارة", rainChance: "احتمال هطول المطر", showMore: "عرض المزيد", showLess: "عرض أقل" },
  fa: { exportCsv: "خروجی CSV", time: "زمان", temp: "دما", rainChance: "احتمال باران", showMore: "نمایش بیشتر", showLess: "نمایش کمتر" },
  ja: { exportCsv: "CSVでエクスポート", time: "時刻", temp: "気温", rainChance: "降水確率", showMore: "もっと見る", showLess: "折りたたむ" },
  zh: { exportCsv: "导出为 CSV", time: "时间", temp: "温度", rainChance: "降雨概率", showMore: "显示更多", showLess: "收起" },
  ko: { exportCsv: "CSV로 내보내기", time: "시간", temp: "기온", rainChance: "강수 확률", showMore: "더 보기", showLess: "접기" },
  vi: { exportCsv: "Xuất ra CSV", time: "Giờ", temp: "Nhiệt độ", rainChance: "Khả năng mưa", showMore: "Xem thêm", showLess: "Thu gọn" },
};

export function hourlyTableStrings(code: string): HourlyTableStrings {
  return HT[code] ?? HT[code.replace(/-.*/, "")] ?? EN;
}
