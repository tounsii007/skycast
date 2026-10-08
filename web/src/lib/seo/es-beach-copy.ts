// PÁRRAFO ESPAÑOL PARA LAS PLAYAS ESPANOLAS — /es/beach-weather/<slug>.
//
// Hermano de es-city-copy.ts (municipios) y es-region-copy.ts (comunidades), con la misma puerta
// de dos mitades —lengua española Y pais España— y otra CLAVE, que no es un detalle: las páginas
// de playa se sellan con el slug de la playa de `lib/travel-data` (BEACHES) y no con el slug del
// lugar de la base de datos de lugares. Valencia está en las dos tablas y no significa lo mismo:
// la fila de lugar habla de una ciudad de ochocientos mil habitantes, esta fila habla de la
// Malvarrosa. Es la misma razón por la que la capa neerlandesa separo nl-city-copy de
// nl-beach-copy, y aquí pesa más, porque siete de estas sesenta y cinco filas llevan el nombre
// de una ciudad entera.
//
// ── LA SUPERFICIE, MEDIDA EL 08.10.2026 ANTES DE ESCRIBIR UNA LINEA ────────────────────────
//
// Contra produccion, con `Cookie: wv_ok=1`, una petición cada cuatro segundos (cinco a la vez
// disparan la propia limitadora y devuelven 429 con una página noindex que se parece a un
// hallazgo), leyendo juntos estado, canónica y robots:
//
//     65 playas españolas en BEACHES (de 2.405 en total)
//     65 páginas /es/beach-weather/<slug> con 200
//     65 con canónica propia y SIN noindex          → las sesenta y cinco son indexables
//      0 con robots=noindex, 0 redirecciones, 0 H1 vacíos
//
// Y una página de 300 a 336 KB cada una, con cuatro frases de texto propio arriba. Lo que NO
// tenían era una sola línea sobre el TIEMPO de ese sitio: BeachView no llevaba párrafo en
// ninguna capa de lengua salvo la neerlandesa, que cubre diez playas.
//
// ── LO QUE YA HABIA, Y QUE NO HAY QUE CONFUNDIR CON ESTO ───────────────────────────────────
//
//   beach-desc-overrides   Las 65 playas españolas YA tienen una frase guía escrita a mano en
//                          español (98 a 185 caracteres, mediana 142). Es una frase de POSTAL
//                          —arena, acantilados, paseo marítimo, vida nocturna— y no dice nada
//                          del tiempo. Esta capa no la repite: el guardián mide la superposicion
//                          de cada párrafo con la frase guía de SU playa y la deja en cero.
//   blurb-locales/es.ts    3.946 líneas cortas traducidas, de 9 a 31 caracteres: «Costa del Sol
//                          glamour», «Balearic blue». Son ETIQUETAS, no párrafos. Confundirlas
//                          con texto de lugar sería contar 3.946 cosas que no existen.
//   cityVerticalContext    Geometria solar calculada a partir de la latitud. Es una plantilla y
//                          se comporta como tal: dos playas de la misma latitud reciben la misma
//                          frase, palabra por palabra.
//
// ── EL ACCESO SE PLANIFICA ANTES DE ESCRIBIR, Y ESTA ES LA RAZON ───────────────────────────
//
// En la capa de municipios el guardián empezó a cantar dublettes a partir de unas doscientas
// claves, porque el repertorio de armazones para «cuando llueve aquí» se agota. En una playa la
// trampa está en otro sitio y es más fácil de pisar: «arena fina, agua somera, ideal para
// familias» vale para cuarenta de estas sesenta y cinco. Así que el ACCESO va repartido a mano
// y medido antes, no después:
//
//   `rasgo`  habla de la FÍSICA del sitio — a que rumbo mira la ensenada, de donde viene la
//            arena (un río, un arrecife, un acantilado, un campo de dunas), que relieve hay
//            detrás, como se comporta el agua (corriente, resaca, laguna, estrecho).
//   `matiz`  habla del CALENDARIO — cuando gira el viento, en qué mes está el máximo del agua,
//            cuando llega la calima, cuando cae la lluvia del año.
//
// Y una medida que obliga: de las 65 playas hay VEINTE PARES a menos de doce kilómetros, y
// cuatro de esos pares son materialmente el mismo sitio —
//
//     0,00 km   san-sebastian ~ la-concha-beach          coordenadas IDENTICAS
//     0,22 km   menorca ~ cala-macarella                 la fila de la ISLA está clavada en una cala
//     0,27 km   costa-del-sol ~ marbella                 la fila de la COMARCA está clavada en Marbella
//     0,49 km   gran-canaria ~ playa-de-las-canteras     la fila de la ISLA, en la playa urbana
//
// Las filas de isla y de comarca llevan por tanto las coordenadas de una playa concreta. El
// texto de una fila de isla habla de la isla entera y el de la cala, de la cala — nunca al
// revés, o dos páginas a doscientos metros dirían lo mismo. Y `la-concha-beach` se queda SIN
// ficha a propósito: tiene las mismas coordenadas que `san-sebastian`, es la misma playa, y una
// segunda ficha duplicaría la dublette en vez de cerrarla.
//
// TIPOGRAFIA: raya con espacios a los dos lados y apostrofo recto, como el resto de la capa
// española. lib/seo/typography.guard NO ve este fichero como español (su detección cuelga de un
// bloque `es: {` o de un nombre acabado en `es.ts`), así que es-beach-copy.test.ts lo comprueba.
import { stableHash } from "./stable-hash";
import { esPaginaEsEs } from "./es-city-facts";

export interface EsPlayaFichas {
  /** Un grupo PREPOSICIONAL que sitúa la playa, listo para ir detrás de «La playa queda».
   *  Nunca una oracion, nunca un verbo conjugado, nunca el nombre de la propia playa.
   *
   *  Y nunca un paisaje sin punto de referencia: «en una bahía abierta» no contesta DÓNDE está.
   *  Es la lección de las cinco indicaciones demasiado cortas de la campana alemana, y de ahí el
   *  minimo de longitud que exige el guardián. */
  entorno: string;
  /** La FÍSICA del sitio: rumbo de la ensenada, origen de la arena, relieve de detrás,
   *  comportamiento del agua. Oracion principal en minúscula y sin punto final, para ir detrás
   *  de dos puntos o de una coma.
   *
   *  Un MECANISMO antes que una cifra: el relieve, el rumbo y la profundidad son verdad en cada
   *  paso del robot; una temperatura concreta no. Donde hay cifra, es de las que no se mueven de
   *  un año a otro. */
  rasgo: string;
  /** El CALENDARIO del sitio, con las mismas reglas de forma y otro acceso: cuando gira el
   *  viento, en qué mes está el máximo del agua, cuando llega la calima, cuando cae la lluvia.
   *
   *  Dos campos y no uno porque el párrafo lleva los dos a la vez, y porque con uno solo
   *  cuarenta playas de esta tabla se diferenciarían en una frase: la capa francesa pagó esa
   *  cuenta con 841 párrafos identicos de 3.003. */
  matiz: string;
  /** El viento regional CON su artículo («el levante», «la tramuntana», «el terral»). Lleva el
   *  artículo puesto porque solo aparece en aposición entre rayas: así ninguna preposicion queda
   *  delante («hablar de el levante») y ningun verbo detrás, que es lo que rompe la concordancia
   *  entre «los alisios» en plural y «la tramuntana» en singular. Misma solucion que `viento` en
   *  la capa de municipios, por el mismo motivo. */
  viento?: string;
  /** Costa ATLÁNTICA, cantabrica o del Estrecho, donde la marea mueve METROS de agua dos veces
   *  al día. En el Mediterráneo la carrera de marea es de centimetros, así que una plantilla de
   *  marea allí no sería un matiz de estilo: sería falsa. Se rellena a mano y nunca se deduce
   *  del `entorno` — una regex sobre «atlantico» atrapa también «el Atlántico queda al otro
   *  lado». */
  atlantico?: boolean;
  /** Canarias. El alisio y la calima son hechos del año aquí, y el retraso estacional del mar
   *  NO lo es: el agua se mueve entre dieciocho y veintitres grados los doce meses, así que la
   *  plantilla del retraso queda fuera del sorteo. */
  canarias?: boolean;
}

/** Claves: el slug curado de `lib/travel-data` (BEACHES), en minusculas. */
export const ES_PLAYAS: Readonly<Record<string, EsPlayaFichas>> = {
  // ── ANDALUCÍA MEDITERRÁNEA ────────────────────────────────────────────────────────────────
  "costa-del-sol": {
    // Fila de COMARCA: habla del litoral entero, nunca de la playa de Marbella, que está a 270 m
    // y tiene su propia página.
    entorno: "a lo largo de los ciento sesenta kilómetros de litoral malagueño, con la cordillera Penibética cerrándolo por el norte",
    rasgo: "la sierra que corre pegada a la costa hace de pantalla y deja la franja de arena a resguardo del norte, de modo que el mar y la montaña se reparten el viento a lo largo del día en vez de que mande uno solo",
    matiz: "las puntas de calor del verano no llegan con viento de mar sino de tierra — el terral —, y caen en los días en que la brisa debería estar refrescando la orilla",
    viento: "el terral",
  },
  marbella: {
    entorno: "al pie de Sierra Blanca, en el tramo central del litoral malagueño",
    rasgo: "la mole caliza que se levanta justo detrás corta el aire del norte y encierra la orilla en una bolsa más templada que el resto del litoral, y eso le mantiene el invierno más templado que al litoral de alrededor",
    matiz: "el agua no toca su máximo hasta agosto y en octubre todavía se baña con comodidad, bastante después de que las tardes hayan empezado a acortarse",
  },
  torremolinos: {
    entorno: "en el arco occidental de la bahía de Málaga, abierta al suroeste",
    rasgo: "la bahía mira al suroeste y es por ese cuadrante por donde le entra la mar de fondo del Alborán, así que un día de viento flojo puede amanecer con olas que no ha levantado nadie cerca",
    matiz: "la brisa de mar entra aquí a primera hora de la tarde y baja la sensación térmica dos o tres grados justo en las horas de más sol",
  },
  "malaga-malagueta": {
    entorno: "entre el puerto de Málaga y el casco antiguo, al final del cauce del Guadalmedina",
    rasgo: "esta playa llegó a desaparecer cuando la ciudad le comió el frente y hubo que rehacerla con arena traída a principios de los noventa, y la que tiene es oscura: calienta más al pisarla que la arena clara de las calas de poniente",
    matiz: "casi toda la lluvia del año se concentra en cuatro meses de invierno y el verano se queda prácticamente en nada, así que un chubasco de agosto aquí es noticia y no estación",
  },
  nerja: {
    entorno: "en el extremo oriental del litoral malagueño, donde la sierra de Almijara baja directamente al mar",
    rasgo: "el promontorio del centro parte la orilla en dos calas que miran a rumbos distintos, de manera que con el mismo viento una queda abrigada y la otra recibe la mar de lleno",
    matiz: "la plataforma sumergida es estrecha y el fondo cae rápido, así que el agua de la orilla se renueva pronto y tarda más en calentarse que en una playa de bahía abierta",
  },
  "playa-de-maro": {
    entorno: "al pie de los acantilados de Maro y Cerro Gordo, en una ensenada encajada entre dos espolones de roca",
    rasgo: "el agua dulce del barranco y los manantiales del acantilado desemboca en la propia orilla, y eso deja zonas sensiblemente más frías a pocos metros de otras templadas",
    matiz: "el acantilado de poniente le quita el sol bastante antes del atardecer, de modo que la hora buena de baño aquí es la mañana y no el final de la tarde",
  },
  almeria: {
    entorno: "en el arco de la bahía de Almería, con la sierra de Gádor a poniente y el macizo de levante enfrente",
    rasgo: "no hay río que aporte arena en el rincón más seco de la península ibérica, y el relieve que cierra la bahía es volcánico: lo que hay en la orilla viene del desgaste de la propia roca y de la pradera marina",
    matiz: "los días de poniente fuerte apartan el agua de la orilla y la reemplaza agua de abajo, más fría, de modo que en pleno agosto el baño puede estar varios grados por debajo de lo que marca la víspera",
  },
  mojacar: {
    entorno: "al pie de la sierra Cabrera, en el tramo levantino de la costa almeriense",
    rasgo: "la sierra queda tan cerca del mar que la playa vive a su sombra de lluvias, y es lo que explica que aquí el cielo esté despejado mientras descarga veinte kilómetros tierra adentro",
    matiz: "en septiembre el agua de este tramo se mantiene un par de grados por encima de la de la Costa del Sol, a trescientos kilómetros de aquí, y aguanta templada hasta bien entrado octubre",
  },

  // ── ANDALUCÍA ATLÁNTICA Y EL ESTRECHO ─────────────────────────────────────────────────────
  cadiz: {
    entorno: "sobre la lengua de arena que une la ciudad vieja con tierra firme, con mar a los dos lados",
    rasgo: "la ciudad se asienta en un istmo y tiene agua por las dos caras, así que con cualquier rumbo de viento hay un lado abrigado y otro batido a diez minutos a pie",
    matiz: "la carrera de marea pasa de los tres metros y la anchura de la arena cambia con ella dos veces al día: la misma playa se recorre a pie seco o no existe según la hora",
    atlantico: true,
  },
  tarifa: {
    entorno: "en el punto más al sur de la península, donde el Estrecho estrecha el paso entre dos continentes",
    rasgo: "el Estrecho funciona como un embudo y acelera el aire que lo atraviesa, de modo que aquí sopla más fuerte que a treinta kilómetros a cada lado por pura geometría de la costa",
    matiz: "el año se reparte entre dos vientos que se alternan — el levante seco del este y el poniente húmedo del oeste —, y de cuál manda depende si el agua queda llana o rota",
    viento: "el levante",
    atlantico: true,
  },
  "conil-de-la-frontera": {
    entorno: "en el tramo del litoral gaditano vuelto al suroeste, sobre una plataforma de arena muy tendida",
    rasgo: "la plataforma sumergida es tan tendida que la ola rompe lejos y pierde fuerza antes de llegar, y en las bajamares vivas quedan al aire los corrales de piedra que se usaban para pescar",
    matiz: "por mucho que el aire marque lo mismo que en la costa mediterránea, el agua se queda tres o cuatro grados por debajo todo el verano: es Atlántico y no mar cerrado",
    atlantico: true,
  },
  "zahara-de-los-atunes": {
    entorno: "entre el cabo de Trafalgar y la punta de Gracia, respaldada por un cordón de dunas",
    rasgo: "la arena se la trae el río Barbate y la reparte la corriente que corre pegada a la costa, por eso la playa es larga y uniforme en vez de una sucesión de calas",
    matiz: "en mayo y junio el atún pasa por delante camino del Mediterráneo, y es el único calendario de esta orilla que no lo escribe el tiempo sino el agua",
    atlantico: true,
  },
  "playa-de-bolonia": {
    entorno: "en una ensenada abierta del Estrecho, con una duna móvil trepando por la ladera del fondo",
    rasgo: "la duna del fondo no es un adorno del paisaje sino el viento hecho relieve: el aire del este sube la arena por la ladera y la deja decenas de metros por encima de la orilla",
    matiz: "la playa está en su punto más ancho al final de un invierno de poniente, y se estrecha a lo largo del verano cuando el este se lleva la arena hacia dentro",
    atlantico: true,
  },

  // ── MURCIA ────────────────────────────────────────────────────────────────────────────────
  "la-manga": {
    entorno: "sobre la barra de arena que separa el Mar Menor del Mediterráneo abierto",
    rasgo: "una misma barra de arena tiene a un lado una laguna de tres o cuatro metros de fondo medio y al otro el mar abierto, y los dos no están nunca a la misma temperatura ni con el mismo estado de la mar",
    matiz: "la laguna se adelanta y se atrasa: en abril ya está templada cuando el mar de fuera sigue frío, y en diciembre está más fría que él, porque un fondo somero sigue al aire y no al mar",
  },

  // ── COSTA BLANCA Y VALENCIA ───────────────────────────────────────────────────────────────
  benidorm: {
    entorno: "entre dos bahías de arena que un promontorio separa, con la Serra Gelada cerrando el flanco de levante",
    rasgo: "el promontorio del centro deja siempre una de las dos bahías a resguardo, de modo que con cualquier rumbo de viento hay una orilla abrigada sin moverse del pueblo",
    matiz: "el arco de sierras de detrás frena el aire del interior y recorta el invierno: en enero la media de las máximas se parece aquí más a la del sur de Andalucía que a la de su propia provincia tierra adentro",
  },
  "alicante-postiguet": {
    entorno: "al pie del Benacantil, la roca que sostiene el castillo sobre el centro de la ciudad",
    rasgo: "la roca del castillo se levanta ciento sesenta metros justo detrás de la arena y le echa su sombra a media tarde en invierno, cuando el sol ya va bajo por el suroeste",
    matiz: "la lluvia del año puede caer en dos o tres episodios de otoño, así que el total anual dice muy poco: lo que cuenta aquí es cuantos días llueve y no cuantos litros",
  },
  denia: {
    entorno: "al norte del macizo del Montgó, donde la costa de arena se acaba y empieza la de acantilado",
    rasgo: "el macizo de setecientos cincuenta metros parte el litoral en dos: al norte arena tendida, al sur roca cortada, y la playa queda del lado abrigado del sur",
    matiz: "el Montgó obliga a la brisa de mar a subir por su ladera y le forma nubes propias por la tarde, de modo que la montaña se tapa mientras la orilla sigue despejada",
  },
  "cala-del-moraig": {
    entorno: "al fondo de un barranco que desemboca en el acantilado de la Cumbre del Sol",
    rasgo: "el acantilado sigue bajo el agua y la profundidad llega casi a la orilla, de manera que los cantos no se mueven y el agua se mantiene clara incluso con mar de fondo",
    matiz: "por la grieta del fondo sale agua dulce del interior del macizo después de las lluvias de otoño, y es entonces cuando la cala se nota más fría de lo que le toca",
  },
  "valencia-malvarrosa": {
    entorno: "al norte del puerto de Valencia, en la franja de arena que respalda el paseo marítimo",
    rasgo: "esta playa existe porque el dique del puerto retiene la arena que baja por la costa, y por eso crece hacia el norte mientras el tramo del otro lado del puerto se queda sin ella",
    matiz: "las lluvias torrenciales de otoño mueven más arena en dos días que el resto del año entero, y es después de ellas cuando el perfil de la orilla cambia de verdad",
  },

  // ── CASTELLÓN, TARRAGONA, BARCELONA ───────────────────────────────────────────────────────
  peniscola: {
    entorno: "a los pies del peñón amurallado que una lengua de arena ata a tierra firme",
    rasgo: "el casco viejo está sobre una roca unida a la costa por un istmo, así que hay una playa a cada lado del peñón y las dos miran a rumbos opuestos: con viento del norte una se baña y la otra no",
    matiz: "la sierra de Irta de detrás la deja a la sombra de las lluvias, y lo que cae en el año se concentra en unos pocos días de septiembre y octubre",
  },
  salou: {
    entorno: "en el arco que el cabo de Salou abriga por el sur, en la Costa Daurada",
    rasgo: "el cabo cierra el arco por el sureste y la orilla queda mirando al sur, un rumbo poco frecuente en esta costa: le entra el sol de lleno todo el día y el oleaje del este no",
    matiz: "el fondo se mantiene somero decenas de metros mar adentro, así que el agua se templa aquí semanas antes que en el norte de Cataluña y permite bañarse antes en el año",
  },
  sitges: {
    entorno: "al pie del macizo del Garraf, donde la caliza llega hasta el mar al suroeste de Barcelona",
    rasgo: "el macizo calizo cae sobre la costa y la abriga del norte, y como la roca no retiene agua ni hay río que baje arena, son los espigones los que sostienen cada playa en su sitio",
    matiz: "el Garraf es tan seco que aquí llueve bastante menos que en Barcelona, a treinta y cinco kilómetros, y eso se nota sobre todo en los veranos",
  },

  // ── COSTA BRAVA ───────────────────────────────────────────────────────────────────────────
  "costa-brava-lloret-de-mar": {
    entorno: "en la mitad sur de la Costa Brava, entre acantilados de granito cubiertos de pino",
    rasgo: "la roca de esta costa es granito y no caliza, así que la arena es gruesa y viene del desgaste del propio acantilado y no de ningún río: por eso cruje al pisarla y no se pega",
    matiz: "en las tardes de verano entra el garbí del suroeste y levanta una marejada corta que se va al caer el sol, un ciclo diario que no tiene nada que ver con los frentes del invierno",
  },
  "tossa-de-mar": {
    entorno: "en una cala que dos promontorios cierran, con el macizo de les Cadiretes detrás",
    rasgo: "los dos promontorios encajonan la cala y le quitan el oleaje de casi todos los rumbos, de forma que el agua de dentro queda llana cuando la costa abierta de al lado está rota",
    matiz: "el único oleaje serio del año llega con los vientos de levante del otoño, y son esos días, y no los del invierno, los que se llevan arena de la cala",
  },
  roses: {
    entorno: "en el vértice norte del golfo de Roses, abierto al sureste y cerrado por el cabo de Creus",
    rasgo: "el golfo mira al sureste y es el único tramo de esta costa completamente abierto por el este, con la arena que le bajan el Muga y el Fluvià desde el llano del Empordà",
    matiz: "la tramuntana sale del Empordà por este embudo y es aquí donde sopla con más constancia en invierno — y donde deja el cielo más limpio y el aire más seco del año",
    viento: "la tramuntana",
  },
};

/** Huecos de cualquier plantilla:
 *    {playa}    el nombre ya localizado de la playa, que pone el llamante
 *    {entorno}  el grupo preposicional que la sitúa — OBLIGATORIO en cada plantilla
 *    {rasgo}    la física del sitio, oracion en minúscula — OBLIGATORIO
 *    {matiz}    el calendario del sitio, oracion en minúscula — OBLIGATORIO
 *    {viento}   «el levante», «la tramuntana» — SOLO en aposición entre rayas
 *
 *  LAS SEIS DE BASE las ve cualquier playa. */
const BASE: readonly string[] = [
  "Lo que decide un día de playa en {playa} es el viento sobre el mar y la forma de la costa antes que el termómetro. La playa queda {entorno}. Lo propio de este sitio: {rasgo}. Y en el calendario, {matiz}.",
  "Si en {playa} hace tiempo de playa lo dice el rumbo del viento más veces que la temperatura: de tierra deja el agua llana y templada, de mar la revuelve y la enfria. La playa queda {entorno}. Aquí, además, {rasgo}, y {matiz}.",
  "La costa no es la misma línea en todas partes, y en {playa} eso pesa más que cualquier cifra del día. La playa queda {entorno}. De aquí es que {rasgo}. A lo que se suma que {matiz}.",
  "El ultravioleta cuenta doble en la arena de {playa}: el suelo devuelve la radiacion hacia arriba y el viento disimula el calor que de verdad hay. La playa queda {entorno}. Conviene saber que {rasgo}, y que {matiz}.",
  "Para elegir el día en {playa} pesa tanto el estado de la mar como el cielo, y los dos no mejoran a la vez. La playa queda {entorno}. Hay un detalle del sitio: {rasgo}. Y otro del calendario: {matiz}.",
  "Una previsión de playa para {playa} sirve de poco sin saber cómo está hecha la orilla que la recibe. La playa queda {entorno}. Lo suyo es que {rasgo}, mientras que {matiz}.",
];

/** EL RETRASO DEL MAR, que es verdad en la península y en Baleares y NO en Canarias: allí el
 *  agua se mueve entre dieciocho y veintitres grados los doce meses y no hay máximo de final de
 *  verano que contar. Por eso es un grupo aparte y no la septima de base. */
const RETARDO: readonly string[] = [
  "El agua del mar va uno o dos meses por detrás del aire, así que en {playa} lo más cálido llega al final del verano, mucho después del día más largo. La playa queda {entorno}. Lo propio de este sitio: {rasgo}, y en el calendario, {matiz}.",
];

/** LA MAREA, solo en el Atlántico, el Cantabrico y el Estrecho. En el Mediterráneo la carrera
 *  es de centimetros y estas dos frases serian simplemente falsas. */
const MAREA: readonly string[] = [
  "En {playa} manda la marea: el Atlántico mueve metros de agua dos veces al día, y con ella se mueve el ancho de la arena que se pisa. La playa queda {entorno}. Lo suyo es que {rasgo}. Y además {matiz}.",
  "La hora de la marea se corre casi una hora cada día, y con ella el momento en que {playa} está en su punto más ancho. La playa queda {entorno}. De aquí es que {rasgo}, y que {matiz}.",
];

/** EL ALISIO Y LA CALIMA, solo en Canarias. Tres, no dos: con dos, la bolsa de una playa canaria
 *  con viento con nombre tendria diez plantillas, y 31 ≡ 1 en modulo 10 — el reparto degeneraría
 *  en la suma de los códigos de carácter. El guardián comprueba los tamaños posibles. */
const ALISIO: readonly string[] = [
  "El alisio sopla aquí casi todo el año, y es lo que hace que el tiempo de {playa} se parezca poco al de una playa mediterránea a la misma latitud. La playa queda {entorno}. Lo propio de este sitio: {rasgo}. Y en el calendario, {matiz}.",
  "El agua que baña {playa} se mueve poco a lo largo del año porque es agua de océano abierto, y no tiene el máximo de final de verano de un mar cerrado. La playa queda {entorno}. De aquí es que {rasgo}, y que {matiz}.",
  "La calima no es tiempo del sitio sino polvo traido de fuera, y en {playa} llega en episodios de pocos días que ensucian el aire sin cambiar el cielo. La playa queda {entorno}. Lo suyo es que {rasgo}. Y además {matiz}.",
];

/** EL VIENTO CON NOMBRE, solo donde la ficha lo trae. Siempre en aposición entre rayas, nunca
 *  con una preposicion delante ni un verbo detrás: «los alisios» va en plural y «la tramuntana»
 *  en singular, y una plantilla con verbo no puede concordar con las dos. */
const VIENTO: readonly string[] = [
  "Un día en {playa} se decide muchas veces por un solo viento — {viento} —, que cambia el estado de la mar y la sensación térmica sin que el termómetro acompañe. La playa queda {entorno}. Lo propio de este sitio: {rasgo}. Y en el calendario, {matiz}.",
  "Con el viento regional — {viento} — montado, {playa} deja de parecerse a si misma: la misma temperatura se lleva de otra manera y el agua cambia de cara. La playa queda {entorno}. De aquí es que {rasgo}, y que {matiz}.",
];

/** La bolsa de plantillas de UNA playa, montada con sus propios rasgos. El sorteo se hace
 *  siempre sobre esta bolsa y no sobre la lista entera: una playa mediterránea no debe poder
 *  sacar la plantilla de la marea ni siquiera una vez. */
export function esPlayaBolsa(f: EsPlayaFichas): readonly string[] {
  return [
    ...BASE,
    ...(f.canarias ? ALISIO : RETARDO),
    ...(f.atlantico ? MAREA : []),
    ...(f.viento ? VIENTO : []),
  ];
}

/** Verdadero solo para la página ESPAÑOLA de una playa ESPAÑOLA. Las dos mitades, siempre: el
 *  español es oficial en veintiún paises y hay una Valencia en Venezuela con playa. */
export function esPaginaPlaya(lang: string, countryCode?: string): boolean {
  return esPaginaEsEs(lang, countryCode);
}

/**
 * El párrafo español de una playa española, o undefined.
 *
 * Tres comprobaciones: lengua, pais, ficha. Si falta una, el llamante renderiza como antes — en
 * el peor caso falta un párrafo, nunca aparece uno equivocado.
 */
export function esBeachCopy(
  slug: string,
  lang: string,
  countryCode: string | undefined,
  beachName: string,
): string | undefined {
  if (!esPaginaPlaya(lang, countryCode)) return undefined;
  const f = ES_PLAYAS[slug.toLowerCase()];
  if (!f) return undefined;
  const bolsa = esPlayaBolsa(f);
  const t = bolsa[stableHash("playa-es", slug) % bolsa.length];
  return t
    .replace(/\{playa\}/g, beachName)
    .replace(/\{entorno\}/g, f.entorno)
    .replace(/\{rasgo\}/g, f.rasgo)
    .replace(/\{matiz\}/g, f.matiz)
    .replace(/\{viento\}/g, f.viento ?? "");
}

/** Para el guardián: los cuatro grupos en crudo. */
export const ES_PLAYA_GRUPOS: Readonly<Record<string, readonly string[]>> = {
  BASE,
  RETARDO,
  MAREA,
  ALISIO,
  VIENTO,
};
