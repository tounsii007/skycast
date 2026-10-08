// WÄCHTER für die Schicht der uebrigen portugiesischsprachigen Laender (07.10.2026).
//
// Diese Schicht hat eine Eigenschaft, die die beiden Schwestern nicht haben: sie bedient SECHS
// Laender aus EINER Tabelle. Der Schluessel traegt deshalb das Laenderkuerzel, und das ist
// hier keine Formalie — `santa-maria` ist eine Insel des Sal UND eine Stadt in Rio Grande do
// Sul, `santo-antonio` liegt auf Príncipe UND auf Madeira, `porto-alegre` im Sueden Brasiliens
// UND im Sueden von São Tomé, `benfica` in Lissabon UND in Luanda, `ribeira-grande` auf Santo
// Antão UND auf den Azoren. Ohne das Praefix waere jedes dieser Paare eine falsche Aussage
// ueber das andere.
//
// DIE DREI SCHICHTEN MUESSEN SICH LUECKENLOS UND UEBERSCHNEIDUNGSFREI TEILEN: PT, BR und die
// sechs hier sind zusammen genau die Tabelle `pt` aus lib/seo/lang-country. Der Test prueft
// beides — dass keine Stadt zwei Absaetze bekommt und dass kein lusophones Land ohne Schicht
// bleibt.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { slugify } from "@/lib/slug";
import { OUTLOOK_CITIES } from "@/lib/outlook-cities";
import { countriesOfLang } from "./lang-country";
import {
  LUSO_CC,
  LUSO_CIDADES,
  CLIMA_LUSO_NOME,
  CLIMA_LUSO_MEC,
  CLIMA_LUSO_MEC_2,
  PAIS_CHAVES,
  divEm,
  divDe,
  ehPaginaLuso,
  lusoCidadeFactos,
  paisEm,
} from "./lusofonia-city-facts";
import {
  LUSO_CITY_VIEWS,
  LUSO_CITY_GABARITOS,
  lusoCityCopy,
  lusoCityFaq,
  lusoGabarito,
} from "./lusofonia-city-copy";
import { ptCityCopy } from "./pt-city-copy";
import { brCityCopy } from "./br-city-copy";

const CHAVES = Object.keys(LUSO_CIDADES);

function lugarDe(chave: string) {
  const [cc, slug] = chave.split("/");
  return { name: slug, slug, countryCode: cc.toUpperCase() };
}

describe("lusofonia: das Tor", () => {
  it("greift nur auf Portugiesisch und nur in den sechs Laendern", () => {
    for (const lang of ["en", "de", "fr", "es"]) {
      expect(lusoCityCopy("air", lang, { countryCode: "AO", name: "Luanda", slug: "luanda" })).toBeUndefined();
    }
    for (const cc of ["PT", "BR", "ES", "FR", "ZA", "ID"]) {
      expect(ehPaginaLuso("pt", cc), cc).toBe(false);
    }
    for (const cc of ["AO", "MZ", "CV", "GW", "ST", "TL"]) expect(ehPaginaLuso("pt", cc), cc).toBe(true);
    expect(lusoCityCopy("air", "pt", { countryCode: "AO", name: "Luanda", slug: "luanda" })).toBeTruthy();
  });

  it("teilt die Lusofonie mit den beiden Schwesterschichten LUECKENLOS und ueberschneidungsfrei", () => {
    // Die Vereinigung der drei Tore muss die Sprachtabelle sein — sonst bekommt ein Land
    // entweder gar keinen Absatz oder den eines anderen.
    const daTabela = new Set(countriesOfLang("pt"));
    const cobertos = new Set(["PT", "BR", ...LUSO_CC]);
    expect([...daTabela].filter((cc) => !cobertos.has(cc)), "Land ohne Schicht").toEqual([]);
    expect([...cobertos].filter((cc) => !daTabela.has(cc)), "Schicht ohne Land").toEqual([]);
    // Und keine Ueberschneidung: Luanda bekommt NUR den lusofonen Absatz.
    const luanda = { countryCode: "AO", name: "Luanda", slug: "luanda" };
    expect(lusoCityCopy("weather", "pt", luanda)).toBeTruthy();
    expect(ptCityCopy("weather", "pt", luanda)).toBeUndefined();
    expect(brCityCopy("weather", "pt", luanda)).toBeUndefined();
  });

  it("haelt die gleichnamigen Orte der verschiedenen Laender auseinander", () => {
    // Genau die Paare, derentwegen der Schluessel das Laenderkuerzel traegt.
    const pares: Array<[string, string, string]> = [
      ["santa-maria", "CV", "BR"],
      ["santo-antonio", "ST", "PT"],
      ["porto-alegre", "ST", "BR"],
      ["ribeira-grande", "CV", "PT"],
    ];
    for (const [slug, lusoCc, outro] of pares) {
      expect(lusoCidadeFactos({ countryCode: lusoCc, name: slug, slug }), `${slug}/${lusoCc}`).toBeTruthy();
      expect(lusoCidadeFactos({ countryCode: outro, name: slug, slug }), `${slug}/${outro}`).toBeUndefined();
    }
  });

  it("bedient keinen verdeckten Namensvetter", () => {
    expect(lusoCidadeFactos({ countryCode: "AO", name: "luanda", slug: "luanda", shadowed: true })).toBeUndefined();
  });
});

describe("lusofonia: die Faktentabelle", () => {
  it("fuehrt jeden Schluessel als <cc>/<slug> mit einem Code aus LUSO_CC", () => {
    const mau: string[] = [];
    for (const chave of CHAVES) {
      if (chave !== chave.toLowerCase()) mau.push(`${chave}: nicht klein`);
      const [cc, slug] = chave.split("/");
      if (!LUSO_CC.has(cc.toUpperCase())) mau.push(`${chave}: ${cc} nicht in LUSO_CC`);
      if (slugify(slug) !== slug) mau.push(`${chave}: slugify ergibt "${slugify(slug)}"`);
      // …und das Praefix muss zum `pais`-Feld der Zeile passen, sonst zeigt der Schluessel in
      // ein Land und der Satz spricht ueber ein anderes.
      if (cc.toUpperCase() !== LUSO_CIDADES[chave].pais) mau.push(`${chave}: Praefix != pais`);
    }
    expect(mau).toEqual([]);
    expect(CHAVES.length).toBeGreaterThan(200);
  });

  it("hat keinen Schluessel, den der Quelltext anders zaehlt als die Laufzeit", () => {
    const fonte = readFileSync(join(__dirname, "lusofonia-city-facts.ts"), "utf8");
    const noTexto = fonte.match(/"(?:ao|mz|cv|gw|st|tl)\/[a-z0-9-]+":/g)?.length ?? 0;
    expect(noTexto).toBe(CHAVES.length);
  });

  it("gibt jeder Zeile ein Land, eine Division und einen Klimatext", () => {
    const falta: string[] = [];
    for (const [chave, f] of Object.entries(LUSO_CIDADES)) {
      if (!paisEm(f.pais)) falta.push(`${chave}: Land "${f.pais}" fehlt in PAIS_EM`);
      if (!f.div || f.div.length < 3) falta.push(`${chave}: div fehlt`);
      if (!CLIMA_LUSO_NOME[f.clima] || !CLIMA_LUSO_MEC[f.clima] || !CLIMA_LUSO_MEC_2[f.clima]) {
        falta.push(`${chave}: Klimatyp ohne Text`);
      }
      if (!f.enq || f.enq.length < 15) falta.push(`${chave}: enq fehlt oder zu kurz`);
      if (/[.!?]/.test(f.enq)) falta.push(`${chave}: enq mit Satzzeichen`);
      if (f.enq[0] !== f.enq[0].toLowerCase()) falta.push(`${chave}: enq beginnt gross`);
      if (f.fenomeno && !/^(o|a|os|as) /.test(f.fenomeno)) falta.push(`${chave}: fenomeno ohne Artikel`);
      // Das Genericum entscheidet die Praeposition — «no município», «na província».
      const em = divEm(f);
      if (f.divTipo === "município" ? !em.startsWith("no ") : !em.startsWith("na ")) {
        falta.push(`${chave}: falsche Praeposition in "${em}"`);
      }
      if (!divDe(f).includes(f.div)) falta.push(`${chave}: divDe ohne den Namen`);
    }
    expect(falta).toEqual([]);
    expect(PAIS_CHAVES.length).toBe(6);
  });

  it("gibt keinen zwei Orten dasselbe enq", () => {
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const [chave, f] of Object.entries(LUSO_CIDADES)) {
      const antes = visto.get(f.enq);
      if (antes) duplo.push(`${chave} wiederholt ${antes}`);
      else visto.set(f.enq, chave);
    }
    expect(duplo).toEqual([]);
  });

  it("deckt alle sechs Laender wirklich ab", () => {
    // Eine Schicht, die fuenf Laender bedient und das sechste vergisst, ist gruen und falsch.
    const porPais = new Map<string, number>();
    for (const f of Object.values(LUSO_CIDADES)) porPais.set(f.pais, (porPais.get(f.pais) ?? 0) + 1);
    for (const cc of LUSO_CC) {
      expect(porPais.get(cc) ?? 0, `${cc} hat keine Zeile`).toBeGreaterThan(5);
    }
  });
});

describe("lusofonia: die Sprachregeln", () => {
  const TODOS = Object.entries(LUSO_CITY_GABARITOS).flatMap(([vista, pool]) =>
    [...pool.base, ...(pool.fenomeno ?? [])].map((t) => [vista, t] as const),
  );

  it("liest ueberhaupt Gabarits", () => {
    expect(TODOS.length).toBeGreaterThan(50);
    expect(LUSO_CITY_VIEWS.length).toBe(20);
  });

  it("traegt {enq} in JEDEM Gabarit und {mecanica} hinter einer Subordinierung", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (!t.includes("{enq}")) mau.push(`${vista}: ohne {enq}`);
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
    for (const [vista, pool] of Object.entries(LUSO_CITY_GABARITOS)) {
      for (const t of pool.base) if (t.includes("{fenomeno}")) mau.push(`${vista}: {fenomeno} im base-Pool`);
    }
    expect(mau).toEqual([]);
  });

  it("benutzt nie den nackten Ortsnamen als Subjekt und faengt nur mit {oCity} an", () => {
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      if (/\{city\}/.test(t)) mau.push(`${vista}: nackte {city}-Fuge`);
      const m = t.match(new RegExp("^\\{(\\w+)\\}"));
      if (m && m[1] !== "oCity") mau.push(`${vista}: faengt mit {${m[1]}} an`);
      for (const dep of t.match(new RegExp("\\.\\s+\\{(\\w+)\\}", "g")) ?? []) {
        if (!dep.includes("{oCity}")) mau.push(`${vista}: ${dep.trim()} hinter einem Punkt`);
      }
    }
    expect(mau).toEqual([]);
  });

  it("schreibt Portugiesisch und kein Fremdwort aus einer Schwesterschicht", () => {
    // Beim Schreiben von sechs Laendern hintereinander rutscht leicht ein Wort aus der
    // franzoesischen oder der brasilianischen Schicht durch; dieser Test faengt genau das.
    const ESTRANHO = /\b(creux|pancadas|veranico|friagem|nortada|distrito de|estado de)\b/i;
    const mau: string[] = [];
    for (const [vista, t] of TODOS) {
      const m = t.match(ESTRANHO);
      if (m) mau.push(`${vista}: "${m[0]}"`);
    }
    expect(mau).toEqual([]);
  });
});

describe("lusofonia: der gerenderte Satz", () => {
  const SAIDA: Array<[string, string, string]> = [];
  for (const chave of CHAVES) {
    const f = LUSO_CIDADES[chave];
    for (const vista of LUSO_CITY_VIEWS) {
      const s = lusoGabarito(vista, "Vilateste", f, `${chave}|${vista}`);
      if (s) SAIDA.push([chave, vista, s]);
    }
  }

  it("rendert jede Ansicht fuer jeden Ort", () => {
    // A vista do mar e a UNICA que nao sai em todo o lado: existe so a beira-mar. Por isso a
    // conta leva uma parcela propria — uma soma redonda esconderia o portao em vez de o provar.
    const costeiras = CHAVES.filter((c) => LUSO_CIDADES[c].agua === "mar");
    expect(costeiras.length, "fichas de beira-mar").toBe(55);
    expect(SAIDA.filter(([, v]) => v === "surf").length, "a vista do mar saiu fora da costa")
      .toBe(costeiras.length);
    expect(SAIDA.length).toBe(CHAVES.length * (LUSO_CITY_VIEWS.length - 1) + costeiras.length);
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

  it("gibt keinen zwei Orten in derselben Ansicht denselben Satz", () => {
    const duplo: string[] = [];
    for (const vista of LUSO_CITY_VIEWS) {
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
      const f = LUSO_CIDADES[chave];
      const textos = SAIDA.filter(([c]) => c === chave).map(([, , s]) => s);
      const a = textos.filter((s) => s.includes(CLIMA_LUSO_MEC[f.clima])).length;
      const b = textos.filter((s) => s.includes(CLIMA_LUSO_MEC_2[f.clima])).length;
      if (a + b >= 4 && (a === 0 || b === 0)) unilateral.push(`${chave}: ${a}x / ${b}x`);
    }
    expect(unilateral).toEqual([]);
  });
});

describe("lusofonia: die FAQ", () => {
  it("stellt Fenomen- und Wasserfrage nur dort, wo die Zeile sie traegt", () => {
    const mau: string[] = [];
    for (const [chave, f] of Object.entries(LUSO_CIDADES)) {
      const faq = lusoCityFaq("pt", lugarDe(chave));
      const esperado = 1 + (f.fenomeno ? 1 : 0) + (f.agua ? 1 : 0);
      if (faq.length !== esperado) mau.push(`${chave}: ${faq.length} statt ${esperado}`);
      if (f.agua === "rio" && faq.some((x) => /água do mar/.test(x.q))) mau.push(`${chave}: Meerfrage am Fluss`);
      if (f.agua === "mar" && faq.some((x) => /rio .* sobe/.test(x.q))) mau.push(`${chave}: Flussfrage am Meer`);
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
  });

  it("schreibt vollstaendige Antworten ohne offene Fuge", () => {
    const mau: string[] = [];
    for (const chave of CHAVES) {
      for (const { q, a } of lusoCityFaq("pt", lugarDe(chave), "Vilateste")) {
        if (!q.endsWith("?")) mau.push(`${chave}: Frage ohne Fragezeichen`);
        if (a.length < 180) mau.push(`${chave}: Antwort nur ${a.length} Zeichen`);
        if (/\{\w+\}/.test(a) || /\{\w+\}/.test(q)) mau.push(`${chave}: offene Fuge`);
        if (!a.includes("Vilateste")) mau.push(`${chave}: Ortsname fehlt`);
      }
    }
    expect(mau.slice(0, 15).join("\n")).toBe("");
  });

  it("gibt keinen zwei Orten dieselbe Antwort, mit MASKIERTEM Ortsnamen", () => {
    const visto = new Map<string, string>();
    const duplo: string[] = [];
    for (const chave of CHAVES) {
      for (const { a } of lusoCityFaq("pt", lugarDe(chave), "X")) {
        const antes = visto.get(a);
        if (antes) duplo.push(`${chave} wiederholt ${antes}`);
        else visto.set(a, chave);
      }
    }
    expect(duplo.slice(0, 10).join("\n"), `${duplo.length} gleiche Antworten`).toBe("");
  });

  it("nennt die vier Jahreszeiten mit Eigennamen dort, wo sie hingehoeren", () => {
    const temFenomeno = (cc: string, slug: string, palavra: string) => {
      const faq = lusoCityFaq("pt", { countryCode: cc, name: slug, slug });
      expect(faq.some((x) => x.q.includes(palavra)), `${cc}/${slug}: ${palavra}`).toBe(true);
    };
    temFenomeno("AO", "luanda", "cacimbo");
    temFenomeno("MZ", "beira", "época ciclónica");
    temFenomeno("CV", "praia", "bruma seca");
    temFenomeno("ST", "sao-tome", "gravana");
  });
});

describe("lusofonia: erreicht die Tabelle echte Orte?", () => {
  it("bestaetigt die Schluessel gegen die Ortsliste des Repos", () => {
    const porCc = new Map<string, Set<string>>();
    for (const c of OUTLOOK_CITIES) {
      if (!LUSO_CC.has(c.countryCode)) continue;
      const s = porCc.get(c.countryCode) ?? new Set<string>();
      s.add(slugify(c.name));
      porCc.set(c.countryCode, s);
    }
    const confirmadas = CHAVES.filter((k) => {
      const [cc, slug] = k.split("/");
      return porCc.get(cc.toUpperCase())?.has(slug) ?? false;
    });
    // RATSCHE: darf steigen, nicht fallen.
    expect(confirmadas.length, `nur ${confirmadas.length} von ${CHAVES.length} bestaetigt`)
      .toBeGreaterThanOrEqual(85);
  });
});
