// PÁRRAFO ESPAÑOL PARA LOS MUNICIPIOS ESPAÑOLES — en cada vista, en una sola lengua.
//
// Hermano de de-city-copy.ts, us-city-copy.ts y fr-city-copy.ts, con la misma puerta y el mismo
// contrato: el párrafo aparece ÚNICAMENTE si la lengua de la página es el español Y el lugar está
// en España. Ningún otro mercado, ninguna otra lengua. No es una precaución, es el encargo del
// 06.10.2026 — mejorar las páginas españolas de las ciudades españolas sin tocar las otras
// treinta y tres lenguas ni las páginas españolas de ciudades extranjeras. Editar las cadenas
// comunes (i18n-seo, city-vertical-context) habría hecho exactamente eso.
//
// `esCityCopy` es por tanto la única puerta, y comprueba cuatro cosas en este orden: lengua,
// país, gemelo en sombra, ficha. Si falta una devuelve `undefined` y el llamante renderiza como
// antes. El riesgo del fichero queda acotado por arriba: como mucho falta un párrafo, nunca
// aparece uno falso.
//
// ── POR QUÉ LA PUERTA ES ESPAÑA Y NO «EL ESPAÑOL» ─────────────────────────────────────────
//
// Es el riesgo propio de esta capa y no lo tenía ninguna de las tres hermanas en este grado. El
// español es oficial en veintiún países y los nombres se repiten con ciudades grandes al otro
// lado: Valencia y Barcelona están también en Venezuela, Córdoba en Argentina, León y Guadalajara
// en México, Cartagena en Colombia, Santiago en Chile. Un párrafo sobre «la provincia de
// Barcelona, en Cataluña» servido en la Barcelona venezolana no es una torpeza de estilo: es un
// error de hecho. El guardián prueba los casos NEGATIVOS, no los positivos.
//
// ── LO QUE PIDE LA BÚSQUEDA ESPAÑOLA, MEDIDO EL 06.10.2026 ────────────────────────────────
//
// Google Trends España (media de doce meses, vía /trends/api/explore) y los bloques «Otras
// personas también buscan» de google.es (hl=es, gl=es) sobre Madrid, Zaragoza, Sevilla, Valencia
// y Málaga.
//
//   «EL TIEMPO»        Consultas asociadas a «tiempo madrid»: `el tiempo madrid` 100,
//                      `tiempo madrid hoy` 17, `tiempo madrid mañana` 15,
//                      `tiempo madrid 14 dias` 5. La forma con artículo manda.
//   14 DÍAS, NO 16     Media de Trends ES a doce meses, todas en una sola comparación:
//                      `tiempo 14 dias` 59,8 · `tiempo por horas` 42,5 · `tiempo 25 dias` 0,4 ·
//                      `tiempo 16 dias` 0,1. Catorce días pesa unas SEISCIENTAS VECES más que
//                      dieciséis, que es el horizonte alemán y entró aquí traducido. Los títulos
//                      de la competencia lo confirman uno a uno: eltiempo.es «El Tiempo en
//                      Madrid, Madrid - 14 días», Ventusky «Madrid - Pronóstico de 14 días»,
//                      AEMET «Predicción 7 días».
//   «POR HORAS»        Sí tiene demanda real, y esto separa al mercado español del alemán: allí
//                      «stündlich» aparecía en 19 de 200 listas, aquí `tiempo por horas` es la
//                      segunda formulación más buscada y «Tiempo: madrid horas» sale en las
//                      búsquedas asociadas de cada ciudad probada.
//   LA PROVINCIA       AEMET «El Tiempo: Zaragoza (Zaragoza)», eltiempo.es «en Zaragoza,
//                      Zaragoza»; AccuWeather sube a la comunidad, «Zaragoza, Aragón, España».
//                      Ni la una ni la otra estaban en el texto de ninguna vista de este sitio.
//   EL ÍNDICE ICA      La calidad del aire en España no se lee en un AQI: el buscador devuelve
//                      «Índice de la calidad del aire (ICA) de Madrid» y el portal municipal.
//   LA CALIMA          `calima canarias` trae hoy, mapa, mañana, Tenerife, satélite, Aemet —
//                      demanda diaria y perenne, y una palabra que ninguna traducción alcanza.
//   LOS AVISOS         La propia tarjeta de Google para «tiempo madrid» mostraba «Aviso amarillo
//                      por tormentas — AEMET», y el artículo del terral, «aviso naranja». Es el
//                      vocabulario oficial de riesgo, lo que en Francia es la vigilance.
//   EL POLEN           `polen madrid` pide gramíneas, olivo, arizónicas, «niveles de polen hoy».
//                      El olivo es específicamente español y no estaba escrito en ningún sitio.
//   EL AGUA DEL MAR    `temperatura del agua del mar en valencia` abre un bloque entero, y las
//                      asociadas piden el agua POR MESES y por playa.
//   LOS MESES          `mes más frío en madrid` devuelve «Temperatura media Madrid meses»,
//                      «…invierno», «…enero», «Precipitaciones Madrid por meses». La demanda de
//                      clima mensual existe igual que en el mercado estadounidense.
//
// De ahí NO se sigue que haya que amontonar estas palabras — hace veinte años que eso no es un
// factor de posicionamiento y se lee como una máquina. Se siguen dos cosas, y las dos están en
// las plantillas de abajo:
//
//   1. CADA VISTA HABLA SU PROPIA PALABRA ESPAÑOLA. La de radar dice «radar de lluvia» y «en
//      directo»; la de aire, «ICA», «partículas finas» y «calima»; la de polen nombra el olivo y
//      las gramíneas; la de clima dice «valores normales» y «precipitaciones»; la de calor,
//      «ola de calor» y «noches tropicales»; las de riesgo, «aviso amarillo». Hasta ahora todas
//      llevaban el mismo párrafo de geometría solar, que no contenía ninguna de ellas.
//   2. EL PÁRRAFO NOMBRA LA PROVINCIA O LA COMUNIDAD Y SITÚA EL MUNICIPIO.
//   3. Y NINGÚN PÁRRAFO PONE UN NÚMERO A LO QUE ESTA PÁGINA MUESTRA. La rejilla bajo el H2
//      `forecast16` recibe `days={forecastDays}` SIN CORTAR: dieciséis filas, todas en el DOM.
//      «la previsión a 14 días» nombra entonces un elemento de la página y lo rebaja, y el
//      lector puede comprobarlo contando las filas que tiene delante. «los próximos 14 días»
//      es un plazo y no una etiqueta: lleva el término medido y no afirma nada sobre el
//      largo de la tabla. El título y la meta-descripción son otra cosa — ahí prometer menos
//      de lo que se entrega no engaña a nadie. ETIQUETA dieciséis, PROMESA catorce.
//
// ── LO QUE SE DEJÓ FUERA, Y POR QUÉ ESO TAMBIÉN ES UN RESULTADO ───────────────────────────
//
// La DANA y la gota fría. Medido en «dana valencia», las asociadas son víctimas, 2024, 2025,
// presidente, dónde fue, mapa: es demanda de NOTICIA sobre una catástrofe con más de doscientos
// muertos, no demanda perenne de una página de previsión. Perseguirla desde la ficha de una
// ciudad sería a la vez mal SEO y mala educación. El mecanismo —aire frío en altura sobre un mar
// todavía caliente— se explica donde toca, en la vista de inundación y en la de clima
// mediterráneo, sin usar el nombre del episodio como gancho.
//
// ── CUATRO REGLAS DE CONSTRUCCIÓN, CADA UNA DE UN ERROR AJENO YA PAGADO ───────────────────
//
//   1. {entorno} ES OBLIGATORIO EN CADA PLANTILLA. En la capa francesa la primera versión
//      rindió 841 párrafos IDÉNTICOS de 3 003, porque treinta y tres municipios de la
//      Île-de-France comparten departamento, región y tipo de clima. Aquí pasaría igual o peor:
//      veintiún municipios de esta tabla son de la Comunidad de Madrid con el mismo clima, y
//      veintitrés de la provincia de Barcelona. Solo el `entorno` los distingue, así que el
//      guardián lo exige — es una propiedad estructural, no una estadística que administrar.
//   2. NUNCA UNA PREPOSICIÓN DELANTE DE {viento}. El nombre del viento trae su artículo puesto
//      («el cierzo», «la galerna», «los alisios»), de modo que solo aparece en APOSICIÓN entre
//      guiones. Eso resuelve de un golpe el segundo problema: «los alisios» va en plural y «la
//      galerna» en singular, y una plantilla no puede concordar las dos si lleva un verbo detrás.
//      Misma solución que `vent` en la capa francesa, por el mismo motivo.
//   3. NINGUNA PLANTILLA REMITE AL CONTENIDO DE {entorno}. Sobre ciento cuarenta y ocho
//      municipios por diecinueve vistas, ninguna plantilla puede saber de qué habla el entorno:
//      «y eso es justo lo que decide si el aire se renueva» colocado detrás de «sobre un cerro
//      que el Tajo rodea por tres lados» es una frase que no sigue. La lección es alemana y
//      costó una muestra de seis ciudades.
//   4. EL ÁMBITO LO PONE `ambitoEn()`, NO LA PLANTILLA. En España la provincia suele llamarse
//      como su capital, así que «en la provincia de Zaragoza» detrás de Zaragoza sería la forma
//      normal y no la excepción. La plantilla coloca {ambito} y no decide nada.
//
// TIPOGRAFÍA: raya con espacios a los dos lados ( — ), como manda la casa para el español, y
// comillas « » si alguna vez hiciera falta (no hace falta aquí). lib/seo/typography.guard lee
// este fichero también.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { clampTitle } from "./title-clamp";
import {
  CLIMA_MECANICA,
  CLIMA_MECANICA_2,
  CLIMA_MECANICA_3,
  CLIMA_NOMBRE,
  ambitoEn,
  esMunicipioFichas,
  esPaginaEsEs,
  provSinTautologia,
  type EsMunicipioFichas,
  type EsMunicipioRef,
} from "./es-city-facts";

/** Las vistas para las que hay párrafo español. Los nombres siguen EXACTAMENTE los de
 *  DeCityView, FrCityView y NlCityView, así no hay nada que traducir en el sitio de llamada y hay
 *  un solo lugar que releer cuando se añada una vista. Son veinticinco desde el 08.10.2026. */
export type EsCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "outdoor"
  | "surf"
  | "climaterisk"
  // LAS CUATRO SUBPÁGINAS DE CLIMA, añadidas el 08.10.2026. Son HERMANAS entre sí —el mismo
  // municipio, a un clic unas de otras— y por eso cada una lleva su PROPIA clave: con una sola
  // compartida, el lector que pasa de la proyección al riesgo de calor releería cuatro veces la
  // misma frase sobre la misma ciudad. Es la decisión que la capa neerlandesa ya tomó el
  // 07.10.2026, y por el mismo motivo.
  //
  // NO CONFUNDIR CON `climaterisk`, que está justo arriba: aquella es /climate-risk y habla de lo
  // que el desplazamiento hace a un lugar que está donde está; estas cuatro cuelgan de
  // /climate/<municipio>/… y hablan de la proyección misma. Ninguna plantilla de aquí repite su
  // ángulo (la pendiente de décadas, el punto de partida, 2050 frente a la semana que viene).
  | "climatefuture"
  | "climatetemp"
  | "climateheat"
  | "climaterain"
  /** `/weather/<lugar>/tomorrow` y `/weather/<lugar>/weekend`, las dos ventanas de la pagina
   *  principal. Anadidas el 09.10.2026, y la medida dice que no son dos vistas de relleno.
   *
   *  «manana» sale como continuacion desnuda de «<ciudad> tiempo » en 8 ciudades de 8 (rango
   *  mediano 3). Y «fin de semana» sale en 6 de 8, lo que hace de este mercado la EXCEPCION:
   *  en los otros once medidos ese mismo dia la palabra sale en cero. Hasta esta linea las dos
   *  paginas tomaban el parrafo de la latitud de city-vertical-context, que no nombra ni manana
   *  ni el fin de semana y se construye con la SOLA latitud: dos municipios del mismo paralelo
   *  recibian la misma frase. */
  | "tomorrow"
  | "weekend"
  // LAS DOS DEL RETIRO, añadidas después de las cuatro de clima y por detrás de ellas: el puesto
  // en esta lista manda sobre el orden temático, porque `ES_CITY_VIEWS.indexOf(view)` gobierna la
  // alternancia de la mecánica del clima y de los dos campos propios.
  //
  // Las dos están en RETIRED_VIEWS: noindex y fuera de la sitemap desde el 16./19.09.2026. Se
  // sirven enteras a quien las abre, pero no pueden posicionar, y de ahí el recorte — tres
  // plantillas y ni una línea más, a la medida de la capa griega, que es la única hermana que ya
  // las tenía. Aquí el esfuerzo no se capitaliza.
  | "faq"
  | "airhistory";

/** Las plantillas de una vista.
 *
 *  `viento` solo entra en el sorteo cuando la ficha trae viento con nombre; `mar`, solo cuando
 *  el municipio está a orillas del mar; `calima`, solo en Canarias y el sureste árido. Un
 *  municipio sin esos rasgos no ve esas líneas nunca, y por eso pueden ser concretas. */
interface Plantillas {
  base: readonly [string, string, string];
  viento?: readonly string[];
  mar?: readonly string[];
  calima?: readonly string[];
}

/** Huecos disponibles en cualquier plantilla:
 *    {nombre}     el nombre del municipio, ya localizado por el llamante
 *    {prov}       «Cádiz», «A Coruña» — SOLO entre paréntesis o detrás de una coma
 *    {ambito}     «en la provincia de Cádiz» o «en Andalucía» — preposición incluida, y nunca
 *                 una tautología: lo decide ambitoEn(), no la plantilla
 *    {clima}      «clima mediterráneo continentalizado»
 *    {mecanica}   la oración que dice qué le hace ese clima al tiempo que hace
 *    {entorno}    el grupo preposicional que sitúa el municipio — OBLIGATORIO
 *    {propio}      el rasgo propio del tiempo de este municipio, oración principal en
 *                 minúscula — OBLIGATORIO, y la razón está en es-city-facts
 *    {viento}     «el cierzo», «los alisios» — SOLO en aposición entre rayas
 */
const PLANTILLAS: Record<EsCityView, Plantillas> = {
  // ── LA PÁGINA PRINCIPAL ───────────────────────────────────────────────────────────────────
  // Aparece SOLO donde el municipio no tiene retrato escrito a mano (city-desc-overrides): el
  // llamante prueba primero el retrato y solo baja aquí si no hay. Así los dos no pueden quedar
  // uno debajo del otro diciendo lo mismo. Setenta y seis de los ciento cuarenta y ocho
  // municipios de la tabla están en ese caso — son precisamente los que en español no tenían más
  // que el párrafo de clima generado.
  weather: {
    base: [
      "El tiempo en {nombre}, {ambito}, responde a un {clima}: {mecanica}. Eso pesa más en los próximos 14 días que la lectura de esta hora, y vale {entorno}. Y algo propio de aquí: {propio}.",
      "{nombre}, {entorno}, vive bajo un {clima}, el régimen en el que {mecanica}. Saberlo sirve tanto para el pronóstico por horas como para los próximos 14 días. A eso se suma un rasgo local: {propio}.",
      "Lo que manda en el tiempo de {nombre} ({prov}), {entorno}, es un {clima}, porque {mecanica}. Los valores de hoy cambian cada hora; ese marco no cambia. Conviene saber además que {propio}.",
    ],
    viento: [
      "En {nombre}, {entorno}, un día se decide muchas veces por un solo viento — {viento} —, que seca el aire y mueve la sensación térmica sin que el termómetro acompañe. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── RADAR DE LLUVIA ───────────────────────────────────────────────────────────────────────
  // «radar de lluvia» es la palabra medida (`radar de lluvia valencia`: en directo, próximas
  // horas, tiempo real, aemet). Es también la vista de más demanda de toda la familia.
  nowcast: {
    base: [
      "En el radar de lluvia de {nombre}, {entorno}, importa menos el milímetro anunciado que por dónde entra la célula, porque bajo un {clima} {mecanica}. A eso se suma un rasgo local: {propio}.",
      "Para saber si va a llover en la próxima hora en {nombre}, {entorno}, el radar en directo adelanta el chubasco que la previsión por horas solo promedia. Conviene saber además que {propio}.",
      "La lluvia de las próximas horas en {nombre} ({prov}) se inscribe en un {clima}, ese en el que {mecanica}, y el municipio la recibe {entorno}. Hay también un detalle del sitio: {propio}.",
    ],
    viento: [
      "El radar de lluvia de {nombre}, {entorno}, se lee distinto con el viento regional — {viento} —: arrastra las células antes de que descarguen. Y en concreto: {propio}.",
    ],
  },

  // ── POLEN ─────────────────────────────────────────────────────────────────────────────────
  // Medido en `polen madrid`: gramíneas, olivo, arizónicas, «niveles de polen hoy», Subiza,
  // SEAIC. El OLIVO es específicamente español y no estaba escrito en ninguna parte del sitio.
  pollen: {
    base: [
      "Los niveles de polen en {nombre}, {entorno}, siguen un calendario que el {clima} adelanta o retrasa dos o tres semanas de un año a otro: las arizónicas y los cipreses en pleno invierno, el olivo entre mayo y junio, y las gramíneas encima de los dos. Conviene saber además que {propio}.",
      "En {nombre} ({prov}), {entorno}, el polen viaja con el viento y cae con la lluvia, así que un chubasco alivia un día entero donde un tiempo seco y revuelto lo estropea. Hay también un detalle del sitio: {propio}.",
      "Las arizónicas, el olivo y las gramíneas no molestan en las mismas fechas en {nombre}, {entorno}, y es el {clima} {ambito} el que desplaza las tres. Y en concreto: {propio}.",
    ],
    viento: [
      "El polen de {nombre}, {entorno}, llega algunos días de donde no se espera: el viento regional — {viento} — levanta el grano del campo seco y lo mete en la ciudad, de modo que el recuento sube sin que haya florecido nada cerca. Y algo propio de aquí: {propio}.",
    ],
  },

  // ── CALIDAD DEL AIRE ──────────────────────────────────────────────────────────────────────
  // En España esto NO se lee en un AQI: el primer resultado de «calidad del aire madrid» es
  // «Índice de la calidad del aire (ICA)». Y la calima es la palabra que ninguna traducción
  // alcanza — `calidad del aire Madrid hoy calima` está en las búsquedas asociadas.
  air: {
    base: [
      "La calidad del aire en {nombre}, {entorno}, se lee en España con el ICA, que se queda con el peor de sus contaminantes — partículas finas, ozono, dióxido de nitrógeno — y no con su media. Hay también un detalle del sitio: {propio}.",
      "En {nombre} ({prov}), {entorno}, el aire se carga según la estación: partículas en invierno, cuando la calefacción y una inversión térmica se suman, y ozono en verano, cuando el sol trabaja lo que deja el tráfico. Y en concreto: {propio}.",
      "El ICA clasifica el aire de {nombre} por el contaminante más degradado del día, y el municipio lo respira {entorno}, bajo un {clima} en el que {mecanica}. Y algo propio de aquí: {propio}.",
    ],
    viento: [
      "Lo primero que decide si el aire de {nombre} es respirable, {entorno}, es el viento regional — {viento} — que barre las partículas en unas horas donde su ausencia las deja acumularse capa sobre capa. A eso se suma un rasgo local: {propio}.",
    ],
    calima: [
      "Aquí la calima es parte del año: {nombre}, {entorno}, recibe polvo del Sahara en episodios que disparan las partículas sin que haya pasado nada en el tráfico ni en la industria, y el ICA lo refleja igual que si fuese contaminación local, porque lo que se respira es lo mismo. Conviene saber además que {propio}.",
    ],
  },

  // ── ÍNDICE UV ─────────────────────────────────────────────────────────────────────────────
  // «índice UV» es la forma española medida, con hoy, por horas y POR MESES.
  uv: {
    base: [
      "El índice UV en {nombre}, {entorno}, sigue la altura del sol y no la temperatura del aire, así que una mañana fresca de abril puede quemar más que una tarde templada de septiembre. Y en concreto: {propio}.",
      "En {nombre} ({prov}), {entorno}, el índice UV sube con el ángulo del sol, y la altitud y el reflejo del agua o de la arena le añaden todavía más. Y algo propio de aquí: {propio}.",
      "Bajo un {clima}, el cielo de {nombre}, {entorno}, deja pasar un ultravioleta que depende de la estación y de la nubosidad, nunca de la sensación de calor. A eso se suma un rasgo local: {propio}.",
    ],
  },

  // ── CLIMA ─────────────────────────────────────────────────────────────────────────────────
  // «valores normales» es el término de AEMET, y la demanda mensual está medida: «Temperatura
  // media Madrid meses», «Precipitaciones Madrid por meses», «Temperatura media Madrid enero».
  climate: {
    base: [
      "El clima de {nombre}, {entorno}, es lo que AEMET clasifica como {clima}: el régimen en el que {mecanica}. Y algo propio de aquí: {propio}.",
      "Los valores normales de {nombre} ({prov}), {entorno}, describen un {clima}, y es con ellos —y no con el año pasado— con los que hay que comparar un mes antes de llamarlo cálido o frío. A eso se suma un rasgo local: {propio}.",
      "En {nombre}, {entorno}, las precipitaciones se cuentan en días de lluvia tanto como en litros, y los dos números dicen cosas distintas bajo un {clima} en el que {mecanica}. Conviene saber además que {propio}.",
    ],
    mar: [
      "El agua del mar va uno o dos meses por detrás del aire, y ese retraso explica buena parte del clima de {nombre}, {entorno}: sostiene los otoños templados y deja el agua fresca en un junio soleado. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── HISTÓRICO ─────────────────────────────────────────────────────────────────────────────
  history: {
    base: [
      "El histórico del tiempo en {nombre}, {entorno}, cobra sentido comparado con los valores normales antes que con el año anterior, porque bajo un {clima} {mecanica}. A eso se suma un rasgo local: {propio}.",
      "Un dato suelto no dice nada en {nombre} ({prov}), {entorno}: es la serie, estación tras estación, la que muestra si un año se sale de lo corriente. Conviene saber además que {propio}.",
      "Los registros de {nombre}, {entorno}, se leen con el {clima} {ambito} en la cabeza, ese en el que {mecanica}. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── TENDENCIA LARGA ───────────────────────────────────────────────────────────────────────
  longrange: {
    base: [
      "Más allá de dos o tres semanas, lo que queda en {nombre}, {entorno}, no es una previsión sino la inclinación del {clima}: {mecanica}. Conviene saber además que {propio}.",
      "A un mes vista, en {nombre} ({prov}), {entorno}, ningún modelo acierta un día concreto; lo que sí se sostiene es si el periodo tiende a quedar por encima o por debajo de los valores normales. Hay también un detalle del sitio: {propio}.",
      "La tendencia larga de {nombre}, {entorno}, se parece más a una estadística que a un pronóstico, y la referencia sigue siendo el {clima} {ambito}. Y en concreto: {propio}.",
    ],
  },

  // ── MEJOR ÉPOCA ───────────────────────────────────────────────────────────────────────────
  besttime: {
    base: [
      "La mejor época para {nombre}, {entorno}, sale del {clima} y no del calendario de vacaciones: {mecanica}. Hay también un detalle del sitio: {propio}.",
      "Para elegir mes en {nombre} ({prov}), {entorno}, pesa tanto la lluvia probable como la temperatura, y bajo un {clima} las dos no mejoran en el mismo mes. Y en concreto: {propio}.",
      "Lo que hace cómoda una semana en {nombre}, {entorno}, es el cruce de calor, lluvia y horas de sol; el {clima} {ambito} decide cuándo coinciden. Y algo propio de aquí: {propio}.",
    ],
    mar: [
      "Si el viaje a {nombre}, {entorno}, es de playa, el mes se elige por el agua y no por el aire: el mar llega a su máximo al final del verano, cuando los días ya han empezado a acortar, y sigue templado en septiembre mucho después de que las tardes se hayan ido acortando. A eso se suma un rasgo local: {propio}.",
    ],
  },

  // ── CALOR ─────────────────────────────────────────────────────────────────────────────────
  // «ola de calor», «noche tropical» y «aviso» son el vocabulario oficial español.
  heat: {
    base: [
      "El calor en {nombre}, {entorno}, se mide de noche tanto como de día: lo que agota en una ola de calor son las noches tropicales seguidas. Y en concreto: {propio}.",
      "En {nombre} ({prov}), {entorno}, un aviso por altas temperaturas no depende solo de la máxima, sino de cuántos días seguidos se repite y de si la mínima acompaña. Y algo propio de aquí: {propio}.",
      "La sensación de calor en {nombre}, {entorno}, cambia con la humedad a igual temperatura, y eso separa a dos municipios del mismo {clima} que marcan la misma cifra. A eso se suma un rasgo local: {propio}.",
    ],
    viento: [
      "La punta de calor en {nombre}, {entorno}, la trae casi siempre el viento regional — {viento} —, que llega seco y recalentado y deja la noche sin alivio: es el día en que cambia el aviso. Conviene saber además que {propio}.",
    ],
  },

  // ── INCENDIOS ─────────────────────────────────────────────────────────────────────────────
  fire: {
    base: [
      "El riesgo de incendio en {nombre}, {entorno}, lo marcan tres cosas juntas: el combustible seco, la humedad baja y el viento. Y algo propio de aquí: {propio}.",
      "En {nombre} ({prov}), {entorno}, lo que convierte un verano en temporada de riesgo no es la temperatura del día, sino las semanas sin lluvia que lo precedieron. A eso se suma un rasgo local: {propio}.",
      "El estado del monte alrededor de {nombre}, {entorno}, cuenta más que el termómetro: con un {clima} el combustible se seca antes de las máximas del año. Conviene saber además que {propio}.",
    ],
    viento: [
      "Con riesgo de incendio, en {nombre}, {entorno}, manda el viento regional — {viento} —: multiplica el avance y la distancia a la que salta una pavesa. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── MONTAÑA ───────────────────────────────────────────────────────────────────────────────
  mountain: {
    base: [
      "En altura, alrededor de {nombre}, {entorno}, el tiempo no es el del valle: la cota de nieve, la temperatura y el viento cambian con cada cien metros, y bajo un {clima} {mecanica}. A eso se suma un rasgo local: {propio}.",
      "La diferencia entre el fondo y la cumbre cerca de {nombre} ({prov}), {entorno}, puede ser de varios grados y de un tipo de precipitación distinto en el mismo día. Conviene saber además que {propio}.",
      "Para el monte próximo a {nombre}, {entorno}, el dato que decide es la cota de nieve, y el {clima} {ambito} es el que la sube o la baja de una semana a otra. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── SOL ───────────────────────────────────────────────────────────────────────────────────
  solar: {
    base: [
      "La radiación solar que recibe {nombre}, {entorno}, depende de la altura del sol y de la nubosidad, y por eso un {clima} en el que {mecanica} reparte las horas de sol de manera muy desigual por el año. Conviene saber además que {propio}.",
      "En {nombre} ({prov}), {entorno}, lo que limita la producción solar en invierno no es el frío sino el ángulo del sol y los días cortos. Hay también un detalle del sitio: {propio}.",
      "Las horas de sol de {nombre}, {entorno}, se cuentan mejor por meses que por días, porque bajo un {clima} {mecanica}. Y en concreto: {propio}.",
    ],
  },

  // ── VIENTO ────────────────────────────────────────────────────────────────────────────────
  wind: {
    base: [
      "El viento en {nombre}, {entorno}, cuenta más por sus rachas que por su media. Bajo un {clima}, {mecanica}. Y un detalle del sitio: {propio}.",
      "En {nombre} ({prov}), {entorno}, la dirección del viento adelanta el tiempo que viene casi tanto como la presión. Y en concreto: {propio}.",
      "El relieve de alrededor de {nombre}, {entorno}, canaliza el viento y le da direcciones preferentes que no son las del mapa general, y el {clima} {ambito} hace el resto. Y algo propio de aquí: {propio}.",
    ],
    viento: [
      "Aquí el viento tiene nombre propio — {viento} — y en {nombre}, {entorno}, es él quien manda: mientras sopla, la dirección y la sensación térmica dejan de parecerse a la media del mes. A eso se suma un rasgo local: {propio}.",
    ],
  },

  // ── AGRÍCOLA ──────────────────────────────────────────────────────────────────────────────
  farming: {
    base: [
      "Para el campo alrededor de {nombre}, {entorno}, las fechas que importan son la última helada de primavera y la primera de otoño, y un {clima} en el que {mecanica} las mueve más de lo que parece. Y en concreto: {propio}.",
      "En {nombre} ({prov}), {entorno}, la humedad del suelo pesa más que la lluvia de un día: lo que decide una campaña es cuánta agua quedó del invierno. Y algo propio de aquí: {propio}.",
      "La meteorología agrícola de {nombre}, {entorno}, se lee en el balance entre lo que llueve y lo que se evapora, y bajo un {clima} {mecanica}. A eso se suma un rasgo local: {propio}.",
    ],
  },

  // ── VUELO SIN MOTOR ───────────────────────────────────────────────────────────────────────
  soaring: {
    base: [
      "Para volar sin motor cerca de {nombre}, {entorno}, cuenta la hora a la que arrancan las térmicas y la altura a la que se cortan, y bajo un {clima} {mecanica}. Y algo propio de aquí: {propio}.",
      "En {nombre} ({prov}), {entorno}, un día despejado no es necesariamente un buen día de vuelo: sin contraste de temperatura no hay ascendencia. A eso se suma un rasgo local: {propio}.",
      "Las térmicas alrededor de {nombre}, {entorno}, dependen del suelo y de la insolación antes que de la temperatura del aire, y el {clima} {ambito} marca la temporada. Conviene saber además que {propio}.",
    ],
  },

  // ── FIABILIDAD ────────────────────────────────────────────────────────────────────────────
  confidence: {
    base: [
      "La fiabilidad de la previsión en {nombre}, {entorno}, no cae igual en todas las estaciones: bajo un {clima} en el que {mecanica}, los días de frente se aciertan mucho mejor que los de tormenta aislada. A eso se suma un rasgo local: {propio}.",
      "En {nombre} ({prov}), {entorno}, cuando los modelos coinciden la previsión a cinco días vale más que la de dos días cuando discrepan. Conviene saber además que {propio}.",
      "Lo que estrecha o ensancha el abanico de los modelos sobre {nombre}, {entorno}, es el tipo de situación, y el {clima} {ambito} dice cuál es la habitual en cada mes. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── INUNDACIÓN ────────────────────────────────────────────────────────────────────────────
  // Aquí SÍ se explica el mecanismo del aire frío en altura sobre un mar caliente, porque es lo
  // que de verdad gobierna las crecidas del Mediterráneo español — y se explica sin usar el
  // nombre del episodio como gancho de búsqueda (véase la cabecera).
  flood: {
    base: [
      "El riesgo de crecida en {nombre}, {entorno}, no lo marca el total de un día sino cuántos litros caen en una hora sobre un suelo que ya no absorbe. Bajo un {clima}, {mecanica}. Conviene saber además que {propio}.",
      "En {nombre} ({prov}), {entorno}, un aviso por lluvias se emite por intensidad y no por cantidad: lo que desborda un cauce es el ritmo, no el acumulado del episodio. Hay también un detalle del sitio: {propio}.",
      "Lo que decide una inundación alrededor de {nombre}, {entorno}, es la forma de la cuenca tanto como la tormenta, y el {clima} {ambito} dice en qué meses se juntan las dos cosas. Y en concreto: {propio}.",
    ],
    mar: [
      "El mar aún caliente y el aire frío en altura descargan en horas lo que en otra estación costaría semanas, y eso hace de septiembre y octubre los meses de riesgo en {nombre}, {entorno}. Y algo propio de aquí: {propio}.",
    ],
  },

  // ── AIRE LIBRE ────────────────────────────────────────────────────────────────────────────
  outdoor: {
    base: [
      "Para estar al aire libre en {nombre}, {entorno}, el dato útil es la franja horaria y no el día entero: bajo un {clima} {mecanica}, y la mañana y la tarde no se parecen. Hay también un detalle del sitio: {propio}.",
      "En {nombre} ({prov}), {entorno}, lo que estropea un plan al aire libre suele ser el viento o el índice UV antes que la lluvia. Y en concreto: {propio}.",
      "El mejor rato del día en {nombre}, {entorno}, cambia con la estación mucho más que con el tiempo de la semana, y lo fija el {clima} {ambito}. Y algo propio de aquí: {propio}.",
    ],
  },

  // ── SURF Y BAÑO ───────────────────────────────────────────────────────────────────────────
  //
  // MEDIDO el 07.10.2026 en Google Trends ES, media de doce meses, con `mareas` como ancla entre
  // dos comparaciones:
  //
  //     surf                            1,90
  //     mareas                          1,00
  //     olas                            0,55
  //     tabla de mareas                 0,33
  //     estado del mar                  0,06
  //     temperatura del agua del mar    0,03
  //     previsión olas                  0,003
  //     altura de las olas              0,00
  //
  // LAS MAREAS, no las olas, y desde luego no «altura de las olas» ni «previsión olas», que como
  // FORMULACIÓN no existen aunque la página muestre las dos cosas. Es el hallazgo que más sorprende
  // de toda la campaña: lo que España busca de su costa son las mareas, y la página las tiene
  // (SurfTideCurve). El párrafo las nombra primero y deja «olas» en segundo lugar.
  //
  // Solo para municipios A ORILLAS del mar: `esPlantilla` devuelve null cuando la ficha no lleva
  // `mar`, igual que la capa neerlandesa descarta la vista cuando la plaats no es `kust`. De los
  // 148 municipios de la tabla, 67 tienen página de surf según lib/seo/surf-coverage-data.
  surf: {
    base: [
      "Para el baño y el surf en {nombre}, {entorno}, las mareas pesan tanto como las olas: el agua sube y baja dos veces al día, y en una playa tendida eso corre la orilla decenas de metros. Y algo propio de aquí: {propio}.",
      "Las olas que llegan a {nombre}, {entorno}, nacen lejos: una marejada de fondo cruza el mar con buen tiempo encima, de modo que un día en calma puede traer ola larga y un día de viento solo picada corta. A eso se suma un rasgo local: {propio}.",
      "El viento decide el estado del mar en {nombre} ({prov}), {entorno}: de tierra alisa la ola y de mar la desordena, y por eso dos días con la misma marejada no se parecen. Conviene saber además que {propio}.",
    ],
    viento: [
      "El viento regional — {viento} — decide aquí la cara del mar: cuando sopla de tierra alisa la superficie y sostiene la ola en pie más tiempo, y en {nombre}, {entorno}, eso separa un día bueno de uno revuelto. Hay también un detalle del sitio: {propio}.",
    ],
  },

  // ── RIESGO CLIMÁTICO ──────────────────────────────────────────────────────────────────────
  //
  // «cambio climático» y no «calentamiento global»: es el término que usan AEMET y los informes
  // en español, y la página habla de proyecciones a 2050. (La comparación en Trends no se pudo
  // cerrar: la cuarta consulta de la sesión devolvió 429. Aquí no hacía falta, porque no hay dos
  // formulaciones compitiendo — hay una estándar.)
  //
  // La vista NO es un ContextView, de modo que su descripción no pasa por cityVerticalDescription;
  // el lead se engancha en lib/seo/climate-risk-meta, donde ya está el de las capitales.
  climaterisk: {
    base: [
      "El cambio climático en {nombre}, {entorno}, no se lee en un año concreto sino en la pendiente de varias décadas: lo primero que se mueve son las noches y el número de días por encima de un umbral, no la media. Y algo propio de aquí: {propio}.",
      "Las proyecciones para {nombre} ({prov}), {entorno}, hablan de 2050 y no de la semana que viene, así que se comparan con los valores normales de hoy y no con el año pasado. A eso se suma un rasgo local: {propio}.",
      "Lo que el calentamiento cambia en {nombre}, {entorno}, depende del punto de partida: bajo un {clima} {mecanica}, y un grado más no significa lo mismo en una costa que tierra adentro. Conviene saber además que {propio}.",
    ],
  },

  // ── LAS CUATRO SUBPÁGINAS DE /climate/<municipio>/… ───────────────────────────────────────
  //
  // LO QUE LA PÁGINA YA DICE EN ESPAÑOL, Y QUE POR TANTO AQUÍ NO SE REPITE. El H1, el lead, el
  // párrafo de contexto (cuatro variantes por subpágina), las cuatro preguntas frecuentes y el
  // bloque de metodología salen de climate-change-locales/es.ts y están traducidos por completo.
  // Entre todos ellos ya dicen: el salto de la media anual y su horquilla entre modelos, la
  // estación que más se calienta, los días de calor y las noches tropicales, las heladas y los
  // días de hielo, la demanda de refrigeración y de calefacción, el total de precipitación y su
  // reparto estacional, el día más lluvioso del año, que las cifras comparan 2031–2050 con la
  // referencia de 1991–2020, que vienen de un conjunto CMIP6 reducido a unos diez kilómetros y
  // que NO son un pronóstico para un año concreto.
  //
  // Lo que ninguna de esas cadenas puede decir, porque son comunes a las treinta y cuatro
  // lenguas, es DÓNDE ESTÁ ESTE MUNICIPIO. Eso es lo único que añaden estas doce plantillas: el
  // entorno, el régimen de clima y el rasgo propio. Nada de cifras —ni una— porque la página las
  // tiene todas y mejor puestas, y porque una cifra en un párrafo etiqueta lo que la página
  // muestra (véase el encabezado, regla de la ETIQUETA y la PROMESA). Donde hace falta una
  // magnitud va en palabras y coincide con la que la propia metodología imprime.
  //
  // Y NINGUNA PROMETE UNA PREVISIÓN. Estas cuatro páginas hablan de proyecciones a mediados de
  // siglo; la palabra «previsión» no aparece en ninguna de las doce, y los plazos se nombran en
  // décadas y estaciones, nunca en días.
  climatefuture: {
    base: [
      "En {nombre}, {entorno}, una proyección pesa distinto que en el otro extremo del país: de un lado hay océano abierto y del otro un mar cerrado que se calienta más deprisa. Y algo propio de aquí: {propio}.",
      "Un modelo reducido a unos diez kilómetros no ve el relieve de {nombre} ({prov}), {entorno}, y es ese relieve el que convierte una cifra regional en algo que se nota en la calle. Conviene saber además que {propio}.",
      "Bajo un {clima} {mecanica}, y eso decide cuál de estos indicadores se mueve más en {nombre}, {entorno}. A eso se suma un rasgo local: {propio}.",
    ],
  },
  climatetemp: {
    base: [
      "La temperatura de {nombre}, {entorno}, no se mueve igual de día que de noche: tierra adentro la oscilación diaria es amplia y junto al mar se estrecha, así que una media que sube no se reparte por igual entre las dos. Y en concreto: {propio}.",
      // LA FRASE GENERAL ES EL SUJETO, NO EL MUNICIPIO. La primera versión decía «En {nombre},
      // {entorno}, la altitud pesa tanto como la distancia al mar», y eso se lo ATRIBUÍA al
      // municipio: de los 109 que sacan esta plantilla, 38 están a orillas del mar y a nivel del
      // mar, y en varios el campo `propio` del mismo párrafo dice justo lo contrario —«el mar
      // gobierna aquí la temperatura casi todo el año» (Vilanova), «la franja entre la sierra y
      // el mar es estrecha, y eso mantiene la temperatura dentro de un margen corto» (El Masnou).
      // Una plantilla no puede saber cuál de los dos factores manda en un sitio concreto; lo que
      // sí puede es enunciar la comparación y dejar que el municipio se sitúe al lado.
      "Dos municipios igual de lejos de la costa no parten de la misma temperatura: buena parte del interior del país queda por encima de los seiscientos metros, y a esa altura el aire arranca más frío. {nombre} ({prov}) está {entorno}. Hay también un detalle del sitio: {propio}.",
      "Lo que en {nombre}, {entorno}, se llama un mes cálido se mide contra unos valores normales que se desplazan ellos mismos, de modo que el mismo mes deja de ser excepcional sin que el tiempo haya cambiado. Conviene saber además que {propio}.",
    ],
  },
  climateheat: {
    base: [
      "El calor en {nombre}, {entorno}, tiene un escalón por encima de la noche tropical: en España se llama noche tórrida a la que no baja de veinticinco grados, y es esa la que impide descansar. Y algo propio de aquí: {propio}.",
      "En {nombre} ({prov}), {entorno}, la piedra y el asfalto devuelven de noche el calor que el campo de alrededor ya ha soltado, y esa diferencia crece con cada episodio largo. A eso se suma un rasgo local: {propio}.",
      "Lo que se alarga alrededor de {nombre}, {entorno}, es la temporada en la que el calor es posible y no solo su punta: con un {clima} eso añade semanas por los dos lados del verano. Y en concreto: {propio}.",
    ],
  },
  climaterain: {
    base: [
      "El año de lluvia en {nombre}, {entorno}, no empieza en enero: en España se cuenta de octubre a septiembre, y un cambio en el total dice poco hasta saber en qué mitad de ese año cae. Y algo propio de aquí: {propio}.",
      "En {nombre} ({prov}), {entorno}, lo que cuenta no es el agua que cae sino la que llega al embalse y al acuífero, y entre las dos se interpone un suelo más caliente. Conviene saber además que {propio}.",
      "La diferencia entre un año húmedo y uno seco es grande en toda España, y en {nombre}, {entorno}, una proyección desplaza esa horquilla tanto como su promedio. Y en concreto: {propio}.",
    ],
  },

  // ── PREGUNTAS FRECUENTES ──────────────────────────────────────────────────────────────────
  //
  // La página responde con VALORES VIVOS que cambian cada hora (FaqCityView llama a
  // generateCityFaqs sobre el pronóstico del momento), y por encima de ellos lleva ya el párrafo
  // de geometría solar de city-vertical-context. Este se pone justo debajo y dice lo que ninguno
  // de los dos puede: de dónde vienen esas respuestas. Por eso habla del RÉGIMEN y no de ninguna
  // respuesta concreta — las respuestas de abajo son de hoy y este párrafo es de siempre.
  faq: {
    base: [
      "Las preguntas que se repiten sobre el tiempo en {nombre}, {entorno}, no se contestan con la cifra de esta hora sino con el régimen: un {clima} en el que {mecanica}. Y algo propio de aquí: {propio}.",
      "Qué ropa llevar, cuándo empieza de verdad el calor, cuánto dura el invierno: en {nombre} ({prov}), {entorno}, eso se responde con los valores normales de un mes y no con el dato de un día. A eso se suma un rasgo local: {propio}.",
      "Casi todo lo que se pregunta antes de viajar a {nombre}, {entorno}, tiene la misma raíz, y es el {clima} del sitio: {mecanica}. Conviene saber además que {propio}.",
    ],
  },

  // ── HISTÓRICO DE CALIDAD DEL AIRE ─────────────────────────────────────────────────────────
  //
  // La vista muestra medias MENSUALES de partículas finas de años pasados, nombra el peor mes y
  // compara con el valor de la OMS y con el de la UE — las dos cifras están ya en su propio
  // bloque de preguntas. Aquí por tanto NINGÚN número y ningún periodo: la página los pone
  // todos, y una plantilla que sirve a 415 municipios no sabe cuál es el peor mes de ninguno.
  //
  // Y no repite a la vista `air`, que habla del día de hoy: allí está el ICA quedándose con el
  // peor contaminante, el reparto invierno/verano entre partículas y ozono, el viento que barre
  // y la calima canaria. Lo propio de una SERIE es otra cosa: la repetición, el promedio anual
  // de la recomendación, y que un mes malo puede tener causa africana y no local.
  airhistory: {
    base: [
      "La serie de medias mensuales de partículas de {nombre}, {entorno}, muestra lo que una medición suelta no puede: qué meses se repiten año tras año. Y algo propio de aquí: {propio}.",
      "La recomendación de la OMS para las partículas finas es un promedio anual, de modo que en {nombre} ({prov}), {entorno}, solo una serie larga se compara de verdad con ella. Conviene saber además que {propio}.",
      // LA CALIMA NO ES DE TODA ESPAÑA, Y ESTA LÍNEA ESTABA EN `base`. Los episodios saharianos
      // llegan a toda la península alguna vez, pero como RASGO de una serie son de Canarias y del
      // sureste árido, no de Bilbao ni de Galicia. La vista `air` ya gatea su línea de calima tras
      // `f.calima` por este mismo motivo; aquí faltaba, así que la frase bajó al pozo `calima` y
      // esta tercera base dice otra cosa, que sí vale para los 415.
      "Dos años con el mismo tráfico pueden dejar medias distintas en {nombre}, {entorno}: entre uno y otro lo que cambió fue el tiempo que hizo, no lo que se emitió. Y en concreto: {propio}.",
    ],
    calima: [
      "Aquí algunos de los peores meses de la serie no tienen causa local: un episodio de calima mete polvo del Sáhara y sube la media de {nombre}, {entorno}, sin que el tráfico ni la industria hayan cambiado. A eso se suma un rasgo local: {propio}.",
    ],
  },

  // ── /weather/<lugar>/tomorrow ─────────────────────────────────────────────────
  // «mañana» sale como continuación desnuda de «<ciudad> tiempo » en 8 ciudades de 8 (Madrid,
  // Barcelona, Valencia, Sevilla, Zaragoza, Málaga, Bilbao, Murcia; rango mediano 3). En el
  // corpus de las capitales inglesas la misma palabra salía en 1 caso de 34: la conclusión de
  // aquella vuelta no se traslada, y por eso cada mercado se mide solo.
  //
  // Lo que la sonda dice del CONTENIDO: `por horas` es la continuación que más repite, y
  // aparece `y pasado` — quien pregunta por mañana pregunta a la vez por pasado mañana, no por
  // una sola casilla. También `aemet` y los nombres de los días. Las tres bases hablan por eso
  // del reparto de las horas y del día siguiente al siguiente, nunca de qué tiempo hará: eso lo
  // dice la página, y una plantilla perenne no puede saberlo.
  tomorrow: {
    base: [
      "El tiempo de mañana en {nombre}, {entorno}, se lee por horas más que por el día: el marco es un {clima}, en el que {mecanica}. Y algo propio de aquí: {propio}.",
      "{nombre}, {entorno}, vive bajo un {clima}, el régimen en el que {mecanica}. Por eso mañana y pasado mañana reparten las horas de otro modo. A eso se suma un rasgo local: {propio}.",
      "Quien mira mañana en {nombre}, {entorno}, suele mirar también pasado mañana, y las dos salen de un {clima}, porque {mecanica}. Conviene saber además que {propio}.",
    ],
    viento: [
      "En {nombre}, {entorno}, la mañana y la tarde de un mismo día se separan muchas veces por un solo viento — {viento} —, que cambia la sensación térmica sin que el termómetro acompañe. Hay además un detalle del sitio: {propio}.",
    ],
  },

  // ── /weather/<lugar>/weekend ──────────────────────────────────────────────────
  // ESTE MERCADO ES LA EXCEPCIÓN. «fin de semana» sale como continuación desnuda en 6 ciudades
  // de 8 (rango mediano 7); en los otros once mercados medidos el 09.10.2026 sale en cero —
  // italiano 0/8, portugués 0/6, neerlandés 0/6, japonés 0/6, francés 0/6, inglés 0/6. Aquí la
  // página tiene demanda propia y no solo cobertura.
  //
  // Las continuaciones distinguen CUÁL fin de semana (`que viene`, `pasado`) o piden las horas.
  // Por eso las plantillas nombran sábado y domingo por separado en vez de sumarlos, y ninguna
  // dice cuál de los dos días es el mejor: sobre 415 municipios eso no se puede saber.
  weekend: {
    base: [
      "Un fin de semana en {nombre}, {entorno}, se lee un día por vez: sábado y domingo no son el mismo día dos veces. El marco es un {clima}, en el que {mecanica}. Y algo propio de aquí: {propio}.",
      "{nombre}, {entorno}, vive bajo un {clima}, el régimen en el que {mecanica}. Eso puede dejar el sábado y el domingo bajo dos aires distintos. A eso se suma un rasgo local: {propio}.",
      "Lo que separa el sábado del domingo en {nombre}, {entorno}, pesa más que la cifra del fin de semana entero: detrás está un {clima}, porque {mecanica}. Conviene saber además que {propio}.",
    ],
    viento: [
      "En {nombre}, {entorno}, entre el sábado y el domingo manda muchas veces un solo viento — {viento} —, que lo reparte en dos mitades sin que el termómetro lo anuncie. Hay además un detalle del sitio: {propio}.",
    ],
  },
};

/** Las plantillas crudas, para que el guardián lea la FUENTE y no solo lo que el sorteo tocó. */
export const ES_CITY_PLANTILLAS: Readonly<Record<EsCityView, Plantillas>> = PLANTILLAS;

/** Las vistas que tienen plantilla — para el guardián y para quien quiera saber si merece la
 *  pena engarzar. El orden es el de la declaración, y de él depende la alternancia de las dos
 *  mecánicas del clima, así que no se reordena a la ligera. */
export const ES_CITY_VIEWS = Object.keys(PLANTILLAS) as EsCityView[];

/** Sustitución de huecos. Si un hueco no tiene valor, la plantilla NO se usa (se filtra antes),
 *  de modo que aquí nunca queda una llave sin rellenar; si quedara, el guardián la ve. */
function interpolar(plantilla: string, valores: Record<string, string | undefined>): string {
  return plantilla.replace(/\{(\w+)\}/g, (todo, clave: string) => valores[clave] ?? todo);
}

/**
 * El párrafo español de un municipio español para una vista, o undefined en todo lo demás.
 *
 * Cuatro comprobaciones en este orden: lengua, país, gemelo en sombra, ficha. La primera es la
 * que descarta casi todas las llamadas, y la del país es la que impide que la Barcelona
 * venezolana reciba una frase sobre Cataluña.
 */
export function esCityCopy(view: EsCityView, lang: string, place: EsMunicipioRef): string | undefined {
  if (!esPaginaEsEs(lang, place.countryCode)) return undefined;
  const f = esMunicipioFichas(place, lang);
  if (!f) return undefined;
  const nombre = localizedCity(place.name, "es", place.countryCode);
  return esPlantilla(view, nombre, f, `${place.slug ?? place.name}|${view}`) ?? undefined;
}

/** El renderizado desnudo, sin la puerta — para el guardián, que necesita recorrer toda la
 *  tabla sin construir un lugar falso por cada fila. */
export function esPlantilla(
  view: EsCityView,
  nombre: string,
  f: EsMunicipioFichas,
  semilla: string,
): string | null {
  const pool = PLANTILLAS[view];
  if (!pool) return null;
  // La vista de surf solo existe para municipios A ORILLAS del mar. Un párrafo sobre mareas en
  // Albacete sería absurdo, y la propia página solo se publica para los lugares que la cobertura
  // de surf alcanza (lib/seo/surf-coverage-data). Misma decisión que la capa neerlandesa toma con
  // su `streek`.
  if (view === "surf" && !f.mar) return null;

  const ambito = ambitoEn(f, nombre);
  const prov = provSinTautologia(f, nombre);
  // Un hueco sin valor descarta la plantilla que lo usa, en lugar de escribir «en País Vasco» o
  // «Zaragoza (Zaragoza)». La regla corrige, no adivina — y por eso cada vista tiene al menos una
  // plantilla que no necesita ni {ambito} ni {prov}: Ceuta y Melilla se quedan sin los dos, y aun
  // así tienen párrafo en las diecinueve vistas. El guardián lo comprueba vista por vista.
  const usable = (t: string) =>
    (ambito !== undefined || !t.includes("{ambito}")) && (prov !== undefined || !t.includes("{prov}"));

  const todas = [
    ...pool.base,
    ...(f.viento ? pool.viento ?? [] : []),
    ...(f.mar ? pool.mar ?? [] : []),
    ...(f.calima ? pool.calima ?? [] : []),
  ].filter(usable);
  if (todas.length === 0) return null;

  // Hash sobre el slug Y la vista: dos municipios vecinos abren pocas veces igual en la misma
  // vista, y el mismo municipio abre forzosamente de otra manera de una vista a otra — si no, un
  // lector que pasa del radar al polen relee la misma frase.
  return interpolar(todas[stableHash(semilla) % todas.length], {
    nombre,
    prov,
    ambito,
    clima: CLIMA_NOMBRE[f.clima],
    // Dos tablas para la misma oración, y la alternancia se toma del RANGO DE LA VISTA, no de un
    // hash. El mismo municipio aparece en diecinueve vistas: con hash, en la capa francesa
    // Estrasburgo repetía todavía cuatro veces la misma oración de ciento cincuenta caracteres
    // de cinco. Por rango, dos vistas vecinas caen forzosamente en tablas distintas, y el
    // municipio solo decide cuál de las dos va primero.
    mecanica: [CLIMA_MECANICA, CLIMA_MECANICA_2, CLIMA_MECANICA_3][
      (ES_CITY_VIEWS.indexOf(view) + stableHash(f.entorno)) % 3
    ][f.clima],
    entorno: f.entorno,
    // UN campo propio por párrafo, y los dos del municipio se alternan por el RANGO DE LA VISTA.
    // Con uno solo, el mismo municipio cerraba sus diecinueve párrafos con la misma frase y quien
    // pasaba del radar a los pollens la releía. Por rango, dos vistas vecinas caen forzosamente
    // en campos distintos, y el municipio solo decide cuál de los dos va primero — mismo motivo
    // que la alternancia de las dos mecánicas del clima, y que `praegung`/`zweitens` en alemán.
    propio: (ES_CITY_VIEWS.indexOf(view) + stableHash(f.rasgo)) % 2 === 0 ? f.rasgo : f.matiz,
    viento: f.viento,
  });
}

// ── EL TÍTULO DE LA PÁGINA PRINCIPAL NO VIVE AQUÍ, Y ESO ES DELIBERADO ──────────────────────
//
// Hubo aquí un `esCityTitle` gated a es+ES, hermano de deCityTitle y ptCityTitle, y se ha
// quitado el 07.10.2026 porque dejó de tener sentido. Una capa de título PROPIA de una lengua
// existe en esta casa porque la plantilla común está mal para ese mercado. La española lo
// estaba por dos cosas a la vez:
//
//   EL HORIZONTE  decía «a 16 días» sobre una página que muestra 14 (lo dice el propio
//                 comentario de CityWeather.tsx), y `tiempo 14 dias` pesa 59,8 en Google
//                 Trends ES frente a 0,1 de `tiempo 16 dias`.
//   LA FORMA      41 caracteres fijos con un presupuesto de 49, y SIN separador aparte de los
//                 dos puntos. Solo entraban los nombres de ocho letras, y clampTitle cortaba
//                 dentro de la enumeración: el 07.10.2026 la página servida decía literalmente
//                 «El tiempo en Santander: hoy, por horas y — Weathervio». Una «y» colgando.
//
// Las dos cosas se han corregido en la plantilla COMÚN (lib/seo/i18n-seo, bloque `es`), porque
// las dos valían igual para la página española de una ciudad EXTRANJERA — /es/weather/france/
// lyon muestra también 14 días y colgaba igual. Corregida ahí, una función gated que devolviera
// exactamente lo mismo no protegería nada y haría creer al siguiente lector que la puerta
// importa. Si algún día el título español de un lugar ESPAÑOL debe decir algo que el de un
// lugar extranjero no puede decir —la provincia, por ejemplo— este es el sitio donde vuelve.
//
// Los títulos de las VISTAS sí siguen aquí abajo, y ahí la puerta no es cosmética: el ICA es un
// índice nacional español y en el título de la página española de Milán sería un error de hecho.

// ── LOS TÍTULOS DE LAS VISTAS SECUNDARIAS ───────────────────────────────────────────────────
//
// Deliberadamente corta. Los demás títulos españoles se releyeron el 06.10.2026 contra la SERP y
// están bien: «Índice UV en {city}» usa la palabra medida, y la vista por horas conserva la suya.
// Solo se toca lo que está medido mal.
//
// NUEVE VISTAS ESTÁN RETIRADAS Y HAY QUE SABERLO ANTES DE OPTIMIZAR: lib/seo/retired-views.ts
// deja fuera de índice Y fuera de sitemap windenergy, soaring, confidence, air-history, mountain,
// outdoor, faq, history y longrange. Siete de ellas están entre las diecinueve para las que este
// módulo escribe párrafo — se sigue mostrando a quien abre la página, pero la página ya no se
// ofrece a la búsqueda, y un título optimizado ahí sería trabajo perdido.
export type EsViewTitleView = "air" | "pollen" | "nowcast";

const TITULOS_VISTA: Record<EsViewTitleView, string> = {
  // «AQI» NO ES LA PALABRA ESPAÑOLA PARA ESTO. Medido el 06.10.2026 en «calidad del aire
  // madrid»: los primeros resultados son «Portal de Calidad del aire» y «Índice de la calidad
  // del aire (ICA) de Madrid», y las búsquedas asociadas añaden mapa, hoy, calima y
  // «Ayuntamiento». El ICA es además un índice NACIONAL español, igual que el ATMO en Francia:
  // ponerlo en el título de la página española de Milán sería un error de hecho, no de estilo, y
  // de ahí que la puerta exija el país y no solo la lengua.
  //
  // MEDIDO EL 09.10.2026 sobre los 514 nombres de la tabla con el clamp de verdad: ICA 98 %,
  // `partículas` 73 %, `calima` 1 %. La calima queda escrita aun así, y no por descuido:
  // quitarla no sube NADA — sin ella ICA sigue en 98 % y `partículas` en 73 %, exactamente lo
  // mismo. Un recorte que no mueve ninguna cifra no es una mejora, es una decisión de
  // vocabulario tomada sin dato, y el dato dice que la palabra del nativo no estorba. Donde
  // recortar sí paga está dos líneas más abajo.
  air: "Calidad del aire en {city}: ICA, partículas y calima",
  // «polen» va primero porque es la palabra que se teclea, y detrás las tres que la SERP pide
  // por su nombre: gramíneas, olivo y arizónicas. El olivo es específicamente español —no sale
  // en la lista alemana ni en la francesa— y no estaba escrito en ninguna parte del sitio.
  //
  // «NIVELES DE» ERAN ONCE UNIDADES DE RELLENO DELANTE DE LAS TRES PALABRAS QUE IMPORTAN, y el
  // clamp las cobraba de las tres. Medido el 09.10.2026 sobre los 514 nombres, antes → después:
  //
  //     gramíneas    85 % → 100 %
  //     olivo        69 % →  95 %
  //     arizónicas    0 % →  60 %
  //     cola entera perdida   77 lugares (15 %) → 0
  //
  // `arizónicas` llegaba a CERO lugares: estaba escrito y no se publicaba en ninguno. No se ha
  // quitado ni una sola palabra buscada — se ha quitado el relleno que las tapaba.
  pollen: "Polen en {city}: gramíneas, olivo y arizónicas",
  // «radar de lluvia» es la forma medida, y «en directo» es lo que piden las asociadas
  // (`radar de lluvia en directo`, `radar lluvia España tiempo real`, `próximas horas`).
  //
  // ESTA PLANTILLA LLEVABA «EN DIRECTO» DELANTE DE LOS DOS PUNTOS, o sea dentro de la CABEZA, y
  // con ello la cabeza medía 56 unidades contra un presupuesto de 49 en el nombre más ancho.
  // El clamp no puede soltar una cabeza: recorta desde el final, así que lo medido el 09.10.2026
  // sobre los 514 nombres fue
  //
  //     cola entera perdida   509 de 514 (99 %)
  //     `próximas horas`      1 %
  //     títulos acabados en un «en» suelto   69
  //       p. ej. «Radar de lluvia en San Sebastián de los Reyes en»
  //
  // Pasar «en directo» DETRÁS de los dos puntos lo arregla de raíz: la cabeza baja a 45 y la
  // cola vuelve a ser recortable. Y «próximas horas» se escribe «2 horas» porque así sobrevive:
  // es la misma promesa medida, en la longitud que cabe.
  //
  //     en directo   85 %        (antes: dentro de una cabeza que se cortaba a media frase)
  //     horas        60 %        (antes: 1 %)
  //     cola entera perdida   77 de 514 (15 %)   (antes: 509)
  nowcast: "Radar de lluvia en {city}: en directo, 2 horas",
};

/** Las plantillas crudas, para el guardián. */
export const ES_VISTA_TITULOS: Readonly<Record<EsViewTitleView, string>> = TITULOS_VISTA;

/**
 * El título de una vista secundaria para un municipio español, en español — o undefined.
 *
 * LA PUERTA, y aquí no es cosmética sino necesaria: el ICA es un índice
 * nacional español. Llevarlo al título de la página española de Milán o de Lisboa sería un error
 * de hecho.
 *
 * ── EL CLAMP ESTÁ AQUÍ, Y HASTA EL 09.10.2026 NO ESTABA EN NINGUNA PARTE ─────────────────────
 *
 * Las rutas escriben `esViewTitle(…) ?? … ?? ps(…)` y sólo la rama `ps()` pasa por
 * `maybeClampTitle` — así que este atajo entregaba el título SIN CORTAR a la metadata de Next
 * (comprobado en air-quality, pollen y rain-nowcast, ninguna de las tres llama a clampTitle).
 * La misma desviación estaba en once capas de idioma; seis se arreglaron entre el 06 y el 09 de
 * octubre de 2026.
 *
 * LO QUE ESO COSTABA, en cifras: de los 1.542 títulos de esta tabla (514 municipios × 3 vistas)
 * **919 pasaban del presupuesto de 49**, el más ancho con 72 unidades («Calidad del aire en San
 * Sebastián de los Reyes: ICA, partículas y calima»). En la vista `air` eran 509 de 514 — o sea
 * el 99 % de las páginas de calidad del aire de España salía con el título cortado por Google en
 * mitad de una palabra en lugar de por nosotros en una coma.
 *
 * PRIMERO MEDIR, LUEGO ACORTAR, LUEGO CORTAR — en ese orden, porque poner el clamp delante sin
 * medir EMPEORA una plantilla que lleve su palabra fuerte detrás del separador. Medido el
 * 09.10.2026 con el clamp de verdad sobre los 514 nombres de la tabla (presupuesto 49), con las
 * plantillas tal como están ahora — «ancha en bruto» es lo que el clamp tiene que tocar, «cola
 * entera perdida» lo que paga por ello:
 *
 *     vista     cabeza en el nombre más ancho   ancha en bruto   cola entera perdida
 *     ───────────────────────────────────────────────────────────────────────────────────
 *     air       46                              509 (99 %)       8  (2 %)
 *     pollen    35                              205 (40 %)       0  (0 %)
 *     nowcast   45                              205 (40 %)       77 (15 %)
 *
 * Las dos columnas de la derecha no son la misma cifra, y la diferencia es el trabajo entero de
 * esta función: `air` es la que más se pasa de ancha y casi nunca pierde la cola (su cola es una
 * lista con comas, o sea recortable), mientras `nowcast` se pasa la mitad de veces y la pierde
 * en 77 (su cola tiene una sola coma y un solo corte posible).
 *
 * El nombre más ancho de la tabla es «San Sebastián de los Reyes» (26 unidades) y la cabeza
 * —que es la frase medida— cabe en las tres. Qué palabras de la COLA sobreviven está anotado
 * vista por vista en la propia plantilla; dos se reescribieron ese día (pollen y nowcast) y la
 * tercera se dejó como estaba con su cifra al lado.
 *
 * `keep` recibe el nombre del municipio, y aquí eso basta: la interpolación es un `replace`
 * llano, sin artículo ni flexión, así que la forma que entra es la que el llamante pasó
 * (medido: 0 títulos sin su nombre sobre los 514).
 */
export function esViewTitle(
  view: EsViewTitleView,
  label: string,
  lang: string,
  place: EsMunicipioRef,
): string | undefined {
  if (!esPaginaEsEs(lang, place.countryCode)) return undefined;
  return clampTitle(TITULOS_VISTA[view].replace("{city}", label), undefined, label);
}
