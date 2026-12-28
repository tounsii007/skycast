// PÁRRAFO ESPAÑOL PARA LOS HUBS DE COMUNIDAD AUTÓNOMA — /es/weather/spain/<comunidad>.
//
// Hermano de es-city-copy.ts (municipios) y es-beach-copy.ts (costa), con la misma puerta de dos
// mitades —lengua española Y país España— y otra CLAVE: el `regionSlug` de la base de lugares,
// que está en INGLÉS. `castille-and-leon`, `balearic-islands`, `basque-country`. La página sí
// muestra «Castilla y León», porque `localizedRegion` hace su trabajo; es solo la clave la que
// viene en inglés. La trampa es exactamente la de `the-hague` en la capa neerlandesa y se caza
// igual: el guardián pone las claves contra los slugs medidos en producción.
//
// ── POR QUÉ ESTAS TRECE PÁGINAS, MEDIDO Y NO SUPUESTO ──────────────────────────────────────
//
// Las diecinueve comunidades y ciudades autónomas de España NO dan diecinueve hubs. Medido el
// 08.10.2026 contra producción, con `Cookie: wv_ok=1`, leyendo juntos estado, canónica y robots:
//
//     13 slugs sirven un RegionHub        andalusia, aragon, asturias, balearic-islands,
//                                         basque-country, canary-islands, cantabria,
//                                         castille-and-leon, castille-la-mancha, extremadura,
//                                         galicia, la-rioja, navarre
//                                         — las trece con 200, canónica propia y SIN noindex
//      3 slugs sirven la CIUDAD capital   madrid, murcia, valencia (y sus alias
//                                         `community-of-madrid`, `region-of-murcia`, que
//                                         canonizan a la ciudad: eso está bien)
//      2 son ciudades autónomas           ceuta, melilla — una sola ciudad, no hay hub que hacer
//      1 no existe en ningún slug         Cataluña: `catalonia` Y `catalunya` sirven los dos un
//                                         lugar minúsculo del mismo nombre, 200 + `noindex,
//                                         follow`, y el hub de la comunidad no se alcanza por
//                                         ninguna URL. Queda anotado como hallazgo; no es de
//                                         esta capa arreglarlo, es de la precedencia de rutas.
//
// Es la misma regla que en la capa neerlandesa —un slug que choca con una ciudad sirve la
// CIUDAD— y la misma consecuencia: una clave que no llega a ninguna página es peor que una
// línea que falta, así que aquí no hay fichas para Madrid, Murcia, Valencia ni Cataluña.
//
// Y UN SEGUNDO HALLAZGO, que la sitemap sola no da: `region-hubs-0.xml` trae solo NUEVE de las
// trece (castille-la-mancha, basque-country, extremadura, asturias, navarre, andalusia,
// balearic-islands, castille-and-leon, canary-islands). Aragón, Cantabria, Galicia y La Rioja
// son hubs indexables que la sitemap no anuncia. Esta capa les da texto igual: la sitemap no es
// el inventario indexable, y esa lección ya está pagada en la campaña de municipios.
//
// ── LO QUE TIENE QUE HACER EL PÁRRAFO, Y ES OTRA COSA QUE EN UN MUNICIPIO ──────────────────
//
// RegionHub ponía bajo el H1 la `region.metaDesc` compartida y debajo una lista de ciudades, y
// esa frase es la misma para cualquier región del mundo salvo dos nombres rellenados. Un
// municipio tiene un `entorno` que lo distingue de su vecino; una comunidad no tiene entorno,
// TIENE vecinos. Así que el texto dice qué hace que el tiempo se separe DENTRO de ella — que es
// lo que un lector busca en una página de conjunto y lo que una plantilla compartida no puede
// decir nunca.
//
// TIPOGRAFÍA: raya con espacios a los dos lados ( — ) y apóstrofo recto, como el resto de la
// capa española. lib/seo/typography.guard NO ve este fichero como español (su detección cuelga
// de un bloque `es: {` o de un nombre de fichero acabado en `es.ts`), así que
// es-region-copy.test.ts lo comprueba por su cuenta.
import { stableHash } from "./stable-hash";
import { esPaginaEsEs } from "./es-city-facts";

export interface EsComunidadFichas {
  /** El nombre CON su artículo donde el español lo pide, listo para ir detrás de una
   *  preposición: «Andalucía», «el País Vasco», «las Islas Baleares». De aquí salen las otras
   *  dos formas (`en` y `de`) sin tabla aparte, porque en español la contracción es mecánica:
   *  `de + el = del` y nada más.
   *
   *  La ortografía no dice si lleva artículo —«en Andalucía» pero «en el País Vasco», «en
   *  Canarias» pero «en las Islas Baleares»— así que se escribe a mano, igual que CCAA_EN en
   *  es-city-facts. Y el guardián lo ata al nombre que la página muestra de verdad: la forma
   *  tiene que ACABAR en ese nombre, o la ficha no se usa. */
  art: string;
  /** Qué hace que el tiempo se separe DENTRO de la comunidad. Oración principal completa, con
   *  mayúscula inicial y sin punto final — la plantilla pone el punto.
   *
   *  Habla del ESPACIO: el relieve, la distancia al mar, la divisoria, el desnivel. Nunca una
   *  cifra que se mueva de un año a otro, porque estas páginas se cachean y las lee un robot en
   *  un momento que nadie elige. */
  dispersion: string;
  /** La SEGUNDA entrada a la misma comunidad, y a propósito por otra puerta: donde `dispersion`
   *  habla del espacio, esta habla del CALENDARIO, del agua o del suelo.
   *
   *  No es adorno. Con un solo campo, trece comunidades que comparten plantilla se diferencian
   *  solo en una frase, y la capa francesa ya pagó esa cuenta: 841 párrafos idénticos de 3 003.
   *  Mismo contrato de forma que `dispersion`. */
  segundo: string;
}

/** «en Andalucía», «en el País Vasco», «en las Islas Baleares». */
export function regEn(f: EsComunidadFichas): string {
  return `en ${f.art}`;
}

/** «de Andalucía», «del País Vasco», «de las Islas Baleares» — la única contracción del
 *  español que importa aquí, resuelta en un sitio y no en siete plantillas. */
export function regDe(f: EsComunidadFichas): string {
  return f.art.startsWith("el ") ? `del ${f.art.slice(3)}` : `de ${f.art}`;
}

/** Claves: el `regionSlug` tal como lo sirve la base de lugares — INGLÉS donde ella lo está. */
export const ES_COMUNIDADES: Readonly<Record<string, EsComunidadFichas>> = {
  andalusia: {
    art: "Andalucía",
    dispersion:
      "Entre el litoral atlántico y la depresión del Guadalquivir no se interpone ninguna montaña, y aun así el poniente mantiene templada la costa de Huelva mientras el valle acumula el calor más alto del continente",
    segundo:
      "Sierra Nevada guarda nieve hasta bien entrado junio a menos de cuarenta kilómetros de un mar que en esas mismas semanas ya está en temporada de baño",
  },
  aragon: {
    art: "Aragón",
    dispersion:
      "La comunidad salta de los poco más de cien metros del Ebro en su salida a los tres mil cuatrocientos del Aneto, y el centro queda tan a resguardo de los dos frentes montañosos que los Monegros no llegan a cuatrocientos milímetros al año",
    segundo:
      "El cierzo baja encajonado entre el Pirineo y el Sistema Ibérico, y en los días que sopla limpia el cielo y rebaja la sensación térmica sin que el termómetro se mueva con él",
  },
  asturias: {
    art: "Asturias",
    dispersion:
      "Del agua a los dos mil seiscientos metros de los Picos de Europa hay menos de cuarenta kilómetros, y en ese tramo la precipitación se dobla sin que medie ninguna frontera administrativa",
    segundo:
      "El viento del sur llega recalentado al descender la cordillera y deja en pleno invierno las temperaturas más altas del año, justo los días en que la vertiente de dentro está nevada",
  },
  "balearic-islands": {
    art: "las Islas Baleares",
    dispersion:
      "La Serra de Tramuntana levanta mil cuatrocientos metros en el noroeste de Mallorca y recoge más del doble de lluvia que el Migjorn llano, que está a cuarenta kilómetros de allí",
    segundo:
      "El mar que rodea las cuatro islas va dos meses por detrás del aire: sostiene los otoños templados y deja el agua todavía fresca en un junio ya caluroso",
  },
  "basque-country": {
    art: "el País Vasco",
    dispersion:
      "La divisoria de aguas parte la comunidad en dos mitades que no se parecen: la vertiente cantábrica recibe lluvia los doce meses, y la llanada alavesa, ya en la cuenca del Ebro, tiene inviernos más fríos y veranos bastante más secos",
    segundo:
      "La galerna entra por el noroeste en tardes de verano y tumba la temperatura más de diez grados en menos de una hora, con el mar levantándose al mismo tiempo",
  },
  "canary-islands": {
    art: "las Islas Canarias",
    dispersion:
      "El alisio choca con las islas altas y deja el mar de nubes colgado en la vertiente norte, de manera que el sur amanece despejado mientras el norte no ve el sol en todo el día",
    segundo:
      "La calima llega del Sáhara en episodios de pocos días y dispara el polvo en suspensión sin que haya cambiado nada en el tiempo propio del archipiélago",
  },
  cantabria: {
    art: "Cantabria",
    dispersion:
      "Unos cuarenta kilómetros separan la playa de los dos mil seiscientos metros de la cumbre, y la Liébana queda al abrigo de un valle interior que llueve mucho menos que la franja de costa",
    segundo:
      "Los días de sur dan en pleno invierno los registros más cálidos de la estación, y son los mismos días en que el pasto seco del monte arde con más facilidad que en agosto",
  },
  "castille-and-leon": {
    art: "Castilla y León",
    dispersion:
      "La meseta del Duero se sostiene entre setecientos y novecientos metros y la cierran montañas por los cuatro lados, así que la cuenca se queda con el aire frío que no tiene por dónde escapar",
    segundo:
      "La niebla de inversión se instala en el fondo del valle en diciembre y aguanta días enteros, mientras a mil quinientos metros de altura luce el sol por encima de ella",
  },
  "castille-la-mancha": {
    art: "Castilla-La Mancha",
    dispersion:
      "El llano manchego a seiscientos metros y las sierras de Alcaraz y Segura por encima de los mil quinientos llevan calendarios distintos, y entre los dos median menos de cien kilómetros",
    segundo:
      "Las tormentas de la tarde se forman primero sobre la sierra y bajan al llano ya avanzada la jornada, de mayo a junio, cuando el suelo calienta y arriba queda todavía humedad",
  },
  extremadura: {
    art: "Extremadura",
    dispersion:
      "Las vegas del Tajo y del Guadiana están a doscientos metros y el borde norte pasa de los dos mil en el Sistema Central, de modo que una misma ola de calor se nota con cinco o seis grados de diferencia según el punto",
    segundo:
      "Casi toda la lluvia del año cae entre noviembre y marzo y el verano se seca del todo: lo que decide el estado del campo es el invierno anterior y no el mes en curso",
  },
  galicia: {
    art: "Galicia",
    dispersion:
      "De las rías a la depresión de Ourense el Atlántico pierde la mano: la costa queda templada los doce meses y el interior sur marca en julio los registros más altos de todo el norte peninsular",
    segundo:
      "La lluvia pasa de más de dos mil milímetros en la serra do Xistral a menos de ochocientos en el valle de Monterrei, y ese salto se recorre en poco más de doscientos kilómetros",
  },
  "la-rioja": {
    art: "La Rioja",
    dispersion:
      "La mitad alta, húmeda y de aire atlántico, y la baja, ya mediterránea y seca, se reparten una comunidad de cien kilómetros de largo con la sierra de la Demanda cerrándola por el sur por encima de los dos mil metros",
    segundo:
      "Lo que marca el año en el viñedo no es el verano sino la helada tardía de abril y mayo: con la vid ya brotada, una sola noche despejada en el fondo del valle basta para quemarla",
  },
  navarre: {
    art: "Navarra",
    dispersion:
      "En ciento sesenta kilómetros de norte a sur se pasa de los más de dos mil milímetros de los valles pirenaicos a los menos de cuatrocientos de las Bardenas Reales, que son medio desierto",
    segundo:
      "El cierzo entra por la Ribera desde el noroeste y el bochorno del sureste le responde en verano; entre los dos se juega la sensación térmica más que la propia temperatura",
  },
};

/** Huecos: {reg} el nombre ya localizado, {en} «en el País Vasco», {de} «del País Vasco»,
 *  {dispersion} OBLIGATORIO en cada plantilla, {segundo} también.
 *
 *  SIETE plantillas para trece fichas, y el número no es decorativo: con tres o con cinco el
 *  reparto degenera, porque `stableHash` multiplica por 31 y 31 ≡ 1 en módulo 3 y en módulo 5 —
 *  el resto sería entonces la suma de los códigos de carácter y no un reparto. Con siete no.
 *  El guardián comprueba que las siete salen de verdad.
 *
 *  Y NINGUNA EMPIEZA POR «El tiempo en {reg}»: esa es palabra por palabra la cabeza de la
 *  `region.metaDesc` española —«El tiempo en {region}, {country}: temperaturas actuales de hasta
 *  80 ciudades…»— que RegionHub imprime en el párrafo INMEDIATAMENTE ENCIMA de este. Dos frases
 *  pegadas que arrancan igual son la dublette más fácil de todas, y el guardián mide esa
 *  superposición concreta en secuencias de cuatro palabras. La primera versión de dos de estas
 *  siete plantillas la tenía. */
/** LA SEMILLA ESTA MEDIDA, NO ELEGIDA POR GUSTO.
 *
 *  Con `stableHash("comunidad", slug) % 7` solo salian CINCO de las siete plantillas: tres
 *  comunidades caian en la 0, tres en la 1, tres en la 3, y las plantillas 2 y 5 no salian
 *  nunca. Trece claves contra siete casillas no reparten solas, y el guardian lo midio antes
 *  de que nadie lo notara. Con esta semilla salen las siete, con un reparto de 3/2/1/1/2/2/2.
 *  Si algun dia entra una comunidad mas (Cataluna, el dia que su hub exista), el guardian se
 *  pondra rojo si el reparto vuelve a dejar una plantilla sin usar — y eso es exactamente lo
 *  que tiene que pasar. */
const ES_SEMILLA = "region-es";

const PLANTILLAS: readonly string[] = [
  "Una sola cifra no describe lo que pasa {en}: la comunidad es lo bastante ancha para llevar dos climas a la vez. {dispersion}. {segundo}.",
  "Quien pone las ciudades {de} una al lado de otra no encuentra azar, sino un patrón que se repite cada estación. {dispersion}. {segundo}.",
  "Una previsión para {reg} tomada como conjunto esconde justo aquello que la parte por dentro. {dispersion}. {segundo}.",
  "Dentro {de} las diferencias pesan a menudo más que las que hay con las comunidades vecinas. {dispersion}. {segundo}.",
  "Lo que se mide {en} depende menos del día que del punto exacto donde esté el termómetro. {dispersion}. {segundo}.",
  "Dos termómetros {de} pueden marcar la misma cifra sin estar midiendo el mismo clima. {dispersion}. {segundo}.",
  "Un mapa {de} pintado de un solo color miente por omisión, y no miente por poco. {dispersion}. {segundo}.",
];

/** Verdadero solo para la página ESPAÑOLA de una comunidad ESPAÑOLA. Las dos mitades, siempre:
 *  el español es oficial en veintiún países y «Galicia» también es una comarca de Costa Rica. */
export function esPaginaComunidad(lang: string, countryCode?: string): boolean {
  return esPaginaEsEs(lang, countryCode);
}

/**
 * El párrafo español de una comunidad autónoma española, o undefined.
 *
 * Cuatro comprobaciones: lengua, país, ficha y —la que no está en las hermanas— que la forma con
 * artículo de la ficha ACABE en el nombre que la página muestra. Si la base de lugares cambiara
 * el nombre mostrado, el párrafo desaparece en vez de nombrar la comunidad de otra manera que el
 * H1 que tiene encima. Como mucho falta un párrafo; nunca aparece uno equivocado.
 */
export function esRegionCopy(
  regionSlug: string,
  lang: string,
  countryCode: string | undefined,
  regionName: string,
): string | undefined {
  if (!esPaginaComunidad(lang, countryCode)) return undefined;
  const f = ES_COMUNIDADES[regionSlug.toLowerCase()];
  if (!f) return undefined;
  if (!f.art.endsWith(regionName)) return undefined;
  const t = PLANTILLAS[stableHash(ES_SEMILLA, regionSlug) % PLANTILLAS.length];
  return t
    .replace(/\{reg\}/g, regionName)
    .replace(/\{en\}/g, regEn(f))
    .replace(/\{de\}/g, regDe(f))
    .replace(/\{dispersion\}/g, f.dispersion)
    .replace(/\{segundo\}/g, f.segundo);
}

/** Para el guardián: las plantillas en crudo. */
export const ES_COMUNIDAD_PLANTILLAS: readonly string[] = PLANTILLAS;
