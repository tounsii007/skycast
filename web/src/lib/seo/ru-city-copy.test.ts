// WÄCHTER DER RUSSISCHEN ORTSSCHICHT.
//
// Er rendert JEDE der drei Varianten für JEDEN Ort und nicht nur die gezogene. Das ist nicht
// Gründlichkeit, sondern die Lehre vom 09.10.2026: ein Vorlagenfehler versteckt sich hinter der
// Verlosung — bei drei Varianten bleiben zwei Drittel der Orte blind, bis eine neue Ansicht neu
// würfelt und die Mine auslöst, die seit Monaten liegt
// ([[vorlagenfehler-versteckt-sich-hinter-der-verlosung]]).
//
// Und er prüft EIGENSCHAFTEN, keine Zahlen, wo das möglich ist: eine Ratsche auf „63 Einträge"
// lässt eine spätere Charge durch, die Zeilen hinzufügt und eine davon beschädigt.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { RU_CITY_FACTS, RU_SECONDARY_FLOOR, ruCityFacts } from "./ru-city-facts";
import { RU_ANSICHT_TITEL, RU_CITY_VIEWS, RU_CITY_VORLAGEN, RU_MONATSFORMEN, RU_TITEL_STUFEN, ruCityCopy, ruCityTitle, ruMonatsformen, ruVPrep, ruViewTitle, ruVorlage } from "./ru-city-copy";
import { RUSSIAN_EXONYMS } from "@/lib/place-russian-exonyms";
import { localizedCity } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const SLUGS = Object.keys(RU_CITY_FACTS);
const KYRILLISCH = /[А-Яа-яЁё]/;

/** Ein Ort, wie die Aufrufstellen ihn übergeben. `name` ist absichtlich die lateinische
 *  Speicherschreibung aus der Tabelle: so übergibt die Route sie auch, und so fällt auf, wenn ein
 *  Absatz sie statt des russischen Namens druckt. */
function ort(slug: string) {
  return { name: RU_CITY_FACTS[slug].latin, countryCode: "RU", slug };
}

/** Das Wort, das JEDE Variante dieser Ansicht tragen muss. Geschlossen, nicht mehrheitlich: ein
 *  Ansichtstopf, der sein Leitwort nur in zwei von drei Varianten trägt, schickt ein Drittel der
 *  Orte ohne das Wort ihrer Seite in die SERP — der gemessene Befund der maghrebinischen Charge. */
const LEITWORT: Record<string, readonly string[]> = {
  weather: ["погод"],
  nowcast: ["осадков"],
  pollen: ["пыльц"],
  air: ["воздух"],
  airhistory: ["воздух"],
  uv: ["ультрафиолет", "уф-индекс"],
  climate: ["климат"],
  climaterisk: ["климат"],
  history: ["архив", "назад", "ряд"],
  longrange: ["месяц", "недел"],
  besttime: ["поездк", "сезон", "месяц"],
  heat: ["жара", "ощущаем", "нагрузка", "духота"],
  fire: ["пожарн"],
  mountain: ["высот", "изотерм", "снегов"],
  solar: ["солнечн", "инсоляц", "панел", "выработк"],
  wind: ["ветр", "ветер"],
  farming: ["заморозк", "вегетац", "поле", "урожай"],
  soaring: ["термик", "парени"],
  confidence: ["модел", "прогноз"],
  flood: ["уровень", "половодь", "подтоплени", "вод"],
  river: ["вод"],
  outdoor: ["улиц", "прогулк", "комфорт"],
};

describe("russische Ortsschicht: Tabelle und Formregeln", () => {
  it("führt Orte und für jeden die drei Pflichtfelder", () => {
    expect(SLUGS.length).toBeGreaterThan(0);
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      expect(f.prep, slug).toBeTruthy();
      expect(f.setting, slug).toBeTruthy();
      expect(f.signature, slug).toBeTruthy();
      expect(f.second, slug).toBeTruthy();
      expect(f.climate, slug).toBeTruthy();
    }
  });

  it("schreibt jedes Feld kyrillisch, ohne lateinische Buchstaben und ohne geschütztes Leerzeichen", () => {
    for (const slug of SLUGS) {
      for (const [k, v] of Object.entries(RU_CITY_FACTS[slug])) {
        if (typeof v !== "string") continue;
        if (k === "latin") continue; // dieses Feld IST die lateinische Speicherschreibung
        expect(KYRILLISCH.test(v), `${slug}.${k} ist nicht kyrillisch: ${v}`).toBe(true);
        expect(/[A-Za-z]/.test(v), `${slug}.${k} enthält Latein: ${v}`).toBe(false);
        expect(/ /.test(v), `${slug}.${k} enthält NBSP`).toBe(false);
        expect(/ {2}/.test(v), `${slug}.${k} enthält doppeltes Leerzeichen`).toBe(false);
      }
    }
  });

  it("hält die Formregeln: setting klein und ohne Punkt, signature und second als Sätze", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      expect(f.setting[0], `${slug}.setting beginnt groß`).toBe(f.setting[0].toLowerCase());
      for (const k of ["setting", "signature", "second"] as const) {
        expect(/[.!?]$/.test(f[k]), `${slug}.${k} endet auf einen Satzpunkt`).toBe(false);
      }
      // signature und second sind vollständige Sätze. Sie beginnen groß — oft mit einem
      // Eigennamen (Жигули, Енисей, Байкал), weshalb es hier KEINEN Kleinschreib-Slot gibt.
      for (const k of ["signature", "second"] as const) {
        expect(f[k][0], `${slug}.${k} beginnt klein`).toBe(f[k][0].toUpperCase());
      }
      // Zwei Sätze über denselben Aspekt wären zwei Ansichten mit derselben Aussage.
      expect(f.signature, slug).not.toBe(f.second);
    }
  });

  it("wiederholt den Ortsnamen nicht als eigenes Wort in seiner eigenen Lage", () => {
    // „Manchester sitzt in Greater Manchester" war der gemessene Befund der britischen Charge:
    // eine Lage, die den Ortsnamen wiederholt, liest sich tautologisch. Das abgeleitete ADJEKTIV
    // eines geographischen Objekts ist dagegen richtig — „Воронежское водохранилище" und
    // „Смоленско-Московская возвышенность" heissen so.
    //
    // ZWEI Ausnahmen, beide gelesen und beide behalten: der Golf von Nachodka und das
    // Abakan-Becken tragen den Namen der Stadt im Namen des Objekts, und zwar im Nominativ
    // («в бухтах залива Находка»). Sie stehen hier namentlich, damit die Regel streng bleibt.
    const ERLAUBT = new Set(["nakhodka"]);
    const befunde: string[] = [];
    for (const slug of SLUGS) {
      if (ERLAUBT.has(slug)) continue;
      const f = RU_CITY_FACTS[slug];
      const re = new RegExp(`(^|[^\\p{L}])${f.nom}($|[^\\p{L}])`, "u");
      for (const k of ["setting", "signature", "second"] as const) {
        if (re.test(f[k])) befunde.push(`${slug}.${k}`);
      }
    }
    expect(befunde, `Ortsname als eigenes Wort: ${befunde.join(", ")}`).toHaveLength(0);
  });

  it("beginnt keinen Eigenschaftssatz mit «Город»", () => {
    // Die Vorlagen setzen unmittelbar vor {Sig} und {Sec} schon „Город стоит {set}." oder
    // „Город лежит {set}." — ein Satz, der selbst mit «Город» anfängt, ergibt gerendert
    // «Город стоит на водоразделе Донецкого кряжа. Город стоит на краю московского острова
    // тепла.» Achtzehn Sätze waren so geschrieben, und gefunden hat es das LESEN des Abzugs.
    const befunde: string[] = [];
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const k of ["signature", "second"] as const) {
        // KEIN Wortgrenzen-Anker hier, und keine Zeichenklasse: der Anker, den man dafür
        // nähme, ist in JavaScript über [A-Za-z0-9_] definiert und kennt keine kyrillische
        // Wortgrenze (siehe die Lehre „Wortgrenze ist ASCII"). Für diese Regel ist
        // startsWith ohnehin genauer — und es kann kein Steuerzeichen einschleppen, was die
        // erste Fassung ZWEIMAL getan hat: die Escape-Sequenz wurde beim Schreiben der Datei
        // zu einem BACKSPACE im Quelltext, und gefunden hat ihn der Haus-Typografiewächter.
        if (f[k].startsWith("Город ") || f[k].startsWith("Города ")) befunde.push(`${slug}.${k}`);
      }
    }
    expect(befunde, `beginnen mit «Город»: ${befunde.join(", ")}`).toHaveLength(0);
  });

  it("setzt den Präpositiv, nicht den Nominativ — und niemals die Ausweichform «в городе»", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      // Der Präpositiv endet nie auf ein weiches Zeichen: «в Перми», nicht «в Пермь». Das ist die
      // billigste Prüfung, die einen Nominativ im Präpositiv-Feld fängt.
      expect(/ь$/.test(f.prep), `${slug}.prep sieht wie ein Nominativ aus: ${f.prep}`).toBe(false);
      for (const k of ["setting", "signature", "second"] as const) {
        // Der Defekt ist «в городе {Nominativ}», nicht das Wort „город" an sich: „выбросы
        // остаются в городе" ist gewöhnliches Russisch. Geprüft wird die NAHT — «в городе»
        // unmittelbar vor einem großgeschriebenen Wort ([[das-mass-ist-die-naht-nicht-der-text]]).
        expect(f[k], `${slug}.${k} benutzt «в городе {Nominativ}»`).not.toMatch(/в городе [А-ЯЁ]/u);
      }
    }
  });

  it("nennt den Fluss nur, wo es einen gibt, und das Meer nie als Fluss", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      if (f.river) expect(f.riverPrep, `${slug} hat river ohne riverPrep`).toBeTruthy();
      if (f.sea) expect(f.seaPrep, `${slug} hat sea ohne seaPrep`).toBeTruthy();
      // Ein Meer im Flussfeld wäre «уровень воды в Чёрном море» — der Grund, aus dem die beiden
      // Felder getrennt sind.
      if (f.river) expect(f.river, `${slug}.river ist ein Meer`).not.toMatch(/мор|залив/);
      // Und wo der Fluss so heißt wie der Ort, MUSS er das Gattungswort tragen: ohne «река»
      // rendert die Flussvorlage «Погода на Воркуте в Воркуте».
      if (f.river === f.nom) expect(f.river, `${slug}: Fluss heißt wie der Ort und trägt kein «река»`).toMatch(/^река /u);
      // UND DER GENITIV DARF NICHT DER NOMINATIV SEIN. «выше по течению Ирелях» und „в бассейне
      // Ирелях" standen so im Abzug, weil riverGen aus Versehen den Nominativ trug — der
      // Platzhalter war gefüllt, der Kasus falsch, und kein Wächter sah es. Drei Flüsse sind
      // wirklich undeklinierbar und stehen hier NAMENTLICH; bei allen anderen muss der Genitiv
      // sich vom Nominativ unterscheiden, sobald der Fluss nicht das Gattungswort trägt (hinter
      // «река» bleibt der Name stehen: «реки Воронеж»).
      const UNDEKLINIERBAR = new Set(["Уссури", "Псезуапсе"]);
      if (f.riverGen && !f.river!.startsWith("река ") && !UNDEKLINIERBAR.has(f.river!)) {
        expect(f.riverGen, `${slug}: riverGen ist der Nominativ «${f.river}»`).not.toBe(f.river);
      }
    }
  });
});

describe("russische Ortsschicht: jede Vorlage für jeden Ort", () => {
  it("lässt keinen Platzhalter stehen und baut saubere Sätze", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          const text = ruVorlage(view, i, f);
          if (text === undefined) continue; // Vorlage braucht ein Feld, das dieser Ort nicht hat
          const wo = `${slug}/${view}/${i}`;
          expect(text, `${wo}: Platzhalter geblieben`).not.toMatch(/\{[A-Za-zА-Яа-я]+\}/);
          // PM2.5 und PM10 sind die Bezeichnungen, unter denen der Markt sucht («качество
          // воздуха PM2.5»), und sie werden auch im Russischen lateinisch geschrieben. Sie sind
          // die EINZIGE Ausnahme, und sie steht hier namentlich, damit kein weiteres Wort
          // unbemerkt durchrutscht.
          const ohneFachkuerzel = text.replace(/PM2\.5|PM10|AQI/g, "");
          expect(/[A-Za-z]/.test(ohneFachkuerzel), `${wo}: Latein im Text`).toBe(false);
          expect(/ /.test(text), `${wo}: NBSP`).toBe(false);
          expect(/ {2}/.test(text), `${wo}: doppeltes Leerzeichen`).toBe(false);
          expect(text, `${wo}: Leerzeichen vor Satzzeichen`).not.toMatch(/ [,.;:]/);
          expect(text, `${wo}: zwei Satzpunkte hintereinander`).not.toMatch(/\.\./);
          expect(text.endsWith("."), `${wo}: endet nicht auf einen Punkt`).toBe(true);
          // Jeder Satz nach einem Punkt beginnt groß.
          for (const satz of text.split(/\.\s+/).slice(1)) {
            if (!satz) continue;
            expect(satz[0], `${wo}: Satz beginnt klein — „${satz.slice(0, 40)}"`).toBe(satz[0].toUpperCase());
          }
        }
      }
    }
  });

  it("trägt in JEDER Variante den Präpositiv des Ortes — das ist das Keyword", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          const text = ruVorlage(view, i, f);
          if (text === undefined) continue;
          // Praepositiv, Nominativ oder Genitiv — die Klimavorlage benutzt «климат {G}», und
          // der Genitiv ist dort die gemessene Suchform («климат москвы», «климат омска»).
          const hat = text.includes(f.prep) || text.includes(f.nom) || text.includes(f.acc) || (!!f.gen && text.includes(f.gen));
          expect(hat, `${slug}/${view}/${i}: keine Form des Ortsnamens im Text`).toBe(true);
        }
      }
    }
  });

  it("trägt das Leitwort der Ansicht GESCHLOSSEN, nicht mehrheitlich", () => {
    for (const view of RU_CITY_VIEWS) {
      const woerter = LEITWORT[view];
      expect(woerter, `kein Leitwort für ${view} hinterlegt`).toBeTruthy();
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i].toLowerCase();
        expect(woerter.some((w) => v.includes(w)), `${view}/${i} trägt keines von ${woerter.join(", ")}`).toBe(true);
      }
    }
  });

  it("setzt {Sig} und {Sec} NUR am Satzanfang", () => {
    // Gefunden am 09.10.2026 beim LESEN des Abzugs, nicht von einem Wächter: 33 Vorlagen trugen
    // „…, и {Sig}" und eine „… — {Sig}". Weil signature und second vollständige, großgeschriebene
    // Sätze sind, rendert das zu «…, и Зима здесь долгая и снежная…» — ein Satz mitten im Satz.
    // Die Regel ist jetzt prüfbar: vor dem Slot steht ein Punkt und ein Leerzeichen, oder der
    // Slot steht am Anfang.
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        for (const slot of ["{Sig}", "{Sec}"]) {
          let at = v.indexOf(slot);
          while (at !== -1) {
            const davor = v.slice(0, at);
            expect(at === 0 || davor.endsWith(". "), `${view}/${i}: ${slot} steht mitten im Satz — „…${davor.slice(-30)}"`).toBe(true);
            at = v.indexOf(slot, at + 1);
          }
        }
      }
    }
  });

  it("stellt hinter jede Präposition den Kasus, den sie verlangt", () => {
    // Die zweite Klasse aus demselben Abzug: «через Москве», «ехать в Москва», «вокруг Москве»,
    // «над Москве», «для Москве», «у Москве». Russisch verzeiht das nicht, und kein
    // Platzhalter-Test fängt es — der Fehler sitzt in der NAHT zwischen Präposition und Slot
    // ([[das-mass-ist-die-naht-nicht-der-text]]).
    //
    // UND DIE ERSTE FASSUNG DIESES WÄCHTERS WAR GRÜN, obwohl «вокруг {P}» dreimal im Bestand
    // stand: sie benutzte `\b` vor dem russischen Wort, und `\b` ist in JavaScript über
    // [A-Za-z0-9_] definiert — zwischen einem Leerzeichen und einem kyrillischen Buchstaben gibt
    // es damit keine Wortgrenze ([[waechter-wortgrenze-ist-ascii]]). Statt einer Grenze wird
    // deshalb das Wort VOR dem Slot ausgelesen und gegen eine Liste gehalten; das prüft die Naht
    // direkt und kann nicht an der Zeichenklasse scheitern.
    // Welche Kasus eine Präposition zulässt. «в» und «на» regieren ZWEI: den Präpositiv für den
    // Ort («в Москве») und den Akkusativ für die Richtung («ехать в Москву»). Beide sind hier
    // richtig, und eine Liste mit nur einem Kasus hätte die Reisevorlage fälschlich gemeldet.
    const KASUS: Record<string, string> = {
      "в": "P|acc", "во": "P|acc", "на": "P|acc", "при": "P", "о": "P", "об": "P",
      // Genitiv.
      "вокруг": "G", "около": "G", "у": "G", "из": "G", "от": "G", "до": "G", "для": "G",
      "близ": "G", "мимо": "G", "районе": "G", "центре": "G",
      // Akkusativ (Richtung).
      "через": "acc", "сквозь": "acc", "про": "acc",
      // Instrumental — den führt diese Schicht NICHT, also darf keine Vorlage ihn verlangen.
      "над": "ins", "под": "ins", "с": "ins", "со": "ins", "перед": "ins", "между": "ins", "за": "ins",
    };
    const befunde: string[] = [];
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        // Auch die GEWÄSSERSLOTS werden geprüft, und zwar mit derselben Tabelle: der Fluss
        // dekliniert wie der Ort, und der Entwurf hatte „Уровень Москва-река" und „в бассейне
        // Москва-река" stehen. {riv} zählt als Nominativ, {rivP} als Präpositiv, {rivG} als
        // Genitiv.
        //
        // UND DIE MONATSSLOTS, seit dem 10.10.2026. Sie sind der Grund, aus dem diese Tabelle
        // ueberhaupt erweitert werden musste: «в {hotP}» ist richtig, «в {hotN}» waere ein
        // Nominativ hinter einer Praeposition, und weil der Monatsname aus einer ZAHL entsteht,
        // sieht man den Fehler in der Vorlage nicht — er entsteht erst beim Rendern.
        const ALS: Record<string, string> = {
          riv: "N", rivP: "P", rivG: "G", sea: "N", seaP: "P",
          hotN: "N", hotP: "P", hotG: "G", coldN: "N", coldP: "P", wetP: "P", dryP: "P",
        };
        for (const m of v.matchAll(/([\p{L}]+)\s\{(N|P|G|acc|riv|rivP|rivG|sea|seaP|hotN|hotP|hotG|coldN|coldP|wetP|dryP)\}/gu)) {
          const wort = m[1].toLowerCase();
          const slot = ALS[m[2]] ?? m[2];
          const verlangt = KASUS[wort];
          if (!verlangt) continue; // kein Präpositionsfall, sondern gewöhnlicher Text
          if (verlangt === "ins") {
            befunde.push(`${view}/${i}: «${wort} {${slot}}» verlangt den Instrumental, den diese Schicht nicht führt`);
          } else if (!verlangt.split("|").includes(slot)) {
            befunde.push(`${view}/${i}: «${wort} {${slot}}» — richtig wäre {${verlangt.split("|").join("} oder {")}}`);
          }
        }
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("behauptet in keiner Vorlage eine Klimaeigenschaft des Ortes", () => {
    // Die dritte Klasse aus dem Abzug, und die teuerste: der Entwurf behauptete in acht Vorlagen
    // ein KONTINENTALKLIMA für jeden Ort — «большую годовую амплитуду … больше, чем в любом
    // городе на той же широте у моря» stand so auf der Klimaseite von SOTSCHI, das am Meer liegt
    // und eine kleine Amplitude hat. Dazu «короткое тёплое лето и долгая зима» für Krasnodar,
    // «жара приходит не каждый год» für Astrachan, «снег на панелях» für die Subtropen.
    //
    // Die Regel: eine Eigenschaft des Ortes darf NUR aus {Sig}, {Sec}, {set} oder {cli} kommen —
    // aus Feldern also, die je Ort geschrieben sind. Eine Vorlage, die sie in ihren eigenen
    // Wörtern behauptet, behauptet sie für alle 63. Dieselbe Lehre wie
    // [[vorlage-darf-die-ortsklasse-nicht-behaupten]], nur über das Klima statt über die Ortsart.
    const VERBOTEN = [
      "долгая зима", "короткое лето", "короткое тёплое лето", "снежная зима",
      "не каждый год", "морозная зима", "сухое лето", "жаркое лето",
      // Und die REGIONALEN Behauptungen: „в средней полосе" ist Mittelrussland und gilt nicht
      // für Wladiwostok, Sotschi oder Machatschkala.
      "в средней полосе", "в российской полосе", "в европейской части",
    ];
    const befunde: string[] = [];
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i].toLowerCase();
        for (const w of VERBOTEN) if (v.includes(w)) befunde.push(`${view}/${i}: «${w}»`);
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("setzt in keiner Vorlage ein Pronomen auf den ORTSNAMEN", () => {
    // Die Kehrseite des Geschlechts-Wächters: ein Pronomen, dessen Bezugswort {N} oder {vP} ist,
    // kann hier nicht richtig werden, weil diese Schicht das Geschlecht des NAMENS nicht führt.
    // Zwei solche Vorlagen gab es, und beide sind gestrichen; diese Zusage hält sie draußen.
    const befunde: string[] = [];
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        for (const w of ["{ego}", "{nego}", "его положением", "её положением", "для него не фон", "для неё не фон"]) {
          if (v.includes(w)) befunde.push(`${view}/${i}: «${w}»`);
        }
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("behauptet in keiner Vorlage, der Ort sei eine STADT", () => {
    // Die vierte Klasse aus dem Abzug, gefunden am 10.10.2026 beim LESEN und von keinem der
    // damals 39 Wächter gesehen: in 39 Vorlagen stand das Wort «город» als LITERAL — „Город
    // стоит {set}", „город усиливает сам", „не в самом городе", „разница между городом и
    // окрестными высотами". Für die 329 Städte ab 50.000 war das richtig. Mit dem Band darunter
    // kamen 13 Stanizen, 4 Dörfer und 14 Siedlungen dazu, und «Город стоит на Челбасе» über
    // станица Каневская ist eine falsche Aussage über den Ort
    // ([[vorlage-darf-die-ortsklasse-nicht-behaupten]]).
    //
    // Die Klasse kommt jetzt aus `klasse` und der Paradigmentabelle. Geprüft wird die
    // EIGENSCHAFT, nicht die Zahl: jede «город»-Form in einer Vorlage muss in dieser Liste
    // stehen, und die Liste enthält ausschließlich Wendungen, die über STÄDTE IM ALLGEMEINEN
    // sprechen und nicht über diesen Ort.
    const GENERISCH = [
      "от соседних городов",
      "Для российских городов",
      "по которой российские города отличаются",
      "разделяет два города одной широты",
    ];
    const befunde: string[] = [];
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        let v = RU_CITY_VORLAGEN[view][i];
        for (const g of GENERISCH) v = v.split(g).join("§");
        for (const m of v.matchAll(/[Гг]ород[а-яё]*/gu)) befunde.push(`${view}/${i}: «${m[0]}»`);
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("nennt jeden Ort mit eigener Klasse NIE «город» im gerenderten Text", () => {
    // Die Gegenprobe zur Vorlagenprüfung, und die wichtigere: sie liest den FERTIGEN Absatz.
    // Eine Vorlage, die das Wort über einen neuen Weg wieder einschleppt, fällt hier auf, auch
    // wenn sie die Liste oben umgeht.
    const mitKlasse = SLUGS.filter((s) => RU_CITY_FACTS[s].klasse);
    expect(mitKlasse.length, "keine Zeile trägt eine Ortsklasse — greift das Feld noch?").toBeGreaterThan(20);
    const befunde: string[] = [];
    for (const slug of mitKlasse) {
      const f = RU_CITY_FACTS[slug];
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          let t = ruVorlage(view, i, f);
          if (t === undefined) continue;
          for (const g of ["соседних городов", "российских городов", "российские города", "два города одной широты"]) {
            t = t.split(g).join("§");
          }
          const m = t.match(/[Гг]ород[а-яё]*/u);
          if (m) befunde.push(`${slug}/${view}/${i}: «${m[0]}»`);
        }
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("stellt Pronomen, Reflexivum und Possessivum auf das Geschlecht der Klasse", () => {
    // «станица» ist feminin, «село» neutrum, und das zieht FÜNF Wörter mit, nicht eines. Die
    // ersten beiden fand der Wächter, die restlichen drei erst das LESEN des Abzugs:
    //
    //     «Он стоит {set}»                 → Она / Оно
    //     «{kl} усиливает сам»             → сама / само   ← gelesen: «село усиливает сам»
    //     «не в самом {klP}»               → самой
    //
    // Keiner dieser Fehler ist für einen Platzhalter-Test sichtbar: der Platzhalter IST gefüllt,
    // nur das Wort daneben steht im falschen Geschlecht. Geprüft wird darum die NAHT — die drei
    // Wendungen mit der jeweils FALSCHEN Form, aufgebaut aus den Formen der anderen Klassen
    // ([[das-mass-ist-die-naht-nicht-der-text]]).
    //
    // ZWEI WEITERE PRONOMEN STANDEN IN DEN VORLAGEN und sind nicht hierher gewandert, sondern
    // GESTRICHEN worden, und der Grund gehört zu dieser Lehre: «объясняется его положением» und
    // «река для него не фон» beziehen sich auf den NAMEN, nicht auf das Gattungswort — und der
    // Name hat sein eigenes Geschlecht (Новая Усмань weiblich, Мостовской männlich, Экажево
    // sächlich, Вятские Поляны Plural). Diese Form wäre also eine SECHSTE Spalte für alle 676
    // Zeilen, mit der -ь-Klasse (Пермь weiblich gegen Ярославль männlich) und den
    // zusammengesetzten Namen als Fallen. Beide Vorlagen sagen jetzt «положением {klG}» und
    // «для {klG}» und brauchen kein Pronomen. Ein Pronomen, dessen Bezugswort der Ortsname ist,
    // gehört nicht in diese Vorlagen.
    const FORMEN: Record<string, { pron: string; sam: string; samP: string }> = {
      "посёлок": { pron: "Он", sam: "сам", samP: "самом" },
      "станица": { pron: "Она", sam: "сама", samP: "самой" },
      "село": { pron: "Оно", sam: "само", samP: "самом" },
    };
    const befunde: string[] = [];
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      if (!f.klasse) continue;
      const soll = FORMEN[f.klasse];
      expect(soll, `${f.klasse} hat keine Formen hinterlegt`).toBeTruthy();
      const falsch: string[] = [];
      for (const k of Object.keys(FORMEN)) {
        if (k === f.klasse) continue;
        const a = FORMEN[k];
        if (a.pron !== soll.pron) falsch.push(`${a.pron} стоит`);
        // MIT dem Schlusspunkt, und das ist kein Schönheitsschritt: «сама» ENTHÄLT «сам» als
        // Teilzeichenkette, und eine Wortgrenze gibt es hier nicht — `\b` ist in JavaScript über
        // [A-Za-z0-9_] definiert und kennt keine kyrillische ([[waechter-wortgrenze-ist-ascii]]).
        // Die erste Fassung dieses Wächters meldete darum alle 17 Stanizen und Dörfer, obwohl im
        // Text korrekt «усиливает сама.» stand. Der Punkt ist die Grenze, die es hier gibt.
        if (a.sam !== soll.sam) falsch.push(`усиливает ${a.sam}.`);
        if (a.samP !== soll.samP) falsch.push(`в ${a.samP} ${FORMEN[f.klasse] && f.klasse === "станица" ? "станице" : f.klasse === "село" ? "селе" : "посёлке"}`);
      }
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          const t = ruVorlage(view, i, f);
          if (!t) continue;
          for (const w of falsch) if (t.includes(w)) befunde.push(`${slug}/${view}/${i} (${f.klasse}): «${w}»`);
        }
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("hat in JEDER Vorlage einen ortseigenen Platzhalter", () => {
    // Neun britische Städte bedienten 18 Ansichten mit EINER Vorlage, weil ein Gating-Platzhalter
    // leer blieb und die Streuung verschwand ([[gating-platzhalter-frisst-die-streuung]]). Ohne
    // {set}, {Sig} oder {Sec} wäre eine Vorlage für alle Orte zeichengleich.
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        const ortseigen = v.includes("{set}") || v.includes("{Sig}") || v.includes("{Sec}");
        expect(ortseigen, `${view}/${i} hat keinen ortseigenen Platzhalter`).toBe(true);
      }
    }
  });

  it("gibt zwei verschiedenen Orten auf derselben Ansicht nie denselben Absatz", () => {
    for (const view of RU_CITY_VIEWS) {
      const gesehen = new Map<string, string>();
      for (const slug of SLUGS) {
        const text = ruCityCopy(view, "ru", ort(slug));
        if (!text) continue;
        const vorher = gesehen.get(text);
        expect(vorher, `${view}: ${slug} und ${vorher} tragen denselben Absatz`).toBeUndefined();
        gesehen.set(text, slug);
      }
    }
  });

  it("streut die Varianten — der Finalizer darf nicht entarten", () => {
    // `stableHash % 3` waere die Quersumme der Zeichencodes: zwei Orte derselben Restklasse zoegen
    // auf JEDER Ansicht dieselbe Vorlage ([[stablehash-entartet-bei-kleinem-modulus]]). Geprueft
    // wird die Eigenschaft: kein Paar teilt mehr als zwei Drittel seiner Ansichten.
    //
    // Die Matrix wird EINMAL gebaut und danach verglichen. Die erste Fassung rechnete den Index
    // innerhalb der Paarschleife neu und brauchte bei 169 Orten rund eine Million Renderungen —
    // der Test lief in die Zeitschranke, was wie ein Befund aussieht
    // ([[fresh-worktree-guard-timeouts]]).
    const matrix = SLUGS.map((slug) => RU_CITY_VIEWS.map((view) => indexVon(view, slug, RU_CITY_FACTS[slug])));
    let schlimmstes = 0;
    let paar = "";
    let summe = 0;
    let paare = 0;
    for (let a = 0; a < SLUGS.length; a++) {
      for (let b = a + 1; b < SLUGS.length; b++) {
        let gleich = 0;
        let zaehlbar = 0;
        for (let v = 0; v < RU_CITY_VIEWS.length; v++) {
          const ia = matrix[a][v];
          const ib = matrix[b][v];
          if (ia === undefined || ib === undefined) continue;
          zaehlbar++;
          if (ia === ib) gleich++;
        }
        if (!zaehlbar) continue;
        const anteil = gleich / zaehlbar;
        summe += anteil;
        paare++;
        if (anteil > schlimmstes) { schlimmstes = anteil; paar = `${SLUGS[a]} / ${SLUGS[b]}`; }
      }
    }
    const mittel = summe / paare;
    // DER MITTELWERT IST DER TEST, nicht das Maximum — und das ist beim dritten Wachstum der
    // Tabelle gelernt worden. Bei drei Vorlagen teilen zwei zufällige Orte erwartungsgemäß ein
    // Drittel ihrer Ansichten. Das MAXIMUM über alle Paare wächst dagegen allein mit der Zahl
    // der Paare: bei 63 Orten sind es 1.953 Paare, bei 329 schon 53.956, und unter so vielen
    // Ziehungen aus einer Binomialverteilung ist ein Paar mit 17 von 22 gleichen Zügen zu
    // ERWARTEN. Die erste Fassung prüfte das Maximum gegen 0,75 und wurde beim Wachstum rot,
    // ohne dass sich an der Streuung etwas verschlechtert hätte. Eine Schwelle hochzusetzen ist
    // von Abschwächen nicht zu unterscheiden ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]),
    // also wird jetzt die Größe geprüft, die bei einer Entartung des Hashes wirklich ausschlägt.
    expect(mittel, `Mittelwert ${mittel.toFixed(3)} — erwartet rund 0,333`).toBeLessThan(0.40);
    expect(mittel, `Mittelwert ${mittel.toFixed(3)} — erwartet rund 0,333`).toBeGreaterThan(0.27);
    // Und kein Paar darf ALLE Ansichten teilen: das wären zwei Orte, die nie unterschiedlich
    // ziehen, und das kann der Zufall bei 22 Ansichten nicht erklären.
    expect(schlimmstes, `schlimmstes Paar ${paar} teilt ${Math.round(schlimmstes * 100)} % seiner Ansichten`).toBeLessThan(0.95);
  });
});

/** Welche Variante ein Ort auf einer Ansicht zieht — über den gerenderten Text zurückgerechnet,
 *  damit der Wächter die Auswahl nicht nachbaut und damit auch nicht mitbenutzt
 *  ([[sonde-die-den-schutz-mitbenutzt-misst-ihn-nicht]]). */
function indexVon(view: (typeof RU_CITY_VIEWS)[number], slug: string, f: (typeof RU_CITY_FACTS)[string]): number | undefined {
  const text = ruCityCopy(view, "ru", { name: "x", countryCode: "RU", slug });
  if (!text) return undefined;
  for (let i = 0; i < 3; i++) {
    const kandidat = ruVorlage(view, i, f);
    if (kandidat === text) return i;
  }
  return undefined;
}

describe("russische Ortsschicht: das Tor", () => {
  const slug = SLUGS[0];
  it("öffnet nur für Russisch", () => {
    expect(ruCityCopy("weather", "ru", ort(slug))).toBeTruthy();
    for (const lang of ["de", "en", "uk", "es", "ja", "bg"]) {
      expect(ruCityCopy("weather", lang, ort(slug)), lang).toBeUndefined();
      expect(ruCityTitle(lang, ort(slug)), lang).toBeUndefined();
    }
  });
  it("öffnet nur für russische Orte", () => {
    for (const cc of ["BY", "KZ", "KG", "UA", "DE", undefined]) {
      expect(ruCityCopy("weather", "ru", { ...ort(slug), countryCode: cc }), String(cc)).toBeUndefined();
    }
  });
  it("schweigt beim maskierten Zwilling und beim unbekannten Slug", () => {
    expect(ruCityCopy("weather", "ru", { ...ort(slug), shadowed: true })).toBeUndefined();
    expect(ruCityCopy("weather", "ru", { ...ort(slug), slug: "gibt-es-nicht" })).toBeUndefined();
    expect(ruCityCopy("weather", "ru", { ...ort(slug), slug: undefined })).toBeUndefined();
    expect(ruCityFacts("ru", { countryCode: "RU", slug: undefined })).toBeUndefined();
  });
});

describe("russische Ortsschicht: der Titel", () => {
  it("passt für JEDEN Ort ins Budget und trägt Ort und Horizontwort", () => {
    for (const slug of SLUGS) {
      const t = ruCityTitle("ru", ort(slug));
      expect(t, `${slug}: kein Titel`).toBeTruthy();
      expect(titleWidth(t!), `${slug}: „${t}" ist ${titleWidth(t!)} breit`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(t, slug).toContain(`Погода ${ruVPrep(RU_CITY_FACTS[slug])}`);
      expect(t, `${slug}: kein Horizontwort`).toMatch(/на 10 дней|сегодня/);
    }
  });

  it("behält in JEDEM Titel «на 10 дней» — den stärkeren der beiden Begriffe", () => {
    // Das ist die Eigenschaft, die nicht verhandelbar ist: «на 10 дней» steht in 20 von 20
    // Vervollständigungen und liegt auf Trends bei 36,3, «по часам» bei 6,3. Fällt ein Titel auf
    // eine kürzere Stufe, dann opfert er das schwächere Wort — nie dieses.
    const ohne = SLUGS.filter((s) => !(ruCityTitle("ru", ort(s)) ?? "").includes("на 10 дней"));
    expect(ohne, `ohne Horizontwort: ${ohne.join(", ")}`).toHaveLength(0);
  });

  it("opfert «по часам» vor «сегодня» und nennt die zwei Orte, die beide verlieren", () => {
    // Die Reihenfolge der Leiter ist gemessen: «погода сегодня» steht auf Trends bei 62,0,
    // «погода по часам» bei 6,3. Also fällt zuerst das schwächere Wort. Über die 169 Orte:
    // 101 tragen alle drei Begriffe, 66 verlieren «по часам», und nur die LÄNGSTEN Präpositive
    // fallen bis auf die letzte Stufe. Sie stehen hier NAMENTLICH — eine spätere Charge, die
    // einem weiteren Ort «сегодня» nimmt, wird rot und muss gelesen werden
    // ([[waechter-prueft-die-falsche-grundgesamtheit]]).
    //
    // Die Schranke ist nachgerechnet und keine Schätzung: die doppelpunktlose Stufe kostet
    // «Погода в » (9) + Präpositiv + « сегодня и на 10 дней» (21), passt also bis einschließlich
    // 19 Zeichen ins Budget von 49. Darüber liegen genau diese vier —
    //
    //     Петропавловске-Камчатском   25        Комсомольске-на-Амуре      21
    //     Железногорске-Илимском      22        Николаевске-на-Амуре       20
    //                                           Переславле-Залесском       20
    //
    // Alle vier sind zusammengesetzte Namen mit Bindestrich oder Beiwort, und alle vier behalten
    // «на 10 дней» — das ist die Eigenschaft, die der Wächter darüber prüft.
    const ohneSegodnja = SLUGS.filter((s) => !(ruCityTitle("ru", ort(s)) ?? "").includes("сегодня"));
    // Nach dem Wachstum auf das Band unter 50.000 sind es FÜNF: Каменск-Шахтинский und
    // Славянск-на-Кубани halten sich mit 19 Zeichen gerade noch auf der doppelpunktlosen
    // Zwischenstufe, Николаевск-на-Амуре und Переславль-Залесский mit 20 nicht mehr.
    expect([...ohneSegodnja].sort()).toEqual(["komsomolsk-on-amur", "nikolayevsk-on-amure", "pereslavl-zalesskiy", "petropavlovsk-kamchatsky", "zheleznogorsk-ilimskiy"]);
    // Und das schwächere Wort darf fehlen, aber nie bei einem Ort, bei dem noch Platz dafür wäre:
    // wo «по часам» fehlt, passt die vollste Stufe NICHT ins Budget.
    for (const slug of SLUGS) {
      const t = ruCityTitle("ru", ort(slug)) ?? "";
      if (t.includes("по часам")) continue;
      const voll = RU_TITEL_STUFEN[0](ruVPrep(RU_CITY_FACTS[slug]));
      expect(titleWidth(voll), `${slug}: „${voll}" haette gepasst`).toBeGreaterThan(TITLE_BODY_BUDGET);
    }
  });

  it("hält jede Stufe der Leiter für sich im Budget, mit dem längsten Präpositiv der Tabelle", () => {
    const laengste = SLUGS.map((s) => RU_CITY_FACTS[s].prep).sort((a, b) => b.length - a.length)[0];
    // Die LETZTE Stufe muss für den längsten Namen passen, sonst gibt es Orte ohne Titel.
    const letzte = RU_TITEL_STUFEN[RU_TITEL_STUFEN.length - 1](`во ${laengste}`);
    expect(titleWidth(letzte), `letzte Stufe für „${laengste}": ${letzte}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    // Und jede Stufe trägt den Ortsnamen und das Wort «погода».
    for (const stufe of RU_TITEL_STUFEN) {
      const t = stufe("в Казани");
      expect(t).toContain("в Казани");
      expect(t.toLowerCase()).toContain("погода");
    }
  });
});

describe("die beiden Formen, die nur das PAAR kennt", () => {
  it("setzt «во» genau dort, wo Russisch es verlangt — und nirgends sonst", () => {
    // Vor einer Konsonantenhäufung am Wortanfang: во Владивостоке, во Владимире, во
    // Владикавказе. Nach einem Vokal bleibt «в»: в Волгограде, в Вологде, в Воронеже. Gemessen
    // an Googles Vervollständigung, nicht geraten.
    const soll = new Set(["Владивосток", "Владимир", "Владикавказ"]);
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      const erwartet = soll.has(f.nom);
      expect(!!f.vo, `${f.nom}: vo ist ${!!f.vo}, erwartet ${erwartet}`).toBe(erwartet);
      expect(ruVPrep(f).startsWith(erwartet ? "во " : "в "), `${f.nom}: ${ruVPrep(f)}`).toBe(true);
    }
  });

  it("stellt das Verb in den Plural, wo der Name einer ist", () => {
    // «Набережные Челны стоЯТ», «Чебоксары стоЯТ». Der Entwurf schrieb „Набережные Челны стоит".
    // Die Liste wuchs mit jeder Charge, und beim dritten Mal hat dieser Test sie wieder
    // überholt. Also wird sie nicht mehr gepflegt, sondern HERGELEITET: ein Name auf -ы oder -и
    // ist im Russischen ein Plural — außer den SIEBEN, die es namentlich nicht sind. Тольятти,
    // Сочи und Нерюнгри sind undeklinierbare Singulare, und Славянск-на-Кубани wie
    // Камень-на-Оби enden nur deshalb auf -и, weil ihr Flussname es tut; der Kopf des Namens ist
    // Singular («в Камне-на-Оби», an ru.wikipedia gegengelesen: Камня-на-Оби, Камне-на-Оби,
    // Камню-на-Оби, kein einziges Камнях).
    //
    // Лабытнанги und Шали sind der dritte Fall: undeklinierbar UND im Singular konstruiert.
    // Gemessen an der Volltextsuche von ru.wikipedia (`insource:`), weil das Augenmaß hier
    // zweimal in die falsche Richtung gezeigt hat:
    //
    //     «в Лабытнанги» 11  gegen «в Лабытнангах»  4     «Лабытнанги находится» 4 gegen
    //                                                     «Лабытнанги находятся» 0
    //     «в Шали»       78  gegen «в Шалях»        0     «Шали расположен»      1
    //
    // Ohne diese beiden Zeilen stünde «Лабытнанги стоят» und «Шали лежат» im Absatz — ein
    // Numerusfehler, den der Platzhalter-Test nicht sieht, weil der Platzhalter korrekt gefüllt
    // ist. Die Herleitung aus der Endung bleibt, die Ausnahmen bleiben NAMENTLICH.
    const KEIN_PLURAL = new Set(["Тольятти", "Сочи", "Нерюнгри", "Славянск-на-Кубани", "Камень-на-Оби", "Лабытнанги", "Шали"]);
    const soll = new Set(SLUGS
      .map((s) => RU_CITY_FACTS[s].nom)
      .filter((n) => /[ыи]$/u.test(n) && !KEIN_PLURAL.has(n)));
    expect(soll.size, "keine Pluralnamen gefunden — greift die Herleitung noch?").toBeGreaterThan(5);
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      expect(!!f.pl, `${f.nom}: pl ist ${!!f.pl}`).toBe(soll.has(f.nom));
    }
    // Und im gerenderten Text darf hinter einem Pluralnamen kein Singularverb stehen.
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      if (!f.pl) continue;
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          const t = ruVorlage(view, i, f);
          if (!t) continue;
          expect(t, `${slug}/${view}/${i}`).not.toContain(`${f.nom} стоит`);
          expect(t, `${slug}/${view}/${i}`).not.toContain(`${f.nom} лежит`);
        }
      }
    }
  });

  it("schreibt die Präposition nie selbst vor den Präpositiv", () => {
    // Steht «в {P}» in einer Vorlage, ist «во» für drei Orte verloren. Der Slot {vP} ist die
    // einzige erlaubte Form, und diese Prüfung ist der Grund, aus dem sie durchgehalten wird.
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        expect(v, `${view}/${i} schreibt «в {P}» statt {vP}`).not.toMatch(/в \{P\}/u);
        expect(v, `${view}/${i} schreibt «во {P}» statt {vP}`).not.toMatch(/во \{P\}/u);
      }
    }
  });
});

describe("die Monate", () => {
  const MONATSSLOTS = ["{hotN}", "{hotP}", "{hotG}", "{coldN}", "{coldP}", "{wetP}", "{dryP}"] as const;
  /** Welches Faktenfeld ein Slot braucht — dieselbe Zuordnung, die ru-city-copy gatet, hier
   *  NACHGEBAUT und nicht importiert: eine Sonde, die das Gate mitbenutzt, misst es nicht
   *  ([[sonde-die-den-schutz-mitbenutzt-misst-ihn-nicht]]). */
  const FELD: Record<string, "hottest" | "coldest" | "wettest" | "driest"> = {
    "{hotN}": "hottest", "{hotP}": "hottest", "{hotG}": "hottest",
    "{coldN}": "coldest", "{coldP}": "coldest", "{wetP}": "wettest", "{dryP}": "driest",
  };

  it("führt zwölf Monate, kyrillisch und ohne Latein", () => {
    expect(RU_MONATSFORMEN).toHaveLength(12);
    const gesehen = new Set<string>();
    for (const m of RU_MONATSFORMEN) {
      for (const [k, v] of Object.entries(m)) {
        expect(KYRILLISCH.test(v), `${k}=${v} ist nicht kyrillisch`).toBe(true);
        expect(/[A-Za-z]/.test(v), `${k}=${v} enthält Latein`).toBe(false);
        expect(/ |\s{2}/.test(v), `${k}=${v} enthält NBSP oder doppeltes Leerzeichen`).toBe(false);
        expect(v.trim(), k).toBe(v);
      }
      expect(gesehen.has(m.n), `${m.n} steht zweimal`).toBe(false);
      gesehen.add(m.n);
    }
  });

  it("bildet Präpositiv und Genitiv nach der Regel, die für Monate ausnahmslos gilt", () => {
    // Anders als beim ORTSNAMEN, wo vier Klassen jede Regel brechen, sind die Monate regelhaft:
    // der Stamm verliert ein auslautendes ь oder й, dann -е für den Präpositiv und -я bzw. -а
    // für den Genitiv. Die Regel steht hier NEBEN der Tabelle, nicht in ihr — so prüft sie die
    // zwölf Literale wirklich, statt sie aus sich selbst herzuleiten.
    for (const m of RU_MONATSFORMEN) {
      const weich = /[ьй]$/u.test(m.n);
      const stamm = weich ? m.n.slice(0, -1) : m.n;
      expect(m.p, `${m.n}: Präpositiv`).toBe(stamm + "е");
      expect(m.g, `${m.n}: Genitiv`).toBe(stamm + (weich ? "я" : "а"));
    }
    // Und die Stichproben, die ein Leser erkennt — май ist der Fall, an dem eine zu einfache
    // Regel „майе" liefert.
    expect(ruMonatsformen(5)).toEqual({ n: "май", p: "мае", g: "мая" });
    expect(ruMonatsformen(1)).toEqual({ n: "январь", p: "январе", g: "января" });
    expect(ruMonatsformen(7)).toEqual({ n: "июль", p: "июле", g: "июля" });
    expect(ruMonatsformen(12)).toEqual({ n: "декабрь", p: "декабре", g: "декабря" });
  });

  it("weist jede Zahl ab, die kein Monat ist", () => {
    // Das Feld ist eine ZAHL, und TypeScript hält nur `number` fest, nicht 1–12. Käme eine 0
    // oder eine 13 in die Tabelle, stünde «самый тёплый месяц — » im Text.
    for (const m of [undefined, 0, 13, -1, 1.5, Number.NaN]) {
      expect(ruMonatsformen(m as number | undefined), String(m)).toBeUndefined();
    }
  });

  it("trägt in der Tabelle nur Zahlen von 1 bis 12", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const k of ["hottest", "coldest", "wettest", "driest"] as const) {
        if (f[k] === undefined) continue;
        expect(Number.isInteger(f[k]), `${slug}.${k} = ${f[k]} ist keine ganze Zahl`).toBe(true);
        expect(f[k]!, `${slug}.${k}`).toBeGreaterThanOrEqual(1);
        expect(f[k]!, `${slug}.${k}`).toBeLessThanOrEqual(12);
      }
    }
  });

  it("lässt eine Vorlage mit Monatsslot für einen Ort ohne das Feld NICHT greifen", () => {
    // Der Defekt, gegen den das steht, ist kein Platzhalterrest: `fuellen` setzt für ein fehlendes
    // Feld die leere Zeichenkette, der Satz bliebe also grammatisch heil und läse sich als
    // «Самый тёплый месяц здесь — : норма  — та строка …». Kein Platzhalter-Test sieht das.
    let geprueft = 0;
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const v = RU_CITY_VORLAGEN[view][i];
        const slots = MONATSSLOTS.filter((s) => v.includes(s));
        if (!slots.length) continue;
        for (const slug of SLUGS) {
          const f = RU_CITY_FACTS[slug];
          const fehlt = slots.some((s) => f[FELD[s]] === undefined);
          const text = ruVorlage(view, i, f);
          if (fehlt) expect(text, `${slug}/${view}/${i} rendert trotz fehlendem Monatsfeld`).toBeUndefined();
          else {
            expect(text, `${slug}/${view}/${i} rendert nicht, obwohl alle Felder da sind`).toBeTruthy();
            geprueft++;
          }
        }
      }
    }
    expect(geprueft, "keine einzige Monatsvorlage gerendert — greift die Zuordnung noch?").toBeGreaterThan(100);
  });

  it("setzt in JEDEM gerenderten Monatssatz die DEKLINIERTE Form, nicht den Nominativ", () => {
    // «в июль» statt «в июле» ist der Fehler, den eine Zahl in der Tabelle unsichtbar macht.
    // Geprüft wird am gerenderten Text: hinter «в » steht der Präpositiv des Monats, und der
    // Nominativ steht dort nie als eigenes Wort.
    const befunde: string[] = [];
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const view of RU_CITY_VIEWS) {
        for (let i = 0; i < 3; i++) {
          const v = RU_CITY_VORLAGEN[view][i];
          const text = ruVorlage(view, i, f);
          if (!text) continue;
          for (const slot of MONATSSLOTS) {
            if (!v.includes(slot)) continue;
            const form = ruMonatsformen(f[FELD[slot]])!;
            if (slot.endsWith("P}")) {
              if (!text.includes(`в ${form.p}`)) befunde.push(`${slug}/${view}/${i}: «в ${form.p}» fehlt`);
              if (new RegExp(`в ${form.n}($|[^\\p{L}])`, "u").test(text)) befunde.push(`${slug}/${view}/${i}: «в ${form.n}» — Nominativ hinter в`);
            }
            if (slot.endsWith("G}") && !text.includes(form.g)) befunde.push(`${slug}/${view}/${i}: Genitiv ${form.g} fehlt`);
          }
        }
      }
    }
    expect(befunde, befunde.join(" · ")).toHaveLength(0);
  });

  it("lässt in JEDER Ansicht mindestens eine Variante ohne Monatsslot", () => {
    // DAS IST DIE TRAGENDE ZUSAGE DIESER ERWEITERUNG. 447 der 676 Zeilen haben kein einziges
    // Monatsfeld; trüge JEDE der drei Varianten einer Ansicht einen Slot, verlören sie den
    // Absatz ganz.
    //
    // DIE SCHWELLE STAND ZUERST BEI ZWEI, und das war aus der Hand geschätzt statt gemessen —
    // genau die Sorte Zahl, die später nur noch nach oben oder unten geschoben wird
    // ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]). `climate` trägt Monate in zwei ihrer
    // drei Varianten, weil die Klimaseite die ist, auf der die Nachfrage steht, und sie fiel
    // damit durch. Nachgerechnet: der Mittelwert des Streuungstests oben steht dadurch bei
    // 0,3433 statt bei 0,333 — die Decke liegt bei 0,40, und 106 Orte sind auf `climate` auf
    // EINE Variante festgelegt, ohne dass zwei von ihnen denselben Absatz tragen (das prüft
    // der Test „nie denselben Absatz" eigenhändig). Die echte Bedingung ist also EINE freie
    // Variante, und die beiden Tests, die die Folgen messen, stehen ohnehin daneben.
    for (const view of RU_CITY_VIEWS) {
      const frei = [0, 1, 2].filter((i) => !MONATSSLOTS.some((s) => RU_CITY_VORLAGEN[view][i].includes(s)));
      expect(frei.length, `${view} hat keine Variante ohne Monatsslot`).toBeGreaterThanOrEqual(1);
    }
  });

  it("gibt JEDEM Ort auf JEDER Ansicht weiterhin einen Absatz", () => {
    // Die Gegenprobe zur Zusage darüber, am Ergebnis statt an der Vorlage: kein Ort darf durch
    // die Monatsfelder eine Ansicht verloren haben.
    //
    // `river` und `flood` sind ausgenommen, und das ist ein BEFUND dieses Tests und keine
    // Nachsicht: alle drei Flutvorlagen verlangen {rivG}, also schweigen beide Ansichten für die
    // 86 Orte ohne Gewässer. Das stand vor dieser Charge schon so und ist gewollt — über einen
    // Fluss, den es nicht gibt, ist nichts zu sagen. Die Zahl steht hier, damit auffällt, wenn
    // sie wächst.
    const amGewaesser = new Set(["river", "flood"]);
    for (const view of RU_CITY_VIEWS) {
      if (amGewaesser.has(view)) continue;
      const stumm = SLUGS.filter((s) => !ruCityCopy(view, "ru", ort(s)));
      expect(stumm, `${view}: ohne Absatz — ${stumm.join(", ")}`).toHaveLength(0);
    }
    const ohneFluss = SLUGS.filter((s) => !ruCityCopy("flood", "ru", ort(s)));
    expect(ohneFluss.every((s) => !RU_CITY_FACTS[s].riverGen), "ein Ort MIT Gewässer hat keinen Flutabsatz").toBe(true);
  });

  it("trägt die gemessene Suchform «погода в <предл.> в <месяце>» mindestens einmal", () => {
    // Das ist der Grund, aus dem die Felder überhaupt da sind. Ohne diese Zusage kann eine
    // spätere Umformulierung den Monat behalten und das Keyword verlieren, ohne rot zu werden.
    const mitMonat = SLUGS.filter((s) => RU_CITY_FACTS[s].hottest !== undefined);
    expect(mitMonat.length, "kein Ort mit hottest").toBeGreaterThan(100);
    for (const slug of mitMonat) {
      const f = RU_CITY_FACTS[slug];
      const form = ruMonatsformen(f.hottest)!;
      const treffer = RU_CITY_VIEWS.flatMap((view) => [0, 1, 2].map((i) => ruVorlage(view, i, f)))
        .filter((t): t is string => !!t && t.includes(`погода ${ruVPrep(f)} в ${form.p}`));
      expect(treffer.length, `${slug}: keine Variante trägt «погода ${ruVPrep(f)} в ${form.p}»`).toBeGreaterThan(0);
    }
  });

  it("nennt die gemessene Abdeckung, damit eine Charge sie nicht still halbiert", () => {
    // KEINE Ratsche auf eine exakte Zahl: eine spätere Charge, die Orte hinzufügt, verschiebt
    // sie zu Recht. Geprüft wird die GRÖSSENORDNUNG der Ableitung vom 10.10.2026 — 227 · 174 ·
    // 160 · 133 — mit Luft nach oben und einer Untergrenze, unter die nur ein Fehler im
    // Ableitungslauf führt (etwa eine Sonde, die eine 429 als „keine Daten" zählt).
    //
    // NACHGEZOGEN AM 10.10.2026, als die vierte Quelle (GHCN-Daily, siehe den Dateikopf von
    // ru-city-facts) zehn Felder ergänzte: 221 → 227 `hottest`, 170 → 174 `coldest`,
    // `wettest`/`driest` unverändert. Die Schwellen sind um GENAU diese Zahl gestiegen — +6 und
    // +4 —, nicht auf die neuen Zahlen hin aufgerundet. Der Spielraum bleibt damit der alte
    // (etwa zwanzig Felder je Feld), die Empfindlichkeit des Wächters also unverändert: er fängt
    // weiter denselben Verlust, nur von einem höheren Boden aus. Eine Schwelle mit dem Zähler
    // mitwachsen zu lassen ist das Gegenteil von Abschwächen — hätte man sie stehen lassen,
    // könnten die zehn neuen Felder samt vierzehn alten verschwinden, ohne rot zu werden.
    //
    // UND DIE SCHRANKE IST EIN ANTEIL GEWESEN, was derselbe Tag widerlegt hat. Sie lautete
    // `zahl / SLUGS.length > 0,55` und war gegen 329 Zeilen gerechnet. Am 10.10.2026 wuchs die
    // Tabelle in derselben Stunde auf 676 Zeilen — die Orte unter 50.000, für die der
    // Monatslauf NIE lief —, und derselbe Zähler 221 ergab plötzlich 0,33. Der Wächter wurde
    // rot, ohne dass sich an der Abdeckung etwas verschlechtert hätte: der NENNER war nicht
    // mehr die abgeleitete Menge ([[waechter-prueft-die-falsche-grundgesamtheit]]).
    //
    // Der Nenner, den die Prüfung bräuchte — „die Zeilen ab 50.000, über die der Lauf ging" —
    // steht in dieser Tabelle nirgends; sie führt keine Einwohnerzahl. Also wird die ZAHL
    // geprüft und nicht der Anteil. Eine Schwelle hochzusetzen wäre von Abschwächen nicht zu
    // unterscheiden ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]); eine Schwelle auf die
    // falsche Grundgesamtheit zu rechnen ist etwas anderes, und sie gehört ersetzt, nicht
    // verschoben.
    const zahl = (k: "hottest" | "coldest" | "wettest" | "driest") =>
      SLUGS.filter((s) => RU_CITY_FACTS[s][k] !== undefined).length;
    expect(zahl("hottest"), "hottest").toBeGreaterThan(206);
    expect(zahl("coldest"), "coldest").toBeGreaterThan(154);
    expect(zahl("wettest"), "wettest").toBeGreaterThan(140);
    expect(zahl("driest"), "driest").toBeGreaterThan(115);
    // Und die Ordnung, die aus den Schranken folgt: die Temperaturfelder reichen weiter als die
    // Niederschlagsfelder, weil ihre Schranke weiter ist. Dreht sich das, stimmt etwas nicht.
    expect(zahl("hottest"), "hottest muss weiter reichen als wettest").toBeGreaterThan(zahl("wettest"));
    expect(zahl("wettest"), "wettest muss weiter reichen als driest").toBeGreaterThan(zahl("driest"));
  });

  it("nennt einen MONAT nur dort, wo er nichts über den Ort behauptet", () => {
    // Die Lehre [[vorlage-darf-die-ortsklasse-nicht-behaupten]], hier auf den Monat angewandt:
    // ein Monatsname IN einer Vorlage gilt für alle 676 Orte. «оттепели в декабре и январе»
    // steht zu Recht in Moskaus `signature` — das ist ein ortseigenes Feld —, in einer Vorlage
    // wäre derselbe Satz eine Behauptung über Sotschi.
    //
    // DIE ERSTE FASSUNG VERBOT JEDEN MONATSNAMEN und meldete fünf Bestandsvorlagen. Gelesen
    // waren vier davon richtig, und das ist der Grund, aus dem das Maß jetzt schärfer ist
    // ([[das-mass-ist-die-naht-nicht-der-text]]):
    //
    //   uv/0       «на конец июня и начало июля» — die Sonnenhöchststände, Himmelsgeometrie
    //              und keine Eigenschaft des Ortes.
    //   besttime/1 «июль и сентябрь получают разные баллы» — ein Beispiel für die Mechanik der
    //              Bewertung, keine Aussage über diesen Ort.
    //   farming/1  «сухой июнь и мокрый август дают другой год, чем наоборот» — dasselbe.
    //   river/0    «в сентябре держит тепло» — die Wärmeträgheit des Wassers, nördliche
    //              Halbkugel.
    //   pollen/0   «пик … обычно в конце апреля и начале мая, а травы подхватывают в июне» —
    //              DAS ist eine echte Ortsbehauptung: die Birke blüht in Sotschi früher und in
    //              Workuta viel später.
    //
    // UND DIE ERSTE SCHÄRFUNG WAR DIE FALSCHE, was derselbe Befund zwei Tage später zeigte. Sie
    // verbot „einen Monatsnamen in der Nähe des Wortes «месяц»" — die Form, in der die Behauptung
    // bei den Klimafeldern auftritt («самый тёплый месяц — июль»). Die Pollenzeile hat das Wort
    // «месяц» aber gar nicht, und genau sie war der echte Befund: der Wächter war grün, die
    // Behauptung stand weiter da, und sie galt inzwischen für 676 statt 329 Orte. Ein Fenstermaß
    // trennt hier nichts, weil der Unterschied nicht im Text steht, sondern in der SACHE — die
    // Sonnenhöchststände (uv/0) sind Himmelsgeometrie und über ganz Russland dieselben, der
    // Birkenpeak wandert über 26 Breitengrade um zwei Monate. Zwischen beidem kann kein Muster
    // entscheiden ([[das-mass-ist-die-naht-nicht-der-text]] gilt für die Naht, nicht für die
    // Physik dahinter).
    //
    // DESHALB IST DAS MASS JETZT EINE LISTE und kein Muster: JEDER Monatsname in JEDER Vorlage
    // ist verboten, und erlaubt sind namentlich genau die Stellen, an denen nachgelesen und
    // begründet ist, dass der Monat nichts über den Ort behauptet. Eine neue Vorlage mit einem
    // Monat darin ist damit rot, bis jemand sie hier einträgt und den Grund dazuschreibt — das
    // ist der Unterschied zu einer Schwelle, die man stillschweigend hochsetzt
    // ([[schwelle-aus-dem-zufall-statt-aus-der-hand]]). Die MonatsFELDER sieht diese Prüfung
    // nicht: sie liest die Vorlage ROH, und dort steht «{hotN}» und kein Monatsname.
    const ERLAUBT: Record<string, readonly string[]> = {
      // Sonnenhöchststand um die Sonnenwende — Himmelsgeometrie, kein Ortsmerkmal.
      "uv/0": ["июня", "июля"],
      // Zwei Monate als BEISPIEL für die Mechanik der Bewertung, keine Aussage über den Ort.
      "besttime/1": ["июль", "сентябрь"],
      // Dasselbe: ein Beispielpaar für „wie die Niederschläge verteilt sind" zählt.
      "farming/1": ["июнь", "август"],
      // Die Wärmeträgheit des Wassers im Herbst — nördliche Halbkugel, nicht dieser Ort.
      "river/0": ["сентябре"],
    };
    const MONATE = RU_MONATSFORMEN.flatMap((m) => [m.n, m.p, m.g]);
    const MONAT_RE = new RegExp(`(^|[^\\p{L}])(${MONATE.join("|")})($|[^\\p{L}])`, "giu");
    const befunde: string[] = [];
    const benutzt = new Set<string>();
    for (const view of RU_CITY_VIEWS) {
      for (let i = 0; i < 3; i++) {
        const schluessel = `${view}/${i}`;
        const erlaubt = ERLAUBT[schluessel] ?? [];
        for (const m of RU_CITY_VORLAGEN[view][i].matchAll(MONAT_RE)) {
          const monat = m[2].toLowerCase();
          if (erlaubt.includes(monat)) benutzt.add(`${schluessel}|${monat}`);
          else befunde.push(`${schluessel}: «${monat}»`);
        }
      }
    }
    expect(befunde, `Monat fest in der Vorlage: ${befunde.join(" · ")}`).toHaveLength(0);
    // Und keine Ausnahme ohne Fall: wird eine der vier Zeilen umgeschrieben, soll die Liste
    // schrumpfen und nicht als Vorrat liegen bleiben, aus dem eine spätere Vorlage still
    // schöpft. Dieselbe Richtung wie die Abdeckungsprüfung oben — ein Wächter, der nur nach
    // unten prüft, merkt nicht, wenn seine eigene Grundlage weggezogen wird.
    const verwaist = Object.entries(ERLAUBT).flatMap(([k, ms]) =>
      ms.filter((m) => !benutzt.has(`${k}|${m}`)).map((m) => `${k}|${m}`),
    );
    expect(verwaist, `Ausnahme ohne Fall in der Vorlage: ${verwaist.join(" · ")}`).toHaveLength(0);
  });
});

describe("die Verbindung zwischen Speichername und russischem Namen", () => {
  it("gibt für JEDEN Eintrag der Tabelle den russischen Nominativ zurück", () => {
    // Das ist die eigentliche Zusicherung dieser Kampagne: 767 von 813 russischen Seiten druckten
    // ihren Ortsnamen LATEINISCH. Fehlt der Eintrag in place-russian-exonyms oder ist sein
    // Schlüssel falsch geschrieben (der Speicher schreibt Arkhangel’sk mit U+2019), dann liefert
    // localizedCity die lateinische Form, und genau das muss hier auffallen.
    const falsch: string[] = [];
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      const geliefert = localizedCity(f.latin, "ru", "RU");
      if (geliefert !== f.nom) falsch.push(`${slug}: localizedCity("${f.latin}") = "${geliefert}", Tabelle sagt "${f.nom}"`);
    }
    expect(falsch, falsch.join(" · ")).toHaveLength(0);
  });

  it("schreibt nom und prep kyrillisch und nennt latin lateinisch", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      expect(KYRILLISCH.test(f.nom), `${slug}.nom`).toBe(true);
      expect(KYRILLISCH.test(f.prep), `${slug}.prep`).toBe(true);
      expect(KYRILLISCH.test(f.latin), `${slug}.latin ist kyrillisch: ${f.latin}`).toBe(false);
    }
  });
});

describe("die Titel der Nebenansichten", () => {
  const VIEWS = ["nowcast", "nowcastNoRadar", "air", "climate"] as const;

  it("passt für JEDEN Ort ins Budget und steht im richtigen Kasus", () => {
    for (const slug of SLUGS) {
      const f = RU_CITY_FACTS[slug];
      for (const view of VIEWS) {
        const t = ruViewTitle(view, f.nom, "ru", ort(slug));
        expect(t, `${slug}/${view}: kein Titel`).toBeTruthy();
        expect(titleWidth(t!), `${slug}/${view}: „${t}" ist ${titleWidth(t!)} breit`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
        // Die Klimaansicht sucht im Genitiv, die beiden anderen im Präpositiv.
        if (view === "climate") expect(t, slug).toContain(f.gen!);
        else expect(t, slug).toContain(f.prep);
        // Und der Nominativ darf nicht als EIGENES WORT drinstehen — das war der Defekt des
        // gemeinsamen Titels. Als Teilzeichenkette steht er zwangsläufig drin: bei jedem Namen
        // auf einen Konsonanten ist der Präpositiv der Nominativ plus «е» (Омск → Омске,
        // Санкт-Петербург → Санкт-Петербурге). Die erste Fassung dieser Zusage prüfte auf
        // Teilzeichenkette und war damit für 101 der 169 Orte falsch.
        if (f.nom !== f.prep && f.nom !== f.gen) {
          const alsWort = new RegExp(`(^|[^\\p{L}])${f.nom}($|[^\\p{L}])`, "u");
          expect(alsWort.test(t!), `${slug}/${view} trägt den Nominativ als Wort: „${t}"`).toBe(false);
        }
      }
    }
  });

  it("trägt in jeder Stufe das gemessene Leitwort der Ansicht", () => {
    const LEIT: Record<string, string> = {
      nowcast: "карта осадков", nowcastNoRadar: "дождь", air: "качество воздуха", climate: "климат",
    };
    for (const view of VIEWS) {
      for (const stufe of RU_ANSICHT_TITEL[view]) {
        const t = stufe(RU_CITY_FACTS["moscow"]);
        expect(t, `${view}: Stufe ohne Ergebnis für Moskau`).toBeTruthy();
        expect(t!.toLowerCase(), `${view}: „${t}" ohne «${LEIT[view]}»`).toContain(LEIT[view]);
      }
    }
  });

  it("sagt ohne Radar WEDER «карта» NOCH «радар»", () => {
    // Die Abdeckung ist ortsweise verschieden (Sankt Petersburg hat ein Radar, Moskau nicht),
    // und ein «карта осадков» über einer Seite ohne Karte wäre ein falsches Etikett.
    for (const stufe of RU_ANSICHT_TITEL.nowcastNoRadar) {
      const t = (stufe(RU_CITY_FACTS["moscow"]) ?? "").toLowerCase();
      expect(t, `„${t}" behauptet eine Karte`).not.toContain("карта");
      expect(t, `„${t}" behauptet ein Radar`).not.toContain("радар");
    }
  });

  it("schweigt für jeden Ort ohne Fakteneintrag und für jede andere Sprache", () => {
    for (const view of VIEWS) {
      expect(ruViewTitle(view, "x", "de", ort(SLUGS[0])), `${view}/de`).toBeUndefined();
      expect(ruViewTitle(view, "x", "ru", { ...ort(SLUGS[0]), slug: "gibt-es-nicht" }), view).toBeUndefined();
      expect(ruViewTitle(view, "x", "ru", { ...ort(SLUGS[0]), countryCode: "KZ" }), view).toBeUndefined();
    }
  });
});

describe("russische Namenstabelle", () => {
  it("schreibt jeden Wert kyrillisch und keinen lateinisch", () => {
    const werte = Object.values(RUSSIAN_EXONYMS);
    expect(werte.length).toBeGreaterThan(0);
    for (const [key, v] of Object.entries(RUSSIAN_EXONYMS)) {
      expect(KYRILLISCH.test(v.ru), `${key}: „${v.ru}" ist nicht kyrillisch`).toBe(true);
      expect(/[A-Za-z]/.test(v.ru), `${key}: „${v.ru}" enthält Latein`).toBe(false);
      expect(/ /.test(v.ru), `${key}: NBSP`).toBe(false);
      expect(v.ru.trim(), key).toBe(v.ru);
    }
  });

  it("gibt jeden Schlüssel über localizedCity auf Russisch zurück — und lässt die anderen Sprachen in Ruhe", () => {
    for (const [key, v] of Object.entries(RUSSIAN_EXONYMS)) {
      expect(localizedCity(key, "ru", "RU"), key).toBe(v.ru);
      // Das ist der Auftrag: nur Russisch. Für Deutsch und Englisch bleibt die Schreibung, die
      // der Speicher ausgibt — kyrillisch darf dort nichts auftauchen.
      for (const lang of ["de", "en", "fr", "es"]) {
        const andere = localizedCity(key, lang, "RU");
        expect(KYRILLISCH.test(andere), `${key} wurde für ${lang} kyrillisch: ${andere}`).toBe(false);
      }
    }
  });

  it("nennt keinen Schlüssel zweimal unter verschiedener Schreibung desselben Namens", () => {
    // Zwei Schlüssel dürfen denselben russischen Namen tragen (zwei Orte heißen gleich), aber
    // derselbe Schlüssel darf nicht zweimal vorkommen — das fängt TypeScript nicht, weil ein
    // doppelter Objektschlüssel still den ersten überschreibt.
    const keys = Object.keys(RUSSIAN_EXONYMS);
    expect(new Set(keys.map((k) => k.toLowerCase())).size, "Schlüssel kollidieren bei Kleinschreibung").toBe(keys.length);
  });
});

describe("die Verdrahtung — eine Schicht, die nichts rendert, ist nichts wert", () => {
  // Der Defektmodus ist EINE fehlende Zeile in einer Ansicht: ein unbenutzter Import kompiliert,
  // die Tests der Schicht rufen die Funktion direkt auf, und ein fehlender Absatz sieht genauso
  // aus wie ein absichtlich stiller. Derselbe Grund wie bei fact-engine-wiring.guard, hier für
  // die 22 Ansichten dieser Schicht.
  const WURZEL = resolve(__dirname, "..", "..");
  function alleQuellen(dir: string, raus: string[] = []): string[] {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== "node_modules") alleQuellen(p, raus); continue; }
      if (!/\.tsx?$/.test(e.name) || /\.test\.tsx?$/.test(e.name)) continue;
      raus.push(p);
    }
    return raus;
  }
  const quellen = alleQuellen(WURZEL).map((p) => readFileSync(p, "utf8")).join("\n");

  it("ruft jede Ansicht irgendwo auf", () => {
    const fehlt = RU_CITY_VIEWS.filter((v) => {
      if (v === "flood" || v === "river") {
        // Diese zwei kommen über den `variant`-Prop von RiverFlood.tsx, nicht als Literal.
        return !quellen.includes('ruCityCopy(variant === "river" ? "river" : "flood"');
      }
      return !quellen.includes(`ruCityCopy("${v}"`);
    });
    expect(fehlt, `nicht verdrahtet: ${fehlt.join(", ")}`).toHaveLength(0);
  });

  it("hängt den Titel in die Route ein", () => {
    expect(quellen, "ruCityTitle wird nirgends aufgerufen").toContain("ruCityTitle(lang,");
  });

  it("führt den Absatz auch in die Meta-Beschreibung", () => {
    // Was der Suchende in der SERP liest, muss auf der Seite stehen — der Absatz kommt deshalb
    // über cityVerticalDescription in die Beschreibung UND über ViewProse in den Körper.
    expect(readFileSync(join(__dirname, "city-vertical-meta.ts"), "utf8")).toContain("ANSICHT_RU");
  });
});

describe("der Indexboden, benannt und nicht hergeleitet", () => {
  it("steht bei 50.000", () => {
    // Live gemessen am 09.10.2026: Чусовой (50.205) indexiert seine Nebenansichten, Дивногорск
    // (30.018) nicht. Die Zahl steht in der Faktendatei, damit eine spätere Charge sie nicht
    // erneut herleiten muss ([[indexboden-entscheidet-wer-text-bekommt]]).
    expect(RU_SECONDARY_FLOOR).toBe(50_000);
  });
});
