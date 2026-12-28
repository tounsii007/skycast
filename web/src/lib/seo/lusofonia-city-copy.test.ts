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
  lusoCityTitle,
  lusoGabarito,
} from "./lusofonia-city-copy";
import { ptCityCopy, ptCityTitle } from "./pt-city-copy";
import { brCityCopy, brCityTitle } from "./br-city-copy";
import { TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";
import { comPrep } from "./pt-city-facts";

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
      // Seit 09.10.2026 zwei gemessene Fragen mehr, und BEIDE gegated: die Regenfrage auf die
      // zwei Maerkte, in denen «chuva <ort> hoje» gemessen wurde (AO und MZ), die Frage nach
      // dem Institut auf das einzige, dessen Institut in der Messung auftauchte (AO).
      const esperado =
        1 +
        (f.pais === "AO" || f.pais === "MZ" ? 1 : 0) +
        (f.pais === "AO" ? 1 : 0) +
        (f.fenomeno ? 1 : 0) +
        (f.agua ? 1 : 0);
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

describe("lusofonia: die zwei gemessenen FAQ-Fragen", () => {
  it("stellt die Regenfrage in Angola und Mocambique und SONST NICHT", () => {
    // «Chuva em Benguela hoje» und «Chuva nampula hoje» stehen in den verwandten Suchen der
    // zwei gemessenen SERP (08.10.2026). Die anderen vier Laender wurden NICHT gemessen, und
    // eine Frage, die ueberall steht, belegt nicht, dass sie irgendwo gemessen wurde.
    const comChuva = CHAVES.filter((c) =>
      lusoCityFaq("pt", lugarDe(c)).some((x) => /época das chuvas/.test(x.q)),
    );
    const paises = new Set(comChuva.map((c) => LUSO_CIDADES[c].pais));
    expect([...paises].sort()).toEqual(["AO", "MZ"]);
    expect(comChuva.length).toBe(CHAVES.filter((c) => ["AO", "MZ"].includes(LUSO_CIDADES[c].pais)).length);
    // Und die Antwort nennt KEINE Zahl, die sich zwischen zwei Robotbesuchen aendert: sie
    // spricht von der Jahreszeit, nicht vom heutigen Wert.
    for (const c of comChuva.slice(0, 20)) {
      const a = lusoCityFaq("pt", lugarDe(c)).find((x) => /época das chuvas/.test(x.q))!.a;
      expect(a, c).not.toMatch(/\d+\s?(mm|graus|%)/);
    }
  });

  it("nennt das INAMET nur in Angola, und als Provinz-Institut", () => {
    // Das INAMET war in der Messung der ERSTE organische Treffer fuer «tempo em benguela» und
    // beschriftet nach Provinz. Moçambique hatte in denselben zehn Treffern KEIN einheimisches
    // Institut — ihm eines zu erfinden waere schlimmer, als die Frage weglassen.
    const comInamet = CHAVES.filter((c) =>
      lusoCityFaq("pt", lugarDe(c)).some((x) => x.a.includes("INAMET")),
    );
    expect(new Set(comInamet.map((c) => LUSO_CIDADES[c].pais)).size).toBe(1);
    expect(LUSO_CIDADES[comInamet[0]].pais).toBe("AO");
    expect(comInamet.length).toBe(CHAVES.filter((c) => LUSO_CIDADES[c].pais === "AO").length);
    const a = lusoCityFaq("pt", lugarDe("ao/benguela"))!.find((x) => x.a.includes("INAMET"))!.a;
    expect(a).toContain("por província");
    expect(a).toContain("província de Benguela");
  });
});

describe("lusofonia: der Titel", () => {
  const LUANDA = { countryCode: "AO", name: "Luanda", slug: "luanda" };

  it("greift nur auf Portugiesisch und nur in den sechs Laendern", () => {
    for (const lang of ["en", "de", "fr", "es", "it", "nl"]) {
      expect(lusoCityTitle("Luanda", lang, LUANDA), lang).toBeUndefined();
    }
    for (const cc of ["PT", "BR", "ES", "FR", "ZA", "ID", "TL_"]) {
      expect(lusoCityTitle("Luanda", "pt", { countryCode: cc, name: "Luanda", slug: "luanda" }), cc)
        .toBeUndefined();
    }
    // Und in allen sechs greift er wirklich — eine Schicht, die fuenf Laender titelt und das
    // sechste vergisst, ist gruen und falsch.
    for (const cc of ["AO", "MZ", "CV", "GW", "ST", "TL"]) {
      const chave = CHAVES.find((c) => LUSO_CIDADES[c].pais === cc)!;
      expect(lusoCityTitle(chave.slice(3), "pt", lugarDe(chave)), cc).toBeTruthy();
    }
    // Ein Ort ohne Zeile bekommt keinen Titel: die Zahl 14 ist eine Aussage ueber DIESE Tabelle.
    expect(lusoCityTitle("Xanadu", "pt", { countryCode: "AO", name: "Xanadu", slug: "xanadu" }))
      .toBeUndefined();
  });

  it("ueberschneidet sich mit keiner der beiden Schwesterschichten", () => {
    // Dieselbe Zusage wie beim Absatz, eine Etage hoeher: zwei Titelschichten, die beide
    // feuern, waeren ein stiller Vorrangstreit in der Kette der Route.
    expect(ptCityTitle("Luanda", "pt", LUANDA)).toBeUndefined();
    expect(brCityTitle("Luanda", "pt", LUANDA)).toBeUndefined();
    expect(lusoCityTitle("Lisboa", "pt", { countryCode: "PT", name: "Lisboa", slug: "lisboa" }))
      .toBeUndefined();
    expect(lusoCityTitle("Salvador", "pt", { countryCode: "BR", name: "Salvador", slug: "salvador" }))
      .toBeUndefined();
  });

  it("traegt amanhã, hoje und die GEMESSENE Zahl — 14, nicht 16 und nicht 15", () => {
    const t = lusoCityTitle("Benguela", "pt", { countryCode: "AO", name: "Benguela", slug: "benguela" })!;
    expect(t).toBe("Tempo em Benguela hoje e amanhã — 14 dias");
    // 16 ist die deutsche Gewohnheit aus der gemeinsamen Vorlage — und genau die Zahl, die
    // diese sechs Laender bis heute trugen. 15 ist die brasilianische und hier ebenso falsch.
    expect(t).not.toContain("16 dias");
    expect(t).not.toContain("15 dias");
    // Die Cauda ist EIN Stueck, damit der Deckel sie nie halbiert.
    expect(t.split("—")[1].trim()).toBe("14 dias");
  });

  it("stellt amanhã VOR das Trennzeichen, damit der Deckel es nie abschneidet", () => {
    for (const chave of CHAVES) {
      const t = lusoCityTitle(chave.slice(3), "pt", lugarDe(chave));
      if (t === undefined) continue;
      if (t.includes("amanhã") && t.includes("—")) {
        expect(t.indexOf("amanhã"), chave).toBeLessThan(t.indexOf("—"));
      }
      // Und der Ortsname bleibt immer drin — er ist das, was diese Seite identifiziert.
      expect(t, chave).toContain(chave.slice(3));
    }
  });

  it("bleibt fuer JEDEN der Schluessel im Budget", () => {
    // SONDENVORBEHALT, derselbe wie beim brasilianischen Zwilling: hier steht der SLUG als
    // Etikett, die Seite zeigt den NAMEN. Fuer diese Tabelle sind die beiden gleich breit —
    // ausser bei «ao/ndalatando» (N'dalatando) und «ao/nzeto» (N'zeto), die je EIN Zeichen
    // breiter sind als ihr Slug, und beide liegen zwanzig Zeichen unter dem Budget.
    expect(CHAVES.length).toBe(208);
    for (const chave of CHAVES) {
      const t = lusoCityTitle(chave.slice(3), "pt", lugarDe(chave));
      if (t === undefined) continue;
      expect(titleWidth(t), `${chave}: "${t}"`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    }
  });

  it("die fuenf Degraus am nackten Namen, NACHGEZAEHLT — und jede runde Null mit ihrer Begruendung", () => {
    // Eine runde Null waere hier ein Selbstbefund, deshalb steht neben jeder leeren Liste die
    // gemessene Zahl, aus der sie folgt. Breiteste Kopfzeile des ganzen Korpus: 26 gegen 49.
    const cabecas = CHAVES.map((c) => ({
      chave: c,
      w: titleWidth(`Tempo ${comPrep("em", c.slice(3), LUSO_CIDADES[c].art)}`),
    })).sort((a, b) => b.w - a.w);
    expect(cabecas[0].chave).toBe("mz/mocimboa-da-praia");
    expect(cabecas[0].w).toBe(26);

    const t = (c: string) => lusoCityTitle(c.slice(3), "pt", lugarDe(c));
    // 5. Degrau — abdanken. LEER, weil 26 unter 49 liegt.
    expect(CHAVES.filter((c) => t(c) === undefined)).toEqual([]);
    // 4. Degrau — «amanhã» verlieren. LEER, weil 26 + 7 unter 49 liegt.
    expect(CHAVES.filter((c) => !t(c)!.includes("amanhã"))).toEqual([]);
    // 3. Degrau — die Cauda verlieren. LEER, weil 26 + 17 unter 49 liegt.
    expect(CHAVES.filter((c) => !t(c)!.includes("14 dias"))).toEqual([]);
    // 2. Degrau — «hoje e» verlieren. GENAU EINER, und das ist die ganze Pointe der
    // Reihenfolge: er behaelt «amanhã» UND den gemessenen Horizont und gibt das schwaechste
    // der drei Woerter her. Nach Position statt nach Messung gekuerzt haette er das
    // umgekehrte verloren — «14 dias», wofuer diese Passage ueberhaupt da ist.
    const semHoje = CHAVES.filter((c) => !t(c)!.includes("hoje e amanhã"));
    expect(semHoje).toEqual(["mz/mocimboa-da-praia"]);
    expect(t("mz/mocimboa-da-praia")).toBe("Tempo em mocimboa-da-praia amanhã — 14 dias");
    expect(titleWidth("Tempo em mocimboa-da-praia hoje e amanhã — 14 dias")).toBe(50);
    expect(titleWidth(t("mz/mocimboa-da-praia")!)).toBe(43);
  });

  it("und mit dem desambiguierten Etikett, wo die Schicht ueberhaupt kuerzen muss", () => {
    // Die Route uebergibt nicht den nackten Namen, sondern cityLabelWithRegion — und bei den
    // Namensvettern dieser Tabelle («benfica» in Luanda und in Lissabon, «ribeira-grande» auf
    // Santo Antão und auf den Azoren) haengt sie die Region in Klammern an. DAS ist der Fall,
    // in dem diese Schicht wirklich kuerzt. Hier stehen Zahlen statt einer Namensmauer: eine
    // 114 Zeilen lange Liste hypothetischer Etiketten liest niemand nach.
    const comRegiao = (c: string) =>
      lusoCityTitle(`${c.slice(3)} (${LUSO_CIDADES[c].div})`, "pt", lugarDe(c));
    expect(CHAVES.filter((c) => comRegiao(c) === undefined), "abdanken").toEqual([]);
    expect(CHAVES.filter((c) => !comRegiao(c)!.includes("amanhã")), "ohne amanhã").toEqual([]);
    expect(CHAVES.filter((c) => !comRegiao(c)!.includes("hoje e amanhã")).length, "ohne hoje e").toBe(114);
    // Die dreizehn, die bis zum 3. Degrau gehen — die Cauda faellt, «amanhã» bleibt. Diese
    // Liste steht ausgeschrieben, weil sie die tiefste Stufe ist, die dieser Korpus erreicht.
    expect(CHAVES.filter((c) => !comRegiao(c)!.includes("14 dias")).sort()).toEqual([
      "ao/cuango-luzamba", "ao/menongue", "ao/ndalatando", "ao/porto-amboim",
      "cv/ponta-do-sol", "cv/porto-novo", "cv/ribeira-grande",
      "gw/reino-de-antula", "gw/reino-de-bandim",
      "mz/mocimboa-da-praia", "mz/montepuez",
      "st/ribeira-afonso", "st/santo-antonio",
    ]);
    // Und keiner von allen 208 wird dabei breit, und keiner verliert die Region, die ihn von
    // seinem Namensvetter im Nachbarland unterscheidet.
    for (const c of CHAVES) {
      const titulo = comRegiao(c)!;
      expect(titleWidth(titulo), c).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(titulo, c).toContain(`(${LUSO_CIDADES[c].div})`);
      if (titulo.includes("—")) expect(titulo.indexOf("amanhã"), c).toBeLessThan(titulo.indexOf("—"));
    }
  });

  it("die zwei untersten Degraus feuern wirklich — mit ERFUNDENEN, langen Etiketten", () => {
    // Diese Tabelle hat keinen Ort, der sie ausloest, und eine Zusage ueber einen Zweig, den
    // nichts betritt, ist keine Zusage. Die Etiketten hier sind deshalb ERFUNDEN und als
    // solche benannt: der Rueckfallzweig der Route nimmt den Namen vom Geokodierer, und von
    // dort kann ein Name kommen, der breiter ist als das ganze Budget — so wurde der
    // brasilianische Fall gefunden (br/setor-complementar-de-industria-e-abastecimento).
    const inventado = (nome: string) =>
      lusoCityTitle(nome, "pt", { countryCode: "AO", name: "Luanda", slug: "luanda" });

    // 3. Degrau: die Cauda faellt, «amanhã» bleibt. 30 Zeichen Name -> Kopf 39, + 7 = 46,
    // + 17 = 56.
    const nome30 = "Bairro do Cazenga Sul Nascente";
    expect(titleWidth(`Tempo em ${nome30}`)).toBe(39);
    expect(inventado(nome30)).toBe(`Tempo em ${nome30} amanhã`);

    // 4. Degrau: auch «amanhã» passt nicht mehr. 35 Zeichen -> Kopf 44, + 7 = 51.
    const nome35 = "Bairro Popular do Cazenga Sul Leste";
    expect(titleWidth(`Tempo em ${nome35}`)).toBe(44);
    const t4 = inventado(nome35)!;
    expect(t4).toBe(`Tempo em ${nome35}`);
    expect(t4).not.toContain("amanhã");
    expect(titleWidth(t4)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);

    // 5. Degrau: der Kopf allein liegt ueber dem Budget -> die Schicht dankt ab und die Seite
    // nimmt die gemeinsame Vorlage, die eine Cauda hat, an der der Deckel greift.
    const nome45 = "Bairro Popular do Cazenga Sul Leste Alto Novo";
    expect(titleWidth(`Tempo em ${nome45}`)).toBe(54);
    expect(inventado(nome45)).toBeUndefined();
  });

  it("verschmilzt die Praeposition mit dem Ortsnamen", () => {
    // «Tempo em Beira» verraet einem portugiesischen Leser in der ersten Zeile, dass der Text
    // uebersetzt ist. Der Artikel kommt aus der Ficha, nicht aus der Schreibweise.
    const tit = (chave: string, nome: string) => lusoCityTitle(nome, "pt", lugarDe(chave));
    expect(tit("mz/beira", "Beira")).toContain("Tempo na Beira");
    expect(tit("mz/beira", "Beira")).not.toContain("Tempo em Beira");
    expect(tit("cv/praia", "Praia")).toContain("Tempo na Praia");
    expect(tit("ao/luanda", "Luanda")).toContain("Tempo em Luanda");
    expect(tit("st/porto-alegre", "Porto Alegre")).toContain("Tempo no Porto Alegre");
    expect(tit("st/neves", "Neves")).toContain("Tempo nas Neves");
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
