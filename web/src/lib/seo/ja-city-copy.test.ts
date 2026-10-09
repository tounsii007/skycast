import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { jaCityCopy, jaCityH1, jaCityTitle, jaVerticalLead, JA_VORLAGEN, type JaCityView }
  from "./ja-city-copy";
import { isPollenCoverage, isPollenRegion } from "@/lib/pollen-region";
import {
  JA_STAEDTE, JA_ORTSTEILE, JA_SITZ_SLUGS, istSeiteJaJp, jaStadtFakten, praefekturLohnt,
  type JaStadtFakten,
} from "./ja-city-facts";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { placeLabels } from "./ld-place-labels";
import {
  clampTitle, titleWidth, TITLE_BUDGET, TITLE_SUFFIX_WIDTH, TITLE_BODY_BUDGET,
} from "./title-clamp";
import { composeMetaDesc } from "./meta-description";
import { localizedCity } from "@/lib/place-i18n";
import { JA_CITY_NAMES } from "@/lib/place-ja-city-names";
import { slugify } from "@/lib/slug";
import { LOCALES } from "@/lib/i18n";

/** Die Orte, fuer die eine japanische Zeile existiert: die 851 Gemeinden UND die 104 Ortsteile
 *  der Charge 4b. Jede Zusicherung ueber gerenderten TEXT laeuft hierueber — eine, die nur
 *  JA_STAEDTE pruefte, waere gruen und wuerde von 104 Seiten nichts wissen.
 *
 *  `describe("die Fakten selbst")` bleibt bewusst bei JA_STAEDTE: dort wird zugesichert, dass
 *  jedes `full` auf 市区町村都 endet, und das ist die Zusage „diese Zeile ist eine GEMEINDE“. Fuer
 *  einen Ortsteil ist sie falsch, darum traegt er `traeger` statt `full` und eine eigene Tabelle. */
const ORTSTEIL_ALS_FAKTEN: Record<string, JaStadtFakten> = Object.fromEntries(
  Object.entries(JA_ORTSTEILE).map(([slug, o]) => [slug, { pref: o.pref, chiho: o.chiho, full: o.traeger }]),
);
const ALLE_ORTE: Record<string, JaStadtFakten> = { ...JA_STAEDTE, ...ORTSTEIL_ALS_FAKTEN };

const LANGS = LOCALES.map((l) => l.code);
const jp = (slug: string) => ({ countryCode: "JP", slug, name: slug });

// ── DEN ANZEIGENAMEN SO BILDEN, WIE DIE LAUFZEIT IHN BILDET ───────────────────────────────
//
// Die erste Fassung dieses Tests leitete ihn aus den FAKTEN ab: `f.full.replace(/[市区町村都]$/)`.
// Das streicht auch das 区 — aus 港区 wurde 港, aus 中央区 中央, aus 北区 北. 「港の風速は」 heisst
// „die Windgeschwindigkeit des HAFENS“, 「北の空で」 „am Nordhimmel“. Gemessen wurde damit ein
// Ort, den die Laufzeit nie erzeugt: dort kommt der englische Name des Ortsspeichers herein
// („Minato“), und `localizedCity` macht daraus 港区.
//
// Gefunden hat das ein Muttersprachler beim Gegenlesen, nicht der Autor — und es hat ALLE
// Laengen- und Snippet-Messungen dieses Tests fuer die 23 Tokioter Bezirke verfaelscht.
// Dieselbe Falle wie „der Schluesseltest baut seinen eigenen Ort“.
const EN_VON_SLUG = new Map<string, string>();
for (const en of Object.keys(JA_CITY_NAMES)) EN_VON_SLUG.set(slugify(en), en);

// WO DER SLUG NICHT DIE ENGLISCHE SCHREIBWEISE IST. Der Rueckfall unten nimmt den Slug als
// englischen Namen, und fuer die rund dreissig Orte, deren japanischer Name aus einer aelteren
// Exonymtabelle kommt statt aus JA_CITY_NAMES, traegt das auch — `CITY_LOOKUP` schlaegt
// kleingeschrieben nach. NICHT aber, wenn die Schreibweise einen Makron hat: „Ōta“ wird zu
// „ōta“, und der Slug heisst `ota`. Dann faellt `localizedCity` auf die Eingabe zurueck, und der
// Test misst den Slug statt des Ortes.
//
// Gefunden hat das der Waechter „jeder Faktenslug traegt einen japanischen Anzeigenamen“ selbst,
// beim Dazukommen von `ota` — er ist also auch der Finder fuer jeden weiteren solchen Fall und
// braucht keine eigene Pflegeliste.
const EN_MIT_MAKRON: Readonly<Record<string, string>> = { ota: "Ōta" };

/** Der Anzeigename eines Slugs, auf demselben Weg wie in `jaCityCopy`: ueber `localizedCity`
 *  mit dem englischen Namen. */
function anzeigeName(slug: string): string {
  return localizedCity(EN_VON_SLUG.get(slug) ?? EN_MIT_MAKRON[slug] ?? slug, "ja", "JP");
}

describe("das Tor — Sprache UND Land, nie nur eines", () => {
  it("antwortet fuer ja + JP", () => {
    expect(jaCityTitle("姫路", "ja", jp("himeji"))).toBeTruthy();
    expect(istSeiteJaJp("ja", "JP")).toBe(true);
    expect(istSeiteJaJp("ja", "jp")).toBe(true);
  });

  it("schweigt in jeder anderen Sprache, auch fuer einen japanischen Ort", () => {
    for (const lang of LANGS.filter((l) => l !== "ja")) {
      expect(jaCityTitle("姫路", lang, jp("himeji")), lang).toBeUndefined();
    }
  });

  it("schweigt fuer einen auslaendischen Ort, auch auf Japanisch", () => {
    // DER GEFAEHRLICHE NEGATIVFALL: /ja/weather/italy/rome ist japanisch und darf nichts aus
    // dieser Schicht bekommen. Dieselbe Regel wie bei fr-city-copy, wo die
    // franzoesischsprachigen Nachbarn die gefaehrlichen Faelle sind.
    for (const cc of ["IT", "US", "DE", "KR", "CN", "TW", "FR"]) {
      expect(jaCityTitle("ローマ", "ja", { countryCode: cc, slug: "rome" }), cc).toBeUndefined();
    }
  });

  it("schweigt ohne Land, ohne Slug und fuer einen verdeckten Zwilling", () => {
    expect(jaCityTitle("姫路", "ja", { slug: "himeji" })).toBeUndefined();
    expect(jaCityTitle("姫路", "ja", { countryCode: "JP" })).toBeUndefined();
    expect(jaCityTitle("姫路", "ja", { ...jp("himeji"), shadowed: true })).toBeUndefined();
  });

  it("schweigt fuer einen japanischen Ort OHNE Fakteneintrag", () => {
    // Faellt eine der vier Bedingungen, rendert die Seite wie vorher. Das ist die Obergrenze
    // des Risikos dieser Datei: schlimmstenfalls fehlt der eigene Titel, nie steht ein falscher.
    expect(jaCityTitle("どこか", "ja", jp("nirgendwo-das-es-nicht-gibt"))).toBeUndefined();
  });

  it("KEIN Titel verliert 2週間 an clampTitle — die Praefektur weicht zuerst", () => {
    // Der Befund, der diese Pruefung erzwang: 「つくばみらい（茨城県）の天気——今日・明日・2週間予報」
    // ist 51 Einheiten breit, das Budget sind 49, und `clampTitle` schnitt am letzten noch
    // passenden Trennzeichen — weg war 「2週間」, der Begriff mit 121 von 132 Listen. Zwei der
    // 418 Titel waren betroffen, und die Vorlage hatte diesen Schnitt sogar ABSICHTLICH so
    // gelegt (siehe den dritten Punkt im Kopfkommentar von ja-city-copy): bei einem langen
    // Namen sollte die Fensterliste fallen und nicht der Name. Die Keyword-Messung sagt das
    // Gegenteil, also weicht jetzt die Praefektur.
    //
    // Geprueft wird beides, damit die Regel nicht in eine Richtung verrutscht:
    //   (a) jeder Titel passt OHNE Kuerzung ins Budget
    //   (b) jeder Titel traegt 2週間 — vor UND nach clampTitle
    const zuBreit: string[] = [];
    const ohneFenster: string[] = [];
    for (const slug of Object.keys(ALLE_ORTE)) {
      const name = anzeigeName(slug);
      const t = jaCityTitle(name, "ja", { countryCode: "JP", slug, name });
      if (!t) continue;
      if (titleWidth(t) > TITLE_BODY_BUDGET) zuBreit.push(`${slug}: ${titleWidth(t)} — ${t}`);
      if (!clampTitle(t).includes("2週間")) ohneFenster.push(`${slug}: ${clampTitle(t)}`);
    }
    expect(zuBreit, `ueber dem Budget: ${JSON.stringify(zuBreit)}`).toEqual([]);
    expect(ohneFenster, `2週間 weggeschnitten: ${JSON.stringify(ohneFenster)}`).toEqual([]);
  });

  it("bei den zwei breiten Kana-Namen faellt 今日 — nicht die Praefektur, nicht 予報", () => {
    // Die Reihenfolge der Stufen ist die Entscheidung, und ein Dreher darin waere still: der
    // Titel blieb gueltig und verlore nur die Klammer, die dem Kana-Namen seine Wortgrenze gibt.
    // Darum steht hier beides fest — was die zwei Faelle behalten und was sie abgeben.
    for (const slug of ["tsukubamirai", "kasumigaura"]) {
      const name = anzeigeName(slug);
      const t = jaCityTitle(name, "ja", { countryCode: "JP", slug, name })!;
      expect(t, slug).toContain("（茨城県）");
      expect(t, `${slug} muesste 2週間予報 behalten haben`).toContain("2週間予報");
      expect(t, `${slug} muesste 今日 abgegeben haben`).not.toContain("今日");
    }
    // Und ein kurzer Name gibt NICHTS ab.
    const himeji = jaCityTitle(anzeigeName("himeji"), "ja", jp("himeji"))!;
    expect(himeji).toContain("（兵庫県）");
    expect(himeji).toContain("2週間予報");
  });

  it("die Praefektur faellt, wenn der Name sie schon ENTHAELT", () => {
    // 東広島（広島県）, 東大阪（大阪府）, 西東京（東京都）, 北秋田（秋田県）, 北茨城（茨城県）.
    // Die ersten drei stehen seit der ersten Runde so in der Auslieferung — `pref.startsWith(ja)`
    // fing nur den Namen AM ANFANG der Praefektur. Gemessen sind es genau diese fuenf von 418.
    for (const [slug, pref] of [["higashihiroshima", "広島県"], ["higashiosaka", "大阪府"],
      ["nishi-tokyo-shi", "東京都"], ["kita-akita", "秋田県"], ["kitaibaraki", "茨城県"]] as const) {
      const name = anzeigeName(slug);
      const t = jaCityTitle(name, "ja", { countryCode: "JP", slug, name })!;
      expect(t, `${slug} = ${name}`).not.toContain(`（${pref}）`);
    }
    // Die Gegenrichtung: ein Name, der eine ALTE Provinz seiner Praefektur traegt, behaelt die
    // Klammer — 常陸 ist nicht 茨城, und die Gegenlesung hat 常陸太田（茨城県）ausdruecklich als
    // unauffaellig bestaetigt. Eine Regel, die hier auch zuschlaegt, ist zu scharf.
    const hitachiota = jaCityTitle(anzeigeName("hitachi-ota"), "ja", jp("hitachi-ota"))!;
    expect(hitachiota).toContain("（茨城県）");
  });

  it("`ota` ist jetzt belegt — 大田区 in Tokio, am ausgelieferten Ort gemessen", () => {
    // Hier stand bis zum 07.10.2026 eine Erwartung auf `undefined`: `ota` blieb ohne Zeile, weil
    // es zwei Ōta mit verschiedenen Kanji gibt (大田区 in Tokio, 太田市 in Gunma) und ungeklärt
    // war, welchen die Seite bedient. Die Vorsicht war richtig; die Frage ist jetzt beantwortet.
    //
    // Der Ortsspeicher führt 39 Datensätze, deren Slug `ota` lautet. Die AUSGELIEFERTE Seite
    // /ja/weather/japan/ota stand am 07.10.2026 auf 35,56126 / 139,71605 — das ist 大田区
    // (Wikidata Q217234), Abstand 0,0 km; der Datensatz mit 748.081 Einwohnern, also der
    // größte, was zu der gemessenen Regel passt, dass ein mehrdeutiger Slug die größte Stadt
    // bedient. 太田市 in Gunma hat seinen eigenen Slug.
    //
    // Der NAME kommt nicht aus place-ja-city-names, sondern aus place-major-exonyms, wo
    // 「Ōta → 大田」 schon stand; die Zeile dort bleibt die einzige. Was fehlte, war die
    // Faktenzeile — und damit der Titel 「大田（東京都）の天気——今日・明日・2週間予報」 statt des
    // gemeinsamen 「今日・時間ごと・16日間予報」, und die Absätze aller 18 Ansichten.
    const titel = jaCityTitle("大田", "ja", jp("ota"));
    expect(titel).toBeDefined();
    expect(titel).toContain("東京都");
    expect(titel).toContain("2週間");
    expect(titel).not.toContain("16日間");
  });
});

describe("der Titel traegt, was die japanische Suche tippt", () => {
  it("setzt die Praefektur in vollbreite Klammern, wenn sie etwas sagt", () => {
    expect(jaCityTitle("姫路", "ja", jp("himeji")))
      .toBe("姫路（兵庫県）の天気——今日・明日・2週間予報");
    expect(jaCityTitle("松山", "ja", jp("matsuyama")))
      .toBe("松山（愛媛県）の天気——今日・明日・2週間予報");
    // 「愛媛 松山 天気」 war auf Trends JP die Anfrage auf Platz 1 — genau dieser Fall.
    expect(jaCityTitle("高松", "ja", jp("takamatsu")))
      .toBe("高松（香川県）の天気——今日・明日・2週間予報");
  });

  it("laesst die Praefektur weg, wenn sie nur den Stadtnamen wiederholt", () => {
    expect(jaCityTitle("大阪", "ja", jp("osaka"))).toBe("大阪の天気——今日・明日・2週間予報");
    expect(jaCityTitle("京都", "ja", jp("kyoto"))).toBe("京都の天気——今日・明日・2週間予報");
    expect(jaCityTitle("広島", "ja", jp("hiroshima"))).toBe("広島の天気——今日・明日・2週間予報");
    expect(praefekturLohnt("大阪", "大阪府")).toBe(false);
    expect(praefekturLohnt("姫路", "兵庫県")).toBe(true);
  });

  it("haengt keine zweite Klammer an einen schon geklammerten Namen", () => {
    // `cityLabelWithRegion` klammert mehrdeutige Orte selbst. Zwei Klammerpaare hintereinander
    // sind keine Information, sondern ein Satzzeichenfehler.
    const mit = jaCityTitle("府中（東京都）", "ja", jp("fuchu"));
    expect(mit).toBe("府中（東京都）の天気——今日・明日・2週間予報");
    expect((mit!.match(/（/g) ?? []).length).toBe(1);
  });
});

// ── DIE H1 TRUG DAS LAND IN DER KLAMMER ───────────────────────────────────────────────────────
//
// `seo/locales/ja.ts` setzt 「{c}（{co}）の天気」, und `{co}` ist das LAND: auf einer japanischen
// Seite eines japanischen Orts also 「清水町（日本）の天気」. Es gibt zwei 清水町 — eines in
// 北海道, eines in 静岡県 —, und genau die Klammer, die sie unterscheiden koennte, sagt etwas,
// das der Leser schon weiss und das eine Zeile hoeher in der Brotkrume steht. Die Praefektur ist
// die Sortierebene der japanischen Suche (Messung im Kopf von ja-city-copy); `jaCityTitle` traegt
// sie seit v1.40.15, die H1 trug weiter das Land.
describe("die H1 traegt die Praefektur, nicht das Land", () => {
  it("setzt die Praefektur in die Klammer", () => {
    expect(jaCityH1("姫路", "ja", jp("himeji"))).toBe("姫路（兵庫県）の天気");
    expect(jaCityH1("松山", "ja", jp("matsuyama"))).toBe("松山（愛媛県）の天気");
  });

  it("DER FALL, DER DEN BEFUND AUSGELOEST HAT: 清水町 sagt jetzt, WELCHES", () => {
    // 「清水町（日本）の天気」 war die ausgelieferte H1. In Japan gibt es zwei 清水町 — eines in
    // 北海道, eines in 静岡県 —, und die Klammer unterschied sie nicht.
    //
    // DER KORPUS FUEHRT NUR EINES, und das ist eine Messung und keine Nebensache: die
    // Faktentabelle kennt 清水町 unter dem Slug `fushimi` (静岡県), das hokkaidoische nicht. Die
    // erste Fassung dieses Tests suchte nach einem Slug `shimizu*`, fand nichts und waere mit
    // `h1s = []` GRUEN durchgelaufen — die Abstandszusage darin hat es gemeldet. Was hier
    // zugesichert wird, ist deshalb der eine Ort, den es gibt.
    const h1 = jaCityH1(anzeigeName("fushimi"), "ja", jp("fushimi"));
    expect(h1, "der Slug `fushimi` ist aus der Faktentabelle verschwunden").toBeTruthy();
    expect(h1).not.toContain("日本");
    expect(h1).toBe("清水町（静岡県）の天気");
  });

  it("KEINE H1 nennt das Land, und JEDE nennt den Ort und 天気 — ueber alle Orte", () => {
    const schlimm: string[] = [];
    for (const slug of Object.keys(ALLE_ORTE)) {
      const roh = anzeigeName(slug);
      const stamm = ALLE_ORTE[slug]!.pref.replace(/[県府都]$/u, "");
      const stadt = { ...jp(slug), regionName: stamm } as unknown as Parameters<typeof cityLabelWithRegion>[1];
      const h1 = jaCityH1(cityLabelWithRegion(roh, stadt, "ja"), "ja", jp(slug));
      if (!h1) { schlimm.push(`${slug}: keine H1`); continue; }
      if (h1.includes("日本")) schlimm.push(`${slug}: nennt das Land — ${h1}`);
      if (!h1.startsWith(roh)) schlimm.push(`${slug}: beginnt nicht mit dem Ort — ${h1}`);
      if (!h1.endsWith("の天気")) schlimm.push(`${slug}: endet nicht auf の天気 — ${h1}`);
      // Zwei Klammerpaare hintereinander sind ein Satzzeichenfehler — derselbe Vertrag wie beim
      // Titel, und die Route liefert bei 12 der 104 Ortsteile ein doppelt geklammertes Etikett.
      if ((h1.match(/（/gu) ?? []).length > 1) schlimm.push(`${slug}: zwei Klammerpaare — ${h1}`);
    }
    expect(schlimm, `${schlimm.length} H1 mit Befund:\n${schlimm.slice(0, 30).join("\n")}`).toEqual([]);
  });

  it("haengt an einen schon geklammerten Namen keine zweite Klammer", () => {
    expect(jaCityH1("府中（東京都）", "ja", jp("fuchu"))).toBe("府中（東京都）の天気");
    expect(jaCityH1("甘木（朝倉市）（福岡）", "ja", jp("amagi"))).toBe("甘木（朝倉市）の天気");
  });

  it("die Praefektur faellt, wenn der Name sie schon enthaelt oder wie sie heisst", () => {
    expect(jaCityH1("東京", "ja", jp("tokyo"))).toBe("東京の天気");
    expect(jaCityH1(anzeigeName("kitaibaraki"), "ja", jp("kitaibaraki"))).toBe("北茨城の天気");
  });

  it("das Tor: undefined fuer jede andere Sprache und jedes andere Land", () => {
    // Fuer /ja/weather/italy/rome bleibt 「ローマ（イタリア）の天気」 richtig — eine gemeinsame
    // Vorlage kann keine Praefektur kennen, die es nur in Japan gibt.
    for (const lang of LANGS.filter((l) => l !== "ja")) {
      expect(jaCityH1("姫路", lang, jp("himeji")), lang).toBeUndefined();
    }
    for (const cc of ["IT", "US", "DE", "CN", "KR"]) {
      expect(jaCityH1("ローマ", "ja", { countryCode: cc, slug: "rome" }), cc).toBeUndefined();
    }
    expect(jaCityH1("どこか", "ja", jp("nirgendwo-das-es-nicht-gibt"))).toBeUndefined();
  });

  it("H1 und Titel nennen dieselbe Praefektur — zwei Quellen waeren eine zu viel", () => {
    // Der Titel hat seine Leiter und kann die Klammer abgeben; die H1 hat keine. Wo der Titel
    // sie TRAEGT, muss es dieselbe sein — sonst sagt die Seite zwei Dinge.
    const auseinander: string[] = [];
    for (const slug of Object.keys(ALLE_ORTE)) {
      const name = anzeigeName(slug);
      const t = jaCityTitle(name, "ja", jp(slug))!;
      const h1 = jaCityH1(name, "ja", jp(slug))!;
      const kt = t.match(/（([^）]*)）/u)?.[1];
      const kh = h1.match(/（([^）]*)）/u)?.[1];
      if (kt && kh && kt !== kh) auseinander.push(`${slug}: Titel 「${kt}」, H1 「${kh}」`);
    }
    expect(auseinander, auseinander.join("\n")).toEqual([]);
  });
});

describe("das gemessene Vokabular, ueber ALLE Orte der Tabelle", () => {
  // HIER STAND „auf demselben Weg wie im Aufrufer“ — und das war FALSCH. Die Route baut das
  // Etikett mit `cityLabelWithRegion` (weather/[...slug]/page.tsx:90), nicht mit `localizedCity`
  // allein, und bei einem mehrdeutigen Slug haengt die dort die Praefektur als weitere Klammer
  // an. Dieser Waechter prueft also bis zum 09.10.2026 eine Zeichenkette, die die Seite nie
  // ausgeliefert hat — gefunden vom ersten Gegenlese-Tor der Charge 4b, das die 12 betroffenen
  // Slugs benannte (amagi, aobadai, arai, furukawa, hanawa, ishikawa, iwai, mizusawa, ryuo,
  // sawara, shimoda, yono). Bei 「青葉台（横浜市青葉区）（神奈川）」 waren das 61 Einheiten, wonach
  // `clampTitle` am 「——」 schnitt und nur 「今日」 stehen blieb: genau der Defekt, den diese
  // Charge beheben soll, unentdeckt unter einem gruenen Test.
  //
  // Jetzt laeuft der Waechter ueber DENSELBEN Weg wie die Route. `jaCityTitle` raeumt die zweite
  // Klammer ab, und beides zusammen ist die Zusage.
  const titel = Object.keys(ALLE_ORTE).map((slug) => {
    const roh = anzeigeName(slug);
    // `regionName` MUSS gesetzt sein, sonst gibt `cityLabelWithRegion` den Namen unveraendert
    // zurueck und dieser Waechter prueft wieder den falschen Weg — die Gegenprobe unten hat
    // genau das gemeldet, als der Stub ihn noch nicht trug. Gesetzt wird der Praefekturstamm
    // (神奈川 statt 神奈川県) und nicht das englische admin1 des Ortsspeichers: `localizedRegion`
    // findet die kuratierte Zeile auch unter ihrem japanischen Wert, und fuer die FORM, die hier
    // geprueft wird — Name plus angehaengte Klammer —, ist das deckungsgleich.
    const stamm = ALLE_ORTE[slug]!.pref.replace(/[県府都]$/u, "");
    const stadt = { ...jp(slug), regionName: stamm } as unknown as Parameters<typeof cityLabelWithRegion>[1];
    const label = cityLabelWithRegion(roh, stadt, "ja");
    return { slug, roh, label, titel: jaCityTitle(label, "ja", jp(slug))! };
  });

  it("deckt die ganze Tabelle ab", () => {
    expect(titel.length).toBeGreaterThanOrEqual(190);
    expect(titel.every((t) => !!t.titel)).toBe(true);
  });

  it("kein Titel traegt ZWEI Klammerpaare — auch nicht ueber den Weg der Route", () => {
    const doppelt = titel.filter((t) => (t.titel.match(/（/gu) ?? []).length > 1);
    expect(doppelt.map((t) => `${t.slug}: ${t.titel}`),
      `${doppelt.length} Titel mit zwei Klammerpaaren`).toEqual([]);

    // DER ABSTAND: der Weg der Route MUSS fuer mindestens einen Ort eine zweite Klammer
    // erzeugen, sonst prueft die Zusage oben nichts — sie waere auch gruen, wenn
    // `cityLabelWithRegion` gar nicht mehr gerufen wird.
    const mitZweiter = titel.filter((t) => (t.label.match(/（/gu) ?? []).length > 1);
    expect(mitZweiter.length,
      "cityLabelWithRegion haengt nirgends mehr eine zweite Klammer an — wird es noch gerufen?")
      .toBeGreaterThanOrEqual(1);
  });

  it("KEIN Titel sagt 16日間 — null von 132 gemessenen Listen fuehren es", () => {
    const schlimm = titel.filter((t) => t.titel.includes("16日間"));
    expect(schlimm.map((t) => t.slug)).toEqual([]);
  });

  it("JEDER Titel fuehrt 明日 und 2週間", () => {
    // 125 von 132 Listen tragen 明日, 121 von 132 tragen 2週間 (52 Mal auf Platz 1).
    const ohne = titel.filter((t) => !t.titel.includes("明日") || !t.titel.includes("2週間"));
    expect(ohne.map((t) => t.slug)).toEqual([]);
  });

  it("JEDER Titel fuehrt den Ortsnamen und 天気", () => {
    // Geprueft wird gegen `roh`, den Namen aus der Namensschicht — NICHT gegen `label`. Seit
    // `jaCityTitle` die zweite Klammer abraeumt, sind die beiden fuer die 12 mehrdeutigen Slugs
    // verschieden: das Etikett der Route lautet 「甘木（朝倉市）（福岡）」, der Titel beginnt mit
    // 「甘木（朝倉市）」. Die Zusage, die etwas wert ist, ist die ueber den NAMEN.
    const ohne = titel.filter((t) => !t.titel.startsWith(t.roh) || !t.titel.includes("天気"));
    expect(ohne.map((t) => `${t.slug}: ${t.titel}`)).toEqual([]);
  });

  it("JEDER fertige Titel bleibt im Laengenbudget", () => {
    // Das ist die Messung, die der deutsche Lauf teuer gelernt hat: geprueft wird der FERTIGE
    // Titel samt Markenzusatz, nicht die Vorlage. 「ひたちなか（茨城県）」 ist der laengste Kopf.
    const zu_breit = titel
      .map((t) => ({ ...t, fertig: clampTitle(t.titel) }))
      .filter((t) => titleWidth(t.fertig) + TITLE_SUFFIX_WIDTH > TITLE_BUDGET);
    expect(zu_breit.map((t) => `${t.slug}: ${titleWidth(t.fertig) + TITLE_SUFFIX_WIDTH} ${t.fertig}`))
      .toEqual([]);
  });

  it("der Deckel kuerzt die LISTE, nicht den Ortsnamen", () => {
    // `clampTitle` wirft den Schwanz hinter dem Trennzeichen weg. Steht das Trennzeichen vor der
    // Fensterliste, verliert ein langer Name die Liste und behaelt Name, Praefektur und 天気.
    for (const t of titel) {
      expect(clampTitle(t.titel).startsWith(t.roh), `${t.slug}: ${clampTitle(t.titel)}`).toBe(true);
    }
  });

  it("setzt keine halbbreite Klammer und kein ASCII-Satzzeichen in den japanischen Satz", () => {
    // lib/i18n-punctuation hat fuer `ja` die vollbreiten Formen festgelegt, nachdem zwei
    // Muttersprachler die halbbreiten unabhaengig als Defekt bestaetigt hatten.
    const schlimm = titel.filter((t) => /[(),;:?]/.test(t.titel.replace(/\d/g, "")));
    expect(schlimm.map((t) => t.titel)).toEqual([]);
  });
});

describe("die Fakten selbst", () => {
  it("jede Zeile traegt Praefektur, Landesteil und Vollform", () => {
    for (const [slug, f] of Object.entries(JA_STAEDTE)) {
      expect(f.pref, slug).toMatch(/^.{2,5}[都道府県]$/u);
      expect(f.chiho, slug).toBeTruthy();
      // 都 steht mit, und das hat der Test gefunden, nicht der Autor: Tokio ist eine
      // METROPOLREGION (東京都) und keine Gemeinde, also ist dort `full` gleich `pref`. Die
      // Titelvorlage faellt deswegen richtig aus — `praefekturLohnt` sieht, dass 東京都 mit
      // 東京 beginnt, und laesst die Klammer weg.
      expect(f.full, slug).toMatch(/[市区町村都]$/u);
    }
  });

  it("jaStadtFakten antwortet nur fuer Japan", () => {
    expect(jaStadtFakten(jp("himeji"))?.pref).toBe("兵庫県");
    expect(jaStadtFakten({ countryCode: "KR", slug: "himeji" })).toBeUndefined();
    expect(jaStadtFakten({ slug: "himeji" })).toBeUndefined();
  });

  it("der Landesteil passt zur Praefektur", () => {
    // Der Landesteil ist aus der Praefektur ABGELEITET. Diese Pruefung haelt fest, dass die
    // Ableitung nicht durch eine Handkorrektur auseinandergelaufen ist.
    const gesehen = new Map<string, string>();
    for (const [slug, f] of Object.entries(JA_STAEDTE)) {
      const vorher = gesehen.get(f.pref);
      if (vorher) expect(f.chiho, `${slug}: ${f.pref}`).toBe(vorher);
      else gesehen.set(f.pref, f.chiho);
    }
    expect(gesehen.get("兵庫県")).toBe("近畿");
    expect(gesehen.get("北海道")).toBe("北海道");
    expect(gesehen.get("福岡県")).toBe("九州");
  });
});

describe("die Einhaengung in die Route", () => {
  it("jaCityTitle steht in BEIDEN Zweigen der Metadaten", () => {
    // Dieselbe Zusicherung, die de-city-copy.test fuer deCityTitle fuehrt: der kuratierte und
    // der geokodierte Zweig bauen den Titel getrennt, und beim deutschen Gegenstueck bekam
    // zuerst nur einer von beiden den eigenen Titel.
    const route = readFileSync(
      join(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx"), "utf8");
    expect((route.match(/jaCityTitle\(/g) ?? []).length,
      "jaCityTitle muss in beiden Zweigen stehen").toBeGreaterThanOrEqual(2);
    expect(route).toContain('from "@/lib/seo/ja-city-copy"');
  });
});

// ── DIE ANSICHTSABSÄTZE ───────────────────────────────────────────────────────────────────

/** Das Produktwort, das der ERSTE Satz jeder Ansicht tragen muss. Gemessen über die
 *  Google-Autovervollständigung für 「<Stadt> 天気 」 an 132 japanischen Städten (06.10.2026)
 *  plus eine Kandidatenprüfung je Ansicht. Die Alternativen stehen als ODER, weil das
 *  Faktenblatt für mehrere Ansichten zwei zulässige Wörter freigegeben hat. */
const PRODUKTWORT: Readonly<Record<JaCityView, readonly string[]>> = {
  weather: ["天気"],
  nowcast: ["雨雲レーダー"],
  air: ["大気汚染"],
  uv: ["紫外線"],
  climate: ["平年値"],
  history: ["過去の天気", "昨日の天気"],
  // 1か月予報 mit か, nicht mit ヶ: das Haus schreibt か月 (gemessen 119 gegen 6 im Bestand),
  // und die Ansicht selbst sagt 「今後1か月間」. Dieser Eintrag trug zuerst die ヶ-Form — der
  // Wächter hätte also genau die Schreibweise verlangt, die er verbietet.
  // `長期予報` steht voran, weil die Ansicht in Navigation und Brotkrume so heißt.
  longrange: ["長期予報", "1か月予報"],
  besttime: ["ベストシーズン"],
  heat: ["熱中症"],
  fire: ["乾燥注意報", "林野火災"],
  mountain: ["山の天気"],
  solar: ["日射量"],
  wind: ["風速", "風の予報"],
  // 有効積算温度 und nicht 積算気温: das Produkt schreibt es so (farming-site-facts-locales,
  // `thermalTimeFast`), und 積算気温 kommt im ganzen Bestand NULL Mal vor. Der alte Eintrag
  // hier verlangte also genau das Wort, das die Ansicht nicht kennt.
  farming: ["土壌水分", "有効積算温度"],
  soaring: ["サーマル"],
  confidence: ["天気予報"],
  // 河川水位 ist gestrichen: die Ansicht rechnet GloFAS-ABFLUSS, und ihr eigenes FAQ beantwortet
  // 「これは公式の河川水位計ですか？」 mit 「いいえ」. Ein Wächter, der 河川水位 verlangt, hätte
  // jede korrekte Vorlage durchfallen lassen — er setzte den Wert, den er prüfen soll.
  flood: ["洪水", "河川流量"],
  outdoor: ["服装", "お出かけ"],
};

const VIEWS = Object.keys(JA_VORLAGEN) as JaCityView[];
const SLUGS = Object.keys(ALLE_ORTE);

/** Alle Absätze, die die Schicht über alle Orte und Ansichten erzeugt. */
function alleAbsaetze(): Array<{ slug: string; view: JaCityView; text: string }> {
  const out: Array<{ slug: string; view: JaCityView; text: string }> = [];
  for (const slug of SLUGS) {
    const f = ALLE_ORTE[slug]!;
    const name = anzeigeName(slug);
    for (const view of VIEWS) {
      const t = jaCityCopy(view, "ja", { countryCode: "JP", slug, name });
      if (t) out.push({ slug, view, text: t });
    }
  }
  return out;
}

describe("jaCityCopy — das Tor", () => {
  it("antwortet fuer jede Ansicht und jeden Ort der Tabelle", () => {
    const fehlt: string[] = [];
    for (const slug of SLUGS) {
      for (const view of VIEWS) {
        if (!jaCityCopy(view, "ja", { countryCode: "JP", slug, name: slug })) {
          fehlt.push(`${slug}/${view}`);
        }
      }
    }
    expect(fehlt, `ohne Absatz: ${fehlt.slice(0, 10).join(", ")}`).toEqual([]);
    expect(SLUGS.length * VIEWS.length).toBeGreaterThanOrEqual(18 * 195);
  });

  it("schweigt in jeder anderen Sprache", () => {
    for (const lang of LANGS.filter((l) => l !== "ja")) {
      expect(jaCityCopy("weather", lang, { countryCode: "JP", slug: "himeji", name: "姫路" }), lang)
        .toBeUndefined();
    }
  });

  it("schweigt fuer einen auslaendischen Ort auf Japanisch", () => {
    // Der gefaehrliche Negativfall: /ja/weather/italy/rome ist japanisch und bekommt nichts.
    for (const cc of ["IT", "US", "KR", "CN", "TW", "DE", "FR"]) {
      expect(jaCityCopy("weather", "ja", { countryCode: cc, slug: "rome", name: "ローマ" }), cc)
        .toBeUndefined();
    }
  });

  it("kennt KEINE Pollenansicht", () => {
    // Japan liegt ausserhalb des CAMS-Europa-Gebiets, aus dem Open-Meteo die Pollenwerte
    // bezieht — jeder Wert ist dort null. Ein Absatz waere die Beschreibung einer LEEREN
    // Seite, und das ist etwas anderes als eine Seite, die nur nicht indexiert wird.
    expect(Object.keys(JA_VORLAGEN)).not.toContain("pollen");
    expect(isPollenCoverage(34.82, 134.7), "Himeji liegt ausserhalb").toBe(false);
    expect(isPollenRegion("JP"), "JP ist kein Pollenland").toBe(false);
    // Und die Umsetzungstabelle darf ihn auch nicht ueber einen anderen Namen hereinlassen.
    expect(jaVerticalLead("pollen", "ja", { countryCode: "JP", slug: "himeji", name: "姫路" }))
      .toBeUndefined();
  });

  it("jaVerticalLead setzt `rain` auf `nowcast` um", () => {
    // Ohne diese EINE Zeile bliebe die Ansicht mit der hoechsten gemessenen japanischen
    // Nachfrage ohne Lead — 雨雲レーダー stand in 114 von 132 Listen, 45 Mal auf Platz 1.
    const lead = jaVerticalLead("rain", "ja", { countryCode: "JP", slug: "himeji", name: "姫路" });
    expect(lead).toBeTruthy();
    expect(lead).toContain("雨雲レーダー");
  });
});

describe("jaCityCopy — was in jedem Absatz stehen muss", () => {
  const absaetze = alleAbsaetze();

  it("laesst keinen Platzhalter stehen", () => {
    const rest = absaetze.filter((a) => /[{}]/.test(a.text));
    expect(rest.map((a) => `${a.slug}/${a.view}: ${a.text.slice(0, 40)}`)).toEqual([]);
  });

  it("nennt den Ortsnamen in JEDEM Absatz", () => {
    // Ohne ihn waere der Absatz auf allen 200 Staedten derselbe — genau der Fehler, der im
    // Franzoesischen 841 woertlich gleiche Absaetze von 3.003 erzeugte.
    const ohne = absaetze.filter((a) => {
      const name = anzeigeName(a.slug);
      return !a.text.includes(name);
    });
    expect(ohne.map((a) => `${a.slug}/${a.view}`)).toEqual([]);
  });

  it("traegt das Produktwort der Ansicht im ERSTEN Satz", () => {
    // `composeMetaDesc` schneidet an der ersten Satzgrenze, und dieser erste Satz wird die
    // Google-Beschreibung. Ein Produktwort im zweiten Satz ist fuer das Snippet nicht da.
    const ohne = absaetze.filter((a) => {
      const erster = a.text.split("。")[0]!;
      return !PRODUKTWORT[a.view].some((w) => erster.includes(w));
    });
    expect(ohne.map((a) => `${a.slug}/${a.view}: ${a.text.split("。")[0]}`)).toEqual([]);
  });

  it("kein Absatz nennt den Landesteil ZWEIMAL", () => {
    // 「九州地方の北九州の大気汚染を…」 — sechs Zeichen, 九州 zweimal. Dieselbe Bauart wie
    // 「沖縄地方の沖縄」, nur eine Stufe spaeter gefunden: `landesteilLohnt` prueft Praefixe in
    // beide Richtungen, und der Landesteil MITTEN im Namen lief durch. Gemessen betrifft es
    // genau 北九州 (福岡県) und 南九州 (鹿児島県) — bei 沖縄市 hatte die Unterdrueckung gefeuert,
    // weil Landesteil und Praefektur dort zufaellig dieselben Zeichen tragen.
    // Geprueft werden NUR die Orte, deren Name den Landesteil enthaelt. 「東北地方の仙台」 ist
    // keine Tautologie, sondern die normale Form — die erste Fassung dieses Tests pruefte jedes
    // Rendering und meldete 2.290 Absaetze, also genau nicht den Mangel.
    const doppelt: string[] = [];
    for (const [slug, f] of Object.entries(ALLE_ORTE)) {
      const name = anzeigeName(slug);
      if (!name.includes(f.chiho)) continue;
      for (const view of VIEWS) {
        const t = jaCityCopy(view, "ja", { countryCode: "JP", slug, name });
        if (t && t.includes(`${f.chiho}地方の`)) doppelt.push(`${slug}/${view}: ${name}`);
      }
    }
    expect(doppelt, `Landesteil zweimal: ${JSON.stringify(doppelt.slice(0, 8))}`).toEqual([]);
    // Und die Gegenprobe, dass die Regel ueberhaupt etwas tut: die beiden Namen MUESSEN ihren
    // Landesteil enthalten, sonst prueft der Test eine Bedingung, die nie eintritt.
    for (const slug of ["kitakyushu", "minamikyushu"]) {
      const f = ALLE_ORTE[slug];
      if (!f) continue;
      expect(anzeigeName(slug), slug).toContain(f.chiho);
    }
  });

  it("ein Name, den ZWEI Staedte tragen, bekommt nie denselben Absatz", () => {
    // Die Gegenlesung hat es gefunden: 府中市 steht in 東京都 und in 広島県, beide Seiten hatten
    // dieselbe Vorlage gezogen, und die nennt keine Praefektur — der erste Satz war ZEICHENGLEICH.
    // Das nimmt dem Leser den einzigen Satz, der ihm sagt, wo er ist.
    //
    // Geprueft wird die Eigenschaft und nicht der Einzelfall: fuer JEDEN Anzeigenamen, den mehr
    // als ein Slug traegt, duerfen zwei Orte nicht denselben Absatz bekommen, sobald sie in
    // VERSCHIEDENEN Praefekturen liegen. Dubletten DESSELBEN Ortes (港区, 大和, ひたちなか市 haben
    // je zwei Slugs fuer eine Stadt) sind davon ausgenommen — dort ist derselbe Text richtig.
    const nachName = new Map<string, string[]>();
    for (const slug of Object.keys(ALLE_ORTE)) {
      const n = anzeigeName(slug);
      nachName.set(n, [...(nachName.get(n) ?? []), slug]);
    }
    const gleich: string[] = [];
    for (const [name, slugs] of nachName) {
      if (slugs.length < 2) continue;
      for (let i = 0; i < slugs.length; i++) {
        for (let j = i + 1; j < slugs.length; j++) {
          const a = slugs[i]!;
          const b = slugs[j]!;
          if (ALLE_ORTE[a]!.pref === ALLE_ORTE[b]!.pref) continue;
          for (const view of VIEWS) {
            const ta = jaCityCopy(view, "ja", { countryCode: "JP", slug: a, name });
            const tb = jaCityCopy(view, "ja", { countryCode: "JP", slug: b, name });
            if (ta && ta === tb) gleich.push(`${name} ${a}~${b}/${view}`);
          }
        }
      }
    }
    expect(gleich, `zeichengleicher Absatz: ${JSON.stringify(gleich.slice(0, 8))}`).toEqual([]);
    // Gegenprobe: es MUSS mindestens einen solchen Namen geben, sonst prueft der Test nichts.
    const geteilt = [...nachName.entries()].filter(([, s]) => s.length > 1
      && new Set(s.map((x) => ALLE_ORTE[x]!.pref)).size > 1);
    expect(geteilt.length, "kein Name in zwei Praefekturen — steht die Regel noch?")
      .toBeGreaterThanOrEqual(1);
  });

  it("keine Vorlage gibt der TABELLE eine Laenge", () => {
    // Ein Zeitfenster darf ein PLAZO sein, aber keine Produktbezeichnung der Tabelle. Der
    // Unterschied ist nachzaehlbar: das Raster rendert sechzehn Zeilen (`forecast_days=16`,
    // `forecastDays` ungeschnitten, `CityForecastDays` rendert jeden Eintrag), und ein Satz, der
    // 「2週間先まで…日ごとの表」 sagt, behauptet vierzehn. Der Leser kann die Zeilen zaehlen.
    //
    // Gefunden am 07.10.2026 im Austausch mit der spanischen Parallelsitzung, wo derselbe Fall in
    // zwei Vorlagen lag („la previsión a 14 días“ — der bestimmte Artikel macht aus dem Fenster
    // ein Element der Seite). Auf Japanisch loest es 「以上」: 「2週間以上先まで」 nennt eine
    // erreichte Marke und keine Obergrenze, und der gemessene Begriff 2週間 bleibt im Text.
    //
    // Geprueft wird die Konstruktion, nicht die Zahl: eine Zahl mit 週間 oder 日間, auf die
    // innerhalb desselben Satzes ein Wort fuer Tabelle oder Liste folgt, braucht ein 以上 (oder
    // あまり) dazwischen. Gemessen sind es drei Stellen, alle mit 以上.
    const SCHRANKE = /\d+(?:週間|日間)(?![^。]{0,6}(?:以上|あまり))[^。]{0,16}?(?:表|一覧)/u;
    const schlimm: string[] = [];
    for (const [view, pool] of Object.entries(JA_VORLAGEN)) {
      pool.forEach((v, i) => {
        const m = SCHRANKE.exec(v);
        if (m) schlimm.push(`${view}/${i}: …${m[0]}…`);
      });
    }
    expect(schlimm, `gibt der Tabelle eine Laenge: ${JSON.stringify(schlimm)}`).toEqual([]);

    // Und die Gegenrichtung: findet das Muster NICHTS mehr, weil kein Zeitfenster mehr vor einem
    // Tabellenwort steht, prueft der Waechter nichts. Darum muss die entschaerfte Form vorkommen.
    const mitIstGut = Object.values(JA_VORLAGEN).flat()
      .filter((v) => /\d+(?:週間|日間)以上/u.test(v)).length;
    expect(mitIstGut, "kein Zeitfenster mit 以上 — steht die Regel noch?").toBeGreaterThanOrEqual(3);

    // UND DAS MUSTER MUSS UNTERSCHEIDEN KOENNEN. Ein gruener Waechter, der auch den Mangel
    // durchlaesst, prueft nichts — darum stehen hier die Formen, die er fangen MUSS, und die, die
    // er durchlassen muss. Die ersten drei sind die Woertlichkeiten, die bis heute in der Datei
    // standen beziehungsweise in der gemeinsamen Vorlage stehen.
    for (const schlecht of [
      "{prefIn}{name}の天気を2週間先まで日ごとに見渡せる表には、日付と",
      "今日と明日の1時間ごとの推移から2週間先に続く日ごとの表までを",
      "16日間先まで続く日ごとの表に",
    ]) expect(SCHRANKE.test(schlecht), `muesste greifen: ${schlecht}`).toBe(true);
    for (const gut of [
      "{prefIn}{name}の天気を2週間以上先まで日ごとに見渡せる表には、日付と",
      "今日と明日の1時間ごとの推移から2週間以上先に続く日ごとの表までを",
      "はじめの2週間あまりを日ごとの予報として並べ、そこから先の表は",
      // Ein Zeitfenster als PLAZO, mit dem Tabellenwort in einem ANDEREN Satz: erlaubt.
      "2週間先までの流れを無理なく追えます。表は別の文にあります",
    ]) expect(SCHRANKE.test(gut), `muesste durchlassen: ${gut}`).toBe(false);
  });

  it("sagt NIRGENDS 16日間", () => {
    // Null von 132 gemessenen Autovervollstaendigungslisten fuehren es. Das japanische Wort
    // fuer das lange Fenster ist 2週間 (121 von 132, 52 Mal auf Platz 1).
    expect(absaetze.filter((a) => a.text.includes("16日間")).map((a) => a.slug)).toEqual([]);
  });

  it("setzt kein ASCII-Satzzeichen in den japanischen Satz", () => {
    // lib/i18n-punctuation hat fuer `ja` die vollbreiten Formen festgelegt, nachdem zwei
    // Muttersprachler die halbbreiten unabhaengig als Defekt bestaetigt hatten. Ziffern und
    // die Fachkuerzel (PM2.5, US AQI, WBGT, Open-Meteo, ECMWF) sind keine Satzzeichen.
    const schlimm = absaetze.filter((a) => {
      const ohneFach = a.text
        .replace(/PM2\.5|PM10|US AQI|WBGT|Open-Meteo|ECMWF|ICON|GFS|GEM/g, "")
        .replace(/\d/g, "");
      return /[,;:?!'"]/.test(ohneFach);
    });
    expect(schlimm.map((a) => `${a.slug}/${a.view}`)).toEqual([]);
  });

  it("bleibt im Laengenband 90 bis 160 Zeichen", () => {
    // Bing meldet CJK-Beschreibungen unter etwa 100 Zeichen als zu kurz (ruleId 118, 209
    // Seiten am 13.09.2026, davon 49 von 50 Stichproben zh/ja/ko), und ueber 160 schneidet
    // die SERP ab. Gemessen wird der GERENDERTE Absatz, nicht die Vorlage.
    const raus = absaetze
      .map((a) => ({ ...a, n: a.text.length }))
      .filter((a) => a.n < 90 || a.n > 160);
    expect(raus.map((a) => `${a.slug}/${a.view}: ${a.n}`)).toEqual([]);
  });

  it("der erste Satz traegt allein 60 bis 95 Zeichen", () => {
    // EINE BENANNTE AUSNAHME, und ausdruecklich KEINE hoehere Schranke. 春田（名古屋市中川区）
    // traegt im Namen elf Zeichen, wo eine Gemeinde zwei bis vier traegt, und sein erster Satz
    // misst darum 96. Die 95 um eins hochzusetzen waere von einem Abschwaechen nicht zu
    // unterscheiden — die Schranke haelt weiter fuer alle anderen 954 Orte, und ein 97 bei
    // DIESEM Ort faellt weiterhin auf.
    //
    // Der Preis ist tragbar: `composeMetaDesc` deckelt hart bei 109, der Satz bleibt also
    // vollstaendig. Die Alternative waere, die Bezirkskette aus dem Namen zu nehmen
    // (春田（名古屋市）), aber die hat die Gegenlesung der Charge 4a ausdruecklich so gewaehlt.
    const LANGE_TRAEGERKETTE: Record<string, number> = { haruta: 96 };
    const raus = absaetze
      .map((a) => ({ ...a, n: a.text.split("。")[0]!.length }))
      .filter((a) => a.n < 60 || a.n > (LANGE_TRAEGERKETTE[a.slug] ?? 95));
    expect(raus.map((a) => `${a.slug}/${a.view}: ${a.n}`)).toEqual([]);

    // DER ABSTAND: die Ausnahme darf nicht leer laufen. Verschwindet der Ort oder wird sein
    // Satz kuerzer, soll die Zeile hier auffallen und nicht stumm mitlaufen.
    const genutzt = Object.keys(LANGE_TRAEGERKETTE)
      .filter((s) => absaetze.some((a) => a.slug === s && a.text.split("。")[0]!.length > 95));
    expect(genutzt, "tote Ausnahme in LANGE_TRAEGERKETTE").toEqual(Object.keys(LANGE_TRAEGERKETTE));
  });
});

describe("jaCityCopy — die Praefektur wiederholt den Stadtnamen nicht", () => {
  const absaetze = alleAbsaetze();

  it("schreibt nirgends 東京都の東京, 大阪府の大阪 oder dergleichen", () => {
    // DER BEFUND DER ENTWURFSLAEUFE: zwei von drei haben dieselbe Stelle gemeldet. Zwoelf
    // Vorlagen trugen 「{pref}の{name}」, und bei den fuenfzehn Praefekturen, deren Hauptstadt
    // wie sie heisst, ergibt das 「東京都の東京」. Behoben ueber {prefIn} / {prefKlammer},
    // die die Praefektur weglassen — strukturell, nicht durch eine Formulierung.
    const schlimm: string[] = [];
    for (const a of absaetze) {
      const name = anzeigeName(a.slug);
      const f = ALLE_ORTE[a.slug]!;
      // HOKKAIDO IST VON AUSSEN NICHT ENTSCHEIDBAR, und das hat erst Charge 4b aufgedeckt.
      // Dort ist der Landesteil ZEICHENGLEICH mit der Praefektur: 「北海道の上磯（北斗市）」
      // entsteht aus `{chihoIn}` und ist richtig, sieht im gerenderten Text aber genauso aus wie
      // ein 「北海道の」 aus `{prefIn}`, das hier gemeldet werden soll. Vor 4b fiel das nicht auf,
      // weil `praefekturLohnt` fuer hokkaidoische GEMEINDEN true gibt und der Zweig nie lief —
      // erst ein Name mit 市 in der Mitte (die Traegerkette) dreht das um.
      //
      // Dass `{prefIn}` bei einem geklammerten Namen strukturell wegfaellt, sichert der Test
      // „haengt keine zweite Klammer an einen schon geklammerten Namen“ unten ohnehin zu; hier
      // geht also keine Zusage verloren, nur eine, die sie nicht treffen kann.
      //
      // ENG GEFASST, und das hat das zweite Gegenlese-Tor erzwungen: die Ausnahme stand erst als
      // `f.chiho === f.pref` allein da. Das ist fuer JEDEN hokkaidoischen Ort wahr und nahm damit
      // 30 Zeilen × 18 Ansichten = 540 Absaetze aus der Zusicherung — begruendet mit genau EINER
      // Zeile. Heute kostete das nichts (fuer die 29 Gemeinden gibt `praefekturLohnt` true, der
      // Zweig lief nie), aber was ueberlebt, ist die Ausnahme und nicht ihr Grund. Verlangt wird
      // jetzt auch die Klammer: nur sie dreht `praefekturLohnt` auf false und erzeugt den
      // Fehlalarm. Damit sind es 18 Absaetze statt 540.
      if (f.chiho === f.pref && (name.includes("（") || name.includes("("))) continue;
      if (!praefekturLohnt(name, f.pref)) {
        if (a.text.includes(`${f.pref}の${name}`) || a.text.includes(`${name}（${f.pref}）`)) {
          schlimm.push(`${a.slug}/${a.view}: ${a.text.slice(0, 34)}`);
        }
      }
    }
    expect(schlimm).toEqual([]);
  });

  it("haengt keine zweite Klammer an einen schon geklammerten Namen", () => {
    // `cityLabelWithRegion` klammert mehrdeutige Orte selbst. Diesen Fall hat der Titel von
    // Anfang an geprueft, der Absatz NICHT — gefunden hat es ein Muttersprachler beim
    // Gegenlesen, nicht der Autor. 「府中（東京都）（東京都）」 ist kein Mehrwert, sondern ein
    // Satzzeichenfehler, und 「東京都の府中（東京都）」 genauso.
    for (const view of VIEWS) {
      const t = jaCityCopy(view, "ja",
        { countryCode: "JP", slug: "fuchu", name: "府中（東京都）" });
      expect(t, view).toBeTruthy();
      expect((t!.match(/（東京都）/g) ?? []).length, `${view}: ${t}`).toBeLessThanOrEqual(1);
      expect(t, view).not.toContain("東京都の府中（");
    }
  });

  it("nennt die Praefektur dort, wo sie etwas sagt", () => {
    // Die Gegenrichtung: das Weglassen darf nicht ALLE Nennungen verschlucken, sonst waere
    // die gemessene Sortierebene des japanischen Marktes aus den Texten verschwunden
    // (「愛媛 松山 天気」 und 「香川 高松 天気」 stehen je auf Platz 1 der verwandten Anfragen).
    const mitPref = absaetze.filter((a) => a.text.includes(ALLE_ORTE[a.slug]!.pref));
    expect(mitPref.length, "die Praefektur steht in zu wenigen Absaetzen")
      .toBeGreaterThan(absaetze.length / 4);
  });
});

describe("jaCityCopy — kein naher Zwilling", () => {
  it("die drei Vorlagen einer Ansicht sind verschieden", () => {
    for (const view of VIEWS) {
      const drei = JA_VORLAGEN[view];
      expect(new Set(drei).size, view).toBe(3);
    }
  });

  it("kein Kana-Ortsname beginnt direkt hinter einem Kana", () => {
    // DIE にかほ-KLASSE, und sie war grösser als der eine Fall, der sie 2026 benannt hat.
    // Japanisch schreibt ohne Wortgrenzen; faellt ein Name, der mit Kana beginnt, unmittelbar
    // hinter ein Kana der Vorlage, hat das Auge keinen Anhalt, wo der Name anfaengt. Der
    // gefundene Fall war 「をもとににかほの」 — SIEBEN Kana in Folge — und fuehrte dazu, dass die
    // Vorlage 「をもとに、」 bekam.
    //
    // Gemessen am 09.10.2026 ueber alle 955 Orte x 18 Ansichten: 34 gerenderte Naehte dieser
    // Art, 13 davon mit MEHR als sieben Kana, die schlimmste 「モデルからかすみがうら」 mit elf.
    // Elf der dreizehn lagen in `nowcast` — indexierbar, und 雨雲レーダー ist das staerkste
    // gemessene japanische Suchwort. Zwei Vorlagen haben darum ihr 、 bekommen.
    //
    // Gefunden nicht von einem Tor, sondern aus einem HINWEIS einer Parallelsitzung: dort war
    // 「how a {state} afternoon」 aufgefallen (ein unbestimmter Artikel kann nie fuer alle Werte
    // stimmen), und die Frage „gibt es das bei dir auch" fuehrte auf diese Messung.
    //
    // DAS MASS IST DIE NAHT, nicht der Absatz. Eine erste Fassung mass die laengste Kana-Kette
    // im ganzen Text und fand 33 — in gewoehnlicher Prosa, ohne jeden Bezug zum Namen.
    const istKana = (c: string) => c >= "぀" && c <= "ヿ";
    // `confidence` behaelt seine Naht mit Grund: dort sitzt sie bei Zeichen 8 des ERSTEN Satzes,
    // ein 、 wuerde den Meta-Vorlauf auf acht Zeichen kuerzen (、 ist in CLAUSE, nicht in WEAK),
    // und die Ansicht ist noindex. Die Begruendung steht an der Vorlage selbst.
    const MIT_GRUND = new Set(["confidence"]);
    const naht: string[] = [];
    for (const a of alleAbsaetze()) {
      if (MIT_GRUND.has(a.view)) continue;
      const name = anzeigeName(a.slug);
      if (!istKana(name[0]!)) continue;
      const i = a.text.indexOf(name);
      if (i <= 0) continue;
      // EINE EINZELNE Kana vor dem Namen ist kein Defekt, sondern der Normalfall: `{prefIn}`
      // endet auf の, und 「茨城県のかすみがうら市」 ist tadellos, weil das 県 davor die Grenze
      // setzt. Gezaehlt wird darum die LAENGE der Kana-Kette unmittelbar vor dem Namen — ab
      // zwei Zeichen (から, ほど) oder mehr (ではなく) fehlt der Anhalt. Eine erste Fassung
      // meldete jedes Kana und damit 190 Naehte, von denen 188 richtig waren.
      let kette = 0;
      while (i - 1 - kette >= 0 && istKana(a.text[i - 1 - kette]!)) kette++;
      if (kette >= 2) naht.push(`${a.slug}/${a.view}: …${a.text.slice(Math.max(0, i - 10), i + name.length)}…`);
    }
    expect(naht, `${naht.length} Naehte ohne Wortgrenze`).toEqual([]);

    // DER ABSTAND, zweifach: es MUSS Kana-Anfangsnamen geben, sonst prueft die Zusage nichts …
    const kanaOrte = Object.keys(ALLE_ORTE).filter((s) => istKana(anzeigeName(s)[0]!));
    expect(kanaOrte.length, "keine Kana-Anfangsnamen mehr in der Tabelle?").toBeGreaterThanOrEqual(20);
    // … und der Griff muss den Fall erkennen, wenn er eintritt.
    const probe = "Open-Meteoの全球モデルからかすみがうら市の座標に";
    const k = probe.indexOf("かすみがうら市");
    let pk = 0;
    while (k - 1 - pk >= 0 && istKana(probe[k - 1 - pk]!)) pk++;
    expect(pk, "der Griff muss die alte Naht sehen (から = zwei Kana)").toBeGreaterThanOrEqual(2);
    // Und der Normalfall darf NICHT anschlagen: 県の ist eine Grenze.
    const gut = "茨城県のかすみがうら市の天気";
    const g = gut.indexOf("かすみがうら市");
    let gk = 0;
    while (g - 1 - gk >= 0 && istKana(gut[g - 1 - gk]!)) gk++;
    expect(gk, "県の darf nicht als Naht gelten").toBe(1);
  });

  it("kein Absatz setzt den Ortsnamen neben ein Wort, das ihn wiederholt", () => {
    // 林野 ist nicht nur 林野（美作市）, es ist das Substantiv in 「林野火災」 — und `fire`-Vorlage 1
    // lautet 「{prefIn}{name}で林野火災への注意が…」. Fuer `hayashino` ergaebe das
    // 「林野（美作市）で林野火災への注意が…」: Ortsname und Gattungswort unmittelbar hintereinander.
    //
    // HEUTE FEUERT ES NICHT, weil der Hash fuer (hayashino, fire) die Vorlage 0 zieht. Genau das
    // macht es gefaehrlich: ein Ein-Drittel-Risiko, das von einem Zufall verdeckt wird und beim
    // naechsten Wechsel von Slug, Ansichtsnamen oder `mische` erscheint. Das zweite
    // Gegenlese-Tor hat alle 54 Vorlagen gegen alle 955 blanken Namen gestellt; 林野 ist der
    // einzige Treffer. Diese Zusage haelt ihn fest, OHNE die Vorlage anzufassen — 林野火災 ist
    // der amtliche Begriff (Feuerwehr und JMA), und ihn fuer einen Ortsnamen zu tauschen waere
    // der falsche Preis.
    const doppelt: string[] = [];
    for (const a of alleAbsaetze()) {
      const name = anzeigeName(a.slug);
      const kurz = name.replace(/\s*[（(][^）)]*[）)]\s*$/u, "");
      if (kurz.length < 2) continue;
      // Ab der zweiten Nennung innerhalb der ersten 40 Zeichen wird es eine Dopplung — die
      // Vorlagen mit {nameKurz} nennen den Namen bewusst zweimal, aber weit auseinander.
      const kopf = a.text.slice(0, 40);
      const treffer = kopf.split(kurz).length - 1;
      if (treffer > 1) doppelt.push(`${a.slug}/${a.view}: ${kopf}`);
    }
    expect(doppelt, `${doppelt.length} Absaetze mit dem Namen zweimal im Kopf`).toEqual([]);

    // DER ABSTAND: der Griff muss den Fall auch sehen, wenn er eintritt.
    const probe = "林野（美作市）で林野火災への注意が呼びかけられる時期は、気象庁の乾燥注意報と";
    expect(probe.slice(0, 40).split("林野").length - 1).toBeGreaterThan(1);
  });

  it("zwei Nachbarstaedte teilen nicht den halben Absatz", () => {
    // Gemessen wird der ANTEIL je Paar, nicht die Zahl der Treffer — Lehre des deutschen
    // Laufs, wo ein Waechter, der JEDE wiederholte Wortfolge verbot, 328 Treffer meldete,
    // darunter lauter idiomatische Wetterwendungen.
    //
    // Japanisch schreibt ohne Wortgrenzen, also werden ZEICHENFOLGEN von zwoelf Zeichen
    // verglichen statt Wortfolgen. Jaccard waere hier noch schlechter als im Deutschen: er
    // wuerde die Partikel messen.
    const schindeln = (s: string) => {
      const out = new Set<string>();
      for (let i = 0; i + 12 <= s.length; i++) out.add(s.slice(i, i + 12));
      return out;
    };
    // Je Ansicht die Absaetze zweier Staedte vergleichen, die dieselbe Vorlage ziehen.
    let spitze = 0;
    let spitzePaar = "";
    for (const view of VIEWS) {
      const texte = SLUGS.map((slug) => {
        const f = ALLE_ORTE[slug]!;
        const name = anzeigeName(slug);
        return { slug, text: jaCityCopy(view, "ja", { countryCode: "JP", slug, name })! };
      });
      for (let i = 0; i < texte.length; i++) {
        for (let j = i + 1; j < Math.min(i + 6, texte.length); j++) {
          const a = schindeln(texte[i]!.text);
          const b = schindeln(texte[j]!.text);
          let gleich = 0;
          for (const s of a) if (b.has(s)) gleich++;
          const anteil = gleich / Math.min(a.size, b.size);
          if (anteil > spitze) {
            spitze = anteil;
            spitzePaar = `${view}: ${texte[i]!.slug} ~ ${texte[j]!.slug}`;
          }
        }
      }
    }
    // Zwei Staedte, die DIESELBE Vorlage ziehen, teilen notwendig fast alles — das ist der
    // Preis von drei Vorlagen auf 955 Orte und beim deutschen und franzoesischen Gegenstueck
    // genauso.
    //
    // HIER STAND `toBeLessThanOrEqual(1)` ALS „RATSCHE“, und das zweite Gegenlese-Tor hat
    // nachgerechnet, dass sie nicht fehlschlagen KANN: `anteil` ist `gleich / min(a,b)` und
    // liegt damit bauartbedingt in [0,1]. Es gab nichts, wogegen sie steigen konnte — eine
    // gruene Zeile, die nichts zusichert. Dieselbe Klasse wie der Waechter, der die falsche
    // Grundgesamtheit prueft, nur eine Stufe fruehrer: hier war der MASSSTAB leer.
    //
    // Die Spitze bleibt als BERICHT (sie belegt, dass derselbe Satz wirklich mehrfach vorkommt),
    // aber die Zusicherung wechselt auf die Frage, die etwas aussagen kann: teilen zwei Absaetze
    // aus VERSCHIEDENEN Vorlagen zu viel? Waeren zwei der drei Vorlagen einer Ansicht fast
    // gleich, waere der Pool faktisch kleiner als er aussieht — und DAS ist ein Defekt, den man
    // beheben kann, anders als die Wiederholung innerhalb einer Vorlage.
    expect(spitze).toBeGreaterThan(0.5);

    // Fingerabdruck einer Vorlage: ihr Schwanz traegt keinen Ortsnamen, zwei Absaetze aus
    // derselben Vorlage enden also zeichengleich.
    let spitzeFremd = 0;
    let fremdPaar = "";
    for (const view of VIEWS) {
      const nachVorlage = new Map<string, string>();
      for (const slug of SLUGS) {
        const name = anzeigeName(slug);
        const text = jaCityCopy(view, "ja", { countryCode: "JP", slug, name })!;
        // Der Schwanz ist NICHT namensfrei — Vorlage 1 der Wetteransicht endet auf
        // 「{nameKurz}の座標に対して計算しています。」. Erst alles Ortsbezogene heraus, dann
        // fingerabdrucken; sonst zaehlt der Griff 316 „Vorlagen“ statt drei.
        const f = ALLE_ORTE[slug]!;
        const kurz = name.replace(/\s*[（(][^）)]*[）)]\s*$/u, "");
        const skelett = text
          .split(name).join("•").split(kurz).join("•")
          .split(f.pref).join("•").split(f.chiho).join("•");
        const fingerabdruck = skelett.slice(-20);
        if (!nachVorlage.has(fingerabdruck)) nachVorlage.set(fingerabdruck, text);
      }
      const vertreter = [...nachVorlage.values()];
      expect(vertreter.length, `${view}: nur ${vertreter.length} Vorlagen gezogen`).toBe(3);
      for (let i = 0; i < vertreter.length; i++) {
        for (let j = i + 1; j < vertreter.length; j++) {
          const a = schindeln(vertreter[i]!);
          const b = schindeln(vertreter[j]!);
          let gleich = 0;
          for (const s of a) if (b.has(s)) gleich++;
          const anteil = gleich / Math.min(a.size, b.size);
          if (anteil > spitzeFremd) { spitzeFremd = anteil; fremdPaar = `${view} ${i}~${j}`; }
        }
      }
    }
    // Gemessen 09.10.2026 ueber alle 18 Ansichten: 0,08. Die Schranke ist mit Abstand gesetzt,
    // nicht auf den Messwert geklebt — und sie faellt, wenn zwei Vorlagen einander aehnlich
    // werden, was die eigentliche Gefahr beim Nachschreiben einer Vorlage ist.
    expect(spitzeFremd, `fremde Vorlagen teilen ${(spitzeFremd * 100).toFixed(0)} % bei ${fremdPaar}`)
      .toBeLessThan(0.25);
  });
});

describe("das Snippet schneidet nicht mitten in den Satz", () => {
  // DER BEFUND, den die zweite Gegenlesung gefunden hat, und er widerlegt eine Annahme, auf der
  // dieser Lauf gebaut war. `composeMetaDesc` schneidet NICHT an der ersten Satzgrenze:
  //
  //   meta-description.ts:33  CLAUSE = /…|[。！？；，、：]/gu     <- das 、 ist DRIN
  //   meta-description.ts:40  WEAK   = /^[,，،]$/u              <- das 、 ist NICHT drin
  //
  // Das japanische Ideographenkomma gilt dem Deckel also als STARKE Grenze, genau wie ein
  // Punkt. Der Schnitt kann damit mitten im zweiten Satz an einem Komma fallen, und `TRAILING`
  // haengt kein Auslassungszeichen an — es folgt unmittelbar „ — “ und die Vorlagenbeschreibung.
  //
  // Gefaehrlich ist das bei den Saetzen, die den amtlichen Vorrang nennen: endet das Snippet auf
  // 「強風や暴風の注意報・警報は」, dann liest die Google-Zeile, als gaeben WIR Sturmwarnungen
  // heraus — das Praedikat 「気象庁の発表が優先されます」 ist weg.
  //
  // Dieser Waechter prueft darum die EIGENSCHAFT und nicht die Vermutung: der gezeigte Teil darf
  // nicht auf einer Partikel oder einem Bindewort enden.
  // DIE KONJUNKTIVEN ENDUNGEN kamen am 07.10.2026 dazu, und sie sind eine Ratsche, kein Befund.
  // Anlass war eine Warnung der Gegenlesung: ein neu eingefuehrtes 、 im Satz
  // 「指数だけで済ませず、数値が高い日に…」 koenne die neue Schnittstelle werden, und ein Schnitt
  // dort endet auf 「済ませず」 — mitten im Satz, mit einer Negation als letztem Wort, aber OHNE
  // dass diese Liste es faengt, weil ず keine Partikel ist.
  //
  // Nachgemessen ueber alle 7.524 Snippets (418 Orte x 18 Ansichten): die Warnung trifft NICHT
  // zu. Die Endungen sind ます 5.805, です 1.294, ください 273, ません 152 — und NULL auf
  // ず/て/し/り. Der Verfasser schneidet am ersten Satzende, das ins weiche Fenster passt, und
  // bei 大気-C ist das 「…一つの画面にまとめて並べています」 nach 69 Zeichen; das 、 liegt bei 82.
  //
  // Die Endungen stehen trotzdem hier, weil die Messung sie GRATIS macht: sie faengt null Faelle
  // und wuerde genau den beschriebenen Schnitt finden, falls ein kuenftiger Satz ihn erzeugt.
  // Ein Waechter, der nur die bekannte Wortklasse prueft, findet die naechste nicht.
  const HAENGT = /(?:は|を|が|に|で|と|も|や|へ|から|ため|ので|より|まで|ほど|ず|て|し|り)$/u;

  it("kein Absatz endet im Snippet auf einer haengenden Partikel", () => {
    const base = "{c}（日本）の最新の天気と1時間ごと・2週間予報。気温、体感温度、湿度、気圧、風、雲量、UV、視程をチェック。";
    const schlimm: string[] = [];
    for (const slug of Object.keys(ALLE_ORTE)) {
      const f = ALLE_ORTE[slug]!;
      const name = anzeigeName(slug);
      for (const view of VIEWS) {
        const lead = jaCityCopy(view, "ja", { countryCode: "JP", slug, name });
        if (!lead) continue;
        const gezeigt = composeMetaDesc(lead, base).split(" — ")[0]!;
        if (HAENGT.test(gezeigt)) schlimm.push(`${slug}/${view}: …${gezeigt.slice(-18)}`);
      }
    }
    // Eine Stichprobe genuegt zum Melden, aber die ZAHL JE ANSICHT gehoert in die Meldung:
    // sie sagt, ob eine Vorlage oder alle betroffen sind, und das ist der Unterschied zwischen
    // einer Umformulierung und einem Neuentwurf. Ein Prozentsatz ist ein Alarm, keine Diagnose.
    const jeAnsicht = new Map<string, number>();
    for (const z of schlimm) {
      const v = z.split("/")[1]!.split(":")[0]!;
      jeAnsicht.set(v, (jeAnsicht.get(v) ?? 0) + 1);
    }
    const bilanz = [...jeAnsicht.entries()].sort((a, b) => b[1] - a[1])
      .map(([v, n]) => `${v}:${n}`).join(" ");
    expect(schlimm.slice(0, 6).join("\n"),
      `${schlimm.length} Absaetze enden im Snippet auf einer Partikel — je Ansicht: ${bilanz}`)
      .toEqual("");
  });
  it("das Snippet ist nicht KURZ — gepruefte Laenge, nicht nur gepruefter Inhalt", () => {
    // DIE LUECKE, auf die eine Parallelsitzung gestossen ist, als sie meinen Komma-Hinweis
    // nachmass: ihre Pruefung sagte zu, dass der Meta-Vorlauf den Ortsnamen ENTHAELT (95 von
    // 95) — nicht, wie LANG er ist. Bei einem Ort namens Bath oder York waere ein
    // Vier-Zeichen-Vorlauf durch `lead.includes(name)` gekommen.
    //
    // Hier war dieselbe Luecke. Der Block oben prueft, dass das Snippet nicht auf einer Partikel
    // ENDET, aber nicht, WO es endet. `composeMetaDesc` schneidet an der naechsten
    // CLAUSE-Grenze, und 、 ist eine davon — jedes Komma, das eine Vorlage bekommt, kann den
    // Schnitt nach vorne ziehen. In v1.40.18 bekamen zwei Vorlagen ein 、 (die Kana-Naehte) und
    // eine dritte KEINES, weil sie den Vorlauf auf acht Zeichen gekuerzt haette. Diese
    // Ueberlegung gehoert als Zusage in den Test und nicht als Absatz in eine Commit-Nachricht.
    const base = "{c}（日本）の最新の天気と1時間ごと・2週間予報。気温、体感温度、湿度、気圧、風、雲量、UV、視程をチェック。";
    const kurz: string[] = [];
    const margen: number[] = [];
    for (const slug of Object.keys(ALLE_ORTE)) {
      const name = anzeigeName(slug);
      for (const view of VIEWS) {
        const lead = jaCityCopy(view, "ja", { countryCode: "JP", slug, name });
        if (!lead) continue;
        const gezeigt = composeMetaDesc(lead, base).split(" — ")[0]!;
        // Gemessen wird UEBER dem Ortsnamen: ein langer Name macht ein Snippet nicht
        // aussagekraeftiger. Vierzig Zeichen ueber dem Namen ist die Grenze, unter der nichts
        // mehr steht als eine Ortsangabe.
        margen.push(gezeigt.length - name.length);
        if (gezeigt.length < name.length + 40) {
          kurz.push(`${slug}/${view}: ${gezeigt.length} bei Name ${name.length} — ${gezeigt}`);
        }
      }
    }
    expect(kurz.slice(0, 8), `${kurz.length} Snippets zu kurz`).toEqual([]);
    // DER ABSTAND, weil ein gruener Waechter ihn braucht: die kleinste gemessene Marge ueber
    // dem Ortsnamen ist 58 Zeichen (09.10.2026), die Schranke liegt bei 40. Das ist Luft, keine
    // Punktlandung — und falls `composeMetaDesc` je frueher schneidet, faellt die Zahl sichtbar,
    // statt dass die Zusage oben stumm gruen bleibt.
    const kleinste = margen.length ? Math.min(...margen) : -1;
    expect(kleinste, `kleinste Marge ueber dem Ortsnamen: ${kleinste}`).toBeGreaterThanOrEqual(40);
    expect(kleinste, "Marge unplausibel gross — wird noch das Snippet gemessen?").toBeLessThan(200);
  });
});

describe("die Vorlagenwahl ist eine Ziehung und keine Quersumme", () => {
  // `stable-hash.ts` rechnet `h = h * 31 + charCode`, und 31 ≡ 1 (mod 3): `stableHash(s) % 3`
  // ist damit bis auf den 32-Bit-Ueberlauf die SUMME der Zeichencodes modulo 3. Weil der
  // Ansichtsteil des Seeds bei zwei Orten derselbe ist, haengt der Unterschied allein an der
  // Differenz der Ortsquersummen — ist die durch 3 teilbar, ziehen beide Orte auf JEDER
  // Ansicht dieselbe Vorlage.
  //
  // Gemessen in der niederlaendischen Schicht am 06.10.2026: Groningen und Leeuwarden teilten
  // 14 von 19 Ansichten, erwartet waren gut sechs. `jaCityCopy` mischt darum nach (lowbias32),
  // und dieser Waechter prueft, dass die Mischung noch da ist.
  //
  // Der Zwillingswaechter findet das NICHT: er misst den Anteil geteilter Zeichenfolgen, und
  // zwei Orte, die dieselbe Vorlage ziehen, teilen ohnehin fast alles.

  /** Welche der drei Vorlagen steckt in diesem Absatz?
   *
   *  Ueber das GANZE Skelett und nicht ueber ein Stueck davon. Zwei Anlaeufe sind vorher an
   *  genau dieser Stelle gescheitert, und beide Male hat der Waechter sich selbst gemessen
   *  statt die Verteilung:
   *    - der KOPF ist nicht eindeutig: 「の雨雲レーダ」 steht in nowcast 1 UND 2;
   *    - der SCHWANZ auch nicht: flood 0 und 1 enden beide auf dem Vorrangsatz
   *      「…気象庁と河川管理者の発表が優先です。」.
   *  Aus der Vorlage wird darum ein Muster gebaut, in dem jeder Platzhalter zu `.*?` wird und
   *  alles andere maskiert ist — das trifft genau die eine Vorlage, aus der der Absatz entstand. */
  function marke(view: JaCityView, text: string | undefined): number {
    if (!text) return -1;
    return JA_VORLAGEN[view].findIndex((v) => {
      const muster = v
        .split(/\{[a-zA-Z]+\}/)
        .map((teil) => teil.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^。]*?");
      return new RegExp("^" + muster + "$", "u").test(text);
    });
  }

  /** Fuer jeden Ort das Muster der gezogenen Vorlagennummern ueber alle Ansichten. */
  function muster(): Map<string, string> {
    const m = new Map<string, string>();
    for (const slug of Object.keys(ALLE_ORTE)) {
      const f = ALLE_ORTE[slug]!;
      const name = anzeigeName(slug);
      const reihe = VIEWS.map((view) => {
        const t = jaCityCopy(view, "ja", { countryCode: "JP", slug, name });
        // Welche der drei Vorlagen war es? Ueber den Vergleich mit dem Vorlagenkopf.
        const i = marke(view, t);
        return String(i < 0 ? "?" : i);
      }).join("");
      m.set(slug, reihe);
    }
    return m;
  }

  it("kein Ortspaar zieht auf fast allen Ansichten dieselbe Vorlage", () => {
    const m = muster();
    const slugs = [...m.keys()];
    let spitze = 0;
    let paar = "";
    let schwanz = 0; // Paare mit >= 12 von 18 gleichen Vorlagen
    let summe = 0;
    let paare = 0;
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        const a = m.get(slugs[i]!)!;
        const b = m.get(slugs[j]!)!;
        let gleich = 0;
        for (let k = 0; k < a.length; k++) if (a[k] === b[k]) gleich++;
        paare++;
        summe += gleich;
        if (gleich >= 12) schwanz++;
        if (gleich > spitze) {
          spitze = gleich;
          paar = `${slugs[i]} ~ ${slugs[j]}`;
        }
      }
    }
    const mittel = summe / paare;

    // GEMESSEN am 06.10.2026 ueber 200 Orte, 18 Ansichten, 19.900 Paare:
    //
    //                      Spitze   Paare mit >= 12 gleichen
    //   ohne Mischung        18/18            1.066
    //   mit Mischung         14/18               84
    //
    // Die SPITZE 18 heisst: zwei Orte (kawaguchi ~ okinawa) zogen auf JEDER Ansicht dieselbe
    // Vorlage — eine Ziehung, zweimal aufgeschrieben.
    //
    // UND DAS MITTEL IST IN BEIDEN FAELLEN 6,0 — der Erwartungswert bei drei Vorlagen. Eine
    // Mittelwertpruefung haette die Entartung also NICHT gefunden; sie sitzt ganz im Schwanz.
    // Darum prueft dieser Waechter den Schwanz und nicht den Mittelwert.
    //
    // DIE SCHWELLE STAND AM FALSCHEN GEGENSTAND, und die naechste Charge hat es gezeigt. Sie
    // lautete „schwanz < 300“ — eine ABSOLUTE Zahl von Paaren. Die Zahl der Paare waechst aber
    // mit dem QUADRAT der Orte: 200 Orte sind 19.900 Paare, 418 Orte sind 87.153. Am 07.10.2026
    // mit 418 Orten gemessen: 348 Paare, also 0,40 % — bei 200 Orten waren es 84 Paare, also
    // 0,42 %. Die Mischung ist unveraendert gut, allein der Zaehler ist gewachsen, und der
    // Waechter wurde rot, ohne dass etwas schlechter geworden waere.
    //
    // Darum jetzt als ANTEIL. Gemessen liegen die beiden Welten weit auseinander:
    //   mit Mischung    0,42 % (200 Orte) · 0,40 % (418 Orte)
    //   ohne Mischung   5,36 % (1.066 von 19.900)
    // 1,5 % laesst dem gemessenen Wert das 3,5-Fache Luft und faengt die Entartung mit dem
    // 3,6-Fachen Abstand. Die absolute Zahl steht weiter in der Meldung, denn zum Suchen ist
    // sie das Brauchbare.
    // UND WAS DIESE ZAHL NICHT SAGT. Sie zaehlt geteilte VORLAGEN, nicht doppelte SEITEN — und
    // der Unterschied ist gross. Gemessen am 07.10.2026 ueber den GERENDERTEN Text (Name plus
    // Absatz, alle 799 Orte, 318.801 Paare): genau EIN Paar ist zeichengleich, und das sind
    // `hitachi-naka` und `katsuta`, zwei Slugs fuer DIESELBE Stadt. Dasselbe Ergebnis, wenn man
    // nur die zwoelf INDEXIERBAREN Ansichten nimmt — sechs der achtzehn stehen in RETIRED_VIEWS
    // (history, outdoor, longrange, mountain, soaring, confidence) und sind noindex.
    //
    // Der Anlass dafuer kam aus einer Parallelsitzung, die denselben Fehler an sich selbst fand:
    // sie hatte einen Eigenanteil-Boden dreimal mit „Abstand 0,4 Punkte“ zitiert, und die
    // duennste Stelle lag jedes Mal auf einer noindex-Ansicht — die Zahl trug eine Behauptung
    // ueber Indexierbarkeit, die sie nicht messen konnte. Dieser Waechter prueft die ZIEHUNG,
    // nicht die Dublettengefahr, und sein Name sagt das auch; die Zeile hier ist dafuer da, dass
    // niemand die 348 als Dublettenzahl weitergibt.
    const anteil = schwanz / paare;
    expect(mittel, `Mittel ${mittel.toFixed(2)}`).toBeGreaterThan(5);
    expect(mittel, `Mittel ${mittel.toFixed(2)}`).toBeLessThan(7);
    expect(spitze, `Spitze ${spitze} von ${VIEWS.length} bei ${paar}`).toBeLessThan(VIEWS.length);
    expect(
      anteil,
      `${schwanz} von ${paare} Paaren (${(anteil * 100).toFixed(2)} %) teilen >= 12 von `
        + `${VIEWS.length} Vorlagen (Spitze ${spitze} bei ${paar})`,
    ).toBeLessThan(0.015);
  });

  it("alle drei Vorlagen jeder Ansicht werden ueberhaupt gezogen", () => {
    // Eine Vorlage, die kein Ort zieht, ist geschriebener Text, den niemand liest — und ein
    // stiller Hinweis darauf, dass die Mischung schief steht.
    const ungezogen: string[] = [];
    for (const view of VIEWS) {
      const gesehen = new Set<number>();
      for (const slug of Object.keys(ALLE_ORTE)) {
        const f = ALLE_ORTE[slug]!;
        const name = anzeigeName(slug);
        const t = jaCityCopy(view, "ja", { countryCode: "JP", slug, name })!;
        const i = marke(view, t);
        if (i >= 0) gesehen.add(i);
      }
      if (gesehen.size < 3) ungezogen.push(`${view}: nur ${[...gesehen].join(",")}`);
    }
    expect(ungezogen).toEqual([]);
  });
});

describe("Namensschicht und Faktentabelle laufen nicht auseinander", () => {
  it("jeder Namensschluessel hat eine Faktenzeile unter seinem Slug", () => {
    // DER BEFUND, der diesen Test gebaut hat: `gifu` stand in der BEWORBENEN japanischen
    // Sitemap (localized-ja-cities-0.xml) und hatte seinen Namen in place-ja-city-names,
    // aber keine Zeile in ja-city-facts. Der Titel fiel damit auf die gemeinsame Vorlage mit
    // 「16日間」 zurueck und die Ansichten blieben ohne Absatz — waehrend die H1 schon 岐阜 sagte.
    //
    // Gefunden erst beim Abgleich der Tabelle gegen die Sitemap, nicht beim Lesen: die beiden
    // Tabellen sind ZWEI MENGEN, und eine Zeile in nur einer von beiden sieht in keiner der
    // beiden falsch aus. Genau dafuer ist dieser Test da.
    //
    // Die Richtung ist absichtlich einseitig: Fakten OHNE Namenszeile sind in Ordnung — rund
    // dreissig japanische Orte tragen ihren Namen aus einer aelteren Exonymtabelle
    // (CJK_EXONYMS), und die Namensschicht fuehrt sie darum gar nicht.
    //
    // AUSGENOMMEN DIE TRAEGERKLAMMER, seit Charge 4a. Ein Wert der Form 「<Ort>（<Gemeinde>）」
    // gehoert zu einer Seite, die KEIN Gemeindesitz ist — ein Stadtteil oder eine eingemeindete
    // Altgemeinde —, und die haben absichtlich keine Faktenzeile: `full` waere dort die amtliche
    // Gemeindeform, die es nicht gibt, und die Faktentabelle soll fuer die 799 Sitze streng
    // bleiben. Diese Seiten gewinnen den NAMEN (Titel, H1, JSON-LD, Nachbarlisten) und behalten
    // die gemeinsame Titelvorlage; die Absaetze kommen, wenn sie eine eigene Tabelle haben.
    //
    // Der Befund, den dieser Test urspruenglich fand (`gifu` hatte einen Namen und keine Zeile),
    // bleibt damit gefangen: ein GEMEINDESITZ traegt nie eine Traegerklammer.
    const MIT_TRAEGER = /（[^）]+）$/u;
    // VIER OHNE KLAMMER, und zwar weil die Traegergemeinde den Ortsnamen ENTHAELT — dann sagt die
    // Klammer nichts, sie wiederholt. Sie gehoeren trotzdem zu Charge 4a und haben darum keine
    // Faktenzeile; ohne Klammer kann der Test sie nicht selbst erkennen, also stehen sie hier mit
    // ihrer Traegergemeinde:
    //   oami       大網   in 大網白里市
    //   kushikino  串木野  in いちき串木野市
    //   onoda      小野田  in 山陽小野田市
    //   yokoshiba  横芝   in 横芝光町
    // Die vier tragen seit der Gegenlesung die PRAEFEKTUR in der Klammer, haben also wieder eine
    // — geblieben sind die zwei, bei denen der Anker VORNE steht (西都市妻, 新潟市巻), weil der
    // blanke Name dort ein Gattungswort ist und als Suchbegriff wertlos.
    // Die Ausnahme fuer die zwei Namen mit dem Anker vorne ist WEG: sie tragen seit dem ersten
    // Gegenlese-Tor der Charge 4b ebenfalls eine Traegerklammer (妻（西都市）, 巻（新潟市西蒲区）),
    // also greift fuer sie dieselbe Regel wie fuer die uebrigen 102. Siehe die Begruendung in
    // place-ja-city-names.test.ts (TRAEGER_STATT_ANKER).
    const OHNE_KLAMMER_4A = new Set<string>();
    const ohne = Object.entries(JA_CITY_NAMES)
      .filter(([, ja]) => !MIT_TRAEGER.test(ja))
      .map(([en]) => ({ en, slug: slugify(en) }))
      .filter((x) => !(x.slug in ALLE_ORTE) && !OHNE_KLAMMER_4A.has(x.slug));
    expect(ohne.map((x) => `${x.en} -> ${x.slug}`),
      `${ohne.length} Namensschluessel ohne Faktenzeile`).toEqual([]);
  });

  it("jeder Faktenslug traegt einen japanischen Anzeigenamen", () => {
    // Die Gegenrichtung, und sie prueft etwas anderes: dass der Slug zur Laufzeit ueberhaupt
    // einen japanischen Namen bekommt — egal aus welcher Tabelle. Eine Faktenzeile, deren Ort
    // weiter lateinisch heisst, waere ein Absatz ueber 姫路 unter der Ueberschrift „Himeji“.
    // Die vollbreiten Klammern U+FF08/FF09 stehen MIT in der Menge, seit Charge 4b die 104
    // Ortsteile dazugebracht hat: \u6d45\u8349\uff08\u53f0\u6771\u533a\uff09 ist ein japanischer Anzeigename, und die Klammer
    // ist der Traeger, den die Gegenlesung der Charge 4a ausdruecklich verlangt hat. Ohne sie
    // meldete diese Zusage 102 der 104 als \u201elateinisch" \u2014 ein Fehlalarm, der die echte Frage
    // (steckt noch ein Latein-Name in der Tabelle?) zugedeckt haette.
    const JAPANISCH = /^[\u3005\u3006\u3040-\u30ff\u4e00-\u9fff\u30fc\uff08\uff09]+$/u;
    const latein = Object.keys(ALLE_ORTE)
      .map((slug) => ({ slug, name: anzeigeName(slug) }))
      .filter((x) => !JAPANISCH.test(x.name));
    expect(latein.map((x) => `${x.slug}: ${x.name}`),
      `${latein.length} Faktenslugs ohne japanischen Namen`).toEqual([]);

    // DER ABSTAND: die Klammer darf die Regex nicht so weit oeffnen, dass Latein durchkommt.
    expect(JAPANISCH.test("\u6d45\u8349\uff08\u53f0\u6771\u533a\uff09"), "Traegerklammer muss durch").toBe(true);
    expect(JAPANISCH.test("Asakusa\uff08\u53f0\u6771\u533a\uff09"), "Latein darf NICHT durch").toBe(false);
    expect(JAPANISCH.test("\u6d45\u8349(\u53f0\u6771\u533a)"), "halbbreite Klammer darf NICHT durch").toBe(false);
  });

  // Die Sitzslugs der Charge 6 duerfen ihren Bestandsnamen nicht als `alternateName` ins JSON-LD
  // geben — er benennt bei 38 der 47 einen ANDEREN Ort (八代市 als „Honmachi“, 清水町 als
  // „Fushimi“). `placeLd` kennt dafuer ein `null`; diese Zusage prueft, dass der EINE Aufrufer,
  // der es setzen muss, es auch setzt. Ohne sie waere der jsonld-Test eine Aussage ueber eine
  // Funktion, die so niemand aufruft.
  it("placeLabels unterdrueckt alternateName fuer die Sitzslugs — und nur fuer sie", () => {
    const ruf = (slug: string, name: string) =>
      placeLabels({ name, countryCode: "JP", slug, lat: 35, lon: 135, timezone: "Asia/Tokyo" } as never, "ja");

    const fehlen = [...JA_SITZ_SLUGS].filter((s) => placeLabels(
      { name: "X", countryCode: "JP", slug: s, lat: 35, lon: 135, timezone: "Asia/Tokyo" } as never, "ja",
    ).alternateName !== null);
    expect(fehlen, `Sitzslugs ohne Unterdrueckung: ${JSON.stringify(fehlen)}`).toEqual([]);
    expect(JA_SITZ_SLUGS.size, "die Liste darf nicht leer laufen").toBeGreaterThanOrEqual(47);

    // DER ABSTAND, zweimal. Eine gewoehnliche japanische Stadt behaelt ihr alternateName …
    expect(ruf("himeji", "Himeji").alternateName).toBeUndefined();
    // … und derselbe Slug in einem anderen Land auch, denn die Liste ist nach JP gegattert.
    expect(placeLabels(
      { name: "Honmachi", countryCode: "US", slug: "honmachi", lat: 35, lon: -100, timezone: "UTC" } as never, "ja",
    ).alternateName).toBeUndefined();
  });
});
