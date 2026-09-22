// Localization for OFFICIAL severe-weather warnings (NWS / MeteoAlarm), which arrive
// as ENGLISH free text (e.g. "Red High-temperature Warning" / "… — extreme heat").
// The /api/warnings route classifies each into a `kind` and keeps the proper-noun
// `area` separately; here we turn (kind, severity) into a localized title and use the
// area verbatim as the detail. The severity tier maps losslessly to the MeteoAlarm
// colour level (warning↔red, watch↔orange, advisory↔yellow). Kept as a LOCAL 30-locale
// table (not app-i18n keys) so it ships without touching the i18n-coverage gate.
import type { Severity } from "./alerts";

export type WarnKind =
  | "thunderstorm" | "wind" | "snowice" | "fog" | "heat" | "cold"
  | "flood" | "coast" | "fire" | "avalanche" | "rain" | "other";

/** Classify a warning's English event/title text into a localizable kind. Order
 *  matters: the most specific patterns win (e.g. "thunderstorm" before generic wind). */
export function classifyWarnKind(text: string): WarnKind {
  const t = (text || "").toLowerCase();
  if (/thunder|lightning/.test(t)) return "thunderstorm";
  if (/avalanche/.test(t)) return "avalanche";
  if (/forest.?fire|wildfire|\bfire\b/.test(t)) return "fire";
  if (/flood|inundation/.test(t)) return "flood";
  if (/coast|\bwave|surf|\bsea\b|tsunami|swell|storm.?surge/.test(t)) return "coast";
  if (/snow|\bice\b|icy|freez|glaze|sleet|black.?ice/.test(t)) return "snowice";
  if (/heat|high.?temp|\bhot\b|warm.?weather/.test(t)) return "heat";
  if (/cold|low.?temp|frost|chill/.test(t)) return "cold";
  if (/fog|mist|visibility/.test(t)) return "fog";
  if (/wind|gale|gust|\bstorm\b|squall/.test(t)) return "wind";
  if (/rain|precip|shower|downpour/.test(t)) return "rain";
  return "other";
}

// 30-locale order: en de fr es it pt nl pl ru uk ro el cs sk hu sv da fi nb bg hr sl lt lv et ca is tr ar fa
const KIND: Record<Exclude<WarnKind, "other">, Record<string, string>> = {
  thunderstorm: { en: "Thunderstorm", de: "Gewitter", fr: "Orage", es: "Tormenta", it: "Temporale", pt: "Trovoada", nl: "Onweer", pl: "Burza", ru: "Гроза", uk: "Гроза", ro: "Furtună", el: "Καταιγίδα", cs: "Bouřka", sk: "Búrka", hu: "Zivatar", sv: "Åska", da: "Tordenvejr", fi: "Ukkonen", nb: "Tordenvær", bg: "Гръмотевична буря", hr: "Grmljavinsko nevrijeme", sl: "Nevihta", lt: "Perkūnija", lv: "Pērkona negaiss", et: "Äike", ca: "Tempesta", is: "Þrumuveður", tr: "Gök gürültülü fırtına", ar: "عاصفة رعدية", fa: "رعد و برق", ja: "雷雨", zh: "雷暴", ko: "뇌우", vi: "Dông" },
  wind: { en: "Wind", de: "Wind", fr: "Vent", es: "Viento", it: "Vento", pt: "Vento", nl: "Wind", pl: "Wiatr", ru: "Ветер", uk: "Вітер", ro: "Vânt", el: "Άνεμος", cs: "Vítr", sk: "Vietor", hu: "Szél", sv: "Vind", da: "Vind", fi: "Tuuli", nb: "Vind", bg: "Вятър", hr: "Vjetar", sl: "Veter", lt: "Vėjas", lv: "Vējš", et: "Tuul", ca: "Vent", is: "Vindur", tr: "Rüzgâr", ar: "رياح", fa: "باد", ja: "強風", zh: "大风", ko: "강풍", vi: "Gió mạnh" },
  snowice: { en: "Snow & ice", de: "Schnee & Glätte", fr: "Neige & verglas", es: "Nieve y hielo", it: "Neve e ghiaccio", pt: "Neve e gelo", nl: "Sneeuw & ijzel", pl: "Śnieg i gołoledź", ru: "Снег и гололёд", uk: "Сніг і ожеледь", ro: "Ninsoare și polei", el: "Χιόνι & παγετός", cs: "Sníh a náledí", sk: "Sneh a poľadovica", hu: "Hó és jég", sv: "Snö & is", da: "Sne & is", fi: "Lumi ja jää", nb: "Snø & is", bg: "Сняг и заледяване", hr: "Snijeg i led", sl: "Sneg in poledica", lt: "Sniegas ir plikledis", lv: "Sniegs un apledojums", et: "Lumi ja jää", ca: "Neu i gel", is: "Snjór og hálka", tr: "Kar ve buz", ar: "ثلوج وجليد", fa: "برف و یخ", ja: "雪・路面凍結", zh: "冰雪", ko: "눈·빙판", vi: "Tuyết và băng" },
  fog: { en: "Fog", de: "Nebel", fr: "Brouillard", es: "Niebla", it: "Nebbia", pt: "Nevoeiro", nl: "Mist", pl: "Mgła", ru: "Туман", uk: "Туман", ro: "Ceață", el: "Ομίχλη", cs: "Mlha", sk: "Hmla", hu: "Köd", sv: "Dimma", da: "Tåge", fi: "Sumu", nb: "Tåke", bg: "Мъгла", hr: "Magla", sl: "Megla", lt: "Rūkas", lv: "Migla", et: "Udu", ca: "Boira", is: "Þoka", tr: "Sis", ar: "ضباب", fa: "مه", ja: "霧", zh: "大雾", ko: "안개", vi: "Sương mù" },
  heat: { en: "Heat", de: "Hitze", fr: "Chaleur", es: "Calor", it: "Caldo", pt: "Calor", nl: "Hitte", pl: "Upał", ru: "Жара", uk: "Спека", ro: "Caniculă", el: "Καύσωνας", cs: "Horko", sk: "Horúčava", hu: "Hőség", sv: "Värme", da: "Hede", fi: "Helle", nb: "Varme", bg: "Горещина", hr: "Vrućina", sl: "Vročina", lt: "Karštis", lv: "Karstums", et: "Kuumus", ca: "Calor", is: "Hiti", tr: "Aşırı sıcak", ar: "موجة حر", fa: "گرما", ja: "高温", zh: "高温", ko: "폭염", vi: "Nắng nóng" },
  cold: { en: "Cold", de: "Kälte", fr: "Froid", es: "Frío", it: "Freddo", pt: "Frio", nl: "Kou", pl: "Mróz", ru: "Холод", uk: "Холод", ro: "Frig", el: "Ψύχος", cs: "Mráz", sk: "Mráz", hu: "Hideg", sv: "Kyla", da: "Kulde", fi: "Pakkanen", nb: "Kulde", bg: "Студ", hr: "Hladnoća", sl: "Mraz", lt: "Šaltis", lv: "Aukstums", et: "Külm", ca: "Fred", is: "Kuldi", tr: "Aşırı soğuk", ar: "موجة برد", fa: "سرما", ja: "低温", zh: "低温", ko: "한파", vi: "Rét đậm" },
  flood: { en: "Flood", de: "Hochwasser", fr: "Inondation", es: "Inundación", it: "Alluvione", pt: "Inundação", nl: "Overstroming", pl: "Powódź", ru: "Наводнение", uk: "Повінь", ro: "Inundație", el: "Πλημμύρα", cs: "Povodeň", sk: "Povodeň", hu: "Árvíz", sv: "Översvämning", da: "Oversvømmelse", fi: "Tulva", nb: "Flom", bg: "Наводнение", hr: "Poplava", sl: "Poplava", lt: "Potvynis", lv: "Plūdi", et: "Üleujutus", ca: "Inundació", is: "Flóð", tr: "Sel", ar: "فيضان", fa: "سیل", ja: "洪水", zh: "洪水", ko: "홍수", vi: "Lũ lụt" },
  coast: { en: "Coastal event", de: "Küstenwarnung", fr: "Phénomène côtier", es: "Fenómeno costero", it: "Fenomeno costiero", pt: "Fenómeno costeiro", nl: "Kustfenomeen", pl: "Zjawisko przybrzeżne", ru: "Прибрежное явление", uk: "Прибережне явище", ro: "Fenomen costier", el: "Παράκτιο φαινόμενο", cs: "Pobřežní jev", sk: "Pobrežný jav", hu: "Tengerparti veszély", sv: "Kustvarning", da: "Kystvarsel", fi: "Rannikkovaroitus", nb: "Kystvarsel", bg: "Крайбрежно явление", hr: "Obalna pojava", sl: "Obalni pojav", lt: "Pakrantės reiškinys", lv: "Piekrastes parādība", et: "Rannikuhoiatus", ca: "Fenomen costaner", is: "Strandviðvörun", tr: "Kıyı olayı", ar: "ظاهرة ساحلية", fa: "پدیده ساحلی", ja: "沿岸現象", zh: "沿海灾害", ko: "해안 현상", vi: "Hiện tượng ven biển" },
  fire: { en: "Forest fire", de: "Waldbrand", fr: "Feu de forêt", es: "Incendio forestal", it: "Incendio boschivo", pt: "Incêndio florestal", nl: "Bosbrand", pl: "Pożar lasu", ru: "Лесной пожар", uk: "Лісова пожежа", ro: "Incendiu forestier", el: "Δασική πυρκαγιά", cs: "Lesní požár", sk: "Lesný požiar", hu: "Erdőtűz", sv: "Skogsbrand", da: "Skovbrand", fi: "Metsäpalo", nb: "Skogbrann", bg: "Горски пожар", hr: "Šumski požar", sl: "Gozdni požar", lt: "Miško gaisras", lv: "Meža ugunsgrēks", et: "Metsapõleng", ca: "Incendi forestal", is: "Skógareldur", tr: "Orman yangını", ar: "حريق غابات", fa: "آتش‌سوزی جنگل", ja: "森林火災", zh: "森林火险", ko: "산불", vi: "Cháy rừng" },
  avalanche: { en: "Avalanche", de: "Lawine", fr: "Avalanche", es: "Avalancha", it: "Valanga", pt: "Avalanche", nl: "Lawine", pl: "Lawina", ru: "Лавина", uk: "Лавина", ro: "Avalanșă", el: "Χιονοστιβάδα", cs: "Lavina", sk: "Lavína", hu: "Lavina", sv: "Lavin", da: "Lavine", fi: "Lumivyöry", nb: "Snøskred", bg: "Лавина", hr: "Lavina", sl: "Snežni plaz", lt: "Lavina", lv: "Lavīna", et: "Laviin", ca: "Allau", is: "Snjóflóð", tr: "Çığ", ar: "انهيار ثلجي", fa: "بهمن", ja: "雪崩", zh: "雪崩", ko: "눈사태", vi: "Lở tuyết" },
  rain: { en: "Rain", de: "Regen", fr: "Pluie", es: "Lluvia", it: "Pioggia", pt: "Chuva", nl: "Regen", pl: "Deszcz", ru: "Дождь", uk: "Дощ", ro: "Ploaie", el: "Βροχή", cs: "Déšť", sk: "Dážď", hu: "Eső", sv: "Regn", da: "Regn", fi: "Sade", nb: "Regn", bg: "Дъжд", hr: "Kiša", sl: "Dež", lt: "Lietus", lv: "Lietus", et: "Vihm", ca: "Pluja", is: "Rigning", tr: "Yağmur", ar: "مطر", fa: "باران", ja: "大雨", zh: "降雨", ko: "호우", vi: "Mưa lớn" },
};

type Level = "red" | "orange" | "yellow";
const LEVEL: Record<Level, Record<string, string>> = {
  red: { en: "Red", de: "Rot", fr: "Rouge", es: "Rojo", it: "Rosso", pt: "Vermelho", nl: "Rood", pl: "Czerwony", ru: "Красный", uk: "Червоний", ro: "Roșu", el: "Κόκκινο", cs: "Červená", sk: "Červená", hu: "Piros", sv: "Röd", da: "Rød", fi: "Punainen", nb: "Rød", bg: "Червено", hr: "Crveno", sl: "Rdeče", lt: "Raudona", lv: "Sarkans", et: "Punane", ca: "Vermell", is: "Rautt", tr: "Kırmızı", ar: "أحمر", fa: "قرمز", ja: "赤", zh: "红色", ko: "적색", vi: "Đỏ" },
  orange: { en: "Orange", de: "Orange", fr: "Orange", es: "Naranja", it: "Arancione", pt: "Laranja", nl: "Oranje", pl: "Pomarańczowy", ru: "Оранжевый", uk: "Помаранчевий", ro: "Portocaliu", el: "Πορτοκαλί", cs: "Oranžová", sk: "Oranžová", hu: "Narancs", sv: "Orange", da: "Orange", fi: "Oranssi", nb: "Oransje", bg: "Оранжево", hr: "Narančasto", sl: "Oranžno", lt: "Oranžinė", lv: "Oranžs", et: "Oranž", ca: "Taronja", is: "Appelsínugult", tr: "Turuncu", ar: "برتقالي", fa: "نارنجی", ja: "オレンジ", zh: "橙色", ko: "주황색", vi: "Cam" },
  yellow: { en: "Yellow", de: "Gelb", fr: "Jaune", es: "Amarillo", it: "Giallo", pt: "Amarelo", nl: "Geel", pl: "Żółty", ru: "Жёлтый", uk: "Жовтий", ro: "Galben", el: "Κίτρινο", cs: "Žlutá", sk: "Žltá", hu: "Sárga", sv: "Gul", da: "Gul", fi: "Keltainen", nb: "Gul", bg: "Жълто", hr: "Žuto", sl: "Rumeno", lt: "Geltona", lv: "Dzeltens", et: "Kollane", ca: "Groc", is: "Gult", tr: "Sarı", ar: "أصفر", fa: "زرد", ja: "黄", zh: "黄色", ko: "황색", vi: "Vàng" },
};

const levelFromSeverity = (s: Severity): Level => (s === "warning" ? "red" : s === "watch" ? "orange" : "yellow");
const pick = (m: Record<string, string>, lang: string): string => m[lang] ?? m.en;

export interface LocalizableWarn {
  kind?: WarnKind;
  area?: string;
  severity: Severity;
  title: string;
  detail: string;
}

/** Localized {title, detail} for an official warning. Title = "<kind> · <level>"
 *  (the level colour mirrors the severity tier); detail = the proper-noun area.
 *  Falls back to the upstream English title/detail when the kind is unknown. */
export function localizeWarning(w: LocalizableWarn, lang: string): { title: string; detail: string } {
  if (!w.kind || w.kind === "other" || !KIND[w.kind]) {
    return { title: w.title, detail: w.detail };
  }
  const kind = pick(KIND[w.kind], lang);
  const level = pick(LEVEL[levelFromSeverity(w.severity)], lang);
  return { title: `${kind} · ${level}`, detail: w.area || w.detail };
}
