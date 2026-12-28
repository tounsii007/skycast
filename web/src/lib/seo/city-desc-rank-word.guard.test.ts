// WAECHTER: ein Stadtportraet nennt denselben Ort im selben Absatz mit einem Rangwort MIT
// Obergrenze und einem OHNE — es widerspricht sich selbst.
//
// Woher das kommt: englisches "town" ist RANGFREI. Es traegt Luton (225.262) genauso wie ein
// Dorf mit 3.000. Der Erstuebersetzer hat die englische town/city-Achse eins zu eins auf
// Achsen abgebildet, die NICHT dieselbe Skala haben:
//
//   ar  بلدة    sitzt zwischen قرية und مدينة und behauptet eine Obergrenze
//   vi  thị trấn  ist der Sitz eines huyện, in der Praxis bis rund 30.000
//   tr  kasaba   ist nach TDK kleiner als ein ilçe merkezi
//
// Der Selbstwiderspruch ist der EINZIGE Teil dieser Fehlerklasse, der sich mechanisieren
// laesst: er braucht keine Einwohnerzahl. Nennt derselbe Absatz den Ort auch mit dem grossen
// Wort, muss mindestens eines der beiden falsch sein.
//
// Warum eine RATSCHE und keine Null: die Muttersprachler-Laeufe vom 30.09.2026 haben die
// Faelle ueber 100.000 Einwohnern abgearbeitet (ar 54, vi 53, tr 20 Ersetzungen, je zwei
// unabhaengige Gegenleser). Was bleibt, liegt im Median bei rund 51.000 Einwohnern — dem Band,
// in dem das kleine Wort richtig ODER falsch sein kann, und das ein eigener Lesedurchgang
// entscheiden muss. Diese Zahlen duerfen darum SINKEN, aber nie steigen: eine neue Charge, die
// den Fehler wieder einschleppt, macht den Waechter rot.
//
// Zwei belegte NICHT-Befunde, die zeigen, warum ein Zaehler und keine Null:
//   ca/cambridge (ar)  بلدات ist Plural und meint Galt, Preston und Hespeler — die drei
//                      Vorgaengersiedlungen, nicht Cambridge selbst.
//   cn/taizhou  (tr)   "su kasabaları" ist 水乡, eine Landschaftsgattung im Plural.
// Beide wurden von je zwei Lesern unabhaengig als richtig bestaetigt.
import { describe, it, expect } from "vitest";
import { cityDescOverride, CITY_DESC_OVERRIDE_KEYS } from "./city-desc-overrides";

/** Das kleine Wort als EXPLIZITE Formliste, das grosse als Stamm mit Ausschluss.
 *
 *  Warum keine Staemme fuer das kleine Wort: `bld-` faengt im Arabischen بلدية (Gemeinde) und
 *  بلد (Land), `grad-` im Bulgarischen градушка (Hagel) und градуса (Grad).
 *  Warum Ausschluesse beim grossen: градче beginnt mit град — ohne Ausschluss misst der
 *  Selbstwiderspruch sich selbst und meldet 100 %. Genau so entstand eine fruehere Messung,
 *  die fuer bg 9 von 9 behauptete; richtig sind 2. */
const RANK: Record<string, { klein: string[]; gross: string[]; grossNicht?: string[] }> = {
  ar: {
    klein: ["بلدة", "البلدة", "والبلدة", "للبلدة", "بالبلدة", "وبلدة", "فالبلدة",
            "بلدات", "البلدات", "وبلدات", "بلداتها"],
    gross: ["مدين", "المدين", "مدن", "المدن", "بمدين", "والمدين", "للمدين", "لمدين",
            "بالمدين", "ومدين", "فالمدين", "فللمدين", "والمدن"],
  },
  tr: {
    klein: ["kasaba", "kasabanın", "kasabasıdır", "kasabaya", "kasabası", "kasabadır",
            "kasabayı", "kasabalarından", "kasabalarına", "kasabada", "kasabalar",
            "kasabaları", "kasabasını", "kasabasının", "kasabasında"],
    gross: ["kent", "şehir", "şehr", "başkent"],
    grossNicht: ["kentsel"],
  },
  bg: {
    klein: ["градче", "градчето", "градчета", "градчетата"],
    gross: ["град"],
    grossNicht: ["градче", "градин", "градуш", "градус"],
  },
};

/** vi schreibt beide Woerter mit Leerzeichen — Phrase statt Wortgrenze. */
const RANK_PHRASE: Record<string, { klein: string[]; gross: string[] }> = {
  vi: { klein: ["thị trấn"], gross: ["thành phố", "đô thị"] },
};

// Stand 30.09.2026, nach den Muttersprachler-Laeufen. Nur nach unten anpassen.
//
// tr 36 -> 37 mit Charge 23, und der Zugang ist ein dritter belegter NICHT-Befund derselben Art
// wie die hier schon vermerkten ca/cambridge und cn/taizhou: ein Plural, der auf ANDERE Orte
// zeigt. In gb/st-albans steht `kasaba` nur im Vergleichsobjekt — «Güney İngiltere'nin kıyı
// kasabalarından daha geniş salınır» benennt die suedenglischen Kuestenstaedtchen, mit denen
// St Albans verglichen wird; St Albans selbst heisst im Absatz dreimal `kent`.
// Die zweistufige Frage ist dabei beantwortet, nicht uebersprungen: `kasaba` HAT eine Obergrenze
// (TDK definiert es relational, «koeyden bueyuek, sehirden kuecuek … henuez sehir kimligi
// kazanamamis»), `kent` hat keine — Tuerkisch verhaelt sich hier also anders als das rangfreie
// englische «town», die Fehlerklasse ist echt. St Albans mit ~75.000 liegt weit ueber der
// kasaba-Grenze, `kent` ist richtig, und eine Umformulierung zu «kıyı kentlerinden» waere eine
// Verschlechterung, weil kleine englische Kuestenorte tatsaechlich `kasaba` sind.
const OBERGRENZE: Record<string, number> = { ar: 47, tr: 37, vi: 6, bg: 2 };

// `[^\W\d_]` waere die naheliegende Wortklasse — in JavaScript ist `\W` aber AUCH mit dem
// u-Flag nicht unicode-faehig (`\w` bleibt [A-Za-z0-9_]). Der Ausdruck zerfaellt damit an
// jedem Nicht-ASCII-Buchstaben: „kasabanın" wurde an `ı` in „kasaban" + „n" zerlegt, und der
// Waechter meldete 38 statt 69 Absaetze. In Python, wo `\W` unicode-faehig IST, stimmte
// dieselbe Messung — die Sonde log, nicht der Korpus.
const WORT = /[\p{L}\p{M}]+/gu;
const MARKEN = /\p{M}+/gu;

/** Arabisch traegt die Kasusendung als Diakritikum AM Wort: بلدةً (Tanwin Fatha) und البلدةَ
 *  (Fatha) sind dieselbe Form wie بلدة / البلدة. Ohne das Abstreifen fehlten vier Absaetze. */
function hatWort(text: string, formen: string[]): boolean {
  const gesucht = new Set(formen.map((f) => f.toLowerCase().replace(MARKEN, "")));
  for (const m of text.matchAll(WORT)) {
    const roh = m[0].toLowerCase();
    if (gesucht.has(roh) || gesucht.has(roh.replace(MARKEN, ""))) return true;
  }
  return false;
}

function hatStamm(text: string, staemme: string[], nicht: string[] = []): boolean {
  for (const m of text.matchAll(WORT)) {
    const w = m[0].toLowerCase();
    if (nicht.some((n) => w.startsWith(n))) continue;
    if (staemme.some((s) => w.startsWith(s))) return true;
  }
  return false;
}

function platz(key: string) {
  const [cc, slug] = key.split("/");
  return { countryCode: cc.toUpperCase(), name: slug, slug };
}

describe("Rangwort mit Obergrenze in den Stadtportraets", () => {
  for (const [lang, spec] of Object.entries(RANK)) {
    it(`${lang}: kein neuer Selbstwiderspruch (Ratsche bei ${OBERGRENZE[lang]})`, () => {
      const treffer: string[] = [];
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const t = cityDescOverride(platz(key), lang, "…");
        if (!t) continue;
        if (!hatWort(t, spec.klein)) continue;
        if (!hatStamm(t, spec.gross, spec.grossNicht)) continue;
        treffer.push(key);
      }
      expect(treffer.length, `${lang}: ${treffer.length} Absaetze — ${treffer.join(", ")}`)
        .toBeLessThanOrEqual(OBERGRENZE[lang]);
    });
  }

  for (const [lang, spec] of Object.entries(RANK_PHRASE)) {
    it(`${lang}: kein neuer Selbstwiderspruch (Ratsche bei ${OBERGRENZE[lang]})`, () => {
      const treffer: string[] = [];
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const t = cityDescOverride(platz(key), lang, "…");
        if (!t) continue;
        const tl = t.toLowerCase();
        const k = spec.klein.some((w) => tl.includes(w));
        const g = spec.gross.some((w) => tl.includes(w));
        if (k && g) treffer.push(key);
      }
      expect(treffer.length, `${lang}: ${treffer.length} Absaetze — ${treffer.join(", ")}`)
        .toBeLessThanOrEqual(OBERGRENZE[lang]);
    });
  }

  // Die Ratsche misst nur den Selbstwiderspruch. Sie sagt NICHTS ueber Absaetze, die das kleine
  // Wort allein tragen — dort entscheidet die Einwohnerzahl, und die steht nicht im Text.
  // Dieser Test haelt die Gesamtmenge fest, damit eine neue Charge nicht unbemerkt 200 neue
  // Vorkommen einbringt, die dann einzeln gelesen werden muessten.
  const GESAMT: Record<string, number> = { ar: 102, tr: 69, vi: 102, bg: 10 };
  for (const lang of Object.keys(GESAMT)) {
    it(`${lang}: die Gesamtzahl der Absaetze mit dem kleinen Wort waechst nicht`, () => {
      let n = 0;
      for (const key of CITY_DESC_OVERRIDE_KEYS) {
        const t = cityDescOverride(platz(key), lang, "…");
        if (!t) continue;
        const k = RANK_PHRASE[lang]
          ? RANK_PHRASE[lang].klein.some((w) => t.toLowerCase().includes(w))
          : hatWort(t, RANK[lang].klein);
        if (k) n++;
      }
      expect(n, `${lang}: ${n} Absaetze mit dem kleinen Rangwort`).toBeLessThanOrEqual(GESAMT[lang]);
    });
  }
});
