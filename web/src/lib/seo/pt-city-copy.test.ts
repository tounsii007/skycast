// WÄCHTER für die portugiesische Ortsschicht (Kampagne 06.10.2026: portugiesische Texte für
// portugiesische Orte, und nur dafür). Schwester von fr-city-copy.test.ts und
// us-city-copy.test.ts.
//
// Die Schicht hat drei Eigenschaften, die sie ohne Wächter still verlieren kann.
//
// DER UMFANG. Sie darf ausschliesslich bei lang="pt" UND einem portugiesischen Ort greifen.
// Der gefährliche Nachbar ist hier nicht Frankreich oder Belgien, sondern BRASILIEN — und
// dahinter Angola, Mosambik, Kap Verde, Timor und Guinea-Bissau. Gleiche Sprache, mehr
// Sprecher als Portugal selbst, und dieselben Ortsnamen auf beiden Seiten des Atlantiks:
// Lagoa, Santo António, São Martinho, Braga, Guarda. Ein portugiesischer Distriktsatz über
// eine brasilianische Stadt wäre eine falsche AUSSAGE, kein Stilfehler. Die ersten Tests
// prüfen deshalb die NEGATIVFÄLLE.
//
// DIE SPRACHE. Drei Fehlerklassen, alle drei dem Portugiesischen eigen und alle drei
// unsichtbar beim Lesen des Gabarits:
//
//   «Tempo em Porto»   Der Ortsname trägt einen Artikel, und die Präposition verschmilzt mit
//                      ihm: no Porto, na Guarda, nos Olivais — aber em Lisboa, em Faro. Die
//                      Schreibung entscheidet es nicht. Kein Gabarit darf eine Präposition
//                      direkt vor {city} setzen; dafür gibt es {emCity} und {deCity}.
//   «concentra-se»     Europäisches Portugiesisch stellt das unbetonte Pronomen HINTER das
//                      Verb im Hauptsatz und DAVOR im Nebensatz. {mecanica} steht in neunzehn
//                      Ansichten, also muss sie immer hinter «onde», «em que» oder «que»
//                      stehen — sonst ist sie in der Hälfte der Fälle falsch gestellt.
//   «de a nortada»     {vento} trägt seinen Artikel mit, also darf keine Präposition davor
//                      stehen und kein Verb dahinter. Die Apposition zwischen Gedankenstrichen
//                      löst beides.
//
// DIE WIEDERHOLUNG. Distrikt, Klima und Wind sind für die achtzehn Porto-Freguesias dieser
// Tabelle identisch; nur das `enq` trennt sie. Deshalb ist {enq} in JEDEM Gabarit Pflicht —
// eine strukturelle Zusage, keine Ratsche, die eine Zahl nur verwaltet.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { localizedCity } from "@/lib/place-i18n";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import {
  PT_CC,
  PT_CIDADES,
  PT_ALIAS,
  CLIMA_NOME,
  CLIMA_MECANICA,
  CLIMA_MECANICA_2,
  DISTRITO_CHAVES,
  comPrep,
  distritoDe,
  distritoEm,
  ehPaginaPtPt,
  ptCidadeFactos,
} from "./pt-city-facts";
import {
  PT_CITY_VIEWS,
  PT_CITY_GABARITOS,
  PT_VISTA_TITULOS,
  ptCityCopy,
  ptCityFaq,
  ptCityTitle,
  ptGabarito,
  ptVariantTitle,
  ptViewTitle,
} from "./pt-city-copy";
import { cityVerticalDescription } from "./city-vertical-meta";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const CHAVES = Object.keys(PT_CIDADES);

/** Der Ort, wie ihn die Ansichten durchreichen — Name und Slug aus dem Schlüssel. */
function lugarDe(chave: string) {
  const slug = chave.slice(3);
  return { name: slug, slug, countryCode: "PT" };
}

/** Die lusofonen Nachbarn: gleiche Sprache, andere Erdhalbkugel, teils gleiche Ortsnamen. */
const LUSOFONOS = ["BR", "AO", "MZ", "CV", "GW", "TL", "ST", "GQ", "ES", "FR"];

describe("pt-city-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Portugiesisch", () => {
    const fugas: string[] = [];
    for (const lang of ["en", "de", "fr", "es", "it", "nl", "ca", "ro", "ar", "ja"]) {
      for (const chave of CHAVES.slice(0, 15)) {
        for (const vista of PT_CITY_VIEWS) {
          if (ptCityCopy(vista, lang, lugarDe(chave))) fugas.push(`${lang}/${chave}/${vista}`);
        }
      }
      if (ptCityTitle("Lisboa", lang, { countryCode: "PT", name: "Lisbon", slug: "lisbon" })) {
        fugas.push(`${lang}: Titel`);
      }
    }
    expect(fugas).toEqual([]);
    // …und auf Portugiesisch sehr wohl, sonst misst der Test nur sich selbst.
    expect(ptCityCopy("air", "pt", { countryCode: "PT", name: "Lisbon", slug: "lisbon" })).toBeTruthy();
  });

  it("greift ausserhalb Portugals nicht, auch nicht auf Portugiesisch", () => {
    // Brasilien ist der eigentliche Prüfstein: mehr portugiesische Seitenaufrufe als Portugal,
    // und ein «distrito de Faro» über Lagoa in Alagoas wäre schlicht falsch.
    for (const cc of LUSOFONOS) {
      expect(ehPaginaPtPt("pt", cc), `${cc} darf die Portugal-Schicht nicht lesen`).toBe(false);
      expect(ptCityCopy("air", "pt", { countryCode: cc, name: "Lagoa", slug: "lagoa" })).toBeUndefined();
      expect(ptCityTitle("Lagoa", "pt", { countryCode: cc, name: "Lagoa", slug: "lagoa" })).toBeUndefined();
      expect(ptCityFaq("pt", { countryCode: cc, name: "Braga", slug: "braga" })).toEqual([]);
    }
    expect(PT_CC.has("PT")).toBe(true);
    expect(PT_CC.size, "PT ist der einzige Code, den diese Schicht kennt").toBe(1);
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    // Santo António gibt es auf Madeira UND in Lissabon, São Martinho ebenso. Der verdeckte
    // Zwilling darf die Fiche des Hauptorts nie erben.
    expect(ptCidadeFactos({ countryCode: "PT", name: "santo-antonio", slug: "santo-antonio", shadowed: true }))
      .toBeUndefined();
    expect(ptCidadeFactos({ countryCode: "PT", name: "santo-antonio", slug: "santo-antonio" })).toBeTruthy();
  });

  it("loest die Alias-Schluessel auf dieselbe Zeile auf", () => {
    for (const [alias, canonica] of Object.entries(PT_ALIAS)) {
      expect(PT_CIDADES[canonica], `${canonica} fehlt, aber ${alias} zeigt darauf`).toBeTruthy();
      expect(PT_CIDADES[alias], `${alias} darf keine eigene Zeile haben`).toBeUndefined();
      const f = ptCidadeFactos(lugarDe(alias));
      expect(f, `${alias} erreicht keine Zeile`).toBe(PT_CIDADES[canonica]);
    }
  });
});

describe("pt-city-copy: die Faktentabelle", () => {
  it("fuehrt jeden Schluessel als pt/<slug> in Kleinschreibung", () => {
    const mau: string[] = [];
    for (const chave of [...CHAVES, ...Object.keys(PT_ALIAS)]) {
      if (chave !== chave.toLowerCase()) mau.push(`${chave}: nicht klein geschrieben`);
      const [cc, slug] = chave.split("/");
      if (cc !== "pt" || !slug) mau.push(`${chave}: kein pt/<slug>`);
      // Der Slug muss ein Fixpunkt von slugify sein, sonst erreicht ihn der Nachschlag nie.
      else if (slugify(slug) !== slug) mau.push(`${chave}: slugify("${slug}") ergibt "${slugify(slug)}"`);
    }
    expect(mau).toEqual([]);
    expect(CHAVES.length, "die Tabelle ist leer — die Sonde misst sich selbst").toBeGreaterThan(100);
  });

  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    // Der Befund vom 06.10.2026 auf der franzoesischen Schwesterschicht: ein GESCHUETZTES
    // Leerzeichen vor dem Doppelpunkt eines Schluessels. TypeScript nimmt U+00A0 als
    // Whitespace hin, der Compiler schweigt, und unsichtbar wird die Zeile nur fuer die
    // WERKZEUGE, die den Arbeitsvorrat gegen die Sitemap abgleichen.
    const fonte = readFileSync(join(__dirname, "pt-city-facts.ts"), "utf8");
    const noTexto = fonte.match(/"pt\/[a-z0-9-]+":/g)?.length ?? 0;
    expect(noTexto, "Quelltext und Laufzeit zaehlen verschieden viele Schluessel")
      .toBe(CHAVES.length + Object.keys(PT_ALIAS).length);
  });

  it("gibt jeder Zeile einen Distrikt, den die Artikeltabellen kennen", () => {
    const falta: string[] = [];
    for (const [chave, f] of Object.entries(PT_CIDADES)) {
      if (!distritoEm(f.distrito)) falta.push(`${chave}: Distrikt "${f.distrito}" fehlt in DISTRITO_EM`);
      if (!distritoDe(f.distrito)) falta.push(`${chave}: Distrikt "${f.distrito}" fehlt in DISTRITO_DE`);
      if (!CLIMA_NOME[f.clima] || !CLIMA_MECANICA[f.clima] || !CLIMA_MECANICA_2[f.clima]) {
        falta.push(`${chave}: Klimatyp ohne Text`);
      }
      if (!f.enq || f.enq.length < 15) falta.push(`${chave}: enq fehlt oder ist zu kurz`);
      // Das enq ist eine Praepositionalgruppe hinter einem Komma: ein Satzzeichen darin
      // bricht jedes Gabarit, das danach weiterschreibt.
      if (/[.!?]/.test(f.enq)) falta.push(`${chave}: enq enthaelt ein Satzzeichen`);
      if (f.enq[0] !== f.enq[0].toLowerCase()) falta.push(`${chave}: enq beginnt gross`);
      if (f.vento && !/^(o|a|os|as) /.test(f.vento)) falta.push(`${chave}: vento ohne Artikel`);
      if (f.posicao && f.posicao[0] !== f.posicao[0].toLowerCase()) falta.push(`${chave}: posicao beginnt gross`);
      // Eine posicao ist eine VERBALE Gruppe — sie ersetzt «fica no distrito de …» und muss
      // deshalb selbst ein Verb tragen, sonst bricht der Satz, in den sie eingesetzt wird.
      // Eine Wortgrenze hinter «dá» oder «é» greift in JavaScript NICHT: akzentuierte
      // Buchstaben sind dort keine Wortzeichen, also liegt da gar keine Grenze. Ein
      // Leerzeichen prueft dasselbe und trifft auch wirklich — sonst meldet dieser Waechter
      // alle zwanzig Hauptstaedte als Fehler, und zwar faelschlich.
      if (f.posicao && !/^(dá|é|fica|faz) /.test(f.posicao)) falta.push(`${chave}: posicao ohne Verb am Anfang`);
    }
    expect(falta).toEqual([]);
    expect(DISTRITO_CHAVES.length, "18 Distrikte plus die beiden autonomen Regionen").toBe(20);
  });

  it("nennt den Distrikt NIE zweimal in derselben Lage", () => {
    // «Leiria fica no distrito de Leiria» ist kein Satz, den ein Portugiese schreibt. Jede
    // Distrikthauptstadt braucht ihre eigene posicao — und das sind genau die achtzehn, deren
    // Name dem Distrikt gleicht, plus die beiden Inselhauptorte.
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(PT_CIDADES)) {
      const texto = f.posicao ?? `fica ${distritoEm(f.distrito)}`;
      // Der Ortsname, wie der Schluessel ihn traegt, gegen den Distriktnamen.
      const slug = chave.slice(3);
      if (slugify(f.distrito) === slug && !f.posicao) {
        mau.push(`${chave}: Hauptstadt ohne eigene posicao — «${texto}»`);
      }
    }
    expect(mau).toEqual([]);
  });

  it("gibt keinen zwei Orten dasselbe enq", () => {
    // Die Voraussetzung dafuer, dass sich kein Absatz wiederholt: achtzehn Porto-Freguesias
    // teilen Distrikt, Klima UND Wind.
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const [chave, f] of Object.entries(PT_CIDADES)) {
      const antes = visto.get(f.enq);
      if (antes) duplo.push(`${chave} wiederholt ${antes}`);
      else visto.set(f.enq, chave);
    }
    expect(duplo).toEqual([]);
  });
});

describe("pt-city-facts: die Verschmelzung der Praeposition", () => {
  it("verschmilzt em/de/a mit dem Artikel und laesst den artikellosen Namen in Ruhe", () => {
    expect(comPrep("em", "Porto", "o")).toBe("no Porto");
    expect(comPrep("em", "Lisboa", undefined)).toBe("em Lisboa");
    expect(comPrep("em", "Guarda", "a")).toBe("na Guarda");
    expect(comPrep("em", "Olivais", "os")).toBe("nos Olivais");
    expect(comPrep("em", "Caldas da Rainha", "as")).toBe("nas Caldas da Rainha");
    expect(comPrep("de", "Porto", "o")).toBe("do Porto");
    expect(comPrep("de", "Guarda", "a")).toBe("da Guarda");
    expect(comPrep("a", "Guarda", "a")).toBe("à Guarda");
    expect(comPrep("a", "Porto", "o")).toBe("ao Porto");
  });

  it("schreibt nie «em Porto» oder «de Porto» fuer einen Ort, der einen Artikel traegt", () => {
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(PT_CIDADES)) {
      if (!f.art) continue;
      const nome = chave.slice(3);
      if (comPrep("em", nome, f.art).startsWith("em ")) mau.push(`${chave}: em statt no/na`);
      if (comPrep("de", nome, f.art).startsWith("de ")) mau.push(`${chave}: de statt do/da`);
    }
    expect(mau).toEqual([]);
  });
});

describe("pt-city-copy: die drei Sprachfallen", () => {
  const TODOS = Object.entries(PT_CITY_GABARITOS).flatMap(([vista, pool]) =>
    [...pool.base, ...(pool.vento ?? [])].map((t) => [vista, t] as const),
  );

  it("liest ueberhaupt Gabarits", () => {
    expect(TODOS.length).toBeGreaterThan(50);
    // 20 -> 22 am 09.10.2026: `/weather/<lugar>/tomorrow` und `/weekend`, die zwei Fenster der
    // Hauptseite. Sie bekamen bis dahin den Breitengrad-Absatz, der weder «amanha» noch das
    // Wochenende nennt. «amanha» ist in 6 von 6 Staedten die ZWEITE Zeile der Vorschlaege.
    expect(PT_CITY_VIEWS.length).toBe(22);
  });

  it("setzt nie eine Praeposition direkt vor einen Ortsnamen", () => {
    // Genau hier entsteht «Tempo em Porto». Wer die Praeposition braucht, nimmt {emCity},
    // {deCity} oder {aCity}, die sie schon verschmolzen mitbringen.
    const PREP = new RegExp(
      "\\b(?:em|de|do|da|no|na|a|ao|à|para|por|sobre|entre)\\s+\\{(?:city|oCity|oCityL)\\}", "i");
    expect(TODOS.filter(([, t]) => PREP.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 90)}`)).toEqual([]);
  });

  it("benutzt nie den nackten Ortsnamen als Subjekt", () => {
    // «Guarda dá o nome ao distrito da Guarda» ist kein portugiesischer Satz — der Name
    // traegt einen Artikel, und als Subjekt muss er ihn mitbringen. Dafuer gibt es {oCity}
    // und {oCityL}; die nackte {city}-Fuge gehoert in kein Gabarit mehr.
    const nu = TODOS.filter(([, t]) => /\{city\}/.test(t)).map(([v, t]) => `${v}: ${t.slice(0, 90)}`);
    expect(nu).toEqual([]);
  });

  it("stellt {mecanica} IMMER hinter eine Subordinierung", () => {
    // Europaeisches Portugiesisch: «concentra-se» im Hauptsatz, «onde se concentra» im
    // Nebensatz. Eine Oration, die fuer den einen Ort geschrieben und an den anderen geklebt
    // wird, steht falsch. Der Nebensatz loest beide Faelle auf einmal.
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (!t.includes("{mecanica}")) {
        mau.push(`${vista}: Gabarit ohne {mecanica} — ${t.slice(0, 70)}`);
        continue;
      }
      if (!/\b(?:onde|em que|que)\s\{mecanica\}/.test(t)) {
        mau.push(`${vista}: {mecanica} ohne Subordinierung davor — ${t.slice(0, 90)}`);
      }
    }
    expect(mau).toEqual([]);
  });

  it("setzt {vento} nur in Apposition zwischen Gedankenstrichen", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (!t.includes("{vento}")) continue;
      if (!t.includes("— {vento} —")) mau.push(`${vista}: {vento} nicht in Apposition — ${t.slice(0, 90)}`);
      if (/^\{vento\}/.test(t)) mau.push(`${vista}: {vento} am Satzanfang, der Artikel bliebe klein`);
    }
    expect(mau).toEqual([]);
  });

  it("stellt {vento} nur in den vento-Pool, nie in den base-Pool", () => {
    const mau: string[] = [];
    for (const [vista, pool] of Object.entries(PT_CITY_GABARITOS)) {
      for (const t of pool.base) if (t.includes("{vento}")) mau.push(`${vista}: {vento} im base-Pool`);
    }
    expect(mau).toEqual([]);
  });

  it("traegt {enq} in JEDEM Gabarit", () => {
    // Der strukturelle Grund, warum es keine zwei gleichen Absaetze gibt.
    expect(TODOS.filter(([, t]) => !t.includes("{enq}")).map(([v, t]) => `${v}: ${t.slice(0, 80)}`)).toEqual([]);
  });

  it("faengt kein Gabarit mit einer Fuge an, die klein geschrieben ankommt", () => {
    // {emCity} ist «no Porto», {deCity} «do Porto», {posicao} «fica …», {enq} «na margem …»,
    // {mecanica} und {clima} ebenso: alle fuenf kommen klein an. Am Satzanfang darf deshalb
    // nur {city} stehen.
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      const m = t.match(new RegExp("^\\{(\\w+)\\}"));
      if (m && m[1] !== "oCity") mau.push(`${vista}: faengt mit {${m[1]}} an`);
      // …und ebenso hinter einem Punkt.
      for (const dep of t.match(new RegExp("\\.\\s+\\{(\\w+)\\}", "g")) ?? []) {
        if (!dep.includes("{oCity}")) mau.push(`${vista}: ${dep.trim()} hinter einem Punkt`);
      }
    }
    expect(mau).toEqual([]);
  });
});

describe("pt-city-copy: der gerenderte Satz", () => {
  // EIN Durchlauf, dann eine Behauptung.
  const SAIDA: Array<[string, string, string]> = [];
  for (const chave of CHAVES) {
    const f = PT_CIDADES[chave];
    for (const vista of PT_CITY_VIEWS) {
      const s = ptGabarito(vista, "Vilateste", f, `${chave}|${vista}`);
      if (s) SAIDA.push([chave, vista, s]);
    }
  }

  it("rendert jede Ansicht fuer jeden Ort", () => {
    // Eine runde Null — oder eine kleine Zahl — waere ein Selbstbefund der Sonde.
    // A vista do mar e a UNICA que nao sai em todo o lado: existe so a beira-mar. Por isso a
    // conta leva uma parcela propria — uma soma redonda esconderia o portao em vez de o provar.
    const costeiras = CHAVES.filter((c) => PT_CIDADES[c].agua === "mar");
    expect(costeiras.length, "fichas de beira-mar").toBe(36);
    expect(SAIDA.filter(([, v]) => v === "surf").length, "a vista do mar saiu fora da costa")
      .toBe(costeiras.length);
    expect(SAIDA.length).toBe(CHAVES.length * (PT_CITY_VIEWS.length - 1) + costeiras.length);
  });

  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    const mau: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      if (/\{\w+\}/.test(s)) mau.push(`${chave}/${vista}: offene Fuge — ${s.slice(0, 80)}`);
      if (!s.includes("Vilateste")) mau.push(`${chave}/${vista}: der Ortsname wurde nicht eingesetzt`);
      if (s.includes('"')) mau.push(`${chave}/${vista}: gerades ASCII-Anfuehrungszeichen`);
      if (s.length < 130) mau.push(`${chave}/${vista}: nur ${s.length} Zeichen`);
      const tecto = vista === "weather" ? 560 : 520;
      if (s.length > tecto) mau.push(`${chave}/${vista}: ${s.length} Zeichen, zu lang fuer einen Absatz`);
    }
    expect(mau.slice(0, 20).join("\n")).toBe("");
  });

  it("schreibt portugiesische Typografie und keinen doppelten Artikel", () => {
    const mau: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      if ((s.match(/:/g) ?? []).length > 1) mau.push(`${chave}/${vista}: zwei Doppelpunkte in einem Satz`);
      // «de a», «em o», «de o» — die unverschmolzene Form, die eine Vorlage erzeugt, wenn
      // jemand doch eine Praeposition vor einen Artikel schreibt.
      if (/\b(?:de|em|a|por)\s+(?:o|a|os|as)\s+[A-ZÁÂÃÉÊÍÓÔÕÚ]/.test(s)) {
        mau.push(`${chave}/${vista}: unverschmolzene Praeposition — ${s.slice(0, 90)}`);
      }
      if (/\b(?:no|na|nos|nas|do|da|dos|das)\s+(?:o|a|os|as)\s/.test(s)) {
        mau.push(`${chave}/${vista}: doppelter Artikel — ${s.slice(0, 90)}`);
      }
      // Ein Leerzeichen vor dem Satzzeichen ist franzoesische Typografie, nicht portugiesische.
      if (/\s[,.;]/.test(s)) mau.push(`${chave}/${vista}: Leerzeichen vor Satzzeichen`);
    }
    expect(mau.slice(0, 20).join("\n")).toBe("");
  });

  it("gibt keinen zwei Orten in derselben Ansicht denselben Satz", () => {
    const duplo: string[] = [];
    for (const vista of PT_CITY_VIEWS) {
      const visto = new Map<string, string>();
      for (const [chave, v, s] of SAIDA) {
        if (v !== vista) continue;
        const antes = visto.get(s);
        if (antes) duplo.push(`${vista}: ${chave} wiederholt ${antes}`);
        else visto.set(s, chave);
      }
    }
    // NULL und keine Ratsche — siehe die {enq}-Zusage oben.
    expect(duplo.slice(0, 15).join("\n"), `${duplo.length} Wiederholungen`).toBe("");
  });

  it("gibt demselben Ort auf zwei Ansichten nie denselben Satz", () => {
    const duplo: string[] = [];
    for (const chave of CHAVES) {
      const visto = new Map<string, string>();
      for (const [c, vista, s] of SAIDA) {
        if (c !== chave) continue;
        const antes = visto.get(s);
        if (antes) duplo.push(`${chave}: ${vista} wiederholt ${antes}`);
        else visto.set(s, vista);
      }
    }
    expect(duplo.slice(0, 15).join("\n")).toBe("");
  });

  it("wechselt die Klimaproposition zwischen den Ansichten eines Orts", () => {
    // Derselbe Ort erscheint auf neunzehn Ansichten. Ohne Wechsel liest, wer vom Regenradar
    // auf die Pollenseite geht, dieselbe Proposition von hundertfuenfzig Zeichen wieder.
    const unilateral: string[] = [];
    for (const chave of CHAVES) {
      const f = PT_CIDADES[chave];
      const textos = SAIDA.filter(([c]) => c === chave).map(([, , s]) => s);
      const primeira = textos.filter((s) => s.includes(CLIMA_MECANICA[f.clima])).length;
      const segunda = textos.filter((s) => s.includes(CLIMA_MECANICA_2[f.clima])).length;
      if (primeira + segunda >= 4 && (primeira === 0 || segunda === 0)) {
        unilateral.push(`${chave}: ${primeira}x erste, ${segunda}x zweite Proposition`);
      }
    }
    expect(unilateral).toEqual([]);
  });

  it("nennt den Distrikt in jedem Absatz, weil das der Zweck der Schicht ist", () => {
    // Die eine gemessene Lücke: tempo.pt und otempo.pt tragen den Distrikt im Titel, dieses
    // Sítio trug ihn nirgends. Ein Absatz ohne ihn ist ein Absatz, der die Kampagne nicht tut.
    const sem: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      const f = PT_CIDADES[chave];
      if (!s.includes(f.distrito) && !s.includes("Madeira") && !s.includes("Açores")) {
        sem.push(`${chave}/${vista}: ohne Distrikt — ${s.slice(0, 80)}`);
      }
    }
    expect(sem.slice(0, 15).join("\n")).toBe("");
  });
});

describe("pt-city-copy: der Titel", () => {
  const LISBOA = { countryCode: "PT", name: "Lisbon", slug: "lisbon" };
  const PORTO = { countryCode: "PT", name: "Porto", slug: "porto" };

  it("traegt das Wort, das die Messung nennt, und keine Formel, die es nicht gibt", () => {
    const t = ptCityTitle("Lisboa", "pt", LISBOA)!;
    expect(t).toContain("amanhã");
    expect(t).toContain("14 dias");
    // «16 dias» ist die deutsche Gewohnheit, uebernommen aus der gemeinsamen Vorlage; keine
    // portugiesische SERP schreibt sie. «hora a hora» stand auf Trends bei 0 und kostete den
    // Platz des meistgesuchten Wortes.
    expect(t).not.toContain("16 dias");
    expect(t).not.toContain("hora a hora");
    // Und kurz genug, dass clampTitle einem langen Namen den Schwanz nimmt und nicht den Kopf.
    expect(t.indexOf("amanhã")).toBeLessThan(t.indexOf("—"));
  });

  it("verschmilzt die Praeposition mit dem Ortsnamen", () => {
    // «Tempo em Porto» ist die Zeile, an der ein portugiesischer Leser sieht, dass der Text
    // uebersetzt wurde. tempo.pt schreibt sie; dieses Sítio soll sie nicht schreiben.
    expect(ptCityTitle("Porto", "pt", PORTO)).toContain("Tempo no Porto");
    expect(ptCityTitle("Porto", "pt", PORTO)).not.toContain("Tempo em Porto");
    expect(ptCityTitle("Lisboa", "pt", LISBOA)).toContain("Tempo em Lisboa");
    expect(ptCityTitle("Guarda", "pt", { countryCode: "PT", name: "Guarda", slug: "guarda" }))
      .toContain("Tempo na Guarda");
  });

  it("bleibt fuer die allermeisten Orte unter dem echten Deckel", () => {
    // DER DECKEL IST 49, nicht 110 — TITLE_BODY_BUDGET, also 62 minus die dreizehn Zeichen,
    // die Next als « — Weathervio» anhaengt. Gemessen am lokalen Server am 06.10.2026 lag die
    // erste Fassung bei Lissabon auf 50 und wurde MITTEN IN DER CAUDA gekappt («… — Previsão»),
    // waehrend Porto mit 48 heil durchkam. Ein Zeichen Unterschied zwischen den beiden
    // groessten Staedten des Landes.
    //
    // Eine Null ist hier nicht zu haben — «Tempo no Parque das Nações hoje e amanhã» allein
    // sind schon 40 Zeichen. Der Anspruch ist, dass die ueberwiegende Mehrheit heil durchkommt
    // und der Rest nur die Cauda verliert, nie «amanhã».
    const longos: string[] = [];
    for (const chave of CHAVES) {
      const nome = chave.slice(3);
      const t = ptCityTitle(nome, "pt", lugarDe(chave))!;
      if (titleWidth(t) > TITLE_BODY_BUDGET) longos.push(`${chave}: ${titleWidth(t)}`);
      // …und was auch immer gekappt wird: «amanhã» steht VOR dem Trennzeichen und ueberlebt.
      expect(t.indexOf("amanhã"), `${chave}`).toBeLessThan(t.indexOf("—"));
      expect(titleWidth(t.slice(0, t.indexOf("—"))), `${chave}: Kopf zu lang`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
    expect(longos.length, `${longos.length} von ${CHAVES.length} ueber dem Deckel: ${longos.slice(0, 8).join(", ")}`)
      .toBeLessThan(CHAVES.length / 3);
  });
});

describe("pt-city-copy: der Titel der Morgen-Variante", () => {
  const PORTO = { countryCode: "PT", name: "Porto", slug: "porto" };

  it("traegt das meistgesuchte Wort und verschmilzt die Praeposition", () => {
    const t = ptVariantTitle("tomorrow", "Porto", "pt", PORTO)!;
    expect(t).toContain("Tempo no Porto amanhã");
    expect(t).not.toContain("Tempo em Porto");
    // «hora a hora» BLEIBT hier, anders als im Haupttitel: solo misst Trends 0, aber als
    // Zusatz zu «amanhã» steht es in den verwandten Suchen dieser SERP.
    expect(t).toContain("hora a hora");
  });

  it("gilt nur fuer die Morgen-Variante, und nur portugiesisch in Portugal", () => {
    for (const v of ["weekend", "14-days", "hourly", ""]) {
      expect(ptVariantTitle(v, "Porto", "pt", PORTO), v).toBeUndefined();
    }
    for (const lang of ["en", "de", "fr", "es"]) {
      expect(ptVariantTitle("tomorrow", "Porto", lang, PORTO)).toBeUndefined();
    }
    for (const cc of LUSOFONOS) {
      expect(ptVariantTitle("tomorrow", "Braga", "pt", { countryCode: cc, name: "Braga", slug: "braga" }))
        .toBeUndefined();
    }
  });

  it("bleibt fuer JEDEN Ort der Tabelle unter dem Deckel", () => {
    for (const chave of CHAVES) {
      const t = ptVariantTitle("tomorrow", chave.slice(3), "pt", lugarDe(chave))!;
      expect(titleWidth(t), `${chave}: ${titleWidth(t)}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });
});

describe("pt-city-copy: die Titel der Nebenansichten", () => {
  const LISBOA = { countryCode: "PT", name: "Lisbon", slug: "lisbon" };

  it("ersetzt AQI und den englischen Dezimalpunkt und nennt die Verschmutzung", () => {
    const t = ptViewTitle("air", "Lisboa", "pt", LISBOA)!;
    expect(t).toContain("Qualidade do ar");
    expect(t).toContain("poluição");
    expect(t).not.toContain("AQI");
    expect(t).not.toContain("PM2.5");
    // «pólen» gehoert auf die Pollenseite, die ihren eigenen Titel hat — sonst bewerben sich
    // zwei Seiten desselben Sítios um dieselbe Anfrage.
    expect(t.toLowerCase()).not.toContain("pólen");
  });

  it("nennt im Pollentitel die Arten, die in Portugal wirklich fliegen", () => {
    const t = ptViewTitle("pollen", "Lisboa", "pt", LISBOA)!;
    expect(t).toContain("gramíneas");
    expect(t).toContain("oliveira");
    // Bétula und Ambrósia sind nordeuropaeische Arten; die portugiesischen Pollenbulletins
    // (Rede Portuguesa de Aerobiologia, SPAIC) nennen sie nicht.
    expect(t).not.toContain("Bétula");
    expect(t).not.toContain("Ambrósia");
    // …und kein Title Case: Portugiesisch schreibt Titel in Satzschreibung.
    expect(t).not.toMatch(/—\s+[A-ZÁÂÃÉÊÍÓÔÕÚ]/);
  });

  it("gilt NUR fuer portugiesische Orte auf Portugiesisch", () => {
    for (const lang of ["en", "de", "es", "fr"]) {
      expect(ptViewTitle("air", "Lisboa", lang, LISBOA)).toBeUndefined();
    }
    for (const cc of LUSOFONOS) {
      expect(ptViewTitle("pollen", "Braga", "pt", { countryCode: cc, name: "Braga", slug: "braga" }))
        .toBeUndefined();
    }
  });

  // ── DIE GEMESSENE UEBERLEBENSQUOTE, UND WARUM SIE EIN WAECHTER BRAUCHT ──────────────────
  //
  // Die Vorlage ist eine Liste, und `clampTitle` schneidet sie von RECHTS an den Listengrenzen
  // ab. Welches Wort ausgeliefert wird, haengt damit an seiner POSITION und an der Breite des
  // Ortsnamens — zwei Dinge, die eine spaetere Umformulierung lautlos verschiebt. Eine
  // Zusicherung auf die ganze Zeichenkette wuerde das nicht sehen: sie ist gruen, solange das
  // Wort irgendwo in der VORLAGE steht, auch wenn es auf keiner Seite mehr HERAUSKOMMT.
  //
  // Darum prueft dieser Waechter die MENGE: fuer jeden der 193 Orte den fertigen Titel, und je
  // Wort den Anteil der Orte, die es wirklich tragen. Die Boeden sind die Messung vom
  // 09.10.2026, nicht gerundete Wunschzahlen — die Begruendung je Wort steht an der Vorlage.
  //
  // WIRD DAS HIER ROT, gibt es genau zwei ehrliche Ausgaenge, und „Boden runter" ist keiner:
  //   1. eine Umformulierung hat die Reihenfolge verschoben → die Vorlage zurueckordnen;
  //   2. die Tabelle ist um BREITE Ortsnamen gewachsen → neu messen und die neue Zahl mit dem
  //      Datum hinschreiben, so wie diese hier entstanden ist.
  // Einen Boden anzuheben ist von Abschwaechen nicht zu unterscheiden, und das ist der Grund,
  // dass hier Zahlen und kein Spielraum stehen.
  const quote = (vista: "air" | "pollen", palavra: string) => {
    let n = 0;
    for (const chave of CHAVES) {
      const t = ptViewTitle(vista, chave.slice(3), "pt", lugarDe(chave));
      if (t && t.toLowerCase().includes(palavra.toLowerCase())) n++;
    }
    return Math.round((n / CHAVES.length) * 100);
  };

  it("liefert «hoje» und «índice» auf der Luftseite, und zwar GEMESSEN", () => {
    // «hoje» ist die portugiesische Nachfrage (11/24 in der Autovervollstaendigung, gegen 0/24
    // fuer «poluição» und «partículas») und steht deshalb im KOPF — der Kopf wird nie
    // weggeworfen, also 100 %.
    expect(quote("air", "hoje")).toBeGreaterThanOrEqual(100);
    expect(quote("air", "índice")).toBeGreaterThanOrEqual(87);
    // `poluição` ist das dritte Glied und darf tief stehen; es trägt den Schnittpunkt, der
    // `índice` überhaupt erst herauslässt. Null wäre aber ein Befund: dann ist die Liste
    // zerfallen.
    expect(quote("air", "poluição")).toBeGreaterThanOrEqual(26);
  });

  it("liefert die beiden portugiesischen Pollenarten, und «risco» traegt den Schnitt", () => {
    expect(quote("pollen", "gramíneas")).toBeGreaterThanOrEqual(99);
    // 78 % ist der Wert MIT dem dritten Glied. Nimmt man «risco» heraus, faellt die Oliveira
    // auf 73 %, weil der Deckel dann «gramíneas e oliveira» statt «gramíneas, oliveira»
    // ausliefern muss — drei Zeichen mehr. Dieser Boden ist der eigentliche Grund, dass ein
    // Wort mit 13 % stehen bleibt.
    expect(quote("pollen", "oliveira")).toBeGreaterThanOrEqual(78);
  });

  it("haelt die Reihenfolge, die die Messung gesetzt hat", () => {
    // Der Deckel schneidet von rechts, also ist die Quote ueber die Glieder einer Liste
    // monoton fallend. Das ist eine Eigenschaft des Deckels und nicht der Tabelle: sie bleibt
    // wahr, auch wenn morgen hundert breite Ortsnamen dazukommen. Faellt sie, ist ein Wort
    // nach LINKS gewandert, und dann ist die Messung oben nicht mehr die Vorlage.
    expect(quote("air", "índice")).toBeGreaterThanOrEqual(quote("air", "poluição"));
    expect(quote("pollen", "gramíneas")).toBeGreaterThanOrEqual(quote("pollen", "oliveira"));
    expect(quote("pollen", "oliveira")).toBeGreaterThanOrEqual(quote("pollen", "risco"));
    // Und das staerkste gemessene Wort steht am weitesten LINKS — im Kopf, vor dem Trenner.
    expect(PT_VISTA_TITULOS.air.split("—")[0]).toContain("hoje");
    expect(PT_VISTA_TITULOS.pollen.split("—")[0]).toContain("hoje");
  });

  it("bleibt IMMER unter dem echten Deckel, weil hier niemand sonst deckelt", () => {
    // Diese Titel gehen NICHT durch ps() und damit an maybeClampTitle vorbei. Am 06.10.2026
    // lieferte der lokale Server fuer /pt/pollen/portugal/porto einen Titel von 67 Zeichen
    // gegen 49 Budget — Google haette die Cauda bei JEDER Stadt gleichzeitig abgeschnitten.
    // Seither deckelt ptViewTitle selbst, und das prueft diese Zeile.
    for (const vista of Object.keys(PT_VISTA_TITULOS) as Array<"air" | "pollen">) {
      for (const chave of CHAVES) {
        const t = ptViewTitle(vista, chave.slice(3), "pt", lugarDe(chave))!;
        expect(titleWidth(t), `${vista}/${chave}: ${titleWidth(t)} > ${TITLE_BODY_BUDGET}`)
          .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      }
    }
  });
});

describe("pt-city-copy: die FAQ", () => {
  it("antwortet nur fuer portugiesische Orte auf Portugiesisch", () => {
    expect(ptCityFaq("pt", { countryCode: "PT", name: "Lisbon", slug: "lisbon" }).length).toBeGreaterThan(0);
    for (const lang of ["en", "de", "es", "fr"]) {
      expect(ptCityFaq(lang, { countryCode: "PT", name: "Lisbon", slug: "lisbon" })).toEqual([]);
    }
    expect(ptCityFaq("pt", { countryCode: "PT", name: "santo-antonio", slug: "santo-antonio", shadowed: true }))
      .toEqual([]);
  });

  it("stellt Wind- und Wasserfrage nur dort, wo die Zeile sie traegt", () => {
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(PT_CIDADES)) {
      const faq = ptCityFaq("pt", lugarDe(chave));
      const esperado = 1 + (f.vento ? 1 : 0) + (f.agua ? 1 : 0);
      if (faq.length !== esperado) mau.push(`${chave}: ${faq.length} Fragen statt ${esperado}`);
      if (!f.vento && faq.some((x) => /vento sopra/.test(x.q))) mau.push(`${chave}: Windfrage ohne Wind`);
      if (!f.agua && faq.some((x) => /água/.test(x.q))) mau.push(`${chave}: Wasserfrage ohne Wasser`);
      // Eine Ria ist kein offenes Meer: die Antwort des Meeres dort waere das Gegenteil der
      // Wahrheit, weil das Auftriebswasser in die Lagune gar nicht eindringt.
      if (f.agua === "ria" && faq.some((x) => /água do mar/.test(x.q))) {
        mau.push(`${chave}: Meerfrage an einer Ria`);
      }
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
  });

  it("schreibt vollstaendige, portugiesisch gesetzte Antworten", () => {
    const mau: string[] = [];
    for (const chave of CHAVES) {
      for (const { q, a } of ptCityFaq("pt", lugarDe(chave), "Vilateste")) {
        if (!q.endsWith("?")) mau.push(`${chave}: Frage ohne Fragezeichen`);
        // Portugiesisch setzt KEIN Leerzeichen vor das Fragezeichen — das ist franzoesisch.
        if (/ \?$/.test(q)) mau.push(`${chave}: Leerzeichen vor dem Fragezeichen`);
        if (!q.includes("Vilateste")) mau.push(`${chave}: Ortsname fehlt in der Frage`);
        if (a.length < 180) mau.push(`${chave}: Antwort nur ${a.length} Zeichen`);
        if (/\{\w+\}/.test(a) || /\{\w+\}/.test(q)) mau.push(`${chave}: offene Fuge`);
        if (!a.includes("Vilateste")) mau.push(`${chave}: Ortsname fehlt in der Antwort`);
      }
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
  });

  it("gibt keinen zwei Orten dieselbe Antwort, mit MASKIERTEM Ortsnamen", () => {
    // Die Maske ist der Punkt. Ohne sie misst dieser Test nur, dass zwei Orte verschieden
    // heissen — und eine Antwort, die sich allein im eingesetzten Namen unterscheidet, ist
    // genau die Vorlagenhaftigkeit, gegen die der ganze Faktenapparat geschrieben ist.
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const chave of CHAVES) {
      for (const { a } of ptCityFaq("pt", lugarDe(chave), "X")) {
        const antes = visto.get(a);
        if (antes) duplo.push(`${chave} wiederholt ${antes}`);
        else visto.set(a, chave);
      }
    }
    expect(duplo.slice(0, 10).join("\n"), `${duplo.length} gleiche Antworten`).toBe("");
  });

  it("nennt den IPMA, weil das die portugiesische Autoritaet fuer Warnungen ist", () => {
    // «ipma» steht auf Google Trends Portugal bei 40,6 im Jahresmittel und taucht in den
    // verwandten Suchen als «Tempo lisboa IPMA» auf. Die Farbwarnung — amarelo, laranja,
    // vermelho — ist das portugiesische Risikovokabular, und es stand auf keiner Seite.
    const a = ptCityFaq("pt", { countryCode: "PT", name: "Lisbon", slug: "lisbon" })[0].a;
    expect(a).toContain("IPMA");
    expect(a).toContain("amarelo");
  });

  it("erklaert das Auftriebswasser dort, wo es offenes Meer gibt", () => {
    // Der portugiesischste Satz dieser Schicht, und er steht im Glossar des IPMA: die Nortada
    // schiebt das Oberflaechenwasser hinaus und zieht kaltes Tiefenwasser an die Kueste. Das
    // ist der Grund, warum das Meer der Westkueste im August mehrere Grad kaelter ist als das
    // der Algarve, und es ist nichts, was eine Zahl des Tages sagen koennte.
    const cascais = ptCityFaq("pt", { countryCode: "PT", name: "Cascais", slug: "cascais" });
    const agua = cascais.find((x) => /água do mar/.test(x.q))!;
    expect(agua, "Cascais ist eine Meerstadt und muss die Wasserfrage haben").toBeTruthy();
    expect(agua.a).toContain("afloramento costeiro");
    // …und an der Ria genau NICHT, weil das Auftriebswasser dort nicht eindringt.
    const olhao = ptCityFaq("pt", { countryCode: "PT", name: "Olhão", slug: "olhao" });
    expect(olhao.some((x) => /ria/.test(x.q))).toBe(true);
  });
});

describe("pt-city-copy: die Meta-Description der Nebenansichten", () => {
  // cityVerticalDescription ist der EINZIGE Flaschenhals fuer die Beschreibungen aller
  // Nebenansichten, (en)- wie (intl)-Routen. Ein Einbau deckt siebzehn Ansichten ab.
  const PORTO = { name: "Porto", lat: 41.15, countryCode: "PT", slug: "porto" };
  const BERLIN = { name: "Berlin", lat: 52.5, countryCode: "DE" };
  const BASE = "Base.";

  it("fuehrt auf Portugiesisch mit dem portugiesischen Absatz", () => {
    const d = cityVerticalDescription("air", "pt", PORTO, BASE);
    // Geprueft wird das ENQUADRAMENTO und nicht der Distrikt: composeMetaDesc kappt bei rund
    // 160 Zeichen, und der Distrikt steht je nach gezogenem Gabarit hinter dem Schnitt. Das
    // enq steht immer davor, weil es direkt hinter dem Ortsnamen sitzt — und es ist ohnehin
    // das, was diese Beschreibung von der jeder anderen Stadt unterscheidet.
    expect(d).toContain("margem direita do Douro");
    expect(d).toContain(BASE);
  });

  it("laesst jede andere Sprache und jedes andere Land unveraendert", () => {
    const de = cityVerticalDescription("air", "de", PORTO, BASE);
    expect(de).not.toContain("margem direita do Douro");
    expect(cityVerticalDescription("air", "pt", BERLIN, BASE)).not.toContain("distrito");
    // Und ein brasilianischer Ort auf Portugiesisch ebenso.
    const recife = { name: "Recife", lat: -8.05, countryCode: "BR", slug: "recife" };
    expect(cityVerticalDescription("air", "pt", recife, BASE)).not.toContain("distrito");
  });
});

describe("pt-city-copy: erreicht die Tabelle echte Orte?", () => {
  // DER BEFUND, DER DIESEN TEST ERZWUNGEN HAT, kommt von der franzoesischen Schwesterschicht:
  // zwei Schluessel der ersten Charge haben NIE gerendert, weil der Ortsspeicher die Gemeinde
  // unter ihrem englischen Namen fuehrt. Portugal hat denselben Fall, und zwar ausgerechnet
  // bei der Hauptstadt: der Speicher schreibt «Lisbon», nicht «Lisboa», also ist der Schluessel
  // `pt/lisbon` und nicht `pt/lisboa`. Beim Lesen sieht `pt/lisboa` tadellos aus.
  const PT_LISTA = OUTLOOK_CITIES.filter((c) => c.countryCode === "PT");

  /** Slugs, die ABSICHTLICH keine Zeile haben, mit dem Grund — eine benannte Ausnahme ist ein
   *  Befund, ein stilles Fehlen ist keiner.
   *
   *  `monsanto` fuehrt der Ortsspeicher mit 50.000 Einwohnern und den Koordinaten 39,46 N /
   *  8,71 W. Die Einwohnerzahl gehoert dem Waldpark Monsanto in LISSABON (38,72 / 9,19), die
   *  Koordinaten zeigen dagegen in den Distrikt Santarém, und einen dritten Monsanto gibt es
   *  in Idanha-a-Nova. Welchen Ort die Seite bedient, laesst sich aus der Zeile nicht
   *  entscheiden — und ein falscher Distrikt waere eine falsche AUSSAGE, kein Stilfehler.
   *  Dieselbe Klasse wie `us/peoria`, und dieselbe wie `porto-de-mos`, dessen Koordinaten
   *  (37,09 / 8,68) in der Algarve liegen und nicht im Distrikt Leiria, wo der gleichnamige
   *  Ort steht. Lieber kein Absatz als ein falscher. */
  //  Die uebrigen sieben sind Namen, die ZWEI Orte des Landes tragen und deren Koordinaten
  //  im Speicher fuer keinen von beiden entscheiden: `lagoa` (die der Azoren und die der
  //  Algarve), `vilar`, `laranjeiro` (Almada und Algarve, zwei eigene Zeilen in der Liste),
  //  `areosa` (Porto und Viana), `azevedo`, `custoias` (eingetragen bei 41,11 N / 7,32 W,
  //  also Vila Real, waehrend die Freguesia zu Matosinhos gehoert) und `pedroso`
  //  (41,41 N / 8,75 W, also die Kueste von Vila do Conde, waehrend die Freguesia zu Gaia
  //  gehoert).
  const SEM_FICHA = new Set([
    "monsanto", "porto-de-mos", "lagoa", "vilar", "laranjeiro", "areosa", "azevedo",
    "custoias", "pedroso",
  ]);

  it("liest ueberhaupt eine Liste", () => {
    expect(PT_LISTA.length).toBeGreaterThan(150);
  });

  it("fuehrt die Hauptstadt unter dem Namen, den der Ortsspeicher wirklich schreibt", () => {
    expect(PT_LISTA.some((c) => c.name === "Lisbon"), "der Speicher fuehrt Lisboa als Lisbon").toBe(true);
    expect(PT_CIDADES["pt/lisbon"], "pt/lisbon fehlt — die Hauptstadt saehe keinen Absatz").toBeTruthy();
    expect(PT_CIDADES["pt/lisboa"], "pt/lisboa erreicht keinen Ort und waere tote Zeile").toBeUndefined();
    // …und auf Portugiesisch heisst sie trotzdem Lisboa, sonst stuende der englische Name im
    // Titel der portugiesischen Seite.
    expect(localizedCity("Lisbon", "pt", "PT")).toBe("Lisboa");
  });

  it("fuehrt JEDE portugiesische Stadt ab 50.000 Einwohnern", () => {
    // Das ist die Schwelle, ab der die neunzehn Nebenansichten auf Portugiesisch indexierbar
    // sind. Eine Stadt darueber ohne Eintrag heisst: neunzehn Seiten ohne den Absatz.
    const falta = PT_LISTA
      .filter((c) => c.pop >= 50_000 && !PT_CIDADES[`pt/${slugify(c.name)}`] && !PT_ALIAS[`pt/${slugify(c.name)}`])
      .filter((c) => !SEM_FICHA.has(slugify(c.name)))
      .map((c) => `${c.name} (${c.pop}) -> pt/${slugify(c.name)}`);
    expect(falta).toEqual([]);
  });

  it("hat keinen Schluessel, den in der Liste ein ANDERER Name belegt", () => {
    // Die Gegenrichtung: ein Schluessel, der schreibbar aussieht, im Speicher aber nicht
    // existiert. Bestaetigt wird nur, was die Liste abdeckt; darunter schweigt sie.
    const daLista = new Set(PT_LISTA.map((c) => slugify(c.name)));
    const minhas = CHAVES.map((k) => k.slice(3));
    const confirmadas = minhas.filter((s) => daLista.has(s));
    // RATSCHE, keine Null: die Tabelle fuehrt bewusst auch Orte, die diese Top-200-Liste nicht
    // kennt. Die Zahl darf STEIGEN und nicht fallen, ohne dass jemand nachsieht warum.
    expect(confirmadas.length, `nur ${confirmadas.length} von ${minhas.length} Schluesseln bestaetigt`)
      .toBeGreaterThanOrEqual(185);
  });
});
