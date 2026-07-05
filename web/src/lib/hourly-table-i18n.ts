// Self-contained strings for the detailed hourly table's few NEW labels (the export button
// and the two column headers that have no existing key). Every other column reuses the app's
// central i18n via t() ("m.wind", "m.humidity", "lbl.feelsLike", "chart.precip", …). Kept as a
// local Record with an English fallback so a missing locale degrades gracefully instead of
// breaking the coverage test — mirrors the pattern used elsewhere for feature-scoped strings.

export interface HourlyTableStrings {
  exportCsv: string; // download-button label + tooltip
  time: string;      // time column
  temp: string;      // temperature column
  rainChance: string; // precipitation-probability column
}

const EN: HourlyTableStrings = {
  exportCsv: "Export as CSV", time: "Time", temp: "Temperature", rainChance: "Chance of rain",
};

const HT: Record<string, HourlyTableStrings> = {
  en: EN,
  de: { exportCsv: "Als CSV exportieren", time: "Uhrzeit", temp: "Temperatur", rainChance: "Regenwahrscheinlichkeit" },
  fr: { exportCsv: "Exporter en CSV", time: "Heure", temp: "Température", rainChance: "Probabilité de pluie" },
  es: { exportCsv: "Exportar a CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilidad de lluvia" },
  it: { exportCsv: "Esporta in CSV", time: "Ora", temp: "Temperatura", rainChance: "Probabilità di pioggia" },
  pt: { exportCsv: "Exportar para CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilidade de chuva" },
  nl: { exportCsv: "Exporteren als CSV", time: "Tijd", temp: "Temperatuur", rainChance: "Kans op regen" },
  pl: { exportCsv: "Eksportuj do CSV", time: "Godzina", temp: "Temperatura", rainChance: "Szansa na deszcz" },
  ru: { exportCsv: "Экспорт в CSV", time: "Время", temp: "Температура", rainChance: "Вероятность дождя" },
  uk: { exportCsv: "Експорт у CSV", time: "Час", temp: "Температура", rainChance: "Ймовірність дощу" },
  ro: { exportCsv: "Exportă în CSV", time: "Oră", temp: "Temperatură", rainChance: "Probabilitate de ploaie" },
  el: { exportCsv: "Εξαγωγή σε CSV", time: "Ώρα", temp: "Θερμοκρασία", rainChance: "Πιθανότητα βροχής" },
  cs: { exportCsv: "Exportovat do CSV", time: "Čas", temp: "Teplota", rainChance: "Pravděpodobnost deště" },
  sk: { exportCsv: "Exportovať do CSV", time: "Čas", temp: "Teplota", rainChance: "Pravdepodobnosť dažďa" },
  hu: { exportCsv: "Exportálás CSV-be", time: "Idő", temp: "Hőmérséklet", rainChance: "Eső esélye" },
  sv: { exportCsv: "Exportera som CSV", time: "Tid", temp: "Temperatur", rainChance: "Risk för regn" },
  da: { exportCsv: "Eksportér som CSV", time: "Tid", temp: "Temperatur", rainChance: "Regnsandsynlighed" },
  fi: { exportCsv: "Vie CSV-muodossa", time: "Aika", temp: "Lämpötila", rainChance: "Sateen todennäköisyys" },
  nb: { exportCsv: "Eksporter som CSV", time: "Tid", temp: "Temperatur", rainChance: "Sjanse for regn" },
  bg: { exportCsv: "Експорт в CSV", time: "Час", temp: "Температура", rainChance: "Вероятност за дъжд" },
  hr: { exportCsv: "Izvezi u CSV", time: "Vrijeme", temp: "Temperatura", rainChance: "Vjerojatnost kiše" },
  sl: { exportCsv: "Izvozi v CSV", time: "Čas", temp: "Temperatura", rainChance: "Verjetnost dežja" },
  lt: { exportCsv: "Eksportuoti į CSV", time: "Laikas", temp: "Temperatūra", rainChance: "Lietaus tikimybė" },
  lv: { exportCsv: "Eksportēt uz CSV", time: "Laiks", temp: "Temperatūra", rainChance: "Lietus varbūtība" },
  et: { exportCsv: "Ekspordi CSV-sse", time: "Aeg", temp: "Temperatuur", rainChance: "Vihma tõenäosus" },
  ca: { exportCsv: "Exporta a CSV", time: "Hora", temp: "Temperatura", rainChance: "Probabilitat de pluja" },
  is: { exportCsv: "Flytja út sem CSV", time: "Tími", temp: "Hitastig", rainChance: "Líkur á rigningu" },
  tr: { exportCsv: "CSV olarak dışa aktar", time: "Saat", temp: "Sıcaklık", rainChance: "Yağış olasılığı" },
  ar: { exportCsv: "تصدير إلى CSV", time: "الوقت", temp: "درجة الحرارة", rainChance: "احتمال هطول المطر" },
  fa: { exportCsv: "خروجی CSV", time: "زمان", temp: "دما", rainChance: "احتمال باران" },
  ja: { exportCsv: "CSVでエクスポート", time: "時刻", temp: "気温", rainChance: "降水確率" },
  zh: { exportCsv: "导出为 CSV", time: "时间", temp: "温度", rainChance: "降雨概率" },
  ko: { exportCsv: "CSV로 내보내기", time: "시간", temp: "기온", rainChance: "강수 확률" },
  vi: { exportCsv: "Xuất ra CSV", time: "Giờ", temp: "Nhiệt độ", rainChance: "Khả năng mưa" },
};

export function hourlyTableStrings(code: string): HourlyTableStrings {
  return HT[code] ?? HT[code.replace(/-.*/, "")] ?? EN;
}
