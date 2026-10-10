// RUSSISCHE ABSÄTZE FÜR RUSSISCHE ORTE — auf jeder Ansicht, in genau einer Sprache.
//
// Zwilling von de-city-copy, gb-city-copy und maghreb-city-copy, dasselbe Tor und derselbe
// Vertrag, anderes Land: der Absatz erscheint NUR, wenn die Sprache der Seite Russisch ist UND
// der Ort in Russland liegt. Kein anderer Markt, keine andere Sprache. Das ist der Auftrag vom
// 09.10.2026 — Blurbs und Texte großer und mittlerer russischer Städte verbessern, nur auf
// Russisch, für russische Orte, für alle Ansichten. Die gemeinsamen Strings anzufassen
// (i18n-seo, new-views-locales, city-vertical-context) hätte genau das verletzt: dort hängen
// auch /ru/weather/germany/berlin und /ru/rain-nowcast/japan/osaka dran.
//
// `ruCityCopy` ist die einzige Tür und prüft vier Dinge in dieser Reihenfolge: Sprache, Land,
// maskierter Zwilling, Fakteneintrag (die Prüfung selbst steht in ru-city-facts). Fehlt eines,
// liefert sie `undefined` und der Aufrufer rendert wie zuvor. Das Risiko dieser Datei ist damit
// nach oben begrenzt: schlimmstenfalls FEHLT ein Absatz, nie erscheint ein falscher.
//
// ── WAS SICH AUS DEN SCHWESTERSCHICHTEN NICHT ÜBERTRAGEN LÄSST ────────────────────────────────
//
//   DER KASUS          ist in Russisch keine Feinheit, sondern das Keyword. Alle zehn organischen
//                      Treffer für «погода ревда» schreiben «Погода в Ревде». Keine Vorlage hier
//                      setzt den Ortsnamen hinter eine Präposition im Nominativ; dafür gibt es
//                      {P} (Präpositiv) und {G} (Genitiv) aus der Faktentabelle. «в городе
//                      {Nominativ}», die Ausweichform der gemeinsamen Strings, kommt hier nicht
//                      vor — sie ist genau der Defekt.
//   DER HORIZONT       ist «10 дней» und «на месяц». Trends geo=RU: «погода на месяц» 67,0,
//                      «на неделю» 63,9, «на 10 дней» 36,3, «на 14 дней» 9,6. Die britische 14
//                      und die deutsche 16 wären hier beide falsch.
//   DER MONAT          ist eine eigene Suchform, nicht nur ein Horizont: «погода в <городе> в
//                      октябре» liefert die Vervollständigung für 10 von 10 geprüften Städten,
//                      mit Jahreszahlen dahinter, und `на август` 13/20 bzw. `на сентябрь` 12/20
//                      als Fortsetzung. Seit dem 10.10.2026 nennen drei Ansichten deshalb den
//                      eigenen Monat des Ortes — {hotN}/{hotP}/{hotG}, {coldN}/{coldP}, {wetP},
//                      {dryP} — und der Monatsname wird dabei DEKLINIERT (RU_MONATE unten):
//                      «самый тёплый месяц — июль», «погода в Казани в июле», «норма июля». Die
//                      Felder sind abgeleitet, nicht geschrieben, und 447 der 676 Zeilen haben
//                      keines (100 gemessen ohne Antwort, 347 nie gefragt — das Band unter
//                      50.000 kam nach dem Lauf dazu); die Vorlagen OHNE Monatsslot sind deshalb
//                      Pflicht und nicht Rest, und zwar fuer die Mehrheit der Tabelle.
//   DIE RADARSEITE     heißt «карта осадков» und nicht «радар»: 28,2 gegen 0,2 auf Trends, Faktor
//                      140. Das Wort, das der gemeinsame ru-Titel führt — «наукастинг» — steht
//                      bei 0,0. Diese Vorlagen sagen deshalb zuerst «карта осадков», dann
//                      «радар осадков», und sie beantworten die Frage, die der Markt stellt:
//                      „когда закончится дождь".
//   DIE POLLEN         sind nicht die deutschen. Der Kopfbegriff «пыльца» allein ist in Russland
//                      HANDELSWARE (пчелиная пыльца, пыльца аптека, пыльца озон). Wetterrelevant
//                      ist «пыльца берёзы» — in 8 von 10 Städten in der Vervollständigung — und
//                      im Süden «пыльца амброзии».
//   DAS WASSER         wird über den FLUSS gesucht: «температура воды в Волге / в Иртыше /
//                      в Дону / в Москве-реке», 10 von 10 Städten. Darum nennen die Fluss- und
//                      Hochwasservorlagen das Gewässer beim Namen, und wo es keinen gibt, greifen
//                      sie nicht.
//   DIE JAHRESZEITEN   heißen anders. Russische Wetterwörter ohne westliches Gegenstück, die hier
//                      vorkommen und die es wirklich gibt: ЛЕДОСТАВ (Zufrieren), ПОЛОВОДЬЕ und
//                      ПАВОДОК (Frühjahrs- und Regenhochwasser, zwei verschiedene Dinge),
//                      ЗАМОРОЗКИ (Bodenfrost in der Vegetationszeit), ОТТЕПЕЛЬ (Tauwetter mitten
//                      im Winter), ГОЛОЛЁД (Glatteis) und УСТОЙЧИВЫЙ СНЕЖНЫЙ ПОКРОВ.
//
// ── WAS DARAUS NICHT FOLGT ────────────────────────────────────────────────────────────────────
//
// Dass man diese Wörter häuft. Das ist seit zwanzig Jahren kein Rankingfaktor und liest sich wie
// eine Maschine. Es folgen zwei Dinge, und beide stehen in den Vorlagen unten:
//
//   1. JEDE ANSICHT SPRICHT IHR EIGENES WORT. Die Radarseite sagt «карта осадков», die
//      Luftgüteseite «индекс качества воздуха» und «PM2.5», die Klimaseite «климатическая норма»
//      und «по месяцам», die Flussseite «уровень воды» und «ледостав». Bisher trugen alle
//      denselben sonnengeometrischen Absatz, gebildet aus dem BREITENGRAD allein, der keines
//      dieser Wörter enthielt.
//   2. JEDER ABSATZ NENNT DIE EIGENE LAGE DES ORTES UND SEIN FÖDERATIONSSUBJEKT. {set}, {Sig}
//      und {Sec} sind in JEDER Vorlage Pflicht, und der Wächter besteht darauf: neun Städte, die
//      18 Ansichten mit EINER Vorlage bedienen, waren der gemessene Schaden der britischen
//      Charge ([[gating-platzhalter-frisst-die-streuung]]).
//
// ── DIE VERLOSUNG, UND WARUM SIE EINEN FINALIZER HAT ──────────────────────────────────────────
//
// Welche der drei Varianten ein Ort auf einer Ansicht zieht, entscheidet `stableHash("<slug>|
// <view>")`. ABER NICHT DIREKT: `stable-hash.ts` rechnet `h * 31 + code`, und 31 ≡ 1 (mod 3) —
// `stableHash(s) % 3` ist damit nichts anderes als die Quersumme der Zeichencodes modulo 3. Zwei
// Orte mit gleicher Restklasse ziehen dann auf JEDER Ansicht dieselbe Variante; in der
// niederländischen Schicht waren es gemessen 14 von 19 statt der erwarteten 6. Deshalb läuft hier
// ein lowbias32-Finalizer dazwischen, und `stable-hash.ts` selbst bleibt unangetastet (es wird an
// rund zehn Stellen gelesen). Siehe [[stablehash-entartet-bei-kleinem-modulus]].
//
// Und weil ein Vorlagenfehler sich HINTER der Verlosung versteckt — mit drei Varianten bleiben
// zwei Drittel der Orte blind, bis eine neue Ansicht neu würfelt —, rendert der Wächter JEDE
// Variante für JEDEN Ort und nicht nur die gezogene ([[vorlagenfehler-versteckt-sich-hinter-der-verlosung]]).
// Der Nominativ kommt aus der FAKTENTABELLE und nicht aus `localizedCity`, obwohl beide dasselbe
// liefern müssen (der Wächter verlangt es). Der Grund ist die Ausfallrichtung: fehlt der Eintrag
// in place-russian-exonyms, gibt `localizedCity` die lateinische Speicherschreibung zurück, und
// der Absatz hätte „Abakan стоит на берегу…" gerendert — einen Satz in zwei Schriften, genau den
// Defekt, gegen den diese Kampagne angetreten ist. Aus der Tabelle gelesen kann das nicht
// passieren; stimmen die beiden nicht überein, wird stattdessen der Test rot.
import { stableHash } from "./stable-hash";
import { ruCityFacts, type RuCityFacts } from "./ru-city-facts";
import { clampTitle, TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";
import type { PageLang } from "./i18n-seo";

/** Die Ansichten, für die ein Absatz geschrieben ist. Die Namen folgen EXAKT denen der
 *  Schwesterschichten (ElCityView, MaghrebCityView): dieselben Anhängepunkte, also nichts zu
 *  übersetzen an der Aufrufstelle und eine Stelle zum Nachlesen, wenn eine Ansicht dazukommt.
 *
 *  `river` und `flood` sind ZWEI Ansichten, nicht eine: components/seo/RiverFlood.tsx rendert
 *  zwei indexierte Routen (/flood-risk und /river-weather) und trägt dafür einen `variant`-Prop.
 *  Elf der zwölf Sprachschichten rufen „flood" fest verdrahtet auf und liefern damit auf beiden
 *  Seiten denselben Absatz; diese reicht den Prop durch, wie die maghrebinische. */
export type RuCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "airhistory"
  | "uv"
  | "climate"
  | "climaterisk"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "river"
  | "outdoor";

/** Drei Varianten je Ansicht. Eine Vorlage, die ein fehlendes Feld braucht (etwa {riv} bei einem
 *  Ort ohne Gewässer), wird bei der Auswahl übersprungen — nicht halb gerendert. */
type Vorlagen = readonly [string, string, string];

/**
 * ── DIE MONATE, IN DREI KASUS ──────────────────────────────────────────────────────────────────
 *
 * Die Faktentabelle führt den Monat als ZAHL. Die Form entsteht hier, und zwar in drei Kasus,
 * weil ein russischer Satz über einen Monat alle drei braucht:
 *
 *     Nominativ      «самый тёплый месяц — июль»
 *     Präpositiv     «погода в Казани в июле»          ← das ist die gemessene Suchform
 *     Genitiv        «норма июля»
 *
 * Alle drei sind regelhaft, und zwar ausnahmslos — anders als beim ORTSNAMEN, wo vier Klassen
 * jede einfache Regel brechen und die Tabelle deshalb Literale führt. Hier sind es zwölf Wörter:
 * die sechs auf weiches Zeichen tauschen es gegen -е bzw. -я (январь → в январе, января), die
 * fünf auf Konsonant hängen -е bzw. -а an, und май hat -е und -я. Deshalb steht es als Tabelle
 * und nicht als Maschine: zwölf nachgeprüfte Zeilen sind billiger zu lesen als eine Regel mit
 * drei Zweigen, und sie können nicht am dreizehnten Fall scheitern, weil es keinen gibt.
 *
 * «во» kommt vor keinem Monatsnamen vor — anders als beim Ortsnamen, wo es die drei Wlad-Städte
 * gibt. «в феврале» ist die Form, die Russisch verlangt, und nicht «во феврале»; die Vorlagen
 * dürfen das «в» hier also selbst schreiben, und nur hier.
 */
const RU_MONATE: readonly { readonly n: string; readonly p: string; readonly g: string }[] = [
  { n: "январь", p: "январе", g: "января" },
  { n: "февраль", p: "феврале", g: "февраля" },
  { n: "март", p: "марте", g: "марта" },
  { n: "апрель", p: "апреле", g: "апреля" },
  { n: "май", p: "мае", g: "мая" },
  { n: "июнь", p: "июне", g: "июня" },
  { n: "июль", p: "июле", g: "июля" },
  { n: "август", p: "августе", g: "августа" },
  { n: "сентябрь", p: "сентябре", g: "сентября" },
  { n: "октябрь", p: "октябре", g: "октября" },
  { n: "ноябрь", p: "ноябре", g: "ноября" },
  { n: "декабрь", p: "декабре", g: "декабря" },
];

/** Der Monat in seinen drei Formen — oder `undefined`, wenn das Feld fehlt oder (was TypeScript
 *  allein nicht verhindert) eine Zahl außerhalb von 1–12 in der Tabelle steht. */
function monatsformen(m: number | undefined): { n: string; p: string; g: string } | undefined {
  if (m === undefined || !Number.isInteger(m) || m < 1 || m > 12) return undefined;
  return RU_MONATE[m - 1];
}

/** Für den Wächter: die Tabelle selbst, damit er die zwölf Zeilen prüfen kann. */
export const RU_MONATSFORMEN = RU_MONATE;
export { monatsformen as ruMonatsformen };

const VORLAGEN: Record<RuCityView, Vorlagen> = {
  // ── Hauptseite. Gemessene Nachfrage: «погода {vP} сегодня» · «сейчас» · «по часам» ·
  // «на 10 дней». Die Zahl steht hier NICHT im Absatz: die Tagessetzung liefert 16 Tage, und ein
  // Absatz, der zehn behauptet, etikettiert das Raster falsch ([[etikett-sechzehn-versprechen-vierzehn]]).
  weather: [
    "Погода {vP} определяется прежде всего тем, что {kl} стоит {set}. {Sig}. Климат здесь {cli}, поэтому почасовую полосу стоит читать вместе с суточным прогнозом: разница между утром и днём {vP} нередко больше, чем между соседними сутками.",
    "{N} {stoit} {set}, и это видно в погоде каждый день. {Sec}. Что показывают цифры выше: температуру сейчас, ощущаемую температуру, ветер и вероятность осадков по часам, а ниже — как тенденция держится на две недели вперёд.",
    "Какая погода {vP} сегодня, решают не только циклоны, но и само положение {klG} — {set}. {Sig}. Климат {cli}; в такие годы, как этот, сезонная норма говорит меньше, чем ход температуры по часам.",
  ],
  // ── Regenkarte. «карта осадков» 28,2 gegen «радар осадков» 0,2 gegen «наукастинг» 0,0. Die
  // Nachfrage ist eine WANN-Frage: когда закончится дождь · дождь до скольки · когда будет дождь.
  nowcast: [
    "Карта осадков отвечает на один вопрос: когда дождь {vP} начнётся и когда закончится. {Kl} стоит {set}, и это важно для радара. {Sig}. Полоса дождя может пройти через {acc} или задеть край {klG}, и решается это за минуты, а не за часы.",
    "{N} {stoit} {set}. {Sec}. Радар осадков показывает не только то, что дождь где-то рядом, но и куда он движется: на карте выше видно направление и скорость полосы, а значит и то, сколько ещё идти ей до {klG}.",
    "Кому нужен ближайший час, а не ближайшая неделя, смотрит карту осадков. {N} {lezhit} {set}. {Sig}. Прогноз по минутам ниже показывает, когда осадки начнутся и когда прекратятся, с точностью, которой суточный прогноз дать не может.",
  ],
  // ── Pollen. «пыльца» allein ist Handelsware; wetterrelevant sind «пыльца берёзы» (8/10) und
  // im Süden «пыльца амброзии». Russlands Hauptallergen ist die BIRKE, nicht die Gräser.
  //
  // UND HIER STAND BIS ZUM 10.10.2026 EIN MONAT. Variante 0 schrieb «пик года, обычно в конце
  // апреля и начале мая, а травы подхватывают в июне», Variante 1 «холодный май отодвигает
  // травы». Das ist eine Aussage über den ORT in einer Vorlage, die für alle 676 gilt — dieselbe
  // Lehre wie [[vorlage-darf-die-ortsklasse-nicht-behaupten]], auf den Monat angewandt. Gemessen
  // über die 531 Orte, für die der Ortspool eine Koordinate führt: die 267, die im
  // CAMS-Europa-Gebiet liegen und überhaupt Pollenwerte bekommen (lib/pollen-region.ts, Kasten
  // 30–72°N / 25°W–45°E), spannen von Владикавказ 43,04°N bis Североморск 69,07°N. 26
  // Breitengrade, und der Birkenpeak wandert über sie um gut zwei Monate — in den Subtropien von
  // Сочи und Лазаревское in den März, auf der Kola-Halbinsel in den Juni, und in der Tundra ist
  // die Birke ein Zwergstrauch. Die restlichen 264 Orte liegen ÖSTLICH von 45°E (Воркута 64°E,
  // Якутск 130°E, Норильск 88°E): dort ist jeder Pollenwert null, die Seite steht auf noindex und
  // trägt den Hinweis „keine Daten" — der Absatz wird also gelesen, aber nicht gefunden.
  //
  // EIN FELD `pollenPeak` WURDE GEPRÜFT UND VERWORFEN. Ableitbar wäre der Monat nur aus einer
  // phänologischen Regel über den Breitengrad (Hopkins: rund vier Tage je Grad), und die hat
  // genau die Eigenschaft, gegen die diese Tabelle gebaut ist: sie liefert für JEDEN Ort eine
  // Zahl, auch für die, an denen sie nichts bedeutet. Am Südrand ist nicht die Birke das
  // Leitallergen, sondern Zypresse und später Ambrosia; am Nordrand überschätzt die lineare Regel
  // die Verspätung um Wochen. Eine gemessene Quelle gibt es — die russischen aerobiologischen
  // Stationen —, aber sie zählt gut zwanzig Städte, also rund 3 % dieser Tabelle und keine
  // benannte Normalperiode. Ein geratener Monat liest sich wie ein gemessener; die vier
  // Monatsfelder dieser Tabelle stehen auf Stationsnormalen mit Entfernungsschranke und
  // Rauschboden, und ein fünftes auf einer Faustformel hätte diese Zusage entwertet. Also nennt
  // die Pollenansicht keinen Monat: den Tag nennt der Vier-Tage-Prognosekasten der Seite, die
  // Jahreszeit nennt {cli}, und die REIHENFOLGE ist ortsunabhängig und bleibt.
  //
  // Variante 2 behauptete außerdem «Берёза, ольха и злаки идут здесь в этом порядке» — das ist
  // auch botanisch falsch herum: die Erle pollt vor der Birke, überall. Beides korrigiert.
  pollen: [
    "Пыльцевой сезон {vP} идёт за погодой, а погода — за положением {klG}: {set}. {Sig}. Первым поднимается в воздух не трава, а дерево: главный весенний аллерген России — пыльца берёзы, и её пик проходит задолго до того, как начнут пылить злаки. А насколько рано начнётся сезон, решает не календарь, а климат: здесь он {cli}.",
    "{N} {stoit} {set}. {Sec}. Для аллергика важен не календарь, а тепло: тёплая ранняя весна сдвигает пик пыльцы берёзы на одну-две недели раньше, затяжной холод отодвигает злаки, и прогноз на четыре дня ниже называет для каждого дня сильнейший аллерген.",
    "Когда начнётся сезон пыльцы {vP}, зависит от того, как пойдёт весна. {Kl} лежит {set}. {Sig}. Ольха и берёза пылят раньше злаков — этот порядок одинаков везде, а вот сами даты сдвигаются с широтой на недели. Дождь при этом сбивает концентрацию в воздухе быстрее, чем любой фильтр.",
  ],
  // ── Luftgüte. Autocomplete: «качество воздуха {vP} сейчас / сегодня / онлайн / карта», dazu
  // «индекс качества воздуха». Trends-Volumen ist klein (0,1) — der Absatz ist deshalb knapp
  // gehalten und erklärt statt zu werben.
  air: [
    "Качество воздуха {vP} — это не свойство места, а вопрос того, насколько хорошо воздух обменивается. {Kl} стоит {set}. {Sig}. Мелкие частицы PM2.5 держатся выше всего в тихую безветренную погоду, а приземный озон — в жаркие ясные дни, так что зимой и летом {vP} следить нужно за разными веществами.",
    "{N} {lezhit} {set}. {Sec}. Индекс качества воздуха всегда называет вещество, которое его сейчас определяет, — и именно поэтому значение может вырасти, пока погода на вид не меняется.",
    "Для воздуха {vP} ветер важнее источника. {Kl} стоит {set}. {Sig}. Ход за последние сутки показывает, очищается воздух или наполняется, чего одно текущее значение сказать не может.",
  ],
  airhistory: [
    "История качества воздуха {vP} показывает то, чего не видно в одном измерении: повторяемость. {Kl} стоит {set}. {Sig}. Эпизоды с высоким PM2.5 здесь группируются — они приходят не по одному, а серией, вместе с погодным типом, который их держит.",
    "{N} {stoit} {set}. {Sec}. На длинном ряде видно, что качество воздуха {vP} меняется не плавно, а приступами: несколько суток подряд выше нормы, затем смена воздушной массы и возврат к обычным значениям.",
    "Чтобы понять воздух {vP}, одного дня мало. {Kl} лежит {set}. {Sig}. Ряд ниже показывает, какие месяцы дают здесь самые плохие значения, и это почти всегда не те месяцы, на которые указывает интуиция.",
  ],
  // ── UV. «уф индекс» mit «сейчас / по часам / по месяцам / летом». Volumen klein (0,4).
  uv: [
    "УФ-индекс {vP} следует за высотой солнца, но последнее слово остаётся за облаками. {Kl} стоит {set}. {Sig}. Самые высокие значения приходятся здесь на конец июня и начало июля, около полудня, а большую часть зимы индекс остаётся настолько низким, что защита не нужна вовсе.",
    "{N} {lezhit} {set}. {Sec}. Про ультрафиолет важно помнить одно: он не требует жары. Ясный прохладный апрельский день {vP} регулярно даёт больше ультрафиолета, чем душный августовский вечер.",
    "Насколько сильным будет ультрафиолет {vP}, решают высота солнца и облачность вместе. {Kl} стоит {set}. {Sig}. Почасовая кривая показывает, когда открывается окно, в которое можно обгореть, — на этой широте оно уже, чем кажется.",
  ],
  // ── Klima. Autocomplete sucht den GENITIV: «климат москвы / санкт-петербурга / новосибирска»,
  // und der Zusatz ist «по месяцам». Variante 1 braucht {G} und wird ohne sie übersprungen.
  //
  // UND HIER STEHEN DIE MONATE. Variante 1 nennt den wärmsten, Variante 3 das Niederschlagspaar;
  // Variante 2 bleibt FREI von Monatsfeldern, und das ist keine Nachlässigkeit, sondern die
  // Bedingung: 447 der 676 Zeilen haben kein einziges Monatsfeld, und trüge jede der drei Varianten
  // eines, verlören diese Orte den Klimaabsatz ganz. Dieselbe Rechnung wie in der britischen
  // Charge, wo das Paar {coldest}+{driest} die einzige monatstragende Form einer Ansicht
  // zugenagelt hätte.
  climate: [
    "Климат {G} по месяцам читается из одного обстоятельства: {kl} стоит {set}. {Sig}. Он {cli}, и в таблице ниже это читается по амплитуде: разница между средней температурой самого холодного и самого тёплого месяца — та цифра, по которой российские города отличаются друг от друга сильнее всего. Самый тёплый месяц здесь — {hotN}: норма {hotG} — та строка, с которой сравнивают любое отдельное лето, и погода {vP} в {hotP} отходит от неё в обе стороны год от года.",
    "{N} {stoit} {set}, и климат здесь {cli}. {Sec}. Среднемесячные значения ниже — это климатическая норма, то есть тридцатилетнее среднее, а не прогноз: отдельный год отходит от неё в обе стороны, и именно это отклонение интересно.",
    "Чем климат {vP} отличается от соседних городов, объясняется положением {klG}: {set}. {Sig}. Нормы по месяцам ниже показывают не только температуру, но и осадки — а в России именно режим осадков, а не тепло, чаще всего разделяет два города одной широты. Больше всего осадков по норме выпадает в {wetP}, меньше всего — в {dryP}, и эта пара месяцев говорит о месте больше, чем годовая сумма.",
  ],
  climaterisk: [
    "Как изменится климат {vP} к середине века, зависит от того, где {kl} стоит: {set}. {Sig}. Для российских городов главный сигнал — не летняя жара сама по себе, а то, что зима теплеет быстрее лета, и там, где лежит устойчивый снежный покров, он ложится позже и сходит раньше.",
    "{N} {lezhit} {set}. {Sec}. Климатические проекции ниже — это диапазон сценариев, а не предсказание: они показывают, насколько больше жарких дней и меньше морозных ожидается {vP}, если выбросы пойдут по тому или иному пути.",
    "Климатические риски {vP} к 2050 году складываются из двух разных вещей: из того, что меняется в целом, и из того, что {kl} усиливает {sam}. {On} стоит {set}. {Sig}. Переход через ноль — оттепели и гололёд посреди зимы — становится при потеплении чаще, а не реже.",
  ],
  // ── Rückblick. Nachfrage: «погода {vP} в <месяце>», mit Jahreszahl. Diese Ansicht ist
  // weltweit noindex (gemessen), der Absatz ist also für Leser geschrieben.
  history: [
    "Какая погода была {vP} в этом месяце год или пять лет назад, архив показывает по суткам. {Kl} стоит {set}. {Sig}. На длинном ряде хорошо видно то, чего не видно в одном сезоне: насколько сильно отдельный год может отойти от нормы. Самый холодный месяц по норме — {coldN}, и разброс между годами в {coldP} шире, чем в любой летний месяц.",
    "{N} {stoit} {set}. {Sec}. Архив погоды ниже — это измерения, а не модель: по ним видно, когда {vP} лёг снег, когда он сошёл и сколько раз за зиму температура перешла через ноль.",
    "Чтобы понять погоду {vP}, полезно посмотреть назад. {Kl} лежит {set}. {Sig}. Ряд по месяцам показывает, был ли этот год теплее или холоднее обычного — и насколько, в градусах, а не на ощущение.",
  ],
  // ── Langfrist. «погода {vP} на месяц» ist das STÄRKSTE russische Horizont-Keyword (Trends
  // 67,0) — und diese Seite steht weltweit auf noindex. Der Absatz nennt daher ehrlich, was ein
  // Monatsausblick leisten kann und was nicht.
  longrange: [
    "Прогноз погоды {vP} на месяц устроен иначе, чем на три дня: он говорит о тенденции, а не о конкретных сутках. {Kl} стоит {set}. {Sig}. За пределами двух недель осмысленно спрашивать не «будет ли дождь во вторник», а «эта неделя теплее нормы или холоднее».",
    "{N} {lezhit} {set}. {Sec}. Недельные значения ниже — это сигнал о направлении: насколько температура {vP} отклоняется от климатической нормы и в какую сторону, с падающей от недели к неделе уверенностью.",
    "На месяц вперёд {vP} честно считается немногое, и это немногое важно: устойчивое тепло или устойчивый холод, сухой период или мокрый. {Kl} стоит {set}. {Sig}. Чем дальше неделя, тем шире разброс моделей — он показан рядом с самим значением. Климатическая норма при этом не двигается: самый холодный месяц здесь — {coldN}, и месячный прогноз меняет не его, а только отклонение от него.",
  ],
  besttime: [
    "Когда лучше ехать в {acc}, зависит от того, что именно нужно. {Kl} стоит {set}. {Sig}. Климат {cli}, и комфортный сезон определяется здесь не средней температурой, а тем, сколько месяцев подряд она держится в приемлемом диапазоне.",
    "{N} {stoit} {set}. {Sec}. Оценка по месяцам ниже складывается из температуры, осадков и ветра вместе, а не из одной средней: именно поэтому июль и сентябрь {vP} получают разные баллы при похожем тепле.",
    "Лучшее время для поездки в {acc} выбирается не по средней температуре. {Kl} лежит {set}. {Sig}. Межсезонье здесь короткое и неустойчивое, и в нём разница между годами больше, чем в середине лета или зимы.",
  ],
  // ── Hitze. Russisches Wort für die Empfindungstemperatur: «ощущается как»; «духота» für
  // feuchte Hitze.
  heat: [
    "Насколько тяжело переносится жара {vP}, решает не термометр, а влажность вместе с ветром. {Kl} стоит {set}. {Sig}. При одной и той же температуре духота делает день заметно тяжелее, и именно это показывает ощущаемая температура.",
    "{N} {lezhit} {set}. {Sec}. Тепловая нагрузка {vP} складывается из температуры, влажности, ветра и солнца; ночь при этом важнее дня — если за ночь воздух не остывает, нагрузка накапливается.",
    "Жара {vP} приходит волнами, и это в ней главное. {Kl} стоит {set}. {Sig}. Полоса ниже показывает, какие часы суток в такие дни остаются переносимыми.",
  ],
  // ── Feuergefahr. Russische Behördensprache: «класс пожарной опасности», «сухая гроза»,
  // «палы травы» im Frühling.
  fire: [
    "Пожарная опасность вокруг {G} считается не по одной жаре, а по тому, насколько высох горючий материал. {Kl} стоит {set}. {Sig}. В России два разных сезона: весенний, когда горит сухая прошлогодняя трава до появления зелени, и летний, когда сухость набирается неделями без дождя.",
    "{N} {stoit} {set}. {Sec}. Класс пожарной опасности в районе {G} поднимают вместе ветер, низкая влажность и несколько суток без осадков; сухая гроза при этом даёт зажигание там, где людей нет.",
    "Что определяет пожарную погоду вокруг {G} — это память о прошедших днях, а не сегодняшняя температура. {Kl} лежит {set}. {Sig}. Индекс ниже учитывает именно накопленную сухость, поэтому он растёт медленно и падает быстро, с первым серьёзным дождём.",
  ],
  // ── Berge. Russische Begriffe: «нулевая изотерма», «снеговая линия», «перевал».
  mountain: [
    "Высота меняет погоду быстрее, чем расстояние, и для {G} это важно: {kl} стоит {set}. {Sig}. Нулевая изотерма — высота, на которой дождь переходит в снег, — в большей части страны зимой опускается до самой земли, а в межсезонье колеблется на сотни метров за сутки.",
    "{N} {lezhit} {set}. {Sec}. На каждые сто метров подъёма воздух остывает примерно на полградуса, поэтому разница между {klI} и окрестными высотами {vP} бывает больше, чем между соседними днями.",
    "Горная погода вокруг {G} считается по высоте, а не по адресу. {Kl} стоит {set}. {Sig}. Снеговая линия и высота нулевой изотермы ниже показывают, где начинается снег, — для перевалов и дорог это важнее температуры в {klP}.",
  ],
  solar: [
    "Сколько даст солнечная выработка {vP}, решают широта и облачность вместе. {Kl} стоит {set}. {Sig}. На этой широте разница между июнем и декабрём огромна: зимой день короток, солнце стоит низко, а там, где ложится снег, к этому добавляется снег на панелях.",
    "{N} {stoit} {set}. {Sec}. Инсоляция {vP} ниже показана по часам, потому что для выработки важен не суточный итог, а то, как он распределён: ясное утро и пасмурный день дают не то же, что ровная облачность.",
    "Прогноз для солнечной генерации {vP} опирается на облачность сильнее, чем на температуру. {Kl} лежит {set}. {Sig}. Холодная ясная погода работает для панелей лучше жаркой: нагрев снижает их отдачу.",
  ],
  wind: [
    "Ветровой потенциал {vP} решается не средней скоростью у земли, а скоростью на высоте ступицы. {Kl} стоит {set}. {Sig}. Разница между этими двумя значениями тем больше, чем ровнее и холоднее ночь: приземный слой затихает, а поток выше остаётся.",
    "{N} {lezhit} {set}. {Sec}. Ветер {vP} ниже показан по направлениям, потому что для выработки важна не только сила: устойчивое направление даёт ровную отдачу, а разворот — провал.",
    "Что определяет ветер вокруг {G} — это открытость местности и сезон. {Kl} стоит {set}. {Sig}. Зимой здесь сильнее градиенты давления, поэтому холодная половина года для ветровой энергии продуктивнее тёплой.",
  ],
  // ── Landwirtschaft. Die russischen Fachwörter, die wirklich benutzt werden: «заморозки»,
  // «вегетационный период», «сумма активных температур», «переувлажнение».
  farming: [
    "Сельскохозяйственная погода вокруг {G} держится на двух датах: когда кончаются весенние заморозки и когда начинаются осенние. {Kl} стоит {set}. {Sig}. Между ними лежит вегетационный период, и в большей части страны он короче, чем кажется по средним температурам.",
    "{N} {stoit} {set}. {Sec}. Для поля важнее не средняя температура, а сумма активных температур за вегетацию и то, как распределены осадки: сухой июнь и мокрый август дают совсем другой год, чем наоборот.",
    "Что определяет урожайный год вокруг {G} — это совпадение влаги и тепла, а не их количество по отдельности. {Kl} лежит {set}. {Sig}. Заморозок на почве при плюсовой температуре воздуха здесь обычное дело, и именно он губит всходы.",
  ],
  soaring: [
    "Условия для парения в районе {G} складываются из прогрева и ветра. {Kl} стоит {set}. {Sig}. Термики здесь начинают работать позже, чем южнее: солнце встаёт ниже, и приземный слой прогревается к середине дня, а не к утру.",
    "{N} {lezhit} {set}. {Sec}. Основание облаков и высота термиков над {klI} ниже показаны по часам: окно, в которое есть смысл подниматься, редко шире шести часов.",
    "Для парения вокруг {G} важнее не сила ветра, а его сдвиг с высотой. {Kl} стоит {set}. {Sig}. Ровный поток держит термик в столбе, разворот размывает его, и это видно в прогнозе раньше, чем в небе.",
  ],
  confidence: [
    "Насколько можно верить прогнозу для {G}, видно по тому, насколько сходятся модели. {Kl} стоит {set}. {Sig}. Расхождение растёт со сроком всегда, но растёт по-разному: при устойчивом антициклоне модели согласны на неделю вперёд, при смене воздушной массы — на сутки.",
    "{N} {stoit} {set}. {Sec}. Показатель ниже — это разброс между моделями, а не вероятность погодного явления: малый разброс означает, что они согласны, большой — что положение неустойчиво.",
    "Достоверность прогноза {vP} зависит не только от срока, но и от того, что именно прогнозируется. {Kl} лежит {set}. {Sig}. Температуру модели ловят лучше осадков, а осадки зимой лучше, чем летние грозы.",
  ],
  // ── Hochwasser. Zwei verschiedene russische Wörter: ПОЛОВОДЬЕ (Frühjahrshochwasser aus der
  // Schneeschmelze, jährlich und vorhersehbar) und ПАВОДОК (Regenhochwasser, jederzeit). Beide
  // Vorlagen brauchen {riv}; für den Ort ohne Gewässer greift die dritte.
  flood: [
    "Риск подтопления {vP} связан прежде всего с половодьем, а не с дождями: {kl} стоит {set}. {Sig}. Снег в бассейне {rivG} копится всю зиму и сходит за недели, поэтому пик уровня здесь приходится на весну и приходит почти каждый год в одно и то же время.",
    "{N} {stoit} {set}. {Sec}. Половодье и паводок — разные вещи: первое приходит весной со снегом и предсказуемо, второй идёт за ливнями и может случиться в любой месяц. Уровень {rivG} ниже показан вместе с расходом, потому что именно расход определяет, сколько воды придёт дальше.",
    "Что поднимает воду вокруг {G}, решается не в {samP} {klP}, а выше по течению {rivG}. {Kl} лежит {set}. {Sig}. Ледяной затор добавляет к этому собственный риск: лёд перекрывает русло, и уровень растёт быстрее, чем от одного таяния.",
  ],
  // ── Flussseite. «температура воды в {rivP}» ist die gemessene Suchform, und der Fluss wird
  // GENANNT. Alle drei Vorlagen brauchen {riv} — ohne Gewässer greift die Ansicht nicht, und das
  // ist richtig: über einen Fluss, den es nicht gibt, ist nichts zu sagen.
  river: [
    "Погода на {rivP} {vP} — это не то же, что погода в {klP}. {Sig}. Температура воды в {rivP} отстаёт от воздуха на недели: весной река остаётся холодной, когда на улице уже тепло, а в сентябре держит тепло, когда воздух его потерял.",
    "{N} {stoit} {set}, и река для {klG} не фон, а часть погоды. {Sec}. Уровень воды в {rivP} ниже показан вместе с расходом; ледостав и вскрытие — две даты, по которым здесь считают начало и конец зимы.",
    "Что происходит на {rivP} у {G}, зависит от того, что было выше по течению неделю назад. {Kl} стоит {set}. {Sig}. Поэтому уровень воды в {rivP} меняется не вместе с местным дождём, а с задержкой.",
  ],
  outdoor: [
    "Комфортно ли сейчас на улице {vP}, складывается из четырёх вещей: температуры, ветра, влажности и солнца. {Kl} стоит {set}. {Sig}. Зимой решает ветер: мороз в тихую погоду переносится легче, чем слабый минус при семи метрах в секунду.",
    "{N} {lezhit} {set}. {Sec}. Оценка комфорта ниже считается по часам, а не по суткам: {vP} разница между утром и серединой дня на улице часто больше, чем между сегодня и завтра.",
    "Для прогулки {vP} важнее не прогноз на сутки, а то, какая часть дня подходит. {Kl} стоит {set}. {Sig}. Полоса по часам показывает именно это — когда ветер слабее, когда выше шанс на солнце и когда дождь вероятнее всего.",
  ],
};

/**
 * ── DIE ORTSKLASSE, UND WARUM SIE EIN SLOT IST UND KEIN LITERAL ───────────────────────────────
 *
 * Bis zum 10.10.2026 stand in 39 dieser Vorlagen das Wort «город» als Literal — „Город стоит
 * {set}", „город усиливает сам", „не в самом городе". Für die 329 Städte ab 50.000 war das
 * richtig. Mit dem Band unter 50.000 kamen dann **13 Stanizen, 4 Dörfer und 14 Siedlungen** dazu,
 * und für die ist es FALSCH: станица Каневская ist kein Stadt, село Экажево auch nicht, und
 * gerendert las sich das als «Город стоит на Челбасе, в приазовской части Кубанской равнины» über
 * einer Staniza. Gefunden hat es das LESEN des Abzugs, nicht ein Wächter — dieselbe Klasse wie
 * [[vorlage-darf-die-ortsklasse-nicht-behaupten]], wo „The city lies" an 1.944 US-Orte ging,
 * Dörfer eingeschlossen.
 *
 * Der Unterschied zur amerikanischen Lehre: hier ist die Klasse ABLEITBAR, weil sie im Namen
 * steht (станица, село, посёлок) und je Zeile geprüft ist. Also wird sie getragen, nicht
 * weggelassen. Vier Paradigmen reichen für alles, was die Vorlagen brauchen, und jedes liefert
 * fünf Formen plus das Pronomen — der Grund, aus dem hier eine Tabelle steht und keine Regel:
 * «станица» ist FEMININ und «село» NEUTRUM, und ein «Он стоит» hinter einer Staniza wäre genau
 * der Fehler, den der Slot verhindern soll.
 *
 * Fehlt `klasse`, ist die Klasse «город» — die 329 bestehenden Zeilen rendern damit
 * zeichengleich zu vorher.
 */
const KLASSE = {
  "город": { nom: "город", gen: "города", prep: "городе", ins: "городом", pron: "он", sam: "сам", samP: "самом" },
  "посёлок": { nom: "посёлок", gen: "посёлка", prep: "посёлке", ins: "посёлком", pron: "он", sam: "сам", samP: "самом" },
  "станица": { nom: "станица", gen: "станицы", prep: "станице", ins: "станицей", pron: "она", sam: "сама", samP: "самой" },
  "село": { nom: "село", gen: "села", prep: "селе", ins: "селом", pron: "оно", sam: "само", samP: "самом" },
} as const satisfies Record<string, {
  nom: string; gen: string; prep: string; ins: string; pron: string;
  /** «{kl} усиливает САМ» — das Reflexivum geht mit dem Geschlecht: сам · сама · само. */
  sam: string;
  /** «не в САМОМ {klP}» — dasselbe im Präpositiv: самом · самой · самом. */
  samP: string;
}>;

/** Groß am Satzanfang — die Vorlagen setzen {Kl} und {On} nur dort. */
function gross(w: string): string {
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/** Welche Platzhalter eine Vorlage überhaupt verlangt — damit eine Vorlage, deren Feld fehlt,
 *  bei der Auswahl übersprungen und nicht halb gerendert wird. */
const BRAUCHT: Record<string, (f: RuCityFacts) => boolean> = {
  "{G}": (f) => !!f.gen,
  "{riv}": (f) => !!f.river,
  "{rivP}": (f) => !!f.riverPrep,
  "{rivG}": (f) => !!f.riverGen,
  "{sea}": (f) => !!f.sea,
  "{seaP}": (f) => !!f.seaPrep,
  "{reg}": (f) => !!f.region,
  "{regP}": (f) => !!f.regionPrep,
  // Die Monatsslots. Geprüft wird nicht „Feld gesetzt", sondern „Feld ergibt eine FORM": steht
  // in der Tabelle eine 13 oder eine 0, liefert `monatsformen` undefined, und dann darf die
  // Vorlage nicht greifen — sonst stünde «самый тёплый месяц — » im Text. Ein Zahlenfeld kann
  // falsch sein, ohne leer zu sein, und das unterscheidet es von allen Feldern über dieser Zeile.
  "{hotN}": (f) => !!monatsformen(f.hottest),
  "{hotP}": (f) => !!monatsformen(f.hottest),
  "{hotG}": (f) => !!monatsformen(f.hottest),
  "{coldN}": (f) => !!monatsformen(f.coldest),
  "{coldP}": (f) => !!monatsformen(f.coldest),
  "{wetP}": (f) => !!monatsformen(f.wettest),
  "{dryP}": (f) => !!monatsformen(f.driest),
};

function nutzbar(vorlage: string, f: RuCityFacts): boolean {
  for (const [slot, test] of Object.entries(BRAUCHT)) {
    if (vorlage.includes(slot) && !test(f)) return false;
  }
  return true;
}

function fuellen(vorlage: string, nom: string, f: RuCityFacts): string {
  const k = KLASSE[f.klasse ?? "город"];
  const hot = monatsformen(f.hottest);
  const cold = monatsformen(f.coldest);
  const wet = monatsformen(f.wettest);
  const dry = monatsformen(f.driest);
  return vorlage
    .replaceAll("{N}", nom)
    .replaceAll("{Kl}", gross(k.nom))
    .replaceAll("{kl}", k.nom)
    .replaceAll("{klG}", k.gen)
    .replaceAll("{klP}", k.prep)
    .replaceAll("{klI}", k.ins)
    .replaceAll("{On}", gross(k.pron))
    .replaceAll("{on}", k.pron)
    .replaceAll("{sam}", k.sam)
    .replaceAll("{samP}", k.samP)
    // Die Monatsslots stehen VOR {P} und {G}, und das ist Absicht: «{hotP}» enthält «{P}» nicht
    // als Teilzeichenkette (die Klammer trennt), aber die Reihenfolge hält das auch dann, wenn
    // jemand später einen Slot «{P2}» einführt.
    .replaceAll("{hotN}", hot?.n ?? "")
    .replaceAll("{hotP}", hot?.p ?? "")
    .replaceAll("{hotG}", hot?.g ?? "")
    .replaceAll("{coldN}", cold?.n ?? "")
    .replaceAll("{coldP}", cold?.p ?? "")
    .replaceAll("{wetP}", wet?.p ?? "")
    .replaceAll("{dryP}", dry?.p ?? "")
    .replaceAll("{vP}", ruVPrep(f))
    .replaceAll("{stoit}", f.pl ? "стоят" : "стоит")
    .replaceAll("{lezhit}", f.pl ? "лежат" : "лежит")
    .replaceAll("{P}", f.prep)
    .replaceAll("{G}", f.gen ?? "")
    .replaceAll("{acc}", f.acc)
    .replaceAll("{reg}", f.region ?? "")
    .replaceAll("{regP}", f.regionPrep ?? "")
    .replaceAll("{set}", f.setting)
    .replaceAll("{Sig}", f.signature)
    .replaceAll("{Sec}", f.second)
    .replaceAll("{riv}", f.river ?? "")
    .replaceAll("{rivP}", f.riverPrep ?? "")
    .replaceAll("{rivG}", f.riverGen ?? "")
    .replaceAll("{sea}", f.sea ?? "")
    .replaceAll("{seaP}", f.seaPrep ?? "")
    .replaceAll("{cli}", f.climate);
}

/**
 * Die Variante dieses Orts auf dieser Ansicht.
 *
 * Der Finalizer ist Pflicht und nicht Zierde: `stableHash` rechnet mit 31, und 31 ≡ 1 (mod 3),
 * also wäre `% 3` darauf die Quersumme der Zeichencodes. Zwei Orte derselben Restklasse zögen
 * dann auf JEDER Ansicht dieselbe Vorlage. lowbias32 holt die hohen Bits in die niedrigen; das
 * `>>> 0` NACH der letzten XOR ist Pflicht, weil XOR in JavaScript vorzeichenbehaftet ist und ein
 * negativer Modulo ins Leere greift.
 */
function variante(seed: string, anzahl: number): number {
  let h = stableHash(seed);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % anzahl;
}

/**
 * Der russische Absatz dieses Orts auf dieser Ansicht — oder `undefined`.
 *
 * `undefined` kommt zurück, wenn die Sprache nicht Russisch ist, der Ort nicht in Russland liegt,
 * der Ort ein maskierter Zwilling ist, die Faktentabelle ihn nicht führt oder keine der drei
 * Vorlagen ohne fehlendes Feld auskommt. Der Aufrufer (ViewProse, cityVerticalDescription)
 * verwirft `undefined`, es fehlt also schlimmstenfalls ein Absatz.
 */
export function ruCityCopy(
  view: RuCityView,
  lang: PageLang | string,
  place: { name?: string; countryCode?: string; slug?: string; shadowed?: boolean },
): string | undefined {
  const f = ruCityFacts(lang, place);
  if (!f) return undefined;
  const alle = VORLAGEN[view];
  if (!alle) return undefined;
  const moeglich = alle.filter((v) => nutzbar(v, f));
  if (!moeglich.length) return undefined;
  const gewaehlt = moeglich[variante(`${place.slug}|${view}`, moeglich.length)];
  return fuellen(gewaehlt, f.nom, f);
}

/** Für den Wächter: alle Ansichten und alle Vorlagen, damit er JEDE Variante für JEDEN Ort
 *  rendern kann und nicht nur die gezogene. Ein Vorlagenfehler versteckt sich sonst hinter der
 *  Verlosung, bis eine neue Ansicht neu würfelt. */
export const RU_CITY_VIEWS = Object.keys(VORLAGEN) as RuCityView[];
export const RU_CITY_VORLAGEN: Readonly<Record<RuCityView, Vorlagen>> = VORLAGEN;

/** Dieselbe Füllung wie `ruCityCopy`, aber mit vorgegebener Variante — nur für den Wächter. */
export function ruVorlage(view: RuCityView, index: number, f: RuCityFacts): string | undefined {
  const v = VORLAGEN[view]?.[index];
  if (!v || !nutzbar(v, f)) return undefined;
  return fuellen(v, f.nom, f);
}

/**
 * ── DER TITEL DER HAUPTSEITE ───────────────────────────────────────────────────────────────────
 *
 * Der gemeinsame russische Titel lautet «{N}: погода сегодня, почасовой». Drei Dinge daran sind
 * gemessen falsch für diesen Markt:
 *
 *   1. ER TRÄGT KEIN HORIZONTWORT. «на 10 дней» steht in 20 von 20 Vervollständigungen und bei
 *      36,3 auf Trends, «на месяц» bei 67,0. Gismeteo nennt beide in seinen eigenen Titeln
 *      („Погода в Казани на 10 дней", „… на месяц, прогноз погоды Казань на 30 дней").
 *   2. ER STEHT IM NOMINATIV. Alle zehn organischen Treffer schreiben «Погода в {Präpositiv}».
 *   3. «почасовой» IST DIE SCHWÄCHERE FORM. «погода по часам» 6,3 gegen «почасовая погода» 2,4.
 *
 * Und 15 der 813 Titel waren zusätzlich beschädigt: zwölf endeten nach «погода сегодня», drei
 * trugen NUR den Ortsnamen — `clampTitle` hatte am ersten Trennzeichen geschnitten, dessen Kopf
 * den Ort trägt, und der Rest fiel weg.
 *
 * Daraus die Staffel unten. `TITLE_BODY_BUDGET` ist 49 Zeichen, und die Präpositive sind lang
 * (Набережных Челнах 17, Санкт-Петербурге und Нижнем Новгороде je 16), also wurde VOR dem
 * Schreiben gegen die Namenslänge gerechnet und nicht hinterher geschnitten — genau der Fehler,
 * der in der maghrebinischen Charge in NULL von 223 Fällen ins Budget passte.
 *
 * DREI LEITERN WURDEN GERECHNET, nicht eine geschätzt, und die Wahl hängt am TRENNZEICHEN:
 *
 *     « — сегодня, по часам и на 10 дней »   25 Orte voll, 38 verlieren «по часам»
 *     « — по часам и на 10 дней »            25 voll, 37 auf der zweiten Stufe
 *     « : сегодня, по часам, на 10 дней »    42 VOLL, 21 auf der zweiten Stufe
 *
 * Der Doppelpunkt spart gegenüber dem Gedankenstrich ein Zeichen und das Komma gegenüber «и»
 * zwei, und das reicht, damit 101 der 169 Orte ALLE DREI Begriffe behalten.
 *
 * UND DANN WAR DIE ZWEITE STUFE FALSCH HERUM, was erst beim Nachrechnen über 169 Orte auffiel.
 * Sie lautete «по часам и на 10 дней» und opferte damit «сегодня» — den Begriff, den Trends mit
 * 62,0 führt, gegen einen mit 6,3. Gemessen über die ganze Tabelle:
 *
 *     Stufe 2 = «по часам и на 10 дней»   66 Orte ohne «сегодня», 4 ohne «по часам»
 *     Stufe 2 = «сегодня и на 10 дней»     2 Orte ohne «сегодня», 68 ohne «по часам»
 *
 * Also wird das schwächere Wort geopfert, nicht das stärkere. Nur Комсомольск-на-Амуре und
 * Петропавловск-Камчатский fallen bis auf die letzte Stufe — ihre Präpositive sind 20 und 25
 * Zeichen lang. Beide behalten «на 10 дней», und das ist die Eigenschaft, die der Wächter prüft.
 *
 * «на месяц» steht NICHT im Titel, obwohl es mit 67,0 der stärkste Horizontbegriff des Marktes
 * ist. Diese Seite zeigt sechzehn Tage und keinen Monat; das Wort wäre ein falsches Etikett, und
 * die eigene Monatsseite steht weltweit auf noindex — das ist ein Befund für die Betreiber, keine
 * Lizenz, es hier zu behaupten.
 *
 * Die Region kommt NICHT in den Titel: sie kostet zwischen 8 und 35 Zeichen, und das Horizontwort
 * ist mehr wert. Sie steht weiterhin im H1 und in der Beschreibung.
 */
// Die Stufen nehmen die FERTIGE Wendung «в …» / «во …», nicht nur den Präpositiv: sonst stünde
// im Titel „Погода в Владивостоке", und das ist falsches Russisch.
const TITEL_STUFEN: readonly ((vp: string) => string)[] = [
  (vp) => `Погода ${vp}: сегодня, по часам, на 10 дней`,
  (vp) => `Погода ${vp}: сегодня и на 10 дней`,
  // OHNE Doppelpunkt, und das ist kein Schönheitsschritt: die Stufe darüber ist genau EIN
  // Zeichen zu lang für «в Каменске-Шахтинском» und «в Славянске-на-Кубани» (beide 19 Zeichen
  // im Präpositiv), und ohne diese Zwischenstufe verlören beide «сегодня» — den Begriff, den
  // Trends mit 62,0 führt. Mit ihr sind es wieder nur die zwei längsten Namen der Tabelle.
  (vp) => `Погода ${vp} сегодня и на 10 дней`,
  (vp) => `Погода ${vp} на 10 дней`,
];

/** «в Казани» oder «во Владивостоке» — die eine Stelle, an der diese Entscheidung fällt. */
export function ruVPrep(f: RuCityFacts): string {
  return `${f.vo ? "во" : "в"} ${f.prep}`;
}

/**
 * Der Titel der russischen Hauptseite eines russischen Orts — oder `undefined`, worauf der
 * Aufrufer die gemeinsame Vorlage nimmt.
 *
 * Gewählt wird die erste Stufe, die ins Budget passt; die kürzeste trägt immer noch Ort UND das
 * Wort «погода». Fiele auch sie heraus, käme `undefined` zurück statt eines geschnittenen Titels.
 */
export function ruCityTitle(
  lang: PageLang | string,
  place: { countryCode?: string; slug?: string; shadowed?: boolean },
): string | undefined {
  const f = ruCityFacts(lang, place);
  if (!f) return undefined;
  const vp = ruVPrep(f);
  for (const stufe of TITEL_STUFEN) {
    const t = stufe(vp);
    if (titleWidth(t) <= TITLE_BODY_BUDGET) return t;
  }
  return undefined;
}

/** Für den Wächter: die Stufen selbst, damit er die EIGENSCHAFT prüfen kann (jeder Titel im
 *  Budget, jeder mit Ortsnamen im Präpositiv) und nicht eine Zahl, die eine spätere Charge
 *  stillschweigend verschiebt. */
export const RU_TITEL_STUFEN = TITEL_STUFEN;

/**
 * ── DIE TITEL DER NEBENANSICHTEN ───────────────────────────────────────────────────────────────
 *
 * Überschrieben werden GENAU DREI, und zwar die drei, deren russische Leitwörter gemessen sind.
 * Für die übrigen neun indexierbaren Ansichten bleibt der gemeinsame Titel stehen: ohne Messung
 * wäre eine Änderung dort nur eine andere Vermutung, und die Kampagne hat keinen Grund, eine
 * Vermutung gegen eine andere zu tauschen.
 *
 *   nowcast   DER SCHLIMMSTE FALL DES GANZEN KORPUS — und er hat ZWEI Gestalten, weil die
 *             Radarabdeckung ortsweise verschieden ist. Live geprüft am 09.10.2026:
 *
 *                 Санкт-Петербург   «Радар осадков — Санкт-Петербург: ближайшие 2 часа»
 *                 Москва, Казань, Сочи   «Наукастинг дождя в городе {c}»
 *
 *             «наукастинг» steht auf Google Trends für Russland bei **0,0** — nicht niedrig,
 *             null. «карта осадков» steht bei 28,2 und «радар осадков» bei 0,2. In der SERP für
 *             «карта осадков казань» heißen die ersten beiden Treffer «Карта осадков в Казани,
 *             Республика Татарстан, Россия» (Яндекс) und «Радар осадков и гроз в Казани»
 *             (Gismeteo) — beide im Präpositiv, beide mit dem Wort, das der Markt tippt.
 *
 *             Deshalb zwei Vorlagen: mit Radar heißt der Titel «Карта осадков в {prep} — радар
 *             на 2 часа», ohne Radar nennt er WEDER Karte NOCH Radar, weil dann keins von beidem
 *             auf der Seite ist. Er beantwortet stattdessen die gemessene Frage: «когда
 *             закончится дождь» / «дождь до скольки» steht in der Vervollständigung von 10 von
 *             10 Städten. Ein «карта осадков» über einer Seite ohne Karte wäre genau das falsche
 *             Etikett, das diese Kampagne an anderer Stelle schon zurückgenommen hat.
 *   air       Der gemeinsame Titel «{c} — качество воздуха, AQI, PM2.5» hat das richtige
 *             Leitwort, stellt den Ort aber in den NOMINATIV und führt mit «AQI» ein englisches
 *             Akronym, wo die Vervollständigung «индекс качества воздуха» zeigt. PM2.5 bleibt:
 *             das wird auch im Russischen lateinisch geschrieben und ist eine gemessene Anfrage.
 *   climate   «Климат: {c} — среднемесячные значения, рекорды» — der Ort steht im Nominativ,
 *             und die Suchform ist der GENITIV: `климат москвы`, `климат санкт-петербурга`,
 *             `климат новосибирска`, `климат екатеринбурга`, `климат челябинска`, `климат омска`.
 *             Der Zusatz, den sieben von zehn Städten in der Vervollständigung tragen, ist
 *             «по месяцам». Die Vorlage braucht deshalb {gen}; fehlt er, greift sie nicht.
 *
 * JEDE Stufe wird durch `clampTitle` geführt, nicht nur die letzte. Das ist die Lehre, die
 * `view-title-clamp.guard` erzwingt: die Routen der Nebenansichten klammern ihre Kette NICHT,
 * nur der `ps()`-Zweig geht durch `maybeClampTitle` — elf Sprachschichten haben ihren Titel
 * jahrelang ungeschnitten in die Metadata gereicht, und in jeder behauptete der Kommentar das
 * Gegenteil.
 */
export type RuViewTitleView = "nowcast" | "nowcastNoRadar" | "air" | "climate";

const ANSICHT_TITEL: Record<RuViewTitleView, readonly ((f: RuCityFacts) => string | undefined)[]> = {
  // MIT Radar. Live geprueft: Sankt Petersburg hat eines, Moskau, Kasan und Sotschi nicht — die
  // Abdeckung ist also ortsweise verschieden, und die Route gibt `hasRadar` durch.
  nowcast: [
    (f) => `Карта осадков в ${f.prep} — радар на 2 часа`,
    (f) => `Карта осадков в ${f.prep} — радар`,
    (f) => `Карта осадков в ${f.prep}`,
  ],
  // OHNE Radar — und hier steht KEINE Karte und kein Radar im Titel, weil beides dann nicht auf
  // der Seite ist. Das Wort «карта» waere ein falsches Etikett, und genau diese Sorte Etikett
  // hat die Kampagne an anderer Stelle schon zurueckgenommen. Was die Seite ohne Radar wirklich
  // zeigt, ist der Minuten- bzw. Stundenverlauf — also die Antwort auf die Frage, die der Markt
  // stellt: «когда закончится дождь», «дождь до скольки», «когда будет дождь» stehen in der
  // Vervollstaendigung von 10 von 10 Staedten.
  nowcastNoRadar: [
    (f) => `Дождь в ${f.prep}: когда начнётся и закончится`,
    (f) => `Дождь в ${f.prep}: когда закончится`,
    (f) => `Дождь в ${f.prep} сегодня по часам`,
    // Die zwei kürzesten Stufen sind nicht Zierde: «в Петропавловске-Камчатском» ist 25 Zeichen
    // lang, und ohne sie bliebe genau dieser Ort beim gemeinsamen Titel mit «наукастинг» stehen.
    // Gefunden hat das der eigene Wächter, der für JEDEN Ort einen Titel verlangt.
    (f) => `Дождь в ${f.prep} по часам`,
    (f) => `Дождь в ${f.prep} сегодня`,
  ],
  air: [
    (f) => `Качество воздуха в ${f.prep}: индекс и PM2.5`,
    (f) => `Качество воздуха в ${f.prep}: PM2.5`,
    (f) => `Качество воздуха в ${f.prep}`,
  ],
  climate: [
    (f) => (f.gen ? `Климат ${f.gen} по месяцам: нормы и рекорды` : undefined),
    (f) => (f.gen ? `Климат ${f.gen} по месяцам` : undefined),
  ],
};

/**
 * Der russische Titel dieser Nebenansicht — oder `undefined`, worauf der Aufrufer die nächste
 * Schicht bzw. die gemeinsame Vorlage nimmt.
 *
 * Die Signatur folgt den Schwesterschichten (`view`, `label`, `lang`, `place`), auch wenn `label`
 * hier nicht gebraucht wird: der Name kommt aus der Faktentabelle, nicht von der Aufrufstelle.
 * Gleiche Form heißt gleiche Verdrahtung, und das ist bei vierzehn Schichten in einer Kette mehr
 * wert als ein gesparter Parameter.
 */
export function ruViewTitle(
  view: RuViewTitleView,
  _label: string,
  lang: PageLang | string,
  place: { countryCode?: string; slug?: string; shadowed?: boolean },
): string | undefined {
  const f = ruCityFacts(lang, place);
  if (!f) return undefined;
  const stufen = ANSICHT_TITEL[view];
  if (!stufen) return undefined;
  for (const stufe of stufen) {
    const t = stufe(f);
    if (t === undefined) continue;
    if (titleWidth(t) <= TITLE_BODY_BUDGET) return clampTitle(t);
  }
  return undefined;
}

/** Für den Wächter. */
export const RU_ANSICHT_TITEL = ANSICHT_TITEL;

/** Dasselbe für den Fall, dass der Aufrufer schon geklemmt hat: `clampTitle` ist hier ein No-op,
 *  weil jede Stufe ins Budget passt — der Aufruf steht trotzdem, damit die wörtliche Aufrufkette
 *  der Route unverändert bleibt (sie ist in finished-title-length.test.ts festgenagelt). */
export function ruCityTitleClamped(
  lang: PageLang | string,
  place: { countryCode?: string; slug?: string; shadowed?: boolean },
): string | undefined {
  const t = ruCityTitle(lang, place);
  return t === undefined ? undefined : clampTitle(t);
}
