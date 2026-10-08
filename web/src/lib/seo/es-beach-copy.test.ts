import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ES_PLAYAS,
  ES_PLAYA_GRUPOS,
  esBeachCopy,
  esPaginaPlaya,
  esPlayaBolsa,
} from "./es-beach-copy";
import { BEACHES } from "@/lib/travel-data";
import { curatedSlug } from "./curated";
import { beachDescOverride } from "./beach-desc-overrides";
import { stableHash } from "./stable-hash";

/**
 * ── EL GUARDIÁN DE LA CAPA DE PLAYAS ─────────────────────────────────────────────────────────
 *
 * Mide el PÁRRAFO RENDERIZADO y no la plantilla, porque es el párrafo lo que ve un robot. Y mide
 * tres cosas que una lectura de la tabla no da:
 *
 *   1. que ninguna playa saque una plantilla que para ella sería FALSA (la marea en el
 *      Mediterráneo, el retraso estacional del mar en Canarias);
 *   2. que el párrafo no repita la frase guía de POSTAL que esa misma página ya imprime dos
 *      líneas más arriba (beach-desc-overrides, las 65 playas españolas la tienen);
 *   3. que la puerta esté cerrada para los otros veinte países de lengua española — una playa
 *      venezolana no puede recibir un párrafo sobre la Costa Brava.
 */

/** Las 65 playas españolas de BEACHES, por su slug curado — la población de referencia. */
const ES_BEACHES = BEACHES.filter((b) => b.countryCode === "ES").map((b) => ({
  slug: curatedSlug(b.name),
  name: b.name,
  lat: b.lat,
  lon: b.lon,
}));

/** Los veinte países donde el español es oficial además de España. */
const HISPANOHABLANTES = [
  "AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "GQ", "GT", "HN",
  "MX", "NI", "PA", "PE", "PR", "PY", "SV", "UY", "VE",
];

/** Palabras españolas que SIEMPRE llevan tilde y no tienen homógrafo sin ella. El fichero no lo
 *  comprueba lib/seo/typography.guard, porque su detección de lengua cuelga de un bloque `es: {`
 *  o de un nombre acabado en `es.ts`, y aquí no hay ni lo uno ni lo otro. La primera versión de
 *  esta capa se escribió ENTERA sin tildes y nada se habría puesto rojo. */
const SIN_TILDE = [
  "dia", "dias", "aqui", "alli", "asi", "tambien", "despues", "detras", "unico", "unica",
  "maximo", "maxima", "minimo", "rio", "rios", "peninsula", "oceano", "kilometro", "kilometros",
  "termometro", "termico", "termica", "segun", "ademas", "estacion", "sensacion", "prevision",
  "direccion", "sucesion", "cordon", "rincon", "penon", "ano", "anos", "humedo", "humeda",
  "frio", "fria", "frias", "rapido", "practicamente", "vispera", "calido", "calida", "bahia",
  "bahias", "Malaga", "Andalucia", "Cataluna", "mediterraneo", "mediterranea", "espanol",
  "espanola", "Espana", "atlantico", "Atlantico", "bano", "manana", "montana", "otono",
  "maritimo", "movil", "Alboran", "atun", "volcanico", "volcanica", "volcanicos", "Montgo",
  "garbi", "malagueno", "Penibetica", "Emporda", "Fluvia", "mas", "Cadiz", "Almeria", "Mojacar",
  "Denia", "Peniscola", "Gijon", "Coruna",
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

/** El nombre que el llamante pasa es el localizado; para el guardián basta el de la tabla, que
 *  es el que BeachView usa cuando no hay traducción de nombre. */
const RENDERIZADO = Object.keys(ES_PLAYAS).map((slug) => {
  const fila = ES_BEACHES.find((b) => b.slug === slug);
  if (!fila) throw new Error(`clave que no es una playa de BEACHES: ${slug}`);
  const s = esBeachCopy(slug, "es", "ES", fila.name);
  if (!s) throw new Error(`sin párrafo: ${slug}`);
  return { slug, nombre: fila.name, f: ES_PLAYAS[slug], s };
});

describe("es-beach-copy: la puerta", () => {
  it("abre para el español de España y para nada más", () => {
    expect(esPaginaPlaya("es", "ES")).toBe(true);
    expect(esPaginaPlaya("es", "es")).toBe(true);
    expect(esPaginaPlaya("es", undefined)).toBe(false);
    expect(esPaginaPlaya("en", "ES")).toBe(false);
    expect(esPaginaPlaya("ca", "ES")).toBe(false);
  });

  it("calla en los veinte demás países de lengua española", () => {
    for (const cc of HISPANOHABLANTES) {
      expect(esPaginaPlaya("es", cc), cc).toBe(false);
      for (const slug of Object.keys(ES_PLAYAS)) {
        expect(esBeachCopy(slug, "es", cc, "X"), `${slug}/${cc}`).toBeUndefined();
      }
    }
  });

  it("calla en una playa española leída en otra lengua", () => {
    for (const lang of ["en", "ca", "fr", "pt", "it", "nl", "el", "de"]) {
      expect(esBeachCopy("tarifa", lang, "ES", "Tarifa"), lang).toBeUndefined();
    }
  });

  it("calla en un slug sin ficha", () => {
    for (const slug of ["zandvoort", "maldives", "bali", "no-existe"]) {
      expect(esBeachCopy(slug, "es", "ES", "X"), slug).toBeUndefined();
    }
  });
});

describe("es-beach-copy: la tabla", () => {
  it("cada clave es una playa española de BEACHES, y el slug es punto fijo de curatedSlug", () => {
    const validos = new Set(ES_BEACHES.map((b) => b.slug));
    const mal: string[] = [];
    for (const k of Object.keys(ES_PLAYAS)) {
      if (!validos.has(k)) mal.push(`${k}: no es una playa española de BEACHES`);
      if (curatedSlug(k) !== k) mal.push(`${k}: no es punto fijo de curatedSlug`);
    }
    expect(mal).toEqual([]);
  });

  it("la EJECUCIÓN conoce tantas claves como escribe el CÓDIGO FUENTE", () => {
    // La trampa de la sonda que lee la tabla con una regex: una clave mal escrita desaparece de
    // la ejecución sin que ninguna medida baje.
    const src = readFileSync(join(__dirname, "es-beach-copy.ts"), "utf8");
    const bloque = src.slice(src.indexOf("export const ES_PLAYAS"), src.indexOf("\n};", src.indexOf("export const ES_PLAYAS")));
    const enFuente = (bloque.match(/^ {2}"?[a-z][a-z0-9-]*"?:\s*\{$/gm) || []).length;
    expect(enFuente).toBe(Object.keys(ES_PLAYAS).length);
  });

  it("publica la cobertura de las 65 playas, y nombra las que faltan", () => {
    const con = Object.keys(ES_PLAYAS).length;
    const sin = ES_BEACHES.filter((b) => !ES_PLAYAS[b.slug]).map((b) => b.slug);
    console.log(`[es playas] ${con} de ${ES_BEACHES.length} con ficha | sin ficha: ${sin.length}`);
    if (sin.length) console.log(`[es playas] sin ficha: ${sin.join(", ")}`);
    expect(con + sin.length).toBe(ES_BEACHES.length);
    // la-concha-beach queda fuera A PROPÓSITO: coordenadas idénticas a san-sebastian, es la misma
    // playa, y una segunda ficha duplicaría la dublette en vez de cerrarla.
    expect(ES_PLAYAS["la-concha-beach"]).toBeUndefined();
  });

  it("el entorno es una indicación de lugar, no una oración, y no se nombra a sí misma", () => {
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const e = z.f.entorno;
      if (e.length < 55) mal.push(`${z.slug}: entorno solo ${e.length} caracteres`);
      if (/^[A-ZÁÉÍÓÚÑÜ]/.test(e)) mal.push(`${z.slug}: entorno empieza en mayúscula`);
      if (/[.;:!?]$/.test(e)) mal.push(`${z.slug}: entorno acaba en signo`);
      // Empieza por preposición: va detrás de «La playa queda».
      // La lista lleva TAMBIÉN los adverbios que forman grupo preposicional con «de» o «a»
      // —«detrás de un cordón de dunas», «dentro de la bahía», «frente a unos escollos»—. La
      // primera versión solo tenía preposiciones propias y marcaba «detrás de un cordón de
      // dunas», que es exactamente la forma que pide el campo.
      if (!/^(a|al|ante|bajo|con|contra|de|del|desde|en|entre|hacia|hasta|para|por|sobre|tras|frente|junto|detrás|delante|dentro|fuera|cerca|lejos|encima|debajo|alrededor|enfrente)\b/.test(e))
        mal.push(`${z.slug}: entorno no empieza por preposición — «${e.slice(0, 24)}»`);
      // NO SE NOMBRA A SÍ MISMA, pero en España eso tiene una excepción que no es de estilo:
      // la bahía, el cabo y el golfo se llaman como su pueblo. «en el arco de la bahía de
      // Almería», «en el arco que el cabo de Salou abriga», «en el vértice del golfo de Roses»
      // son la forma normal de situar esas tres playas, y no una tautología. Es el mismo
      // problema que es-city-facts resuelve con provSinTautologia para la provincia. Así que el
      // nombre propio puede aparecer DENTRO de un topónimo mayor y no suelto: la primera versión
      // de esta regla marcaba esas tres y ninguna estaba mal.
      const crudo = e.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
      const propio = z.slug.replace(/-/g, " ");
      const at = crudo.indexOf(propio);
      if (at >= 0) {
        const antes = crudo.slice(0, at);
        const DENTRO_DE_TOPONIMO =
          /\b(bahia|golfo|cabo|punta|sierra|ria|isla|islas|puerto|macizo|peninsula|canal|playa|arco|risco|barranco|torrent|rio|costa|parque natural) (de|del|de la|de las) $/;
        if (!DENTRO_DE_TOPONIMO.test(antes)) mal.push(`${z.slug}: entorno se nombra a sí mismo suelto`);
      }
    }
    expect(mal).toEqual([]);
  });

  it("las dos frases propias son oraciones en minúscula, únicas, sin autorreferencia", () => {
    const mal: string[] = [];
    const vistas = new Map<string, string>();
    for (const z of RENDERIZADO) {
      for (const [campo, valor] of [["rasgo", z.f.rasgo], ["matiz", z.f.matiz]] as const) {
        if (valor.length < 95) mal.push(`${z.slug}: ${campo} solo ${valor.length} caracteres`);
        if (/^[A-ZÁÉÍÓÚÑÜ]/.test(valor)) mal.push(`${z.slug}: ${campo} empieza en mayúscula`);
        if (/[.;:!?]$/.test(valor)) mal.push(`${z.slug}: ${campo} acaba en signo`);
        if (!/\b\w+(a|e|an|en|ía|ían|ó|aron|ece|ecen)\b/.test(valor)) mal.push(`${z.slug}: ${campo} sin verbo`);
        const crudo = valor.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
        if (crudo.includes(z.slug.replace(/-/g, " "))) mal.push(`${z.slug}: ${campo} se nombra a sí mismo`);
        const antes = vistas.get(valor);
        if (antes) mal.push(`${z.slug}.${campo} literalmente igual a ${antes}`);
        vistas.set(valor, `${z.slug}.${campo}`);
      }
      if (z.f.rasgo === z.f.matiz) mal.push(`${z.slug}: rasgo y matiz son iguales`);
    }
    expect(mal).toEqual([]);
    expect(vistas.size).toBe(RENDERIZADO.length * 2);
  });

  it("ninguna frase propia es la REFORMULACIÓN de otra", () => {
    // AQUÍ ESTÁ LA TRAMPA DE ESTA CAPA, y no es la misma que en los municipios: «arena fina, agua
    // somera, ideal para familias» vale para cuarenta de estas playas. Lo que se mide es el
    // ARMAZÓN de la frase en secuencias de cuatro palabras, no la igualdad literal.
    const todas = RENDERIZADO.flatMap((z) => [
      { id: `${z.slug}.rasgo`, m: nGramas(z.f.rasgo, 4) },
      { id: `${z.slug}.matiz`, m: nGramas(z.f.matiz, 4) },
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
      `[es playas] ${todas.length} frases propias | cima ${(cima.parte * 100).toFixed(0)} % (${cima.par}) | ` +
        `por encima de ${UMBRAL * 100} %: ${pares.filter((p) => p.parte >= UMBRAL).length}`,
    );
    expect(pares.filter((p) => p.parte >= UMBRAL).map((p) => `${p.par} ${(p.parte * 100).toFixed(0)} %`)).toEqual([]);
  });

  it("el nombre del viento trae su artículo y nunca un verbo detrás", () => {
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const v = z.f.viento;
      if (v === undefined) continue;
      if (!/^(el|la|los|las) /.test(v)) mal.push(`${z.slug}: «${v}» sin artículo`);
      if (/\s(es|son|sopla|soplan|trae|traen|deja|dejan)\b/.test(v)) mal.push(`${z.slug}: «${v}» trae un verbo`);
      if (/[.,;:]/.test(v)) mal.push(`${z.slug}: «${v}» trae puntuación`);
    }
    expect(mal).toEqual([]);
  });

  it("las banderas de mar están puestas a mano y son coherentes con la costa", () => {
    // Una playa canaria tiene que llevar `canarias`, y ninguna otra puede llevarla: la bolsa de
    // plantillas depende de ella, y la del retraso estacional del mar sería falsa allí.
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const fila = ES_BEACHES.find((b) => b.slug === z.slug)!;
      const esCanaria = fila.lon < -13 && fila.lat < 30;
      if (esCanaria && !z.f.canarias) mal.push(`${z.slug}: está en Canarias y no lleva la bandera`);
      if (!esCanaria && z.f.canarias) mal.push(`${z.slug}: no está en Canarias y la lleva`);
      // Una playa con `atlantico` nunca está en el Mediterráneo al este de Gibraltar.
      if (z.f.atlantico && fila.lon > -5.3 && fila.lat < 43) mal.push(`${z.slug}: marea atlántica al este del Estrecho`);
    }
    expect(mal).toEqual([]);
  });
});

describe("es-beach-copy: las plantillas", () => {
  it("cada plantilla nombra la playa Y coloca el entorno y las dos frases", () => {
    const mal: string[] = [];
    for (const [grupo, lista] of Object.entries(ES_PLAYA_GRUPOS))
      lista.forEach((t, i) => {
        const id = `${grupo}[${i}]`;
        if (!t.includes("{playa}")) mal.push(`${id}: no nombra la playa`);
        if (!t.includes("{entorno}")) mal.push(`${id}: sin {entorno}`);
        if (!t.includes("{rasgo}")) mal.push(`${id}: sin {rasgo}`);
        if (!t.includes("{matiz}")) mal.push(`${id}: sin {matiz}`);
        // {entorno} nunca abre oración: es un grupo preposicional en minúscula.
        if (/(^|[.:!?]\s)\{entorno\}/.test(t)) mal.push(`${id}: {entorno} abre oración`);
        // {rasgo} y {matiz} van en MINÚSCULA, así que lo que hay que prohibir no es una lista
        // de palabras delante sino una posición: que abran oración. La primera versión de esta
        // regla llevaba la lista blanca («:», «,», «que», «y») y marcaba «Y además {matiz}»,
        // que es correcto — una lista blanca de palabras siempre acaba midiendo el vocabulario
        // del autor en vez de la propiedad que importa.
        for (const h of ["{rasgo}", "{matiz}"]) {
          const at = t.indexOf(h);
          const antes = t.slice(0, at);
          if (antes === "" || /[.!?]\s*$/.test(antes)) mal.push(`${id}: ${h} abre oración`);
        }
        for (const h of t.match(/\{(\w+)\}/g) ?? [])
          if (!["{playa}", "{entorno}", "{rasgo}", "{matiz}", "{viento}"].includes(h)) mal.push(`${id}: hueco ${h}`);
      });
    expect(mal).toEqual([]);
  });

  it("{viento} sale SOLO en aposición entre rayas, y solo en el grupo VIENTO", () => {
    const RAYA = String.fromCharCode(0x2014);
    for (const [grupo, lista] of Object.entries(ES_PLAYA_GRUPOS))
      for (const t of lista) {
        if (grupo !== "VIENTO") {
          expect(t.includes("{viento}"), `${grupo}: lleva {viento}`).toBe(false);
          continue;
        }
        expect(t.includes(RAYA + " {viento} " + RAYA), t.slice(0, 40)).toBe(true);
      }
  });

  it("ninguna bolsa posible degenera en el reparto por hash", () => {
    // stableHash multiplica por 31, y 31 ≡ 1 en módulo 2, 3, 5, 6, 10, 15 y 30: con una bolsa de
    // ese tamaño el resto sería la suma de los códigos de carácter y no un reparto. Se comprueban
    // los OCHO tamaños que las banderas pueden producir, no solo los que hoy ocurren.
    const { BASE, RETARDO, MAREA, ALISIO, VIENTO } = ES_PLAYA_GRUPOS;
    const tamanos = new Set<number>();
    for (const canarias of [false, true])
      for (const atlantico of [false, true])
        for (const viento of [false, true])
          tamanos.add(
            BASE.length + (canarias ? ALISIO.length : RETARDO.length) +
              (atlantico ? MAREA.length : 0) + (viento ? VIENTO.length : 0),
          );
    const malos = [...tamanos].filter((n) => 31 % n === 1);
    console.log(`[es playas] tamaños de bolsa posibles: ${[...tamanos].sort((a, b) => a - b).join(", ")}`);
    expect(malos).toEqual([]);
  });

  it("una playa mediterránea no puede sacar la plantilla de la marea, ni una canaria la del retraso", () => {
    const { MAREA, RETARDO, ALISIO } = ES_PLAYA_GRUPOS;
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const bolsa = esPlayaBolsa(z.f);
      if (!z.f.atlantico && MAREA.some((t) => bolsa.includes(t))) mal.push(`${z.slug}: marea en bolsa sin Atlántico`);
      if (z.f.canarias && RETARDO.some((t) => bolsa.includes(t))) mal.push(`${z.slug}: retraso del mar en Canarias`);
      if (!z.f.canarias && ALISIO.some((t) => bolsa.includes(t))) mal.push(`${z.slug}: alisio fuera de Canarias`);
      if (!z.f.viento && bolsa.some((t) => t.includes("{viento}"))) mal.push(`${z.slug}: {viento} sin viento con nombre`);
    }
    expect(mal).toEqual([]);
  });
});

describe("es-beach-copy: el párrafo renderizado", () => {
  it("no deja hueco sin rellenar y mete de verdad el nombre, el entorno y las dos frases", () => {
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      if (/\{\w+\}/.test(z.s)) mal.push(`${z.slug}: hueco sin rellenar — ${z.s.match(/\{\w+\}/g)}`);
      if (!z.s.includes(z.nombre)) mal.push(`${z.slug}: el nombre no aparece`);
      if (!z.s.includes(z.f.entorno)) mal.push(`${z.slug}: falta el entorno`);
      if (!z.s.includes(z.f.rasgo)) mal.push(`${z.slug}: falta el rasgo`);
      if (!z.s.includes(z.f.matiz)) mal.push(`${z.slug}: falta el matiz`);
      // LA GRENZE DE \b ES ASCII y por eso esta regla mentía: entre «bahía» y «el» hay
      // frontera de palabra para \b —«í» no es carácter de palabra— y «de la bahía el agua»
      // se denunciaba como contracción sin hacer. Con \p{L} y el indicador u es la frontera
      // que se quería. La misma trampa está documentada para los guardianes alemanes.
      if (/\s{2,}/.test(z.s)) mal.push(`${z.slug}: espacio doble`);
      if (/(?<![\p{L}\p{N}])(de|a) el(?![\p{L}\p{N}])/u.test(z.s)) mal.push(`${z.slug}: contracción sin hacer`);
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
    // La misma barrera estructural que en las capas hermanas: no una media, sino una propiedad
    // que vale para cada párrafo o para ninguno.
    const SUELO = 0.6;
    const partes = RENDERIZADO.map((z) => ({
      id: z.slug,
      parte: (z.f.entorno.length + z.f.rasgo.length + z.f.matiz.length) / z.s.length,
    })).sort((a, b) => a.parte - b.parte);
    console.log(
      `[es playas] texto propio por párrafo: suelo ${(partes[0].parte * 100).toFixed(1)} % (${partes[0].id}) | ` +
        `cima ${(partes[partes.length - 1].parte * 100).toFixed(1)} %`,
    );
    expect(partes.filter((p) => p.parte < SUELO).map((p) => `${p.id} ${(p.parte * 100).toFixed(1)} %`)).toEqual([]);
  });

  it("NO repite la frase guía de postal que la misma página ya imprime encima", () => {
    // Las 65 playas españolas tienen frase guía en español en beach-desc-overrides (98 a 185
    // caracteres), y BeachView la pone DOS LÍNEAS más arriba que este párrafo. Son dos textos
    // sobre el mismo sitio a un centímetro de distancia: si comparten armazón, la página se
    // repite a sí misma.
    const mal: string[] = [];
    for (const z of RENDERIZADO) {
      const guia = beachDescOverride(z.slug, "es", z.nombre);
      if (!guia) continue;
      const p = compartido(nGramas(z.s, 5), nGramas(guia, 5));
      if (p > 0.08) mal.push(`${z.slug}: ${(p * 100).toFixed(0)} % de pentagramas compartidos con la frase guía`);
    }
    expect(mal).toEqual([]);
  });

  it("mide la superposición entre párrafos, y sobre todo entre playas VECINAS", () => {
    // Veinte pares de estas playas están a menos de doce kilómetros, y cuatro son materialmente
    // el mismo sitio. Son esos pares los que de verdad arriesgan la dublette, así que se miden
    // aparte y con un umbral más estrecho que el resto.
    const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
      const t = (x: number) => (x * Math.PI) / 180;
      const dla = t(b.lat - a.lat), dlo = t(b.lon - a.lon);
      const h = Math.sin(dla / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dlo / 2) ** 2;
      return 2 * 6371 * Math.asin(Math.sqrt(h));
    };
    const filas = RENDERIZADO.map((z) => ({ ...z, geo: ES_BEACHES.find((b) => b.slug === z.slug)! }));
    const todos: Array<{ par: string; parte: number; d: number }> = [];
    for (let i = 0; i < filas.length; i++)
      for (let j = i + 1; j < filas.length; j++) {
        const parte = compartido(nGramas(filas[i].s, 6), nGramas(filas[j].s, 6));
        if (parte > 0) todos.push({ par: `${filas[i].slug} ~ ${filas[j].slug}`, parte, d: km(filas[i].geo, filas[j].geo) });
      }
    todos.sort((a, b) => b.parte - a.parte);
    const cima = todos[0] ?? { par: "—", parte: 0, d: 0 };
    const vecinos = todos.filter((p) => p.d < 12).sort((a, b) => b.parte - a.parte);
    const cimaVecina = vecinos[0] ?? { par: "—", parte: 0, d: 0 };
    console.log(
      `[es playas] superposición: cima ${(cima.parte * 100).toFixed(0)} % (${cima.par}) | ` +
        `cima entre vecinas (<12 km) ${(cimaVecina.parte * 100).toFixed(0)} % (${cimaVecina.par})`,
    );
    // Dos playas con la MISMA plantilla comparten su armazón; por encima de esto ya no lo es.
    expect(todos.filter((p) => p.parte > 0.6).map((p) => `${p.par} ${(p.parte * 100).toFixed(0)} %`)).toEqual([]);
    // Y dos VECINAS no deben compartir ni el armazón: son las que un lector ve una tras otra.
    expect(vecinos.filter((p) => p.parte > 0.45).map((p) => `${p.par} ${(p.parte * 100).toFixed(0)} % a ${p.d.toFixed(1)} km`)).toEqual([]);
  });

  it("es estable: el mismo slug da el mismo párrafo en cada llamada", () => {
    for (const z of RENDERIZADO) expect(esBeachCopy(z.slug, "es", "ES", z.nombre)).toBe(z.s);
  });

  it("la plantilla que sale es la que el hash manda, y se publica el reparto", () => {
    const mal: string[] = [];
    const cuenta = new Map<string, number>();
    for (const z of RENDERIZADO) {
      const bolsa = esPlayaBolsa(z.f);
      const i = stableHash("playa-es", z.slug) % bolsa.length;
      const esperada = bolsa[i]
        .replace(/\{playa\}/g, z.nombre)
        .replace(/\{entorno\}/g, z.f.entorno)
        .replace(/\{rasgo\}/g, z.f.rasgo)
        .replace(/\{matiz\}/g, z.f.matiz)
        .replace(/\{viento\}/g, z.f.viento ?? "");
      if (esperada !== z.s) mal.push(`${z.slug}: la plantilla sorteada no es la renderizada`);
      const grupo = Object.entries(ES_PLAYA_GRUPOS).find(([, l]) => l.includes(bolsa[i]))![0];
      cuenta.set(grupo, (cuenta.get(grupo) ?? 0) + 1);
    }
    expect(mal).toEqual([]);
    console.log(`[es playas] grupos sorteados: ${[...cuenta].map(([g, n]) => `${g} ${n}`).join(", ")}`);
  });
});

describe("es-beach-copy: la ortografía y la tipografía", () => {
  const src = readFileSync(join(__dirname, "es-beach-copy.ts"), "utf8");
  const RAYA = String.fromCharCode(0x2014);
  const GUION_MEDIO = String.fromCharCode(0x2013);

  it("ninguna palabra española del texto servido se queda sin su tilde", () => {
    // ESTA ES LA COMPROBACIÓN QUE FALTABA Y QUE COSTÓ UNA PASADA ENTERA: la primera versión de
    // esta tabla se escribió sin una sola tilde —«kilometros», «mas», «dia», «bahia»— y ningún
    // guardián del repositorio lo habría visto, porque typography.guard no reconoce este fichero
    // como español.
    const mal: string[] = [];
    for (const z of RENDERIZADO)
      for (const w of SIN_TILDE) {
        const re = new RegExp("(?<![A-Za-zÀ-ÿ])" + w + "(?![A-Za-zÀ-ÿ])", "g");
        const n = (z.s.match(re) || []).length;
        if (n) mal.push(`${z.slug}: «${w}» sin tilde (x${n})`);
      }
    expect(mal).toEqual([]);
  });

  it("usa la raya española con espacios y nunca el guion medio como raya", () => {
    expect(src.includes(GUION_MEDIO)).toBe(false);
    for (const z of RENDERIZADO) {
      expect(z.s.includes(GUION_MEDIO), z.slug).toBe(false);
      // La raya va con espacio POR FUERA de la aposición, y la casa cierra «— el terral —,»
      // con la coma de la frase pegada a la raya de cierre: es exactamente lo que escribe
      // es-city-copy. La primera versión exigía espacio a los dos lados y marcaba esa coma.
      for (let i = 0; i < z.s.length; i++) {
        if (z.s[i] !== RAYA) continue;
        expect(/\s/.test(z.s[i - 1] ?? ""), `${z.slug}: raya pegada por la izquierda`).toBe(true);
        expect(/[\s,;:.]/.test(z.s[i + 1] ?? ""), `${z.slug}: raya pegada por la derecha`).toBe(true);
      }
    }
  });

  it("usa el apóstrofo recto y no las comillas tipográficas inglesas", () => {
    expect(src.includes(String.fromCharCode(0x2019))).toBe(false);
    expect(src.includes(String.fromCharCode(0x201c))).toBe(false);
    expect(src.includes(String.fromCharCode(0x201d))).toBe(false);
  });

  it("no lleva ningún carácter de control ni espacio raro en el texto servido", () => {
    const PROHIBIDO = (cp: number) =>
      cp <= 0x08 || (cp >= 0x0b && cp <= 0x1f) || cp === 0x7f || cp === 0xa0 ||
      (cp >= 0x200b && cp <= 0x200f) || cp === 0x2028 || cp === 0x2029 || cp === 0xfeff;
    const mal: string[] = [];
    for (const z of RENDERIZADO)
      for (const ch of z.s) {
        const cp = ch.codePointAt(0) as number;
        if (PROHIBIDO(cp)) mal.push(`${z.slug}: U+${cp.toString(16).toUpperCase().padStart(4, "0")}`);
      }
    expect(mal).toEqual([]);
  });
});
