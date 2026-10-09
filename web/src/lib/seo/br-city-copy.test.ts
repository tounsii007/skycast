// WÄCHTER für die brasilianische Ortsschicht (Kampagne 07.10.2026). Schwester von
// pt-city-copy.test.ts — und sie prueft genau die Stellen, an denen sich die beiden
// portugiesischsprachigen Schichten UNTERSCHEIDEN muessen.
//
// DER UMFANG. Die Schicht darf ausschliesslich bei lang="pt" UND einem brasilianischen Ort
// greifen. Der gefaehrliche Nachbar ist diesmal PORTUGAL — Braga, Guarda, Santa Maria, Olinda
// und São Martinho gibt es auf beiden Seiten des Atlantiks —, dazu Angola, Mosambik, Kap
// Verde, Guinea-Bissau, São Tomé und Timor. Ein brasilianischer „estado" ueber einer
// portugiesischen Stadt waere eine falsche AUSSAGE.
//
// DIE SPRACHE. Drei Regeln, und jede von ihnen trennt brasilianisches von europaeischem
// Portugiesisch:
//
//   umidade / humidade   Die Rechtschreibung weicht in genau den Woertern ab, die ein
//                        Wettertext staendig braucht: umidade/humidade, úmido/húmido,
//                        fenômeno/fenómeno. Die Oberflaeche dieses Sites ist pt-PT, der Text
//                        hier pt-BR; JEDE der beiden Schreibungen steht neben der anderen
//                        falsch. Die Loesung ist nicht waehlen, sondern meiden — und der
//                        Waechter verbietet beide Formen im gerenderten Satz.
//   Pronomenstellung     Brasilianisch setzt das unbetonte Pronomen VOR das Verb im Hauptsatz,
//                        europaeisch dahinter. Im Nebensatz stimmen beide ueberein, deshalb
//                        steht {mecanica} immer hinter „onde", „em que" oder „que".
//   {fenomeno}           traegt seinen Artikel mit, also keine Praeposition davor und kein
//                        Verb dahinter. Apposition zwischen Gedankenstrichen.
//
// DIE SIGLA. Jeder brasilianische Wettbewerber schreibt sie neben den Namen, und Google selbst
// beschriftet „Belo Horizonte, MG". Sie ist das staerkste Marktmerkmal, das dieses Land hat —
// der Waechter verlangt sie im Titel und in jedem Gabarit, und zwar IN KLAMMERN, weil eine
// nackte Sigla mitten im Satz wie ein Tippfehler aussieht.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import {
  BR_CC,
  BR_CIDADES,
  BR_ALIAS,
  CLIMA_BR_NOME,
  CLIMA_BR_MEC,
  CLIMA_BR_MEC_2,
  ESTADO_CHAVES,
  brCidadeFatos,
  ehPaginaPtBr,
  estadoDe,
  estadoEm,
} from "./br-city-facts";
import {
  BR_CITY_VIEWS,
  BR_CITY_GABARITOS,
  brCityCopy,
  brCityFaq,
  brCityTitle,
  brGabarito,
  brViewTitle,
  BR_VISTA_TITULOS,
} from "./br-city-copy";
import { ptCityCopy } from "./pt-city-copy";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

const CHAVES = Object.keys(BR_CIDADES);

function lugarDe(chave: string) {
  const slug = chave.slice(3);
  return { name: slug, slug, countryCode: "BR" };
}

/** Portugal zuerst — es ist der Fall, der hier wirklich schiefgehen kann. */
const NAO_BR = ["PT", "AO", "MZ", "CV", "GW", "ST", "TL", "GQ", "ES", "AR"];

describe("br-city-copy: das Tor", () => {
  it("greift in keiner anderen Sprache als Portugiesisch", () => {
    const fugas: string[] = [];
    for (const lang of ["en", "de", "fr", "es", "it", "nl", "ja"]) {
      for (const chave of CHAVES.slice(0, 12)) {
        for (const vista of BR_CITY_VIEWS) {
          if (brCityCopy(vista, lang, lugarDe(chave))) fugas.push(`${lang}/${chave}/${vista}`);
        }
      }
      if (brCityTitle("São Paulo", lang, { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" })) {
        fugas.push(`${lang}: Titel`);
      }
    }
    expect(fugas).toEqual([]);
    expect(brCityCopy("air", "pt", { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" })).toBeTruthy();
  });

  it("greift ausserhalb Brasiliens nicht, auch nicht auf Portugiesisch", () => {
    for (const cc of NAO_BR) {
      expect(ehPaginaPtBr("pt", cc), `${cc} darf die Brasilien-Schicht nicht lesen`).toBe(false);
      expect(brCityCopy("air", "pt", { countryCode: cc, name: "Santa Maria", slug: "santa-maria" })).toBeUndefined();
      expect(brCityTitle("Braga", "pt", { countryCode: cc, name: "Braga", slug: "braga" })).toBeUndefined();
      expect(brCityFaq("pt", { countryCode: cc, name: "Olinda", slug: "olinda" })).toEqual([]);
    }
    expect(BR_CC.size, "BR ist der einzige Code dieser Schicht").toBe(1);
  });

  it("schliesst sich mit der portugiesischen Schicht GEGENSEITIG aus", () => {
    // Das ist der eigentliche Grund fuer zwei Schichten statt einer: dieselbe Sprache, zwei
    // Maerkte, und kein Ort darf beide Absaetze bekommen oder den des anderen Landes.
    const saoPaulo = { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" };
    const porto = { countryCode: "PT", name: "Porto", slug: "porto" };
    expect(brCityCopy("weather", "pt", saoPaulo)).toBeTruthy();
    expect(ptCityCopy("weather", "pt", saoPaulo)).toBeUndefined();
    expect(ptCityCopy("weather", "pt", porto)).toBeTruthy();
    expect(brCityCopy("weather", "pt", porto)).toBeUndefined();
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    expect(brCidadeFatos({ countryCode: "BR", name: "santa-maria", slug: "santa-maria", shadowed: true }))
      .toBeUndefined();
    expect(brCidadeFatos({ countryCode: "BR", name: "santa-maria", slug: "santa-maria" })).toBeTruthy();
  });

  it("loest die Alias-Schluessel auf dieselbe Zeile auf", () => {
    for (const [alias, canonica] of Object.entries(BR_ALIAS)) {
      expect(BR_CIDADES[canonica], `${canonica} fehlt`).toBeTruthy();
      expect(BR_CIDADES[alias], `${alias} darf keine eigene Zeile haben`).toBeUndefined();
      expect(brCidadeFatos(lugarDe(alias))).toBe(BR_CIDADES[canonica]);
    }
  });
});

describe("br-city-copy: die Faktentabelle", () => {
  it("fuehrt jeden Schluessel als br/<slug> in Kleinschreibung", () => {
    const mau: string[] = [];
    for (const chave of [...CHAVES, ...Object.keys(BR_ALIAS)]) {
      if (chave !== chave.toLowerCase()) mau.push(`${chave}: nicht klein`);
      const [cc, slug] = chave.split("/");
      if (cc !== "br" || !slug) mau.push(`${chave}: kein br/<slug>`);
      else if (slugify(slug) !== slug) mau.push(`${chave}: slugify ergibt "${slugify(slug)}"`);
    }
    expect(mau).toEqual([]);
    expect(CHAVES.length, "die Tabelle ist leer — die Sonde misst sich selbst").toBeGreaterThan(1620);
  });

  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    const fonte = readFileSync(join(__dirname, "br-city-facts.ts"), "utf8");
    const noTexto = fonte.match(/"br\/[a-z0-9-]+":/g)?.length ?? 0;
    expect(noTexto).toBe(CHAVES.length + Object.keys(BR_ALIAS).length);
  });

  it("gibt jeder Zeile eine UF und einen Estado, den die Artikeltabellen kennen", () => {
    const falta: string[] = [];
    for (const [chave, f] of Object.entries(BR_CIDADES)) {
      if (!/^[A-Z]{2}$/.test(f.uf)) falta.push(`${chave}: UF "${f.uf}" ist nicht zweibuchstabig`);
      if (!estadoEm(f.estado)) falta.push(`${chave}: Estado "${f.estado}" fehlt in ESTADO_EM`);
      if (!estadoDe(f.estado)) falta.push(`${chave}: Estado "${f.estado}" fehlt in ESTADO_DE`);
      if (!CLIMA_BR_NOME[f.clima] || !CLIMA_BR_MEC[f.clima] || !CLIMA_BR_MEC_2[f.clima]) {
        falta.push(`${chave}: Klimatyp ohne Text`);
      }
      if (!f.enq || f.enq.length < 15) falta.push(`${chave}: enq fehlt oder zu kurz`);
      if (/[.!?]/.test(f.enq)) falta.push(`${chave}: enq enthaelt ein Satzzeichen`);
      if (f.enq[0] !== f.enq[0].toLowerCase()) falta.push(`${chave}: enq beginnt gross`);
      if (f.fenomeno && !/^(o|a|os|as) /.test(f.fenomeno)) falta.push(`${chave}: fenomeno ohne Artikel`);
      if (f.posicao && !/^(é|fica|ficam|dá|deu) /.test(f.posicao)) falta.push(`${chave}: posicao ohne Verb`);
    }
    expect(falta).toEqual([]);
    expect(ESTADO_CHAVES.length, "26 Bundesstaaten plus der Distrito Federal").toBe(27);
  });

  it("nennt den Estado NIE zweimal in derselben Lage", () => {
    // «São Paulo fica em São Paulo» und «Rio de Janeiro fica no Rio de Janeiro» sind die zwei
    // Faelle, in denen der Stadtname dem Estado gleicht. Beide brauchen eine eigene posicao.
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(BR_CIDADES)) {
      if (slugify(f.estado) === chave.slice(3) && !f.posicao) {
        mau.push(`${chave}: Stadt heisst wie ihr Estado und hat keine eigene posicao`);
      }
    }
    expect(mau).toEqual([]);
  });

  it("gibt den 27 Hauptstaedten ihre eigene Lagebeschreibung", () => {
    // Eine Hauptstadt «fica» nicht in ihrem Estado — sie ist seine Hauptstadt. Der Test
    // zaehlt sie, damit niemand sie spaeter stillschweigend auf die Standardform fallen laesst.
    const capitais = Object.values(BR_CIDADES).filter((f) => /^é a capital/.test(f.posicao ?? ""));
    expect(capitais.length, "27 Hauptstaedte — 26 Bundesstaaten plus Brasília").toBe(27);
    // …und je Estado genau eine.
    const porEstado = new Map<string, number>();
    for (const f of capitais) porEstado.set(f.estado, (porEstado.get(f.estado) ?? 0) + 1);
    expect([...porEstado.entries()].filter(([, n]) => n > 1)).toEqual([]);
  });

  it("gibt keinen zwei Orten dasselbe enq", () => {
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const [chave, f] of Object.entries(BR_CIDADES)) {
      const antes = visto.get(f.enq);
      if (antes) duplo.push(`${chave} wiederholt ${antes}`);
      else visto.set(f.enq, chave);
    }
    expect(duplo).toEqual([]);
  });
});

describe("br-city-copy: die Sprachregeln", () => {
  const TODOS = Object.entries(BR_CITY_GABARITOS).flatMap(([vista, pool]) =>
    [...pool.base, ...(pool.fenomeno ?? [])].map((t) => [vista, t] as const),
  );

  it("liest ueberhaupt Gabarits", () => {
    expect(TODOS.length).toBeGreaterThan(50);
    expect(BR_CITY_VIEWS.length).toBe(20);
  });

  it("traegt {enq} und die Sigla in JEDEM Gabarit", () => {
    const sem: string[] = [];
    for (const [vista, t] of TODOS) {
      if (!t.includes("{enq}")) sem.push(`${vista}: ohne {enq}`);
      if (!t.includes("({uf})")) sem.push(`${vista}: Sigla fehlt oder steht nicht in Klammern`);
    }
    expect(sem).toEqual([]);
  });

  it("stellt {mecanica} IMMER hinter eine Subordinierung", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (!t.includes("{mecanica}")) { mau.push(`${vista}: ohne {mecanica}`); continue; }
      if (!/\b(?:onde|em que|que)\s\{mecanica\}/.test(t)) mau.push(`${vista}: {mecanica} ohne Subordinierung`);
    }
    expect(mau).toEqual([]);
  });

  it("setzt {fenomeno} nur in Apposition und nur in den fenomeno-Pool", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (t.includes("{fenomeno}") && !t.includes("— {fenomeno} —")) mau.push(`${vista}: keine Apposition`);
    }
    for (const [vista, pool] of Object.entries(BR_CITY_GABARITOS)) {
      for (const t of pool.base) if (t.includes("{fenomeno}")) mau.push(`${vista}: {fenomeno} im base-Pool`);
    }
    expect(mau).toEqual([]);
  });

  it("benutzt nie den nackten Ortsnamen als Subjekt", () => {
    expect(TODOS.filter(([, t]) => /\{city\}/.test(t)).map(([v]) => v)).toEqual([]);
  });

  it("faengt kein Gabarit mit einer klein ankommenden Fuge an", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      const m = t.match(new RegExp("^\\{(\\w+)\\}"));
      if (m && m[1] !== "oCity") mau.push(`${vista}: faengt mit {${m[1]}} an`);
      for (const dep of t.match(new RegExp("\\.\\s+\\{(\\w+)\\}", "g")) ?? []) {
        if (!dep.includes("{oCity}")) mau.push(`${vista}: ${dep.trim()} hinter einem Punkt`);
      }
    }
    expect(mau).toEqual([]);
  });
});

describe("br-city-copy: der gerenderte Satz", () => {
  const SAIDA: Array<[string, string, string]> = [];
  for (const chave of CHAVES) {
    const f = BR_CIDADES[chave];
    for (const vista of BR_CITY_VIEWS) {
      const s = brGabarito(vista, "Vilateste", f, `${chave}|${vista}`);
      if (s) SAIDA.push([chave, vista, s]);
    }
  }

  it("rendert jede Ansicht fuer jeden Ort", () => {
    // A vista do mar e a UNICA que nao sai em todo o lado: existe so a beira-mar. Por isso a
    // conta leva uma parcela propria — uma soma redonda esconderia o portao em vez de o provar.
    const costeiras = CHAVES.filter((c) => BR_CIDADES[c].agua === "mar");
    expect(costeiras.length, "fichas de beira-mar").toBe(137);
    expect(SAIDA.filter(([, v]) => v === "surf").length, "a vista do mar saiu fora da costa")
      .toBe(costeiras.length);
    expect(SAIDA.length).toBe(CHAVES.length * (BR_CITY_VIEWS.length - 1) + costeiras.length);
  });

  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    const mau: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      if (/\{\w+\}/.test(s)) mau.push(`${chave}/${vista}: offene Fuge`);
      if (!s.includes("Vilateste")) mau.push(`${chave}/${vista}: Ortsname fehlt`);
      if (s.includes('"')) mau.push(`${chave}/${vista}: ASCII-Anfuehrungszeichen`);
      if (s.length < 130) mau.push(`${chave}/${vista}: nur ${s.length} Zeichen`);
      const tecto = vista === "weather" ? 560 : 520;
      if (s.length > tecto) mau.push(`${chave}/${vista}: ${s.length} Zeichen, zu lang`);
    }
    expect(mau.slice(0, 20).join("\n")).toBe("");
  });

  it("meidet die Woerter, deren Schreibung zwischen BR und PT auseinandergeht", () => {
    // Die Oberflaeche ist pt-PT, der Text pt-BR. «umidade» neben «Humidade» in derselben
    // Seite ist genau der Registerbruch, den ein Leser sofort sieht — und «humidade» in einem
    // brasilianischen Absatz ebenso. Also keins von beiden; es gibt genug andere Woerter.
    const PROIBIDO = /\b(umidade|humidade|[úh]mido|[úh]mida|fen[ôó]meno de|registo)\b/i;
    const mau: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      const m = s.match(PROIBIDO);
      if (m) mau.push(`${chave}/${vista}: "${m[0]}"`);
    }
    expect(mau.slice(0, 10).join("\n")).toBe("");
  });

  it("schreibt die Sigla immer in Klammern und nie doppelt", () => {
    const mau: string[] = [];
    for (const [chave, vista, s] of SAIDA) {
      const f = BR_CIDADES[chave];
      const n = (s.match(new RegExp(`\\(${f.uf}\\)`, "g")) ?? []).length;
      if (n !== 1) mau.push(`${chave}/${vista}: Sigla ${n}x`);
    }
    expect(mau.slice(0, 10).join("\n")).toBe("");
  });

  it("gibt keinen zwei Orten in derselben Ansicht denselben Satz", () => {
    const duplo: string[] = [];
    for (const vista of BR_CITY_VIEWS) {
      const visto = new Map<string, string>();
      for (const [chave, v, s] of SAIDA) {
        if (v !== vista) continue;
        const antes = visto.get(s);
        if (antes) duplo.push(`${vista}: ${chave} wiederholt ${antes}`);
        else visto.set(s, chave);
      }
    }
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
    const unilateral: string[] = [];
    for (const chave of CHAVES) {
      const f = BR_CIDADES[chave];
      const textos = SAIDA.filter(([c]) => c === chave).map(([, , s]) => s);
      const a = textos.filter((s) => s.includes(CLIMA_BR_MEC[f.clima])).length;
      const b = textos.filter((s) => s.includes(CLIMA_BR_MEC_2[f.clima])).length;
      if (a + b >= 4 && (a === 0 || b === 0)) unilateral.push(`${chave}: ${a}x / ${b}x`);
    }
    expect(unilateral).toEqual([]);
  });
});

describe("br-city-copy: der Titel", () => {
  const SP = { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" };
  const BH = { countryCode: "BR", name: "Belo Horizonte", slug: "belo-horizonte" };

  it("traegt amanhã, die Sigla und die brasilianische Zahl", () => {
    const t = brCityTitle("São Paulo", "pt", SP)!;
    // Die Cauda ist EIN Stueck, damit der Deckel sie nicht halbiert: am 07.10.2026 am
    // lokalen Server gemessen hing bei Belo Horizonte ein nacktes «— hoje» im Titel.
    expect(t.split("—")[1].trim()).toBe("15 dias");
    expect(t).toContain("amanhã");
    expect(t).toContain("(SP)");
    expect(t).toContain("15 dias");
    // 16 ist die deutsche Gewohnheit aus der gemeinsamen Vorlage, 14 die PORTUGIESISCHE Zahl —
    // und die ist hier genauso falsch wie die deutsche. Climatempo titelt 15.
    expect(t).not.toContain("16 dias");
    expect(t).not.toContain("14 dias");
    expect(t.indexOf("amanhã")).toBeLessThan(t.indexOf("—"));
  });

  it("stellt die Sigla VOR das Trennzeichen, damit der Deckel sie nie abschneidet", () => {
    // Die Sigla ist das, was diese Stadt von der gleichnamigen in einem anderen Estado
    // unterscheidet. Sie darf nie in der Cauda landen.
    for (const chave of CHAVES) {
      const f = BR_CIDADES[chave];
      const t = brCityTitle(chave.slice(3), "pt", lugarDe(chave));
      // Esta camada ABDICA quando o nome do lugar sozinho passa o orçamento — um título sem
      // separador não se encurta, e cortar dentro do nome escreveria outro nome. Mas a abdicação
      // só vale por essa razão: aqui prova-se que a cabeça era mesmo larga.
      if (t === undefined) {
        expect(titleWidth(`Tempo em ${chave.slice(3)} (${f.uf})`), `${chave}: abdicou sem a cabeça estar larga`)
          .toBeGreaterThan(TITLE_BODY_BUDGET);
        continue;
      }
      // A sigla fica SEMPRE, com cauda ou sem ela.
      expect(t, `${chave}: perdeu a sigla`).toContain(`(${f.uf})`);
      if (t.includes("—")) {
        expect(t.indexOf(`(${f.uf})`), `${chave}`).toBeLessThan(t.indexOf("—"));
      }
      expect(titleWidth(t), `${chave}: ueber dem Deckel`).toBeLessThanOrEqual(TITLE_BODY_BUDGET + 10);
      expect(titleWidth(t.split(" — ")[0]), `${chave}: Kopf ueber dem Deckel`)
        .toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  it("os tres degraus do titulo: so UM nome abdica, e so UM perde o «amanhã»", () => {
    // Travão numerado: abdicar significa que a página leva o título comum em vez do medido para o
    // Brasil, e perder «amanhã» significa menos uma palavra de busca. Se a lista crescer, quero
    // sabê-lo pelo guarda e não pela Search Console.
    const abdicam = CHAVES.filter((c) => brCityTitle(c.slice(3), "pt", lugarDe(c)) === undefined);
    expect(abdicam).toEqual(["br/setor-complementar-de-industria-e-abastecimento"]);
    const semAmanha = CHAVES.filter((c) => {
      const t = brCityTitle(c.slice(3), "pt", lugarDe(c));
      return t !== undefined && !t.includes("amanhã");
    });
    expect(semAmanha).toEqual(["br/sao-jose-do-vale-do-rio-preto"]);
  });

  it("verschmilzt die Praeposition mit dem Ortsnamen", () => {
    expect(brCityTitle("Rio de Janeiro", "pt", { countryCode: "BR", name: "Rio de Janeiro", slug: "rio-de-janeiro" }))
      .toContain("Tempo no Rio de Janeiro");
    expect(brCityTitle("Belo Horizonte", "pt", BH)).toContain("Tempo em Belo Horizonte");
  });
});

describe("br-city-copy: die Titel der Nebenansichten", () => {
  const SP = { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" };

  it("ersetzt AQI und den englischen Dezimalpunkt und laesst den Pollen der Pollenseite", () => {
    const t = brViewTitle("air", "São Paulo", "pt", SP)!;
    expect(t).toContain("Qualidade do ar");
    expect(t).not.toContain("AQI");
    expect(t).not.toContain("PM2.5");
    expect(t.toLowerCase()).not.toContain("pólen");
  });

  it("nennt im Pollentitel keine nordeuropaeischen Arten", () => {
    const t = brViewTitle("pollen", "São Paulo", "pt", SP)!;
    expect(t).toContain("gramíneas");
    expect(t).not.toContain("Bétula");
    expect(t).not.toContain("Ambrósia");
  });

  it("gilt NUR fuer brasilianische Orte auf Portugiesisch", () => {
    for (const lang of ["en", "de", "es"]) expect(brViewTitle("air", "São Paulo", lang, SP)).toBeUndefined();
    for (const cc of NAO_BR) {
      expect(brViewTitle("air", "Braga", "pt", { countryCode: cc, name: "Braga", slug: "braga" })).toBeUndefined();
    }
  });

  // ── DIE GEMESSENE UEBERLEBENSQUOTE ──────────────────────────────────────────────────────
  //
  // Gleiche Begruendung wie auf der portugiesischen Seite: die Vorlage ist eine Liste, der
  // Deckel schneidet sie von RECHTS, und welches Wort ausgeliefert wird, haengt an der
  // Position und an der Breite des Ortsnamens. Eine Zusicherung auf die Zeichenkette ist
  // gruen, solange das Wort in der VORLAGE steht — auch wenn es auf keiner der 1.632 Seiten
  // mehr herauskommt. Dieser Waechter prueft darum die MENGE.
  //
  // Hier zaehlt zusaetzlich das ABDANKEN: `brViewTitle` gibt undefined zurueck, wenn der Kopf
  // allein ueber dem Budget liegt, und diese Staedte fallen in die gemeinsame Vorlage mit
  // „AQI, PM2.5 e pólen" — genau den Defekt, den diese Schicht behebt. Die Quote rechnet
  // deshalb gegen ALLE Schluessel, nicht gegen die mit Titel: eine Vorlage, die zehn Staedte
  // abdanken laesst, soll dafuer in der Zahl bezahlen und nicht daran gesunden.
  //
  // Boeden = Messung vom 09.10.2026. Wird das rot, ist es entweder eine Umformulierung (die
  // Vorlage zurueckordnen) oder Tabellenwachstum mit breiten Namen (NEU MESSEN und die neue
  // Zahl mit Datum hinschreiben). Einen Boden anzuheben ist von Abschwaechen nicht zu
  // unterscheiden.
  const quote = (vista: "air" | "pollen", palavra: string) => {
    let n = 0;
    for (const chave of CHAVES) {
      const t = brViewTitle(vista, chave.slice(3), "pt", lugarDe(chave));
      if (t && t.toLowerCase().includes(palavra.toLowerCase())) n++;
    }
    return Math.round((n / CHAVES.length) * 100);
  };

  it("liefert «hoje» und «agora» auf der Luftseite, und zwar GEMESSEN", () => {
    // «hoje» 16/24 und «agora» 8/24 in der Autovervollstaendigung, gegen 0/24 fuer «poluição»
    // und «partículas» — die beiden Woerter, die dieser Titel vorher TRUG. «hoje» steht im
    // ersten Schwanzglied und nicht im Kopf, weil der Kopf acht Staedte abdanken liesse.
    expect(quote("air", "hoje")).toBeGreaterThanOrEqual(98);
    expect(quote("air", "agora")).toBeGreaterThanOrEqual(86);
    expect(quote("air", "poluição")).toBeGreaterThanOrEqual(8);
  });

  it("liefert «gramíneas» und das zweite Glied, wo vorher nichts durchkam", () => {
    // «gramíneas» bleibt unberuehrt an der Spitze; das zweite Glied geht von 16 % («risco
    // alérgico», 0/24 Nachfrage, fuenfzehn Einheiten breit) auf 86 % («nível», 2/24).
    expect(quote("pollen", "gramíneas")).toBeGreaterThanOrEqual(98);
    expect(quote("pollen", "nível")).toBeGreaterThanOrEqual(86);
  });

  it("haelt die Reihenfolge, die die Messung gesetzt hat", () => {
    // Monoton fallend ueber die Glieder — eine Eigenschaft des Deckels, nicht der Tabelle,
    // also auch nach Tabellenwachstum wahr. Faellt sie, ist ein Wort nach LINKS gewandert.
    expect(quote("air", "hoje")).toBeGreaterThanOrEqual(quote("air", "agora"));
    expect(quote("air", "agora")).toBeGreaterThanOrEqual(quote("air", "poluição"));
    expect(quote("pollen", "gramíneas")).toBeGreaterThanOrEqual(quote("pollen", "nível"));
    expect(quote("pollen", "nível")).toBeGreaterThanOrEqual(quote("pollen", "alergia"));
    // Das staerkste gemessene Wort steht links vom ersten Komma des Schwanzes.
    expect(BR_VISTA_TITULOS.air.split("—")[1].split(",")[0]).toContain("hoje");
    expect(BR_VISTA_TITULOS.pollen.split("—")[0]).toContain("hoje");
  });

  it("danken nur die Staedte ab, die schon vorher abdankten", () => {
    // Die neue Luftvorlage ist um ein Glied laenger und darf trotzdem nicht MEHR Staedte in
    // die gemeinsame Vorlage zurueckfallen lassen. Gemessen 09.10.2026: genau eine, dieselbe
    // wie vor der Aenderung — der Kopf ist unveraendert, und nur er entscheidet das.
    for (const vista of ["air", "pollen"] as const) {
      const sem = CHAVES.filter((c) => brViewTitle(vista, c.slice(3), "pt", lugarDe(c)) === undefined);
      expect(sem.length, `${vista}: ${sem.join(", ")}`).toBeLessThanOrEqual(1);
    }
  });

  it("bleibt IMMER unter dem Deckel, weil hier niemand sonst deckelt", () => {
    for (const vista of Object.keys(BR_VISTA_TITULOS) as Array<"air" | "pollen">) {
      for (const chave of CHAVES) {
        const t = brViewTitle(vista, chave.slice(3), "pt", lugarDe(chave));
        // Abdicar é permitido (ver brCityTitle); publicar largo não é.
        if (t === undefined) continue;
        expect(titleWidth(t), `${vista}/${chave}: ${titleWidth(t)}`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      }
    }
  });
});

describe("br-city-copy: die FAQ", () => {
  it("antwortet nur fuer brasilianische Orte auf Portugiesisch", () => {
    expect(brCityFaq("pt", { countryCode: "BR", name: "Manaus", slug: "manaus" }).length).toBeGreaterThan(0);
    for (const lang of ["en", "de", "es"]) {
      expect(brCityFaq(lang, { countryCode: "BR", name: "Manaus", slug: "manaus" })).toEqual([]);
    }
  });

  it("stellt Fenomen- und Wasserfrage nur dort, wo die Zeile sie traegt", () => {
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(BR_CIDADES)) {
      const faq = brCityFaq("pt", lugarDe(chave));
      const esperado = 1 + (f.fenomeno ? 1 : 0) + (f.agua ? 1 : 0);
      if (faq.length !== esperado) mau.push(`${chave}: ${faq.length} statt ${esperado}`);
      // Ein grosser Fluss ist kein Meer: die Frage nach dem Badewasser waere in Manaus
      // sinnlos, die nach Hoch- und Niedrigwasser ist dort DIE Frage.
      if (f.agua === "rio" && faq.some((x) => /água do mar/.test(x.q))) mau.push(`${chave}: Meerfrage am Fluss`);
      if (f.agua === "mar" && faq.some((x) => /rio .* sobe/.test(x.q))) mau.push(`${chave}: Flussfrage am Meer`);
      // ANKERN, nicht nach Teilwoertern suchen: ein Muster auf "rio " traf "Osório (RS)"
      // und meldete eine Wasserfrage, die es gar nicht gab. Geprueft wird die FORM der
      // Frage, nicht ein Wortfragment darin.
      if (!f.agua && faq.some((x) => /^(?:Qual é a temperatura da água|O rio )/.test(x.q))) {
        mau.push(`${chave}: Wasserfrage ohne Wasser`);
      }
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
  });

  it("schreibt vollstaendige Antworten und nennt den INMET", () => {
    const mau: string[] = [];
    for (const chave of CHAVES) {
      for (const { q, a } of brCityFaq("pt", lugarDe(chave), "Vilateste")) {
        if (!q.endsWith("?")) mau.push(`${chave}: Frage ohne Fragezeichen`);
        if (/ \?$/.test(q)) mau.push(`${chave}: Leerzeichen vor dem Fragezeichen`);
        if (a.length < 180) mau.push(`${chave}: Antwort nur ${a.length} Zeichen`);
        if (/\{\w+\}/.test(a) || /\{\w+\}/.test(q)) mau.push(`${chave}: offene Fuge`);
        if (!a.includes("Vilateste")) mau.push(`${chave}: Ortsname fehlt in der Antwort`);
      }
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
    const a = brCityFaq("pt", { countryCode: "BR", name: "São Paulo", slug: "sao-paulo" })[0].a;
    expect(a).toContain("INMET");
    expect(a).toContain("amarelo");
    // …und NICHT den portugiesischen Dienst, der hier nichts zu sagen hat.
    expect(a).not.toContain("IPMA");
  });

  it("gibt keinen zwei Orten dieselbe Antwort, mit MASKIERTEM Ortsnamen", () => {
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const chave of CHAVES) {
      for (const { a } of brCityFaq("pt", lugarDe(chave), "X")) {
        const antes = visto.get(a);
        if (antes) duplo.push(`${chave} wiederholt ${antes}`);
        else visto.set(a, chave);
      }
    }
    expect(duplo.slice(0, 10).join("\n"), `${duplo.length} gleiche Antworten`).toBe("");
  });

  it("erklaert den Fluss dort, wo das Wasser ein Fluss ist", () => {
    // Manaus lebt vom Rio Negro, dessen Pegel im Jahresgang um mehr als zehn Meter schwankt.
    // Die Frage nach der «Wassertemperatur zum Baden» waere dort die falsche Frage.
    const manaus = brCityFaq("pt", { countryCode: "BR", name: "Manaus", slug: "manaus" });
    expect(manaus.some((x) => /rio/.test(x.q))).toBe(true);
    expect(manaus.some((x) => /água do mar/.test(x.q))).toBe(false);
    const salvador = brCityFaq("pt", { countryCode: "BR", name: "Salvador", slug: "salvador" });
    expect(salvador.some((x) => /água do mar/.test(x.q))).toBe(true);
  });
});

describe("br-city-copy: erreicht die Tabelle echte Orte?", () => {
  const BR_LISTA = OUTLOOK_CITIES.filter((c) => c.countryCode === "BR");

  it("liest ueberhaupt eine Liste", () => {
    expect(BR_LISTA.length).toBeGreaterThan(150);
  });

  it("fuehrt die groessten Staedte des Landes", () => {
    const top = BR_LISTA.slice().sort((a, b) => b.pop - a.pop).slice(0, 30);
    const falta = top.filter((c) => !BR_CIDADES[`br/${slugify(c.name)}`] && !BR_ALIAS[`br/${slugify(c.name)}`])
      .map((c) => `${c.name} (${c.pop})`);
    expect(falta).toEqual([]);
  });

  it("hat keinen Schluessel, den in der Liste ein ANDERER Name belegt", () => {
    const daLista = new Set(BR_LISTA.map((c) => slugify(c.name)));
    const confirmadas = CHAVES.map((k) => k.slice(3)).filter((s) => daLista.has(s));
    // RATSCHE, und sie kann hier NICHT mit der Tabelle mitwachsen: OUTLOOK_CITIES fuehrt nur
    // die 200 groessten je Land, waehrend die dritte Charge ihren Arbeitsvorrat aus der
    // SITEMAP der Produktion gezogen hat (1.648 brasilianische Stadt-URLs). Diese Liste kann
    // also hoechstens rund 194 Schluessel bestaetigen, und der Rest wurde am 07.10.2026
    // einzeln gegen die Live-Sitemap geprueft — 180 von 182 waren darin, die zwei anderen
    // (`mossoro-oeste`, erfunden, und `santa-barbara-d-oeste`, falsch geschrieben) sind
    // korrigiert worden. Die Zahl hier darf steigen und nicht fallen.
    expect(confirmadas.length, `nur ${confirmadas.length} von ${CHAVES.length} bestaetigt`)
      .toBeGreaterThanOrEqual(190);
  });
});
