// ── LOS MUNICIPIOS ESPAÑOLES, SOLO PARA EL ESPAÑOL ─────────────────────────────────────────
//
// Hechos estables por municipio — provincia, comunidad autónoma, tipo de clima, entorno, viento
// local, mar y calima. Esta tabla alimenta ÚNICAMENTE la lengua `es` y ÚNICAMENTE los lugares de
// España (véase ES_CC). Ninguna otra lengua y ningún otro país la leen, y aquí no se traduce
// nada: eso es exactamente el encargo del 06.10.2026, pedido en español para lugares españoles y
// para nada más.
//
// ── POR QUÉ UNA CAPA APARTE Y NO UNA LÍNEA MÁS EN city-desc-overrides ──────────────────────
// El corpus de los retratos de ciudad lo guarda city-desc-overrides.test.ts:131, que exige las
// 34 lenguas para CADA clave. Una entrada solo en español lo pondría en rojo, y escribir las 34
// sería precisamente lo que el encargo excluye. La capa vive por tanto al lado del corpus: lo
// PRECEDE para `es` + España y no lo sustituye en ningún otro sitio. Es la hermana de
// de-city-facts, us-city-facts y fr-city-facts, con el mismo patrón de casa.
//
// ── LA PUERTA ES ESTRICTAMENTE ESPAÑA, Y ESO NO ES PRUDENCIA ───────────────────────────────
//
// El español es lengua oficial en veintiún países (lib/seo/lang-country.ts), y los nombres de
// ciudad se repiten a los dos lados del Atlántico con tamaños muy respetables:
//
//     Barcelona      España (1,69 M)   y   Venezuela (Barcelona, Anzoátegui)
//     Valencia       España (824 k)    y   Venezuela (Valencia, Carabobo, ~1,4 M)
//     Córdoba        España (326 k)    y   Argentina (Córdoba, ~1,4 M)
//     Mérida         España (60 k)     y   México (Yucatán) y Venezuela
//     León           España (125 k)    y   México (Guanajuato, ~1,7 M)
//     Guadalajara    España (93 k)     y   México (Jalisco, ~1,5 M)
//     Cartagena      España (214 k)    y   Colombia (Bolívar)
//     Santiago       Compostela        y   Chile, Cuba, Panamá, República Dominicana
//     Toledo · Salamanca · Valladolid · Soria · Pamplona · Trujillo · La Rioja · Zaragoza …
//
// Una frase sobre «la provincia de Barcelona, en Cataluña» colocada en la Barcelona venezolana no
// es una torpeza de estilo: es un error de hecho. Por eso `esPaginaEsEs` exige el código de país
// ES y no la lista de países hispanohablantes, y por eso el guardián prueba los casos NEGATIVOS
// —Venezuela, Argentina, México, Colombia, Chile— y no los positivos.
//
// ── LA TAUTOLOGÍA QUE EN ESPAÑA NO ES UN CASO RARO, SINO LA MAYORÍA ────────────────────────
//
// En Alemania la regla equivalente nació de tres ciudades-estado («Hamburgo está en Hamburgo»).
// En España casi todas las provincias llevan el nombre de su capital, de modo que
// «Zaragoza, en la provincia de Zaragoza» sería la forma NORMAL y no la excepción: Zaragoza,
// Sevilla, Málaga, Murcia, Córdoba, Granada, Almería, Huelva, Jaén, Cádiz, Valladolid, Burgos,
// León, Palencia, Segovia, Ávila, Zamora, Toledo, Albacete, Cuenca, Guadalajara, Ciudad Real,
// Badajoz, Cáceres, Huesca, Lugo, Ourense, Pontevedra, Girona, Lleida, Tarragona, Alicante,
// Barcelona, Valencia, Castelló, Logroño… son más de treinta de los municipios de esta tabla.
//
// La salida no es redactarlo con cuidado en cada plantilla —eso se olvida una vez y se publica
// treinta veces—, sino `ambitoEn()`: cuando el municipio se llama como su provincia, la frase
// pasa a la comunidad autónoma. Las plantillas no deciden nada; solo colocan {ambito}.
//
// ── QUÉ ESTÁ AQUÍ Y QUÉ NO ────────────────────────────────────────────────────────────────
//
// Medido en la SERP española el 06.10.2026 (consultas «tiempo madrid», «tiempo zaragoza»,
// «clima de sevilla», «calidad del aire madrid», «polen madrid», «radar de lluvia valencia»,
// «índice uv madrid», «temperatura del agua del mar en valencia»):
//
//   LA PROVINCIA        AEMET titula «El Tiempo: Zaragoza (Zaragoza) - Predicción 7 días» y
//                       eltiempo.es «El Tiempo en Zaragoza, Zaragoza - 14 días». Los dos
//                       primeros resultados de cada consulta de ciudad llevan la provincia.
//   LA COMUNIDAD        AccuWeather titula «Tiempo diario en Zaragoza, Aragón, España» y
//                       «Tiempo diario en Sevilla, Andalucía, España». Es el segundo asidero
//                       administrativo del mercado, y por eso están los dos campos.
//   EL CÓDIGO POSTAL    NO está, y es deliberado: no se deduce de nada que haya aquí, habría que
//                       comprobarlo municipio por municipio contra el INE, y vale la regla del
//                       corpus — un dato preciso que no se puede sostener no se sustituye por
//                       otro, se omite.
//
// `viento` solo lleva vientos REGIONALES CON NOMBRE PROPIO —cierzo, terral, levante, galerna,
// tramuntana, alisios, garbí, nordés, ábrego, solano, cerç—. Son palabras que la gente teclea
// («terral en Málaga hoy» y «cierzo Zaragoza hoy» encabezan las búsquedas relacionadas de sus
// ciudades), no cambian de un paso del robot al siguiente, y dicen algo que las casillas de
// valores no dirán nunca. Un municipio sin viento con nombre no recibe ninguno: la regla
// corrige, no inventa.
//
// `calima` tampoco se reparte con mano ancha. Medido el 06.10.2026 en «calima canarias»: hoy,
// mapa, mañana, Tenerife, satélite, Aemet — demanda diaria y perfectamente perenne. Está en las
// ocho entradas canarias y en las tres del Campo de Dalías y el golfo de Almería, donde el polvo
// sahariano es un hecho recurrente del año. En el resto no, aunque alguna vez llegue.
//
// LO QUE SE DEJÓ FUERA A PROPÓSITO: la DANA y la gota fría. Medido en «dana valencia», las
// búsquedas asociadas son víctimas, 2024, 2025, presidente, dónde fue — es demanda de NOTICIA
// sobre una catástrofe con más de doscientos muertos, no demanda perenne de una página de
// previsión. El mecanismo se explica donde corresponde (la vista de inundación), y el término no
// se usa como gancho de búsqueda en ninguna ficha.
import { slugify } from "@/lib/slug";

/** Los códigos de país que «España» abarca aquí: uno solo.
 *
 *  A diferencia de FR_CC, que suma los cinco DROM, España no tiene territorios con código propio
 *  en GeoNames — Ceuta y Melilla van bajo ES, y Canarias y Baleares también. La lista queda por
 *  tanto en un elemento, y se escribe como conjunto por la misma razón que en la capa francesa:
 *  la puerta se lee igual en los cuatro módulos hermanos. */
export const ES_CC: ReadonlySet<string> = new Set(["ES"]);

/** La tipología climática tal como la nombran AEMET y las páginas de clima españolas. Un tipo, no
 *  una temperatura: es verdad en cada paso del robot. */
export type Clima =
  | "mediterraneo"                  // Csa de litoral: Barcelona, Valencia, Málaga, Palma…
  | "mediterraneo-continentalizado" // el interior de la Meseta y el valle del Ebro
  | "oceanico"                      // Cfb de la cornisa cantábrica y Galicia
  | "semiarido"                     // BSk/BSh del sureste: Almería, Murcia, Alicante
  | "subtropical";                  // Canarias

export interface EsMunicipioFichas {
  /** La provincia, escrita como la escribe la SERP española. */
  prov: string;
  /** La comunidad autónoma, en su forma oficial de uso corriente. */
  ccaa: string;
  clima: Clima;
  /** Un grupo PREPOSICIONAL que sitúa el municipio, listo para ir delante de una coma:
   *  «en el valle medio del Ebro, entre los Monegros y el Moncayo». Nunca una oración, nunca un
   *  verbo —se inserta en frases cuyo sujeto está en otro sitio— y nunca el nombre del propio
   *  municipio, que el guardián comprueba con límites de palabra.
   *
   *  Y nunca un paisaje sin punto de referencia: «en el Campo de Dalías» no contesta DÓNDE está
   *  el pueblo, y en el párrafo acabado la indicación va justo detrás del nombre. Esa es la
   *  lección de las cinco `lage` demasiado cortas de la campaña alemana, y de ahí el mínimo de
   *  longitud que exige el guardián. */
  entorno: string;
  /** UN rasgo propio del tiempo de este municipio, como oración principal en minúscula y sin
   *  punto final, para ir detrás de un dos puntos o de un punto y coma.
   *
   *  ── POR QUÉ ESTE CAMPO EXISTE, MEDIDO Y NO SUPUESTO ──────────────────────────────────────
   *
   *  La primera versión de la capa no lo tenía, y el guardián midió lo que pasaba: la
   *  superposición máxima entre dos municipios era del 76,6 % de sus secuencias de seis palabras
   *  (Valladolid ~ León), con una mediana del 16,1 % y 1 035 pares por encima del umbral del
   *  33 %. La causa está a la vista: veintiún municipios de esta tabla comparten comunidad y tipo
   *  de clima, de modo que su párrafo solo se diferenciaba en el nombre, en la provincia y en el
   *  `entorno` — unos cincuenta caracteres de doscientos.
   *
   *  Eso no se arregla redactando de otra manera lo mismo. La lección alemana es explícita: a dos
   *  gemelos se les responde con otro ACCESO, no con otra formulación. Este campo es ese otro
   *  acceso, y es además lo que de verdad pedía el encargo — texto propio de cada ciudad y no una
   *  plantilla con dos palabras cambiadas.
   *
   *  REGLAS: minúscula inicial (va detrás de dos puntos, nunca abre frase), sin punto final, un
   *  verbo conjugado, nunca el nombre del propio municipio, y un MECANISMO geográfico antes que
   *  una cifra — el relieve, el mar, la altitud y la cuenca son verdad en cada paso del robot,
   *  una temperatura concreta no. Donde hay cifra, es de las que no se mueven de un año a otro.
   */
  rasgo: string;
  /** El SEGUNDO rasgo propio, con las mismas reglas de forma que `rasgo` y un acceso distinto:
   *  mientras `rasgo` habla del relieve, del mar, de la altitud y de la cuenca, `matiz` habla del
   *  CALENDARIO — en qué mes está la punta, cuándo llega el agua, qué estación decide el año.
   *
   *  ── POR QUÉ DOS Y NO UNO ──────────────────────────────────────────────────────────────────
   *
   *  Con un solo campo, un municipio cerraba sus DIECINUEVE párrafos con la misma frase: quien
   *  pasaba del radar de lluvia a los pollens volvía a leerla. La capa alemana lleva dos campos
   *  (`praegung` / `zweitens`) exactamente por eso, y la francesa dos proposiciones de clima. La
   *  alternancia va por el RANGO DE LA VISTA, no por un hash, por la misma razón que allí: con
   *  hash, Estrasburgo repetía todavía cuatro de cinco.
   *
   *  Y hay un segundo motivo, medido: `matiz` sirve la demanda MENSUAL que la SERP española pide
   *  por su nombre —«Temperatura media Madrid meses», «…enero», «Precipitaciones Madrid por
   *  meses»—, que ninguna otra parte de la página contesta en prosa.
   *
   *  Las afirmaciones son de nivel regional o de tipo de clima y por eso se sostienen sin
   *  comprobar ciudad por ciudad; donde hay cifra, es de las que no se mueven de un año a otro.
   */
  matiz: string;
  /** El viento regional con nombre, CON su artículo («el cierzo», «la galerna», «los alisios»).
   *  Lleva el artículo puesto porque solo aparece en aposición entre guiones: así ninguna
   *  preposición puede quedar delante («hablar de el cierzo») y ningún verbo detrás, que es lo
   *  que rompería la concordancia entre «los alisios» en plural y «la galerna» en singular.
   *  Es la misma solución que `vent` en la capa francesa, por el mismo motivo. */
  viento?: string;
  /** ¿Está el municipio A ORILLAS del mar?
   *
   *  MEDIDO EL 06.10.2026: «temperatura del agua del mar en valencia» trae un bloque entero de
   *  competencia, y las búsquedas asociadas piden el agua POR MESES («Temperatura mar Valencia
   *  por meses», «Temperatura agua Valencia agosto», «Temperatura agua Valencia junio») y por
   *  playa concreta («Temperatura agua Malvarrosa hoy»). Es el mismo hallazgo que en Francia: en
   *  una ciudad de agua, la temperatura del agua pesa más que cualquier pregunta de previsión.
   *
   *  Se rellena A MANO y nunca se deduce del `entorno`: una regex sobre «costa» atrapa la costera
   *  de un cerro, «puerto» atrapa el puerto fluvial y de montaña, y «mar» aparece dentro de
   *  «marisma» y de «Marbella». Lo mismo que obligó a la capa francesa a curar su campo `eau`. */
  mar?: boolean;
  /** ¿Es la calima un hecho recurrente del año aquí? Solo Canarias y el sureste árido. */
  calima?: boolean;
}

/** ── LAS DIECINUEVE COMUNIDADES, A MANO ────────────────────────────────────────────────────
 *
 *  El español no contrae la preposición con el artículo salvo en `de + el = del` y `a + el = al`,
 *  de modo que esto es mucho más corto que la tabla de los setenta y cuatro departamentos
 *  franceses. Pero no es automático: unas comunidades llevan artículo y otras no, y la ortografía
 *  no lo dice — «en Andalucía» pero «en el País Vasco», «en Canarias» pero «en las Illes
 *  Balears», «en Aragón» pero «en la Región de Murcia». Y la forma con `de` cambia con ello:
 *  «de Andalucía», «del País Vasco», «de las Illes Balears».
 *
 *  Una comunidad que faltara no inventaría nada: `ccaaEn` devuelve undefined y las plantillas que
 *  la usan salen del sorteo. La regla corrige, no adivina. */
const CCAA_EN: Readonly<Record<string, string>> = {
  "Andalucía": "en Andalucía",
  "Aragón": "en Aragón",
  "Asturias": "en Asturias",
  "Canarias": "en Canarias",
  "Cantabria": "en Cantabria",
  "Castilla y León": "en Castilla y León",
  "Castilla-La Mancha": "en Castilla-La Mancha",
  "Cataluña": "en Cataluña",
  "Ceuta": "en Ceuta",
  "Comunidad de Madrid": "en la Comunidad de Madrid",
  "Comunitat Valenciana": "en la Comunitat Valenciana",
  "Extremadura": "en Extremadura",
  "Galicia": "en Galicia",
  "Illes Balears": "en las Illes Balears",
  "La Rioja": "en La Rioja",
  "Melilla": "en Melilla",
  "Navarra": "en Navarra",
  "País Vasco": "en el País Vasco",
  "Región de Murcia": "en la Región de Murcia",
};

/** «en Andalucía», «en el País Vasco» — o undefined si la comunidad no está en la tabla. */
export function ccaaEn(ccaa: string): string | undefined {
  return CCAA_EN[ccaa];
}

/** ── LAS PROVINCIAS, TAMBIÉN A MANO ───────────────────────────────────────────────────────
 *
 *  Y por la misma razón que las comunidades: la forma natural NO se deduce del nombre. «en la
 *  provincia de Albacete» está bien, pero «en la provincia de Asturias» no es como se dice —
 *  Asturias, Cantabria, Navarra, La Rioja, Madrid, Murcia y Baleares son uniprovinciales y se
 *  nombran por su territorio, no por su provincia. Y las tres vascas se nombran a secas, «en
 *  Bizkaia», sin el rodeo administrativo.
 *
 *  Una provincia que faltara no inventa nada: `ambitoEn` devuelve undefined y las plantillas que
 *  usan {ambito} salen del sorteo. Es la misma mecánica que DEP_IN en la capa francesa, y existe
 *  por el mismo motivo: una preposición mal puesta se lee en la primera línea de la página. */
const PROV_EN: Readonly<Record<string, string>> = {
  // Uniprovinciales y ciudades autónomas: se nombra el territorio, no la provincia.
  "Madrid": "en la Comunidad de Madrid",
  "Murcia": "en la Región de Murcia",
  "Asturias": "en Asturias",
  "Cantabria": "en Cantabria",
  "Navarra": "en Navarra",
  "La Rioja": "en La Rioja",
  "Illes Balears": "en las Illes Balears",
  "Ceuta": "en Ceuta",
  "Melilla": "en Melilla",
  // Las tres vascas, a secas, como las nombra el país.
  "Álava": "en Álava",
  "Bizkaia": "en Bizkaia",
  "Gipuzkoa": "en Gipuzkoa",
  // Las demás, con el rodeo normal.
  "A Coruña": "en la provincia de A Coruña",
  "Albacete": "en la provincia de Albacete",
  "Alicante": "en la provincia de Alicante",
  "Almería": "en la provincia de Almería",
  "Ávila": "en la provincia de Ávila",
  "Badajoz": "en la provincia de Badajoz",
  "Barcelona": "en la provincia de Barcelona",
  "Burgos": "en la provincia de Burgos",
  "Cáceres": "en la provincia de Cáceres",
  "Cádiz": "en la provincia de Cádiz",
  "Castellón": "en la provincia de Castellón",
  "Ciudad Real": "en la provincia de Ciudad Real",
  "Córdoba": "en la provincia de Córdoba",
  "Cuenca": "en la provincia de Cuenca",
  "Girona": "en la provincia de Girona",
  "Granada": "en la provincia de Granada",
  "Guadalajara": "en la provincia de Guadalajara",
  "Huelva": "en la provincia de Huelva",
  "Huesca": "en la provincia de Huesca",
  "Jaén": "en la provincia de Jaén",
  "Las Palmas": "en la provincia de Las Palmas",
  "León": "en la provincia de León",
  "Lleida": "en la provincia de Lleida",
  "Lugo": "en la provincia de Lugo",
  "Málaga": "en la provincia de Málaga",
  "Ourense": "en la provincia de Ourense",
  "Palencia": "en la provincia de Palencia",
  "Pontevedra": "en la provincia de Pontevedra",
  "Santa Cruz de Tenerife": "en la provincia de Santa Cruz de Tenerife",
  "Segovia": "en la provincia de Segovia",
  "Sevilla": "en la provincia de Sevilla",
  "Soria": "en la provincia de Soria",
  "Tarragona": "en la provincia de Tarragona",
  "Teruel": "en la provincia de Teruel",
  "Toledo": "en la provincia de Toledo",
  "Valencia": "en la provincia de Valencia",
  "Valladolid": "en la provincia de Valladolid",
  "Zamora": "en la provincia de Zamora",
  "Zaragoza": "en la provincia de Zaragoza",
};

/** Las dos tablas crudas, para el guardián. */
export const ES_CCAA_EN = CCAA_EN;
export const ES_PROV_EN = PROV_EN;

/**
 * El ámbito administrativo del municipio como GRUPO PREPOSICIONAL, sin tautología jamás.
 *
 * Cuando el municipio se llama igual que su provincia —el caso de más de treinta entradas de esta
 * tabla, porque en España la provincia toma el nombre de su capital— la frase sube a la comunidad
 * autónoma. Así «Zaragoza, en la provincia de Zaragoza» no puede ocurrir ni por descuido, y la
 * plantilla no tiene que saber nada del asunto.
 *
 * La comparación va por `slugify` y no por minúsculas, y eso NO es cosmética: con minúsculas,
 * «A Coruña» contra «A Coruña» coincide pero «a-coruna» contra «A Coruña» no, y el llamante no
 * promete cuál de los dos pasa. Por slug los dos llegan a «a-coruna» y la tautología queda
 * cerrada por las dos vías. Lo mismo vale para «Gasteiz / Vitoria» y «Castelló de la Plana».
 *
 * Y HAY UN SEGUNDO ESCALÓN, que CEUTA Y MELILLA obligan a poner: en las dos ciudades autónomas el
 * municipio, la provincia y la comunidad son la MISMA palabra, de modo que subir a la comunidad
 * no arregla nada y produce «Ceuta, en Ceuta». Cuando eso pasa, la función devuelve undefined y
 * las plantillas que usan {ambito} salen del sorteo: queda el párrafo sin ámbito, que es correcto,
 * en lugar del párrafo con una tautología, que no lo es. Es la regla cuarta de la campaña
 * alemana —«Hamburgo está en Hamburgo»— con un caso más que allí no existía.
 */
export function ambitoEn(f: EsMunicipioFichas, nombre: string): string | undefined {
  if (slugify(nombre) !== slugify(f.prov)) return PROV_EN[f.prov];
  return slugify(nombre) === slugify(f.ccaa) ? undefined : ccaaEn(f.ccaa);
}

/**
 * La provincia a secas, para los huecos donde va entre paréntesis o detrás de una coma — o
 * undefined cuando el municipio se llama igual que ella.
 *
 * Sin esto, «{nombre} ({prov})» rinde «Zaragoza (Zaragoza)» en las más de treinta capitales que
 * dan nombre a su provincia. Que AEMET titule justamente así —«El Tiempo: Zaragoza (Zaragoza)»—
 * no lo convierte en buena prosa: en un título de resultado es una etiqueta, y en mitad de un
 * párrafo es un descuido.
 */
export function provSinTautologia(f: EsMunicipioFichas, nombre: string): string | undefined {
  return slugify(nombre) === slugify(f.prov) ? undefined : f.prov;
}

/** El nombre del clima tal como lo escribe una página española, para ir detrás de «un» / «el». */
export const CLIMA_NOMBRE: Readonly<Record<Clima, string>> = {
  "mediterraneo": "clima mediterráneo",
  "mediterraneo-continentalizado": "clima mediterráneo continentalizado",
  "oceanico": "clima oceánico",
  "semiarido": "clima semiárido",
  "subtropical": "clima subtropical oceánico",
};

/** La MECÁNICA del tipo de clima: una oración de relativo que explica por qué el año se comporta
 *  así. Va detrás de «el régimen en el que …», de modo que empieza por sujeto y verbo.
 *
 *  Estas frases son de TIPO, no de municipio, y por eso son defendibles sin comprobar ciudad por
 *  ciudad: lo que dicen vale para toda la clase. Lo que distingue a dos municipios de la misma
 *  clase es su `entorno`, que es obligatorio en cada plantilla por esa misma razón. */
export const CLIMA_MECANICA: Readonly<Record<Clima, string>> = {
  "mediterraneo": "el verano se seca casi por completo y el agua del año llega en otoño",
  "mediterraneo-continentalizado": "el mar queda lejos para templar las noches, y el verano es seco y el invierno frío",
  "oceanico": "los frentes atlánticos entran todo el año y no hay estación seca",
  "semiarido": "la lluvia anual no cubre lo que la evaporación se lleva",
  "subtropical": "el alisio y la corriente fría recortan el verano por arriba y el invierno por abajo",
};

/** La SEGUNDA mecánica del mismo clima, para que un municipio que aparece en diecinueve vistas no
 *  cierre seis párrafos con la misma frase de ciento cincuenta caracteres.
 *
 *  La alternancia va por el RANGO de la vista y no por un hash: con hash, Estrasburgo repetía
 *  todavía cuatro de cinco en la capa francesa. Mismo motivo que `praegung`/`zweitens` en
 *  de-city-facts. */
export const CLIMA_MECANICA_2: Readonly<Record<Clima, string>> = {
  "mediterraneo": "la brisa marina rebaja la tarde y sube la humedad a cambio",
  "mediterraneo-continentalizado": "el cielo despejado deja entrar el sol de día y escapar el calor de noche",
  "oceanico": "pesan más los días de lluvia que los litros que cae cada uno",
  "semiarido": "los totales del año dependen de unos pocos episodios",
  "subtropical": "la altitud y la orientación deciden más que el mes del calendario",
};

/** La TERCERA, y existe por una medición: con dos tablas, el bloque del clima era idéntico en la
 *  mitad de las vistas de dos municipios del mismo tipo. Con tres, en un tercio.
 *
 *  Y las tres son CORTAS a propósito. La primera versión gastaba hasta 167 caracteres en esta
 *  frase, y al medir la superposición entre páginas se vio por qué eso era un problema: en
 *  `/solar` de Málaga y de Badajoz, el 78 % de las secuencias de seis palabras coincidía, y el
 *  bloque del clima era el culpable — pesaba más que el `entorno` y el campo propio juntos. Una
 *  explicación de tipo que ocupa dos tercios del párrafo convierte a todo el tipo en una sola
 *  página repetida. */
export const CLIMA_MECANICA_3: Readonly<Record<Clima, string>> = {
  "mediterraneo": "el mar sigue caliente cuando ya entra aire frío en altura",
  "mediterraneo-continentalizado": "la lluvia llega en dos tandas cortas, en primavera y en otoño",
  "oceanico": "el mar nunca deja que el aire se seque del todo",
  "semiarido": "el suelo retiene poco y el agua que cae se va en horas",
  "subtropical": "la misma isla reparte varios climas según la cara y la altura",
};

/** Lo que una ficha necesita saber del lugar. Deliberadamente mínimo: el mismo objeto que ya
 *  viajan las vistas, sin un campo nuevo que haya que enhebrar por veinte componentes. */
export interface EsMunicipioRef {
  name: string;
  countryCode?: string;
  slug?: string;
  shadowed?: boolean;
}

/** `true` solo para la página ESPAÑOLA de un lugar ESPAÑOL. Las dos condiciones, siempre.
 *
 *  Sin `countryCode` responde `false`: un llamante que no lo pase no puede abrir una página por
 *  descuido. Y el código se compara en mayúsculas porque el almacén de lugares no promete el
 *  caso. */
export function esPaginaEsEs(lang: string, countryCode?: string): boolean {
  return lang === "es" && !!countryCode && ES_CC.has(countryCode.toUpperCase());
}

// ── LA TABLA ──────────────────────────────────────────────────────────────────────────────────
//
// EL INVENTARIO DE TRABAJO SALE DE LA SITEMAP DE PRODUCCIÓN, no de una estimación. Los siete
// trozos `cities-0..6.xml` traen 516 URL `/weather/spain/<slug>` indexables, y de esas 516 hay
// 47 entre las 192 que llevan población conocida que NO son municipios sino distritos y barrios:
// los veintitantos distritos de Madrid (Latina, Carabanchel, Chamberí, Retiro, Usera, Tetuán,
// Arganzuela, Chamartín, Hortaleza, Villaverde, Moratalaz, Moncloa-Aravaca, Vicálvaro, Aluche,
// Ventas, Numancia, Vista Alegre, Las Águilas, Pinar del Rey, Vallecas, Villa de Vallecas,
// Puente de Vallecas, Pueblo Nuevo, Fuencarral, Fuencarral-El Pardo, Ciudad Lineal, San Blas-
// Canillejas), los de Barcelona (Eixample, Sants-Montjuïc, Horta-Guinardó, Nou Barris, Gràcia,
// Sant Andreu, Ciutat Vella, Sarrià-Sant Gervasi, Les Corts, Sagrada Família, la Nova Esquerra
// de l'Eixample, Sant Gervasi - Galvany), Delicias en Zaragoza, Gamonal en Burgos, Santutxu en
// Bilbao, Algorta en Getxo, el Grao de Murviedro en Sagunto, Centro en Las Palmas y la Campiña.
//
// UNO DE ELLOS NO SE PODÍA DISTINGUIR POR EL NOMBRE, y lo decidieron las COORDENADAS:
//
//     slug `centro`      28,13 N / 15,43 O →  el distrito Centro de LAS PALMAS, no el de Madrid
//
// ── Y `salamanca` SIGUE SIN DECIDIR, A PROPÓSITO ──────────────────────────────────────────
//
// El conjunto de datos lleva DOS Salamancas españolas, y la más grande no es la ciudad:
//
//     Salamanca   40,43 N / 3,68 O   147 707 hab.   el distrito de MADRID
//     Salamanca   40,97 N / 5,66 O   144 825 hab.   la CIUDAD de Castilla y León
//
// Por la regla de los slugs ambiguos, el slug sirve al lugar más poblado — aquí el distrito
// madrileño, por menos de tres mil habitantes de diferencia. Y el retrato que ya se publica en
// `es/salamanca` (city-desc-overrides/batch-22.ts) describe la CIUDAD: «El Tormes atraviesa la
// meseta […] y pasa al pie de {name}». El Tormes pasa a doscientos kilómetros del distrito.
//
// Es el mismo error que `us/peoria`, pero esta vez NO se arregla aquí ni se adivina: quien decide
// es la página servida (su H1 y las coordenadas de su JSON-LD), y el 06.10.2026 la capa dinámica
// de producción no respondía — ni esta URL ni la portada. Una ficha puesta a medias sería peor
// que ninguna: si el slug fuese la ciudad, «en Castilla y León» es correcto, y si fuese el
// distrito, está mal en las treinta y cuatro lenguas a la vez.
//
// YA SE COMPROBÓ, el 07.10.2026, y el slug es el DISTRITO: H1 «El tiempo en Salamanca (Comunidad
// de Madrid)», coordenadas 40,43 N / 3,68 O. `es/salamanca` se queda por tanto sin ficha para
// siempre y no «de momento». La anotación vive también en la ratchet de es-city-copy.test.ts.
//
// ── LA SITEMAP NO ES EL INVENTARIO INDEXABLE, Y EL UMBRAL NO ES 20 000 ────────────────────
//
// El trabajo de los días 06 y 07.10.2026 salió de la sitemap de producción: 516 URL bajo
// /weather/spain/, de las que 348 son municipios de verdad. Esa lista NO es el conjunto de
// páginas indexables, y el 07.10 se midió por qué.
//
// `cityIndexRobots` (lib/seo/robots.ts) deja pasar un lugar si NO está en sombra y si
// `pop >= PRIMARY_CITY_MIN_POP` (20 000) **o** su `featureCode` es de sede administrativa
// —PPLC, PPLA, PPLA2, PPLA3, PPLG—. En España GeoNames asigna **PPLA3 al núcleo principal de
// CADA municipio**: en el volcado ES.txt del 07.10.2026 hay 5 935 filas PPLA3. La sitemap
// promociona por población; la puerta de la página deja pasar por rango administrativo. De ahí
// que `osuna` (17 851) y `callosa-de-segura` (17 924) contesten 200, autocanónicas y sin
// noindex, estando por DEBAJO del suelo.
//
// Medido contra Wikidata (P772, el código INE del municipio) y GeoNames, los dos el 07.10.2026:
//
//     431   municipios españoles de 20 000 habitantes o más
//     413   de ellos con página indexable
//     341   de ellos ya con ficha antes del 07.10
//      72   hueco — de los que 69 son hueco de verdad
//      18   no indexables: en sombra (`salamanca`, `castrillon`) o bajo el suelo sin rango de
//           sede (`benalmadena-costa`, `renedo`, `petrel`, `egues-ibiriku`, `ames`, …)
//
// Y los municipios de 15 000 a 20 000 habitantes tienen página indexable por esa misma
// exención. Esa era «la campaña siguiente», y está cerrada: el recuento va justo debajo.
//
// ── LA FRANJA DE 15 000 A 20 000, CONTADA DE NUEVO (08./09.10.2026) ───────────────────────
//
// El párrafo anterior decía «97 municipios MÁS». Esa cifra NO se heredó: se volvió a levantar
// desde las fuentes, y sale otra. Las fuentes, las dos del mismo día:
//
//   GeoNames ES.txt   volcado completo de España (download.geonames.org/export/dump/ES.zip),
//                     30 655 filas de clase P utilizables, 6 034 de ellas PPLA3. Es la MISMA
//                     fuente de la que se carga el almacén de lugares de producción
//                     (scripts/load-geonames-db.mjs), no una lista auxiliar.
//   Wikidata          SPARQL sobre P772 (el código INE del municipio) y P1082. 8 133 municipios
//                     en total, que es el número de municipios que tiene España.
//
// Y se leyó DOS VECES, por caminos distintos: el valor «truthy» de P1082 y la serie completa de
// declaraciones con su P585, quedándose con la más reciente. Las dos lecturas dan **132**
// municipios en la franja y coinciden municipio por municipio — ninguno sobra ni falta en una
// respecto de la otra. Esa coincidencia es la razón para fiarse de la cifra.
//
//   132   filas de Wikidata con población entre 15 000 y 20 000
//    −1   Fuencarral, que NO es un municipio: código INE 28509 y cifra de 2005, porque fue
//         anexionado a Madrid en 1950. Wikidata conserva el municipio histórico con su último
//         censo, y el slug `fuencarral` sirve hoy al DISTRITO madrileño (PPLX a 723 m). Como esa
//         página SÍ es indexable, el caso parece un hueco de verdad hasta que se lo mide.
//   131   municipios de verdad en la franja
//    99   con página indexable (estado + canónica + robots, medidos uno por uno en producción)
//    32   sin página indexable: contestan 200 y `noindex, follow`
//     0   sin ficha a propósito
//
// SE CERRÓ EN DOS SESIONES QUE TRABAJARON EN PARALELO, y conviene decirlo porque la tabla no lo
// enseña: 64 de las 99 entraron con v1.39.91 y las 35 restantes —Madrid, Aragón, las dos
// Castillas, Extremadura, Canarias, Illes Balears, Asturias, Cantabria, Navarra y el resto— con
// esta. Las dos listas se midieron por separado y se solapan sin contradecirse: las 64 son un
// subconjunto exacto de las 99, y ninguna de las dos sesiones puso una ficha donde la otra ya
// había puesto otra.
//
// CÓMO SE RECONOCE EL MUNICIPIO DISUELTO, Y CÓMO NO. Por la FECHA de la cifra: 131 de las 132
// llevan `2025-01-01` y una sola `2005-01-01`. El número INE alto NO sirve de criterio —
// Barañáin (31901), Lasarte-Oria (20902), Zizur Mayor (31907) y Santomera (30901) también
// tienen un 9xx y son municipios de CREACIÓN reciente, perfectamente vigentes.
//
// `cabra` CAMBIÓ DE FRANJA ENTRE LAS DOS CAMPAÑAS. La de los 20 000 la midió por encima del
// umbral (GeoNames le da 21 352) y la dejó sin línea; el padrón de 1 de enero de 2025 la sitúa
// en 19 986 y Wikidata en 19 995. Las dos lecturas la ponen por debajo, de modo que pertenece a
// esta franja. Un municipio en el filo no es el error de nadie: es la razón de medir la
// población contra la FUENTE y no contra la campaña anterior.
//
// ── LA TRAMPA DEL SLUG, OTRA VEZ, Y ESTA VEZ VISTA ANTES DE ESCRIBIR ──────────────────────
//
// La campaña anterior descubrió tarde que `rosas`, `ribeira` y `sant-josep` servían a otro
// lugar que el que su ficha describía. En esta franja la misma clase apareció DOS veces, y se
// vio antes de escribir una línea porque cada candidato se midió por su página:
//
//     slug `vivero`    el nombre castellano de Viveiro — pero la página de ese slug es OTRO
//                      lugar y lleva `noindex`. La del municipio es `es/viveiro`, y ahí está la
//                      ficha. Escribirla en `vivero` habría puesto el texto en una página
//                      noindex de otro sitio.
//     slug `mos`       lo sostiene un lugar de LUGO (pop. 14 650); el municipio de Pontevedra
//                      que se llama así no tiene fila propia en el volcado, y su página
//                      (`guizan`) es noindex. No lleva ficha, y es correcto.
//
// El nombre a solas habría elegido el slug equivocado en NUEVE de los 131: canovelles,
// laudio-llodio, poio, viveiro, guizan, sotrondio, lasarte, leliana y el-arahal. Lo que lo
// evitó fue medir la PÁGINA: por municipio, un conjunto de candidatos sacado del nombre
// castellano, de todas las etiquetas y alias de Wikidata en es/ca/gl/eu y de las filas de
// GeoNames a menos de 6 km —317 slugs para 132 municipios—, y la página del municipio es la
// que lleva sus coordenadas en el JSON-LD a menos de 8 km.
//
// ── LOS ALIAS QUE CANONIZAN SOBRE UN SLUG YA CUBIERTO ─────────────────────────────────────
//
// Medidos, no supuestos. Los que un lector podría teclear de verdad:
//
//     callosa-del-segura       → es/callosa-de-segura        cubierto
//     san-celoni               → es/sant-celoni              cubierto
//     villalvilla              → es/villalbilla              cubierto
//     guardamar-de-segura      → es/guardamar-del-segura     cubierto
//     mungia-munguia           → es/mungia                   cubierto
//     hondarribi               → es/hondarribia              cubierto
//     ejea                     → es/ejea-de-los-caballeros    cubierto
//     pasaia-pasajes           → es/pasaia                   cubierto
//     viveiro-vivero           → es/viveiro                  cubierto
//
// Ninguno necesita ficha: la canónica ya apunta a la página que la tiene.
//
// Y UN HALLAZGO QUE NO ES DE ESTA CAPA, pero que la medición dejó a la vista: el resolutor
// acepta un slug que no conoce y lo sirve con la página de un lugar de nombre PARECIDO, con
// 200 y canónica propia de ese otro lugar, a cientos de kilómetros —
// `villa-de-santa-brigida` → `villa-de-ves` (1 809 km), `caldas-de-montbuy` → `caldas-de-reis`
// (898 km), `cabezas-de-san-juan` → `cabezas-del-pozo` (455 km), `xiva-de-bunyol` → `bunyola`
// (294 km), `cuart-de-la-uerba` → `quart-de-poblet` (que además SÍ tiene ficha). Son 42 casos
// entre los candidatos de esta campaña. Ninguno está en la sitemap y ninguno se corrige aquí:
// queda anotado porque es la clase «slug inventado por parecido de nombre», y el sitio la
// resuelve con un 200 en lugar de un 404.
//
// ── LOS QUE SE QUEDAN SIN FICHA A PROPÓSITO, Y NO ES OLVIDO ───────────────────────────────
//
// Todos contestan 200, son autocanónicos y no llevan noindex, de modo que la comprobación
// mecánica los cuenta como hueco. No lo son, y por dos razones distintas.
//
// UNA SEGUNDA PÁGINA DEL MISMO MUNICIPIO. Una ficha ahí duplicaría el texto en lugar de
// añadirlo:
//
//     realejo-alto   35 963   a 4,2 km de `los-realejos` (36 405), medido el 08.10.2026 en
//                             28,376/−16,586 y 28,385/−16,583 — un municipio, dos páginas
//
// EL SLUG NO ES EL LUGAR QUE LA FICHA DESCRIBIRÍA. Los tres casos de esta clase están
// documentados en su sitio, junto a la clave a la que se mudó el texto:
//
//     rosas          el barrio de Ciudad Lineal, Madrid       — la ficha está en `roses`
//     ribeira        una aldea del interior de Pontevedra     — en `santa-uxia-de-ribeira`
//     sant-josep     un barrio de L'Hospitalet de Llobregat   — en `sant-josep-de-sa-talaia`
//
// LA MEDIDA QUE LOS ENCONTRÓ, porque la lección es el método: cada ficha contra el código de
// provincia de la fila que SOSTIENE su slug en el volcado de GeoNames. Dos de los tres saltaron
// ahí; el tercero (`sant-josep`) se escapó porque es la única clave sin fila en el volcado de
// hoy — la producción corre sobre una carga anterior — y una clave sin fila no se puede comparar
// con nada. Ese hueco se cierra midiendo la página, no afinando la comprobación.
//
// Ninguno de los tres es un slug ambiguo, de modo que la ratchet de es-city-copy.test.ts no los
// habría visto: una sola fila no sombreada sostiene cada uno, y es la fila equivocada.
//
// Las claves son `es/<slug>` con el slug tal como lo escribe la sitemap, y un guardián compara
// cuántas claves escribe este FICHERO con cuántas conoce el tiempo de ejecución — la lección del
// espacio duro que hizo invisible una línea francesa para las herramientas sin que `tsc` dijera
// nada.
const FICHAS: Readonly<Record<string, EsMunicipioFichas>> = {
  // ── Comunidad de Madrid ──────────────────────────────────────────────────────────────────
  "es/madrid": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el centro de la Meseta, al pie de la sierra de Guadarrama",
    rasgo: "la sierra frena los frentes del noroeste, y la ciudad recibe bastante menos lluvia que las montañas que se ven desde ella",
    matiz: "enero es el mes frío y julio el caluroso, y entre la mínima de uno y la máxima del otro caben más de treinta grados",
  },
  "es/mostoles": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el llano del suroeste madrileño, a más de seiscientos metros",
    rasgo: "el llano no ofrece abrigo ninguno, de modo que una entrada de aire frío se nota aquí antes que en la capital",
    matiz: "la lluvia se reparte entre abril y noviembre, y julio y agosto quedan prácticamente en blanco",
  },
  "es/alcala-de-henares": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Henares, al este de la comarca madrileña",
    rasgo: "el fondo del valle acumula aire frío en las noches de calma y amanece con escarcha cuando el páramo de al lado no la tiene",
    matiz: "las heladas se cuentan por decenas de noches entre diciembre y febrero, y alguna alcanza ya el mes de abril",
  },
  "es/fuenlabrada": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor que une la capital con Toledo, a casi setecientos metros",
    rasgo: "a esta altura el termómetro baja de noche más de lo que la cercanía a la capital haría esperar",
    matiz: "mayo y octubre son los meses que reparten casi toda el agua del año",
  },
  "es/leganes": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "al sur de la capital, en la terraza alta del Manzanares",
    rasgo: "la terraza queda por encima de la niebla que se forma en el cauce, y eso se nota en las mañanas de invierno",
    matiz: "el calor sube de forma sostenida de junio a agosto y cae de golpe en la segunda mitad de septiembre",
  },
  "es/getafe": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el llano del sur madrileño, junto al cerro de los Ángeles",
    rasgo: "el cerro aislado desvía poco el viento, así que las rachas del suroeste llegan limpias y sin frenar",
    matiz: "los meses de más viento son febrero y marzo, cuando los frentes pasan todavía con fuerza",
  },
  "es/alcorcon": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "inmediatamente al suroeste de la capital, en el mismo llano sin abrigo",
    rasgo: "comparte con la capital hasta la hora del atardecer, pero sin su masa de edificios pierde el calor nocturno antes",
    matiz: "diciembre y enero concentran los días de cielo cubierto, y julio apenas tiene uno",
  },
  "es/torrejon-de-ardoz": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del Henares, al este de la capital",
    rasgo: "el corredor canaliza el viento del nordeste y lo acelera, y por él bajan también las nieblas del río",
    matiz: "la niebla es cosa de diciembre y enero, y en verano desaparece por completo",
  },
  "es/alcobendas": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del norte madrileño, sobre el páramo del Jarama",
    rasgo: "el páramo está algo más alto y más expuesto que el fondo del valle, y la diferencia se mide sobre todo en las mínimas",
    matiz: "mayo reparte las tormentas de tarde y diciembre las lluvias de frente, con julio y agosto en seco",
  },
  "es/parla": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el sur de la comarca madrileña, sobre un llano sin abrigo de relieve",
    rasgo: "sin relieve que lo proteja, el viento del suroeste barre el llano de punta a punta",
    matiz: "el viento del suroeste es más frecuente en el paso del invierno a la primavera que en cualquier otra época",
  },
  "es/las-rozas-de-madrid": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el piedemonte del Guadarrama, al noroeste de la capital",
    rasgo: "el piedemonte recoge algo más de lluvia que el centro de la cuenca, y la nieve cuaja aquí algún día más",
    matiz: "la nieve es posible de diciembre a marzo, aunque rara vez aguanta en el suelo más de un día",
  },
  "es/pozuelo-de-alarcon": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "entre la capital y el monte de El Pardo, en terreno ondulado",
    rasgo: "el arbolado y las vaguadas del oeste rebajan la temperatura nocturna respecto al asfalto de la capital",
    matiz: "las noches de verano bajan aquí de los veinte grados con más frecuencia que en el centro de la capital",
  },
  "es/coslada": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del Henares, pegada al aeropuerto de Barajas",
    rasgo: "es uno de los puntos más despejados del entorno, y el viento se mide aquí sin obstáculos que lo desvíen",
    matiz: "marzo y abril son los meses de más racha y agosto el de más calma, con la lluvia repartida entre mayo y noviembre y un julio prácticamente seco",
  },
  "es/san-sebastian-de-los-reyes": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del norte madrileño, sobre el llano del Jarama",
    rasgo: "la llanada del norte se enfría de noche con rapidez porque el aire frío baja de la sierra y se queda",
    matiz: "las heladas empiezan en noviembre y se alargan hasta bien entrado marzo, con enero como mes más frío y julio y agosto sin apenas una tormenta",
  },
  "es/valdemoro": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el llano del sur madrileño, camino de Aranjuez",
    rasgo: "el sur de la comarca es más seco y más caluroso en verano que el piedemonte del noroeste",
    matiz: "el periodo seco se extiende de junio a septiembre, cuatro meses sin apenas una tormenta",
  },
  "es/rivas-vaciamadrid": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la confluencia del Jarama y el Manzanares, al sureste de la capital",
    rasgo: "en la confluencia el aire frío se estanca y la niebla puede durar toda la mañana mientras el páramo está al sol",
    matiz: "las nieblas de inversión son de diciembre y enero, y pueden no levantar en toda la jornada",
  },
  "es/majadahonda": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el piedemonte del noroeste madrileño, junto al monte del Pilar",
    rasgo: "el encinar de al lado mantiene algo más de humedad en el aire que el llano abierto del sur",
    matiz: "noviembre y abril reparten el agua del año, y de julio a septiembre el encinar se seca por completo",
  },
  "es/collado-villalba": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el piedemonte del Guadarrama, a más de novecientos metros",
    rasgo: "a esta altura la nieve es un hecho corriente de cada invierno y no la rareza que es en la capital",
    matiz: "los días de nieve se concentran entre enero y marzo, y las heladas duran de noviembre a abril",
  },
  "es/aranjuez": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la confluencia del Tajo y el Jarama, en una vega de huertas",
    rasgo: "las dos vegas juntas forman la trampa de aire frío más conocida de la región, con heladas tardías entradas ya en primavera",
    matiz: "las heladas tardías de abril son el riesgo del año para la huerta, mucho más que el frío de enero",
  },
  "es/boadilla-del-monte": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en las lomas del oeste madrileño, sobre el arroyo de la Vega",
    rasgo: "las lomas del oeste quedan algo más altas que el valle y pierden el calor antes al caer la tarde",
    matiz: "la lluvia de otoño llega en noviembre y la de primavera en mayo, con un verano entero sin nada entre las dos",
  },
  "es/arganda": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Jarama, al sureste de la comarca madrileña",
    rasgo: "el valle encajado retiene el aire frío del amanecer y suma grados a la tarde de verano",
    matiz: "agosto es el mes de máximas más altas y enero el de las mínimas más bajas, sin apenas transición entre ellos",
  },
  "es/arroyomolinos": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el llano del suroeste madrileño, sobre terreno abierto y sin relieve",
    rasgo: "no hay nada que frene el viento, y las noches despejadas se enfrían más que en la capital",
    matiz: "mayo y noviembre reparten el agua del año, y julio y agosto quedan en seco",
  },
  "es/ciempozuelos": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Jarama, en el extremo sur de la Comunidad de Madrid",
    rasgo: "la vega es un fondo de valle, y en las noches de invierno la niebla se queda ahí mientras el páramo de encima está despejado",
    matiz: "la amplitud entre la madrugada y la tarde pasa de quince grados buena parte del año, y en agosto es cuando más se nota",
  },
  "es/colmenar-viejo": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la rampa del Guadarrama, a casi novecientos metros al norte de Madrid",
    rasgo: "esos casi novecientos metros se notan: el verano pierde dos o tres grados respecto a la capital y el invierno los gana al revés",
    matiz: "el viento del noroeste baja de la sierra limpio y seco, y es el que se lleva la calima de Madrid en pocas horas",
  },
  "es/galapagar": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el piedemonte del Guadarrama, sobre un berrocal de granito",
    rasgo: "el granito del berrocal devuelve de noche el calor del día, y eso suaviza unas noches que por altura serían más frías",
    matiz: "entre diciembre y febrero hiela en más de la mitad de las noches, y cae alguna nevada que en Madrid no se ve",
  },
  "es/mejorada-del-campo": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la confluencia del Jarama y el Henares, al este de Madrid",
    rasgo: "la gravera y el agua del río dejan el suelo húmedo, y eso retrasa el calentamiento de la mañana aunque el día sea despejado",
    matiz: "las graveras del Jarama se han convertido en lagunas, y su lámina de agua templa el invierno del fondo del valle un grado largo",
  },
  "es/pinto": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el sur de la Comunidad de Madrid, sobre el llano de la meseta",
    rasgo: "la meseta no tiene aquí ni valle ni cerro que modere nada, y el termómetro sigue al cielo: despejado y frío, o cubierto y templado",
    matiz: "la villa se tiene por el centro geográfico de la península, y su clima es también el promedio de la meseta",
  },
  "es/san-fernando-de-henares": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del Henares, al este de Madrid",
    rasgo: "el valle se abre al este y el sol de la mañana llega antes que a Madrid, mientras la tarde se nubla con lo que baja de la sierra",
    matiz: "el verano reparte más de treinta días por encima de los treinta y cinco grados, dos o tres más que en el centro de la capital",
  },
  "es/tres-cantos": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "al norte de Madrid, sobre la rampa de la sierra junto al monte de Viñuelas",
    rasgo: "la ciudad se proyectó entera sobre la rampa, y al no tener casco antiguo denso retiene menos calor nocturno que el centro de Madrid",
    matiz: "el encinar de alrededor rebaja la tarde de verano respecto al asfalto, y la diferencia se nota a pocos metros del borde urbano",
  },
  "es/villaviciosa-de-odon": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "al suroeste de Madrid, sobre el valle del río Guadarrama",
    rasgo: "el valle corta el llano y canaliza el aire frío de la sierra, que de noche baja por él camino de la vega del Tajo",
    matiz: "el término queda unos cien metros por debajo de la rampa de la sierra, y eso le quita dos o tres heladas al mes de noviembre",
  },
  "es/algete": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "entre el páramo y la vega del Jarama, al norte de la comarca",
    rasgo: "el páramo y la vega están separados por un escalón de unas decenas de metros, y en una noche de calma el aire frío baja de uno al otro y deja dos mínimas distintas",
    matiz: "las choperas de la vega viven del agua que el río mantiene bajo el suelo, y un verano seco se les nota dos años después en el grosor del anillo",
  },
  "es/navalcarnero": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el suroeste de la comarca madrileña, a unos seiscientos setenta metros",
    rasgo: "el casco se asienta sobre arenas de arcosa que sueltan el agua en cuanto ha llovido, y es ese suelo pobre el que la garnacha agradece",
    matiz: "la vendimia cae en septiembre y lo que decide la cosecha es si llueve en la primera quincena, porque la uva ya está hecha y el agua la revienta",
  },
  "es/paracuellos-de-jarama": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "sobre el cantil que domina la vega del Jarama, al nordeste de la capital",
    rasgo: "el cantil es de yeso y cae a plomo sobre el río, y la roca blanca devuelve la luz en lugar de guardar el calor como hace la tierra de la vega",
    matiz: "desde el borde se ven las pistas del aeropuerto, y el viento que decide qué cabecera se usa es el mismo que sube por este valle",
  },
  "es/torrelodones": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "sobre la rampa del Guadarrama, a unos ochocientos cincuenta metros",
    rasgo: "a esta altura ya se está dentro de la rampa de la sierra, y la nube de la tarde de verano se forma aquí arriba antes de que en la capital se vea una sola",
    matiz: "las tormentas de la sierra descargan por la tarde entre mayo y septiembre, y lo que en la capital queda en una nube lejana aquí llega a mojar",
  },
  "es/villanueva-de-la-canada": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "junto a la orilla del Guadarrama, en el oeste de la comarca madrileña",
    rasgo: "el río llega aquí con el agua que los embalses de la sierra han dejado pasar, de modo que su nivel cuenta la gestión de arriba y no la lluvia de la semana",
    matiz: "el caudal responde al deshielo de marzo y abril, así que su mejor mes no es el de más lluvia sino el que sigue al invierno más nevado",
  },
  "es/san-martin-de-la-vega": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Jarama, aguas arriba de su encuentro con el Tajo",
    rasgo: "la vega regada y un cerro de yeso salino se tocan dentro del término, y en pocos metros se pasa de un suelo que guarda el agua a uno que no la retiene",
    matiz: "el espárrago de la vega se corta de abril a junio, y lo que manda en la cosecha es la temperatura del suelo y no la del aire",
  },
  "es/humanes-de-madrid": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el llano cerealista del sur de la comarca, a unos seiscientos setenta metros",
    rasgo: "el término no tiene un metro de desnivel que cuente y el arroyo que lo cruza solo lleva agua detrás de la lluvia, de modo que nada modera aquí la noche",
    matiz: "las hoyas sin salida del llano se llenan de charcas con el agua de marzo, se quedan en barro seco en junio y en polvo hasta que vuelve el otoño",
  },
  "es/alpedrete": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el piedemonte del Guadarrama, sobre el granito del batolito de la sierra",
    rasgo: "la roca desnuda de las canteras guarda el calor del día mejor que la hierba de alrededor, y la escarcha de la mañana se le va bastante antes",
    matiz: "la nieve cuaja aquí varios días en cada invierno entre diciembre y marzo, y las heladas se alargan hasta el mes de abril",
  },
  "es/guadarrama": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "al pie del puerto que cruza la sierra hacia Castilla, a casi mil metros",
    rasgo: "el collado de encima es uno de los pasos más bajos de toda la sierra y por él se cuela el aire de la meseta del norte cuando sopla de aquel lado",
    matiz: "la nieve es un hecho corriente de enero a marzo y el puerto se cierra algún día de cada invierno, mientras en la capital no cae nada",
  },
  "es/meco": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del Henares, sobre la campiña del extremo oriental",
    rasgo: "la campiña de arcilla no retiene el calor como el asfalto de los pueblos grandes, y la noche se enfría aquí antes que a diez kilómetros",
    matiz: "el periodo sin heladas no llega a seis meses, de mediados de mayo a mediados de octubre, y eso limita lo que la campiña puede plantar",
  },
  "es/san-lorenzo-de-el-escorial": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en la ladera sur del Guadarrama, al pie del monte Abantos y sobre los mil metros",
    rasgo: "a esta altura y con la sierra justo encima, el verano resulta mucho más fresco que en la cuenca de abajo, que es la razón por la que la corte subía aquí",
    matiz: "los embalses de la ladera recogen el deshielo de abril y de mayo, y es ese caudal, y no la lluvia del verano, el que llega después a la capital",
  },
  "es/villalbilla": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "sobre el páramo que domina la vega del Henares, al este de la comarca",
    rasgo: "el suelo de yeso del páramo no retiene el agua y la devuelve en pocas horas, de modo que una tormenta fuerte se escurre hacia la vega casi entera",
    matiz: "las heladas del páramo empiezan antes y acaban más tarde que en la vega de abajo, con un margen de dos o tres semanas por cada lado",
  },
  "es/villanueva-del-pardillo": {
    prov: "Madrid", ccaa: "Comunidad de Madrid", clima: "mediterraneo-continentalizado",
    entorno: "en el oeste de la comarca madrileña, sobre la terraza del río Guadarrama",
    rasgo: "el río que pasa al oeste viene de la sierra y trae consigo su aire frío, de modo que las mínimas quedan por debajo de las de los pueblos de la misma altura",
    matiz: "el embalse de al lado se llena con el deshielo de marzo y de abril y va bajando todo el verano, y su nivel es el que se mira en una sequía",
  },

  // ── Cataluña ─────────────────────────────────────────────────────────────────────────────
  "es/barcelona": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "entre el Besós y el Llobregat, al abrigo de la sierra de Collserola",
    rasgo: "la sierra corta el viento de tierra, y la ciudad queda más húmeda y más templada que el llano que tiene detrás",
    matiz: "el máximo de lluvia cae en septiembre y octubre, y julio es el mes más seco del año",
    viento: "el garbí",
  },
  "es/lhospitalet-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el delta del Llobregat, pegada al llano barcelonés",
    rasgo: "el aire del delta llega cargado de humedad y la brisa marina alcanza la ciudad entera sin encontrar relieve",
    matiz: "la humedad se mantiene alta todo el año y agosto es el mes en que menos alivia la noche",
  },
  "es/terrassa": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la depresión prelitoral del Vallès, bajo la mole de Montserrat",
    rasgo: "la depresión queda a resguardo del mar y tiene inviernos más fríos y veranos más secos que la costa a veinte kilómetros",
    matiz: "las tormentas de verano son aquí más frecuentes que en la costa, y el otoño sigue siendo el máximo del año",
  },
  "es/badalona": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "al norte del llano barcelonés, entre la sierra de la Marina y el mar",
    rasgo: "la sierra cae casi al agua y deja una franja estrecha donde la brisa marina manda todo el año",
    matiz: "septiembre reparte más agua que cualquier mes de invierno, y la temperatura del mar aún no ha bajado",
  },
  "es/sabadell": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la cuenca del Ripoll, en el centro del Vallès Occidental",
    rasgo: "el fondo del valle acumula niebla de invierno que el llano abierto de al lado no conoce",
    matiz: "diciembre y enero son los meses de niebla, y mayo y septiembre los de más lluvia",
  },
  "es/tarragona": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "sobre una terraza que domina el Camp, al borde del Mediterráneo",
    rasgo: "la terraza alta recibe el viento de mar sin barreras y rebaja la punta de calor del verano",
    matiz: "el otoño concentra el agua del año y el verano apenas cuenta, con julio como mes más seco",
  },
  "es/lleida": {
    prov: "Lleida", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en la llanura del Segrià, en el centro de la depresión del Ebro",
    rasgo: "es uno de los lugares del país con más días de niebla persistente en invierno, y en verano el calor se acumula sin salida",
    matiz: "la niebla cerrada de diciembre y enero puede durar semanas seguidas, y en julio se pasa con holgura de los treinta y cinco grados",
    viento: "el cerç",
  },
  "es/mataro": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Maresme, al pie de la sierra litoral",
    rasgo: "la sierra litoral está tan cerca que las tormentas de otoño descargan en la ladera y bajan convertidas en riada",
    matiz: "las tormentas de septiembre y octubre dan los episodios más intensos del año en pocas horas",
  },
  "es/santa-coloma-de-gramenet": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la margen izquierda del Besós, bajo la sierra de la Marina",
    rasgo: "el valle del río canaliza el aire frío que baja de noche de la sierra y lo encierra entre las laderas",
    matiz: "el máximo de lluvia es de otoño, y las heladas del fondo del valle se dan entre diciembre y febrero",
  },
  "es/reus": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el centro del Camp de Tarragona, a pocos kilómetros del mar",
    rasgo: "unos kilómetros tierra adentro bastan para que las noches sean más frescas y las nieblas más frecuentes que en la costa",
    matiz: "agosto es el mes más caluroso y octubre el más lluvioso, con el invierno bastante seco",
  },
  "es/girona": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la confluencia del Ter y el Oñar, entre les Gavarres y el Pirineo",
    rasgo: "la cubeta donde se juntan los dos ríos retiene el aire frío, y el viento del norte la despeja de golpe cuando entra",
    matiz: "el otoño es el máximo de lluvia y el invierno trae heladas que la costa cercana no tiene",
    viento: "la tramuntana",
  },
  "es/cornella-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la margen izquierda del Llobregat, ya en su delta",
    rasgo: "el delta es tierra llana y húmeda, y la niebla baja de las mañanas de invierno es aquí de lo más habitual",
    matiz: "la niebla es de diciembre y enero, y el máximo de lluvia de septiembre y octubre",
  },
  "es/sant-boi-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la margen derecha del Llobregat, frente a Cornellà",
    rasgo: "la ladera que mira al río se calienta antes que el fondo del delta y se hiela después",
    matiz: "las tormentas de septiembre dejan en una tarde lo que julio y agosto no suman entre los dos",
  },
  "es/sant-cugat-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "al otro lado de Collserola, en el llano del Vallès",
    rasgo: "la sierra de en medio corta la brisa marina, de modo que aquí hace más calor de día y más frío de noche que al otro lado",
    matiz: "las tormentas de tarde son de mayo a septiembre, y el otoño sigue siendo el mes de más litros",
  },
  "es/manresa": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en la cuenca del Cardener, en el centro de la Cataluña interior",
    rasgo: "lejos del mar y encajada entre relieves, tiene una amplitud térmica mayor que cualquier punto del litoral",
    matiz: "enero deja heladas y nieblas, y agosto máximas que rozan las del valle del Ebro",
  },
  "es/rubi": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en una riera del Vallès Occidental, bajo la sierra de Collserola",
    rasgo: "las rieras bajan secas casi todo el año y se llenan en horas cuando descarga una tormenta de otoño",
    matiz: "los episodios fuertes se concentran en septiembre y octubre, cuando la riera puede llenarse en una tarde",
  },
  "es/castelldefels": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "entre el macizo del Garraf y una playa larga del delta",
    rasgo: "el macizo cae a pico sobre la playa y encierra el aire marino en una franja de pocos cientos de metros",
    matiz: "el agua del mar llega a su máximo en agosto y no se enfría de verdad hasta bien entrado noviembre",
  },
  "es/viladecans": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano agrícola del delta, entre el aeropuerto y la sierra",
    rasgo: "el humedal de al lado mantiene la humedad alta y suaviza las heladas que el interior del llano sí tiene",
    matiz: "la humedad del humedal es más alta en primavera, y el otoño concentra la lluvia del año",
  },
  "es/vilanova-i-la-geltru": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Garraf, donde la sierra deja un llano estrecho",
    rasgo: "la sierra deja pasar poco viento de tierra, y el mar gobierna aquí la temperatura casi todo el año",
    matiz: "el agua del mar alcanza su máximo a finales de agosto y aún permite el baño en octubre, justo cuando llega la lluvia del año",
  },
  "es/el-prat-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la misma desembocadura del Llobregat, a nivel del mar",
    rasgo: "al nivel del mar y sobre terreno llano y abierto, es uno de los puntos de niebla más persistente del litoral",
    matiz: "la niebla es más frecuente de noviembre a febrero y puede cerrar la vista durante horas",
  },
  "es/granollers": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del Vallès Oriental, junto al Congost",
    rasgo: "el valle hace de pasillo para el aire frío de la noche y para las tormentas que bajan del macizo del norte",
    matiz: "mayo y septiembre son los meses de tormenta, y el invierno el de las heladas del valle",
  },
  "es/cerdanyola-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "al pie de Collserola, en el llano del Vallès Occidental",
    rasgo: "al pie de la sierra recibe algo más de lluvia que el centro del llano, y la niebla se le queda pegada en invierno",
    matiz: "las nieblas se pegan al llano en diciembre y enero, y el máximo de lluvia es de otoño",
  },
  "es/blanes": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura de la Tordera, donde empieza la Costa Brava",
    rasgo: "aquí la sierra llega al mar por primera vez viniendo del sur, y con ella cambia la forma de la costa",
    matiz: "el otoño es la estación lluviosa y las tormentas de septiembre dan los episodios más intensos",
  },
  "es/figueres": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", viento: "la tramuntana",
    entorno: "en el centro de la llanura del Empordà, a la vista del Pirineo",
    rasgo: "la llanura queda abierta al norte y el viento baja de la montaña sin encontrar nada que lo frene",
    matiz: "los días de viento fuerte se cuentan por decenas al año, y el otoño reparte el agua",
  },
  "es/lloret-de-mar": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en una cala abierta entre acantilados de la Costa Brava",
    rasgo: "los acantilados cortan el viento de tierra y dejan la cala en calma cuando la costa abierta está revuelta",
    matiz: "la lluvia llega en otoño, y el agua del mar no se enfría de verdad hasta pasado noviembre",
  },
  "es/olot": {
    prov: "Girona", ccaa: "Cataluña", clima: "oceanico",
    entorno: "en una hoya volcánica cerrada por montañas, a más de cuatrocientos metros",
    rasgo: "la hoya retiene el aire frío de la noche y la ciudad amanece varios grados por debajo de las laderas que la rodean",
    matiz: "es uno de los lugares más lluviosos de Cataluña, y las heladas de invierno son cosa de cada año",
  },
  "es/salou": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en un cabo del Camp de Tarragona, entre dos playas largas",
    rasgo: "el cabo desvía la corriente y deja a cada lado un agua de temperatura distinta el mismo día",
    matiz: "julio y agosto quedan secos, y octubre reparte buena parte del agua del año",
  },
  "es/sitges": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "entre el macizo del Garraf y una costa de playas abiertas",
    rasgo: "el macizo cae casi al agua y encierra el pueblo en una franja donde el mar manda sobre la temperatura",
    matiz: "el invierno es de los más templados de la costa catalana y la lluvia se concentra en otoño",
  },
  "es/tortosa": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el valle bajo del Ebro, entre los puertos de Beseit y el delta",
    rasgo: "el valle hace de embudo y aquí se han medido algunas de las máximas más altas de Cataluña",
    matiz: "septiembre y octubre dan los episodios más fuertes del año, y de junio a agosto el río baja en mínimos",
  },
  "es/vic": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en el centro de una llanura cerrada por sierras, a quinientos metros",
    rasgo: "la llanura es la trampa de aire frío más conocida de Cataluña y se llena de niebla espesa en invierno",
    matiz: "la niebla puede no levantar en días enteros entre diciembre y enero, y el verano es caluroso y seco",
  },
  "es/mollet-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del Vallès, donde el Besós recoge sus rieras",
    rasgo: "varias rieras confluyen aquí, y una tormenta repartida por el valle acaba junta en un solo cauce",
    matiz: "septiembre y octubre dan los episodios intensos del año, muy por encima de cualquier mes de invierno",
  },
  "es/barbera-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "entre el Ripoll y el corredor del bajo Vallès",
    rasgo: "es una de las zonas más urbanizadas del llano, y el asfalto devuelve de noche el calor que acumula de día",
    matiz: "la niebla de invierno se asienta en el fondo del valle, y el otoño reparte el agua del año",
  },
  "es/calafell": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Baix Penedès, entre la playa y las primeras lomas",
    rasgo: "el pueblo viejo está arriba y el nuevo en la arena, y entre los dos hay un par de grados en una noche de invierno",
    matiz: "el invierno es templado y el verano seco, con septiembre como el mes de los episodios fuertes",
  },
  "es/cambrils": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Baix Camp, al pie de las sierras de Prades",
    rasgo: "el puerto queda abierto al sureste, y el viento de mar entra cada tarde de verano con una regularidad de reloj",
    matiz: "una tormenta de septiembre puede dejar en una tarde lo que cae en tres meses de verano, y las rieras del Camp bajan entonces hasta el mar",
  },
  "es/castellar-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en el Vallès Occidental, al pie del macizo de Sant Llorenç del Munt",
    rasgo: "la depresión del Vallès queda separada del mar por la cordillera litoral, y por eso las noches de invierno caen más que en Barcelona",
    matiz: "las tormentas de verano se forman sobre el macizo y bajan al valle por la tarde, con granizo algunos años",
  },
  "es/el-masnou": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Maresme, entre el mar y la sierra litoral",
    rasgo: "la franja entre la sierra y el mar es estrecha, y eso mantiene la temperatura dentro de un margen corto todo el año",
    matiz: "la sierra litoral frena el aire del interior, de modo que las noches de julio y agosto bajan muy poco",
  },
  "es/el-vendrell": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el Baix Penedès, a tres kilómetros del mar y a la vista de él",
    rasgo: "esos tres kilómetros de separación bastan para que la noche baje más que en la playa y el mediodía suba más",
    matiz: "la viña del Penedès se cuenta por horas de frío del invierno, y un enero suave adelanta la brotación varias semanas",
  },
  "es/esparreguera": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "sobre la terraza del Llobregat, frente a la mole de Montserrat",
    rasgo: "la terraza mira a Montserrat, y las tormentas que se forman sobre el macizo se ven venir con casi una hora de margen",
    matiz: "el río baja encajado y el verano lo deja bajo mínimos, mientras una tromba de otoño multiplica su caudal en una tarde",
  },
  "es/esplugues-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la falda de Collserola, entre Barcelona y el delta del Llobregat",
    rasgo: "la falda queda por encima del llano, y en las noches claras de invierno es más templada que el fondo del delta",
    matiz: "la brisa de mar llega hasta aquí cada tarde de verano, aunque la ciudad de por medio le quite parte de la fuerza",
  },
  "es/gava": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el delta del Llobregat, entre el macizo del Garraf y la playa",
    rasgo: "el delta es llano y bajo, y el aire frío de la noche se queda en él mientras la ladera del Garraf amanece más templada",
    matiz: "el espárrago y la alcachofa del delta se recogen en primavera, antes de que aprieten el calor y la falta de agua",
  },
  "es/igualada": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en la cuenca del Anoia, en la Cataluña interior",
    rasgo: "la cuenca cerrada deja el aire quieto, y una niebla de invierno puede durar aquí el día entero",
    matiz: "el festival de globos se celebra en julio porque el amanecer de esta cuenca es de los más tranquilos de Cataluña",
  },
  "es/martorell": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la confluencia del Anoia con el Llobregat, en el paso hacia el interior",
    rasgo: "el paso entre dos valles canaliza el aire, y el viento sigue aquí la línea del río y no la dirección general",
    matiz: "las dos cuencas se juntan en el término, de modo que una tormenta en cualquiera de ellas llega sumada a la otra",
  },
  "es/molins-de-rei": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el valle bajo del Llobregat, al pie de Collserola",
    rasgo: "la sierra de Collserola le quita el sol del amanecer, y por eso la helada del fondo del valle tarda más en levantar que en la otra orilla",
    matiz: "entre el río y la sierra hay apenas dos kilómetros, y en ese tramo una noche clara de enero cambia tres grados",
  },
  "es/montcada-i-reixac": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el paso del Besòs hacia el Vallès, donde desemboca el Ripoll",
    rasgo: "el hueco entre Collserola y la sierra de Marina es la puerta por la que la brisa de mar entra al Vallès, y aquí se nota como un refuerzo de la tarde",
    matiz: "ese mismo corredor lleva el aire de la ciudad hacia el interior, y en los días sin viento la calidad del aire sigue aquí la de Barcelona",
  },
  "es/olesa-de-montserrat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en la orilla izquierda del Llobregat, en el Baix Llobregat alto",
    rasgo: "la orilla de solana recibe el sol del mediodía y el río le pone el aire frío de noche, así que la amplitud es mayor que en la otra ribera",
    matiz: "la cereza florece aquí en marzo y se recoge en mayo, antes de que el calor del valle empiece a apretar",
  },
  "es/palafrugell": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true, viento: "la tramontana",
    entorno: "en el Baix Empordà, a dos kilómetros de las calas de la Costa Brava",
    rasgo: "la tramontana cruza el Empordà de norte a sur y deja el cielo limpio durante días, con rachas que pasan de cien por hora",
    matiz: "el corcho de los alcornocales del interior se saca en verano, cuando la savia sube y la corteza se separa sola",
  },
  "es/pineda-de-mar": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el Maresme alto, entre el Montnegre y la playa",
    rasgo: "las rieras que bajan del Montnegre cortan la costa cada pocos kilómetros, y por ellas entra de noche el aire frío de la sierra",
    matiz: "la temperatura del mar llega a su máximo en agosto y sostiene las noches templadas hasta bien entrado octubre",
  },
  "es/premia-de-mar": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "sobre la estrecha franja del Maresme, a diez kilómetros de Barcelona",
    rasgo: "el agua del mar no baja de los trece grados en todo el año, y eso basta para que las heladas sean aquí casi desconocidas",
    matiz: "la brisa de mar entra a media mañana y la de tierra sale de madrugada, de modo que el viento cambia de sentido dos veces al día",
  },
  "es/ripollet": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el Vallès, sobre la orilla del Ripoll",
    rasgo: "la comarca es un llano cerrado por dos sierras, y el aire que no encuentra salida se queda aquí con lo que lleve dentro",
    matiz: "el llano del Vallès marca en verano dos o tres grados más que la costa a quince kilómetros, y en invierno dos o tres menos",
  },
  "es/sant-just-desvern": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la vertiente del Llobregat de Collserola, al oeste del llano barcelonés",
    rasgo: "la mayor parte del término está dentro del parque de la sierra, y el bosque que lo cubre rebaja la tarde de julio frente al tejido urbano de al lado",
    matiz: "la temporada del polen del pino cae en marzo y abril y se nota más aquí que en el llano, porque el bosque empieza al final de la calle",
  },
  "es/banyoles": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "a la orilla del mayor lago natural de Cataluña, al norte de la plana del Ter",
    rasgo: "el lago no tiene río que lo alimente: el agua entra por el fondo desde el macizo volcánico de al lado, después de haberlo recorrido por dentro",
    matiz: "esa agua subterránea sale a temperatura casi constante, de modo que la lámina no se hiela en enero ni llega a calentarse mucho en agosto",
  },
  "es/calella": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "al pie de la vertiente marítima del Montnegre, sobre una costa abierta",
    rasgo: "en el cerro de detrás quedan las torres del telégrafo óptico, que solo servían con aire limpio y dejaban de verse cada vez que entraba la bruma del mar",
    matiz: "esa bruma es cosa del final de la primavera, cuando el aire ya llega templado del sur y el agua del mar todavía no se ha calentado",
  },
  "es/les-franqueses-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del Vallès Oriental, a los dos lados del Congost",
    rasgo: "el término reúne cuatro pueblos repartidos a lo largo de unos kilómetros, y en una madrugada de calma el del fondo del valle hiela antes que los de la ladera",
    matiz: "el Montseny queda a unos veinte kilómetros y mil setecientos metros por encima, y las tormentas que se forman sobre él bajan por este valle a media tarde de verano",
  },
  "es/sant-quirze-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "sobre la loma que separa dos cuencas, en el centro del Vallès Occidental",
    rasgo: "el casco se asienta justo en la divisoria, y en una mañana cerrada la capa blanca llena los dos valles de al lado y deja este borde al sol",
    matiz: "mayo y septiembre son los meses en que la loma recibe más agua, porque la tormenta que sube del llano descarga al encontrarse el primer relieve",
  },
  "es/balaguer": {
    prov: "Lleida", ccaa: "Cataluña", clima: "mediterraneo-continentalizado", viento: "el cerç",
    entorno: "en el punto donde el Segre sale de las sierras y entra en el llano de la Noguera",
    rasgo: "el río llega con el agua del Pirineo y la suelta en una comarca que apenas recibe cuatrocientos milímetros, de modo que el verde del valle no lo da el cielo",
    matiz: "la niebla del llano sube hasta la boca de la garganta y se detiene ahí, y un día de diciembre puede estar cerrado abajo y despejado una curva más arriba",
  },
  "es/caldes-de-montbui": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del Vallès, al pie de la sierra de Sant Mateu",
    rasgo: "del subsuelo sale agua a setenta y cuatro grados, la más caliente de la península, y lleva saliendo así desde que los romanos construyeron encima",
    matiz: "esa temperatura no cambia con la estación, de modo que la diferencia con el aire es de unos cuarenta grados en enero y de la mitad en agosto",
  },
  "es/canet-de-mar": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el Maresme, a los dos lados de una riera que atraviesa el casco",
    rasgo: "la riera hace de calle principal, y por eso una tormenta fuerte devuelve al centro el cauce que ya era antes de que hubiera casas",
    matiz: "esas tormentas llegan en septiembre y octubre, cuando el mar está en su punto más cálido y el aire de arriba ya se ha enfriado",
  },
  "es/corbera-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en una ladera sobre el valle del Llobregat, a unos trescientos cuarenta metros",
    rasgo: "a media ladera se forma en las noches claras una franja templada entre el aire frío que se hunde al valle y el que se queda arriba, y el pueblo está en ella",
    matiz: "esa franja se nota de noviembre a febrero, y en esos meses la mínima de aquí puede quedar por encima de la del fondo del valle y de la de la cumbre",
  },
  "es/cubelles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Foix, en el extremo oeste del Garraf",
    rasgo: "la boca del río se cierra con una barra de arena casi todo el año, y detrás queda una laguna que solo rompe al mar cuando el cauce baja crecido",
    matiz: "esa rotura llega en otoño con las primeras crecidas, y hasta entonces el agua de la laguna se calienta y se vuelve salobre",
  },
  "es/cunit": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en una costa recta del Baix Penedès, sin un relieve que la interrumpa",
    rasgo: "entre la playa y la autopista no hay ni un kilómetro de anchura, y el aire del mar cruza el término entero sin encontrar nada que lo pare",
    matiz: "el pueblo se llenó de segundas residencias que hoy se habitan todo el año, y el consumo de agua que antes era de julio ya no baja en enero",
  },
  "es/malgrat-de-mar": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el delta de la Tordera, en el extremo norte del Maresme",
    rasgo: "el acuífero del delta abastece a media comarca, y cuando se bombea más de lo que el río repone el mar entra por debajo y lo saliniza",
    matiz: "el río solo recarga de verdad entre noviembre y marzo, y un invierno sin crecidas se nota en los pozos del verano siguiente",
  },
  "es/mollerussa": {
    prov: "Lleida", ccaa: "Cataluña", clima: "mediterraneo-continentalizado", viento: "el cerç",
    entorno: "en el centro del Pla d'Urgell, entre acequias y campos de regadío",
    rasgo: "el riego continuo subió el nivel del agua bajo el llano hasta encharcarlo, y hubo que abrir desagües para sacar la que el canal traía de más",
    matiz: "el llano se riega de marzo a octubre, y en esos meses la humedad del aire sube por encima de la que le correspondería a una comarca tan seca",
  },
  "es/montornes-del-valles": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "a los dos lados del Besòs, en el estrechamiento del corredor del Vallès",
    rasgo: "el río que lo cruza lleva hoy sobre todo agua depurada, y por eso no se queda seco en agosto como haría un cauce mediterráneo de su tamaño",
    matiz: "su caudal de verano apenas se mueve de un mes a otro, mientras una tormenta de septiembre lo multiplica en una tarde y vuelve a bajar en dos días",
  },
  "es/palamos": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "al abrigo de una punta, sobre una de las bahías del Baix Empordà",
    rasgo: "a pocas millas de la bocana el fondo se hunde en un cañón submarino de cientos de metros, y de allí sube la gamba que da nombre al puerto",
    matiz: "la veda cierra ese cañón un mes cada invierno, y el resto del año la gamba se pesca donde el agua está a trece grados los doce meses",
  },
  "es/sant-carles-de-la-rapita": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "a la orilla de una bahía cerrada por la flecha sur del delta",
    rasgo: "una lengua de arena de varios kilómetros cierra la bahía y le deja una sola bocana, de modo que el agua de dentro apenas se renueva y el oleaje no entra",
    matiz: "en esa agua templada crían el mejillón y la ostra, y lo que marca su calendario es la temperatura del fondo y no la del aire",
  },
  "es/sant-celoni": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el corredor entre el Montseny y el Montnegre, sobre la Tordera",
    rasgo: "el macizo de enfrente guarda en su cara norte el hayedo más meridional de Europa, y lo sostiene la niebla que se engancha a esa ladera",
    matiz: "el corredor recoge el aire frío que baja de los dos macizos a la vez, y en una madrugada de enero el fondo marca varios grados menos que las laderas",
  },
  "es/tarrega": {
    prov: "Lleida", ccaa: "Cataluña", clima: "mediterraneo-continentalizado", viento: "el cerç",
    entorno: "en el llano del Urgell, a unos trescientos setenta metros",
    rasgo: "el llano fue secano hasta que un canal de mediados del siglo XIX le trajo el agua del Segre, y ese reparto cambió el paisaje más que ningún cambio del cielo",
    matiz: "el canal abre en marzo y cierra en octubre, de modo que medio año el llano se riega y el otro medio vuelve a depender de la lluvia",
  },
  "es/tordera": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el curso bajo del río, al pie de la vertiente sur del Montnegre",
    rasgo: "el macizo de detrás tiene suelo ácido y sostiene castaño y alcornoque donde la costa de al lado solo da pino, y eso cambia cuánta agua retiene la ladera",
    matiz: "la castaña se recoge en octubre y noviembre y pide un verano que no seque la ladera del todo, que es justo lo que la niebla del macizo le evita",
  },
  "es/torredembarra": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Tarragonès, detrás de un cordón de dunas bajas",
    rasgo: "tras la arena quedan balsas de agua salobre que el mar llena en los temporales y el sol evapora en verano, y cada ciclo les cambia la salinidad",
    matiz: "los temporales que las llenan son de otoño y de invierno, y entre junio y septiembre quedan reducidas a una costra de sal",
  },
  "es/vallirana": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en un valle estrecho del macizo del Ordal, a unos doscientos metros",
    rasgo: "el macizo de alrededor es caliza pura y no tiene un arroyo en superficie: el agua se filtra y sale a kilómetros de aquí, en un manantial que brota bajo el mar",
    matiz: "en el término no corre un cauce, de modo que una tormenta de septiembre se nota en la carretera y no en el río, porque río no hay",
  },
  // ── `rosas` DESCRIBÍA EL EMPORDÀ Y LA PÁGINA SERVÍA MADRID ────────────────────────────────
  //
  // Esta ficha nació con la clave `es/rosas` y su contenido es correcto para la villa del golfo
  // de Roses. La página de ese slug NO es esa villa. Medido el 08.10.2026:
  //
  //     /es/weather/spain/rosas    H1 «El tiempo en Rosas»    40,428 N / 3,594 O   → MADRID
  //     /es/weather/spain/roses    H1 «El tiempo en Roses»    42,262 N / 3,177 E   → el Empordà
  //
  // En el abrigo de la base de datos el slug `rosas` lo tiene un PPLX madrileño de 30.751
  // habitantes —el barrio de Rosas, en Ciudad Lineal—, y la villa ampurdanesa escribe su nombre
  // en catalán, `roses` (PPLA3, 19.319). No es una ambigüedad: `ES/rosas` no está en
  // AMBIGUOUS_SLUGS porque una sola fila lo sostiene, y esa fila es la madrileña. La ficha, por
  // tanto, hablaba del cabo de Creus y de la tramontana en veintiuna vistas de un barrio de
  // Madrid, exactamente el error de `us/peoria`.
  //
  // Se corrige moviendo la clave, no reescribiendo el texto: lo que estaba mal era el slug. El
  // barrio madrileño se queda SIN ficha, como el resto de los distritos. Y el `entorno` cambia
  // de redacción por una razón mecánica además de estética: con la clave `roses`, «en el golfo
  // de Roses» repetiría el nombre del municipio dentro de su propia frase, que es justo lo que
  // el guardián del entorno prohíbe.
  "es/roses": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true, viento: "la tramontana",
    entorno: "en el fondo de un golfo abierto, al abrigo del cabo de Creus",
    rasgo: "el cabo hace de pantalla y la bahía queda a resguardo justo cuando la tramontana sopla más fuerte en el resto del Empordà",
    matiz: "la tramontana suele soplar tres, seis o nueve días seguidos, y el refrán local cuenta así porque es lo que ocurre",
  },
  "es/salt": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la llanura del Ter, pegada a Girona",
    rasgo: "la llanura se encaja entre las Gavarres y el Montseny, y el aire frío de los dos lados se junta en el fondo",
    matiz: "el llano acumula en invierno un aire frío que no se mueve, y la inversión deja la ciudad más fría que las colinas de alrededor",
  },
  "es/sant-adria-de-besos": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Besòs, al norte mismo de Barcelona",
    rasgo: "la desembocadura es plana y abierta, y el viento de mar entra aquí sin edificio ni relieve que lo frene",
    matiz: "el río llega al mar con el caudal de toda la cuenca, y en verano su agua está varios grados más caliente que la de la playa",
  },
  "es/sant-andreu-de-la-barca": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el valle del Llobregat, entre Martorell y el delta",
    rasgo: "el valle se estrecha aquí y el aire que sube del delta se acelera, de modo que la tarde de verano tiene más viento que el llano de abajo",
    matiz: "el río pasa pegado al casco y su humedad se nota de madrugada, cuando la niebla se queda sobre el cauce y no sobre las calles",
  },
  "es/sant-feliu-de-guixols": {
    prov: "Girona", ccaa: "Cataluña", clima: "mediterraneo", mar: true, viento: "el garbí",
    entorno: "en la costa sur del Baix Empordà, al fondo de una bahía entre puntas rocosas",
    rasgo: "las Gavarres se levantan justo detrás y cortan la tramontana, que aquí llega mucho más floja que en el Alt Empordà",
    matiz: "el garbí entra del suroeste cada tarde de verano y levanta mar de fondo en pocas horas",
  },
  "es/sant-feliu-de-llobregat": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "entre la sierra de Collserola y la vega del Llobregat",
    rasgo: "la vega de regadío y la sierra de encima dan dos aires distintos, y en verano el de abajo llega húmedo y el de arriba seco",
    matiz: "el cultivo de la rosa se instaló aquí por los inviernos suaves de la vega, que permiten flor al aire libre casi todo el año",
  },
  "es/sant-joan-despi": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del delta del Llobregat, a las puertas de Barcelona",
    rasgo: "el nivel del agua subterránea está a pocos metros, y el suelo húmedo tarda más en calentarse que el asfalto de al lado",
    matiz: "la brisa de mar sube por el delta sin obstáculo, y a mediodía ya se nota a diez kilómetros de la playa",
  },
  "es/sant-pere-de-ribes": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el Garraf, a tres kilómetros de la costa de Sitges",
    rasgo: "el macizo calcáreo de detrás no retiene agua en superficie, y las rieras del término solo llevan caudal unas horas al año",
    matiz: "la xarel·lo de estas laderas madura con noches más frescas que en el llano del Penedès, a pocos kilómetros",
  },
  "es/sant-vicenc-dels-horts": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en la margen derecha del Llobregat, al pie de la sierra del Ordal",
    rasgo: "el Ordal le pone sombra a la tarde en invierno, y el sol se va aquí antes que en la otra orilla del río",
    matiz: "los pozos del valle bajan de nivel en verano más por el riego de la huerta que por la falta de lluvia",
  },
  "es/santa-perpetua-de-mogoda": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el llano del Vallès, aguas arriba de la confluencia del Ripoll",
    rasgo: "el llano desnudo se calienta deprisa con el sol de la mañana, y la tarde de julio marca aquí más que en las laderas de alrededor",
    matiz: "la niebla de invierno nace sobre el Ripoll y se extiende por el llano, y el sol tarda hasta media mañana en abrirla",
  },
  "es/valls": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el Alt Camp, entre el Camp de Tarragona y las sierras de Prades",
    rasgo: "el Camp se abre al mar en abanico y el aire marino sube por él, pero a esta altura llega ya sin la humedad de la costa",
    matiz: "el calçot se planta en verano y se come en invierno, porque necesita el frío de enero para estar en su punto",
  },
  "es/vilafranca-del-penedes": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo",
    entorno: "en el centro del Penedès, entre el Garraf y Montserrat",
    rasgo: "el llano está abierto al mar por el sur y cerrado al norte, y la marinada entra cada tarde con un par de horas de retraso",
    matiz: "la viña del cava necesita esa diferencia entre el día y la noche para mantener la acidez, y por eso se planta aquí y no en la costa",
  },
  "es/amposta": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el vértice del delta del Ebro, donde el río se abre en dos brazos",
    rasgo: "el delta de delante se hunde unos milímetros al año porque las presas de aguas arriba retienen el limo que antes lo reponía, y el mar le gana terreno",
    matiz: "la crecida que repartía ese limo llegaba en primavera con el deshielo del Pirineo, y hoy los embalses la recortan antes de que llegue hasta aquí",
  },
  "es/manlleu": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo-continentalizado",
    entorno: "en la orilla del Ter, en el extremo norte de la plana de Vic",
    rasgo: "el Ter llega con el agua del Pirineo y con un desnivel aprovechable, y por eso la industria se instaló en su orilla antes de que existiera la red eléctrica",
    matiz: "el deshielo levanta el caudal en mayo y junio, cuando en la plana ya no llueve, y es entonces cuando el río lleva más agua que la que el cielo da",
  },
  "es/vila-seca": {
    prov: "Tarragona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "en el llano del Camp, entre la playa y el complejo industrial",
    rasgo: "el complejo petroquímico ocupa buena parte del término, y la dirección de sus penachos cuenta a simple vista si manda la brisa de mar o el viento de tierra",
    matiz: "el agua de riego y de boca llega por canal desde el Ebro, a ochenta kilómetros, y por eso una sequía del Camp se nota aquí más tarde que en la comarca vecina",
  },
  "es/vilassar-de-mar": {
    prov: "Barcelona", ccaa: "Cataluña", clima: "mediterraneo", mar: true,
    entorno: "sobre la franja del Maresme, entre la sierra litoral y la playa",
    rasgo: "la franja entre el monte y el agua es tan estrecha y tan abrigada que el invernadero de flor cortada se instaló aquí y no en el llano de detrás",
    matiz: "la flor se corta los doce meses porque el invierno de esta costa no llega a parar la planta, y el mercado mayorista marca el ritmo semana a semana",
  },

  // ── Comunitat Valenciana ─────────────────────────────────────────────────────────────────
  "es/valencia": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la llanura del Turia, al borde mismo del Mediterráneo",
    rasgo: "el mar entra cada tarde de verano y rebaja la punta de calor, pero sube la humedad lo justo para que la noche no descanse",
    matiz: "el agua del mar llega a su máximo en agosto y sigue templada en octubre, cuando cae la mayor parte de la lluvia del año",
    viento: "el garbí",
  },
  "es/alicante": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "al pie del Benacantil, en una costa resguardada por las sierras del interior",
    rasgo: "las sierras del interior frenan los frentes del oeste, y este es uno de los puntos más secos de la península",
    matiz: "el año se decide en unos pocos días de otoño; de junio a septiembre casi no llueve",
  },
  "es/elche": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el llano del Vinalopó, a pocos kilómetros del Baix Segura y del mar",
    rasgo: "unos kilómetros tierra adentro ya bastan para que la noche refresque más que en la costa y el día caliente más",
    matiz: "la lluvia anual es escasa y llega en episodios cortos de otoño, con un verano totalmente seco",
  },
  "es/castello-de-la-plana": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la Plana Alta, entre el Desert de les Palmes y el mar",
    rasgo: "el macizo litoral está cerca y las tormentas de otoño se agarran a él antes de bajar al llano",
    matiz: "octubre es el mes de más litros y julio el de más calor, sin apenas lluvia en todo el verano",
    viento: "el garbí",
  },
  "es/orihuela": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en la vega baja del Segura, entre la sierra y la huerta",
    rasgo: "la huerta regada mantiene la humedad alta en un entorno que por lo demás es muy seco",
    matiz: "septiembre y octubre reparten casi toda el agua, y el verano queda en blanco",
  },
  "es/torrevieja": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "entre dos lagunas saladas y el mar, en el extremo sur alicantino",
    rasgo: "las lagunas actúan como una masa de agua más y suavizan tanto el frío de la noche como la punta de la tarde",
    matiz: "el invierno es de los más suaves del continente, y el máximo de lluvia llega en otoño",
  },
  "es/torrent": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el borde de la huerta de Valencia, al pie de los llanos de Quart",
    rasgo: "a espaldas de la huerta, el llano se calienta más que la ciudad costera y se enfría más de noche",
    matiz: "el calor de julio y agosto es más intenso aquí que en la costa, y el otoño trae la lluvia del año",
  },
  "es/gandia": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la Safor, entre el marjal y las sierras del Mondúver",
    rasgo: "la sierra a la espalda y el mar delante hacen de esta comarca una de las que más lluvia de otoño recoge del litoral",
    matiz: "octubre puede dejar en un día lo que otros meses no dan en una estación entera",
    viento: "el garbí",
  },
  "es/benidorm": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "entre dos bahías, al abrigo de la sierra Helada y del Puig Campana",
    rasgo: "la sierra en forma de media luna cierra la bahía por el norte y le quita el viento frío del interior",
    matiz: "el invierno es excepcionalmente templado y el agua del mar aún permite el baño en octubre",
  },
  "es/sagunto": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "al pie de un cerro coronado por su castillo, con el mar a cuatro kilómetros",
    rasgo: "el cerro y la costa dan dos tiempos distintos en cuatro kilómetros, y la brisa marina marca la diferencia",
    matiz: "el máximo de lluvia es de otoño y el agua del mar alcanza su punto más cálido en agosto",
  },
  "es/paterna": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el borde de la huerta, sobre la terraza del Turia",
    rasgo: "la terraza por encima del río queda fuera de la niebla del cauce y recibe antes el sol de la mañana",
    matiz: "mayo y octubre son los meses de tormenta, y julio y agosto los de calor sostenido",
  },
  "es/alcoy": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en un valle alto entre la sierra de Mariola y el Montcabrer",
    rasgo: "la altitud cambia el calendario entero, con nieve posible en invierno a una hora del mar",
    matiz: "aquí nieva algunos inviernos, y el máximo de lluvia llega en otoño como en toda la vertiente",
  },
  "es/san-vicent-del-raspeig": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el llano interior de l'Alacantí, a espaldas de la capital",
    rasgo: "al estar tierra adentro pierde la brisa de la tarde y acumula más calor que la ciudad de la costa",
    matiz: "la lluvia se concentra en otoño y el verano es largo, seco y con noches cálidas",
  },
  "es/elda": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el valle del Vinalopó, entre sierras áridas",
    rasgo: "el valle entre sierras secas está entre los sitios con menos lluvia anual de todo el país",
    matiz: "los totales anuales son de los más bajos del país y dependen de dos o tres días de otoño",
  },
  "es/altea": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en una ladera que baja al mar, frente a la sierra de Bérnia",
    rasgo: "el pueblo mira al este y recibe el primer sol del día mucho antes que el valle de detrás",
    matiz: "la lluvia es escasa y de otoño, y las noches de verano se mantienen por encima de los veinte grados",
  },
  "es/alzira": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en un meandro del Júcar, en el centro de la Ribera Alta",
    rasgo: "el río rodea el casco por tres lados, y las crecidas del Júcar han marcado la historia del pueblo más que ninguna sequía",
    matiz: "el otoño concentra el agua del año y puede dejar en dos días lo que el verano no da en cuatro meses",
  },
  "es/calp": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "al pie del Peñón de Ifach, entre dos bahías abiertas",
    rasgo: "el peñón parte el viento en dos y da a cada bahía un oleaje propio el mismo día",
    matiz: "las tormentas de otoño se agarran a la roca antes de pasar, y el verano queda completamente seco",
  },
  "es/cullera": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Júcar, al pie de una montaña aislada",
    rasgo: "la montaña queda sola frente al mar y la rodea una brisa que gira con el sol a lo largo del día",
    matiz: "una crecida del río cambia el agua de la playa en un día, y la lluvia del año llega entre septiembre y noviembre",
  },
  "es/denia": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "al pie del Montgó, entre el cabo de San Antonio y una playa larga",
    rasgo: "el macizo de detrás corta el viento del interior y deja la bahía a resguardo casi todo el año",
    matiz: "octubre reparte el agua del año, y el mar sigue templado hasta bien entrado noviembre",
  },
  "es/javea": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "entre dos cabos, en el extremo oriental de la provincia alicantina",
    rasgo: "este es el punto más saliente de la costa valenciana y recibe la marejada de dos direcciones distintas",
    matiz: "el invierno es de los más suaves del litoral y la lluvia llega concentrada en otoño",
  },
  "es/santa-pola": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "en un cabo entre las salinas y el mar, frente a la isla de Tabarca",
    rasgo: "las salinas de al lado actúan como una masa de agua más y suavizan tanto la noche como la tarde",
    matiz: "los totales de lluvia están entre los más bajos del litoral y dependen de dos o tres días de otoño",
  },
  "es/xativa": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "al pie de un castillo en cresta, en el valle del Albaida",
    rasgo: "el valle encajado guarda el calor de la tarde y la convierte en una de las más altas de la comunidad",
    matiz: "mayo y octubre reparten el agua, y julio y agosto no dejan prácticamente nada",
  },
  "es/vila-real": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la Plana Baixa, entre el Mijares y el mar",
    rasgo: "el llano regado queda entre el río y el mar, y la humedad se nota más que en el secano de al lado",
    matiz: "octubre reparte el agua del año y julio es el mes más seco y más caluroso",
  },
  "es/alaquas": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el borde de la huerta, pegada al oeste de la capital",
    rasgo: "a esta distancia del mar la brisa llega ya debilitada, y la tarde de verano pesa más que en la costa",
    matiz: "el otoño trae casi toda el agua del año en pocos episodios, y el resto del calendario queda seco",
  },
  "es/alboraya": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la huerta al norte de la capital, con la playa a un paso",
    rasgo: "la huerta regada mantiene el aire húmedo, y entre los campos y la arena hay menos de dos kilómetros",
    matiz: "el agua del mar llega a su punto más cálido a finales de agosto, cuando la lluvia aún no ha empezado",
  },
  "es/aldaia": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "junto al barranco de la Saleta, en el llano del oeste valenciano",
    rasgo: "el barranco atraviesa el casco urbano, de modo que una tormenta de media hora se nota en la calle antes que en el campo",
    matiz: "septiembre y octubre dan los episodios fuertes, y el resto del año apenas suma",
  },
  "es/algemesi": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "entre el Júcar y el Magro, en el centro de la Ribera",
    rasgo: "dos ríos confluyen cerca, y una crecida de otoño puede llegar desde las dos cuencas a la vez",
    matiz: "las crecidas llegan en septiembre y octubre, y entre junio y agosto el cauce baja casi vacío",
  },
  "es/almassora": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Mijares, en el centro de la Plana",
    rasgo: "el río llega aquí al mar, y la franja regada de su vega cambia la humedad frente al secano vecino",
    matiz: "octubre reparte el agua, el verano se queda seco, y el mar sigue templado hasta noviembre",
  },
  "es/benicarlo": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la costa del Baix Maestrat, al pie de la sierra de Irta",
    rasgo: "la sierra llega casi al mar y deja una franja estrecha donde la brisa manda sobre la temperatura",
    matiz: "el invierno es suave y el verano largo, con las primeras lluvias de verdad a finales de septiembre",
  },
  "es/burjassot": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "al norte mismo de la capital, sobre la terraza de la huerta",
    rasgo: "la ciudad creció unida a la capital y comparte con ella la isla de calor de la noche",
    matiz: "el agua del año llega en otoño, y el verano pasa sin apenas una tormenta",
  },
  "es/burriana": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la Plana Baixa, entre los naranjales y el mar",
    rasgo: "el naranjal regado llega hasta la playa, y lo que lo amenaza son las noches claras de enero, no el mar",
    matiz: "el invierno es suave y las heladas raras, pero una sola noche despejada basta para dañar la cosecha",
  },
  "es/catarroja": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la orilla de la Albufera, en el borde sur de la huerta de Valencia",
    rasgo: "la lámina de agua de la Albufera modera la noche y sostiene una humedad que en agosto se nota más que el grado del termómetro",
    matiz: "el arroz se siembra en mayo y se siega en septiembre, y entre medias el campo se mantiene inundado a propósito",
  },
  "es/crevillente": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "al pie de la sierra de Crevillent, en el Bajo Vinalopó",
    rasgo: "la sierra corta la poca humedad que sube del mar, y el término figura entre los más secos de la península",
    matiz: "hay años en que no se llega a doscientos milímetros, y casi todo cae en dos o tres episodios de otoño",
  },
  "es/el-campello": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "en la costa al norte de Alicante, sobre la punta de la Illeta",
    rasgo: "la costa abierta al sureste recibe la brisa marina desde media mañana, y en verano es lo que separa la playa del interior",
    matiz: "el sol anual pasa de las dos mil ochocientas horas, y la lluvia se reúne en unos pocos días de septiembre y octubre",
  },
  "es/ibi": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo-continentalizado",
    entorno: "a más de ochocientos metros en el Alcoià, rodeada de sierras",
    rasgo: "esos ochocientos metros rompen la regla de la costa alicantina: aquí hiela de noviembre a marzo y el verano se queda en seco y templado",
    matiz: "los pozos de nieve de las sierras del entorno se construyeron porque antes cuajaba lo suficiente para almacenarla",
  },
  "es/lliria": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el Camp de Túria, tierra adentro del golfo de Valencia",
    rasgo: "el llano se levanta en terrazas hacia el interior, y cada escalón le quita un grado a la noche de verano",
    matiz: "una gota fría de otoño puede dejar aquí en dos días lo que el resto del año reparte en nueve meses",
  },
  "es/manises": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la margen derecha del Turia, a las puertas de Valencia",
    rasgo: "el aeropuerto está en el término, y sus datos son los que se citan como el tiempo de Valencia aunque la brisa de mar llegue aquí más tarde",
    matiz: "entre la pista y la costa hay diez kilómetros, suficientes para que la niebla de madrugada aparezca aquí y no allí",
  },
  "es/mislata": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "al oeste mismo de Valencia, sobre el cauce antiguo del Turia",
    rasgo: "es uno de los municipios más densos de España, y el asfalto continuo sostiene la noche de agosto por encima de la del campo vecino",
    matiz: "el cauce viejo del Turia hace de corredor y deja pasar la brisa de mar hasta aquí, aunque llegue una hora más tarde que a la playa",
  },
  "es/moncada": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la huerta norte de Valencia, al borde de la Real Acequia",
    rasgo: "la acequia riega la huerta desde época musulmana, y el agua corriente mantiene una humedad que el secano de al lado no tiene",
    matiz: "el naranjo teme más una helada de enero que el calor de agosto, y aquí las heladas son raras pero no imposibles",
  },
  "es/mutxamel": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en la huerta de Alicante, sobre el cauce del Monnegre",
    rasgo: "la huerta vive de un río que casi nunca lleva agua, y el riego llega del pantano de arriba y no de la lluvia de aquí",
    matiz: "ese pantano es el más antiguo de Europa en servicio, y se construyó en el siglo dieciséis porque aquí la lluvia nunca fue de fiar",
  },
  "es/novelda": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el valle medio del Vinalopó, entre cerros de mármol",
    rasgo: "los cerros de mármol blanco devuelven la luz y el valle se calienta por la mañana antes que el campo de alrededor",
    matiz: "la uva de mesa se embolsa en verano para protegerla del sol, y no se corta hasta diciembre",
  },
  "es/oliva": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la Safor, entre el marjal y las dunas de la costa",
    rasgo: "el marjal de detrás de la playa guarda agua dulce y sostiene la humedad incluso cuando el viento viene de tierra",
    matiz: "el récord español de lluvia en un día se midió aquí en noviembre de 1987, más de ochocientos litros en veinticuatro horas",
  },
  "es/onda": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la Plana de Castellón, donde el Mijares sale de la sierra",
    rasgo: "el aire frío que baja de Espadán de noche choca con el aire tibio de la Plana, y la niebla de invierno nace en ese límite",
    matiz: "la naranja de la Plana se recoge de noviembre a marzo, y lo que la amenaza es una helada de madrugada y no el frío del día",
  },
  "es/ontinyent": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo-continentalizado",
    entorno: "en la Vall d'Albaida, a unos cuatrocientos metros entre sierras",
    rasgo: "el valle cerrado por sierras queda fuera del alcance de la brisa marina, y el verano aquí aprieta más que en la costa a treinta kilómetros",
    matiz: "las sierras que lo rodean reciben casi el doble de agua que el fondo del valle, y la diferencia se mide en pocos kilómetros",
  },
  "es/paiporta": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la huerta sur de Valencia, junto al barranco del Poyo",
    rasgo: "el cauce baja seco casi todo el año y recoge el agua de una cuenca entera cuando descarga sobre las sierras de arriba",
    matiz: "el agua que llega aquí no es la que cae aquí: una tormenta a treinta kilómetros, sobre la cabecera, basta para llenarlo",
  },
  "es/quart-de-poblet": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la ribera del Turia, al oeste de Valencia",
    rasgo: "el término queda entre el río y la ciudad, y en verano la brisa de mar le llega filtrada por todo el casco urbano",
    matiz: "el poniente de verano, seco y recalentado, sube aquí varios grados en una hora y se nota antes que en la costa",
  },
  "es/ribarroja-del-turia": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el curso bajo del Turia, donde el río se encaja entre terrazas",
    rasgo: "las terrazas del río suben en escalones y cada uno gana unos metros, lo justo para que la helada se quede en el fondo",
    matiz: "el bosque de ribera del parque natural da sombra al cauce, y a su abrigo la tarde de julio marca dos o tres grados menos",
  },
  "es/sant-joan-dalacant": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en la huerta de Alicante, a dos kilómetros de la playa de San Juan",
    rasgo: "la huerta queda entre la sierra y la playa, y la brisa de mar la cruza entera antes de llegar al interior",
    matiz: "el almendro y el algarrobo de la huerta vieja aguantan la sequía porque se plantaron para eso, siglos antes del riego a presión",
  },
  "es/sueca": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en la Ribera Baixa, entre la Albufera y la desembocadura del Júcar",
    rasgo: "el arrozal se inunda y se seca por calendario, y una lámina de agua de miles de hectáreas cambia la humedad del aire de toda la comarca",
    matiz: "la cosecha coincide con las primeras tormentas fuertes del otoño, y un septiembre adelantado deja el grano en el barro",
  },
  "es/villajoyosa": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "en la costa de la Marina Baixa, donde las sierras llegan casi hasta el mar",
    rasgo: "las sierras caen al agua y dejan un corredor estrecho, de modo que la brisa marina y la de montaña se suceden sin solaparse",
    matiz: "la lluvia media ronda los trescientos milímetros, y el relieve la reparte tan desigual que a cinco kilómetros tierra adentro cae el doble",
  },
  "es/villena": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo-continentalizado",
    entorno: "en el corredor del Alto Vinalopó, a más de quinientos metros",
    rasgo: "el corredor conecta la meseta con la costa, y por él baja el aire frío del interior que luego se queda en el fondo del valle",
    matiz: "las heladas se cuentan aquí por decenas cada invierno, en una provincia que tiene fama de no conocerlas",
  },
  "es/vinaros": {
    prov: "Castellón", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true, viento: "el cierzo",
    entorno: "en el extremo norte de la costa de Castellón, cerca del delta del Ebro",
    rasgo: "la costa se abre al nordeste y recibe de lleno el viento que baja del valle del Ebro, seco y frío en invierno",
    matiz: "el langostino se pesca en el fondo de arena de delante, y su temporada sigue a la temperatura del agua, máxima en septiembre",
  },
  "es/xirivella": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la huerta oeste de Valencia, entre la ciudad y el nuevo cauce del Turia",
    rasgo: "el nuevo cauce pasa por el sur y hace de línea fría, y en las noches claras la diferencia entre sus dos orillas es medible",
    matiz: "la huerta que queda es poca, y donde se riega la madrugada de verano llega un grado más fresca que en la calle de al lado",
  },
  "es/alfafar": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el llano de la Albufera, a menos de diez metros sobre el nivel del mar",
    rasgo: "el terreno no tiene pendiente que valga, de modo que el agua de una tormenta se va de aquí por las acequias y no por la fuerza del desnivel",
    matiz: "el aire se queda cargado de humedad desde julio hasta bien entrado el otoño, y en septiembre la madrugada llega con frecuencia al punto de rocío",
  },
  "es/almoradi": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el centro de la Vega Baja del Segura, a diez metros sobre el mar",
    rasgo: "la vega es un plano tan bajo que en algunos tramos el río corre por encima de los campos, y el drenaje se hace por azarbes que devuelven el agua aguas abajo",
    matiz: "la alcachofa de la vega se corta de noviembre a abril, y una helada de enero sobre el capítulo ya abierto echa a perder la pieza",
  },
  "es/aspe": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el valle medio del Vinalopó, entre sierras de caliza blanca",
    rasgo: "el valle va encajado entre sierras y el río que lo recorre lleva más sal que agua, de modo que el riego depende del trasvase y no del cauce que se ve",
    matiz: "la uva de mesa se envuelve en bolsa de papel en julio y se va cortando de septiembre a diciembre, y la bolsa está ahí para que una tormenta de otoño no reviente el grano",
  },
  "es/betera": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el Camp de Túria, al pie de los primeros relieves de la Calderona",
    rasgo: "a esta distancia del mar la tormenta de verano ya no es la rareza que es en la costa, y el granizo entra aquí en la lista de riesgos del campo",
    matiz: "la piedra cae sobre todo en mayo y en septiembre, cuando el aire de arriba sigue frío y el suelo de abajo ya quema",
  },
  "es/carcaixent": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la Ribera Alta, entre el Júcar y la sierra de les Agulles",
    rasgo: "la sierra de detrás abriga el llano por el norte, y fue en esa franja abrigada donde se plantó el primer naranjal comercial de España",
    matiz: "la naranja tardía se queda en el árbol hasta mayo, y lo que decide su azúcar es el frío de las noches de febrero",
  },
  "es/la-pobla-de-vallbona": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el llano del Camp de Túria, entre pinares y campos de regadío",
    rasgo: "el pinar llega hasta el casco por varios lados, y una tarde de poniente seco convierte ese contacto en lo que más importa del parte",
    matiz: "el riesgo de incendio se concentra de junio a septiembre, cuando la humedad del aire cae muy bajo por la tarde y tampoco se recupera de noche",
  },
  "es/picassent": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la terraza que separa la Albufera del llano de la Ribera",
    rasgo: "el naranjal cubre casi todo el término y su copa cerrada retiene el calor que el suelo suelta de noche, que es lo que salva la cosecha cuando hiela",
    matiz: "el azahar se abre a finales de marzo y perfuma la comarca unas tres semanas, y una lluvia justo en esos días basta para estropear el cuajado",
  },
  "es/pilar-de-la-horadada": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "en el extremo sur del litoral alicantino, sobre un llano sin relieve",
    rasgo: "el llano llega hasta el mar sin nada que lo interrumpa, y por eso la brisa barre el término entero en lugar de quedarse en la primera línea",
    matiz: "el agua de esta costa pasa de los veintisiete grados en agosto y no baja de los catorce en febrero, un recorrido bastante más corto que el del aire",
  },
  "es/pucol": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true, viento: "el garbí",
    entorno: "en la costa del Camp de Morvedre, entre el marjal y la playa",
    rasgo: "el marjal de detrás de la arena se mantiene encharcado por el agua que aflora del subsuelo, y eso le da a la mañana una humedad que el llano de más arriba no tiene",
    matiz: "la chufa se siembra en abril y se arranca a partir de noviembre, y lo que necesita es precisamente este suelo de arena con agua debajo todo el verano",
  },
  "es/requena": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo-continentalizado",
    entorno: "en la meseta de Utiel, a casi setecientos metros tierra adentro",
    rasgo: "bajo el casco antiguo hay kilómetros de cuevas excavadas en la roca, y allí dentro el termómetro se queda en los trece grados tanto en enero como en agosto",
    matiz: "la bobal se vendimia a finales de septiembre, más tarde que en el llano, porque a esta altura la uva pide dos semanas más para madurar",
  },
  "es/lalfas-del-pi": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "entre la Serra Gelada y el Puig Campana, sobre un collado abierto al mar",
    rasgo: "las sierras que lo cierran por detrás dejan fuera el aire frío del interior, y en esa bolsa abrigada el mediodía de enero se queda en los diecisiete grados",
    matiz: "la colonia noruega que vive aquí todo el año llegó precisamente por ese invierno, y su temporada alta es la que en el resto del litoral es temporada baja",
  },
  "es/silla": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la orilla oeste de la Albufera, al final de la acequia que la une al casco",
    rasgo: "el nivel del lago no lo decide la lluvia sino las compuertas de la costa, que se abren y se cierran según lo que el arrozal pida en cada momento",
    matiz: "de noviembre a enero se inunda a propósito el arrozal entero y el agua llega hasta el borde del pueblo, y esa lámina de invierno cambia la niebla de la comarca",
  },
  "es/albal": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en el borde donde la huerta de riego cede al arrozal de la Albufera",
    rasgo: "en el término se tocan dos formas de regar: la huerta que bebe por turnos contados y el arrozal que vive inundado medio año seguido",
    matiz: "ese medio año de lámina empieza en abril y acaba en septiembre, y mientras dura la madrugada de la parte baja llega más húmeda que la de la alta",
  },
  "es/benetusser": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la huerta sur, pegada al límite del casco de la capital",
    rasgo: "el término no llega al kilómetro cuadrado y está construido entero, de modo que lo que se mide aquí es el calor de la ciudad y no el de la huerta que lo rodea",
    matiz: "en las noches de agosto la diferencia con el campo de al lado llega a varios grados, y es mayor a las tres de la madrugada que a mediodía",
  },
  "es/callosa-de-segura": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "al pie de una sierra aislada que se levanta sobre el llano de la Vega Baja",
    rasgo: "esa sierra es un bloque de caliza de más de quinientos metros plantado en una vega que no levanta veinte, y su sombra cruza el pueblo entero al caer la tarde",
    matiz: "el cáñamo se enriaba en el agua de la acequia y se secaba al sol de agosto, y de ahí salió la industria de la cuerda que todavía da nombre a la comarca",
  },
  "es/carlet": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la Ribera Alta, a la orilla de un Magro que llega ya del interior seco",
    rasgo: "el río que lo cruza nace en el interior seco y es el más irregular de su cuenca: puede pasar un año en un hilo y llenar el cauce en una sola tarde",
    matiz: "el caqui ha sustituido al naranjo en buena parte del término y se recoge de octubre a diciembre, al final de un ciclo que pide el verano largo de esta ribera",
  },
  "es/chiva": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la hoya de Buñol, donde nace la rambla que baja hasta la huerta",
    rasgo: "aquí arranca el barranco que treinta kilómetros más abajo atraviesa la huerta, de modo que lo que cae sobre estas laderas se lo encuentra otra comarca",
    matiz: "las tormentas que lo llenan son de septiembre y octubre y descargan sobre la sierra en pocas horas, cuando en la costa todavía no ha caído nada",
  },
  "es/guardamar-del-segura": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido", mar: true,
    entorno: "en la desembocadura del Segura, detrás de un cordón de dunas",
    rasgo: "las dunas estuvieron a punto de enterrar el pueblo y se fijaron hace un siglo plantando un pinar de cientos de hectáreas, que es lo que hoy frena el viento del mar",
    matiz: "el viento de oriente es el que movía esa arena y sigue soplando igual, sobre todo entre marzo y mayo, solo que ahora encuentra el pinar delante",
  },
  "es/massamagrell": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo",
    entorno: "en la huerta norte, entre la capital y el marjal del litoral",
    rasgo: "el agua del subsuelo está aquí tan cerca de la superficie que las acequias sirven para sacarla y no para traerla hasta el campo",
    matiz: "la humedad de ese subsuelo sostiene las noches de agosto por encima de los veintidós grados y en invierno evita que la helada llegue a cuajar en el suelo",
  },
  "es/rojales": {
    prov: "Alicante", ccaa: "Comunitat Valenciana", clima: "semiarido",
    entorno: "en el tramo final del Segura, aguas abajo del último azud",
    rasgo: "aquí el río reparte por última vez su agua en acequias, y lo que sigue hacia el mar es tan poco que la desembocadura vive más de la marea que del caudal",
    matiz: "el calendario del riego manda sobre el río de abril a septiembre, y en esos meses el cauce de abajo lleva menos agua que en pleno invierno",
  },
  "es/tavernes-de-la-valldigna": {
    prov: "Valencia", ccaa: "Comunitat Valenciana", clima: "mediterraneo", mar: true,
    entorno: "en el fondo de la Valldigna, entre el Mondúver y una playa abierta",
    rasgo: "el valle está cerrado por sierras en tres lados y abierto al mar en el cuarto, de modo que la brisa entra por una sola puerta y no encuentra salida",
    matiz: "octubre deja aquí más agua que ningún otro mes, porque el relieve del fondo levanta un aire que llega del mar ya templado por todo el verano",
  },

  // ── Andalucía ────────────────────────────────────────────────────────────────────────────
  "es/sevilla": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la vega baja del Guadalquivir, abierta al Atlántico por el valle del río",
    rasgo: "el valle funciona como un embudo y guarda el calor del verano mucho después de la puesta de sol",
    matiz: "julio y agosto son los meses de máximas más altas de Europa occidental, y de diciembre a febrero cae casi toda la lluvia",
  },
  "es/malaga": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la hoya del Guadalhorce, entre los montes del interior y el mar",
    rasgo: "el aire que baja de los montes de detrás llega recalentado y seco, y puede sumar diez grados a una tarde de agosto",
    matiz: "el invierno concentra la lluvia y el verano no da prácticamente nada, con agosto como mes más caluroso",
    viento: "el terral",
  },
  "es/cordoba": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "entre el Guadalquivir y las primeras laderas de Sierra Morena",
    rasgo: "entre la sierra y el río el aire se queda quieto, y aquí se miden algunas de las máximas más altas de Europa",
    matiz: "de junio a septiembre la lluvia es casi nula, y el agua del año llega entre noviembre y marzo",
  },
  "es/granada": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Genil, al pie mismo de Sierra Nevada",
    rasgo: "la montaña tan cerca del llano produce un contraste diario grande y heladas que la costa, a una hora, no conoce",
    matiz: "diciembre y enero traen heladas y la sierra nieve, mientras julio y agosto quedan completamente secos",
  },
  "es/jerez-de-la-frontera": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la campiña de la Baja Andalucía, entre el Guadalete y la marisma",
    rasgo: "la marisma de al lado mantiene la humedad alta y suaviza el frío de la noche en la campiña",
    matiz: "el invierno es la estación lluviosa y el verano la seca, con máximas de julio muy por encima de la costa",
    viento: "el levante",
  },
  "es/almeria": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", mar: true, calima: true,
    entorno: "al pie de la sierra de Gádor, al borde de su golfo",
    rasgo: "esta esquina del sureste es la más seca de Europa continental, con años que no llegan a los doscientos litros",
    matiz: "hay años con menos de diez días de lluvia apreciable, y el sol pasa de las tres mil horas",
  },
  "es/marbella": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la costa occidental malagueña, al abrigo de Sierra Blanca",
    rasgo: "la sierra pegada al mar frena el viento de tierra y deja uno de los inviernos más templados del continente",
    matiz: "la lluvia es de invierno, y el agua del mar mantiene el baño posible hasta bien entrado el otoño",
    viento: "el terral",
  },
  "es/huelva": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "entre las marismas del Odiel y el Tinto, frente al golfo de Cádiz",
    rasgo: "entre dos rías y el océano, la humedad es alta todo el año y las noches de verano no llegan a enfriarse",
    matiz: "el invierno trae el agua y el verano la seca por completo, con noches que no bajan de los veinte grados",
  },
  "es/dos-hermanas": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la terraza del Guadalquivir, al sur de la capital hispalense",
    rasgo: "la terraza por encima del río comparte el calor del valle sin tener su niebla de amanecer",
    matiz: "de noviembre a marzo cae casi toda la lluvia, y el verano es largo y completamente seco",
  },
  "es/algeciras": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en el fondo de su bahía, frente al Estrecho y al Rif",
    rasgo: "el Estrecho hace de tobera, y aquí el viento es la variable que más cambia de un día a otro",
    matiz: "el invierno es la estación lluviosa, y los días de viento fuerte se reparten por todo el año",
    viento: "el levante",
  },
  "es/cadiz": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en el extremo de una lengua de arena, rodeada de mar y de marisma",
    rasgo: "rodeada de agua por casi todos lados, tiene la amplitud térmica más corta de la península",
    matiz: "enero es el mes más lluvioso y julio el más seco, con una diferencia térmica anual muy corta",
    viento: "el levante",
  },
  "es/jaen": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie del cerro de Santa Catalina, entre el olivar y Sierra Mágina",
    rasgo: "la ciudad está en ladera y el olivar de abajo acumula el calor del valle, así que arriba y abajo no marcan lo mismo",
    matiz: "la lluvia llega de diciembre a marzo, y julio y agosto no dan prácticamente nada",
  },
  "es/san-fernando": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en una isla de la bahía de Cádiz, entre caños y salinas",
    rasgo: "entre caños y salinas el aire no se seca nunca, y la niebla que llega del mar es aquí cosa de cada primavera",
    matiz: "la niebla que llega del mar es cosa de primavera, y el invierno reparte el agua del año",
    viento: "el levante",
  },
  "es/roquetas-de-mar": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", mar: true, calima: true,
    entorno: "en el llano del Campo de Dalías, al borde del golfo de Almería",
    rasgo: "el llano de invernaderos refleja la luz y cambia el balance de calor del suelo respecto al campo abierto",
    matiz: "el año pasa de las tres mil horas de sol, y la lluvia apenas llega a unos pocos días",
  },
  "es/lorca": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el valle del Guadalentín, entre la sierra de la Torrecilla y Espuña",
    rasgo: "el valle queda a resguardo de los frentes por dos sierras, y la lluvia llega en pocos episodios muy intensos",
    matiz: "los totales anuales son bajos y dependen de dos o tres días; el resto del año es seco",
  },
  "es/el-puerto-de-santa-maria": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Guadalete, dentro de la bahía de Cádiz",
    rasgo: "la desembocadura mete aire marino tierra adentro y suaviza la campiña que tiene detrás",
    matiz: "las nieblas que llegan del mar en primavera son aquí más frecuentes que cualquier lluvia de verano, que simplemente no llega",
    viento: "el poniente",
  },
  "es/el-ejido": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", calima: true,
    entorno: "al pie del escarpe de Gádor, sobre el mayor llano agrícola del sureste",
    rasgo: "el escarpe de la sierra frena los frentes del oeste y deja este llano entre los más secos y soleados del continente",
    matiz: "la lluvia anual es de las más bajas del continente y cae en dos o tres episodios de otoño o invierno",
  },
  "es/chiclana-de-la-frontera": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "entre el caño de Sancti Petri y los pinares de la costa gaditana",
    rasgo: "los pinares y el caño mantienen la humedad alta y las noches de verano más frescas que en la campiña",
    matiz: "el invierno trae el agua, y el agua del mar sigue templada en octubre",
    viento: "el levante",
  },
  "es/mijas": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en las laderas que bajan de la sierra a la Costa del Sol",
    rasgo: "el pueblo está muy por encima de su propia playa, y en invierno la diferencia entre los dos llega a varios grados",
    matiz: "la lluvia es de invierno, y en el pueblo alto los meses fríos se notan bastante más que en la playa",
    viento: "el terral",
  },
  "es/velez-malaga": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el valle del río Vélez, a un paso de la Axarquía y del mar",
    rasgo: "el valle abre un pasillo entre la montaña y el mar por el que el aire marino entra tierra adentro",
    matiz: "la lluvia llega entre noviembre y marzo, y el verano es seco y de noches templadas",
    viento: "el terral",
  },
  "es/fuengirola": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en un llano costero cerrado por la sierra de Mijas",
    rasgo: "la sierra de detrás corta el viento de tierra y concentra el calor del mediodía en la franja costera",
    matiz: "el invierno es la estación lluviosa, y el agua del mar llega a su punto más cálido en agosto",
    viento: "el terral",
  },
  "es/alcala-de-guadaira": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el escalón de los Alcores, al este de la vega sevillana",
    rasgo: "el escalón del terreno deja la ciudad algo más alta y más ventilada que la vega que tiene al oeste",
    matiz: "el verano es seco de junio a septiembre, y el agua del año cae entre noviembre y marzo",
  },
  "es/sanlucar-de-barrameda": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la desembocadura del Guadalquivir, frente a Doñana",
    rasgo: "el viento de la desembocadura sopla casi todas las tardes de verano y es lo que hace llevadero el calor",
    matiz: "el invierno reparte el agua y el verano la deja a cero, con el viento de la tarde como alivio diario",
    viento: "el poniente",
  },
  "es/estepona": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "entre Sierra Bermeja y el mar, en el extremo occidental de la costa malagueña",
    rasgo: "la sierra llega casi al agua, y la lluvia que recoge la ladera multiplica la del llano costero",
    matiz: "la lluvia es de invierno, y la ladera de la sierra recoge bastante más que el llano en los mismos días",
    viento: "el terral",
  },
  "es/torremolinos": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "sobre un escalón que cae al mar, al oeste de la capital malagueña",
    rasgo: "el escalón sobre el mar recibe la brisa sin obstáculos y queda fuera del aire recalentado del valle",
    matiz: "el invierno trae el agua, y el verano una seca de cuatro meses con noches por encima de los veinte grados",
    viento: "el terral",
  },
  "es/la-linea-de-la-concepcion": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en el istmo que une Gibraltar al continente, entre dos bahías",
    rasgo: "el Peñón de al lado desvía el viento del este y forma su propia nube sobre la bahía",
    matiz: "el invierno es la estación lluviosa y el verano no deja prácticamente nada, mientras los días de levante se reparten sobre todo entre primavera y verano",
    viento: "el levante",
  },
  "es/motril": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la vega del Guadalfeo, entre Sierra Nevada y el mar",
    rasgo: "la montaña más alta del sur queda a pocos kilómetros, y entre la nieve y la caña de azúcar hay media hora de coche",
    matiz: "el invierno concentra la poca lluvia, y la temperatura del mar sostiene uno de los inviernos más suaves del país",
  },
  "es/benalmadena": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "repartida entre un pueblo de altura y una franja de costa",
    rasgo: "la diferencia de altura dentro del propio municipio da dos tiempos distintos el mismo día",
    matiz: "la lluvia es de invierno, y entre el pueblo de arriba y la costa hay varios grados en los meses fríos",
    viento: "el terral",
  },
  "es/linares": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el borde del valle del Guadalimar, entre el olivar y Sierra Morena",
    rasgo: "entre el olivar y la sierra, el verano es largo y seco y el invierno trae heladas que la campiña del sur no sufre",
    matiz: "de diciembre a marzo cae el agua del año, y julio y agosto son completamente secos",
  },
  "es/utrera": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la campiña sevillana, al borde de las marismas del Guadalquivir",
    rasgo: "la marisma cercana sube la humedad de las noches de verano sin rebajar el calor del día",
    matiz: "el invierno reparte la lluvia y el verano es largo, con máximas que siguen altas hasta septiembre",
  },
  // Ronda está por debajo del suelo de `lib/outlook-cities` (unos 47 000) y no apareció en la
  // lista de candidatos; entró porque YA tiene retrato de ciudad, y un retrato sin ficha deja la
  // página principal servida y las diecinueve secundarias sin una sola línea propia.
  "es/almunecar": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en una costa de calas al pie de la sierra de Almijara",
    rasgo: "la sierra se alza casi desde el agua y corta el aire frío del interior, lo que deja un invierno excepcionalmente suave",
    matiz: "aquí la lluvia es escasa y de invierno, y el mar sostiene temperaturas que la meseta de detrás no conoce",
  },
  "es/antequera": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en una vega alta rodeada de sierras, a más de quinientos metros",
    rasgo: "la ciudad queda por encima y por detrás de la costa, y eso le da heladas que Málaga no tiene",
    matiz: "el invierno reparte la lluvia y el verano es seco y de tardes muy calurosas, con noches más frescas que en el litoral",
  },
  "es/conil-de-la-frontera": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el levante",
    entorno: "en una costa baja de playas largas, al norte del cabo de Trafalgar",
    rasgo: "la costa no tiene abrigo ninguno y el viento del Atlántico la recorre de punta a punta",
    matiz: "el invierno trae el agua del año, y los días de viento fuerte se reparten sobre todo entre primavera y verano",
  },
  "es/ecija": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en una hondonada del valle del Genil, en la campiña sevillana",
    rasgo: "la hondonada encierra el aire y por eso la ciudad arrastra el apodo de sartén de Andalucía",
    matiz: "julio y agosto dan máximas que están entre las más altas de Europa, y el agua del año cae entre noviembre y marzo",
  },
  "es/rota": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el poniente",
    entorno: "en la punta norte de la bahía de Cádiz, de cara al océano",
    rasgo: "la punta mira al oeste y recibe la marejada atlántica de frente, sin la protección que tiene el fondo de la bahía",
    matiz: "el océano recorta la máxima de julio en varios grados frente a la campiña, y el agua del año cae en invierno",
  },
  "es/ubeda": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "sobre una loma entre el Guadalquivir y el Guadalimar, rodeada de olivar",
    rasgo: "la loma queda expuesta por los cuatro lados y el viento la cruza sin que nada lo frene",
    matiz: "mayo trae las últimas tormentas antes de cinco meses sin apenas una gota, y el invierno reparte el agua",
  },
  "es/ronda": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "sobre un tajo de más de cien metros, en la serranía malagueña",
    rasgo: "a esta altura el invierno es frío de verdad y la nieve cae algunos años, a cuarenta kilómetros de la costa",
    matiz: "la sierra recoge bastante más agua que la campiña, y en invierno la nieve no es una rareza",
  },
  "es/adra": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", mar: true, calima: true,
    entorno: "al borde del golfo, donde la sierra de Gádor baja hasta el mar",
    rasgo: "el mar entra en una costa sin abrigo, y la brisa recorta la tarde más de lo que lo hace en el llano de detrás",
    matiz: "la temperatura del agua sostiene un invierno sin heladas, y la lluvia se concentra en dos o tres tardes de otoño",
  },
  "es/alcala-la-real": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "sobre un cerro fortificado, a más de novecientos metros",
    rasgo: "a esta altura el olivar se hiela algunas noches, algo que la campiña del Guadalquivir no conoce",
    matiz: "el invierno es frío y largo para lo andaluz, y de julio a septiembre no cae prácticamente nada",
  },
  "es/alhaurin-de-la-torre": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", viento: "el terral",
    entorno: "en el valle del Guadalhorce, bajo la sierra de Mijas",
    rasgo: "el valle abre un pasillo desde la costa, y la brisa marina alcanza este punto tierra adentro",
    matiz: "la lluvia es de invierno, y en verano el viento de tierra sube la máxima varios grados sobre la de la playa",
  },
  "es/alhaurin-el-grande": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", viento: "el terral",
    entorno: "en una ladera a media altura, mirando al valle del Guadalhorce",
    rasgo: "a esta altura las noches refrescan bastante más que en el fondo del valle, y las heladas no son desconocidas",
    matiz: "el invierno trae el agua y después vienen cinco meses secos, con tardes muy calurosas",
  },
  "es/almonte": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "al borde del arenal de Doñana, entre pinares y marisma",
    rasgo: "la marisma de al lado se inunda en invierno y se seca en verano, y con ella cambia la humedad del aire",
    matiz: "el invierno concentra la lluvia y el verano no da nada, con noches templadas por la cercanía del océano",
  },
  "es/andujar": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la vega del Guadalquivir, al pie de Sierra Morena",
    rasgo: "la sierra de detrás frena el aire del norte y el valle encierra el calor de la tarde",
    matiz: "julio y agosto están entre los más calurosos del país, y de diciembre a marzo cae el agua del año",
  },
  "es/arcos-de-la-frontera": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "sobre un tajo que el Guadalete rodea, al borde de la sierra gaditana",
    rasgo: "el pueblo está en alto y el embalse a sus pies, y entre los dos la noche se comporta de otra manera",
    matiz: "el invierno es la estación lluviosa y el verano seco, con máximas que superan las de la costa gaditana",
  },
  "es/barbate": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el poniente",
    entorno: "entre el cabo de Trafalgar y una playa de pinares, al borde del Atlántico",
    rasgo: "aquí el viento del Estrecho ha perdido ya fuerza y el del océano manda más que él",
    matiz: "el verano no deja prácticamente nada y el otoño tarda en arrancar, así que la sequía se alarga hasta noviembre",
  },
  "es/baza": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en una hoya alta cercada de sierras, a más de ochocientos metros",
    rasgo: "la hoya es una trampa de aire frío, y en invierno amanece con heladas que la costa granadina no imagina",
    matiz: "el contraste entre el día y la noche es de los mayores de Andalucía, y el verano es seco y corto",
  },
  "es/camas": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "al pie de la cornisa del Aljarafe, sobre la vega del Guadalquivir frente a Sevilla",
    rasgo: "el borde del Aljarafe queda unos metros por encima de la vega, y esa diferencia basta para que la tarde se mueva antes que en el centro de Sevilla",
    matiz: "la aceituna de mesa del Aljarafe se recoge en septiembre, cuando el calor del valle todavía no ha cedido",
  },
  "es/carmona": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "sobre la cornisa de Los Alcores, dominando la campiña sevillana",
    rasgo: "la cornisa se levanta sobre la campiña y recoge cualquier brisa, aunque el calor de la vega sube hasta ella sin perder fuerza",
    matiz: "el cereal de la campiña se siega en junio, cuando las lluvias ya han terminado y antes de que el termómetro pase de los cuarenta",
  },
  "es/coin": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el valle del Guadalhorce, entre la sierra de las Nieves y la costa de Málaga",
    rasgo: "a media hora del mar pero sin verlo, cambia la brisa de la costa por el aire que baja de la sierra al caer la tarde",
    matiz: "los cítricos del valle florecen en abril, y el calor de julio llega aquí con bastante menos humedad que en la orilla",
  },
  "es/coria-del-rio": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la orilla del Guadalquivir, donde el río entra en la marisma",
    rasgo: "el río es aquí todavía de marea, y esa lámina de agua rebaja la noche de verano un grado o dos respecto a la campiña de al lado",
    matiz: "la marisma del Guadalquivir es tierra de arroz, y su calendario depende del agua embalsada en invierno más que del verano",
  },
  "es/la-rinconada": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la vega del Guadalquivir, justo al norte de Sevilla",
    rasgo: "la vega abierta no tiene nada que corte el sol, y la tarde marca aquí lo mismo que en Sevilla o un grado más",
    matiz: "el verano acumula más de cuarenta noches por encima de los veinte grados, y la lluvia desaparece de junio a septiembre",
  },
  "es/lebrija": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el borde de las marismas del bajo Guadalquivir, sobre una loma",
    rasgo: "desde la loma se ve la marisma entera, y el poniente que sube por la desembocadura llega aquí antes que a la campiña",
    matiz: "el algodón se siembra en abril y se recoge en septiembre, y pide riego justo en los meses en que el cielo no aporta nada",
  },
  "es/lepe": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la costa de Huelva, entre el Atlántico y los pinares del litoral",
    rasgo: "el Atlántico está más frío que el Mediterráneo a la misma latitud, y eso le rebaja al verano un par de grados",
    matiz: "el fresón se planta en octubre y se recoge de enero a mayo, porque el invierno de esta costa es el más suave de la península",
  },
  "es/los-barrios": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", viento: "el levante",
    entorno: "en el Campo de Gibraltar, entre la bahía de Algeciras y los Alcornocales",
    rasgo: "el levante se acelera al pasar el Estrecho y choca aquí con la sierra, que le saca la humedad en forma de niebla",
    matiz: "los alcornocales viven de esa niebla, que les aporta agua en los meses en los que no cae ni una gota",
  },
  "es/los-palacios-y-villafranca": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "entre la campiña sevillana y la marisma, sobre tierra de regadío",
    rasgo: "el llano no tiene un metro de relieve, y lo que decide la mañana es la niebla de la marisma antes que el viento",
    matiz: "el cultivo bajo plástico adelanta la cosecha varias semanas, porque lo que falta aquí no es calor sino abrigo en las noches de marzo",
  },
  "es/lucena": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en la Subbética cordobesa, entre olivares y sierras",
    rasgo: "la comarca queda lejos del mar y a media altura, y eso le da inviernos frescos con veranos tan duros como los del valle",
    matiz: "la aceituna de molino se recoge entre diciembre y febrero, y lo que marca la cosecha es la lluvia de la primavera anterior",
  },
  "es/mairena-del-aljarafe": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "sobre la meseta del Aljarafe, al oeste de Sevilla",
    rasgo: "el poniente atlántico sube por el valle y llega aquí antes que al centro de Sevilla, que queda al abrigo del caserío",
    matiz: "el verano reparte más de mil cien horas de sol en cuatro meses, y la lluvia espera hasta octubre para volver",
  },
  "es/martos": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie de la Peña, en el centro del olivar de Jaén",
    rasgo: "la villa se apoya en la cara sur de la Peña, que recibe el sol del mediodía y lo devuelve hasta bien entrada la noche",
    matiz: "el olivar de secano vive de lo que caiga entre octubre y mayo, y un invierno seco se paga dos cosechas después",
  },
  "es/montilla": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en la campiña sur de Córdoba, sobre lomas de albariza",
    rasgo: "la albariza blanca refleja el sol y guarda bajo la superficie el agua del invierno, que es lo que sostiene la viña en agosto",
    matiz: "la campiña pasa de los cuarenta grados varios días al año, y la uva se corta en agosto antes de que el calor se la lleve",
  },
  "es/moron-de-la-frontera": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la campiña sevillana, al pie de la sierra de Esparteros",
    rasgo: "la sierra aislada se levanta sobre una campiña llana y es lo primero que se nubla cuando entra humedad del suroeste",
    matiz: "la base aérea mide el tiempo aquí desde los años cincuenta, y su serie es una de las más largas de la campiña",
  },
  "es/nijar": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", mar: true, calima: true,
    entorno: "entre la sierra de Alhamilla y el cabo de Gata, sobre el campo de invernaderos",
    rasgo: "el campo queda a sotavento de todas las sierras del entorno, y por eso es el rincón más seco de Europa continental",
    matiz: "el agua del año cabe en unas pocas tormentas, y entre ellas pueden pasar muchos meses sin una lluvia que moje el suelo",
  },
  "es/priego-de-cordoba": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie de la sierra de la Tiñosa, en el sureste de la provincia de Córdoba",
    rasgo: "la sierra más alta de la provincia está aquí mismo, y el relieve levanta el aire húmedo del suroeste y lo descarga sobre el término",
    matiz: "el agua que mana en el pueblo viene del acuífero de la sierra, y en un año seco el nivel se nota con medio año de retraso",
  },
  "es/puente-genil": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "a orillas del Genil, en la campiña sur de Córdoba",
    rasgo: "los embalses de aguas arriba regulan el río, de modo que su nivel de agosto depende de una decisión y no de la lluvia de la semana",
    matiz: "el membrillo se recoge en octubre, cuando las primeras lluvias ya han vuelto pero el calor todavía aguanta",
  },
  "es/puerto-real": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el levante",
    entorno: "en el fondo de la bahía de Cádiz, entre salinas y caños",
    rasgo: "las salinas y los caños son una lámina de agua somera que se calienta y se enfría mucho más rápido que el mar abierto",
    matiz: "el levante seca el aire y el poniente lo humedece, y en la bahía ese cambio se nota en pocas horas",
  },
  "es/rincon-de-la-victoria": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el terral",
    entorno: "en la costa de la Axarquía, al este de Málaga",
    rasgo: "los montes caen casi hasta el agua y dejan una franja estrecha, abrigada del norte y abierta al sur",
    matiz: "el terral baja de los montes en verano y puede llevar la costa por encima de los cuarenta grados en pocas horas",
  },
  "es/san-roque": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el levante",
    entorno: "en la bahía de Algeciras, frente al peñón de Gibraltar",
    rasgo: "el Estrecho obliga al aire a pasar por un embudo, y aquí el viento solo tiene dos direcciones posibles",
    matiz: "el levante trae nube baja y humedad, el poniente abre el cielo, y entre los dos se reparten casi todos los días del año",
  },
  "es/tomares": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el Aljarafe, sobre la primera loma al oeste de Sevilla",
    rasgo: "el caserío se extiende por una loma sin arbolado alto, y en agosto la sombra escasea más que en el centro de Sevilla",
    matiz: "la lluvia del año cabe entre noviembre y marzo, y de junio a septiembre el riego del jardín es la única agua que llega al suelo",
  },
  "es/vicar": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", calima: true,
    entorno: "en el Poniente almeriense, al pie de la sierra de Gádor",
    rasgo: "la sierra de Gádor frena el aire del norte y deja el campo de abajo al sol, que es lo que hizo posible el invernadero",
    matiz: "el plástico cubre el llano entero y devuelve la luz hacia arriba, de modo que el suelo se calienta menos de lo que este sol daría",
  },
  "es/aljaraque": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la orilla derecha de las marismas del Odiel, frente a la capital onubense",
    rasgo: "lo que tiene delante no es mar abierto sino un laberinto de caños y esteros, y el fango que la marea baja deja al descubierto se recalienta con el sol de la tarde",
    matiz: "la sal de los esteros se cosecha de junio a septiembre, porque hace falta que el sol evapore más agua de la que trae el cielo",
  },
  "es/armilla": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el llano de la Vega de Granada, a casi setecientos metros",
    rasgo: "el llano regado guarda el aire frío de la noche, y la niebla se instala aquí mientras el caserío de la capital, unos metros más alto, amanece despejado",
    matiz: "la nieve de Sierra Nevada se ve desde el llano de noviembre a mayo, y es el agua de ese deshielo la que llega a las acequias ya en junio",
  },
  "es/ayamonte": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la orilla izquierda del estuario del Guadiana, frente a Portugal",
    rasgo: "el estuario tiene marea muy lejos tierra adentro, y delante del muelle el agua sube y baja más en medio día que en una semana entera de lluvia",
    matiz: "al otro lado del río rige otro huso horario, de modo que el mismo atardecer se cuenta aquí una hora más tarde que a ochocientos metros de distancia",
  },
  "es/bormujos": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en el interior de la meseta del Aljarafe, al oeste de la capital hispalense",
    rasgo: "la meseta es de arcilla que se hincha con el agua del invierno y se retira al secarse, y las grietas del verano llegan hasta los cimientos",
    matiz: "la primera lluvia de octubre no entra en esa arcilla reseca y corre por encima, de modo que una tormenta corta inunda la calle y no moja el campo",
  },
  "es/cartama": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", viento: "el terral",
    entorno: "en el tramo bajo del valle del Guadalhorce, aguas arriba de la capital",
    rasgo: "todo lo que llueve en la Serranía y en los Montes pasa por delante, y la crecida llega horas después de que el cielo de encima se haya despejado",
    matiz: "el río va lleno de diciembre a marzo y en agosto se reduce a un hilo entre los cantos, que es el ciclo de un cauce sin nieve arriba que lo sostenga",
  },
  "es/cartaya": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "junto a la desembocadura del Piedras, detrás de una flecha de arena",
    rasgo: "esa flecha crece hacia el este unas decenas de metros al año y va cerrando el estuario, de modo que el agua de dentro queda quieta y se calienta más que la de fuera",
    matiz: "lo que mueve la arena son los temporales del suroeste del invierno, y por eso la boca del río no está donde la dejó el mapa de hace veinte años",
  },
  "es/isla-cristina": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "entre dos caños de marea, sobre una isla de arena del litoral onubense",
    rasgo: "la arena sobre la que se asienta no levanta tres metros sobre el nivel del mar, y una marea viva con viento del sur se nota en los caños antes que en la playa",
    matiz: "el agua del Atlántico va un mes por detrás del aire: lo más frío llega en marzo y lo más cálido a finales de agosto",
  },
  "es/las-gabias": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el borde suroeste de la Vega de Granada, donde el regadío cede al secano",
    rasgo: "el término cabalga la linde entre la tierra de riego y la loma de secano, y en la loma el suelo se queda sin agua semanas antes que en el llano de abajo",
    matiz: "el almendro del secano abre la flor en febrero, y una helada tardía de marzo se la lleva antes de que el frutal del regadío haya despertado",
  },
  "es/mairena-del-alcor": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "a media ladera de los Alcores, mirando a la campiña del sur",
    rasgo: "la piedra porosa de la cornisa se apoya sobre margas que no dejan pasar el agua, y en esa junta brotan las fuentes que riegan el pie del escalón",
    matiz: "el olivar abre la flor a finales de abril, y una tarde de viento seco justo en esos días decide la cosecha de todo el año",
  },
  "es/maracena": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en la vega, inmediatamente al norte del caserío de la capital granadina",
    rasgo: "el casco ha crecido hasta pegarse al de la capital, de modo que recibe el calor que la ciudad guarda mientras la vega abierta del otro lado le enfría la noche",
    matiz: "el polen del olivo manda en mayo en toda la vega y es el que más molesta del año, por delante de la gramínea que viene detrás",
  },
  "es/moguer": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "sobre la terraza arenosa que domina las marismas del Tinto",
    rasgo: "el río que pasa por debajo baja teñido de hierro desde las minas de la sierra, y su marisma queda en seco y vuelve a cubrirse dos veces al día",
    matiz: "la vendimia del Condado es de las primeras de España y las variedades tempranas entran ya en julio, aunque el grueso de la zalema espera a septiembre",
  },
  "es/nerja": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el terral",
    entorno: "al pie del macizo de Almijara, sobre un balcón que corta al mar",
    rasgo: "el macizo de caliza de detrás se bebe la lluvia y la devuelve por manantiales, y por eso el río que baja al pueblo lleva agua cuando el cielo lleva meses seco",
    matiz: "la cueva de al lado se mantiene cerca de los veinte grados los doce meses, así que en enero está más templada que la calle y en agosto mucho más fresca",
  },
  "es/san-juan-de-aznalfarache": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la orilla del Guadalquivir, aguas abajo del casco sevillano",
    rasgo: "el cerro del Aljarafe se levanta justo detrás y le quita el sol de la tarde bastante antes que al centro de la ciudad, y en julio esa media hora se agradece",
    matiz: "la marea le gana al río de junio a septiembre y el río a la marea de diciembre a marzo, y en el muelle se ve a simple vista cuál de los dos manda",
  },
  "es/torrox": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el terral",
    entorno: "en la costa de la Axarquía, bajo el frente de la sierra de Almijara",
    rasgo: "la ladera de detrás mira al mediodía y cae con mucha pendiente, de modo que en pleno invierno recibe el sol bastante más de frente que cualquier terreno llano",
    matiz: "la chirimoya se recoge de septiembre a noviembre, y lo que la hace posible es que el otoño termine aquí sin una sola helada",
  },
  "es/loja": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el paso donde el Genil corta entre dos sierras, al oeste de la vega granadina",
    rasgo: "el río atraviesa una garganta y el caserío se levanta justo encima, de modo que el fondo húmedo y la solana seca quedan a diez minutos a pie",
    matiz: "una sola fuente del casco reparte el agua por veinticinco caños, y lo que la alimenta es el invierno entero y no la tormenta de anteayer",
  },
  "es/atarfe": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie de la Sierra Elvira, en el extremo noroeste de la vega granadina",
    rasgo: "esa sierra es un bloque de caliza aislado en medio del llano, y su sola masa basta para que se encapote cuando el resto de la vega sigue limpio",
    matiz: "del pie de la caliza sale agua templada los doce meses del año, y en las mañanas de enero humea mientras el aire del llano está bajo cero",
  },
  "es/chipiona": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el poniente",
    entorno: "en la punta que cierra por el norte la desembocadura del Guadalquivir",
    rasgo: "la punta se adelanta al mar y recibe el poniente de lleno, y los corrales de piedra que descubre la marea baja son la medida de lo poco que levanta esta costa",
    matiz: "el moscatel de la arena se vendimia en agosto y se deja al sol en los paseros, una práctica que sólo se sostiene porque aquí septiembre casi nunca llueve",
  },
  "es/huercal-overa": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido",
    entorno: "en el valle del Almanzora, entre la sierra de Almagro y las Estancias",
    rasgo: "el valle corre encajado entre dos sierras y hace de pasillo para el aire, que lo recorre de punta a punta sin encontrar nada que lo frene",
    matiz: "el río sólo lleva agua en los días que siguen a una tormenta, y el resto del año su rambla seca es el camino más llano de la comarca",
  },
  "es/palma-del-rio": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la confluencia del Genil con el Guadalquivir, en la vega cordobesa",
    rasgo: "dos ríos se juntan justo aquí, y una crecida del grande puede frenar la del otro y dejar el agua extendida por la vega durante días",
    matiz: "la naranja de la vega se recoge de diciembre a marzo, y lo que la amenaza no es el calor de julio sino una helada de enero en el fondo del valle",
  },
  "es/vera": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido", mar: true,
    entorno: "en el llano que baja del Almanzora al mar, al sur de la sierra de Almagro",
    rasgo: "el llano está abierto de par en par al levante y cerrado por sierras al norte y al oeste, así que el aire del mar entra sin trabas y el del interior no llega",
    matiz: "el año no alcanza los trescientos litros y los reparte en muy pocos días, casi todos de otoño, cuando el mar está más caliente que el aire que tiene encima",
  },
  "es/albolote": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el borde norte de la vega, junto al embalse del Cubillas",
    rasgo: "el embalse de al lado es el más antiguo de la cuenca, y su lámina de agua templa unas noches que por altura serían más frías",
    matiz: "ese embalse se llena con el agua de la sierra entre marzo y mayo y se gasta en el riego del verano, de modo que su nivel más bajo es el de septiembre",
  },
  "es/baena": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en la campiña alta del sureste cordobés, sobre el valle del Guadajoz",
    rasgo: "el olivar cubre el término de un extremo al otro, y esa cubierta permanente sostiene el suelo justo donde el cereal lo deja desnudo al final del verano",
    matiz: "aquí la aceituna se coge temprana, en octubre y todavía verde, porque el aceite gana en amargo lo que pierde en cantidad",
  },
  "es/baeza": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "sobre el escalón de la Loma, con Sierra Mágina enfrente",
    rasgo: "el escalón cae hacia el Guadalquivir y deja la ciudad a casi ochocientos metros, lo bastante alto para que el invierno se parezca más a la sierra que al valle",
    matiz: "el olivo de esta altura abre la flor dos semanas más tarde que el del fondo del valle, y eso lo salva de alguna helada tardía que allí sí alcanza",
  },
  "es/bailen": {
    prov: "Jaén", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el llano al norte del Guadalquivir, al pie de Sierra Morena",
    rasgo: "el subsuelo es arcilla roja y de ella vive media comarca, cocida en hornos que llevan siglos encendidos al borde del llano",
    matiz: "la pieza se secaba al aire antes de cocerse, y por eso el trabajo seguía el calendario: de mayo a septiembre, cuando la lluvia no interrumpe el secado",
  },
  "es/cabra": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie de la sierra que marca el centro geográfico de Andalucía",
    rasgo: "la sierra de detrás es caliza agujereada, y a sus pies queda una llanura cerrada que se encharca en invierno porque el agua no tiene por dónde salir",
    matiz: "entre enero y marzo la cumbre amanece blanca algunos años, y desde la campiña de abajo se ve sin que allí haya llegado a helar",
  },
  "es/castilleja-de-la-cuesta": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la cornisa del Aljarafe, al oeste mismo de la capital hispalense",
    rasgo: "apenas tiene dos kilómetros cuadrados y están construidos de punta a punta, de modo que no le queda un campo que le rebaje la noche de agosto",
    matiz: "la cornisa se asoma a la vega por el este y recibe el primer sol del día sin obstáculo, y en julio eso adelanta el calor de la mañana una hora larga",
  },
  "es/churriana-de-la-vega": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el corazón regado de la vega, al sur de la capital granadina",
    rasgo: "la acequia reparte el agua por turnos desde época andalusí, y el campo regado mantiene una humedad que el secano de la loma de al lado no tiene",
    matiz: "los secaderos de tabaco que aún se ven en el campo se levantaron para que el aire seco del verano hiciera el trabajo, y quedaron vacíos cuando el cultivo se fue",
  },
  "es/espartinas": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la meseta del Aljarafe, en la vertiente que cae hacia el Guadiamar",
    rasgo: "la escorrentía de este lado no va al Guadalquivir sino al Guadiamar, y acaba en la marisma de Doñana en lugar de en el puerto de la capital",
    matiz: "el acuífero de la meseta se recarga solo con la lluvia de noviembre a febrero, y los pozos del verano miden lo que dio aquel invierno",
  },
  "es/guadix": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en una hoya alta entre Sierra Nevada y la sierra de Baza, a casi mil metros",
    rasgo: "el barrio de cuevas excavado en la marga es el mayor de Europa, y dentro el termómetro se queda cerca de los dieciocho grados en enero y en agosto",
    matiz: "las tormentas de agosto son pocas y violentas, y cada una se lleva parte de la marga de los alrededores porque no hay hierba que la sujete",
  },
  "es/huercal-de-almeria": {
    prov: "Almería", ccaa: "Andalucía", clima: "semiarido",
    entorno: "en el tramo bajo del valle del Andarax, al norte de la capital almeriense",
    rasgo: "el río corre por debajo del cauce y no por encima, de modo que la rambla está seca mientras el agua baja a unos metros bajo la grava",
    matiz: "la parra de Ohanes se cultivó en este valle hasta hace pocas décadas y se vendimiaba en octubre, más tarde que ninguna otra uva del país",
  },
  "es/lora-del-rio": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "a orillas del Guadalquivir, donde Sierra Morena baja hasta la vega",
    rasgo: "el término tiene la vega del río abajo y la dehesa de la sierra arriba, y entre los dos hay doscientos metros que en una noche de invierno valen varios grados",
    matiz: "el cítrico de la vega abre la flor a finales de marzo y se recoge en invierno, de modo que en el árbol coinciden la flor y el fruto del año anterior",
  },
  "es/manilva": {
    prov: "Málaga", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el poniente",
    entorno: "en el extremo occidental de la costa malagueña, frente al Estrecho",
    rasgo: "es la esquina de la provincia más cercana al Atlántico, y el viento que entra por el Estrecho llega aquí antes y más húmedo que al resto de la costa",
    matiz: "el agua de esta orilla queda un grado o dos por debajo de la del levante porque la corriente trae mar atlántico, y la diferencia se nota sobre todo en agosto",
  },
  "es/marchena": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la campiña sevillana, sobre una loma entre el Corbones y el Guadaíra",
    rasgo: "la loma se levanta poco sobre una campiña sin un árbol, y lo que decide aquí la tarde es la nube que entra del suroeste y no el relieve",
    matiz: "el girasol se siembra en febrero y se trilla en agosto sin una gota de riego, de modo que la cosecha entera cuelga de lo que llueva en abril",
  },
  "es/ogijares": {
    prov: "Granada", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "al pie de la ladera que sube hacia Sierra Nevada, sobre un abanico de arrastres",
    rasgo: "el casco se asienta sobre lo que el barranco de arriba ha ido dejando, y una tormenta en la sierra se nota aquí aunque en la calle no haya caído una gota",
    matiz: "esas tormentas de sierra son de agosto y de septiembre, y el resto del año el barranco que las trae baja completamente seco",
  },
  "es/osuna": {
    prov: "Sevilla", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en la campiña alta sevillana, a unos trescientos metros",
    rasgo: "la campiña se levanta aquí en lomas sin salida al mar, y en sus hondonadas quedan lagunas salinas que no desaguan a ningún río",
    matiz: "esas lagunas se llenan con la lluvia de invierno y desaparecen en julio, y con ellas se van los flamencos que vienen a criar",
  },
  "es/pozoblanco": {
    prov: "Córdoba", ccaa: "Andalucía", clima: "mediterraneo-continentalizado",
    entorno: "en el valle de Los Pedroches, sobre un llano de granito a más de seiscientos metros",
    rasgo: "ese llano está cubierto por la mayor dehesa de encinas de la península, y el arbolado abierto templa el suelo sin llegar a cerrar el cielo",
    matiz: "la montanera va de octubre a marzo, cuando la encina echa la bellota, y una sequía de verano se paga en el peso del cerdo del invierno siguiente",
  },
  "es/punta-umbria": {
    prov: "Huelva", ccaa: "Andalucía", clima: "mediterraneo", mar: true,
    entorno: "en la flecha de arena que cierra la ría del Odiel por el oeste",
    rasgo: "el dique del puerto de al lado cortó el paso de la arena hace décadas, y desde entonces la playa de este lado se repone a mano y no por sí sola",
    matiz: "la coquina se marisca en la orilla todo el año, y lo que cierra la temporada no es el calendario sino la toxina que llega con el agua caliente del verano",
  },
  "es/tarifa": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo", mar: true, viento: "el levante",
    entorno: "en el punto más al sur del continente, sobre el propio Estrecho",
    rasgo: "aquí se juntan dos mares y el viento solo tiene dos direcciones posibles, de modo que el parte local se reduce a cuál de los dos nombres sopla hoy",
    matiz: "el seco de oriente domina el verano y el húmedo de poniente el invierno, y el paso de uno a otro trae la niebla que cubre el canal en primavera",
  },
  "es/ubrique": {
    prov: "Cádiz", ccaa: "Andalucía", clima: "mediterraneo",
    entorno: "en un valle cerrado de la sierra de Grazalema, a unos trescientos metros",
    rasgo: "la sierra de encima recoge más lluvia que cualquier otro punto de España, porque es el primer relieve que encuentra el aire húmedo del Atlántico",
    matiz: "la temporada húmeda va del otoño a la primavera y en la cumbre deja más de mil milímetros, mientras el verano se seca igual que en el resto del sur",
  },

  // ── Región de Murcia ─────────────────────────────────────────────────────────────────────
  "es/murcia": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en la vega del Segura, en el centro de la depresión prelitoral",
    rasgo: "la depresión queda cerrada por sierras y el aire se estanca, de modo que el calor de julio no se va con la noche",
    matiz: "la lluvia anual es escasa y llega en otoño, mientras julio y agosto no dan prácticamente nada",
  },
  "es/cartagena": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido", mar: true,
    entorno: "en una bahía cerrada por cinco cerros, frente al Mediterráneo",
    rasgo: "los cerros cierran la bahía y le quitan el viento del norte, y el mar hace el resto",
    matiz: "el invierno es de los más templados del país y el otoño la única estación con lluvia apreciable",
  },
  "es/molina-de-segura": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en la vega del Segura, aguas arriba de la capital murciana",
    rasgo: "aguas arriba del regadío, el campo abierto se hiela en invierno más que la huerta de abajo",
    matiz: "el verano es seco y muy caluroso, y el agua del año cae en pocos episodios de otoño",
  },
  "es/aguilas": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido", mar: true,
    entorno: "entre dos bahías, bajo un castillo que domina el mar",
    rasgo: "esta esquina del sureste queda a sotavento de todo, y la lluvia que viene del Atlántico se ha gastado antes de llegar",
    matiz: "los totales anuales rondan los doscientos litros, y el invierno es de los más templados de la península",
  },
  "es/alcantarilla": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el punto donde la vega del Segura se estrecha, al oeste de la capital murciana",
    rasgo: "el regadío de la vega sube la humedad y rebaja la máxima frente al secano que la rodea",
    matiz: "la lluvia llega en otoño en dos o tres episodios, y el verano se alarga de junio a septiembre sin nada",
  },
  "es/caravaca": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "mediterraneo-continentalizado",
    entorno: "en el noroeste de la Región de Murcia, a unos seiscientos metros entre sierras",
    rasgo: "la altura cambia las reglas de la región: aquí hiela en invierno y las noches de verano se dejan respirar",
    matiz: "es una de las comarcas más frescas de Murcia, y la nieve en las sierras del entorno no es rara entre enero y marzo",
  },
  "es/cieza": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el valle del Segura, donde el río sale del cañón de Almadenes",
    rasgo: "el valle encajado entre sierras calienta rápido y retiene poco, de modo que la noche de primavera cae más de lo que parece",
    matiz: "la floración de los frutales cubre el valle entre febrero y marzo, y una helada tardía en esas semanas se paga en la cosecha",
  },
  "es/jumilla": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el altiplano del noreste murciano, a unos quinientos metros",
    rasgo: "el altiplano suma la sequedad del sureste a una amplitud de interior, y la noche de agosto baja más de quince grados",
    matiz: "la monastrell madura con esa diferencia entre el día y la noche, y con menos de trescientos milímetros de agua al año",
  },
  "es/mazarron": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido", mar: true,
    entorno: "en la costa del suroeste murciano, entre la sierra y el mar",
    rasgo: "la sierra litoral corta el aire de tierra, y el mar mantiene la noche alta incluso en pleno enero",
    matiz: "supera las tres mil horas de sol al año, y el tomate de invernadero se recoge aquí cuando el resto del país está bajo cero",
  },
  "es/san-javier": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido", mar: true,
    entorno: "en la orilla del Mar Menor, en el campo de Cartagena",
    rasgo: "el Mar Menor es una laguna somera y salada, y su agua se calienta en verano muy por encima de la del Mediterráneo de al lado",
    matiz: "la academia del aire se instaló aquí por los días de vuelo: más de tres mil horas de sol y muy pocas jornadas con nube baja",
  },
  "es/san-pedro-del-pinatar": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido", mar: true,
    entorno: "en el extremo norte del Mar Menor, entre las salinas y el Mediterráneo",
    rasgo: "la lengua de arena que separa la laguna del mar es tan estrecha que las dos orillas tienen temperatura y oleaje distintos el mismo día",
    matiz: "las salinas funcionan con la evaporación del verano, y hacen falta meses de sol y de viento para que la sal cuaje",
  },
  "es/torre-pacheco": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el centro del campo de Cartagena, entre la sierra y el Mar Menor",
    rasgo: "el campo es un llano abierto que se calienta de día y se enfría de noche sin nada que lo frene, salvo el aire que llega de la laguna",
    matiz: "el regadío depende del agua del trasvase, de modo que la cosecha se decide en la cuenca del Tajo y no en el cielo de aquí",
  },
  "es/totana": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "al pie de Sierra Espuña, sobre el valle del Guadalentín",
    rasgo: "la sierra se levanta más de mil metros justo detrás, y entre su cumbre y el valle hay dos climas que no se parecen",
    matiz: "el valle queda al abrigo de los frentes del oeste, que descargan en la sierra y llegan abajo ya vacíos",
  },
  "es/yecla": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "mediterraneo-continentalizado",
    entorno: "en el altiplano del norte de la Región de Murcia, a unos seiscientos metros",
    rasgo: "la sierra del Carche separa los dos altiplanos, y el de aquí queda algo más alto y por tanto algo más frío",
    matiz: "el invierno deja heladas de noviembre a abril y el verano máximas de treinta y cinco, y la viña vive de ese contraste",
  },
  "es/alhama-de-murcia": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "al pie de Sierra Espuña, en el borde norte del valle del Guadalentín",
    rasgo: "la sierra de detrás pasa de los mil quinientos metros y recoge nieve algunos inviernos, a media hora de un valle donde la helada es cosa rara",
    matiz: "arriba quedan los pozos donde se guardaba esa nieve para vender hielo en verano, y dejaron de usarse cuando el hielo empezó a fabricarse",
  },
  "es/las-torres-de-cotillas": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en la Vega Media del Segura, donde el río de Mula desagua en el Segura",
    rasgo: "el limonero del término da dos cosechas al año y por eso no queda un mes sin fruta en el árbol, lo que vuelve cualquier helada un problema de calendario",
    matiz: "la cosecha de invierno se recoge de octubre a marzo y la de verano de abril a julio, y entre las dos no queda una semana de descanso",
  },
  "es/archena": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el valle de Ricote, donde el Segura corta entre sierras",
    rasgo: "el río riega el valle en bancales estrechos, y la palmera que acompaña esos bancales marca el límite norte de ese paisaje en la península",
    matiz: "del subsuelo brota agua a más de cincuenta grados los doce meses del año, y en las mañanas frías el vapor se ve desde lejos",
  },
  "es/fuente-alamo-de-murcia": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el Campo de Cartagena, entre la sierra de Carrascoy y el mar",
    rasgo: "el campo es un plano inclinado entre la sierra y el mar y no tiene un cauce permanente, de modo que el agua del riego llega por canal desde otra cuenca",
    matiz: "el canal abre la campaña en marzo, y lo que decide la cosecha del año es el agua embalsada a seiscientos kilómetros de aquí y no la nube de la semana",
  },
  "es/mula": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en un valle abierto al altiplano, al norte de Sierra Espuña",
    rasgo: "la sierra le tapa el sur y la meseta le abre el norte, de modo que le llegan el frío de la una y la sequedad de la otra sin nada que los amortigüe",
    matiz: "el riego de la vega va por turnos medidos en horas de agua desde época andalusí, y en un año seco el turno se alarga en vez de repartir menos",
  },
  "es/santomera": {
    prov: "Murcia", ccaa: "Región de Murcia", clima: "semiarido",
    entorno: "en el borde noreste de la huerta, junto a una rambla de agua salada",
    rasgo: "la rambla que lo cruza lleva agua salobre que viene de los yesos de arriba, y el embalse que la cierra no se hizo para regar sino para frenar sus avenidas",
    matiz: "esas avenidas son de septiembre y de octubre y pueden bajar cargadas en una tarde, mientras el resto del año la rambla es una lámina quieta y salada",
  },

  // ── Aragón ───────────────────────────────────────────────────────────────────────────────
  "es/zaragoza": {
    prov: "Zaragoza", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el valle medio del Ebro, entre los Monegros y el Moncayo",
    rasgo: "cuando el viento del noroeste cesa, el aire se queda quieto en el valle y la niebla de invierno puede durar días seguidos",
    matiz: "enero es el mes de niebla y julio el de las máximas más altas, con la lluvia repartida entre mayo y octubre",
    viento: "el cierzo",
  },
  "es/teruel": {
    prov: "Teruel", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "sobre una terraza del Turia, a más de novecientos metros",
    rasgo: "la ciudad se asienta en un hueco donde el aire frío de la noche se queda dentro en vez de correr",
    matiz: "aquí se han medido algunas de las mínimas más bajas de la península, y agosto refresca de noche como en pocos sitios",
  },
  "es/huesca": {
    prov: "Huesca", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el somontano, entre la hoya que la rodea y el Pirineo",
    rasgo: "el Pirineo tan cerca recoge la lluvia y deja la hoya bastante más seca de lo que su latitud haría esperar",
    matiz: "la lluvia es más abundante en primavera y otoño, y el invierno deja heladas con frecuencia",
    viento: "el cierzo",
  },
  "es/calatayud": {
    prov: "Zaragoza", ccaa: "Aragón", clima: "mediterraneo-continentalizado", viento: "el cierzo",
    entorno: "en el valle del Jalón, donde el río corta entre cerros de yeso",
    rasgo: "la villa se asienta sobre yeso y arcilla que el agua disuelve por debajo, y de ahí vienen las torres mudéjares inclinadas que llevan siglos apuntaladas",
    matiz: "la garnacha de las laderas se vendimia a finales de septiembre y aguanta el calor porque en ese suelo pobre la raíz baja mucho a buscar el agua",
  },
  "es/alcaniz": {
    prov: "Teruel", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el Bajo Aragón, sobre un cerro al que el Guadalope se arrima",
    rasgo: "el cerro del castillo se levanta sobre un llano abierto y a su alrededor el viento del noroeste no encuentra nada que lo frene ni que lo desvíe",
    matiz: "el aceite de la comarca se hace con la oliva empeltre, y su recogida se alarga desde el final del otoño hasta el mes de enero",
    viento: "el cierzo",
  },
  "es/barbastro": {
    prov: "Huesca", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el escalón que separa la Sierra de Guara del valle del Ebro",
    rasgo: "ese escalón recoge algo más de agua que la hoya que queda al oeste y mucha menos que los cañones de la sierra que lo cierra por el norte",
    matiz: "la vendimia del somontano empieza a finales de agosto y en los años frescos se alarga hasta bien entrado octubre",
    viento: "el cierzo",
  },
  "es/cuarte-de-huerva": {
    prov: "Zaragoza", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el valle del Huerva, inmediatamente al sur de la capital aragonesa",
    rasgo: "el valle es estrecho y va encajado entre dos muelas de yeso, y el aire que baja por él llega a la ciudad de abajo ya canalizado",
    matiz: "el río es corto y de caudal escaso y en verano puede quedarse en nada, y su crecida es cosa de las tormentas del mes de mayo",
    viento: "el cierzo",
  },
  "es/ejea-de-los-caballeros": {
    prov: "Zaragoza", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en las Cinco Villas, sobre la llanura que el Arba atraviesa",
    rasgo: "la llanura está abierta de par en par al noroeste y el aire baja por ella desde el Pirineo sin encontrar un obstáculo en sesenta kilómetros",
    matiz: "el arroz y el maíz del regadío ocupan el verano entero, mientras el cereal de secano de alrededor se adelanta y se siega ya en junio",
    viento: "el cierzo",
  },
  "es/fraga": {
    prov: "Huesca", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en un meandro encajado del Cinca, en el bajo valle del río",
    rasgo: "el casco antiguo está colgado en la ladera del meandro y el nuevo en la vega de abajo, con varias decenas de metros de diferencia entre los dos",
    matiz: "el melocotón de la vega se recoge entre julio y septiembre, y lo que lo adelanta o lo retrasa es el calor que haya hecho en mayo",
    viento: "el cierzo",
  },
  "es/monzon": {
    prov: "Huesca", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "en el llano de la Litera, donde el Sosa desemboca en el Cinca",
    rasgo: "el Cinca baja del Pirineo con agua de deshielo y sostiene el regadío del llano cuando la lluvia de la comarca ya no da para nada",
    matiz: "el maíz del regadío se siembra en abril y se recoge en octubre, y en medio queda un verano de días muy largos y muy secos",
    viento: "el cierzo",
  },
  "es/utebo": {
    prov: "Zaragoza", ccaa: "Aragón", clima: "mediterraneo-continentalizado",
    entorno: "a orillas del Ebro, aguas abajo de la capital aragonesa",
    rasgo: "la vega del río queda unos metros por debajo de la terraza de alrededor, y en las noches de calma el aire frío se acumula justo sobre el agua",
    matiz: "el viento del noroeste sopla con más fuerza en invierno y en primavera, y es lo que mantiene limpio un valle que por sí solo guardaría la niebla",
    viento: "el cierzo",
  },

  // ── País Vasco · Navarra · La Rioja ──────────────────────────────────────────────────────
  "es/bilbao": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el fondo de la ría del Nervión, encajonada entre montes",
    rasgo: "la ría encajonada concentra la humedad y el calor del verano, y una entrada del sur puede subir la tarde diez grados",
    matiz: "llueve en todos los meses del año, con el invierno como máximo y julio como mínimo relativo",
    viento: "la galerna",
  },
  "es/gasteiz-vitoria": {
    prov: "Álava", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la llanada alavesa, a más de quinientos metros, entre los montes de Vitoria y el Gorbea",
    rasgo: "la llanada a esta altura tiene heladas y nieblas que la costa, a media hora de aquí, no conoce",
    matiz: "las heladas pasan de sesenta noches al año, y la lluvia se reparte sin estación seca",
  },
  "es/donostia-san-sebastian": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico", mar: true,
    entorno: "al fondo de la bahía de la Concha, entre el Urumea y el Igeldo",
    rasgo: "los montes que cierran la bahía obligan a los frentes a descargar aquí, y la lluvia anual es de las más altas del país",
    matiz: "llueve en los doce meses del año, y noviembre puede dejar el triple que julio sin que este llegue a secarse",
    viento: "la galerna",
  },
  "es/barakaldo": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la margen izquierda de la ría, aguas abajo de la capital vizcaína",
    rasgo: "en esta margen el valle es más ancho y el aire circula mejor que en el fondo de la ría",
    matiz: "no hay mes sin lluvia, y el invierno concentra los días de precipitación continua",
    viento: "la galerna",
  },
  "es/getxo": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", mar: true,
    entorno: "en la bocana de la ría del Nervión, de cara al Cantábrico",
    rasgo: "en la bocana el viento del noroeste entra sin frenar, y el mar manda sobre la temperatura todo el año",
    matiz: "el verano es fresco y el invierno suave, con una diferencia anual de las más cortas del país",
    viento: "la galerna",
  },
  "es/irun": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la desembocadura del Bidasoa, junto a la frontera francesa",
    rasgo: "el fondo del valle recibe los frentes atlánticos de lleno y es de los puntos más lluviosos del país",
    matiz: "los totales anuales están entre los más altos de la península, y el otoño es el máximo",
    viento: "la galerna",
  },
  "es/arrasate-mondragon": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en un valle estrecho del alto Deba, cerrado por montes",
    rasgo: "el valle es tan cerrado que el sol de invierno tarda en entrar y las laderas guardan la humedad todo el día",
    matiz: "llueve en los doce meses, el total anual está entre los más altos del país, y la niebla es frecuente",
  },
  "es/basauri": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el fondo del valle del Nervión, aguas arriba de la capital",
    rasgo: "el valle es estrecho y las laderas lo cierran, así que el aire se renueva peor que en la ría abierta",
    matiz: "no hay mes seco, y el invierno concentra los días de lluvia continua",
  },
  "es/durango": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el valle del Ibaizabal, al pie del macizo de Urkiola",
    rasgo: "el valle queda cerrado al sur por el macizo, y el aire que baja de él en invierno llega seco y con rachas",
    matiz: "la nieve de Urkiola se ve desde la villa varias veces cada invierno, aunque abajo en el valle cuaje pocas veces",
  },
  "es/eibar": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el estrecho valle del Ego, encajonada entre laderas",
    rasgo: "el valle es tan angosto que el sol de diciembre apenas llega al fondo, y la diferencia con la ladera de arriba se mide en horas de luz",
    matiz: "llueve en más de la mitad de los días del año, y las laderas empinadas convierten cualquier chubasco fuerte en escorrentía inmediata",
  },
  "es/erandio": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", viento: "la galerna",
    entorno: "en la margen derecha de la ría del Nervión, aguas abajo de Bilbao",
    rasgo: "la ría se abre aquí hacia el Abra, y el aire del mar entra con menos freno que en el fondo de Bilbao",
    matiz: "la galerna sube por la ría en cuestión de minutos, y entre mayo y septiembre es el cambio de tiempo más brusco del año",
  },
  "es/errenteria": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el valle del Oiartzun, a un paso de la bahía de Pasaia",
    rasgo: "el valle desemboca en una bahía cerrada, y el aire húmedo que entra por ella se queda entre las laderas",
    matiz: "está en una de las zonas más lluviosas del país, con más de mil quinientos milímetros repartidos por todos los meses",
  },
  "es/galdakao": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el valle del Ibaizabal, aguas arriba de Bilbao",
    rasgo: "aguas arriba del fondo de la ría, el valle pierde parte del efecto del mar y gana amplitud entre la noche y la tarde",
    matiz: "la crecida del Ibaizabal responde a la lluvia de toda la cuenca, de modo que el río sube aquí cuando arriba ya ha parado",
  },
  "es/leioa": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", viento: "la galerna",
    entorno: "entre la ría del Nervión y los acantilados de Punta Galea",
    rasgo: "la loma queda expuesta al noroeste, y el viento del mar le llega sin pasar antes por el fondo de la ría",
    matiz: "los frentes del Atlántico entran por el Abra y descargan aquí antes que en Bilbao, a unos pocos kilómetros tierra adentro",
  },
  "es/portugalete": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "en la margen izquierda de la ría, donde se abre al Abra",
    rasgo: "la bocana es el punto por donde entra el mar, y la marea se nota aquí en el nivel del agua más que en ningún tramo de aguas arriba",
    matiz: "la galerna se ve llegar como una línea blanca sobre el Abra, y el viento cambia de golpe cuando cruza la bocana",
  },
  "es/santurtzi": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "en la orilla del Abra, al pie del monte Serantes",
    rasgo: "el Serantes se levanta justo detrás y le quita el sur, de modo que el viento de tierra llega aquí ya desviado",
    matiz: "la sardina se pesca de mayo a septiembre, cuando el agua se calienta, y la flota mira el parte del mar antes que el del cielo",
  },
  "es/sestao": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la margen izquierda de la ría, aguas arriba del Abra",
    rasgo: "la ladera sube rápido desde el agua, y entre la ribera y lo alto del casco hay casi cien metros de diferencia",
    matiz: "el aire frío se queda en el fondo de la ría las noches de invierno, y la parte alta del pueblo amanece con dos grados más",
  },
  "es/zarautz": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "en la costa de Gipuzkoa, al abrigo de Talaimendi y sobre una playa larga y abierta",
    rasgo: "la playa queda abierta al noroeste y recibe el oleaje del Cantábrico sin filtro, que es lo que la hizo famosa entre los surfistas",
    matiz: "la marea descubre una plataforma rocosa muy ancha, y con ella la rompiente de la tarde no se parece a la de la mañana",
  },
  "es/pamplona": {
    prov: "Navarra", ccaa: "Navarra", clima: "oceanico",
    entorno: "en la cuenca que abre el Arga, entre el Pirineo y la Ribera",
    rasgo: "la cuenca está entre dos mundos: el frente atlántico llega hasta aquí y la sequedad del sur empieza a la vuelta",
    matiz: "la lluvia se reparte todo el año con máximo en invierno, y las heladas son frecuentes de diciembre a marzo",
    viento: "el cierzo",
  },
  "es/tudela": {
    prov: "Navarra", ccaa: "Navarra", clima: "mediterraneo-continentalizado", viento: "el cierzo",
    entorno: "en la Ribera del Ebro, en el sur de Navarra",
    rasgo: "el valle del Ebro se abre aquí del todo, y el cierzo lo recorre de noroeste a sureste sin encontrar nada que lo frene",
    matiz: "la verdura de la Ribera se cría con el agua del río y con una amplitud térmica que concentra el sabor, no con la lluvia",
  },
  "es/logrono": {
    prov: "La Rioja", ccaa: "La Rioja", clima: "mediterraneo-continentalizado",
    entorno: "en la ribera del Ebro, entre el Iregua y la sierra de Cantabria",
    rasgo: "el valle queda a sotavento de la sierra, y eso le resta lluvia y le suma horas de sol frente a la vertiente norte",
    matiz: "el verano es más seco que en la vertiente norte, y el agua del año llega en primavera y otoño",
    viento: "el cierzo",
  },
  "es/calahorra": {
    prov: "La Rioja", ccaa: "La Rioja", clima: "mediterraneo-continentalizado", viento: "el cierzo",
    entorno: "en la ribera del Ebro, en el extremo oriental riojano",
    rasgo: "aquí el valle es ya más seco que en la cabecera, y el viento del noroeste lo barre con regularidad",
    matiz: "el verano es caluroso y seco, y el invierno trae nieblas que pueden durar días seguidos",
  },
  "es/hernani": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el valle del Urumea, unos kilómetros tierra adentro de la bahía",
    rasgo: "el valle se cierra entre laderas boscosas y el río llega aquí con toda el agua de una cuenca en la que apenas hay un día sin que caiga algo",
    matiz: "la temporada de sidra abre en enero y se cierra en abril, porque la manzana se recoge en otoño y el caldo pide el frío del invierno para asentarse",
  },
  "es/tolosa": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la confluencia del Oria con el Araxes, en el interior de Gipuzkoa",
    rasgo: "dos valles se juntan en el casco y el aire baja de noche por los dos, de modo que una madrugada de calma le trae el frío de dos cabeceras a la vez",
    matiz: "la alubia negra se siembra en mayo y se recoge en septiembre, y lo que pide es precisamente un verano fresco y sin sequía como el de este valle",
  },
  "es/amorebieta": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el cruce de valles del interior vizcaíno, a unos setenta metros",
    rasgo: "tres valles se juntan en el término y por cada uno entra aire distinto, de modo que la nube baja puede llegar por una dirección y marcharse por otra",
    matiz: "el sirimiri, esa llovizna que no empapa pero no para, cae aquí sobre todo entre noviembre y marzo y rara vez deja dos milímetros en el pluviómetro",
  },
  "es/azpeitia": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el valle del Urola, justo al pie del macizo de Izarraitz",
    rasgo: "el macizo de caliza le tapa el mar por el norte, y a su abrigo el verano del valle aprieta más que en la costa a veinte kilómetros",
    matiz: "la lluvia no falta en ningún mes pero el máximo es de noviembre, y de esa agua vive el acuífero de la caliza que surte los manantiales del valle",
  },
  "es/bermeo": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "al pie del cabo Matxitxako, en la costa abierta de Bizkaia",
    rasgo: "el cabo de al lado es el punto más al norte de la provincia y lo primero que encuentra el viento del Cantábrico, que allí sopla sin nada delante",
    matiz: "la costera del bonito va de junio a septiembre y la de la anchoa de marzo a junio, de modo que el puerto tiene dos temporadas y ninguna es la del buen tiempo",
  },
  "es/ermua": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en el estrecho valle del Ego, pegada al límite con Gipuzkoa",
    rasgo: "el caserío sigue sin interrupción hasta el pueblo vecino de la otra provincia, y entre los dos llenan un fondo de valle que no da para más",
    matiz: "las laderas de los dos lados dejan el fondo en sombra buena parte del invierno, y la nieve que cuaja arriba aquí abajo se deshace el mismo día",
  },
  "es/gernika-lumo": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la cabecera del estuario del Oka, al fondo de la reserva de Urdaibai",
    rasgo: "la marea sube el estuario hasta el propio casco, de modo que el agua que pasa bajo el puente es salada dos veces al día y dulce las otras dos",
    matiz: "la marisma de abajo es escala de paso, y los bandos se concentran en septiembre y en marzo, cuando el viento del norte empuja la migración",
  },
  "es/hondarribia": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "en la desembocadura del Bidasoa, al pie del monte Jaizkibel",
    rasgo: "el Jaizkibel se levanta justo detrás y le corta el sur, y la bahía de delante queda tan cerrada que el oleaje entra ya roto",
    matiz: "esa bahía es una de las pocas zonas húmedas que quedan en la costa, y su lámina se llena y se vacía con la marea sin estación seca en todo el año",
  },
  "es/mungia": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico",
    entorno: "en la llanada del Butrón, la única llanura de cierto tamaño de Bizkaia",
    rasgo: "en una provincia de valles estrechos esta es la única llanura ancha, y por eso aquí el aire frío se extiende en lugar de escurrirse ladera abajo",
    matiz: "la helada de la llanada empieza en noviembre y se repite hasta marzo, cuando la costa a diez kilómetros no baja de los cinco grados",
  },
  "es/sopela": {
    prov: "Bizkaia", ccaa: "País Vasco", clima: "oceanico", mar: true, viento: "la galerna",
    entorno: "sobre los acantilados de flysch al noroeste de la ría del Nervión",
    rasgo: "el acantilado es una pila de capas de roca inclinadas, y cada una de ellas es un tramo de sedimento que el mar va descubriendo por abajo",
    matiz: "la mar de fondo del noroeste llega más fuerte de octubre a marzo y es la que arranca esas capas, mientras en verano la misma playa queda plana",
  },
  "es/baranain": {
    prov: "Navarra", ccaa: "Navarra", clima: "oceanico",
    entorno: "en la cuenca de Pamplona, sobre la terraza que el Arga deja a su izquierda",
    rasgo: "la cuenca es una hondonada cerrada por sierras y la niebla que se forma sobre el río se queda dentro hasta que el sol de media mañana la levanta",
    matiz: "el otoño es la estación de más agua y el verano no llega a secarse del todo, de modo que el fondo del valle aguanta verde los doce meses",
  },
  "es/pasaia": {
    prov: "Gipuzkoa", ccaa: "País Vasco", clima: "oceanico", mar: true,
    entorno: "en una bocana estrecha entre dos acantilados, al este de Donostia",
    rasgo: "el puerto ocupa un valle que el mar inundó, y su bocana es tan angosta que el oleaje de fuera entra por ella convertido en una corriente",
    matiz: "los temporales del noroeste del invierno son los que cierran la entrada, y en verano la bocana se cruza casi siempre en calma",
    viento: "la galerna",
  },

  // ── Asturias · Cantabria ─────────────────────────────────────────────────────────────────
  "es/gijon": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico", mar: true,
    entorno: "en el centro de la costa asturiana, entre el cabo de Torres y el de San Lorenzo",
    rasgo: "el mar está delante y la cordillera detrás, y entre los dos la temperatura se mueve poco en todo el año",
    matiz: "llueve en los doce meses, y el número de días de lluvia pesa más en el total que los litros de cada uno",
    viento: "la galerna",
  },
  "es/oviedo": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico",
    entorno: "en el valle central de Asturias, entre el Naranco y la sierra del Aramo",
    rasgo: "el valle central queda a resguardo de la costa y tiene más niebla y más contraste que la orilla del mar",
    matiz: "el otoño y el invierno concentran la lluvia, y el verano es fresco y con frecuencia nublado",
  },
  "es/aviles": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico", mar: true,
    entorno: "en el fondo de una ría estrecha, al abrigo del cabo de Peñas",
    rasgo: "la ría estrecha retiene la humedad y la niebla, y el cabo de al lado desvía el viento del noroeste",
    matiz: "no hay estación seca, y la niebla de verano es tan habitual como la lluvia de invierno",
    viento: "la galerna",
  },
  "es/mieres": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico",
    entorno: "en el valle del Caudal, entre montes de la Asturias central",
    rasgo: "el valle minero está cerrado por todos los lados menos el norte, y lo que entra por ahí es la humedad del Cantábrico",
    matiz: "llueve más de mil doscientos milímetros al año, y el verano es la única estación en la que el valle se seca de verdad",
  },
  "es/santander": {
    prov: "Cantabria", ccaa: "Cantabria", clima: "oceanico", mar: true,
    entorno: "en la orilla norte de su bahía, abierta al Cantábrico",
    rasgo: "la bahía abierta al norte recibe los frentes de frente, y el verano aquí se mide en días de sol más que en grados",
    matiz: "el verano es fresco y nuboso, y el invierno suave y lluvioso, con poca diferencia entre ambos",
    viento: "la galerna",
  },
  "es/torrelavega": {
    prov: "Cantabria", ccaa: "Cantabria", clima: "oceanico",
    entorno: "en la cuenca del Besaya, en el centro de Cantabria",
    rasgo: "el interior pierde la influencia directa del mar y gana niebla, heladas y amplitud térmica",
    matiz: "las heladas de invierno son más frecuentes que en la costa, y la lluvia se reparte por todo el año",
  },
  "es/camargo": {
    prov: "Cantabria", ccaa: "Cantabria", clima: "oceanico", mar: true,
    entorno: "al fondo de la bahía de Santander, sobre la marisma interior",
    rasgo: "la marisma se llena y se vacía con la marea, y el aire sobre ella no se seca nunca",
    matiz: "llueve en los doce meses, y la niebla de la bahía es casi tan frecuente como la lluvia",
  },
  "es/castro-urdiales": {
    prov: "Cantabria", ccaa: "Cantabria", clima: "oceanico", mar: true,
    entorno: "en la costa oriental de Cantabria, sobre una punta abrigada del oeste",
    rasgo: "la punta de Santa Ana la protege del oeste, y eso le da más horas de sol que a la media de la costa cántabra",
    matiz: "un sur seco de invierno puede subir la temperatura por encima de los veinte grados en pleno enero",
  },
  "es/sama": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico",
    entorno: "en el valle del Nalón, entre los montes de la Asturias central",
    rasgo: "el valle va encajado y estrecho, y en una noche de calma el aire frío se queda en el fondo con todo lo que el valle ha echado al aire durante el día",
    matiz: "esas inversiones se repiten de noviembre a febrero, y son los días en que el aire del valle está peor que el de cualquier punto de la costa",
  },
  "es/corvera-de-asturias": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico",
    entorno: "en la rasa costera del centro de la región, cerca de la ría de Avilés",
    rasgo: "la rasa es una plataforma llana levantada sobre el mar y por ella entra la humedad del Cantábrico sin que nada se interponga en su camino",
    matiz: "noviembre y diciembre son los meses de más agua y julio el más seco, aunque ni en julio pasan muchos días seguidos sin que llueva",
  },
  "es/el-astillero": {
    prov: "Cantabria", ccaa: "Cantabria", clima: "oceanico", mar: true,
    entorno: "en el fondo de la bahía de Santander, al pie de Peña Cabarga",
    rasgo: "el fondo de la bahía queda al abrigo de la mar abierta y el oleaje llega aquí ya roto, de modo que lo que gobierna la orilla es la marea y no la ola",
    matiz: "el viento del sur de los días de invierno baja seco de la montaña y deja las jornadas más cálidas del año fuera del verano",
    viento: "la galerna",
  },
  "es/villaviciosa": {
    prov: "Asturias", ccaa: "Asturias", clima: "oceanico",
    entorno: "en la cabecera de una ría estrecha del centro de la costa asturiana",
    rasgo: "la ría entra varios kilómetros tierra adentro y la marea llega hasta el casco, que está apenas a seis metros sobre el nivel del mar",
    matiz: "la manzana de sidra se recoge entre septiembre y noviembre, y el llagar necesita las noches frescas de octubre para que el mosto arranque despacio",
  },

  // ── Galicia ──────────────────────────────────────────────────────────────────────────────
  "es/vigo": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla sur de su ría, bajo el monte del Castro",
    rasgo: "la ría orientada al suroeste recibe los frentes de lleno, y la ladera del monte multiplica la lluvia que recoge",
    matiz: "el invierno concentra la lluvia y julio es el mes más seco, aunque ningún mes queda a cero",
    viento: "el nordés",
  },
  "es/a-coruna": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en una península del golfo Ártabro, rodeada de mar por tres lados",
    rasgo: "casi rodeada de agua, tiene veranos frescos e inviernos suaves con muy poca diferencia entre los dos",
    matiz: "los días de lluvia superan los ciento treinta al año, repartidos sobre todo entre octubre y marzo",
    viento: "el nordés",
  },
  "es/ourense": {
    prov: "Ourense", ccaa: "Galicia", clima: "oceanico",
    entorno: "en la cuenca del Miño, encajada entre laderas",
    rasgo: "la cuenca cerrada entre laderas es el punto más caluroso de Galicia en verano y uno de los más nebulosos en invierno",
    matiz: "julio y agosto dan máximas de las más altas del noroeste, y el invierno trae niebla persistente",
  },
  "es/santiago-de-compostela": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico",
    entorno: "en las colinas del interior coruñés, de cara a los frentes atlánticos",
    rasgo: "las colinas obligan a los frentes a subir, y aquí se recoge bastante más lluvia que en la costa de al lado",
    matiz: "los totales anuales están entre los más altos de las capitales del país, con máximo en invierno",
    viento: "el nordés",
  },
  "es/lugo": {
    prov: "Lugo", ccaa: "Galicia", clima: "oceanico",
    entorno: "sobre una terraza del Miño, en el interior montañoso de Galicia",
    rasgo: "el interior montañoso le da inviernos más fríos y heladas más frecuentes que cualquier punto de la costa gallega",
    matiz: "las heladas son frecuentes de noviembre a marzo, y la lluvia se reparte sin mes seco",
  },
  "es/pontevedra": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "al fondo de su ría, donde el Lérez se abre al mar",
    rasgo: "al fondo de la ría el aire queda resguardado, y las temperaturas son algo más altas que en la bocana",
    matiz: "el invierno es la estación lluviosa, y el verano templado y algo más seco sin llegar nunca a vacío",
    viento: "el nordés",
  },
  "es/ferrol": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "al norte del golfo Ártabro, en una ría que el mar abierto remata",
    rasgo: "la ría larga y estrecha encierra la humedad, y la niebla de verano entra desde el mar abierto con el viento del nordeste",
    matiz: "llueve en todos los meses, y los días de niebla se concentran en el verano",
    viento: "el nordés",
  },
  "es/arteixo": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true, viento: "el nordés",
    entorno: "en la costa al oeste del golfo Ártabro, abierta al Atlántico",
    rasgo: "la costa mira al noroeste y recibe los frentes antes que la ría que tiene al lado",
    matiz: "llueve en todos los meses, y el viento del noroeste sopla con fuerza buena parte del invierno",
  },
  "es/cambre": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el valle del Mero, a las puertas de la ría de O Burgo",
    rasgo: "a unos kilómetros del mar, el valle guarda el frío de la noche y amanece con niebla cuando la costa está despejada",
    matiz: "el Mero alimenta el embalse de Cecebre, y su nivel sigue a las lluvias del invierno con semanas de retraso",
  },
  "es/cangas-do-morrazo": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true, viento: "el nordés",
    entorno: "en la península do Morrazo, sobre la orilla norte de la ría de Vigo",
    rasgo: "la ría abrigada por las Cíes rebaja el oleaje y también el viento, y el verano aquí es más seco que en el interior gallego",
    matiz: "las bateas de la ría viven de la temperatura del agua, que sube con el sol de agosto y baja de golpe cuando el nordés mueve el afloramiento",
  },
  "es/carballo": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el valle del Anllóns, a pocos kilómetros de la Costa da Morte",
    rasgo: "el valle recibe los frentes del Atlántico sin barrera que los frene, y el agua del año se cuenta aquí entre las más altas de Galicia",
    matiz: "la villa creció alrededor de sus aguas termales, cuyo caudal no responde al tiempo del día sino a las lluvias de meses atrás",
  },
  "es/culleredo": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el fondo de la ría de O Burgo, al sur de A Coruña",
    rasgo: "el fondo de la ría embalsa el aire frío de la noche, y la niebla de madrugada es aquí más frecuente que en la ciudad",
    matiz: "el aeropuerto de Alvedro queda en el municipio, sobre una loma donde la visibilidad cambia antes que abajo junto al agua",
  },
  "es/marin": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla sur de la ría de Pontevedra, al pie del Morrazo",
    rasgo: "la ría se abre al oeste y recibe los frentes de lleno, pero el relieve del Morrazo le quita el viento del sur",
    matiz: "la ría concentra niebla en verano cuando el agua está más fría que el aire, y julio es el mes en que más ocurre",
  },
  "es/naron": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla norte de la ría de Ferrol, pegada a la ciudad",
    rasgo: "la ría entra tierra adentro por un paso muy estrecho, y ese paso le quita al oleaje casi todo antes de llegar aquí",
    matiz: "el verano se mide aquí en horas de sol y no en grados: julio apenas pasa de los veintidós de máxima media",
  },
  "es/oleiros": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la costa al este de A Coruña, entre la ría de O Burgo y el mar abierto",
    rasgo: "el término mira a dos aguas, la ría abrigada y el mar abierto, y el viento no sopla igual en las dos orillas",
    matiz: "la temperatura del mar se mueve menos de seis grados entre febrero y septiembre, y toda la costa vive de esa inercia",
  },
  "es/ponteareas": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el valle del Tea, cerca de su encuentro con el Miño",
    rasgo: "el valle queda abrigado del mar por los montes de la costa, y eso le da veranos más calurosos que el resto de Galicia",
    matiz: "el albariño del Condado madura con ese calor de agosto, que a cuarenta kilómetros de la costa ya es otro clima",
  },
  "es/redondela": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en el fondo de la ría de Vigo, sobre la ensenada de San Simón",
    rasgo: "la ensenada es somera y casi cerrada, y su agua se calienta en verano bastante más que la del centro de la ría",
    matiz: "el fondo de la ría recoge la niebla de madrugada cuando el aire que baja de tierra se encuentra con esa agua templada",
  },
  "es/boiro": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla norte de la ría de Arousa, bajo la sierra del Barbanza",
    rasgo: "la sierra de detrás sube a seiscientos metros en pocos kilómetros, y la ladera recoge bastante más agua que la orilla donde está el pueblo",
    matiz: "el marisqueo a pie se organiza por la marea y no por el reloj, de modo que la jornada se adelanta cada día unos cincuenta minutos",
  },
  "es/gondomar": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el fondo del Val Miñor, al pie de la sierra del Galiñeiro",
    rasgo: "el valle está cerrado por la sierra y abierto al mar solo por un extremo, y el aire frío que baja de noche se acumula justo donde está el pueblo",
    matiz: "aquí hiela varias noches cada invierno, mientras la playa que tiene a ocho kilómetros no llega a conocer la escarcha",
  },
  "es/monforte-de-lemos": {
    prov: "Lugo", ccaa: "Galicia", clima: "oceanico",
    entorno: "en la hoya de Lemos, a las puertas de los cañones del Sil",
    rasgo: "la hoya queda cerrada por sierras y a trescientos metros, y eso le da un verano más caluroso que cualquier punto de la costa gallega",
    matiz: "la viña de los cañones de al lado se planta en bancales de pendiente imposible, porque esa inclinación es la que le da el sol que aquí no se regala",
  },
  "es/nigran": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en el Val Miñor, entre el monte Ferro y una playa abierta al Atlántico",
    rasgo: "el monte parte la costa en dos ensenadas que miran a puntos distintos, de modo que un mismo día la una está en calma y la otra revuelta",
    matiz: "la camelia florece aquí entre diciembre y marzo, en pleno invierno, porque en esta orilla la helada es tan rara que no llega a pararla",
  },
  "es/sada": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla sur de la ría de Betanzos, al este de la capital coruñesa",
    rasgo: "la orilla tiene el mar delante y el abrigo de la ría a la vez, de modo que ve el agua sin recibir su oleaje",
    matiz: "el mes más cálido no llega a los veinticuatro grados de máxima media, y fue esa suavidad la que llenó la orilla de casas de veraneo hace un siglo",
  },
  "es/sanxenxo": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la punta del Salnés, con la costa mirando al mediodía",
    rasgo: "esta orilla mira al sur y no al oeste como el resto de la costa gallega, y eso le da unas horas de sol que sus vecinas no tienen",
    matiz: "el padrón de verano multiplica por varias veces el de invierno, y con él se multiplica el consumo de agua en los meses en que menos llueve",
  },
  "es/teo": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico",
    entorno: "en la vertiente que baja de Santiago hacia el valle del Ulla",
    rasgo: "el término cae desde los trescientos metros hasta el río, y los frentes que descargan sobre la ciudad de arriba llegan aquí ya aligerados",
    matiz: "el camino de Santiago cruza el término y su mes de más tránsito es agosto, el único en el que la lluvia concede una tregua de semanas",
  },
  "es/tui": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico",
    entorno: "sobre un cerro en la orilla del Miño, frente a Portugal",
    rasgo: "el casco se levanta en un cerro sobre el río, y en las mañanas de invierno la niebla llena el valle y deja la catedral asomando por encima",
    matiz: "la lamprea se pesca en el río de febrero a abril, cuando sube a desovar, y la captura depende del caudal mucho más que de la temperatura",
  },
  "es/viveiro": {
    prov: "Lugo", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "al fondo de la ría del Landro, en la costa norte de Lugo",
    rasgo: "la ría se abre al norte y recibe de lleno la mar del Cantábrico, mientras el valle de detrás guarda el aire húmedo que entra con ella",
    matiz: "en ese valle crece el eucalipto más alto de Europa, y lo sostiene un suelo que no llega a secarse en ningún mes del año",
  },
  // ── LA MISMA CLASE QUE `rosas`: EL SLUG `ribeira` NO ES LA VILLA DEL BARBANZA ─────────────
  //
  // Esta ficha nació con la clave `es/ribeira` y describe la villa de A Coruña. La página de ese
  // slug no es esa villa. Medido el 08.10.2026, las dos con 200, autocanónicas y sin noindex:
  //
  //     /es/weather/spain/ribeira                 42,738 N / 8,441 O   admin2 PO → PONTEVEDRA
  //     /es/weather/spain/santa-uxia-de-ribeira   42,553 N / 8,991 O   la villa del Barbanza
  //
  // Son cincuenta kilómetros de diferencia y dos provincias. El slug `ribeira` lo sostiene una
  // aldea pontevedresa a la que GeoNames atribuye 27 518 habitantes — la población del MUNICIPIO
  // coruñés, asignada a un homónimo. Esa cifra prestada es además lo único que mantiene su página
  // sobre el suelo del índice.
  //
  // La villa de verdad se sirve en `santa-uxia-de-ribeira`, que es su nombre oficial en gallego,
  // y ahí va la ficha. `ribeira` se queda sin ninguna: describir el Barbanza en una aldea del
  // interior de Pontevedra es el error que esta campaña vino a corregir, no a repetir.
  //
  // CÓMO SE ENCONTRÓ, PORQUE EL MÉTODO IMPORTA MÁS QUE EL CASO: cada una de las 415 fichas se
  // comparó con el código de provincia de la fila que SOSTIENE su slug en el volcado, con la
  // correspondencia código → provincia sacada de la propia tabla por mayoría. De 415, una sola
  // discrepancia. La ratchet de slugs ambiguos no lo habría visto nunca: `ES/ribeira` no es
  // ambiguo, porque una sola fila no sombreada lo sostiene.
  "es/santa-uxia-de-ribeira": {
    prov: "A Coruña", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la punta de la península do Barbanza, a la entrada de la ría de Arousa",
    rasgo: "la península termina en un cabo bajo, y la niebla que entra del Atlántico lo cubre cuando el interior está despejado",
    matiz: "el puerto es uno de los mayores de Europa en pesca fresca, y las salidas se deciden por el estado del mar antes que por la lluvia",
  },
  "es/vilagarcia-de-arousa": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla este de la ría de Arousa, al abrigo de la isla de Cortegada",
    rasgo: "la isla y los bajos de delante rompen el oleaje, y la ría queda aquí tan quieta que parece un lago",
    matiz: "el agua dulce que entra por el Ulla baja la salinidad de la ría tras cada semana de lluvia, y el molusco lo nota antes que nadie",
  },
  "es/a-estrada": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el escalón entre las rías y la montaña, a unos trescientos metros",
    rasgo: "los frentes llegan habiendo subido ya una vez sobre los montes de la costa y vuelven a subir aquí, que es lo que reparte el agua en tantos días y tan pocos litros de golpe",
    matiz: "el municipio reúne más de cincuenta parroquias repartidas por valles distintos, y la helada de una madrugada clara no alcanza a todas por igual",
  },
  "es/lalin": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico",
    entorno: "en el centro geográfico de Galicia, a unos quinientos cincuenta metros",
    rasgo: "a esta altura y lejos del mar el invierno gallego cambia de carácter: aquí hiela de verdad y nieva algún día, a una hora de una costa que no conoce ninguna de las dos",
    matiz: "la matanza se hacía en diciembre porque el frío era la única nevera que había, y la feria del cocido quedó en febrero por esa misma razón",
  },
  "es/moana": {
    prov: "Pontevedra", ccaa: "Galicia", clima: "oceanico", mar: true,
    entorno: "en la orilla norte de la ría de Vigo, en la península del Morrazo",
    rasgo: "las Cíes cierran la boca de la ría por el oeste y rompen la mar de fondo, de modo que dentro el agua queda mansa casi todo el año",
    matiz: "la niebla de mar entra en la ría sobre todo en los meses de verano, cuando el agua está más fría que el aire que llega de tierra",
    viento: "el nordés",
  },

  // ── Castilla y León ──────────────────────────────────────────────────────────────────────
  "es/valladolid": {
    prov: "Valladolid", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la confluencia del Pisuerga y el Esgueva, en el centro de la cuenca del Duero",
    rasgo: "el centro de la cuenca está lejos de todo mar, y las nieblas de invierno pueden no levantar en días",
    matiz: "el verano es corto y seco, las tormentas de mayo son las más fuertes del año, y a partir de septiembre todo cae de golpe",
  },
  "es/burgos": {
    prov: "Burgos", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la cabecera del Arlanzón, a más de ochocientos metros",
    rasgo: "a esta altura el invierno es largo y las heladas pasan de cien noches al año",
    matiz: "el invierno es largo y frío, y la lluvia se reparte con máximo en primavera y otoño",
  },
  "es/leon": {
    prov: "León", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la confluencia del Bernesga y el Torío, al pie de la cordillera Cantábrica",
    rasgo: "la cordillera tan cerca frena los frentes, pero deja caer nieve en la ciudad varios días cada invierno",
    matiz: "la nieve cae varios días cada invierno, y mayo y octubre reparten el agua del año",
  },
  "es/palencia": {
    prov: "Palencia", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la margen izquierda del Carrión, en el centro de Tierra de Campos",
    rasgo: "la llanura cerealista no ofrece abrigo, y el viento del norte la cruza sin encontrar relieve",
    matiz: "las heladas pasan de ochenta noches al año, y el verano es seco y de tardes calurosas",
  },
  "es/ponferrada": {
    prov: "León", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la hoya del Bierzo, cerrada por montañas a todo alrededor",
    rasgo: "la hoya cerrada por montes tiene inviernos más suaves y veranos más calurosos que la meseta de al lado",
    matiz: "el invierno es más suave que en la meseta y el verano más caluroso, con la lluvia en primavera y otoño",
  },
  "es/zamora": {
    prov: "Zamora", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "sobre un peñasco que el Duero bordea, en el oeste de la cuenca",
    rasgo: "el río abre un hueco en la penillanura y por él entra el aire atlántico que suaviza algo el invierno",
    matiz: "el verano es seco y caluroso, y la lluvia llega entre octubre y mayo con máximos cortos",
  },
  "es/avila": {
    prov: "Ávila", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "sobre una loma amurallada, a más de mil cien metros",
    rasgo: "es la capital de provincia más alta del país, y eso marca cada estación del año",
    matiz: "la altitud alarga el invierno hasta abril, con heladas de noviembre a mayo, y deja un verano corto en el que las noches siguen siendo frescas incluso en agosto",
  },
  "es/soria": {
    prov: "Soria", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "sobre una loma junto al Duero, a más de mil metros",
    rasgo: "es la capital de provincia más fría del país, y la altitud pesa aquí más que la latitud",
    matiz: "las heladas pasan de cien noches al año y aún alcanzan mayo, mientras el verano se queda corto",
  },
  "es/segovia": {
    prov: "Segovia", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "al pie del Guadarrama, sobre un espolón entre dos arroyos",
    rasgo: "la sierra de al lado le quita lluvia y le añade frío, con heladas posibles hasta bien entrada la primavera",
    matiz: "las heladas se extienden de noviembre a abril, y mayo suele ser el mes de más tormentas",
  },
  "es/aranda-de-duero": {
    prov: "Burgos", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la ribera del Duero, en el sur de la provincia burgalesa",
    rasgo: "el valle queda por debajo del páramo y recoge de noche el aire frío que baja de él",
    matiz: "las heladas pasan de ochenta noches al año y aún alcanzan mayo, con un verano corto y seco",
  },
  "es/miranda-de-ebro": {
    prov: "Burgos", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado", viento: "el cierzo",
    entorno: "en el desfiladero por donde el Ebro atraviesa los Montes Obarenes",
    rasgo: "el desfiladero es la puerta entre el Cantábrico y el valle del Ebro, y por ella pasa el aire húmedo que el valle no suele ver",
    matiz: "la niebla del Ebro se queda en el fondo del valle en diciembre y enero, y esos días el sol se ve antes desde los montes que desde la ciudad",
  },
  "es/san-andres-del-rabanedo": {
    prov: "León", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Bernesga, al oeste de León",
    rasgo: "el aire del noroeste llega ya seco, después de dejar la lluvia en la cordillera, y por eso el cielo se abre antes que en Asturias",
    matiz: "el invierno deja más de ochenta noches de helada, y la nieve cuaja varias veces entre diciembre y marzo",
  },
  "es/laguna-de-duero": {
    prov: "Valladolid", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la orilla izquierda del Duero, al sur de la capital vallisoletana",
    rasgo: "tiene al lado una laguna que es un antiguo brazo del río, y esa lámina de agua junto al pinar mantiene la humedad más alta que en el páramo de encima",
    matiz: "el pinar de al lado se resinaba hasta mediados del siglo pasado, y la resina solo fluye en los meses de calor, de mayo a septiembre",
  },
  "es/medina-del-campo": {
    prov: "Valladolid", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en la Tierra de Medina, sobre el páramo al sur del Duero",
    rasgo: "el llano se levanta por encima de los setecientos metros y no tiene nada que corte el aire, y entre la madrugada y la tarde de agosto caben más de veinte grados",
    matiz: "el verdejo se vendimia de noche, en septiembre, porque la uva tiene que llegar a la bodega con el frescor de la madrugada y no con el calor del día",
  },
  "es/benavente": {
    prov: "Zamora", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en el norte de la provincia, donde el Órbigo entrega sus aguas al Esla",
    rasgo: "varios valles se juntan en este punto y por todos ellos baja de noche el aire frío hacia la vega, que amanece bastante más fría que el páramo de encima",
    matiz: "las heladas se cuentan desde octubre hasta bien entrado abril, y quedan apenas dos meses del año sin riesgo de que el termómetro baje de cero",
  },
  "es/villaquilambre": {
    prov: "León", ccaa: "Castilla y León", clima: "mediterraneo-continentalizado",
    entorno: "en el valle del Torío, inmediatamente al norte de la capital leonesa",
    rasgo: "a casi novecientos metros y con la cordillera Cantábrica a la vista, el invierno es largo y las mínimas bajan más que en la meseta del sur",
    matiz: "el deshielo de la montaña llena el río en abril y en mayo, y es entonces, y no en pleno invierno, cuando lleva más agua",
  },

  // ── Castilla-La Mancha ───────────────────────────────────────────────────────────────────
  "es/albacete": {
    prov: "Albacete", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el llano de la Mancha oriental, a casi setecientos metros",
    rasgo: "el llano a esta altura junta calor extremo en verano con heladas duras en invierno, sin nada que lo module",
    matiz: "enero deja heladas duras y julio máximas muy altas, con la lluvia concentrada en mayo y octubre",
    viento: "el solano",
  },
  "es/guadalajara": {
    prov: "Guadalajara", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Henares, donde la Alcarria se asoma al valle",
    rasgo: "la ciudad está en el borde entre la vega y la altiplanicie, y las dos no marcan lo mismo a la misma hora",
    matiz: "el verano es seco de junio a septiembre, y la lluvia se reparte entre primavera y otoño",
  },
  "es/talavera-de-la-reina": {
    prov: "Toledo", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Tajo, en el extremo occidental de la provincia toledana",
    rasgo: "el valle abre paso al aire atlántico, y el invierno es algo más suave que en el centro de la meseta",
    matiz: "las tormentas de mayo son la única agua del semestre cálido, y de julio a septiembre el río baja en mínimos",
  },
  "es/toledo": {
    prov: "Toledo", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "sobre un cerro que el Tajo rodea por tres lados",
    rasgo: "el meandro encajado deja la ciudad vieja por encima del aire frío que se queda en el fondo del cauce",
    matiz: "de junio a septiembre casi no llueve, y las máximas de julio están entre las más altas del interior",
  },
  "es/ciudad-real": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el llano de la Mancha occidental, entre el Guadiana y el Jabalón",
    rasgo: "el llano no tiene relieve que frene nada, y el contraste entre el día y la noche es grande todo el año",
    matiz: "el verano es largo y seco, y la lluvia llega en primavera y otoño con totales modestos",
    viento: "el solano",
  },
  "es/cuenca": {
    prov: "Cuenca", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "sobre la hoz donde se juntan el Júcar y el Huécar",
    rasgo: "las dos hoces encajonan la ciudad y dan calles al sol y calles a la sombra con varios grados de diferencia",
    matiz: "la altitud deja heladas frecuentes de noviembre a marzo, mayo es el mes de más tormentas de tarde, y julio y agosto apenas suman agua entre los dos",
  },
  "es/puertollano": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el valle de Alcudia, al sur de la Mancha",
    rasgo: "el valle cerrado al sur retiene el aire frío del amanecer y suma calor a las tardes de julio",
    matiz: "el verano es seco y caluroso de junio a septiembre, el agua del año cae entre octubre y mayo, y las heladas de enero son frecuentes en el fondo del valle",
  },
  "es/alcazar-de-san-juan": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el centro del llano manchego, junto a las lagunas de la Mancha Húmeda",
    rasgo: "las lagunas de al lado son someras y estacionales, y en verano se secan hasta desaparecer",
    matiz: "de junio a septiembre la evaporación se lleva mucho más de lo que cae, y el balance solo se recupera en invierno",
  },
  "es/almansa": {
    prov: "Albacete", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en un corredor entre sierras, a casi setecientos metros",
    rasgo: "el corredor une la meseta con el Levante y canaliza el viento casi siempre en la misma dirección",
    matiz: "enero hiela con frecuencia y julio pasa de los treinta y cinco grados, con la lluvia en mayo y octubre",
  },
  "es/azuqueca-de-henares": {
    prov: "Guadalajara", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en la vega del Henares, ya en tierra de la Alcarria",
    rasgo: "el fondo de la vega acumula el aire frío de la noche, y la ciudad amanece por debajo del páramo que la domina",
    matiz: "las heladas son frecuentes de noviembre a marzo, y el verano es seco y de tardes calurosas",
  },
  "es/hellin": {
    prov: "Albacete", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el sureste de la provincia de Albacete, donde el Mundo baja hacia el Segura",
    rasgo: "la comarca hace de bisagra entre la meseta y el sureste: la altura le da inviernos manchegos y la cercanía a Murcia, veranos de levante",
    matiz: "el esparto y el olivo aguantan aquí un verano en el que cuatro meses seguidos apenas suman diez milímetros",
  },
  "es/tomelloso": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el centro de La Mancha, sobre una llanura de viñedo sin un cerro a la vista",
    rasgo: "la llanura no tiene nada que modere el día, y entre la madrugada y la tarde de julio hay veinte grados de diferencia",
    matiz: "el viñedo manchego vive con menos de cuatrocientos milímetros, y la cepa resiste porque la raíz busca el agua a varios metros",
  },
  "es/valdepenas": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el sur de La Mancha, a la entrada del paso de Despeñaperros",
    rasgo: "el paso al sur es la única salida del aire de la meseta hacia Andalucía, y con viento del norte la diferencia entre los dos lados es de varios grados",
    matiz: "la viña de aquí se poda contando con heladas hasta abril, un riesgo que a cien kilómetros al sur ya no existe",
  },
  "es/villarrobledo": {
    prov: "Albacete", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el llano manchego, en el noroeste de la provincia de Albacete",
    rasgo: "el llano a setecientos metros junta la sequedad de La Mancha con las heladas de la meseta, y la primavera llega aquí con retraso",
    matiz: "el acuífero de debajo sostiene el regadío, y su nivel responde a la lluvia de varios años y no a la de una temporada",
  },
  "es/illescas": {
    prov: "Toledo", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el centro de La Sagra, entre la capital madrileña y Toledo",
    rasgo: "la comarca es un llano de arcilla sin un río que la cruce, de modo que lo que cae se queda en charcas y en pozos y no se va por ningún cauce",
    matiz: "el año ronda los cuatrocientos litros y los reparte entre el otoño y la primavera, con un verano que se cuenta en tormentas y no en días de lluvia",
  },
  "es/sesena": {
    prov: "Toledo", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "sobre las cuestas de yeso que caen al Jarama, en el borde norte de Toledo",
    rasgo: "aquí el valle toca las cotas más bajas de toda la cuenca, y esos ciento cincuenta metros de menos que el páramo se pagan en grados cada tarde de julio",
    matiz: "el barrio nuevo se levantó de golpe sobre el yeso y no tiene un árbol crecido, de modo que la tarde de agosto no encuentra una sombra en la que caer",
  },
  "es/daimiel": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en la llanura manchega, donde el Cigüela se junta con el Guadiana",
    rasgo: "los dos ríos que se encuentran aquí no se parecen en nada: uno traía agua dulce todo el año y el otro se seca en verano y llega salino",
    matiz: "la rosa del azafrán se recoge al amanecer entre la segunda mitad de octubre y los primeros días de noviembre, y una lluvia en esos días estropea la flor",
  },
  "es/manzanares": {
    prov: "Ciudad Real", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el centro de La Mancha, sobre el llano que el Azuer atraviesa",
    rasgo: "el llano manchego está a seiscientos metros y lejos del mar por los cuatro lados, de modo que el verano abrasa y el invierno hiela sin término medio",
    matiz: "la vendimia empieza a finales de agosto con la uva blanca y acaba en octubre con la tinta, sobre la mayor extensión de viña del país",
  },
  "es/ocana": {
    prov: "Toledo", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "sobre la mesa que se levanta al sur de la vega del Tajo, por encima de los setecientos metros",
    rasgo: "la mesa acaba en un escalón brusco sobre la vega, y el aire frío que se forma arriba se desploma de noche hacia el fondo del río",
    matiz: "el olivar y la viña del páramo se recogen en octubre y noviembre, cuando la mesa ya ha tenido su primera helada del año",
  },
  "es/tarancon": {
    prov: "Cuenca", ccaa: "Castilla-La Mancha", clima: "mediterraneo-continentalizado",
    entorno: "en el borde de la Alcarria conquense, sobre el valle del Riánsares",
    rasgo: "aquí termina el páramo de la Alcarria y empieza la llanura manchega, y el escalón entre los dos se nota en el viento antes que en el termómetro",
    matiz: "la vendimia de la comarca se hace en septiembre, y la viña aguanta aquí porque la última helada llega antes de que la yema haya brotado",
  },

  // ── Extremadura ──────────────────────────────────────────────────────────────────────────
  "es/badajoz": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en la vega del Guadiana, junto a la frontera portuguesa",
    rasgo: "la vega abierta al oeste recibe el aire atlántico, y con él llega la mayor parte de la lluvia del año",
    matiz: "julio y agosto dejan varios días al año por encima de los cuarenta grados, y el agua llega con los frentes del oeste",
    viento: "el ábrego",
  },
  "es/caceres": {
    prov: "Cáceres", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en una penillanura entre el Tajo y el Guadiana, a cuatrocientos metros",
    rasgo: "la penillanura está algo más alta que las vegas de alrededor, y eso rebaja sus noches de verano",
    matiz: "el verano se alarga sin una gota desde junio hasta bien entrado septiembre, y el agua vuelve con los frentes de otoño",
    viento: "el ábrego",
  },
  "es/merida": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en la vega del Guadiana, en el centro de la llanura extremeña",
    rasgo: "el centro de la llanura queda lejos de cualquier relieve, y el verano aquí es de los más largos de la península",
    matiz: "el verano se alarga de junio a septiembre sin apenas lluvia, y el invierno reparte el agua del año",
    viento: "el ábrego",
  },
  "es/almendralejo": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo", viento: "el ábrego",
    entorno: "en la llanura de Tierra de Barros, entre viñedos",
    rasgo: "el suelo arcilloso retiene el agua del invierno y la devuelve al viñedo en primavera",
    matiz: "la vendimia cae en septiembre, justo antes de que vuelvan los frentes del oeste, y es el invierno el que llena el suelo",
  },
  "es/don-benito": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en las Vegas Altas del Guadiana, sobre una llanura de regadío",
    rasgo: "la llanura de regadío fabrica su propio aire: el agua de los canales sube la humedad del verano y rebaja la punta de la tarde",
    matiz: "el tomate y el arroz de las vegas se riegan en lo más seco del año, cuando de junio a septiembre casi no cae nada",
  },
  "es/plasencia": {
    prov: "Cáceres", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "a la entrada del valle del Jerte, sobre un meandro del río",
    rasgo: "el valle hace de corredor entre la sierra y la llanura extremeña, y por él baja de noche el aire frío de arriba",
    matiz: "la dehesa de alrededor aguanta cuatro meses sin lluvia porque la encina llega con la raíz adonde el verano ya no seca",
  },
  "es/villanueva-de-la-serena": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en las Vegas del Guadiana, en la confluencia con el Zújar",
    rasgo: "dos ríos se juntan en el término y su vega conjunta es llana y ancha, sin un accidente que corte el viento",
    matiz: "el regadío mantiene el campo verde en pleno agosto, cuando el secano de alrededor está completamente seco",
  },
  "es/montijo": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en las vegas bajas del Guadiana, sobre el llano del gran regadío",
    rasgo: "la presa de aguas arriba reparte el agua por un llano sin pendiente, y es ese reparto, y no el río por sí solo, lo que define la vega entera",
    matiz: "el tomate de industria se recoge de julio a septiembre y el arroz en octubre, dos campañas que llenan el verano y el otoño de la comarca",
  },
  "es/navalmoral-de-la-mata": {
    prov: "Cáceres", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en el Campo Arañuelo, entre la vega del Tajo y el pie de Gredos",
    rasgo: "el llano queda encajado entre la sierra al norte y el río al sur, y en verano el aire caliente del valle se estanca sobre él sin renovarse",
    matiz: "el tabaco de la comarca se corta hoja a hoja de julio a septiembre y se cura colgado al aire, y una semana húmeda lo echa a perder",
  },
  "es/zafra": {
    prov: "Badajoz", ccaa: "Extremadura", clima: "mediterraneo",
    entorno: "en el sur de la provincia, en el paso entre la Tierra de Barros y la sierra",
    rasgo: "el corredor que une la meseta con el valle del Guadalquivir pasa por aquí, y por él circula el aire entre dos cuencas que no se parecen en nada",
    matiz: "la feria del ganado de principios de octubre coincide con el momento en que la dehesa vuelve a tener hierba después del verano",
  },

  // ── Illes Balears ────────────────────────────────────────────────────────────────────────
  "es/palma": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "al fondo de su bahía, en el suroeste de Mallorca, bajo la serra de Tramuntana",
    rasgo: "la sierra cierra la isla por el norte y deja la bahía a resguardo de los frentes de invierno",
    matiz: "octubre es el mes más lluvioso y julio el más seco, y el agua del mar sigue templada en noviembre",
  },
  "es/calvia": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el suroeste de Mallorca, entre la Tramuntana y una costa de calas",
    rasgo: "la costa de calas y la montaña de detrás generan brisas locales que cambian de dirección a lo largo del día",
    matiz: "la lluvia es de otoño e invierno, y el verano queda prácticamente seco",
  },
  "es/ibiza": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el sureste de su isla, sobre un puerto natural",
    rasgo: "el mar rodea la isla por completo y recorta tanto el frío del invierno como la punta del verano",
    matiz: "el otoño concentra el agua del año, y el invierno es de los más suaves del Mediterráneo español",
  },
  // Igual que Ronda: por debajo del suelo del inventario, dentro por tener ya retrato.
  "es/mao": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "al fondo de un puerto natural muy largo, en el extremo oriental de Menorca",
    rasgo: "el puerto largo y la falta de relieve dejan este extremo de la isla expuesto al viento del norte de lleno",
    matiz: "octubre y noviembre son los meses de más lluvia, y los días de viento fuerte se cuentan por decenas",
    viento: "la tramuntana",
  },
  "es/ciutadella": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true, viento: "la tramontana",
    entorno: "en el extremo occidental de Menorca, al fondo de un puerto natural estrecho",
    rasgo: "la isla no tiene relieve que frene el viento, y la tramontana la cruza de lado a lado durante días seguidos",
    matiz: "la rissaga puede vaciar y llenar el puerto en minutos cuando una onda de presión cruza el canal",
  },
  "es/inca": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo",
    entorno: "en el centro de Mallorca, al pie de la Serra de Tramuntana",
    rasgo: "el centro de la isla no tiene la brisa de la costa, y por eso el mediodía de julio sube aquí más que en Palma",
    matiz: "la Serra descarga la lluvia en su cara norte, y lo que llega al llano es la mitad de lo que cae en la sierra",
  },
  "es/llucmajor": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el llano del Migjorn de Mallorca, con la costa de s'Arenal al sur",
    rasgo: "el llano del sur es seco y pedregoso, y el agua se va por la roca en lugar de quedarse en la superficie",
    matiz: "el término vive del agua de lluvia del invierno, y un otoño sin frentes se nota en los pozos hasta el verano siguiente",
  },
  "es/manacor": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo",
    entorno: "en el llano del levante mallorquín, a unos kilómetros de la costa",
    rasgo: "el interior del levante pierde la brisa de la costa a partir del mediodía, y es donde la isla registra sus máximas",
    matiz: "las cuevas del término mantienen la misma temperatura los doce meses, un recordatorio de lo que la roca hace con el calor",
  },
  "es/marratxi": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo",
    entorno: "en el llano entre Palma y la Serra, a las puertas de la bahía",
    rasgo: "el llano queda abierto a la bahía por el sur y a la Serra por el norte, y el viento del día cambia de uno a otro al caer la tarde",
    matiz: "en julio y agosto la humedad de la noche pasa del ochenta por ciento, y eso pesa en la sensación más que los grados del termómetro",
  },
  "es/sant-antoni-de-portmany": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en la bahía del oeste de Ibiza, abierta al poniente",
    rasgo: "la bahía mira al oeste, de modo que el sol se pone sobre el agua y el calor de la tarde dura aquí más que en la costa este",
    matiz: "la isla recibe menos de cuatrocientos milímetros al año y casi todos entre octubre y febrero, así que el verano no cuenta",
  },
  // ── Y EL TERCERO: `sant-josep` ES UN BARRIO DE L'HOSPITALET ───────────────────────────────
  //
  // Este caso se escapó a la comprobación de provincias, y la razón es instructiva: `sant-josep`
  // es la ÚNICA de las 415 claves que ya no tiene fila en el volcado de hoy, de modo que la
  // comprobación no tenía con qué compararla y la dejó pasar. «Sin fila» no es un indulto: es
  // justamente el motivo para ir a mirar la página. Medida el 08.10.2026, con 200, autocanónica
  // y sin noindex:
  //
  //     /es/weather/spain/sant-josep                 41,364 N / 2,111 E   → L'HOSPITALET
  //     /es/weather/spain/sant-josep-de-sa-talaia    38,922 N / 1,294 E   → Ibiza
  //
  // El barrio de Sant Josep de L'Hospitalet de Llobregat está a seiscientos kilómetros de sa
  // Talaia. La ficha hablaba de las salinas de Ibiza y del aeropuerto de es Codolar en las
  // veintiuna vistas de un barrio del área de Barcelona.
  //
  // La ficha se muda al slug que sí sirve el municipio ibicenco. El barrio se queda sin ella,
  // como el resto de los distritos. Que la producción siga sirviendo `sant-josep` con una carga
  // de datos anterior a la de hoy no cambia nada aquí: lo que decide es la página servida, y la
  // servida es L'Hospitalet.
  "es/sant-josep-de-sa-talaia": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el suroeste de Ibiza, bajo la cumbre de sa Talaia",
    rasgo: "el término reúne la cumbre de la isla y sus salinas, y entre los dos extremos cambian tanto el viento como la humedad",
    matiz: "el aeropuerto queda en el llano del sur, donde el viento es más constante y la niebla prácticamente no existe",
  },
  "es/santa-eularia-des-riu": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en la costa este de Ibiza, junto al único río de las Baleares",
    rasgo: "ese río apenas lleva agua, y su cauce es la prueba de que en la isla la lluvia viene en golpes y no en temporadas",
    matiz: "la costa este queda al abrigo del poniente, y sus calas son las primeras en calmarse cuando el viento rola",
  },
  "es/alcudia": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el istmo entre dos bahías, junto al humedal de s'Albufera",
    rasgo: "el término reúne dos bahías que miran a puntos opuestos, de modo que el viento que levanta mar en una deja la otra plana el mismo día",
    matiz: "el humedal de al lado se desecó en el siglo XIX para plantar arroz y hoy vuelve a inundarse en invierno, y esa lámina decide la niebla de la bahía",
  },
  "es/felanitx": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo",
    entorno: "en el llano del sureste de Mallorca, al pie del puig de Sant Salvador",
    rasgo: "el cerro aislado del santuario es el único relieve de un llano muy abierto, y las tormentas de otoño se forman justo encima de él antes de bajar",
    matiz: "la vendimia del llano arranca ya en agosto, y el albaricoque, que es el otro cultivo de la comarca, se recoge en el mes de junio",
  },
  "es/pollenca": {
    prov: "Illes Balears", ccaa: "Illes Balears", clima: "mediterraneo", mar: true,
    entorno: "en el extremo norte de Mallorca, entre la Serra de Tramuntana y dos bahías",
    rasgo: "la sierra que arranca justo detrás obliga a subir al aire que llega del norte, y es la razón de que este rincón recoja mucha más lluvia que el llano de la isla",
    matiz: "el otoño es con mucha diferencia la estación más lluviosa y el verano pasa casi en blanco, con la punta de agua en el mes de octubre",
    viento: "la tramuntana",
  },

  // ── Canarias ─────────────────────────────────────────────────────────────────────────────
  "es/las-palmas-de-gran-canaria": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en el istmo que une La Isleta a Gran Canaria, abierta al nordeste",
    rasgo: "el istmo da dos orillas con viento distinto, y el mar mantiene la temperatura en un margen muy corto todo el año",
    matiz: "la poca lluvia cae entre noviembre y marzo, y la diferencia entre el mes más cálido y el más frío apenas llega a siete grados",
    viento: "los alisios",
  },
  "es/santa-cruz-de-tenerife": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "al pie del macizo de Anaga, en la vertiente de sotavento de Tenerife",
    rasgo: "a sotavento del macizo el aire baja seco y recalentado, y aquí se marcan las máximas más altas de la isla",
    matiz: "de junio a septiembre casi no llueve, y el invierno reparte la escasa agua del año",
    viento: "los alisios",
  },
  "es/la-laguna": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en la meseta de Aguere, a más de quinientos metros, en la cara de barlovento",
    rasgo: "a esta altura y de cara al alisio, la ciudad vive dentro del mar de nubes buena parte del año",
    matiz: "la humedad del alisio sostiene el verdor todo el año, y el invierno es fresco y con frecuencia cubierto",
    viento: "los alisios",
  },
  "es/telde": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en la vertiente este de Gran Canaria, entre el barranco y el mar",
    rasgo: "esta vertiente recibe el alisio de lleno y queda más fresca y más nublada que el sur de la isla",
    matiz: "la lluvia es escasa y de invierno, y la nubosidad del alisio es más densa en verano que en diciembre",
    viento: "los alisios",
  },
  "es/arona": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en la vertiente sur de Tenerife, a sotavento del Teide",
    rasgo: "a sotavento del pico la nube se deshace, y esta vertiente es la más soleada y seca de la isla",
    matiz: "es una de las vertientes con más horas de sol del archipiélago, y la lluvia apenas aparece",
    viento: "los alisios",
  },
  "es/santa-lucia": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en el sureste de Gran Canaria, donde el barranco de Tirajana baja al mar",
    rasgo: "el barranco canaliza el aire entre la cumbre y el mar, y por él bajan de noche las temperaturas de altura",
    matiz: "la poca lluvia llega en invierno, y la diferencia térmica entre la costa y la cumbre es grande todo el año",
    viento: "los alisios",
  },
  "es/arrecife": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en la costa oriental de Lanzarote, sobre un litoral de malpaís",
    rasgo: "la isla es baja y sin montaña que detenga el alisio, de modo que el viento sopla aquí casi todos los días",
    matiz: "los totales anuales son de los más bajos de España, y el viento es más constante que la lluvia",
    viento: "los alisios",
  },
  "es/san-bartolome-de-tirajana": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en el sur de Gran Canaria, desde la cumbre hasta las dunas",
    rasgo: "el municipio va de la cumbre a las dunas, y entre sus dos extremos hay más de veinte grados el mismo día",
    matiz: "la costa no ve prácticamente lluvia y la cumbre sí, y entre las dos median pocos kilómetros",
    viento: "los alisios",
  },
  // Igual que Ronda y Maó: dentro por tener ya retrato, no por tamaño.
  "es/puerto-del-rosario": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en la costa oriental de Fuerteventura, sobre un terreno llano y pelado",
    rasgo: "sin relieve que condense la humedad, esta es una de las islas con menos lluvia del archipiélago",
    matiz: "la lluvia anual rara vez pasa de los cien litros, y el verano es completamente seco",
    viento: "los alisios",
  },
  "es/adeje": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente suroeste de Tenerife, al pie del barranco del Infierno",
    rasgo: "a sotavento del macizo central el alisio llega ya seco, y esta ladera es de las más soleadas del archipiélago",
    matiz: "la lluvia anual se reduce a unos pocos días y el agua del mar se mantiene templada los doce meses",
  },
  "es/aguimes": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true, viento: "los alisios",
    entorno: "en la vertiente sureste de Gran Canaria, entre barrancos secos",
    rasgo: "el municipio sube del llano costero hasta la cumbre, y el alisio solo alcanza la parte alta",
    matiz: "abajo la lluvia es casi nula y arriba no lo es, y entre los dos extremos median pocos kilómetros",
  },
  "es/arucas": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true, viento: "los alisios",
    entorno: "en la vertiente norte de Gran Canaria, bajo una montaña de piedra oscura",
    rasgo: "esta cara recibe el alisio de lleno, y la nube baja le da un verdor que el sur de la isla no tiene",
    matiz: "el mar de nubes se queda enganchado a la ladera buena parte del año, y por eso aquí se cultiva lo que el sur no puede",
  },
  "es/candelaria": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente de sotavento del sureste de Tenerife, al borde del océano",
    rasgo: "queda a sotavento del alisio, de modo que el mar de nubes pasa por encima y el cielo se abre antes que en el norte",
    matiz: "la calima sahariana es más frecuente de diciembre a marzo, y entonces el aire seco sustituye en pocas horas la humedad del alisio",
  },
  "es/galdar": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente norte de Gran Canaria, sobre la terraza agrícola que mira al Atlántico",
    rasgo: "la vertiente norte vive bajo el alisio, y la ladera retiene una humedad que el sur de la isla no llega a ver",
    matiz: "el plátano del norte se corta los doce meses, porque entre el mes más cálido y el más frío apenas hay seis grados",
  },
  "es/granadilla-de-abona": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el sur de Tenerife, desde la costa de El Médano hasta las cumbres",
    rasgo: "el municipio sube de la playa a la cumbre, y entre un extremo y el otro hay más diferencia de clima que entre dos islas",
    matiz: "el alisio se acelera al rodear la isla, y en la costa de El Médano sopla fuerte casi todos los días de verano",
  },
  "es/icod-de-los-vinos": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente norte de Tenerife, sobre una ladera de viñas que baja al mar",
    rasgo: "la ladera sube tan rápido desde el agua que el viñedo de arriba y el de abajo no maduran la misma semana",
    matiz: "el drago milenario vive en esta ladera desde hace siglos, en un clima sin heladas y sin puntas extremas",
  },
  "es/ingenio": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el este de Gran Canaria, entre el llano del aeropuerto y las medianías",
    rasgo: "el término sube de la costa a las medianías, y esos pocos cientos de metros convierten el alisio de viento seco en nube baja",
    matiz: "en el llano del este el alisio sopla con más constancia que en cualquier otra parte de la isla, y en verano apenas falta un día",
  },
  "es/la-oliva": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el norte de Fuerteventura, entre el malpaís y las dunas de Corralejo",
    rasgo: "las dunas de Corralejo se mueven con el alisio, y su forma es el registro más visible del viento que manda aquí",
    matiz: "el agua dulce depende de la desalación, porque los barrancos solo corren unas horas después de una tromba",
  },
  "es/la-orotava": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true,
    entorno: "en el valle del norte de Tenerife, desde la costa hasta la cumbre del Teide",
    rasgo: "el término va del mar a los tres mil setecientos metros y atraviesa por el camino todos los pisos de vegetación de la isla",
    matiz: "por encima del mar de nubes el aire queda seco y transparente, y por eso el observatorio de Izaña se instaló a esa altura",
  },
  "es/los-realejos": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el norte de Tenerife, sobre la ladera que sube del mar al monte",
    rasgo: "la ladera recibe el alisio de lleno, y entre la costa y el monte la lluvia se multiplica por tres en pocos kilómetros",
    matiz: "figura entre los municipios más lluviosos de Canarias, con una temporada que va de noviembre a marzo",
  },
  "es/puerto-de-la-cruz": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la costa del valle de La Orotava, al norte de Tenerife",
    rasgo: "la costa queda al pie de un valle que sube hasta la cumbre, y la nube del alisio se detiene arriba y deja el borde del mar más claro",
    matiz: "el agua del mar se mueve entre los diecinueve y los veinticuatro grados a lo largo del año, y el aire la sigue de cerca",
  },
  "es/tacoronte": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente norte de Tenerife, entre la costa y el monte de La Esperanza",
    rasgo: "el término sube de la orilla al bosque, y la viña se planta justo en la franja donde el alisio deja humedad pero no niebla cerrada",
    matiz: "el vino del norte se corta en agosto, antes que en la Península, porque aquí la uva madura con menos calor y más luz",
  },
  "es/guia-de-isora": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente suroeste de Tenerife, entre el Teide y el océano",
    rasgo: "la isla entera le hace de pantalla al alisio, y el canal que tiene delante queda tan manso que en él viven todo el año los calderones",
    matiz: "el almendro de las medianías abre la flor ya en enero, dos meses antes que en la Península, porque aquí el invierno no llega a parar el árbol",
  },
  "es/mogan": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente suroeste de Gran Canaria, al final de un barranco largo",
    rasgo: "ese barranco está escalonado por presas de una en una, porque el agua del año llega en dos o tres días y la isla no tiene otra forma de guardarla",
    matiz: "la poca lluvia cae en días contados de invierno, y hay años en que el cauce no llega a alcanzar el mar ni una sola vez",
  },
  "es/pajara": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el suroeste de Fuerteventura, desde el istmo hasta la península de Jandía",
    rasgo: "la cumbre de esa península pasa de los ochocientos metros y su cara norte atrapa la niebla del alisio, que es lo que mantiene allí plantas de laurisilva",
    matiz: "abajo puede faltar la lluvia un año entero, mientras esa cara alta recoge humedad en forma de niebla casi todas las mañanas del verano",
  },
  "es/teguise": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el centro norte de Lanzarote, bajo el risco de Famara",
    rasgo: "ese risco cae al Atlántico en una pared de cuatrocientos a seiscientos metros y es lo único de la isla que llega a arrancarle humedad al alisio",
    matiz: "en el campo no se riega: la capa de picón negro recoge el rocío de cada madrugada y lo entrega a la raíz, y de ahí sale la cosecha del verano",
  },
  "es/tias": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en la vertiente sur de Lanzarote, entre La Geria y el puerto",
    rasgo: "la viña crece en hoyos excavados en el picón, cada uno con su muro de piedra en media luna, porque sin ese abrigo el viento no dejaría cuajar el fruto",
    matiz: "la vendimia es la primera de España y arranca a finales de julio, porque a esta latitud la uva hace el grado antes que en cualquier otro viñedo del país",
  },
  "es/los-llanos-de-aridane": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", mar: true, calima: true, viento: "los alisios",
    entorno: "en el llano de Aridane, bajo la pared de la Caldera de Taburiente",
    rasgo: "la pared de la caldera se levanta más de dos mil metros justo detrás, y a su sotavento el alisio llega ya deshecho y el cielo se abre antes que en el este",
    matiz: "en el llano el año no alcanza los cuatrocientos litros y en la pared de encima pasa de los mil, y casi todo cae en los mismos días de invierno",
  },

  // ── Ciudades autónomas ───────────────────────────────────────────────────────────────────
  "es/ceuta": {
    prov: "Ceuta", ccaa: "Ceuta", clima: "mediterraneo", mar: true,
    entorno: "en un istmo al pie del monte Hacho, frente al Estrecho",
    rasgo: "el istmo tiene mar a los dos lados y el monte detrás, y el viento del Estrecho lo cruza de parte a parte",
    matiz: "el invierno concentra la lluvia, y los episodios de viento fuerte se reparten por todo el año",
    viento: "el levante",
  },
  "es/melilla": {
    prov: "Melilla", ccaa: "Melilla", clima: "semiarido", mar: true,
    entorno: "en un promontorio del cabo Tres Forcas, frente al Mediterráneo",
    rasgo: "el cabo la deja abierta al Mediterráneo y a sotavento del Rif, con muy poca lluvia e inviernos muy suaves",
    matiz: "la lluvia anual es escasa y llega en otoño e invierno, con un verano seco y muy largo",
  },
  "es/san-bartolome": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en el centro de Lanzarote, sobre el llano que separa los macizos de la isla",
    rasgo: "la isla es demasiado baja para detener las nubes del alisio, y de ahí que apenas llueva y que el cultivo se haga sobre un manto de ceniza volcánica",
    matiz: "la vendimia de la isla es de las primeras de Europa y se hace en julio y agosto, antes de que el calor del verano acabe con la uva",
    viento: "los alisios",
  },
  "es/santa-brigida": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en la medianía del noreste de Gran Canaria, junto a la caldera de Bandama",
    rasgo: "a esta altura la isla intercepta el mar de nubes del alisio, y la ladera queda cubierta mientras la costa de abajo y la cumbre de arriba están al sol",
    matiz: "esa capa de nubes es más espesa en los meses de verano, justo cuando la costa de la isla no ve una nube en semanas enteras",
    viento: "los alisios",
  },
  "es/santa-ursula": {
    prov: "Santa Cruz de Tenerife", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en la ladera norte de Tenerife, sobre el valle de La Orotava",
    rasgo: "la ladera sube de la costa al Teide y a esta altura recibe de lleno el alisio, de modo que la humedad es constante y el sol asoma solo a ratos",
    matiz: "la viña de la ladera se vendimia en agosto y septiembre, y la papa de la medianía se planta en noviembre para arrancarla en primavera",
    viento: "los alisios",
  },
  "es/tuineje": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en el centro sur de Fuerteventura, sobre un llano de malpaís y barrancos",
    rasgo: "la isla es la más baja y la más plana del archipiélago y no obliga a subir al alisio, de modo que la nube pasa de largo sin descargar",
    matiz: "las lluvias del año se cuentan en días y caen entre noviembre y febrero, y hay años en que el barranco no llega a correr ni una vez",
    viento: "los alisios",
  },
  "es/yaiza": {
    prov: "Las Palmas", ccaa: "Canarias", clima: "subtropical", calima: true,
    entorno: "en el suroeste de Lanzarote, al borde del malpaís de Timanfaya",
    rasgo: "el subsuelo volcánico del malpaís sigue caliente y a pocos centímetros de profundidad el terreno está muy por encima de la temperatura del aire",
    matiz: "las pocas lluvias del año caen entre noviembre y febrero, y el verano pasa de principio a fin sin una sola gota digna de ese nombre",
    viento: "los alisios",
  },
};

/** Las fichas crudas, para el guardián y para quien quiera contarlas. */
export const ES_FICHAS = FICHAS;

/**
 * La ficha de un municipio español, o undefined.
 *
 * El orden de las comprobaciones importa: lengua y país primero (lo más barato y lo que descarta
 * el 99 % de las llamadas), el gemelo en sombra después, y la búsqueda en la tabla al final. Un
 * lugar `shadowed` queda fuera porque su página no es la canónica de ese nombre.
 *
 * La clave se arma con el slug si el llamante lo trae, y si no con `slugify(name)`. Las dos vías
 * existen porque las vistas no pasan todas lo mismo, y el guardián comprueba que las dos lleguen
 * a la misma ficha para cada entrada de la tabla.
 */
export function esMunicipioFichas(place: EsMunicipioRef, lang: string): EsMunicipioFichas | undefined {
  if (!esPaginaEsEs(lang, place.countryCode)) return undefined;
  if (place.shadowed) return undefined;
  const slug = place.slug?.trim() || slugify(place.name);
  return FICHAS[`es/${slug}`];
}

/**
 * Los DOS campos administrativos, SIN la puerta del idioma — provincia y comunidad autónoma.
 *
 * Existe para el árbol INGLÉS, que es el que lee el revisor y el que no tiene corpus propio:
 * `esMunicipioFichas` se cierra en `esPaginaEsEs`, y con razón, porque la prosa de la ficha
 * (`entorno`, el rasgo del tiempo) está escrita en español y no debe salir en otra lengua. Los
 * nombres de la provincia y de la comunidad, en cambio, son NOMBRES PROPIOS: ya están
 * verificados, no se traducen palabra por palabra, y `localizedRegion` conoce su forma inglesa.
 *
 * Medido el 12.10.2026: de los 149 municipios españoles del sitemap que en inglés no tenían
 * ningún párrafo propio, 138 (92,6 %) llevan estos dos campos, con 44 pares distintos. Los 11
 * que no son distritos — eixample, delicias, casco-antiguo — y es correcto que no lleven nada.
 *
 * El gemelo en sombra sigue fuera: su página no es la canónica de ese nombre.
 */
export function esMunicipioAdmin(place: EsMunicipioRef): { prov: string; ccaa: string } | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !ES_CC.has(cc.toUpperCase())) return undefined;
  const slug = place.slug?.trim() || slugify(place.name);
  const f = FICHAS[`es/${slug}`];
  return f ? { prov: f.prov, ccaa: f.ccaa } : undefined;
}

/**
 * Los slugs de la tabla, SIN el prefijo «es/» — para los guardianes.
 *
 * Existe porque un guardián que lee su población de un archivo externo no comprueba la tabla,
 * sino ese archivo: si el archivo se queda corto, el guardián sigue verde. La lección está
 * escrita en [[waechter-prueft-die-falsche-grundgesamtheit]].
 */
export const ES_FICHA_SLUGS: readonly string[] = Object.keys(FICHAS).map((k) => k.replace(/^es\//, ""));
