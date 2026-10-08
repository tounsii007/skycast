import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ES_COMUNIDADES,
  ES_COMUNIDAD_PLANTILLAS,
  esPaginaComunidad,
  esRegionCopy,
  regDe,
  regEn,
} from "./es-region-copy";
import { ps } from "./i18n-seo-pages";

/**
 * ── EL GUARDIÁN DE LA CAPA DE COMUNIDADES ────────────────────────────────────────────────────
 *
 * Mide el PÁRRAFO RENDERIZADO, no la plantilla. Un guardián que solo lee la tabla deja pasar
 * exactamente los dos fallos que importan: un hueco sin rellenar y dos comunidades que acaban
 * diciendo lo mismo porque comparten plantilla.
 *
 * Y mide la puerta con casos NEGATIVOS. El español es oficial en veintiún países, y «Galicia»
 * es además una comarca de Costa Rica y «Córdoba» una provincia argentina: un párrafo sobre la
 * serra do Xistral servido fuera de España no es una torpeza de estilo, es un error de hecho.
 */

/** Los trece slugs que sirven un RegionHub, con el nombre que la página muestra de verdad.
 *  MEDIDO el 08.10.2026 contra producción (`Cookie: wv_ok=1`), leyendo juntos estado, canónica
 *  y robots: las trece responden 200, con canónica propia y sin noindex. */
const MEDIDO: Readonly<Record<string, string>> = {
  andalusia: "Andalucía",
  aragon: "Aragón",
  asturias: "Asturias",
  "balearic-islands": "Islas Baleares",
  "basque-country": "País Vasco",
  "canary-islands": "Islas Canarias",
  cantabria: "Cantabria",
  "castille-and-leon": "Castilla y León",
  "castille-la-mancha": "Castilla-La Mancha",
  extremadura: "Extremadura",
  galicia: "Galicia",
  "la-rioja": "La Rioja",
  navarre: "Navarra",
};

const SLUGS = Object.keys(MEDIDO);

/** Los veintiún países donde el español es oficial o cooficial. España NO está en la lista:
 *  es la única que debe abrir. */
const HISPANOHABLANTES = [
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "GQ", "GT", "HN",
  "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
];

const palabras = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/\p{Mn}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);

const nGramas = (t: string, n: number) => {
  const w = palabras(t);
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
};

const compartido = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let g = 0;
  for (const s of a) if (b.has(s)) g++;
  return g / Math.min(a.size, b.size);
};

/** Cada comunidad con su párrafo ya renderizado — la única cosa que un lector y un robot ven. */
const RENDERIZADO = SLUGS.map((slug) => {
  const s = esRegionCopy(slug, "es", "ES", MEDIDO[slug]);
  if (!s) throw new Error(`sin párrafo: ${slug}`);
  return { slug, nombre: MEDIDO[slug], f: ES_COMUNIDADES[slug], s };
});

describe("es-region-copy: la puerta", () => {
  it("abre para el español de España y para nada más", () => {
    expect(esPaginaComunidad("es", "ES")).toBe(true);
    expect(esPaginaComunidad("es", "es")).toBe(true);
    expect(esPaginaComunidad("es", undefined)).toBe(false);
    expect(esPaginaComunidad("en", "ES")).toBe(false);
    expect(esPaginaComunidad("ca", "ES")).toBe(false);
  });

  it("calla en los veinte demás países de lengua española", () => {
    for (const cc of HISPANOHABLANTES) {
      expect(esPaginaComunidad("es", cc), cc).toBe(false);
      // Y la función completa también: un slug válido con país ajeno no debe dar nada.
      for (const slug of SLUGS) {
        expect(esRegionCopy(slug, "es", cc, MEDIDO[slug]), `${slug}/${cc}`).toBeUndefined();
      }
    }
  });

  it("calla en una comunidad española leída en otra lengua", () => {
    for (const lang of ["en", "ca", "fr", "pt", "it", "gl", "eu"]) {
      expect(esRegionCopy("galicia", lang, "ES", "Galicia"), lang).toBeUndefined();
    }
  });

  it("calla si el nombre mostrado no es el de la ficha", () => {
    // Si la base de lugares cambiase el nombre, el párrafo desaparece en vez de nombrar la
    // comunidad de otra manera que el H1 que tiene justo encima.
    expect(esRegionCopy("galicia", "es", "ES", "Galiza")).toBeUndefined();
    expect(esRegionCopy("basque-country", "es", "ES", "Euskadi")).toBeUndefined();
    expect(esRegionCopy("balearic-islands", "es", "ES", "Illes Balears")).toBeUndefined();
  });

  it("calla en un slug sin ficha, y en los cuatro que NO sirven un hub", () => {
    // madrid / murcia / valencia sirven la CIUDAD capital; catalonia sirve un lugar minúsculo
    // con noindex. Una clave para ellos no llegaría a ninguna página — medido el 08.10.2026.
    for (const slug of ["madrid", "murcia", "valencia", "catalonia", "catalunya", "ceuta", "melilla"]) {
      expect(ES_COMUNIDADES[slug], slug).toBeUndefined();
      expect(esRegionCopy(slug, "es", "ES", "X"), slug).toBeUndefined();
    }
  });
});

describe("es-region-copy: la tabla", () => {
  it("lleva exactamente las trece comunidades medidas, y ninguna más", () => {
    expect(Object.keys(ES_COMUNIDADES).sort()).toEqual(SLUGS.slice().sort());
  });

  it("la EJECUCIÓN conoce tantas claves como escribe el CÓDIGO FUENTE", () => {
    // La trampa de la sonda que lee la tabla con una regex: una clave mal escrita desaparece de
    // la ejecución sin que ninguna medida baje. Se cuentan las dos cosas y se comparan.
    const src = readFileSync(join(__dirname, "es-region-copy.ts"), "utf8");
    const bloque = src.slice(src.indexOf("export const ES_COMUNIDADES"));
    const enFuente = (bloque.match(/^ {2}"?[a-z][a-z0-9-]*"?:\s*\{$/gm) || []).length;
    expect(enFuente).toBe(Object.keys(ES_COMUNIDADES).length);
    expect(enFuente).toBe(13);
  });

  it("cada clave es un slug puro, en minúscula y sin acentos", () => {
    for (const k of Object.keys(ES_COMUNIDADES)) {
      expect(k, k).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("la forma con artículo acaba en el nombre mostrado, y la contracción es la del español", () => {
    const mal: string[] = [];
    for (const slug of SLUGS) {
      const f = ES_COMUNIDADES[slug];
      const n = MEDIDO[slug];
      if (!f.art.endsWith(n)) mal.push(`${slug}: art «${f.art}» no acaba en «${n}»`);
      // O es el nombre a secas, o el nombre con su artículo delante. Nada más.
      if (!/^(el |la |los |las )?/.test(f.art) || f.art.replace(/^(el |la |los |las )/, "") !== n)
        mal.push(`${slug}: art «${f.art}» no es el nombre con artículo`);
      if (regEn(f) !== `en ${f.art}`) mal.push(`${slug}: regEn roto`);
      // `de + el = del` es la única contracción, y tiene que estar hecha.
      if (f.art.startsWith("el ")) {
        if (regDe(f) !== `del ${f.art.slice(3)}`) mal.push(`${slug}: falta la contracción del`);
      } else if (regDe(f) !== `de ${f.art}`) mal.push(`${slug}: regDe roto`);
      // Y nunca «de el».
      if (/\bde el\b/.test(regDe(f))) mal.push(`${slug}: «de el» sin contraer`);
    }
    expect(mal).toEqual([]);
    // Las tres que llevan artículo de verdad, por si alguien las «simplifica».
    expect(ES_COMUNIDADES["basque-country"].art).toBe("el País Vasco");
    expect(regDe(ES_COMUNIDADES["basque-country"])).toBe("del País Vasco");
    expect(regEn(ES_COMUNIDADES["balearic-islands"])).toBe("en las Islas Baleares");
  });

  it("las dos frases propias son oraciones, únicas, y no nombran su propia comunidad", () => {
    const mal: string[] = [];
    const vistas = new Map<string, string>();
    for (const slug of SLUGS) {
      const f = ES_COMUNIDADES[slug];
      for (const [campo, valor] of [["dispersion", f.dispersion], ["segundo", f.segundo]] as const) {
        if (valor.length < 90) mal.push(`${slug}: ${campo} solo ${valor.length} caracteres`);
        if (!/^[A-ZÁÉÍÓÚÑÜ]/.test(valor)) mal.push(`${slug}: ${campo} no empieza en mayúscula`);
        if (/[.;:!?]$/.test(valor)) mal.push(`${slug}: ${campo} acaba en signo de puntuación`);
        // Un verbo conjugado: sin él no es una oración, es un grupo de palabras.
        if (!/\b\w+(a|e|an|en|ía|ían|ó|aron|ece|ecen)\b/.test(valor)) mal.push(`${slug}: ${campo} sin verbo`);
        // No nombra su propia comunidad: la plantilla ya la nombra, y repetirla sobra.
        const crudo = valor.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
        const nombre = MEDIDO[slug].normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
        if (crudo.includes(nombre)) mal.push(`${slug}: ${campo} se nombra a sí misma`);
        const antes = vistas.get(valor);
        if (antes) mal.push(`${slug}.${campo} literalmente igual a ${antes}`);
        vistas.set(valor, `${slug}.${campo}`);
      }
      if (f.dispersion === f.segundo) mal.push(`${slug}: las dos frases son la misma`);
    }
    expect(mal).toEqual([]);
    expect(vistas.size).toBe(SLUGS.length * 2);
  });

  it("ninguna frase propia es la REFORMULACIÓN de otra", () => {
    // La igualdad literal no basta, y eso lo enseñó la capa de municipios: al escribir muchas
    // frases se vuelve al mismo armazón sintáctico, y entonces dos cadenas distintas son una
    // sola frase. Se mide el armazón, no la identidad.
    const todas = SLUGS.flatMap((slug) => [
      { id: `${slug}.dispersion`, m: nGramas(ES_COMUNIDADES[slug].dispersion, 4) },
      { id: `${slug}.segundo`, m: nGramas(ES_COMUNIDADES[slug].segundo, 4) },
    ]);
    const UMBRAL = 0.5;
    const pares: Array<{ par: string; parte: number }> = [];
    for (let i = 0; i < todas.length; i++)
      for (let j = i + 1; j < todas.length; j++) {
        const p = compartido(todas[i].m, todas[j].m);
        if (p > 0) pares.push({ par: `${todas[i].id} ~ ${todas[j].id}`, parte: p });
      }
    pares.sort((a, b) => b.parte - a.parte);
    const cima = pares[0] ?? { par: "—", parte: 0 };
    console.log(
      `[es comunidades] ${todas.length} frases | cima ${(cima.parte * 100).toFixed(0)} % (${cima.par}) | ` +
        `por encima de ${UMBRAL * 100} %: ${pares.filter((p) => p.parte >= UMBRAL).length}`,
    );
    expect(pares.filter((p) => p.parte >= UMBRAL).map((p) => `${p.par} ${(p.parte * 100).toFixed(0)} %`)).toEqual([]);
  });
});

describe("es-region-copy: las plantillas", () => {
  it("son siete, y el reparto por hash no degenera", () => {
    // Siete y no tres ni cinco: stableHash multiplica por 31, y 31 ≡ 1 en módulo 3 y 5, de modo
    // que el resto sería la suma de los códigos de carácter y no un reparto.
    expect(ES_COMUNIDAD_PLANTILLAS.length).toBe(7);
    expect(31 % ES_COMUNIDAD_PLANTILLAS.length).not.toBe(1);
  });

  it("cada plantilla nombra la comunidad Y coloca las dos frases propias", () => {
    const mal: string[] = [];
    ES_COMUNIDAD_PLANTILLAS.forEach((t, i) => {
      if (!/\{(reg|en|de)\}/.test(t)) mal.push(`${i}: no nombra la comunidad`);
      if (!t.includes("{dispersion}")) mal.push(`${i}: sin {dispersion}`);
      if (!t.includes("{segundo}")) mal.push(`${i}: sin {segundo}`);
      // Doble preposición: {en} y {de} ya la traen puesta.
      if (/\b(en|de|del|a|al|para|por|con|sobre|desde|hasta|entre)\s+\{(en|de)\}/.test(t))
        mal.push(`${i}: preposición delante de {en} o {de}`);
      // Y {en} / {de} nunca abren una oración, porque irían en minúscula detrás de un punto.
      if (/(^|[.:!?]\s)\{(en|de)\}/.test(t)) mal.push(`${i}: {en} o {de} abre oración`);
      // Ningún hueco desconocido.
      for (const h of t.match(/\{(\w+)\}/g) ?? [])
        if (!["{reg}", "{en}", "{de}", "{dispersion}", "{segundo}"].includes(h)) mal.push(`${i}: hueco ${h}`);
    });
    expect(mal).toEqual([]);
  });

  it("ninguna plantilla arranca como la region.metaDesc española", () => {
    // La metaDesc compartida está impresa en el párrafo INMEDIATAMENTE ENCIMA de este, y empieza
    // por «El tiempo en {region}, {country}:». Dos frases pegadas que arrancan igual son la
    // dublette más barata que existe.
    for (const t of ES_COMUNIDAD_PLANTILLAS) {
      expect(t.startsWith("El tiempo {en}"), t.slice(0, 30)).toBe(false);
      expect(/^El tiempo (en|de) \{/.test(t), t.slice(0, 30)).toBe(false);
    }
  });
});

describe("es-region-copy: el párrafo renderizado", () => {
  it("las trece comunidades reciben uno, y las siete plantillas salen todas", () => {
    expect(RENDERIZADO.length).toBe(13);
    // La plantilla se identifica RENDERIZANDOLA otra vez con la misma ficha, no comparando
    // prefijos: cuatro de las siete empiezan por un hueco ({de}, {en}), asi que el prefijo de
    // la plantilla y el del parrafo no coinciden nunca y la primera version de esta medida
    // contaba tres de siete donde habia cinco. Una sonda que se equivoca por debajo es tan
    // mala como una que se equivoca por arriba.
    const rellenar = (t: string, z: typeof RENDERIZADO[number]) =>
      t.replace(/\{reg\}/g, z.nombre)
        .replace(/\{en\}/g, regEn(z.f))
        .replace(/\{de\}/g, regDe(z.f))
        .replace(/\{dispersion\}/g, z.f.dispersion)
        .replace(/\{segundo\}/g, z.f.segundo);
    const usadas = new Set(
      RENDERIZADO.map((z) => ES_COMUNIDAD_PLANTILLAS.findIndex((t) => rellenar(t, z) === z.s)),
    );
    console.log(`[es comunidades] plantillas usadas ${usadas.size} de ${ES_COMUNIDAD_PLANTILLAS.length}`);
    expect(usadas.has(-1)).toBe(false);
    expect(usadas.size).toBe(ES_COMUNIDAD_PLANTILLAS.length);
  });

  it("no deja ningún hueco sin rellenar y mete de verdad el nombre y las dos frases", () => {
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      if (/\{\w+\}/.test(z.s)) mal.push(`${z.slug}: hueco sin rellenar — ${z.s.match(/\{\w+\}/g)}`);
      if (!z.s.includes(z.nombre)) mal.push(`${z.slug}: el nombre no aparece`);
      if (!z.s.includes(z.f.dispersion)) mal.push(`${z.slug}: falta la dispersion`);
      if (!z.s.includes(z.f.segundo)) mal.push(`${z.slug}: falta el segundo`);
      if (/\bde el\b|\ben el el\b|\s{2,}/.test(z.s)) mal.push(`${z.slug}: costura mal hecha`);
      if (!/\.$/.test(z.s)) mal.push(`${z.slug}: no acaba en punto`);
    }
    expect(mal).toEqual([]);
  });

  it("ningún párrafo es literalmente igual a otro", () => {
    const vistos = new Map<string, string>();
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const antes = vistos.get(z.s);
      if (antes) mal.push(`${z.slug} igual a ${antes}`);
      vistos.set(z.s, z.slug);
    }
    expect(mal).toEqual([]);
  });

  it("cada párrafo lleva bastante texto PROPIO — la barrera contra la dublette", () => {
    // La misma barrera estructural que en la capa de municipios, y en el mismo sitio: no una
    // media, sino una propiedad que vale para cada párrafo o para ninguno. Lo que una plantilla
    // comparte con sus hermanas es el armazón; lo que impide la dublette es cuánto del párrafo
    // es de esta comunidad y de ninguna otra.
    const SUELO = 0.55;
    const partes = RENDERIZADO.map((z) => ({
      id: z.slug,
      parte: (z.f.dispersion.length + z.f.segundo.length) / z.s.length,
    })).sort((a, b) => a.parte - b.parte);
    console.log(
      `[es comunidades] texto propio por párrafo: suelo ${(partes[0].parte * 100).toFixed(1)} % (${partes[0].id}) | ` +
        `cima ${(partes[partes.length - 1].parte * 100).toFixed(1)} %`,
    );
    expect(partes.filter((p) => p.parte < SUELO).map((p) => `${p.id} ${(p.parte * 100).toFixed(1)} %`)).toEqual([]);
  });

  it("ningún párrafo repite la region.metaDesc que lleva justo encima", () => {
    // EL NOMBRE SALE DE LAS DOS PARTES ANTES DE MEDIR. «Castilla y León» son tres palabras,
    // asi que «en Castilla y León» ya es un cuatrigrama compartido con la metaDesc sin que
    // ninguna de las dos frases se parezca en nada. La primera version de esta medida marcaba
    // exactamente esas dos comunidades y ninguna otra: medía el nombre, no la dublette.
    const sinNombre = (t: string, nombre: string) =>
      t.split(nombre).join(" REG ").split("España").join(" PAIS ");
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const meta = ps("es", "region.metaDesc", { region: z.nombre, country: "España" });
      const p = compartido(nGramas(sinNombre(z.s, z.nombre), 4), nGramas(sinNombre(meta, z.nombre), 4));
      if (p > 0) mal.push(`${z.slug}: comparte ${(p * 100).toFixed(0)} % de sus cuatrigramas con la metaDesc`);
    }
    
    expect(mal).toEqual([]);
  });

  it("mide ademas cuanto comparten dos comunidades entre si, y lo publica", () => {
    // Una cifra sin afirmacion, pero no sin ojos: dos comunidades que compartan plantilla y que
    // ademas se parezcan en sus frases propias se verian aqui antes de que lo viera Google.
    const pares: Array<{ par: string; parte: number }> = [];
    for (let i = 0; i < RENDERIZADO.length; i++)
      for (let j = i + 1; j < RENDERIZADO.length; j++) {
        const p = compartido(nGramas(RENDERIZADO[i].s, 6), nGramas(RENDERIZADO[j].s, 6));
        if (p > 0) pares.push({ par: RENDERIZADO[i].slug + " ~ " + RENDERIZADO[j].slug, parte: p });
      }
    pares.sort((a, b) => b.parte - a.parte);
    const cima = pares[0] ?? { par: "-", parte: 0 };
    console.log(
      "[es comunidades] superposicion de parrafos: cima " + (cima.parte * 100).toFixed(0) + " % (" + cima.par +
        ") | pares con algo en comun " + pares.length + " de " + (RENDERIZADO.length * (RENDERIZADO.length - 1)) / 2,
    );
    // Dos comunidades con la MISMA plantilla comparten su armazon y nada mas; por encima de esto
    // ya no seria el armazon.
    expect(pares.filter((p) => p.parte > 0.6).map((p) => p.par + " " + (p.parte * 100).toFixed(0) + " %")).toEqual([]);
  });

  it("es estable: el mismo slug da el mismo parrafo en cada llamada", () => {
    for (const z of RENDERIZADO) {
      expect(esRegionCopy(z.slug, "es", "ES", z.nombre)).toBe(z.s);
    }
  });
});

describe("es-region-copy: la tipografia", () => {
  // lib/seo/typography.guard NO reconoce este fichero como espanol: su deteccion cuelga de un
  // bloque `es: {` o de un nombre acabado en `es.ts`, y aqui no hay ni lo uno ni lo otro. Lo que
  // sigue es esa comprobacion, hecha en casa.
  const src = readFileSync(join(__dirname, "es-region-copy.ts"), "utf8");
  const RAYA = String.fromCharCode(0x2014);
  const GUION_MEDIO = String.fromCharCode(0x2013);

  it("usa la raya espanola con espacios y nunca el guion medio como raya", () => {
    expect(src.includes(GUION_MEDIO)).toBe(false);
    expect(/\s--\s/.test(src)).toBe(false);
    for (const z of RENDERIZADO) {
      expect(z.s.includes(GUION_MEDIO), z.slug).toBe(false);
      // Si hay raya, va con espacio a los dos lados.
      for (let i = 0; i < z.s.length; i++)
        if (z.s[i] === RAYA) expect(z.s[i - 1] + z.s[i + 1], z.slug).toBe("  ");
    }
  });

  it("usa el apostrofo recto y no las comillas tipograficas inglesas", () => {
    expect(src.includes(String.fromCharCode(0x2019))).toBe(false);
    expect(src.includes(String.fromCharCode(0x201c))).toBe(false);
    expect(src.includes(String.fromCharCode(0x201d))).toBe(false);
  });

  it("no lleva ningun caracter de control ni espacio raro en el texto servido", () => {
    // Por codigo de punto y no por clase de regex: un caracter invisible escrito DENTRO de una
    // regex es invisible tambien para quien lee el guardian.
    const PROHIBIDO = (cp: number) =>
      cp <= 0x08 || (cp >= 0x0b && cp <= 0x1f) || cp === 0x7f || cp === 0xa0 ||
      (cp >= 0x200b && cp <= 0x200f) || cp === 0x2028 || cp === 0x2029 || cp === 0xfeff;
    const mal: string[] = [];
    for (const z of RENDERIZADO)
      for (const ch of z.s) {
        const cp = ch.codePointAt(0) as number;
        if (PROHIBIDO(cp)) mal.push(z.slug + ": U+" + cp.toString(16).toUpperCase().padStart(4, "0"));
      }
    expect(mal).toEqual([]);
  });
});
