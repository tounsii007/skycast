import { localizedRegion } from "@/lib/place-i18n";
import { bundeslandCountry, type BundeslandTopic } from "@/lib/seo/bundesland-news";

/**
 * ── Der Chip-Text einer subnationalen Region in einer Sprache, die das Thema nicht schreibt ──
 *
 * 322 der 432 /weather-news-Themen sind Ganzland-Rankings und führen alle 34 Sprachen. Die
 * übrigen 110 sind subnationale Regionen — Bundesländer, US-Staaten, niederländische Provinzen,
 * japanische Präfekturen — und die tragen ABSICHTLICH nur ihre eigene Landessprache plus
 * Englisch (siehe den Kopf von wc-locales.coverage.test.ts). Das ist keine Lücke: `bundeslandCopy`
 * fällt still auf Englisch zurück, und der /<lang>-Zwilling kanonisiert dann auf die englische
 * Seite. Genau so soll es bleiben — jede weitere Sprachfassung würde den Zwilling selbst-kanonisch
 * machen und rund 3.520 URLs in die Sitemap heben, gegen die Kampagne, die sie gerade um 65 %
 * verkleinert hat.
 *
 * Sichtbar wurde die Regel trotzdem, und zwar an der falschen Stelle: der Hub zeigt pro Land eine
 * Chipreihe, und deren Text ist der Kopf des Themen-TITELS. Auf /es stand darum „Heatwave in
 * California" mitten zwischen spanischen Chips. Ein Chip ist kein Seiteninhalt — er ist ein
 * Wegweiser, und der darf in der Sprache des Lesers stehen, ohne dass sich an der Indexierung
 * etwas ändert. Dieses Modul schreibt genau diesen Wegweiser und nichts sonst.
 *
 * ── WARUM „Region · Metrik" UND KEINE SCHABLONE ──
 *
 * Naheliegend wäre `"{Metrik} in {Region}"` je Sprache gewesen. Das ist in mindestens 15 der 33
 * Sprachen grammatisch falsch, weil der Ortsname nach der Präposition FLEKTIERT wird — und zwar
 * nachweisbar an unserer eigenen, bereits geprüften Copy:
 *
 *   fi  „Helleaalto Euroopassa"      Inessiv am Ortsnamen, keine Präposition
 *   tr  „Avrupa'da Sıcak Hava…"      Lokativsuffix mit Vokalharmonie
 *   hu  „Hőhullám Európában"         Inessiv
 *   et  „Kuumalaine Euroopas"        Inessiv
 *   ru  „…жара в Европе"             Präpositiv (Европа → Европе)
 *   el  „Καύσωνας στην Ευρώπη"       Artikel kongruiert mit dem Ortsnamen
 *   ja  „ヨーロッパの熱波"              Ort steht VORNE
 *
 * Ein Platzhalter hätte „Helleaalto Kalifornia" und „жара в Калифорния" erzeugt: in jeder dieser
 * Sprachen sichtbar falsch, und zwar auf jeder Karte. Der Mittelpunkt umgeht das vollständig,
 * weil beide Teile in der Zitierform stehen und nichts kongruieren muss. Er kostet etwas Eleganz
 * gegenüber „Hitzewelle in Kalifornien" — und kauft dafür, dass keine Sprache falsch ist.
 *
 * ── HERKUNFT DER WÖRTER ──
 *
 * Nichts hier ist erfunden. Die 68 Nomen sind aus `news.heat.label` / `news.storm.label` in
 * news-topics-locales.ts entnommen — Copy, die die Muttersprachler-Durchsicht bereits passiert
 * hat — und nur um den Ortsteil samt Präposition gekürzt. Die Regionsnamen kommen aus
 * `localizedRegion()`, dessen Tabelle 3.540 Regionen in allen Sprachen führt (v1.23.78).
 * Die 110 Themen benutzen genau ZWEI Metriken, deshalb sind es 68 Wörter und nicht 21.000 Sätze.
 */

/** Die beiden Metriken, die subnationale Themen überhaupt verwenden (73× heat, 37× storm). */
type ChipMetric = "heat" | "storm";

/**
 * Blanke Metrik-Nomen je Sprache. Zitierform: kein Artikel, keine Präposition, kein Ortsname —
 * sonst bricht die Mittelpunkt-Verbindung. Englisch steht mit drin, damit die Tabelle
 * vollständig prüfbar ist; benutzt wird es dort nicht (siehe `regionChipLabel`).
 */
export const NEWS_REGION_METRIC: Record<ChipMetric, Record<string, string>> = {
  heat: {
    en: "Heatwave",
    de: "Hitzewelle",
    es: "Ola de calor",
    fr: "Canicule",
    it: "Ondata di calore",
    pt: "Onda de calor",
    nl: "Hittegolf",
    pl: "Fala upałów",
    ru: "Аномальная жара",
    uk: "Спека",
    ro: "Val de căldură",
    el: "Καύσωνας",
    sk: "Vlna horúčav",
    sv: "Värmebölja",
    fi: "Helleaalto",
    nb: "Hetebølge",
    bg: "Гореща вълна",
    hr: "Toplinski val",
    lv: "Karstuma vilnis",
    et: "Kuumalaine",
    ca: "Onada de calor",
    is: "Hitabylgja",
    tr: "Sıcak hava dalgası",
    ar: "موجة حر",
    cs: "Vlna veder",
    hu: "Hőhullám",
    da: "Hedebølge",
    sl: "Vročinski val",
    lt: "Karščio banga",
    fa: "موج گرما",
    ja: "熱波",
    zh: "热浪",
    ko: "폭염",
    vi: "Nắng nóng",
  },
  storm: {
    en: "Storms",
    de: "Stürme",
    es: "Tormentas",
    fr: "Tempêtes",
    it: "Tempeste",
    pt: "Tempestades",
    nl: "Stormen",
    pl: "Burze",
    ru: "Штормы",
    uk: "Шторми",
    ro: "Furtuni",
    el: "Καταιγίδες",
    sk: "Búrky",
    sv: "Stormar",
    fi: "Myrskyt",
    nb: "Stormer",
    bg: "Бури",
    hr: "Oluje",
    lv: "Vētras",
    et: "Tormid",
    ca: "Tempestes",
    is: "Stormar",
    tr: "Fırtınalar",
    ar: "عواصف",
    cs: "Bouře",
    hu: "Viharok",
    da: "Storme",
    sl: "Nevihte",
    lt: "Audros",
    fa: "توفان",
    ja: "嵐",
    zh: "风暴",
    ko: "폭풍",
    vi: "Bão",
  },
};

/** Schmaler Mittelpunkt mit Haarspatien — dasselbe Trennzeichen, das die Karten sonst führen. */
const SEP = " · ";

/**
 * Der lokalisierte Chip-Text für ein subnationales Thema — oder `undefined`, wenn keiner nötig ist.
 *
 * `undefined` heißt: der Aufrufer soll bei seinem bisherigen Text bleiben. Das ist der Fall,
 * sobald das Thema die Sprache selbst schreibt (dann ist der handgeschriebene Titel besser als
 * jede Zusammensetzung), bei Englisch und bei einer Metrik außerhalb der beiden.
 *
 * Ein unübersetzter Regionsname ist ausdrücklich KEIN Grund zurückzufallen. In den lateinisch
 * schreibenden Sprachen ist „Berlin" oder „Texas" schlicht der richtige Name, und in den neun
 * nichtlateinischen deckt `localizedRegion` alle 73 Regionen ab — die letzten beiden Lücken
 * (Mecklenburg-Vorpommern, Kastilien-La Mancha) waren keine fehlenden Übersetzungen, sondern
 * zwei fehlende Lookup-Aliase, nachgetragen in place-region-exonyms.ts.
 */
export function regionChipLabel(topic: BundeslandTopic, lang: string): string | undefined {
  if (lang === "en") return undefined;
  // Schreibt das Thema diese Sprache selbst, gewinnt der handgeschriebene Titel.
  if (Object.prototype.hasOwnProperty.call(topic.copy, lang)) return undefined;
  const noun = NEWS_REGION_METRIC[topic.kind as ChipMetric]?.[lang];
  if (!noun) return undefined;
  const region = localizedRegion(topic.regionEn, lang, bundeslandCountry(topic));
  if (!region) return undefined;
  return `${region}${SEP}${noun}`;
}
