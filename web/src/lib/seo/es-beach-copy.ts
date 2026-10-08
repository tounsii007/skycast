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

  // ── BALEARES: MALLORCA ────────────────────────────────────────────────────────────────────
  "palma-de-mallorca": {
    entorno: "en el fondo de la bahía de Palma, abierta al suroeste y cerrada al noroeste por la sierra de Tramuntana",
    rasgo: "la bahía se abre al suroeste y la sierra la tapa por el noroeste, de modo que el oleaje solo le entra por un cuadrante y el resto del año la orilla se queda llana",
    matiz: "el embat se levanta a media mañana en verano y cae al anochecer, y es esa brisa diaria, y no un frente, la que hace llevadero el mediodía a pie de agua",
    viento: "el embat",
  },
  "cala-dor-mallorca": {
    entorno: "en la costa de levante de Mallorca, en una sucesión de entrantes labrados en roca de marés",
    rasgo: "los entrantes son grietas de la roca y no desembocaduras, así que no hay cauce que les traiga arena: la que tienen viene del fondo marino y por eso es clara y muy fina",
    matiz: "al mirar al este reciben el sol desde primera hora y lo pierden pronto por la tarde, justo al revés que la costa de poniente de la isla",
  },
  "es-trenc": {
    entorno: "detrás de un cordón de dunas que separa el mar de las salinas del Migjorn mallorquín",
    rasgo: "las salinas de detrás son una cubeta que el mar alimentó en otro tiempo, y el cordón de dunas que las cierra sigue vivo: lo levanta el viento y lo sujeta el pinar",
    matiz: "el Migjorn es la mitad seca de la isla, y la sierra del noroeste, a cuarenta kilómetros, recoge varias veces más lluvia en el mismo año",
  },
  "cala-mesquida": {
    entorno: "en el extremo nordeste de Mallorca, al pie de un sistema de dunas que entra tierra adentro",
    rasgo: "el viento del norte empuja la arena de la orilla ladera arriba y ha construido un campo de dunas que avanza hacia el interior: es un relieve que se mueve, no un decorado",
    matiz: "es una de las orillas más batidas de la isla, y lo que cambia el baño de un día a otro no es la temperatura del agua sino la resaca que deja el norte",
  },
  "playa-de-muro": {
    entorno: "en el fondo de la bahía de Alcúdia, con el humedal de s'Albufera justo detrás",
    rasgo: "el fondo se mantiene somero centenares de metros mar adentro y el humedal de detrás está al nivel del mar, así que la orilla no tiene ningún relieve que la abrigue",
    matiz: "el humedal amanece con niebla rasa en los meses frescos, y el aire de esta orilla se nota más húmedo que el del resto de la isla durante todo el año",
  },
  "cala-sa-calobra": {
    entorno: "en la desembocadura del torrent de Pareis, al fondo de un barranco de paredes de cientos de metros",
    rasgo: "lo que cubre la orilla son cantos que el torrente baja del barranco y no arena, y el cauce solo corre después de las lluvias fuertes: es entonces cuando repone el material",
    matiz: "las paredes del barranco le quitan el sol buena parte del día y en invierno casi no lo ve, de modo que sigue siendo un tramo umbrío en pleno verano",
  },
  "cala-agulla": {
    entorno: "entre dos puntas rocosas del nordeste de Mallorca, con un pinar asentado sobre la duna de detrás",
    rasgo: "el pinar que crece sobre la duna la sujeta y hace de pantalla, de manera que a su sombra el aire se nota varios grados más fresco que a pie de agua a pocos metros",
    matiz: "mira al nordeste y recibe de lleno el oleaje de ese cuadrante, que se activa en otoño: es en esos meses cuando la orilla se estrecha y no en verano",
  },
  "cala-millor": {
    entorno: "en un arco abierto de la costa de levante mallorquina, sin cabo que lo cierre por ninguno de los dos lados",
    rasgo: "el arco está abierto de par en par al este y no tiene punta que lo proteja, así que recibe todo el recorrido de ola que se forma entre la isla y Cerdeña",
    matiz: "ese recorrido largo explica que haya oleaje aquí con viento flojo: la ola llega días después de haberse formado a cientos de kilómetros",
  },

  // ── BALEARES: MENORCA ─────────────────────────────────────────────────────────────────────
  menorca: {
    // Fila de ISLA. Sus coordenadas caen a 220 m de cala-macarella, que tiene su propia página:
    // este texto habla de la ISLA entera y el de la cala, de la cala.
    entorno: "en la más oriental de las Baleares, una isla baja y abierta por todo el norte",
    rasgo: "la isla no tiene montaña que corte el viento, y eso le parte la costa en dos mitades que no se parecen: la del norte, de roca oscura y batida, y la del sur, de entrantes de arena clara y resguardados",
    matiz: "el viento del norte es cosa del invierno y del comienzo de la primavera, y es entonces cuando puede soplar tres días seguidos sin aflojar y dejar los pinos del norte inclinados tierra adentro",
    viento: "la tramuntana",
  },
  "cala-macarella": {
    entorno: "al fondo de un barranco del Migjorn menorquín, entre paredes de roca caliza blanca",
    rasgo: "el barranco que muere aquí es lo que la abrigó: sus dos paredes la cierran de todos los rumbos menos del sur, y es la roca blanca del fondo la que da al agua el color que tiene",
    matiz: "las hojas de la pradera marina se amontonan en la orilla tras los temporales de invierno y se retiran solas en primavera, y ese depósito es lo que sujeta la arena",
  },
  "cala-macarelleta": {
    entorno: "en un entrante contiguo al de su cala mayor, separado de ella por un espolón de roca",
    rasgo: "el espolón que la separa de la cala vecina es estrecho pero alto, y basta para que el viento de poniente entre en una y no en la otra con el mismo parte meteorológico",
    matiz: "es tan pequeña y tan encajada que la pared de levante le adelanta la sombra: a media tarde está en penumbra mientras la de al lado sigue al sol",
  },
  "cala-en-turqueta": {
    entorno: "en un entrante estrecho del sur de Menorca, con el pinar llegando hasta el borde de la arena",
    rasgo: "la arena es carbonato molido de la propia roca y del fondo marino, sin aporte de ningún cauce, y eso la deja casi blanca: de ahí viene el color del agua que la cubre",
    matiz: "la costa del sur queda a resguardo del viento del norte, de modo que en los días de tramuntana esta orilla es la que sigue siendo bañable en toda la isla",
  },
  "cala-pregonda": {
    entorno: "en el tramo de barlovento del norte menorquín, frente a unos escollos que cierran la ensenada",
    rasgo: "la roca de esta costa es antigua y ferruginosa, y su desgaste tiñe la arena de un rojo que no aparece en ninguno de los entrantes blancos del sur de la isla",
    matiz: "está abierta justo al cuadrante del que llega el viento dominante, así que es la primera orilla de la isla en picarse y la última en calmarse",
  },

  // ── BALEARES: IBIZA ───────────────────────────────────────────────────────────────────────
  ibiza: {
    // Fila de ISLA: habla de la isla entera, no de ninguna de sus calas, que tienen página propia.
    entorno: "en la mayor de las Pitiusas, entre una costa de poniente de entrantes y la llanura del sureste",
    rasgo: "la isla es un bloque de calizas con cerros de poco más de cuatrocientos metros, lo bastante para que la costa de poniente quede a resguardo del norte y la del nordeste no",
    matiz: "la pradera marina que la rodea filtra el agua y la mantiene clara todo el año, y es lo que explica que la transparencia aquí no dependa de si ha llovido o no",
  },
  "cala-comte": {
    entorno: "frente al canal que separa Ibiza de los islotes de s'Espartar y sa Conillera",
    rasgo: "el canal entre la costa y los islotes estrecha el paso del agua y le da corriente, y por eso el fondo de arena se mantiene limpio donde en un entrante cerrado se enturbiaría",
    matiz: "mira de lleno a poniente, así que es de las últimas orillas de la isla en perder el sol y una de las primeras en recibir la marejada del oeste",
  },
  "cala-salada": {
    entorno: "al abrigo de un acantilado de pinos en el noroeste de Ibiza, al final de un camino de bosque",
    rasgo: "el acantilado de pinos cae casi a plomo sobre el agua y la encierra, de manera que el aire de dentro se queda quieto y al sol se nota más calor que en la orilla abierta de al lado",
    matiz: "el noroeste es el rumbo por el que entran los temporales de invierno, y cada uno de ellos le rehace el perfil de arena antes del verano siguiente",
  },
  "cala-bassa": {
    entorno: "en el interior de la bahía de Sant Antoni, vuelta al este dentro de una costa que mira al oeste",
    rasgo: "está vuelta al este dentro de una bahía abierta al oeste, y esa doble orientación la deja al abrigo de los dos rumbos: no le entra el oleaje de fuera ni el viento de tierra",
    matiz: "por quedar dentro de la bahía, el agua se renueva despacio y se templa antes que en la costa abierta, y en mayo esa diferencia ya se nota al entrar",
  },

  // ── BALEARES: FORMENTERA ──────────────────────────────────────────────────────────────────
  formentera: {
    // Fila de ISLA.
    entorno: "en la menor de las Pitiusas, una isla llana de apenas veinte kilómetros con un solo relieve en su extremo oriental",
    rasgo: "la isla es tan baja que no fabrica tiempo propio: no hay ladera que levante nubes ni cumbre que corte el viento, y lo que pasa en el mar pasa en toda ella a la vez",
    matiz: "no hay río ni rambla que vierta al mar, de modo que el agua de la orilla no se enturbia ni después de las lluvias más fuertes del otoño",
  },
  "ses-illetes": {
    entorno: "sobre la lengua de arena que cierra Formentera por el norte, con los islotes de es Freus enfrente",
    rasgo: "la lengua de arena se alarga y se acorta con los temporales, y en los días de mar baja asoma el paso de bajíos que llega hasta los islotes de enfrente",
    matiz: "la corriente que atraviesa el canal de es Freus es constante y renueva el agua a diario, lo que la mantiene fresca en comparación con el resto de la isla",
  },
  "cala-saona": {
    entorno: "al pie del único acantilado de la costa de poniente de Formentera",
    rasgo: "es el solo entrante de toda la costa de poniente de la isla, y el acantilado que la respalda la convierte en el único tramo con sombra natural de esa orilla",
    matiz: "mira a poniente y recibe el sol hasta el último momento del día, por lo que es donde el agua de la orilla queda más templada al caer la tarde",
  },

  // ── CANARIAS ──────────────────────────────────────────────────────────────────────────────
  // Las diez llevan `canarias: true`: allí el alisio y la calima son hechos del año, y el
  // retraso estacional del mar NO lo es — el agua se mueve entre 18 y 23 grados los doce meses.
  tenerife: {
    // Fila de ISLA.
    entorno: "en la mayor de las Canarias, con el Teide levantando casi cuatro mil metros en su centro",
    rasgo: "el cono central se alza por encima de la capa de nubes del alisio y parte la isla en dos islas de tiempo: el norte debajo del mar de nubes y el sur despejado a la misma hora",
    matiz: "lo poco que llueve cae entre noviembre y marzo y casi solo en la vertiente norte, mientras el sur puede pasar el año entero sin un día de agua que cuente",
    canarias: true,
  },
  "gran-canaria": {
    // Fila de ISLA. Sus coordenadas caen a 490 m de playa-de-las-canteras, que tiene su propia
    // página: este texto habla de la ISLA y el de allí, de la barra sumergida de esa playa.
    entorno: "en la isla más redonda del archipiélago, con una cumbre central de casi dos mil metros y barrancos que bajan de ella en todas direcciones",
    rasgo: "los barrancos salen de la cumbre como los radios de una rueda y cada uno canaliza su propio aire, de modo que dos orillas de la misma isla separadas por una loma no tienen el mismo viento",
    matiz: "el norte recoge la humedad del alisio y el sur queda a su sombra, y esa diferencia se mantiene los doce meses en vez de cambiar con la estación",
    canarias: true,
  },
  maspalomas: {
    entorno: "en la punta sur de Gran Canaria, al borde de un campo de dunas que separa el mar de una charca salobre",
    rasgo: "las dunas de detrás no las trajo ningún cauce: las construyó el viento con arena del fondo marino, y siguen moviéndose porque ese viento no para",
    matiz: "está entre los puntos con más horas de sol de España, y lo está por quedar a sotavento de la cumbre: la nube del alisio se descarga al otro lado de ella",
    canarias: true,
  },
  "playa-de-las-canteras": {
    entorno: "en el istmo de Las Palmas, con una barra de roca sumergida cerrando la orilla por fuera",
    rasgo: "una barra de roca sumergida corre paralela a la orilla y rompe el oleaje antes de que llegue, así que el agua de dentro queda en calma mientras por fuera hay mar",
    matiz: "la barra deja de proteger cuando el mar viene del norte en invierno, y son esas semanas, y no las de verano, las que deciden cómo se baña aquí",
    canarias: true,
  },
  lanzarote: {
    // Fila de ISLA.
    entorno: "en la más oriental de las Canarias centrales, con un campo de lava cubriendo buena parte de su mitad de poniente",
    rasgo: "la isla apenas pasa de los seiscientos metros y no levanta la nube del alisio, de modo que no tiene mar de nubes ni vertiente húmeda: el viento la cruza de parte a parte",
    matiz: "por estar tan cerca del continente africano recibe la calima antes y más a menudo que las islas de poniente, sobre todo en invierno, cuando llega con aire seco",
    canarias: true,
  },
  "playa-de-papagayo": {
    entorno: "en el extremo sur de Lanzarote, en una serie de entrantes abiertos al canal que la separa de Fuerteventura",
    rasgo: "los entrantes miran al sur y quedan de espaldas al viento dominante, lo que los convierte en el único tramo de la isla donde el agua está habitualmente quieta",
    matiz: "el canal que separa las dos islas embudea la corriente, y es esa corriente la que mantiene el agua más fresca de lo que correspondería a la latitud",
    canarias: true,
  },
  "playa-de-famara": {
    entorno: "en el arenal largo que ocupa el norte de Lanzarote, al pie del escalón que forma el macizo de Famara",
    rasgo: "el risco de seiscientos metros cae sobre la arena y acelera el aire que lo rebasa, así que aquí sopla con fuerza en días en que el resto de la isla está en calma",
    matiz: "es la orilla de la isla expuesta al recorrido de ola del Atlántico norte, que se activa en invierno: entre diciembre y marzo la mar de fondo manda sobre todo lo demás",
    canarias: true,
    atlantico: true,
  },
  fuerteventura: {
    // Fila de ISLA.
    entorno: "en la isla más larga y más antigua del archipiélago, un pasillo de poco relieve entre dos mares",
    rasgo: "la isla es estrecha y baja y el alisio la atraviesa sin obstáculo, lo que la ha dejado sin bosque y con arena del fondo marino soplada por encima de ella",
    matiz: "no tiene vertiente que recoja la nube del alisio y es la isla con menos lluvia de España: el año se mide aquí en días de viento y no en milímetros",
    canarias: true,
  },
  "playa-de-sotavento": {
    entorno: "en la península de Jandía, al sur de Fuerteventura, con una laguna que la marea llena y vacía",
    rasgo: "la marea entra por detrás de una barra de arena y forma una laguna somera que se vacía al bajar, de manera que el mismo sitio es lámina de agua o arena seca según la hora",
    matiz: "el alisio sopla aquí con una constancia que no afloja en verano, que es cuando más seguido llega, y por eso la laguna casi nunca amanece quieta",
    canarias: true,
    atlantico: true,
  },
  "playa-de-cofete": {
    entorno: "al otro lado del macizo de Jandía, en la cara de barlovento del sur de Fuerteventura",
    rasgo: "el macizo la separa del resto de la isla y la deja en la cara expuesta: lo que llega aquí es el oleaje del océano abierto, sin isla ni banco que lo frene antes",
    matiz: "la corriente que corre pegada a esta costa es permanente y tira hacia fuera, lo que hace que el baño dependa del estado de la mar y no del mes del calendario",
    canarias: true,
    atlantico: true,
  },

  // ── EL NORTE ATLÁNTICO: CANTABRIA, EL PAÍS VASCO, ASTURIAS Y GALICIA ──────────────────────
  // Las diez llevan `atlantico: true`: la carrera de marea pasa de los cuatro metros en aguas
  // vivas y el ancho de la arena cambia con ella dos veces al día. En el Mediterráneo son
  // centímetros, y por eso allí esas plantillas quedan fuera del sorteo.
  "santander-sardinero": {
    entorno: "en la cara exterior de la península de la Magdalena, abierta al Cantábrico",
    rasgo: "la península de la Magdalena cierra la bahía por un lado y deja esta orilla en la cara de fuera, de modo que recibe la mar de fondo que la bahía de dentro no ve nunca",
    matiz: "la mar de fondo del Cantábrico se levanta de octubre a marzo y es entonces cuando la arena se va de la parte alta de la playa, para volver en primavera",
    atlantico: true,
  },
  "san-sebastian": {
    // la-concha-beach tiene las MISMAS coordenadas y se queda sin ficha a propósito: es esta
    // misma playa con otro slug, y una segunda ficha duplicaría la dublette en vez de cerrarla.
    entorno: "dentro de la bahía de la Concha, con la isla de Santa Clara cerrando su boca",
    rasgo: "la isla de la boca y los dos montes que la flanquean convierten la bahía en una cubeta casi cerrada, y el oleaje de fuera entra partido y con mucha menos fuerza",
    matiz: "la carrera de marea pasa de los cuatro metros en aguas vivas, y en la bajamar la orilla se recorre de punta a punta por donde en la pleamar hay agua",
    atlantico: true,
  },
  "gijon-san-lorenzo": {
    entorno: "entre el cerro de Santa Catalina y la desembocadura del río Piles, en el centro de la villa",
    rasgo: "el río muere en un extremo de la arena y el cerro cierra el otro, así que el material se reparte entre esos dos límites y no puede migrar a lo largo de la costa",
    matiz: "en la pleamar de aguas vivas el agua llega al muro del paseo y no queda arena seca, un ciclo de dos semanas que no depende del tiempo que haga",
    atlantico: true,
  },
  "playa-del-silencio": {
    entorno: "al pie de un anfiteatro de acantilados del occidente asturiano, con una hilera de rocas emergiendo delante",
    rasgo: "la hilera de rocas de delante es un arrecife que rompe la ola antes de la orilla, y es lo que mantiene los cantos en su sitio en una costa que los perdería",
    matiz: "el anfiteatro de acantilados le da sombra buena parte de la mañana y la abre al sol solo en las horas de la tarde",
    atlantico: true,
  },
  "playa-de-torimbia": {
    entorno: "en una concha cerrada del oriente de Asturias, a la que solo se baja por una senda de ladera",
    rasgo: "la concha está cortada en roca caliza y abierta al norte por una boca estrecha, de modo que la mar entra encajonada y rompe con más fuerza de la que traía",
    matiz: "no tiene cauce que le reponga arena y la que hay se mueve con los temporales de invierno: el perfil con el que amanece en julio lo decidió el mes de febrero",
    atlantico: true,
  },
  "playa-de-gulpiyuri": {
    entorno: "en una dolina abierta en un prado, a un centenar de metros de la línea de costa y sin vista al mar",
    rasgo: "el agua no llega por la superficie sino por una galería bajo la roca caliza, y por eso hay oleaje en un hoyo rodeado de hierba desde el que no se ve el mar",
    matiz: "en la bajamar no hay agua y no hay playa: el sitio solo existe como tal durante las horas en que la marea está alta",
    atlantico: true,
  },
  "a-coruna": {
    entorno: "en el istmo que une la ciudad vieja con tierra firme, en su cara abierta al Atlántico",
    rasgo: "estas dos orillas urbanas están entre las más expuestas de la costa gallega: miran al noroeste y nada frena el recorrido de ola que les llega del océano abierto",
    matiz: "la lluvia aquí no viene en tormentas sino en frentes que se encadenan de octubre a marzo, y lo que define el año es el número de días con agua y no la cantidad",
    atlantico: true,
  },
  "playa-de-rodas": {
    entorno: "en el arco interior de las islas Cíes, mirando a la ría de Vigo y de espaldas al océano",
    rasgo: "la arena une dos de las tres islas y tiene el océano a la espalda y la ría delante, así que el oleaje gordo rompe en la cara de fuera y a esta le llega el agua ya en calma",
    matiz: "la laguna que queda detrás del cordón se comunica con el mar por debajo, y su nivel sube y baja con la marea sin que entre agua por la superficie",
    atlantico: true,
  },
  "playa-de-las-catedrales": {
    entorno: "en la costa lucense de la Mariña, al pie de una pared de pizarra perforada por arcos",
    rasgo: "los arcos de la pared son obra del oleaje sobre una roca en capas, y quedan al aire en la bajamar y bajo el agua en la pleamar: la playa que los enseña no existe media jornada",
    matiz: "solo se puede caminar entre los arcos en las bajamares más amplias, de modo que el calendario que manda aquí es el de las mareas y no el del tiempo",
    atlantico: true,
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
