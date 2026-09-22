import type { PageLang } from "@/lib/seo/i18n-seo";

/**
 * ── Die vier Bloecke, die /about gefehlt haben ─────────────────────────────────────────────
 *
 * Befund 18.09.2026: die Seite trug 258 Woerter — inhaltlich ordentlich (fuehrende Modelle,
 * Ausfallsicherheit, zehn Jahre Reanalyse, 1,15 Mio. Orte, Aktualisierungstakt), aber zu kurz
 * und ohne einen Menschen dahinter. Genau das sucht ein Pruefer bei einer Website mit
 * 300.000 erzeugten Unterseiten: wer steht dafuer ein, woher kommen die Daten, wie entsteht
 * die Zahl, die ihr am meisten glauben sollt — und wo ist sie schwach.
 *
 * Vier Bloecke, in dieser Reihenfolge:
 *  1. WER — der Betreiber (Name aus SITE_OPERATOR, also aus derselben Quelle wie das
 *     Impressum; hier steht kein zweiter Name, der auseinanderlaufen koennte).
 *  2. QUELLEN — einzeln, verlinkt, mit je einem Satz, was daraus kommt.
 *  3. MODELLMISCHUNG — wie die „Modell-Uebereinstimmung" der Startseite entsteht. Das ist
 *     das staerkste Alleinstellungsmerkmal und stand nirgends erklaert.
 *  4. GRENZEN — wo die Vorhersage schwach ist und dass amtliche Warnungen Vorrang haben.
 *     Ehrlichkeit ueber Grenzen ist bei Google ein Qualitaetssignal, kein Eingestaendnis.
 *
 * SERVERSEITIG gerendert (components/seo/AboutExtra), nicht im Client wie der Rest der Seite:
 * diese Absaetze sind der E-E-A-T-Anker und muessen in der Sprache der URL im gecrawlten HTML
 * stehen — eine Client-Komponente rendert im SSR Englisch (siehe die Notiz in AboutView).
 */

export const ABOUT_COPY_EN: Record<string, string> = {
  whoH: "Who is behind this",
  whoBody:
    "Weathervio is run independently, without a newsroom and without a media group behind it. It grew out of a simple frustration: every weather app shows one number, none of them says how sure that number is, and almost none of them covers the village you actually live in. So it was built the other way round — every place on earth, and honesty about how much the models disagree.",
  sourcesH: "Where the data comes from",
  sourceOpenMeteo: "The aggregation layer these pages query: global and regional model runs, air quality, pollen and the reanalysis archive, through one open API.",
  sourceMetNo: "The Norwegian Meteorological Institute — the independent second source that keeps a place covered when the primary stream is busy.",
  sourceDwd: "Germany's national weather service runs ICON, the high-resolution model that carries central Europe in the blend.",
  sourceEcmwf: "The European Centre for Medium-Range Weather Forecasts — the global reference model, and the ERA5 reanalysis behind every climate average and record on this site.",
  sourceCams: "The Copernicus Atmosphere Monitoring Service supplies the pollutant and pollen fields behind the air-quality and pollen pages.",
  blendH: "How the models are combined",
  blendBody1:
    "Most pages show a single line of numbers, but that line is not a single model. For each hour we query several independent forecast runs and take the blend as the best estimate, because no model wins everywhere: one handles coastal fog better, another the lee of a mountain range, a third the track of a summer thunderstorm.",
  blendBody2:
    "The “model agreement” shown on the home page and on the forecast-confidence pages is the spread between those runs. When they land within about a degree of each other, confidence is high and you can plan on the number. When they spread over five degrees or disagree about whether it rains at all, confidence is low — and that is worth knowing before you decide, which is exactly why we show the disagreement instead of hiding it behind one clean figure.",
  blendBody3:
    "In concrete terms, five runs go into the blend: Open-Meteo's best_match, the ECMWF IFS, the DWD ICON, the NOAA GFS and Environment Canada's GEM. Continuous values such as temperature and wind speed are averaged without weighting, wind direction as a circular mean, because the average of 350 and 10 degrees is 0 and not 180. The weather symbol is not averaged at all but decided by majority. No model is given a regional bonus: where one of them is systematically better, that shows up in the spread and not in a weighting we set by hand.",
  limitsH: "Where the forecast is weak",
  limitsBody1:
    "Summer thunderstorms are the hardest case: models place them within a region but not on a street, so a cell can miss you by ten kilometres and the page will still have been right about the region. Fog in valleys and cold-air pools is a second weak spot, because it forms below the resolution of a global grid. In the mountains the snow line can shift by a few hundred metres of altitude. And pollen is a European product: outside the CAMS domain we report no pollen at all rather than a guess.",
  limitsBody2:
    "Official warnings always take precedence. When your national weather service issues a storm, flood or heat warning, that warning is the authority — this site is model guidance for planning, not a substitute for it.",
};

export const ABOUT_COPY: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    whoH: "Wer dahintersteht",
    whoBody:
      "Weathervio wird unabhängig betrieben, ohne Redaktion und ohne Medienhaus im Rücken. Entstanden ist es aus einem einfachen Ärgernis: jede Wetter-App zeigt eine Zahl, keine sagt, wie sicher diese Zahl ist, und kaum eine kennt das Dorf, in dem man tatsächlich wohnt. Also ist es andersherum gebaut – jeder Ort der Welt, und Ehrlichkeit darüber, wie weit die Modelle auseinanderliegen.",
    sourcesH: "Woher die Daten kommen",
    sourceOpenMeteo: "Die Bündelungsschicht, die diese Seiten abfragen: globale und regionale Modellläufe, Luftqualität, Pollen und das Reanalyse-Archiv über eine offene Schnittstelle.",
    sourceMetNo: "Das norwegische meteorologische Institut – die unabhängige Zweitquelle, die einen Ort weiter auflöst, wenn die primäre Leitung ausgelastet ist.",
    sourceDwd: "Der Deutsche Wetterdienst rechnet ICON, das hochaufgelöste Modell, das Mitteleuropa in der Mischung trägt.",
    sourceEcmwf: "Das Europäische Zentrum für mittelfristige Wettervorhersage – das globale Referenzmodell und mit ERA5 die Reanalyse hinter jedem Klimamittel und jedem Rekord dieser Seite.",
    sourceCams: "Der Copernicus-Atmosphärendienst liefert die Schadstoff- und Pollenfelder hinter den Luftqualitäts- und Pollenseiten.",
    blendH: "Wie die Modelle kombiniert werden",
    blendBody1:
      "Die meisten Seiten zeigen eine Zahlenreihe, aber diese Reihe ist kein einzelnes Modell. Für jede Stunde fragen wir mehrere unabhängige Vorhersageläufe ab und nehmen deren Mischung als beste Schätzung – denn kein Modell gewinnt überall: eines kann Küstennebel besser, ein anderes das Lee eines Gebirges, ein drittes die Zugbahn eines Sommergewitters.",
    blendBody2:
      "Die „Modell-Übereinstimmung“ auf der Startseite und den Prognosesicherheits-Seiten ist der Abstand zwischen diesen Läufen. Liegen sie rund ein Grad beieinander, ist die Zuverlässigkeit hoch und man kann mit der Zahl planen. Streuen sie über fünf Grad oder sind sie sich nicht einmal einig, ob es überhaupt regnet, ist sie niedrig – und genau das sollte man wissen, bevor man entscheidet. Deshalb zeigen wir die Uneinigkeit, statt sie hinter einer glatten Zahl zu verstecken.",
    blendBody3:
      "Konkret gehen fünf Läufe in die Mischung ein: best_match von Open-Meteo, das IFS des EZMW, das ICON des DWD, das GFS der NOAA und das GEM des kanadischen Wetterdienstes. Stetige Größen wie Temperatur und Windgeschwindigkeit werden ungewichtet gemittelt, die Windrichtung als Zirkularmittel, denn der Mittelwert aus 350 und 10 Grad ist 0 und nicht 180. Das Wettersymbol wird gar nicht gemittelt, sondern nach Mehrheit entschieden. Kein Modell bekommt einen regionalen Bonus: Wo eines von ihnen systematisch besser liegt, zeigt sich das in der Streuung und nicht in einer Gewichtung, die wir von Hand gesetzt hätten.",
    limitsH: "Wo die Vorhersage schwach ist",
    limitsBody1:
      "Sommergewitter sind der schwerste Fall: Modelle setzen sie in eine Region, aber nicht in eine Straße – eine Zelle kann zehn Kilometer entfernt an einem vorbeiziehen, und für die Region hatte die Seite trotzdem recht. Nebel in Tallagen und Kaltluftseen ist die zweite Schwachstelle, weil er unterhalb der Auflösung eines globalen Gitters entsteht. Schneefallgrenzen verschieben sich um wenige hundert Höhenmeter. Und Pollen ist ein europäisches Produkt: außerhalb der CAMS-Domäne melden wir lieber gar keine Pollen als eine Vermutung.",
    limitsBody2:
      "Amtliche Warnungen haben immer Vorrang. Gibt der nationale Wetterdienst eine Sturm-, Hochwasser- oder Hitzewarnung heraus, ist diese Warnung maßgeblich – diese Seite ist Modellhilfe für die Planung, kein Ersatz dafür.",
  },
  es: {
    whoH: "Quién está detrás",
    whoBody:
      "Weathervio se gestiona de forma independiente, sin redacción y sin un grupo de medios detrás. Nació de una molestia sencilla: toda aplicación del tiempo muestra un número, ninguna dice cuán seguro es ese número y casi ninguna conoce el pueblo en el que uno vive de verdad. Así que está construido al revés: todos los lugares del mundo y honestidad sobre cuánto discrepan los modelos.",
    sourcesH: "De dónde vienen los datos",
    sourceOpenMeteo: "La capa que agrupa lo que consultan estas páginas: ejecuciones de modelos globales y regionales, calidad del aire, polen y el archivo de reanálisis, a través de una API abierta.",
    sourceMetNo: "El Instituto Meteorológico Noruego: la segunda fuente independiente que mantiene disponible una ubicación cuando la principal está saturada.",
    sourceDwd: "El servicio meteorológico alemán ejecuta ICON, el modelo de alta resolución que aporta a la mezcla el detalle sobre Europa central.",
    sourceEcmwf: "El Centro Europeo de Previsiones Meteorológicas a Medio Plazo: el modelo global de referencia y, con ERA5, el reanálisis que hay detrás de cada media climática y cada récord de este sitio.",
    sourceCams: "El Servicio de Vigilancia Atmosférica de Copernicus aporta los campos de contaminantes y polen que hay tras las páginas de calidad del aire y polen.",
    blendH: "Cómo se combinan los modelos",
    blendBody1:
      "La mayoría de las páginas muestra una sola fila de números, pero esa fila no es un único modelo. Para cada hora consultamos varias ejecuciones independientes y tomamos su mezcla como mejor estimación, porque ningún modelo gana en todas partes: uno resuelve mejor la niebla costera, otro el sotavento de una cordillera, un tercero la trayectoria de una tormenta de verano.",
    blendBody2:
      "La «concordancia entre modelos» que aparece en la portada y en las páginas de fiabilidad de la previsión es la dispersión entre esas ejecuciones. Cuando difieren entre sí un grado o menos, la confianza es alta y se puede planificar con el número. Cuando se dispersan más de cinco grados o ni siquiera coinciden en si va a llover, la confianza es baja, y eso conviene saberlo antes de decidir: por eso mostramos la discrepancia en lugar de esconderla tras una cifra limpia.",
    blendBody3:
      "En concreto, la mezcla reúne cinco pasadas: best_match de Open-Meteo, el IFS del ECMWF, el ICON del DWD, el GFS de la NOAA y el GEM del servicio meteorológico canadiense. Las magnitudes continuas, como la temperatura y la velocidad del viento, se promedian sin ponderar; la dirección del viento, como media circular, porque el promedio de 350 y 10 grados es 0 y no 180. El símbolo del tiempo no se promedia: se decide por mayoría. Ningún modelo recibe una ventaja regional: allí donde uno acierta sistemáticamente más, eso se ve en la dispersión y no en una ponderación fijada a mano.",
    limitsH: "Dónde falla la previsión",
    limitsBody1:
      "Las tormentas de verano son el caso más difícil: los modelos las sitúan en una región, no en una calle, de modo que una célula puede pasar a diez kilómetros y la página habrá acertado igualmente con la región. La niebla en valles y embolsamientos de aire frío es el segundo punto débil, porque se forma por debajo de la resolución de una malla global. En montaña, la cota de nieve puede desviarse unos cientos de metros. Y el polen es un producto europeo: fuera del dominio de CAMS preferimos no dar ningún valor en lugar de dar una conjetura.",
    limitsBody2:
      "Los avisos oficiales siempre tienen prioridad. Si tu servicio meteorológico nacional emite un aviso de tormenta, inundación o calor, ese aviso manda: este sitio es orientación de modelos para planificar, no un sustituto.",
  },
  fr: {
    whoH: "Qui est derrière",
    whoBody:
      "Weathervio est exploité de façon indépendante, sans rédaction et sans groupe de médias derrière. Le projet est né d'un agacement simple : toutes les applis météo affichent un chiffre, aucune ne dit à quel point ce chiffre est sûr, et presque aucune ne connaît le village où l'on habite vraiment. Il est donc construit à l'envers : tous les lieux du monde, et l'honnêteté sur l'écart entre les modèles.",
    sourcesH: "D'où viennent les données",
    sourceOpenMeteo: "La couche d'agrégation interrogée par ces pages : sorties de modèles globaux et régionaux, qualité de l'air, pollen et l'archive de réanalyse, via une API ouverte.",
    sourceMetNo: "L'Institut météorologique norvégien : la seconde source indépendante qui permet à un lieu de rester disponible quand la source principale est saturée.",
    sourceDwd: "Le service météorologique allemand fait tourner ICON, le modèle à haute résolution qui apporte l'Europe centrale au mélange.",
    sourceEcmwf: "Le Centre européen pour les prévisions météorologiques à moyen terme : le modèle global de référence et, avec ERA5, la réanalyse derrière chaque moyenne climatique et chaque record du site.",
    sourceCams: "Le service Copernicus de surveillance de l'atmosphère fournit les champs de polluants et de pollen des pages qualité de l'air et pollen.",
    blendH: "Comment les modèles sont combinés",
    blendBody1:
      "La plupart des pages affichent une seule ligne de chiffres, mais cette ligne n'est pas un modèle unique. Pour chaque heure, nous interrogeons plusieurs sorties indépendantes et prenons leur mélange comme meilleure estimation, car aucun modèle ne gagne partout : l'un gère mieux le brouillard côtier, l'autre le côté sous le vent d'un massif, un troisième la trajectoire d'un orage d'été.",
    blendBody2:
      "L'« Accord des modèles » affiché sur la page d'accueil et sur les pages de fiabilité est l'écart entre ces sorties. Quand elles concordent à un degré près, la confiance est élevée et l'on peut planifier sur le chiffre. Quand elles s'étalent sur cinq degrés ou ne s'accordent même pas sur la pluie, la confiance est faible — et cela mérite d'être su avant de décider. C'est pourquoi nous montrons le désaccord au lieu de le cacher derrière un chiffre net.",
    blendBody3:
      "Concrètement, cinq exécutions entrent dans le mélange : le best_match d'Open-Meteo, l'IFS du CEPMMT, l'ICON du DWD, le GFS de la NOAA et le GEM du service météorologique canadien. Les grandeurs continues, température et vitesse du vent, sont moyennées sans pondération ; la direction du vent, en moyenne circulaire, car la moyenne de 350 et 10 degrés vaut 0 et non 180. Le symbole météo n'est pas moyenné du tout, il est tranché à la majorité. Aucun modèle ne reçoit de bonus régional : là où l'un d'eux est systématiquement meilleur, cela se lit dans la dispersion et non dans une pondération posée à la main.",
    limitsH: "Où la prévision est faible",
    limitsBody1:
      "Les orages d'été sont le cas le plus difficile : les modèles les placent dans une région, pas dans une rue, si bien qu'une cellule peut passer à dix kilomètres et la page aura tout de même eu raison pour la région. Le brouillard de vallée et les lacs d'air froid sont le deuxième point faible, car ils se forment sous la résolution d'une grille globale. La limite pluie-neige peut se déplacer de quelques centaines de mètres d'altitude. Et le pollen est un produit européen : hors du domaine CAMS, nous préférons ne rien annoncer plutôt que d'avancer une supposition.",
    limitsBody2:
      "Les alertes officielles priment toujours. Quand votre service météorologique national émet une alerte tempête, crue ou canicule, c'est elle qui fait autorité : ce site est une aide fondée sur les modèles pour planifier, pas un substitut.",
  },
  it: {
    whoH: "Chi c'è dietro",
    whoBody:
      "Weathervio è gestito in modo indipendente, senza redazione e senza un gruppo editoriale alle spalle. È nato da un fastidio semplice: ogni app meteo mostra un numero, nessuna dice quanto quel numero sia sicuro e quasi nessuna conosce il paesino in cui si abita davvero. Perciò è costruito al contrario: ogni luogo del mondo e onestà su quanto i modelli siano in disaccordo.",
    sourcesH: "Da dove vengono i dati",
    sourceOpenMeteo: "Lo strato di aggregazione che queste pagine interrogano: corse di modelli globali e regionali, qualità dell'aria, pollini e l'archivio di rianalisi, tramite un'API aperta.",
    sourceMetNo: "L'Istituto meteorologico norvegese: la seconda fonte indipendente che permette di fornire i dati di una località quando la fonte principale è satura.",
    sourceDwd: "Il servizio meteorologico tedesco calcola ICON, il modello ad alta risoluzione su cui si basa la combinazione dei modelli per l'Europa centrale.",
    sourceEcmwf: "Il Centro europeo per le previsioni meteorologiche a medio termine: il modello globale di riferimento e, con ERA5, la rianalisi dietro ogni media climatica e ogni record di questo sito.",
    sourceCams: "Il servizio Copernicus di monitoraggio dell'atmosfera fornisce i campi di inquinanti e pollini alla base delle pagine su qualità dell'aria e pollini.",
    blendH: "Come vengono combinati i modelli",
    blendBody1:
      "Quasi tutte le pagine mostrano una sola riga di numeri, ma quella riga non è un singolo modello. Per ogni ora interroghiamo diverse corse indipendenti e prendiamo la loro combinazione come stima migliore, perché nessun modello vince ovunque: uno gestisce meglio la nebbia costiera, un altro il sottovento di una catena montuosa, un terzo la traiettoria di un temporale estivo.",
    blendBody2:
      "L'«Accordo dei modelli» mostrato in home page e nelle pagine sull'affidabilità è la dispersione fra quelle corse. Quando differiscono tra loro di circa un grado al massimo, l'affidabilità è alta e sul numero si può pianificare. Quando divergono di cinque gradi o non concordano nemmeno sul fatto che piova, è bassa — e vale la pena saperlo prima di decidere. Per questo mostriamo il disaccordo invece di nasconderlo dietro una cifra pulita.",
    blendBody3:
      "In concreto nella combinazione confluiscono cinque corse: il best_match di Open-Meteo, l'IFS del CEPMMT, l'ICON del DWD, il GFS della NOAA e il GEM del servizio meteorologico canadese. Le grandezze continue come temperatura e velocità del vento sono mediate senza pesi, la direzione del vento come media circolare, perché la media fra 350 e 10 gradi è 0 e non 180. Il simbolo del tempo non viene mediato affatto: si decide a maggioranza. Nessun modello riceve un bonus regionale: dove uno di essi è sistematicamente migliore, lo si vede nella dispersione e non in una ponderazione fissata a mano.",
    limitsH: "Dove la previsione è debole",
    limitsBody1:
      "I temporali estivi sono il caso più difficile: i modelli li collocano in una regione, non in una via, così una cella può mancarti di dieci chilometri e per la regione la pagina avrà comunque avuto ragione. La nebbia di valle e i laghi d'aria fredda sono il secondo punto debole, perché si formano sotto la risoluzione di una griglia globale. Il limite delle nevicate si sposta di poche centinaia di metri di quota. E i pollini sono un prodotto europeo: fuori dal dominio CAMS preferiamo non dare alcun valore piuttosto che un'ipotesi.",
    limitsBody2:
      "Gli avvisi ufficiali hanno sempre la precedenza. Quando il servizio meteorologico nazionale emette un avviso per temporali, piene o calore, è quello a fare testo: questo sito è un supporto modellistico alla pianificazione, non un sostituto.",
  },
  pt: {
    whoH: "Quem está por trás",
    whoBody:
      "O Weathervio é gerido de forma independente, sem redação e sem um grupo de comunicação por trás. Nasceu de um incómodo simples: todas as aplicações de meteorologia mostram um número, nenhuma diz quão seguro é esse número e quase nenhuma conhece a aldeia onde realmente se vive. Por isso foi construído ao contrário: todos os lugares do mundo e honestidade sobre o quanto os modelos discordam.",
    sourcesH: "De onde vêm os dados",
    sourceOpenMeteo: "A camada que agrega o que estas páginas consultam: corridas de modelos globais e regionais, qualidade do ar, pólen e o arquivo de reanálise, através de uma API aberta.",
    sourceMetNo: "O Instituto Meteorológico Norueguês: a segunda fonte independente que mantém um local disponível quando a principal está sobrecarregada.",
    sourceDwd: "O serviço meteorológico alemão executa o ICON, o modelo de alta resolução que sustenta a Europa central na mistura.",
    sourceEcmwf: "O Centro Europeu de Previsão Meteorológica a Médio Prazo: o modelo global de referência e, com o ERA5, a reanálise por trás de cada média climática e de cada recorde deste site.",
    sourceCams: "O Serviço Copernicus de Monitorização da Atmosfera fornece os campos de poluentes e pólen por trás das páginas de qualidade do ar e pólen.",
    blendH: "Como os modelos são combinados",
    blendBody1:
      "A maioria das páginas mostra uma única linha de números, mas essa linha não é um modelo só. Para cada hora consultamos várias corridas independentes e tomamos a sua mistura como melhor estimativa, porque nenhum modelo ganha em todo o lado: um resolve melhor o nevoeiro costeiro, outro o sotavento de uma serra, um terceiro a trajetória de uma trovoada de verão.",
    blendBody2:
      "A «concordância entre modelos» mostrada na página inicial e nas páginas de fiabilidade é a dispersão entre essas corridas. Quando ficam a cerca de um grau umas das outras, a confiança é alta e dá para planear com o número. Quando se afastam mais de cinco graus ou nem concordam se chove, a confiança é baixa — e isso vale a pena saber antes de decidir. É por isso que mostramos a discordância em vez de a esconder atrás de um número limpo.",
    blendBody3:
      "Em concreto, cinco execuções entram na mistura: o best_match do Open-Meteo, o IFS do ECMWF, o ICON do DWD, o GFS da NOAA e o GEM do serviço meteorológico canadiano. As grandezas contínuas, como a temperatura e a velocidade do vento, são calculadas por média sem pesos; a direção do vento, por média circular, porque a média entre 350 e 10 graus é 0 e não 180. O símbolo do tempo não é sujeito a média: decide-se por maioria. Nenhum modelo recebe bónus regional: onde um deles acerta sistematicamente mais, isso vê-se na dispersão e não numa ponderação definida à mão.",
    limitsH: "Onde a previsão é fraca",
    limitsBody1:
      "As trovoadas de verão são o caso mais difícil: os modelos colocam-nas numa região, não numa rua, pelo que uma célula pode passar a dez quilómetros e a página terá acertado na mesma quanto à região. O nevoeiro nos vales e as bolsas de ar frio são o segundo ponto fraco, porque se formam abaixo da resolução de uma malha global. Na montanha, a cota de neve prevista pode falhar por algumas centenas de metros. E o pólen é um produto europeu: fora do domínio do CAMS preferimos não dar valor nenhum em vez de dar um palpite.",
    limitsBody2:
      "Os avisos oficiais têm sempre precedência. Quando o serviço meteorológico nacional emite um aviso de tempestade, cheia ou calor, é esse aviso que vale: este site oferece orientação baseada em modelos para planear, não um substituto.",
  },
  nl: {
    whoH: "Wie hierachter zit",
    whoBody:
      "Weathervio wordt onafhankelijk beheerd, zonder redactie en zonder mediaconcern erachter. Het ontstond uit een simpele ergernis: elke weer-app toont één getal, geen enkele zegt hoe zeker dat getal is, en bijna geen enkele kent het dorp waar je echt woont. Daarom is het andersom gebouwd: elke plek ter wereld, en eerlijkheid over hoever de modellen uiteenlopen.",
    sourcesH: "Waar de gegevens vandaan komen",
    sourceOpenMeteo: "De verzamellaag die deze pagina's bevragen: globale en regionale modelruns, luchtkwaliteit, pollen en het reanalyse-archief, via één open API.",
    sourceMetNo: "Het Noorse meteorologische instituut – de onafhankelijke tweede bron die ervoor zorgt dat een plaats gedekt blijft wanneer de primaire bron overbelast is.",
    sourceDwd: "De Duitse weerdienst draait ICON, het hogeresolutiemodel dat in de combinatie het detail voor Midden-Europa levert.",
    sourceEcmwf: "Het Europees Centrum voor Weersverwachtingen op Middellange Termijn – het mondiale referentiemodel en met ERA5 de reanalyse achter elk klimaatgemiddelde en elk record op deze site.",
    sourceCams: "De Copernicus-atmosfeerdienst levert de velden met verontreinigende stoffen en pollen achter de luchtkwaliteits- en pollenpagina's.",
    blendH: "Hoe de modellen worden gecombineerd",
    blendBody1:
      "De meeste pagina's tonen één regel cijfers, maar die regel komt niet van één enkel model. Voor elk uur bevragen we meerdere onafhankelijke runs en nemen we de combinatie daarvan als beste schatting, want geen model wint overal: de een gaat beter om met kustmist, de ander met de lijzijde van een bergketen, een derde met het spoor van een zomerse onweersbui.",
    blendBody2:
      "De „Modelvergelijking” op de startpagina en op de betrouwbaarheidspagina's is de spreiding tussen die runs. Liggen ze binnen ongeveer een graad van elkaar, dan is het vertrouwen hoog en kun je op het getal plannen. Lopen ze meer dan vijf graden uiteen of zijn ze het er niet over eens of het überhaupt regent, dan is het laag – en dat wil je weten voordat je beslist. Daarom tonen we de onenigheid in plaats van die achter één net getal te verstoppen.",
    blendBody3:
      "Concreet gaan er vijf runs in de combinatie: best_match van Open-Meteo, het IFS van het ECMWF, het ICON van de DWD, het GFS van de NOAA en het GEM van de Canadese weerdienst. Continue grootheden zoals temperatuur en windsnelheid worden ongewogen gemiddeld, de windrichting als circulair gemiddelde, want het gemiddelde van 350 en 10 graden is 0 en niet 180. Het weersymbool wordt helemaal niet gemiddeld maar bij meerderheid bepaald. Geen enkel model krijgt een regionale bonus: waar er één stelselmatig beter scoort, blijkt dat uit de spreiding en niet uit een met de hand gezette weging.",
    limitsH: "Waar de verwachting zwak is",
    limitsBody1:
      "Zomerse onweersbuien zijn het moeilijkste geval: modellen zetten ze in een regio, niet in een straat, dus een bui kan tien kilometer langs je heen trekken en voor de regio als geheel had de pagina toch gelijk. Mist in dalen en koudeluchtmeren is het tweede zwakke punt, want die ontstaat onder de resolutie van een mondiaal raster. In de bergen kan de sneeuwgrens een paar honderd meter afwijken. En pollen is een Europees product: buiten het CAMS-domein melden we liever niets dan een gok.",
    limitsBody2:
      "Officiële waarschuwingen gaan altijd voor. Geeft je nationale weerdienst een storm-, hoogwater- of hittewaarschuwing af, dan is die waarschuwing maatgevend – deze site is modelhulp voor je planning, geen vervanging van die waarschuwing.",
  },
  pl: {
    whoH: "Kto za tym stoi",
    whoBody:
      "Weathervio prowadzone jest niezależnie, bez redakcji i bez grupy medialnej za plecami. Powstało z prostej irytacji: każda aplikacja pogodowa pokazuje jedną liczbę, żadna nie mówi, jak pewna jest ta liczba, i prawie żadna nie zna wsi, w której naprawdę się mieszka. Dlatego zbudowano je na odwrót: każde miejsce na świecie i uczciwość co do tego, jak bardzo modele się różnią.",
    sourcesH: "Skąd pochodzą dane",
    sourceOpenMeteo: "Warstwa scalająca, którą odpytują te strony: globalne i regionalne przebiegi modeli, jakość powietrza, pyłki oraz archiwum reanalizy przez jedno otwarte API.",
    sourceMetNo: "Norweski Instytut Meteorologiczny – niezależne drugie źródło, dzięki któremu nadal udaje się odnaleźć lokalizację, gdy główny strumień jest przeciążony.",
    sourceDwd: "Niemiecka służba meteorologiczna liczy ICON, model o wysokiej rozdzielczości, który w mieszance dźwiga Europę Środkową.",
    sourceEcmwf: "Europejskie Centrum Prognoz Średnioterminowych – globalny model odniesienia, a wraz z ERA5 reanaliza stojąca za każdą średnią klimatyczną i każdym rekordem na tej stronie.",
    sourceCams: "Copernicus Atmosphere Monitoring Service dostarcza pola zanieczyszczeń i pyłków stojące za stronami o jakości powietrza i pyłkach.",
    blendH: "Jak łączone są modele",
    blendBody1:
      "Większość stron pokazuje jeden wiersz liczb, ale ten wiersz nie jest pojedynczym modelem. Dla każdej godziny odpytujemy kilka niezależnych przebiegów i bierzemy ich mieszankę jako najlepsze oszacowanie, bo żaden model nie wygrywa wszędzie: jeden lepiej radzi sobie z mgłą przybrzeżną, drugi ze stroną zawietrzną gór, trzeci z torem letniej burzy.",
    blendBody2:
      "„Zgodność modeli” pokazywana na stronie głównej i na stronach wiarygodności prognozy to rozrzut między tymi przebiegami. Gdy mieszczą się w granicach około jednego stopnia, pewność jest wysoka i można planować na podstawie liczby. Gdy rozchodzą się o pięć stopni albo nie zgadzają się nawet co do tego, czy w ogóle pada, pewność jest niska – a to warto wiedzieć przed decyzją. Dlatego pokazujemy niezgodność, zamiast chować ją za jedną gładką liczbą.",
    blendBody3:
      "Konkretnie w mieszance bierze udział pięć przebiegów: best_match z Open-Meteo, IFS z ECMWF, ICON z DWD, GFS z NOAA oraz GEM kanadyjskiej służby meteorologicznej. Wielkości ciągłe, takie jak temperatura i prędkość wiatru, uśredniane są bez wag, kierunek wiatru jako średnia kołowa, ponieważ średnia z 350 i 10 stopni wynosi 0, a nie 180. Symbol pogody nie jest uśredniany w ogóle, rozstrzyga o nim większość. Żaden model nie dostaje premii regionalnej: tam, gdzie któryś jest systematycznie lepszy, widać to w rozrzucie, a nie w wadze ustawionej ręcznie.",
    limitsH: "Gdzie prognoza jest słaba",
    limitsBody1:
      "Letnie burze to przypadek najtrudniejszy: modele umieszczają je w regionie, nie na ulicy, więc komórka może minąć cię o dziesięć kilometrów, a co do regionu strona i tak miała rację. Mgła w dolinach i zastoiska chłodnego powietrza to drugi słaby punkt, bo powstają poniżej rozdzielczości globalnej siatki. Granica opadu śniegu przesuwa się o kilkaset metrów wysokości. A dane o pyłkach to produkt europejski: poza domeną CAMS wolimy nie podawać nic niż zgadywać.",
    limitsBody2:
      "Ostrzeżenia urzędowe mają zawsze pierwszeństwo. Gdy krajowa służba meteorologiczna wydaje ostrzeżenie przed burzą, powodzią lub upałem, to ono jest wiążące – ta strona jest wsparciem modelowym przy planowaniu, nie zastępstwem.",
  },
  ru: {
    whoH: "Кто за этим стоит",
    whoBody:
      "Weathervio работает независимо — без редакции и без медиахолдинга за спиной. Он вырос из простого раздражения: любое погодное приложение показывает одно число, ни одно не говорит, насколько это число надёжно, и почти ни одно не знает деревню, в которой человек действительно живёт. Поэтому он построен наоборот: каждое место на земле и честность в том, насколько модели расходятся.",
    sourcesH: "Откуда берутся данные",
    sourceOpenMeteo: "Слой агрегации, к которому обращаются эти страницы: прогоны глобальных и региональных моделей, качество воздуха, пыльца и архив реанализа — через один открытый API.",
    sourceMetNo: "Норвежский метеорологический институт — независимый второй источник, благодаря которому данные по месту удаётся получить, даже когда основной канал перегружен.",
    sourceDwd: "Немецкая метеослужба рассчитывает ICON — модель высокого разрешения, которая в смеси отвечает за Центральную Европу.",
    sourceEcmwf: "Европейский центр среднесрочных прогнозов погоды — глобальная эталонная модель и реанализ ERA5, стоящий за каждым климатическим средним и каждым рекордом этого сайта.",
    sourceCams: "Служба мониторинга атмосферы Copernicus поставляет поля загрязнителей и пыльцы, на которых стоят страницы качества воздуха и пыльцы.",
    blendH: "Как объединяются модели",
    blendBody1:
      "Большинство страниц показывает одну строку чисел, но эта строка — не одна модель. Для каждого часа мы запрашиваем несколько независимых прогонов и берём их смесь как лучшую оценку, потому что ни одна модель не выигрывает везде: одна точнее предсказывает прибрежный туман, другая — погоду с подветренной стороны хребта, третья — траекторию летней грозы.",
    blendBody2:
      "«Согласованность моделей», которая видна на главной и на страницах надёжности прогноза, — это разброс между этими прогонами. Когда они укладываются примерно в градус, доверие высокое и по числу можно планировать. Когда они расходятся на пять градусов или не сходятся даже в том, будет ли дождь, доверие низкое — и об этом стоит знать до решения. Поэтому мы показываем расхождение, а не прячем его за одной гладкой цифрой.",
    blendBody3:
      "Конкретно в смесь входят пять прогонов: best_match от Open-Meteo, IFS ЕЦСПП, ICON немецкой метеослужбы, GFS NOAA и GEM канадской метеослужбы. Непрерывные величины, такие как температура и скорость ветра, усредняются без весов, направление ветра — как круговое среднее, поскольку среднее между 350 и 10 градусами равно 0, а не 180. Символ погоды не усредняется вовсе, его решает большинство. Ни одна модель не получает регионального преимущества: там, где одна из них систематически точнее, это видно по разбросу, а не по весу, выставленному вручную.",
    limitsH: "Где прогноз слаб",
    limitsBody1:
      "Летние грозы — самый трудный случай: модели помещают их в регион, но не на улицу, так что ячейка может пройти в десяти километрах, и по региону страница всё равно была права. Туман в долинах и озёра холодного воздуха — вторая слабость, потому что они возникают ниже разрешения глобальной сетки. Снеговая линия смещается на несколько сотен метров по высоте. А пыльца — европейский продукт: вне домена CAMS мы лучше ничего не дадим, чем дадим догадку.",
    limitsBody2:
      "Официальные предупреждения всегда имеют приоритет. Если национальная метеослужба выпускает штормовое, паводковое или тепловое предупреждение, именно оно решает: этот сайт — модельная подсказка для планирования, а не замена ему.",
  },
  uk: {
    whoH: "Хто за цим стоїть",
    whoBody:
      "Weathervio працює незалежно — без редакції та без медіахолдингу за спиною. Він виріс із простого роздратування: будь-який погодний застосунок показує одне число, жоден не каже, наскільки це число надійне, і майже жоден не знає села, у якому людина справді живе. Тому його побудовано навпаки: кожне місце на землі та чесність щодо того, наскільки моделі розходяться.",
    sourcesH: "Звідки беруться дані",
    sourceOpenMeteo: "Шар агрегації, до якого звертаються ці сторінки: прогони глобальних і регіональних моделей, якість повітря, пилок та архів реаналізу — через один відкритий API.",
    sourceMetNo: "Норвезький метеорологічний інститут — незалежне друге джерело, завдяки якому прогноз для точки залишається доступним, коли основний канал перевантажений.",
    sourceDwd: "Німецька метеослужба рахує ICON — модель високої роздільної здатності, що відповідає в суміші за Центральну Європу.",
    sourceEcmwf: "Європейський центр середньострокових прогнозів погоди — глобальна еталонна модель і реаналіз ERA5, що стоїть за кожним кліматичним середнім і кожним рекордом цього сайту.",
    sourceCams: "Служба моніторингу атмосфери Copernicus постачає поля забруднювачів і пилку, на яких побудовано сторінки якості повітря та пилку.",
    blendH: "Як поєднуються моделі",
    blendBody1:
      "Більшість сторінок показує один рядок чисел, але цей рядок — не одна модель. Для кожної години ми запитуємо кілька незалежних прогонів і беремо їхню суміш як найкращу оцінку, бо жодна модель не виграє всюди: одна краще прогнозує прибережний туман, інша — підвітряний бік хребта, третя — траєкторію літньої грози.",
    blendBody2:
      "«Узгодженість моделей», що видно на головній і на сторінках надійності прогнозу, — це розкид між цими прогонами. Коли вони вкладаються приблизно в градус, довіра висока і за числом можна планувати. Коли вони розходяться на п'ять градусів або не сходяться навіть у тому, чи буде дощ, довіра низька — і про це варто знати до рішення. Тому ми показуємо розбіжність, а не ховаємо її за однією гладкою цифрою.",
    blendBody3:
      "Конкретно у суміш входять п'ять прогонів: best_match від Open-Meteo, IFS ЄЦСПП, ICON німецької метеослужби, GFS NOAA і GEM канадської метеослужби. Неперервні величини, як-от температура та швидкість вітру, усереднюються без ваг, напрямок вітру — як колове середнє, бо середнє між 350 і 10 градусами дорівнює 0, а не 180. Символ погоди не усереднюється взагалі, його вирішує більшість. Жодна модель не отримує регіональної переваги: там, де одна з них систематично точніша, це видно з розкиду, а не з ваги, виставленої вручну.",
    limitsH: "Де прогноз слабкий",
    limitsBody1:
      "Літні грози — найважчий випадок: моделі розміщують їх у регіоні, але не на вулиці, тож комірка може пройти за десять кілометрів, а щодо регіону сторінка все одно мала рацію. Туман у долинах і озера холодного повітря — друга слабкість, бо вони виникають нижче роздільної здатності глобальної сітки. Снігова лінія зсувається на кілька сотень метрів за висотою. А пилок — європейський продукт: поза доменом CAMS ми радше нічого не дамо, ніж дамо здогад.",
    limitsBody2:
      "Офіційні попередження завжди мають перевагу. Якщо національна метеослужба видає штормове, паводкове чи теплове попередження, саме воно вирішує: цей сайт — модельна підказка для планування, а не заміна йому.",
  },
  ro: {
    whoH: "Cine se află în spate",
    whoBody:
      "Weathervio este administrat independent, fără redacție și fără un trust de presă în spate. S-a născut dintr-o nemulțumire simplă: orice aplicație meteo arată un număr, niciuna nu spune cât de sigur este acel număr și aproape niciuna nu cunoaște satul în care locuiești cu adevărat. Așa că a fost construit invers: acoperă fiecare loc de pe pământ și spune onest cât de mult se contrazic modelele.",
    sourcesH: "De unde vin datele",
    sourceOpenMeteo: "Stratul de agregare pe care îl interoghează aceste pagini: rulări de modele globale și regionale, calitatea aerului, polen și arhiva de reanaliză, printr-un API deschis.",
    sourceMetNo: "Institutul Meteorologic Norvegian – a doua sursă independentă, care asigură în continuare date pentru orice locație atunci când sursa principală este suprasolicitată.",
    sourceDwd: "Serviciul meteorologic german rulează ICON, modelul de înaltă rezoluție care acoperă Europa Centrală în amestecul de modele.",
    sourceEcmwf: "Centrul European pentru Prognoze Meteorologice pe Termen Mediu – modelul global de referință și, cu ERA5, reanaliza din spatele fiecărei medii climatice și al fiecărui record de pe acest site.",
    sourceCams: "Serviciul Copernicus de monitorizare a atmosferei furnizează câmpurile de poluanți și polen din spatele paginilor de calitate a aerului și de polen.",
    blendH: "Cum sunt combinate modelele",
    blendBody1:
      "Cele mai multe pagini arată un singur rând de cifre, dar acel rând nu este un model unic. Pentru fiecare oră interogăm mai multe rulări independente și luăm amestecul lor drept cea mai bună estimare, pentru că niciun model nu câștigă peste tot: unul prinde mai bine ceața de coastă, altul partea adăpostită a unui lanț muntos, al treilea traiectoria unei furtuni de vară.",
    blendBody2:
      "„Acordul modelelor” afișat pe pagina principală și pe paginile de fiabilitate este dispersia dintre aceste rulări. Când diferă între ele cu cel mult aproximativ un grad, încrederea este mare și te poți baza pe cifră. Când se întind pe cinci grade sau nu cad de acord nici măcar dacă plouă, încrederea este mică – și asta merită știut înainte de decizie. De aceea arătăm dezacordul, în loc să îl ascundem în spatele unei cifre curate.",
    blendBody3:
      "Concret, în amestec intră cinci rulări: best_match de la Open-Meteo, IFS al CEPMMT, ICON al DWD, GFS al NOAA și GEM al serviciului meteorologic canadian. Mărimile continue, precum temperatura și viteza vântului, sunt mediate fără ponderi, direcția vântului ca medie circulară, fiindcă media dintre 350 și 10 grade este 0, nu 180. Simbolul vremii nu este mediat deloc, ci decis prin majoritate. Niciun model nu primește un bonus regional: acolo unde unul dintre ele este sistematic mai bun, asta se vede în dispersie și nu într-o pondere fixată de mână.",
    limitsH: "Unde prognoza este slabă",
    limitsBody1:
      "Furtunile de vară sunt cazul cel mai greu: modelele le plasează într-o regiune, nu pe o stradă, așa că o celulă te poate rata cu zece kilometri, iar pentru regiune pagina va fi avut totuși dreptate. Ceața din văi și lacurile de aer rece sunt al doilea punct slab, pentru că se formează sub rezoluția unei grile globale. Limita ninsorii se mută cu câteva sute de metri altitudine. Iar polenul este un produs european: în afara domeniului CAMS preferăm să nu raportăm nimic mai degrabă decât o presupunere.",
    limitsBody2:
      "Avertizările oficiale au întotdeauna prioritate. Când serviciul meteorologic național emite o avertizare de furtună, inundație sau caniculă, aceea este cea care contează – acest site este sprijin din modele pentru planificare, nu un înlocuitor.",
  },
  el: {
    whoH: "Ποιος βρίσκεται πίσω από αυτό",
    whoBody:
      "Το Weathervio λειτουργεί ανεξάρτητα, χωρίς συντακτική ομάδα και χωρίς όμιλο μέσων από πίσω. Γεννήθηκε από μια απλή ενόχληση: κάθε καιρική εφαρμογή δείχνει έναν αριθμό, καμία δεν λέει πόσο σίγουρος είναι αυτός ο αριθμός και σχεδόν καμία δεν ξέρει το χωριό όπου πράγματι ζείτε. Γι' αυτό φτιάχτηκε με την αντίστροφη λογική: κάθε τόπος της γης, και ειλικρίνεια για το πόσο διαφωνούν τα μοντέλα.",
    sourcesH: "Από πού προέρχονται τα δεδομένα",
    sourceOpenMeteo: "Η πλατφόρμα συγκέντρωσης δεδομένων που τροφοδοτεί αυτές τις σελίδες: εκτελέσεις παγκόσμιων και περιφερειακών μοντέλων, ποιότητα αέρα, γύρη και το αρχείο επανανάλυσης, μέσα από ένα ανοιχτό API.",
    sourceMetNo: "Το Νορβηγικό Μετεωρολογικό Ινστιτούτο — η ανεξάρτητη δεύτερη πηγή που κρατά μια τοποθεσία διαθέσιμη όταν η κύρια ροή είναι φορτωμένη.",
    sourceDwd: "Η γερμανική μετεωρολογική υπηρεσία τρέχει το ICON, το μοντέλο υψηλής ανάλυσης που καλύπτει την κεντρική Ευρώπη μέσα στο μείγμα.",
    sourceEcmwf: "Το Ευρωπαϊκό Κέντρο Μεσοπρόθεσμων Μετεωρολογικών Προγνώσεων — το παγκόσμιο μοντέλο αναφοράς και, με το ERA5, η επανανάλυση πίσω από κάθε κλιματικό μέσο όρο και κάθε ρεκόρ αυτού του ιστότοπου.",
    sourceCams: "Η υπηρεσία παρακολούθησης της ατμόσφαιρας Copernicus δίνει τα πεδία ρύπων και γύρης πίσω από τις σελίδες ποιότητας αέρα και γύρης.",
    blendH: "Πώς συνδυάζονται τα μοντέλα",
    blendBody1:
      "Οι περισσότερες σελίδες δείχνουν μία σειρά αριθμών, αλλά αυτή η σειρά δεν προέρχεται από ένα μόνο μοντέλο. Για κάθε ώρα αντλούμε αρκετές ανεξάρτητες εκτελέσεις και παίρνουμε το μείγμα τους ως καλύτερη εκτίμηση, γιατί κανένα μοντέλο δεν κερδίζει παντού: το ένα πιάνει καλύτερα την παράκτια ομίχλη, το άλλο την υπήνεμη πλευρά μιας οροσειράς, ένα τρίτο την πορεία μιας καλοκαιρινής καταιγίδας.",
    blendBody2:
      "Η «συμφωνία μοντέλων» που φαίνεται στην αρχική και στις σελίδες αξιοπιστίας είναι η διασπορά ανάμεσα σε αυτές τις εκτελέσεις. Όταν διαφέρουν μεταξύ τους κατά περίπου έναν βαθμό, η αξιοπιστία είναι υψηλή και μπορείτε να βασιστείτε στον αριθμό. Όταν απλώνονται σε πέντε βαθμούς ή δεν συμφωνούν ούτε στο αν θα βρέξει, είναι χαμηλή — και αυτό αξίζει να το ξέρετε πριν αποφασίσετε. Γι' αυτό δείχνουμε τη διαφωνία αντί να την κρύβουμε πίσω από έναν καθαρό αριθμό.",
    blendBody3:
      "Συγκεκριμένα, στο μείγμα μπαίνουν πέντε εκτελέσεις: το best_match του Open-Meteo, το IFS του ECMWF, το ICON της γερμανικής μετεωρολογικής υπηρεσίας, το GFS της NOAA και το GEM της καναδικής υπηρεσίας. Τα συνεχή μεγέθη, όπως η θερμοκρασία και η ταχύτητα του ανέμου, υπολογίζονται ως μέσος όρος χωρίς βάρη, η διεύθυνση του ανέμου ως κυκλικός μέσος, επειδή ο μέσος όρος 350 και 10 μοιρών είναι 0 και όχι 180. Το σύμβολο του καιρού δεν υπολογίζεται καθόλου ως μέσος όρος, κρίνεται κατά πλειοψηφία. Κανένα μοντέλο δεν παίρνει περιφερειακό μπόνους: όπου κάποιο είναι συστηματικά καλύτερο, αυτό φαίνεται στη διασπορά και όχι σε μια χειροκίνητη στάθμιση.",
    limitsH: "Πού υστερεί η πρόγνωση",
    limitsBody1:
      "Οι καλοκαιρινές καταιγίδες είναι η πιο δύσκολη περίπτωση: τα μοντέλα τις τοποθετούν σε μια περιοχή, όχι σε έναν δρόμο, οπότε ένα κύτταρο καταιγίδας μπορεί να σας προσπεράσει κατά δέκα χιλιόμετρα και για την περιοχή η σελίδα θα είχε δίκιο. Η ομίχλη σε κοιλάδες και οι λίμνες ψυχρού αέρα είναι το δεύτερο αδύνατο σημείο, γιατί σχηματίζονται κάτω από την ανάλυση ενός παγκόσμιου πλέγματος. Το υψόμετρο χιονόπτωσης μετακινείται κατά λίγες εκατοντάδες μέτρα. Και η γύρη είναι ευρωπαϊκό προϊόν: εκτός του πεδίου CAMS προτιμούμε να μη δείχνουμε τίποτα παρά να κάνουμε εικασίες.",
    limitsBody2:
      "Οι επίσημες προειδοποιήσεις έχουν πάντα προτεραιότητα. Όταν η εθνική μετεωρολογική υπηρεσία εκδίδει προειδοποίηση για θύελλα, πλημμύρα ή καύσωνα, αυτή είναι που ισχύει — αυτός ο ιστότοπος είναι ένα βοήθημα σχεδιασμού βασισμένο σε μοντέλα, όχι υποκατάστατό της.",
  },
  sk: {
    whoH: "Kto za tým stojí",
    whoBody:
      "Weathervio je prevádzkované nezávisle, bez redakcie a bez mediálneho domu za chrbtom. Vzniklo z jednoduchej nespokojnosti: každá aplikácia na počasie ukáže jedno číslo, žiadna nepovie, aké isté to číslo je, a takmer žiadna nepozná dedinu, v ktorej naozaj bývate. Preto je postavené naopak: pozná každé miesto na svete a otvorene ukazuje, nakoľko sa modely rozchádzajú.",
    sourcesH: "Odkiaľ pochádzajú dáta",
    sourceOpenMeteo: "Zjednocujúca vrstva, z ktorej tieto stránky čerpajú údaje: behy globálnych a regionálnych modelov, kvalita ovzdušia, peľ a archív reanalýzy cez jedno otvorené API.",
    sourceMetNo: "Nórsky meteorologický ústav – nezávislý druhý zdroj, vďaka ktorému sa miesto stále podarí nájsť, keď je hlavný zdroj preťažený.",
    sourceDwd: "Nemecká meteorologická služba počíta ICON, model s vysokým rozlíšením, ktorý v kombinácii modelov zodpovedá najmä za strednú Európu.",
    sourceEcmwf: "Európske stredisko pre strednodobé predpovede počasia – globálny referenčný model a s ERA5 reanalýza za každým klimatickým priemerom a každým rekordom na tejto stránke.",
    sourceCams: "Služba Copernicus na monitorovanie atmosféry dodáva polia znečisťujúcich látok a peľu, na ktorých stoja stránky o kvalite ovzdušia a peli.",
    blendH: "Ako sa modely kombinujú",
    blendBody1:
      "Väčšina stránok ukazuje jeden riadok čísel, ale ten riadok nie je jeden model. Pre každú hodinu sa pýtame viacerých nezávislých behov a ich zmes berieme ako najlepší odhad, pretože žiadny model nevyhráva všade: jeden lepšie zvládne pobrežnú hmlu, druhý záveternú stranu pohoria, tretí dráhu letnej búrky.",
    blendBody2:
      "„Zhoda modelov“ na úvodnej stránke a na stránkach spoľahlivosti predpovede je rozptyl medzi týmito behmi. Keď sú do jedného stupňa od seba, dôvera je vysoká a podľa čísla sa dá plánovať. Keď sa rozchádzajú o päť stupňov alebo sa nezhodnú ani na tom, či bude pršať, je nízka – a to sa oplatí vedieť pred rozhodnutím. Preto nezhodu ukazujeme, namiesto toho, aby sme ju schovali za jedno hladké číslo.",
    blendBody3:
      "Konkrétne do zmesi vstupuje päť behov: best_match od Open-Meteo, IFS z ECMWF, ICON z DWD, GFS z NOAA a GEM kanadskej meteorologickej služby. Spojité veličiny, ako teplota a rýchlosť vetra, sa priemerujú bez váh, smer vetra ako kruhový priemer, pretože priemer z 350 a 10 stupňov je 0, a nie 180. Symbol počasia sa nepriemeruje vôbec, rozhoduje o ňom väčšina. Žiaden model nedostáva regionálny bonus: tam, kde je niektorý systematicky lepší, vidno to na rozptyle, nie na váhe nastavenej ručne.",
    limitsH: "Kde je predpoveď slabá",
    limitsBody1:
      "Letné búrky sú najťažší prípad: modely ich umiestnia do regiónu, nie do ulice, takže búrková bunka vás môže minúť o desať kilometrov a pre región mala stránka aj tak pravdu. Hmla v dolinách a jazerá studeného vzduchu sú druhé slabé miesto, lebo vznikajú pod rozlíšením globálnej siete. Snehová čiara sa posúva o niekoľko sto výškových metrov. A peľ je európsky produkt: mimo domény CAMS radšej neuvádzame nič než odhad.",
    limitsBody2:
      "Úradné výstrahy majú vždy prednosť. Keď národná meteorologická služba vydá výstrahu pred búrkou, povodňou alebo horúčavou, platí tá – táto stránka je modelová pomôcka na plánovanie, nie jej náhrada.",
  },
  sv: {
    whoH: "Vem som står bakom",
    whoBody:
      "Weathervio drivs oberoende, utan redaktion och utan mediekoncern i ryggen. Det växte fram ur en enkel irritation: varje väderapp visar ett tal, ingen säger hur säkert det talet är, och nästan ingen känner till byn där man faktiskt bor. Därför är det byggt tvärtom: varje plats på jorden, och ärlighet om hur mycket modellerna skiljer sig åt.",
    sourcesH: "Var data kommer ifrån",
    sourceOpenMeteo: "Aggregeringslagret som de här sidorna hämtar data från: globala och regionala modellkörningar, luftkvalitet, pollen och reanalysarkivet, via ett öppet API.",
    sourceMetNo: "Norska meteorologiska institutet – den oberoende andrakällan som ser till att en plats fortfarande får data när den primära källan är hårt belastad.",
    sourceDwd: "Tysklands vädertjänst kör ICON, den högupplösta modell som väger tyngst för Centraleuropa i blandningen.",
    sourceEcmwf: "Europeiska centret för medellånga väderprognoser – den globala referensmodellen och, med ERA5, reanalysen bakom varje klimatmedelvärde och varje rekord på den här webbplatsen.",
    sourceCams: "Copernicus atmosfärövervakningstjänst levererar fälten med föroreningar och pollen bakom sidorna om luftkvalitet och pollen.",
    blendH: "Hur modellerna kombineras",
    blendBody1:
      "De flesta sidor visar en rad siffror, men den raden är inte en enda modell. För varje timme hämtar vi flera oberoende körningar och tar deras blandning som bästa skattning, eftersom ingen modell vinner överallt: en klarar kustdimma bättre, en annan läsidan av en bergskedja, en tredje banan för ett sommaråskväder.",
    blendBody2:
      "Det som står som ”Modellöverensstämmelse” på startsidan och på sidorna om prognossäkerhet är spridningen mellan dessa körningar. När de hamnar inom ungefär en grad från varandra är tilliten hög och man kan planera efter talet. När de sprider sig över fem grader eller inte ens är eniga om det regnar alls är den låg – och det är värt att veta innan man bestämmer sig. Därför visar vi oenigheten i stället för att dölja den bakom en snygg siffra.",
    blendBody3:
      "Konkret går fem körningar in i blandningen: best_match från Open-Meteo, ECMWF:s IFS, DWD:s ICON, NOAA:s GFS och den kanadensiska vädertjänstens GEM. Kontinuerliga storheter som temperatur och vindhastighet medelvärdesbildas utan vikter, vindriktningen som cirkulärt medelvärde, eftersom medelvärdet av 350 och 10 grader är 0 och inte 180. Vädersymbolen medelvärdesbildas inte alls utan avgörs av majoritet. Ingen modell får någon regional bonus: där en av dem är systematiskt bättre syns det i spridningen och inte i en vikt vi satt för hand.",
    limitsH: "Var prognosen är svag",
    limitsBody1:
      "Sommaråskväder är det svåraste fallet: modeller placerar dem i en region, inte på en gata, så en cell kan missa dig med en mil och sidan hade ändå rätt om regionen. Dimma i dalgångar och kalluftssjöar är den andra svaga punkten, eftersom den bildas under upplösningen i ett globalt rutnät. I bergen kan snögränsen förskjutas med några hundra höjdmeter. Och pollen är en europeisk produkt: utanför CAMS-området rapporterar vi hellre ingenting än en gissning.",
    limitsBody2:
      "Officiella varningar går alltid först. När din nationella vädertjänst utfärdar en storm-, översvämnings- eller värmevarning är det den som gäller – den här webbplatsen är modellstöd för planering, inte en ersättning.",
  },
  fi: {
    whoH: "Kuka tämän takana on",
    whoBody:
      "Weathervio on riippumattomasti ylläpidetty, ilman toimitusta ja ilman mediataloa takanaan. Se syntyi yksinkertaisesta ärsytyksestä: jokainen sääsovellus näyttää yhden luvun, yksikään ei kerro, kuinka varma se luku on, eikä juuri mikään tunne kylää, jossa oikeasti asutaan. Siksi se on rakennettu toisin päin: jokainen paikka maailmassa ja rehellisyys siitä, kuinka paljon mallit eroavat toisistaan.",
    sourcesH: "Mistä tiedot tulevat",
    sourceOpenMeteo: "Koontikerros, jolta nämä sivut hakevat tiedot: globaalien ja alueellisten mallien ajot, ilmanlaatu, siitepöly ja uudelleenanalyysiarkisto yhden avoimen rajapinnan kautta.",
    sourceMetNo: "Norjan ilmatieteen laitos – riippumaton toinen lähde, joka pitää paikkahaun toimivana, kun ensisijainen lähde on ruuhkautunut.",
    sourceDwd: "Saksan sääpalvelu ajaa ICONia, korkean erotuskyvyn mallia, joka on sekoituksen tukipilari Keski-Euroopassa.",
    sourceEcmwf: "Euroopan keskipitkien sääennusteiden keskus – globaali vertailumalli ja ERA5:n myötä uudelleenanalyysi jokaisen ilmastokeskiarvon ja ennätyksen takana tällä sivustolla.",
    sourceCams: "Copernicuksen ilmakehän seurantapalvelu toimittaa epäpuhtaus- ja siitepölykentät, joiden varassa ilmanlaatu- ja siitepölysivut ovat.",
    blendH: "Miten mallit yhdistetään",
    blendBody1:
      "Useimmat sivut näyttävät yhden numerorivin, mutta se rivi ei ole yksi malli. Jokaista tuntia varten haemme useita riippumattomia ajoja ja otamme niiden sekoituksen parhaaksi arvioksi, koska mikään malli ei voita kaikkialla: yksi hoitaa rannikkosumun paremmin, toinen vuoriston suojanpuolen, kolmas kesäukkosen radan.",
    blendBody2:
      "Etusivulla ja ennusteen luotettavuussivuilla näkyvä ”Mallien yksimielisyys” on näiden ajojen hajonta. Kun ne osuvat noin asteen päähän toisistaan, luottamus on korkea ja luvun varaan voi suunnitella. Kun ne leviävät viiden asteen haarukkaan tai eivät ole yhtä mieltä edes siitä, sataako, se on matala – ja se kannattaa tietää ennen päätöstä. Siksi näytämme erimielisyyden emmekä piilota sitä siistin luvun taakse.",
    blendBody3:
      "Käytännössä sekoitukseen menee viisi ajoa: Open-Meteon best_match, ECMWF:n IFS, DWD:n ICON, NOAA:n GFS ja Kanadan sääpalvelun GEM. Jatkuvat suureet, kuten lämpötila ja tuulen nopeus, keskiarvoistetaan painottamatta, tuulen suunta ympyräkeskiarvona, koska 350 ja 10 asteen keskiarvo on 0 eikä 180. Sääsymbolia ei keskiarvoisteta lainkaan, sen ratkaisee enemmistö. Mikään malli ei saa alueellista etua: siellä missä jokin niistä osuu järjestelmällisesti paremmin, se näkyy hajonnassa eikä käsin asetetussa painossa.",
    limitsH: "Missä ennuste on heikko",
    limitsBody1:
      "Kesäukkoset ovat vaikein tapaus: mallit sijoittavat ne alueelle mutta eivät kadulle, joten solu voi mennä kymmenen kilometrin päästä ohi ja alueen osalta sivu on silti ollut oikeassa. Laaksosumu ja kylmän ilman altaat ovat toinen heikko kohta, koska ne syntyvät globaalin hilan erotuskyvyn alapuolella. Lumiraja voi heittää muutamalla sadalla korkeusmetrillä. Ja siitepöly on eurooppalainen tuote: CAMS-alueen ulkopuolella jätämme mieluummin ilmoittamatta kuin esitämme arvauksen.",
    limitsBody2:
      "Viralliset varoitukset menevät aina edelle. Kun kansallinen sääpalvelu antaa myrsky-, tulva- tai helle­varoituksen, se on ratkaiseva – tämä sivusto on mallipohjaista apua suunnitteluun, ei varoitusten korvike.",
  },
  nb: {
    whoH: "Hvem står bak",
    whoBody:
      "Weathervio drives uavhengig, uten redaksjon og uten mediehus i ryggen. Det vokste ut av en enkel irritasjon: alle værapper viser ett tall, ingen sier hvor sikkert det tallet er, og nesten ingen kjenner bygda man faktisk bor i. Derfor er det bygd motsatt vei: hvert sted på jorda, og ærlighet om hvor mye modellene spriker.",
    sourcesH: "Hvor dataene kommer fra",
    sourceOpenMeteo: "Aggregeringslaget som disse sidene henter data fra: kjøringer av globale og regionale modeller, luftkvalitet, pollen og reanalysearkivet, gjennom ett åpent API.",
    sourceMetNo: "Meteorologisk institutt – den uavhengige andrekilden som sørger for at et sted fortsatt dekkes når hovedkilden er overbelastet.",
    sourceDwd: "Den tyske værtjenesten kjører ICON, høyoppløsningsmodellen som dekker Sentral-Europa i blandingen.",
    sourceEcmwf: "Det europeiske senteret for mellomlange værvarsler – den globale referansemodellen og, med ERA5, reanalysen bak hvert klimanormaltall og hver rekord på dette nettstedet.",
    sourceCams: "Copernicus' atmosfæreovervåkingstjeneste leverer felt med forurensning og pollen som luftkvalitets- og pollensidene hviler på.",
    blendH: "Hvordan modellene kombineres",
    blendBody1:
      "De fleste sidene viser én rad med tall, men den raden er ikke én modell. For hver time henter vi flere uavhengige modellkjøringer og tar blandingen deres som beste anslag, for ingen modell vinner overalt: én takler kysttåke bedre, en annen lesiden av en fjellkjede, en tredje banen til et sommertordenvær.",
    blendBody2:
      "«Modellsamsvar» som vises på forsiden og på sidene om prognosesikkerhet, er spredningen mellom disse kjøringene. Når de lander innenfor omtrent én grad av hverandre, er tilliten høy og du kan planlegge etter tallet. Når de sprer seg over fem grader eller ikke engang er enige om det regner, er den lav – og det er verdt å vite før du bestemmer deg. Derfor viser vi uenigheten i stedet for å skjule den bak ett pent tall.",
    blendBody3:
      "Konkret går fem kjøringer inn i blandingen: best_match fra Open-Meteo, IFS fra ECMWF, ICON fra DWD, GFS fra NOAA og GEM fra den kanadiske værtjenesten. Kontinuerlige størrelser som temperatur og vindstyrke midles uten vekter, vindretningen som sirkulært gjennomsnitt, for gjennomsnittet av 350 og 10 grader er 0 og ikke 180. Værsymbolet midles ikke i det hele tatt, det avgjøres ved flertall. Ingen modell får en regional bonus: der en av dem er systematisk bedre, viser det seg i spredningen og ikke i en vekt vi har satt for hånd.",
    limitsH: "Der varselet er svakt",
    limitsBody1:
      "Sommertordenvær er det vanskeligste tilfellet: modellene plasserer dem i en region, ikke i en gate, så en celle kan bomme på deg med ti kilometer, og for regionen hadde siden likevel rett. Tåke i daler og kaldluftsjøer er det andre svake punktet, fordi den dannes under oppløsningen i et globalt rutenett. I fjellet kan snøgrensa avvike med noen hundre høydemeter. Og pollen er et europeisk produkt: utenfor CAMS-området melder vi heller ingenting enn en gjetning.",
    limitsBody2:
      "Offisielle farevarsler går alltid foran. Når den nasjonale værtjenesten sender ut et storm-, flom- eller varmevarsel, er det dette som gjelder – dette nettstedet er modellstøtte til planlegging, ikke en erstatning.",
  },
  bg: {
    whoH: "Кой стои зад това",
    whoBody:
      "Weathervio се поддържа независимо, без редакция и без медийна група зад гърба. Роди се от просто раздразнение: всяко приложение за времето показва едно число, никое не казва колко сигурно е това число и почти никое не познава селото, в което наистина живеете. Затова е построено обратно: всяко място на земята и честност за това колко се разминават моделите.",
    sourcesH: "Откъде идват данните",
    sourceOpenMeteo: "Обединяващият слой, към който тези страници отправят заявки: изпълнения на глобални и регионални модели, качество на въздуха, полен и архива с реанализ, чрез едно отворено API.",
    sourceMetNo: "Норвежкият метеорологичен институт – независимият втори източник, който осигурява данни за мястото, когато основният източник е претоварен.",
    sourceDwd: "Германската метеорологична служба изчислява ICON – моделът с висока разделителна способност, който осигурява детайлността за Централна Европа в комбинацията от модели.",
    sourceEcmwf: "Европейският център за средносрочни прогнози за времето – глобалният еталонен модел и реанализът ERA5 зад всяка климатична средна стойност и всеки рекорд на този сайт.",
    sourceCams: "Службата за наблюдение на атмосферата Copernicus доставя полетата със замърсители и полен, на които се основават страниците за качество на въздуха и полен.",
    blendH: "Как се комбинират моделите",
    blendBody1:
      "Повечето страници показват един ред числа, но този ред не е един модел. За всеки час питаме няколко независими изпълнения и вземаме комбинацията им като най-добра оценка, защото нито един модел не печели навсякъде: единият се справя по-добре с крайбрежната мъгла, другият с подветрената страна на планина, третият с траекторията на лятна буря.",
    blendBody2:
      "„Съгласие на моделите“, което се вижда на началната страница и на страниците за надеждност, е разсейването между тези изпълнения. Когато се разминават с около градус, доверието е високо и по числото може да се планира. Когато се разпръснат над пет градуса или не са съгласни дори дали ще вали, доверието е ниско – и това си струва да се знае преди решението. Затова показваме несъгласието, вместо да го крием зад едно гладко число.",
    blendBody3:
      "Конкретно в комбинацията влизат пет изчисления: best_match на Open-Meteo, IFS на ECMWF, ICON на германската метеорологична служба, GFS на NOAA и GEM на канадската служба. Непрекъснатите величини, като температурата и скоростта на вятъра, се осредняват без тегла, посоката на вятъра като кръгова средна, защото средното на 350 и 10 градуса е 0, а не 180. Символът за времето изобщо не се осреднява, решава го мнозинството. Нито един модел не получава регионално предимство: там, където някой е системно по-точен, това личи от разсейването, а не от тегло, зададено на ръка.",
    limitsH: "Къде прогнозата е слаба",
    limitsBody1:
      "Летните бури са най-трудният случай: моделите ги поставят в район, не на улица, така че клетка може да ви пропусне с десет километра, а за района страницата пак е била права. Мъглата в долините и езерата от студен въздух са второто слабо място, защото възникват под разделителната способност на глобалната мрежа. Снежната граница се мести с няколкостотин метра височина. А поленът е европейски продукт: извън домейна на CAMS предпочитаме да не съобщаваме нищо, вместо да даваме предположения.",
    limitsBody2:
      "Официалните предупреждения винаги имат предимство. Когато националната метеорологична служба издаде предупреждение за буря, наводнение или горещина, важи то – този сайт е моделна помощ за планиране, а не заместител.",
  },
  hr: {
    whoH: "Tko stoji iza ovoga",
    whoBody:
      "Weathervio se vodi neovisno, bez redakcije i bez medijske kuće iza sebe. Nastao je iz jednostavnog nezadovoljstva: svaka vremenska aplikacija pokaže jedan broj, nijedna ne kaže koliko je taj broj siguran, a gotovo nijedna ne poznaje selo u kojem zaista živite. Zato je građen obrnuto: svako mjesto na svijetu i iskrenost o tome koliko se modeli razilaze.",
    sourcesH: "Odakle dolaze podaci",
    sourceOpenMeteo: "Sloj koji objedinjuje ono što ove stranice pitaju: izračuni globalnih i regionalnih modela, kvaliteta zraka, pelud i arhiva reanalize, putem jednog otvorenog API sučelja.",
    sourceMetNo: "Norveški meteorološki institut – neovisan drugi izvor koji osigurava podatke za lokaciju i kada je primarni izvor preopterećen.",
    sourceDwd: "Njemačka meteorološka služba računa ICON, model visoke razlučivosti koji u mješavini ima glavnu ulogu za srednju Europu.",
    sourceEcmwf: "Europski centar za srednjoročnu prognozu vremena – globalni referentni model i, s ERA5, reanaliza iza svakog klimatskog prosjeka i svakog rekorda na ovoj stranici.",
    sourceCams: "Copernicusova služba za praćenje atmosfere daje polja onečišćujućih tvari i peluda na kojima se temelje stranice o kvaliteti zraka i peludu.",
    blendH: "Kako se modeli kombiniraju",
    blendBody1:
      "Većina stranica pokazuje jedan red brojeva, ali taj red nije jedan model. Za svaki sat pitamo nekoliko neovisnih izračuna i njihovu mješavinu uzimamo kao najbolju procjenu, jer nijedan model ne pobjeđuje svugdje: jedan bolje hvata obalnu maglu, drugi zavjetrinu planinskog lanca, treći putanju ljetne oluje.",
    blendBody2:
      "„Slaganje modela“ prikazano na naslovnici i na stranicama o pouzdanosti prognoze rasap je između tih izračuna. Kada se poklapaju unutar otprilike jednog stupnja, pouzdanost je visoka i po broju se može planirati. Kada se rašire preko pet stupnjeva ili se ne slažu ni oko toga hoće li uopće kišiti, niska je – a to je vrijedno znati prije odluke. Zato pokazujemo neslaganje umjesto da ga sakrijemo iza jedne glatke brojke.",
    blendBody3:
      "Konkretno, u mješavinu ulazi pet izvođenja: best_match iz Open-Meteo, IFS iz ECMWF-a, ICON iz DWD-a, GFS iz NOAA-e i GEM kanadske meteorološke službe. Neprekidne veličine, poput temperature i brzine vjetra, prosječuju se bez ponderiranja, smjer vjetra kao kružni prosjek, jer prosjek 350 i 10 stupnjeva iznosi 0, a ne 180. Simbol vremena uopće se ne prosječuje, o njemu odlučuje većina. Nijedan model ne dobiva regionalni bonus: ondje gdje je neki sustavno bolji, to se vidi u rasapu, a ne u ručno zadanom ponderu.",
    limitsH: "Gdje je prognoza slaba",
    limitsBody1:
      "Ljetne oluje najteži su slučaj: modeli ih smještaju u regiju, a ne u ulicu, pa vas ćelija može promašiti za deset kilometara, a za regiju je stranica ipak bila u pravu. Magla u dolinama i jezera hladnog zraka drugo su slabo mjesto jer nastaju ispod razlučivosti globalne mreže. Granica snijega pomiče se za nekoliko stotina metara visine. A pelud je europski proizvod: izvan CAMS-ove domene radije ne prikazujemo ništa nego da nagađamo.",
    limitsBody2:
      "Službena upozorenja uvijek imaju prednost. Kada nacionalna meteorološka služba izda upozorenje na oluju, poplavu ili vrućinu, vrijedi ono – ova stranica je modelska pomoć pri planiranju, a ne zamjena.",
  },
  lv: {
    whoH: "Kas ir aiz tā",
    whoBody:
      "Weathervio darbojas neatkarīgi, bez redakcijas un bez mediju koncerna aiz muguras. Tas radās no vienkāršas neapmierinātības: katra laikapstākļu lietotne rāda vienu skaitli, neviena nesaka, cik drošs tas ir, un gandrīz neviena nepazīst ciemu, kurā cilvēks patiesībā dzīvo. Tāpēc tas veidots otrādi: katra vieta pasaulē un godīgums par to, cik ļoti modeļi atšķiras.",
    sourcesH: "No kurienes nāk dati",
    sourceOpenMeteo: "Apkopojošais slānis, ko šīs lapas vaicā: globālo un reģionālo modeļu izpildes, gaisa kvalitāte, ziedputekšņi un reanalīzes arhīvs caur vienu atvērtu API.",
    sourceMetNo: "Norvēģijas Meteoroloģijas institūts – neatkarīgais otrais avots, kas ļauj atrast vietu arī tad, kad galvenā plūsma ir noslogota.",
    sourceDwd: "Vācijas Meteoroloģijas dienests rēķina ICON – augstas izšķirtspējas modeli, kas maisījumā atbild par Centrāleiropu.",
    sourceEcmwf: "Eiropas Vidēja termiņa laika prognožu centrs – globālais atsauces modelis un ERA5 reanalīze, uz kuras balstās katrs klimata vidējais rādītājs un katrs rekords šajā vietnē.",
    sourceCams: "Copernicus atmosfēras uzraudzības dienests piegādā piesārņotāju un ziedputekšņu laukus, uz kuriem balstās gaisa kvalitātes un ziedputekšņu lapas.",
    blendH: "Kā modeļi tiek apvienoti",
    blendBody1:
      "Vairums lapu rāda vienu skaitļu rindu, bet šī rinda nav viens modelis. Katrai stundai mēs vaicājam vairākas neatkarīgas izpildes un ņemam to maisījumu kā labāko novērtējumu, jo neviens modelis neuzvar visur: viens labāk tiek galā ar piekrastes miglu, otrs ar kalnu grēdas aizvēju, trešais ar vasaras negaisa trajektoriju.",
    blendBody2:
      "„Modeļu saskaņa“, kas redzama sākumlapā un prognozes ticamības lapās, ir izkliede starp šīm izpildēm. Kad tās sakrīt aptuveni grāda robežās, ticamība ir augsta un pēc skaitļa var plānot. Kad tās atšķiras par vairāk nekā pieciem grādiem vai nav vienisprātis pat par to, vai vispār līs, tā ir zema – un to ir vērts zināt pirms lēmuma. Tāpēc mēs rādām nesaskaņu, nevis slēpjam to aiz viena gluda skaitļa.",
    blendBody3:
      "Konkrēti maisījumā ieiet pieci palaidieni: Open-Meteo best_match, ECMWF IFS, DWD ICON, NOAA GFS un Kanādas meteoroloģiskā dienesta GEM. Nepārtrauktus lielumus, piemēram, temperatūru un vēja ātrumu, vidējo bez svariem, vēja virzienu kā riņķa vidējo, jo 350 un 10 grādu vidējais ir 0, nevis 180. Laika simbolu nevidējo nemaz, to izšķir vairākums. Neviens modelis nesaņem reģionālu priekšrocību: tur, kur kāds no tiem sistemātiski trāpa precīzāk, tas redzams izkliedē, nevis ar roku uzliktā svarā.",
    limitsH: "Kur prognoze ir vāja",
    limitsBody1:
      "Vasaras negaisi ir grūtākais gadījums: modeļi tos novieto reģionā, nevis ielā, tāpēc šūna var paiet garām desmit kilometru attālumā, un par reģionu lapai tomēr bija taisnība. Migla ielejās un aukstā gaisa ezeri ir otrā vājā vieta, jo tie veidojas zem globālā režģa izšķirtspējas. Sniega robeža var pārvietoties par dažiem simtiem augstuma metru. Un ziedputekšņi ir Eiropas produkts: ārpus CAMS domēna mēs labāk neziņojam neko, nekā minējumu.",
    limitsBody2:
      "Oficiāliem brīdinājumiem vienmēr ir priekšroka. Kad valsts meteoroloģiskais dienests izdod vētras, plūdu vai karstuma brīdinājumu, noteicošais ir tas – šī vietne ir modeļu palīgs plānošanai, nevis tā aizstājējs.",
  },
  et: {
    whoH: "Kes selle taga on",
    whoBody:
      "Weathervio tegutseb sõltumatult, ilma toimetuseta ja ilma meediamajata selja taga. See sündis lihtsast tüütusest: iga ilmarakendus näitab üht arvu, ükski ei ütle, kui kindel see arv on, ja peaaegu ükski ei tunne küla, kus inimene tegelikult elab. Seepärast on see ehitatud teistpidi: iga koht maailmas ja ausus selle kohta, kui palju mudelid lahku lähevad.",
    sourcesH: "Kust andmed tulevad",
    sourceOpenMeteo: "Koondav kiht, millelt need lehed andmeid küsivad: globaalsete ja piirkondlike mudelite käivitused, õhukvaliteet, õietolm ja reanalüüsi arhiiv ühe avatud API kaudu.",
    sourceMetNo: "Norra meteoroloogiainstituut – sõltumatu teine allikas, mis tagab asukohale andmed ka siis, kui peamine voog on koormatud.",
    sourceDwd: "Saksa ilmateenistus arvutab ICONit, kõrge lahutusega mudelit, mis vastutab segus Kesk-Euroopa eest.",
    sourceEcmwf: "Euroopa Keskpika Ilmaennustuse Keskus – globaalne võrdlusmudel ja ERA5 reanalüüs, mis on sellel saidil iga kliimakeskmise ja iga rekordi taga.",
    sourceCams: "Copernicuse atmosfääriseire teenus annab saasteainete ja õietolmu väljad, millele õhukvaliteedi ja õietolmu lehed tuginevad.",
    blendH: "Kuidas mudeleid ühendatakse",
    blendBody1:
      "Enamik lehti näitab üht arvurida, kuid see rida ei ole üks mudel. Iga tunni jaoks küsime mitut sõltumatut käivitust ja võtame nende segu parima hinnanguna, sest ükski mudel ei võida kõikjal: üks saab paremini hakkama rannikuuduga, teine mäeaheliku tuulevarjuga, kolmas suvise äikese teekonnaga.",
    blendBody2:
      "„Mudelite kooskõla“, mida näidatakse esilehel ja prognoosi usaldusväärsuse lehtedel, on nende käivituste hajuvus. Kui nad jäävad umbes kraadi kaugusele teineteisest, on kindlus suur ja arvu järgi saab planeerida. Kui need hajuvad rohkem kui viie kraadi peale või ei ole isegi ühel nõul selles, kas üldse sajab, on see väike – ja seda tasub enne otsust teada. Seepärast näitame lahkarvamust, mitte ei peida seda ühe sileda arvu taha.",
    blendBody3:
      "Konkreetselt läheb segusse viis arvutuskäiku: Open-Meteo best_match, ECMWFi IFS, DWD ICON, NOAA GFS ja Kanada ilmateenistuse GEM. Pidevaid suurusi, nagu temperatuur ja tuule kiirus, keskmistatakse kaaludeta, tuule suunda ringkeskmisena, sest 350 ja 10 kraadi keskmine on 0, mitte 180. Ilmasümbolit ei keskmistata üldse, selle otsustab enamus. Ükski mudel ei saa piirkondlikku eelist: seal, kus mõni neist tabab süstemaatiliselt paremini, paistab see hajuvusest, mitte käsitsi seatud kaalust.",
    limitsH: "Kus prognoos on nõrk",
    limitsBody1:
      "Suvised äikesed on kõige raskem juhtum: mudelid paigutavad need piirkonda, aga mitte tänavale, nii et rakk võib sinust kümne kilomeetri kauguselt mööda minna ja piirkonna kohta oli lehel ikkagi õigus. Udu orgudes ja külma õhu järved on teine nõrk koht, sest need tekivad allpool globaalse võrgu lahutusvõimet. Lumepiir võib nihkuda mõnesaja kõrgusmeetri võrra. Ja õietolm on Euroopa toode: väljaspool CAMSi ala ei teata me pigem midagi kui oletust.",
    limitsBody2:
      "Ametlikel hoiatustel on alati eesõigus. Kui riiklik ilmateenistus annab tormi-, üleujutus- või kuumahoiatuse, kehtib see – see sait on mudelipõhine abi planeerimisel, mitte asendus.",
  },
  ca: {
    whoH: "Qui hi ha al darrere",
    whoBody:
      "Weathervio es gestiona de manera independent, sense redacció i sense un grup de mitjans al darrere. Va néixer d'una molèstia senzilla: totes les aplicacions del temps mostren un número, cap no diu fins a quin punt és fiable aquesta xifra i gairebé cap no coneix el poble on vius de debò. Per això està construït a l'inrevés: tots els llocs del món i honestedat sobre fins a quin punt discrepen els models.",
    sourcesH: "D'on venen les dades",
    sourceOpenMeteo: "La capa que agrupa el que consulten aquestes pàgines: execucions de models globals i regionals, qualitat de l'aire, pol·len i l'arxiu de reanàlisi, mitjançant una API oberta.",
    sourceMetNo: "L'Institut Meteorològic Noruec: la segona font independent que manté disponible una ubicació quan la principal està saturada.",
    sourceDwd: "El servei meteorològic alemany executa ICON, el model d'alta resolució que aporta l'Europa central a la barreja.",
    sourceEcmwf: "El Centre Europeu de Previsions Meteorològiques a Mitjà Termini: el model global de referència i, amb ERA5, la reanàlisi que hi ha darrere de cada mitjana climàtica i de cada rècord d'aquest lloc.",
    sourceCams: "El Servei de Vigilància Atmosfèrica de Copernicus aporta els camps de contaminants i de pol·len que hi ha darrere de les pàgines de qualitat de l'aire i de pol·len.",
    blendH: "Com es combinen els models",
    blendBody1:
      "La majoria de pàgines mostren una sola fila de números, però aquesta fila no és un únic model. Per a cada hora consultem diverses execucions independents i en prenem la barreja com a millor estimació, perquè cap model no guanya a tot arreu: un resol millor la boira costanera, un altre el sotavent d'una serralada, un tercer la trajectòria d'una tempesta d'estiu.",
    blendBody2:
      "La «concordança entre models» que apareix a la portada i a les pàgines de fiabilitat és la dispersió entre aquestes execucions. Quan queden dins d'aproximadament un grau les unes de les altres, la confiança és alta i es pot planificar amb el número. Quan es dispersen més de cinc graus o ni tan sols coincideixen sobre si plourà, la confiança és baixa, i això val la pena saber-ho abans de decidir: per això mostrem la discrepància en comptes d'amagar-la darrere d'una xifra neta.",
    blendBody3:
      "Concretament, a la barreja hi entren cinc execucions: el best_match d'Open-Meteo, l'IFS de l'ECMWF, l'ICON del DWD, el GFS de la NOAA i el GEM del servei meteorològic canadenc. Les magnituds contínues, com la temperatura i la velocitat del vent, es promitgen sense ponderació; la direcció del vent, com a mitjana circular, perquè la mitjana de 350 i 10 graus és 0 i no 180. El símbol del temps no es promitja gens: es decideix per majoria. Cap model no rep cap avantatge regional: allà on un encerta sistemàticament més, això es veu en la dispersió i no en una ponderació posada a mà.",
    limitsH: "On la previsió és feble",
    limitsBody1:
      "Les tempestes d'estiu són el cas més difícil: els models les situen en una regió, no en un carrer, de manera que una cèl·lula et pot passar a deu quilòmetres i, per a la regió, la pàgina igualment haurà encertat. La boira a les valls i les bosses d'aire fred són el segon punt feble, perquè es formen per sota de la resolució d'una malla global. La cota de neu es desplaça uns quants centenars de metres d'altitud. I el pol·len és un producte europeu: fora del domini del CAMS preferim no donar cap valor en lloc de donar una conjectura.",
    limitsBody2:
      "Els avisos oficials sempre tenen prioritat. Si el teu servei meteorològic nacional emet un avís de tempesta, inundació o calor, aquell avís mana: aquest lloc és orientació de models per planificar, no un substitut.",
  },
  is: {
    whoH: "Hver stendur á bak við þetta",
    whoBody:
      "Weathervio er rekið sjálfstætt, án ritstjórnar og án fjölmiðlasamsteypu að baki. Það varð til úr einfaldri gremju: öll veðurforrit sýna eina tölu, ekkert þeirra segir hversu örugg sú tala er og nánast ekkert þekkir þorpið þar sem maður býr í raun. Þess vegna er það byggt öfugt: hver staður á jörðinni og hreinskilni um hversu mikið líkönin greinir á.",
    sourcesH: "Hvaðan gögnin koma",
    sourceOpenMeteo: "Samsöfnunarlagið sem þessar síður spyrja: keyrslur hnattrænna og svæðisbundinna líkana, loftgæði, frjókorn og endurgreiningarsafnið, um ein opin forritsskil.",
    sourceMetNo: "Norska veðurstofan – sjálfstæða aukalindin sem tryggir að staðurinn skili gögnum þegar aðalstraumurinn er undir álagi.",
    sourceDwd: "Þýska veðurstofan keyrir ICON, háupplausnarlíkanið sem ber Mið-Evrópu í blöndunni.",
    sourceEcmwf: "Evrópumiðstöð meðaldrægra veðurspáa – hnattræna viðmiðunarlíkanið og með ERA5 endurgreiningin að baki hverju loftslagsmeðaltali og hverju meti á þessum vef.",
    sourceCams: "Copernicus-andrúmsloftsvöktunin útvegar mengunar- og frjókornasviðin sem loftgæða- og frjókornasíðurnar hvíla á.",
    blendH: "Hvernig líkönin eru sameinuð",
    blendBody1:
      "Flestar síður sýna eina röð af tölum, en sú röð er ekki eitt líkan. Fyrir hverja klukkustund sækjum við nokkrar sjálfstæðar keyrslur og tökum blöndu þeirra sem besta mat, því ekkert líkan vinnur alls staðar: eitt ræður betur við strandþoku, annað hléhlið fjallgarðs, það þriðja braut sumarþrumuveðurs.",
    blendBody2:
      "„Samræmi líkana“ sem sést á forsíðu og á síðum um áreiðanleika spár er dreifingin milli þessara keyrslna. Þegar þær lenda innan við eina gráðu hver frá annarri er traustið mikið og hægt er að skipuleggja eftir tölunni. Þegar þær dreifast yfir fimm gráður eða eru ekki einu sinni sammála um hvort rigni er það lítið – og það er þess virði að vita áður en ákveðið er. Þess vegna sýnum við ósamhljóminn í stað þess að fela hann á bak við eina snyrtilega tölu.",
    blendBody3:
      "Nánar tiltekið fara fimm keyrslur í blönduna: best_match frá Open-Meteo, IFS frá ECMWF, ICON frá DWD, GFS frá NOAA og GEM frá kanadísku veðurstofunni. Samfelldar stærðir á borð við hita og vindhraða eru meðaltöldar án vægis, vindáttin sem hringlaga meðaltal, því meðaltal 350 og 10 gráða er 0 en ekki 180. Veðurtáknið er alls ekki meðaltalið, um það ræður meirihluti. Ekkert líkan fær svæðisbundinn bónus: þar sem eitt þeirra hittir kerfisbundið betur sést það í dreifingunni en ekki í vægi sem við settum í höndunum.",
    limitsH: "Hvar spáin er veik",
    limitsBody1:
      "Sumarþrumuveður eru erfiðasta tilvikið: líkön setja þau á svæði en ekki á götu, svo klasi getur farið tíu kílómetra framhjá og fyrir svæðið hafði síðan samt rétt fyrir sér. Þoka í dölum og kaldaloftstjarnir eru annar veikleiki, því þær myndast undir upplausn hnattræns nets. Snælína færist til um nokkur hundruð hæðarmetra. Og frjókorn eru evrópsk afurð: utan CAMS-svæðisins segjum við frekar ekkert en ágiskun.",
    limitsBody2:
      "Opinberar viðvaranir ganga alltaf fyrir. Þegar veðurstofa þíns lands gefur út storm-, flóða- eða hitaviðvörun er hún það sem gildir – þessi vefur er líkanstuðningur við skipulagningu, ekki staðgengill.",
  },
  tr: {
    whoH: "Bunun arkasında kim var",
    whoBody:
      "Weathervio bağımsız olarak işletiliyor; arkasında yazı işleri de bir medya grubu da yok. Basit bir rahatsızlıktan doğdu: her hava uygulaması bir sayı gösterir, hiçbiri o sayının ne kadar güvenilir olduğunu söylemez ve neredeyse hiçbiri insanın gerçekten yaşadığı köyü tanımaz. Bu yüzden tersinden kuruldu: yeryüzündeki her yer ve modellerin ne kadar ayrıştığı konusunda dürüstlük.",
    sourcesH: "Veriler nereden geliyor",
    sourceOpenMeteo: "Bu sayfaların sorguladığı birleştirme katmanı: küresel ve bölgesel model koşuları, hava kalitesi, polen ve yeniden analiz arşivi – tek bir açık API üzerinden.",
    sourceMetNo: "Norveç Meteoroloji Enstitüsü – birincil akış yoğunken bir konumun sorgulanabilir kalmasını sağlayan bağımsız ikinci kaynak.",
    sourceDwd: "Alman meteoroloji servisi, karışımda Orta Avrupa'nın yükünü taşıyan yüksek çözünürlüklü ICON modelini çalıştırır.",
    sourceEcmwf: "Avrupa Orta Vadeli Hava Tahminleri Merkezi – küresel referans modeli ve ERA5 ile bu sitedeki her iklim ortalamasının ve her rekorun ardındaki yeniden analiz.",
    sourceCams: "Copernicus Atmosfer İzleme Servisi, hava kalitesi ve polen sayfalarının dayandığı kirletici ve polen alanlarını sağlar.",
    blendH: "Modeller nasıl birleştiriliyor",
    blendBody1:
      "Çoğu sayfa tek bir sayı satırı gösterir, ama o satır tek bir model değildir. Her saat için birkaç bağımsız koşu sorgular ve karışımlarını en iyi tahmin olarak alırız; çünkü hiçbir model her yerde kazanmaz: biri kıyı sisini daha iyi tutar, diğeri bir sıradağın rüzgâr altını, üçüncüsü bir yaz fırtınasının izlediği yolu.",
    blendBody2:
      "Ana sayfada ve tahmin güvenilirliği sayfalarında görünen “model uyumu”, bu koşular arasındaki saçılımdır. Birbirlerinden yaklaşık bir derece içinde kalıyorlarsa güven yüksektir ve sayıya göre plan yapılabilir. Beş dereceye yayılıyorlar ya da yağmur yağıp yağmayacağında bile anlaşamıyorlarsa güven düşüktür – ve bunu karar vermeden önce bilmeye değer. Bu yüzden uyuşmazlığı temiz bir rakamın arkasına saklamak yerine gösteriyoruz.",
    blendBody3:
      "Somut olarak karışıma beş koşu giriyor: Open-Meteo'nun best_match'i, ECMWF'nin IFS'i, DWD'nin ICON'u, NOAA'nın GFS'i ve Kanada meteoroloji servisinin GEM'i. Sıcaklık ve rüzgâr hızı gibi sürekli büyüklükler ağırlıksız ortalanır, rüzgâr yönü ise dairesel ortalama ile, çünkü 350 ile 10 derecenin ortalaması 0'dır, 180 değil. Hava simgesi hiç ortalanmaz, ona çoğunluk karar verir. Hiçbir modele bölgesel ayrıcalık tanınmaz: biri sistemli olarak daha isabetliyse bu, elle konmuş bir ağırlıkta değil, saçılımda görünür.",
    limitsH: "Tahminin zayıf olduğu yerler",
    limitsBody1:
      "Yaz aylarındaki gök gürültülü fırtınalar en zor durumdur: modeller onları bir bölgeye koyar, bir sokağa değil; hücre sizi on kilometreyle ıskalayabilir ve sayfa bölge açısından yine de haklı çıkar. Vadi sisi ve soğuk hava gölleri ikinci zayıf noktadır, çünkü küresel ızgaranın çözünürlüğünün altında oluşurlar. Dağlarda kar sınırı birkaç yüz metre aşağı ya da yukarı kayabilir. Polen verisi ise yalnızca Avrupa'yı kapsar: CAMS alanının dışında tahmin yürütmektense hiçbir değer vermemeyi tercih ediyoruz.",
    limitsBody2:
      "Resmî uyarılar her zaman önceliklidir. Ulusal meteoroloji kurumunuz fırtına, sel veya sıcaklık uyarısı yayımladığında geçerli olan odur – bu site planlama için model desteğidir, onun yerine geçmez.",
  },
  ar: {
    whoH: "من يقف خلف هذا",
    whoBody:
      "يُدار Weathervio باستقلالية، بلا هيئة تحرير وبلا مجموعة إعلامية خلفه. وُلد من انزعاج بسيط: كل تطبيق طقس يعرض رقمًا واحدًا، ولا أحد منها يقول كم هذا الرقم موثوق، وقلّ أن يعرف أيٌّ منها القرية التي يعيش فيها المرء فعلًا. لذلك بُني بالمقلوب: كل مكان على الأرض، وصراحةٌ في مقدار اختلاف النماذج.",
    sourcesH: "من أين تأتي البيانات",
    sourceOpenMeteo: "طبقة التجميع التي تستعلم منها هذه الصفحات: تشغيلات النماذج العالمية والإقليمية، وجودة الهواء، وحبوب اللقاح، وأرشيف إعادة التحليل، عبر واجهة برمجية مفتوحة واحدة.",
    sourceMetNo: "المعهد النرويجي للأرصاد الجوية — المصدر الثاني المستقل الذي يُبقي استعلام الموقع ممكنًا حين يكون المصدر الأساسي مثقلًا.",
    sourceDwd: "خدمة الأرصاد الألمانية تشغّل ICON، النموذج عالي الدقة الذي يتكفّل بوسط أوروبا في المزيج.",
    sourceEcmwf: "المركز الأوروبي للتنبؤات الجوية متوسطة المدى — النموذج العالمي المرجعي، ومع ERA5 إعادة التحليل خلف كل معدل مناخي وكل رقم قياسي في هذا الموقع.",
    sourceCams: "خدمة كوبرنيكوس لمراقبة الغلاف الجوي تزوّد حقول الملوثات وحبوب اللقاح التي تقوم عليها صفحات جودة الهواء وحبوب اللقاح.",
    blendH: "كيف تُجمع النماذج",
    blendBody1:
      "معظم الصفحات تعرض سطرًا واحدًا من الأرقام، لكن ذلك السطر ليس نموذجًا واحدًا. لكل ساعة نستعلم عدة تشغيلات مستقلة ونأخذ مزيجها كأفضل تقدير، لأنه ما من نموذج يتفوق في كل مكان: أحدها يجيد ضباب السواحل، وآخر الجانب المحمي من سلسلة جبلية، وثالث مسار عاصفة صيفية.",
    blendBody2:
      "«توافق النماذج» الظاهر في الصفحة الرئيسية وفي صفحات موثوقية التنبؤ هو التشتت بين تلك التشغيلات. فإذا تقاربت في حدود درجة واحدة كانت الثقة عالية وأمكن التخطيط على الرقم. وإذا تباعدت خمس درجات أو لم تتفق أصلًا على هطول المطر كانت الثقة منخفضة — وهذا ما يستحق أن يُعرف قبل القرار. لذلك نُظهر الاختلاف بدل إخفائه خلف رقم أنيق.",
    blendBody3:
      "بالتفصيل، تدخل في المزيج خمس عمليات تشغيل: best_match من Open-Meteo، ونموذج IFS للمركز الأوروبي، ونموذج ICON للهيئة الألمانية، ونموذج GFS لهيئة NOAA، ونموذج GEM للهيئة الكندية. تُحسب القيم المتصلة، مثل درجة الحرارة وسرعة الرياح، بمتوسط دون أوزان، أما اتجاه الرياح فبمتوسط دائري، لأن متوسط 350 و10 درجات هو صفر لا 180. أما رمز الطقس فلا يُحسب بالمتوسط إطلاقًا، بل تحسمه الأغلبية. ولا يحصل أي نموذج على أفضلية إقليمية: حيث يكون أحدها أدق باطّراد، يظهر ذلك في التشتّت لا في وزن وضعناه بأيدينا.",
    limitsH: "أين يكون التنبؤ ضعيفًا",
    limitsBody1:
      "العواصف الرعدية الصيفية أصعب الحالات: تضعها النماذج في إقليم لا في شارع، فقد تمرّ الخلية على بعد عشرة كيلومترات وتظل الصفحة محقّة بشأن الإقليم. ضباب الأودية وبرك الهواء البارد نقطة الضعف الثانية، لأنها تتشكل دون دقة الشبكة العالمية. وخط تساقط الثلج يتحرك مع بضع مئات من الأمتار ارتفاعًا. أما حبوب اللقاح فمنتج أوروبي: خارج نطاق CAMS نفضّل ألا نذكر شيئًا على أن نخمّن.",
    limitsBody2:
      "للتحذيرات الرسمية الأولوية دائمًا. فإذا أصدرت هيئة الأرصاد الوطنية تحذيرًا من عاصفة أو فيضان أو موجة حر، فهو المرجع — وهذا الموقع عون قائم على النماذج للتخطيط، لا بديلٌ عنه.",
  },
  cs: {
    whoH: "Kdo za tím stojí",
    whoBody:
      "Weathervio je provozováno nezávisle, bez redakce a bez mediálního domu za zády. Vzniklo z prosté nespokojenosti: každá aplikace na počasí ukáže jedno číslo, žádná neřekne, jak jisté to číslo je, a téměř žádná nezná vesnici, ve které člověk opravdu bydlí. Proto je postavené obráceně: každé místo na světě a upřímnost o tom, jak moc se modely rozcházejí.",
    sourcesH: "Odkud data pocházejí",
    sourceOpenMeteo: "Agregační vrstva, ze které tyto stránky čerpají: běhy globálních i regionálních modelů, kvalita ovzduší, pyl a archiv reanalýzy přes jedno otevřené API.",
    sourceMetNo: "Norský meteorologický ústav – nezávislý druhý zdroj, díky němuž se místo stále podaří najít, když je hlavní tok vytížený.",
    sourceDwd: "Německá meteorologická služba počítá ICON, model s vysokým rozlišením, na kterém ve směsi stojí předpověď pro střední Evropu.",
    sourceEcmwf: "Evropské středisko pro střednědobé předpovědi počasí – globální referenční model a v podobě ERA5 také reanalýza, z níž vychází každý klimatický průměr a každý rekord na těchto stránkách.",
    sourceCams: "Služba Copernicus pro monitorování atmosféry dodává pole znečišťujících látek a pylu, na nichž stojí stránky o kvalitě ovzduší a pylu.",
    blendH: "Jak se modely kombinují",
    blendBody1:
      "Většina stránek ukazuje jeden řádek čísel, ale ten řádek není jeden model. Pro každou hodinu se ptáme několika nezávislých běhů a jejich směs bereme jako nejlepší odhad, protože žádný model nevyhrává všude: jeden lépe zvládne pobřežní mlhu, druhý závětrnou stranu pohoří, třetí dráhu letní bouřky.",
    blendBody2:
      "„Shoda modelů“ na úvodní stránce a na stránkách spolehlivosti předpovědi je rozptyl mezi těmito běhy. Když jsou od sebe zhruba do jednoho stupně, důvěra je vysoká a podle čísla se dá plánovat. Když se rozestoupí na pět stupňů nebo se neshodnou ani na tom, jestli vůbec bude pršet, je nízká – a to stojí za to vědět před rozhodnutím. Proto neshodu ukazujeme, místo abychom ji schovali za jedno hladké číslo.",
    blendBody3:
      "Konkrétně do směsi vstupuje pět běhů: best_match od Open-Meteo, IFS z ECMWF, ICON z DWD, GFS z NOAA a GEM kanadské meteorologické služby. Spojité veličiny, jako teplota a rychlost větru, se průměrují bez vah, směr větru jako kruhový průměr, protože průměr z 350 a 10 stupňů je 0, a nikoli 180. Symbol počasí se neprůměruje vůbec, rozhoduje o něm většina. Žádný model nedostává regionální bonus: tam, kde je některý systematicky lepší, je to vidět na rozptylu, ne na váze nastavené ručně.",
    limitsH: "Kde je předpověď slabá",
    limitsBody1:
      "Letní bouřky jsou nejtěžší případ: modely je umístí do regionu, ne do ulice, takže buňka vás může minout o deset kilometrů a pro region měla stránka stejně pravdu. Mlha v údolích a jezera studeného vzduchu jsou druhé slabé místo, protože vznikají pod rozlišením globální sítě. Sněhová čára se posouvá o několik set výškových metrů. A pyl je evropský produkt: mimo doménu CAMS raději neuvádíme nic než dohad.",
    limitsBody2:
      "Úřední výstrahy mají vždy přednost. Když národní meteorologická služba vydá výstrahu před bouřkou, povodní nebo horkem, platí ta – tyto stránky jsou modelová pomůcka k plánování, ne její náhrada.",
  },
  hu: {
    whoH: "Ki áll mögötte",
    whoBody:
      "A Weathervio független üzemeltetésben működik, szerkesztőség és médiaház nélkül. Egy egyszerű bosszúságból nőtt ki: minden időjárás-alkalmazás egyetlen számot mutat, egyik sem mondja meg, mennyire biztos az a szám, és szinte egyik sem ismeri azt a falut, ahol az ember valóban lakik. Ezért fordítva épült: a Föld minden helye, és őszinteség arról, mennyire térnek el a modellek.",
    sourcesH: "Honnan jönnek az adatok",
    sourceOpenMeteo: "Az összegző réteg, amelyet ezek az oldalak lekérdeznek: globális és regionális modellfuttatások, levegőminőség, pollen és a reanalízis-archívum egyetlen nyílt API-n keresztül.",
    sourceMetNo: "A Norvég Meteorológiai Intézet – a független második forrás, amely akkor is megtalálja a keresett helyet, amikor az elsődleges adatfolyam terhelt.",
    sourceDwd: "A német meteorológiai szolgálat futtatja az ICON-t, a nagy felbontású modellt, amely a modellek keverékében Közép-Európában a fő szerepet kapja.",
    sourceEcmwf: "Az Európai Középtávú Időjárás-előrejelző Központ – a globális referenciamodell, és az ERA5-reanalízis készítője – ez a reanalízis áll minden éghajlati átlag és minden rekord mögött ezen az oldalon.",
    sourceCams: "A Copernicus légkörfigyelő szolgálata adja a szennyezőanyag- és pollenmezőket, amelyeken a levegőminőségi és pollenoldalak állnak.",
    blendH: "Hogyan kombináljuk a modelleket",
    blendBody1:
      "A legtöbb oldal egyetlen számsort mutat, de ez a sor nem egyetlen modell. Minden órára több független futtatást kérdezünk le, és ezek keverékét vesszük a legjobb becslésnek, mert egyetlen modell sem nyer mindenütt: az egyik a parti ködöt kezeli jobban, a másik egy hegyvonulat szélárnyékát, a harmadik egy nyári zivatar pályáját.",
    blendBody2:
      "A címlapon és az előrejelzés megbízhatóságát mutató oldalakon látható „Modellek egyezése” az e futtatások közötti szórás. Ha nagyjából egy fokon belül vannak egymástól, a bizalom magas, és a számra lehet tervezni. Ha öt fokon szóródnak, vagy még abban sem értenek egyet, hogy esik-e egyáltalán, akkor alacsony – és ezt érdemes tudni a döntés előtt. Ezért mutatjuk az egyet nem értést, ahelyett, hogy egy sima szám mögé rejtenénk.",
    blendBody3:
      "Konkrétan öt futás kerül a keverékbe: az Open-Meteo best_match, az ECMWF IFS, a DWD ICON, a NOAA GFS és a kanadai meteorológiai szolgálat GEM modellje. A folytonos mennyiségeket, mint a hőmérséklet és a szélsebesség, súlyozás nélkül átlagoljuk, a szélirányt körátlagként, mert 350 és 10 fok átlaga 0, nem pedig 180. Az időjárás-ikont egyáltalán nem átlagoljuk, arról a többség dönt. Egyik modell sem kap területi előnyt: ahol valamelyik rendszeresen pontosabb, az a szórásban látszik, nem egy kézzel beállított súlyban.",
    limitsH: "Hol gyenge az előrejelzés",
    limitsBody1:
      "A nyári zivatarok a legnehezebb eset: a modellek régióba helyezik őket, nem utcába, így egy cella tíz kilométerrel elkerülhet, és a régióra nézve az oldalnak mégis igaza volt. A völgyi köd és a hideglevegő-tavak a második gyenge pont, mert a globális rács felbontása alatt alakulnak ki. A hóhatár néhány száz métert mozdul fel-le. A pollen pedig európai termék: a CAMS-tartományon kívül inkább semmit nem jelentünk, mint találgatást.",
    limitsBody2:
      "A hivatalos riasztásoknak mindig elsőbbségük van. Ha a nemzeti meteorológiai szolgálat vihar-, árvíz- vagy hőségriasztást ad ki, az a mérvadó – ez az oldal modellalapú segítség a tervezéshez, nem helyettesíti azt.",
  },
  da: {
    whoH: "Hvem der står bag",
    whoBody:
      "Weathervio drives uafhængigt, uden redaktion og uden et mediehus i ryggen. Det voksede ud af en simpel irritation: alle vejr-apps viser ét tal, ingen siger, hvor sikkert det tal er, og næsten ingen kender den landsby, man rent faktisk bor i. Derfor er det bygget omvendt: hvert sted på jorden og ærlighed om, hvor meget modellerne er uenige.",
    sourcesH: "Hvor data kommer fra",
    sourceOpenMeteo: "Det samlende lag, som disse sider henter data fra: kørsler af globale og regionale modeller, luftkvalitet, pollen og reanalysearkivet, gennem ét åbent API.",
    sourceMetNo: "Norges meteorologiske institut – den uafhængige reservekilde, der stadig leverer data for stedet, når den primære datastrøm er belastet.",
    sourceDwd: "Den tyske vejrtjeneste kører ICON, højopløsningsmodellen, som blandingen især støtter sig til i Centraleuropa.",
    sourceEcmwf: "Det Europæiske Center for Mellemfristede Vejrprognoser – den globale referencemodel og med ERA5 den reanalyse, der ligger bag hvert klimagennemsnit og hver rekord på dette websted.",
    sourceCams: "Copernicus' atmosfæreovervågningstjeneste leverer felterne med forurenende stoffer og pollen, som luftkvalitets- og pollensiderne hviler på.",
    blendH: "Hvordan modellerne kombineres",
    blendBody1:
      "De fleste sider viser én række tal, men den række er ikke én model. For hver time henter vi flere uafhængige kørsler og tager deres blanding som bedste skøn, for ingen model vinder alle steder: den ene klarer kysttåge bedre, den anden læsiden af en bjergkæde, den tredje banen for et sommertordenvejr.",
    blendBody2:
      "„Modeloverensstemmelse“, som vises på forsiden og på siderne om prognosesikkerhed, er spredningen mellem disse kørsler. Når de ligger højst cirka én grad fra hinanden, er tilliden høj, og man kan planlægge efter tallet. Når de spreder sig over fem grader eller ikke engang er enige om, hvorvidt det regner, er den lav – og det er værd at vide, før man beslutter sig. Derfor viser vi uenigheden i stedet for at skjule den bag ét pænt tal.",
    blendBody3:
      "Konkret indgår fem kørsler i blandingen: best_match fra Open-Meteo, IFS fra ECMWF, ICON fra DWD, GFS fra NOAA og GEM fra den canadiske vejrtjeneste. Kontinuerte størrelser som temperatur og vindhastighed midles uden vægte, vindretningen som cirkulært gennemsnit, for gennemsnittet af 350 og 10 grader er 0 og ikke 180. Vejrsymbolet midles slet ikke, det afgøres ved flertal. Ingen model får en regional bonus: dér hvor en af dem systematisk rammer bedre, ses det i spredningen og ikke i en vægt, vi har sat manuelt.",
    limitsH: "Hvor prognosen er svag",
    limitsBody1:
      "Sommertordenvejr er det sværeste tilfælde: modellerne placerer dem i en region, ikke i en gade, så en celle kan ramme ti kilometer ved siden af, og for regionen havde siden alligevel ret. Tåge i dale og kuldesøer er det andet svage punkt, fordi den dannes under opløsningen i et globalt gitter. Snegrænsen flytter sig med et par hundrede højdemeter. Og pollen er et europæisk produkt: uden for CAMS-området melder vi hellere ingenting end et gæt.",
    limitsBody2:
      "Officielle varsler går altid forud. Når din nationale vejrtjeneste udsender et storm-, oversvømmelses- eller hedebølgevarsel, er det dét, der gælder – dette websted er modelstøtte til planlægning, ikke en erstatning.",
  },
  sl: {
    whoH: "Kdo stoji za tem",
    whoBody:
      "Weathervio deluje neodvisno, brez uredništva in brez medijske hiše za hrbtom. Nastal je iz preproste jeze: vsaka vremenska aplikacija pokaže eno številko, nobena ne pove, kako zanesljiva je, in skoraj nobena ne pozna vasi, v kateri človek res živi. Zato je zgrajen obratno: vsak kraj na svetu in poštenost o tem, kako zelo se modeli razhajajo.",
    sourcesH: "Od kod prihajajo podatki",
    sourceOpenMeteo: "Združevalna plast, ki jo te strani povprašujejo: zagoni globalnih in regionalnih modelov, kakovost zraka, cvetni prah in arhiv reanalize prek enega odprtega API-ja.",
    sourceMetNo: "Norveški meteorološki inštitut – neodvisni drugi vir, ki ohrani kraj dosegljiv, ko je glavni tok obremenjen.",
    sourceDwd: "Nemška vremenska služba računa ICON, model visoke ločljivosti, ki v mešanici nosi srednjo Evropo.",
    sourceEcmwf: "Evropski center za srednjeročne vremenske napovedi – globalni referenčni model in reanaliza ERA5 za vsakim podnebnim povprečjem in vsakim rekordom na tej strani.",
    sourceCams: "Copernicusova služba za spremljanje ozračja daje polja onesnaževal in cvetnega prahu, na katerih stojita strani o kakovosti zraka in cvetnem prahu.",
    blendH: "Kako se modeli združujejo",
    blendBody1:
      "Večina strani kaže eno vrstico številk, a ta vrstica ni en model. Za vsako uro povprašamo več neodvisnih zagonov in njihovo mešanico vzamemo kot najboljšo oceno, kajti noben model ne zmaga povsod: eden bolje obvlada obalno meglo, drugi zavetrno stran gorske verige, tretji pot poletne nevihte.",
    blendBody2:
      "„Ujemanje modelov“, prikazano na naslovnici in na straneh o zanesljivosti napovedi, je razpršenost med temi zagoni. Ko se ujemajo znotraj približno ene stopinje, je zaupanje visoko in po številki se da načrtovati. Ko se razpršijo čez pet stopinj ali se ne strinjajo niti o tem, ali sploh dežuje, je nizko – in to je vredno vedeti pred odločitvijo. Zato neskladje pokažemo, namesto da bi ga skrili za eno gladko številko.",
    blendBody3:
      "Konkretno v mešanico vstopi pet tekov: best_match iz Open-Meteo, IFS iz ECMWF, ICON iz DWD, GFS iz NOAA in GEM kanadske meteorološke službe. Zvezne količine, kot sta temperatura in hitrost vetra, povprečimo brez uteži, smer vetra kot krožno povprečje, saj je povprečje 350 in 10 stopinj 0, ne 180. Vremenskega znaka sploh ne povprečimo, o njem odloči večina. Noben model ne dobi regionalne prednosti: tam, kjer kateri sistematično zadene bolje, se to vidi v razpršenosti in ne v uteži, postavljeni na roko.",
    limitsH: "Kje je napoved šibka",
    limitsBody1:
      "Poletne nevihte so najtežji primer: modeli jih postavijo v regijo, ne v ulico, zato te lahko celica zgreši za deset kilometrov, glede regije pa je imela stran vseeno prav. Megla v dolinah in jezera hladnega zraka so druga šibka točka, ker nastanejo pod ločljivostjo globalne mreže. Meja sneženja se premika za nekaj sto višinskih metrov. Cvetni prah pa je evropski izdelek: zunaj domene CAMS raje ne javimo ničesar kot ugibanje.",
    limitsBody2:
      "Uradna opozorila imajo vedno prednost. Ko državna vremenska služba izda opozorilo pred nevihto, poplavo ali vročino, velja tisto – ta stran je modelska pomoč pri načrtovanju, ne nadomestilo.",
  },
  lt: {
    whoH: "Kas už to stovi",
    whoBody:
      "Weathervio valdomas nepriklausomai, be redakcijos ir be jokio žiniasklaidos koncerno. Jis gimė iš paprasto susierzinimo: kiekviena orų programėlė rodo vieną skaičių, nė viena nesako, kiek tas skaičius patikimas, ir beveik nė viena nepažįsta kaimo, kuriame žmogus iš tikrųjų gyvena. Todėl jis pastatytas atvirkščiai: kiekviena vieta pasaulyje ir sąžiningumas dėl to, kiek modeliai išsiskiria.",
    sourcesH: "Iš kur gaunami duomenys",
    sourceOpenMeteo: "Apibendrinantis sluoksnis, kurio klausia šie puslapiai: globalių ir regioninių modelių paleidimai, oro kokybė, žiedadulkės ir reanalizės archyvas per vieną atvirą API.",
    sourceMetNo: "Norvegijos meteorologijos institutas – nepriklausomas antrasis šaltinis, kuris leidžia vietovę nustatyti ir tada, kai pagrindinis srautas perkrautas.",
    sourceDwd: "Vokietijos meteorologijos tarnyba skaičiuoja ICON – didelės skiriamosios gebos modelį, kuris mišinyje atsako už Vidurio Europą.",
    sourceEcmwf: "Europos vidutinės trukmės orų prognozių centras – pasaulinis etaloninis modelis ir ERA5 reanalizė, kuria remiasi kiekvienas klimato vidurkis ir kiekvienas rekordas šioje svetainėje.",
    sourceCams: "Copernicus atmosferos stebėsenos tarnyba teikia teršalų ir žiedadulkių laukus, kuriais remiasi oro kokybės ir žiedadulkių puslapiai.",
    blendH: "Kaip modeliai derinami",
    blendBody1:
      "Dauguma puslapių rodo vieną skaičių eilutę, bet ta eilutė nėra vienas modelis. Kiekvienai valandai klausiame kelių nepriklausomų paleidimų ir jų mišinį imame kaip geriausią įvertį, nes nė vienas modelis nelaimi visur: vienas geriau susitvarko su pajūrio rūku, kitas su kalnų grandinės pavėjine puse, trečias su vasaros perkūnijos keliu.",
    blendBody2:
      "„Modelių sutarimas“, rodomas pagrindiniame puslapyje ir prognozės patikimumo puslapiuose, yra šių paleidimų sklaida. Kai jie telpa maždaug į vieną laipsnį, pasitikėjimas didelis ir pagal skaičių galima planuoti. Kai jų vertės išsiskiria daugiau nei penkiais laipsniais arba nesutaria net dėl to, ar apskritai lis, jis mažas – ir tai verta žinoti prieš sprendimą. Todėl nesutarimą rodome, o ne slepiame už vieno gražaus skaičiaus.",
    blendBody3:
      "Konkrečiai į mišinį patenka penki paleidimai: Open-Meteo best_match, ECMWF IFS, DWD ICON, NOAA GFS ir Kanados meteorologijos tarnybos GEM. Tolydžiai kintantys dydžiai, tokie kaip temperatūra ir vėjo greitis, vidurkinami be svorių, vėjo kryptis kaip apskritiminis vidurkis, nes 350 ir 10 laipsnių vidurkis yra 0, o ne 180. Orų ženklas nevidurkinamas visai, jį lemia dauguma. Nė vienas modelis negauna regioninės pirmenybės: ten, kur kuris nors sistemingai tikslesnis, tai matyti iš sklaidos, o ne iš ranka nustatyto svorio.",
    limitsH: "Kur prognozė silpna",
    limitsBody1:
      "Vasaros perkūnijos – sunkiausias atvejis: modeliai jas įdeda į regioną, o ne į gatvę, tad ląstelė gali praeiti už dešimties kilometrų, o dėl regiono puslapis vis tiek buvo teisus. Rūkas slėniuose ir šalto oro ežerai – antra silpnoji vieta, nes jie susidaro žemiau globalaus tinklelio skiriamosios gebos. Sniego riba gali pasislinkti keliais šimtais aukščio metrų. O žiedadulkės yra europinis produktas: už CAMS srities ribų verčiau nepateikiame nieko, negu spėjimą.",
    limitsBody2:
      "Oficialūs įspėjimai visada turi pirmenybę. Kai nacionalinė meteorologijos tarnyba paskelbia audros, potvynio ar karščio įspėjimą, galioja jis – ši svetainė yra modeliais grįsta pagalba planuojant, o ne pakaitalas.",
  },
  fa: {
    whoH: "چه کسی پشت این کار است",
    whoBody:
      "Weathervio مستقل اداره می‌شود؛ نه تحریریه‌ای دارد و نه گروه رسانه‌ای پشت سرش. از دلخوری ساده‌ای زاده شد: هر برنامهٔ هواشناسی یک عدد نشان می‌دهد، هیچ‌کدام نمی‌گوید آن عدد چقدر مطمئن است، و تقریباً هیچ‌کدام روستایی را که آدم واقعاً در آن زندگی می‌کند نمی‌شناسد. پس وارونه ساخته شد: هر جای زمین، و صداقت دربارهٔ اینکه مدل‌ها چقدر با هم اختلاف دارند.",
    sourcesH: "داده‌ها از کجا می‌آیند",
    sourceOpenMeteo: "لایهٔ گردآورنده‌ای که این صفحه‌ها از آن پرس‌وجو می‌کنند: اجرای مدل‌های جهانی و منطقه‌ای، کیفیت هوا، گرده و بایگانی بازتحلیل، از راه یک واسط برنامه‌نویسی باز.",
    sourceMetNo: "مؤسسهٔ هواشناسی نروژ — منبع دوم مستقلی که وقتی جریان اصلی زیر بار است، مکان را همچنان قابل استعلام نگه می‌دارد.",
    sourceDwd: "سازمان هواشناسی آلمان مدل ICON را اجرا می‌کند؛ مدل با تفکیک بالا که سهم اروپای مرکزی را در آمیخته تأمین می‌کند.",
    sourceEcmwf: "مرکز اروپایی پیش‌بینی‌های میان‌مدت جوی — مدل مرجع جهانی و با ERA5 همان بازتحلیلی که پشت هر میانگین اقلیمی و هر رکورد این سایت ایستاده است.",
    sourceCams: "سرویس پایش جو کوپرنیکوس میدان‌های آلاینده و گرده را فراهم می‌کند که صفحه‌های کیفیت هوا و گرده بر آن‌ها استوارند.",
    blendH: "مدل‌ها چگونه ترکیب می‌شوند",
    blendBody1:
      "بیشتر صفحه‌ها یک ردیف عدد نشان می‌دهند، اما آن ردیف یک مدل نیست. برای هر ساعت چند اجرای مستقل را پرس‌وجو می‌کنیم و آمیختهٔ آن‌ها را بهترین برآورد می‌گیریم، چون هیچ مدلی همه‌جا برنده نیست: یکی مه ساحلی را بهتر می‌گیرد، دیگری دامنهٔ پشت‌به‌بادِ یک رشته‌کوه، و سومی مسیر یک توفان تابستانی را.",
    blendBody2:
      "«توافق مدل‌ها» که در صفحهٔ نخست و در صفحه‌های اطمینان پیش‌بینی دیده می‌شود، پراکندگی میان همین اجراهاست. اگر در حدود یک درجه کنار هم بنشینند، اطمینان بالاست و می‌توان بر پایهٔ عدد برنامه ریخت. اگر پنج درجه پخش شوند یا حتی بر سر بارش هم‌رأی نباشند، اطمینان پایین است — و دانستن این پیش از تصمیم ارزش دارد. به همین دلیل اختلاف را نشان می‌دهیم، نه اینکه پشت یک عدد صاف پنهانش کنیم.",
    blendBody3:
      "به‌طور مشخص پنج اجرا وارد ترکیب می‌شوند: best_match از Open-Meteo، مدل IFS مرکز اروپایی، مدل ICON سازمان هواشناسی آلمان، مدل GFS سازمان NOAA و مدل GEM سازمان هواشناسی کانادا. کمیت‌های پیوسته مانند دما و سرعت باد بدون وزن‌دهی میانگین گرفته می‌شوند و جهت باد به‌صورت میانگین دایره‌ای، چون میانگین ۳۵۰ و ۱۰ درجه صفر است نه ۱۸۰. نماد هوا اصلاً میانگین گرفته نمی‌شود، بلکه اکثریت درباره‌اش تصمیم می‌گیرد. هیچ مدلی امتیاز منطقه‌ای نمی‌گیرد: هر جا یکی از آن‌ها به‌طور نظام‌مند دقیق‌تر باشد، این در پراکندگی دیده می‌شود، نه در وزنی که ما با دست گذاشته باشیم.",
    limitsH: "کجا پیش‌بینی ضعیف است",
    limitsBody1:
      "توفان‌های تندری تابستان سخت‌ترین موردند: مدل‌ها آن‌ها را در یک منطقه می‌گذارند نه در یک خیابان، پس ممکن است سلول ده کیلومتر آن‌سوتر بگذرد و صفحه دربارهٔ منطقه باز هم درست گفته باشد. مه درّه‌ها و دریاچه‌های هوای سرد نقطهٔ ضعف دوم‌اند، چون زیر تفکیک شبکهٔ جهانی شکل می‌گیرند. خط برف با چند صد متر ارتفاع جابه‌جا می‌شود. و گرده فرآورده‌ای اروپایی است: بیرون از دامنهٔ CAMS ترجیح می‌دهیم هیچ نگوییم تا اینکه حدس بزنیم.",
    limitsBody2:
      "هشدارهای رسمی همیشه مقدم‌اند. هرگاه سازمان هواشناسی کشورت هشدار توفان، سیل یا گرما صادر کند، همان معتبر است — این سایت کمکی مدل‌محور برای برنامه‌ریزی است، نه جایگزین آن.",
  },
  ja: {
    whoH: "運営しているのは誰か",
    whoBody:
      "Weathervioは独立して運営しています。編集部もなく、背後にメディア企業もありません。きっかけは単純ないら立ちでした。どの天気アプリも数値をひとつ示すだけで、その数値がどれほど確かなのかは教えてくれず、実際に住んでいる村まで扱っているものはほとんどない。だから逆向きに作りました。地球上のあらゆる場所を収め、モデルどうしがどれだけ食い違っているかを隠さないことにしたのです。",
    sourcesH: "データの出どころ",
    sourceOpenMeteo: "本サイトが問い合わせる集約層。全球・領域モデルの実行結果、大気質、花粉、再解析アーカイブを、ひとつの公開APIから取得しています。",
    sourceMetNo: "ノルウェー気象研究所——主系統が混み合っているときにも地点を解決し続ける、独立した第二の情報源です。",
    sourceDwd: "ドイツ気象庁は高解像度モデルICONを運用しており、混合の中で中央ヨーロッパを担っています。",
    sourceEcmwf: "ヨーロッパ中期予報センター——全球の基準モデルであり、ERA5として本サイトのあらゆる平年値と記録の背後にある再解析でもあります。",
    sourceCams: "コペルニクス大気監視サービスが、大気質と花粉のページを支える汚染物質と花粉の場を提供しています。",
    blendH: "モデルをどう組み合わせているか",
    blendBody1:
      "多くのページは一行の数値を示しますが、その一行は単一のモデルではありません。各時刻について複数の独立した実行結果を取得し、その混合を最良推定としています。どのモデルもあらゆる場面で勝つわけではないからです。あるモデルは海岸の霧に強く、別のモデルは山脈の風下に強く、また別のモデルは夏の雷雨の進路に強いのです。",
    blendBody2:
      "トップページや予報信頼度のページに表示される「モデルの一致度」は、これらの実行結果のばらつきです。互いに約1度の範囲に収まれば信頼度は高く、その数値で予定を立てられます。5度に広がったり、そもそも雨が降るかどうかで食い違ったりすれば信頼度は低く——決める前にそれを知る価値があります。だからこそ、きれいな数値の裏に隠さず、食い違いをそのまま示しています。",
    blendBody3:
      "具体的には5つの計算が混合に入ります。Open-Meteoのbest_match、ECMWFのIFS、ドイツ気象庁のICON、NOAAのGFS、カナダ気象局のGEMです。気温や風速のような連続量は重み付けなしで平均し、風向は円周平均を用います。350度と10度の平均は180度ではなく0度だからです。天気記号は平均せず、多数決で決めます。どの数値モデルにも地域ごとの優遇はありません。あるモデルが系統的に当たる場所では、それは手で設定した重みではなく、ばらつきに表れます。",
    limitsH: "予報が弱いところ",
    limitsBody1:
      "夏の雷雨がもっとも難しい場面です。モデルは地域までは当てても通りまでは当てられないので、対流セルが10キロ外れて通過しても、地域としては当たっていたことになります。谷間の霧や冷気だまりが二つめの弱点で、全球格子の解像度より小さいところで生まれます。山の雪線は標高にして数百メートル動きます。花粉は欧州の産物で、CAMSの領域外では推測を出すより何も出さないことを選んでいます。",
    limitsBody2:
      "公式の警報がつねに優先します。各国の気象機関が暴風・洪水・高温の警報を出したときは、その警報が判断の基準です。本サイトは計画のためのモデル情報であって、その代わりではありません。",
  },
  zh: {
    whoH: "谁在做这件事",
    whoBody:
      "Weathervio 独立运营，没有编辑部，背后也没有媒体集团。它起于一个简单的不满：每个天气应用都给出一个数字，没有一个告诉你这个数字有多可靠，也几乎没有一个覆盖你真正居住的那个村子。于是它反过来建：收录地球上的每一个地方，并如实说明模式之间分歧有多大。",
    sourcesH: "数据从哪里来",
    sourceOpenMeteo: "本站查询的汇聚层：全球与区域模式的运行结果、空气质量、花粉以及再分析档案，都经由一个开放接口获取。",
    sourceMetNo: "挪威气象研究所——在主通道繁忙时仍能为各地点提供数据的独立第二来源。",
    sourceDwd: "德国气象局运行 ICON，这个高分辨率模式在混合中负责中欧部分。",
    sourceEcmwf: "欧洲中期天气预报中心——全球参考模式，其 ERA5 再分析支撑着本站的每一项气候平均值与纪录。",
    sourceCams: "哥白尼大气监测服务提供污染物与花粉场，空气质量页和花粉页都建立在其上。",
    blendH: "模式如何组合",
    blendBody1:
      "多数页面只显示一行数字，但这一行不是单一模式。对每个小时，我们查询若干独立的模式运行结果，并取其混合作为最佳估计，因为没有哪个模式处处取胜：有的更擅长海岸雾，有的更擅长山脉背风侧，还有的更擅长夏季雷暴的移动路径。",
    blendBody2:
      "首页和预报可信度页面上的“模型一致性”，就是这些运行结果之间的离散程度。若彼此相差约一度，可信度高，可以照这个数字安排。若散布到五度，甚至在“到底下不下雨”上都不一致，可信度就低——而这正是决定之前值得知道的。所以我们把分歧摆出来，而不是藏在一个漂亮的数字后面。",
    blendBody3:
      "具体来说，混合由五次运行组成：Open-Meteo 的 best_match、欧洲中期天气预报中心的 IFS、德国气象局的 ICON、美国 NOAA 的 GFS，以及加拿大气象局的 GEM。气温、风速这类连续量按不加权的平均计算，风向用圆周平均，因为 350 度和 10 度的平均是 0 度而不是 180 度。天气图标完全不做平均，而是按多数决定。没有任何模式享有地区性加成：某个模式在哪里系统性地更准，体现在离散度上，而不是体现在我们手工设定的权重里。",
    limitsH: "预报在哪里薄弱",
    limitsBody1:
      "夏季雷暴最难：模式能把它放进一个区域，却放不进一条街，于是一个对流单体可能在十公里外掠过，而就区域而言页面仍然说对了。山谷中的雾和冷空气湖是第二个弱点，因为它们生成于全球网格分辨率之下。雪线会随几百米的高差移动。花粉数据则仅限欧洲：在 CAMS 域外，我们宁可不给数值，也不给猜测。",
    limitsBody2:
      "官方预警始终优先。当你所在国家的气象部门发布风暴、洪水或高温预警时，以该预警为准——本站是用于规划的模式参考，不是它的替代。",
  },
  ko: {
    whoH: "누가 만들고 있는가",
    whoBody:
      "Weathervio는 편집국도, 배후의 미디어 그룹도 없이 독립적으로 운영됩니다. 시작은 단순한 불만이었습니다. 모든 날씨 앱이 숫자 하나를 보여 주지만, 그 숫자가 얼마나 확실한지는 아무도 말해 주지 않고, 실제로 사는 마을을 다루는 앱은 거의 없습니다. 그래서 정반대로 만들었습니다. 지구상의 모든 장소를 담고, 모델들이 얼마나 어긋나는지를 숨기지 않기로.",
    sourcesH: "데이터의 출처",
    sourceOpenMeteo: "이 페이지들이 조회하는 집계 계층입니다. 전 지구·지역 모델 실행 결과, 대기질, 꽃가루, 재분석 자료를 하나의 공개 API로 가져옵니다.",
    sourceMetNo: "노르웨이 기상연구소 — 주 경로가 붐빌 때도 지점을 계속 조회할 수 있게 해 주는 독립적인 두 번째 출처입니다.",
    sourceDwd: "독일 기상청은 고해상도 모델 ICON을 운용하며, 모델 혼합에서 중부 유럽 예보의 중심축을 맡습니다.",
    sourceEcmwf: "유럽중기예보센터 — 전 지구 기준 모델이자, ERA5 재분석으로 이 사이트의 모든 기후 평년값과 기록의 바탕이 됩니다.",
    sourceCams: "코페르니쿠스 대기 감시 서비스가 대기질·꽃가루 페이지의 바탕이 되는 오염물질과 꽃가루 자료를 제공합니다.",
    blendH: "모델을 어떻게 결합하는가",
    blendBody1:
      "대부분의 페이지는 한 줄의 숫자를 보여 주지만, 그 줄은 하나의 모델이 아닙니다. 매 시각마다 여러 독립 실행 결과를 조회해 그 혼합을 최선의 추정으로 삼습니다. 어떤 모델도 모든 곳에서 이기지는 못하기 때문입니다. 어떤 모델은 해안 안개에, 다른 모델은 산맥의 풍하측에, 또 다른 모델은 여름 뇌우의 경로에 강합니다.",
    blendBody2:
      "첫 화면과 예보 신뢰도 페이지에 보이는 '모델 일치도'는 이 실행 결과들의 퍼짐입니다. 서로 약 1도 안에 들어오면 신뢰도가 높아 그 숫자로 계획을 세울 수 있습니다. 5도로 퍼지거나 비가 올지조차 의견이 갈리면 신뢰도가 낮고 — 그것이야말로 결정하기 전에 알아야 할 정보입니다. 그래서 깔끔한 숫자 뒤에 숨기지 않고 불일치를 그대로 보여 줍니다.",
    blendBody3:
      "구체적으로 다섯 번의 계산이 혼합에 들어갑니다. Open-Meteo의 best_match, ECMWF의 IFS, 독일 기상청의 ICON, NOAA의 GFS, 캐나다 기상청의 GEM입니다. 기온이나 풍속 같은 연속량은 가중치 없이 평균하고, 풍향은 원형 평균을 씁니다. 350도와 10도의 평균은 180도가 아니라 0도이기 때문입니다. 날씨 기호는 아예 평균하지 않고 다수결로 정합니다. 어떤 모델에도 지역별 가산점은 없습니다. 어느 모델이 체계적으로 더 잘 맞는 곳이 있다면, 그것은 우리가 손으로 정한 가중치가 아니라 산포에 드러납니다.",
    limitsH: "예보가 약한 지점",
    limitsBody1:
      "여름 뇌우가 가장 어렵습니다. 모델은 지역까지는 맞히지만 길거리까지는 맞히지 못하므로, 대류 셀이 10킬로미터 옆으로 지나가도 지역에 대해서는 페이지가 옳았던 셈입니다. 골짜기의 안개와 찬 공기 웅덩이가 두 번째 약점인데, 전 지구 격자의 해상도 아래에서 생기기 때문입니다. 설선은 고도로 수백 미터씩 오르내립니다. 꽃가루 자료는 유럽 중심이라, CAMS 영역 밖에서는 추측을 내놓기보다 아무 값도 내놓지 않습니다.",
    limitsBody2:
      "공식 경보가 언제나 우선합니다. 각국 기상당국이 폭풍·홍수·폭염 경보를 발령하면 그 경보가 기준입니다. 이 사이트는 계획을 위한 모델 참고자료일 뿐, 그 대체물이 아닙니다.",
  },
  vi: {
    whoH: "Ai đứng sau",
    whoBody:
      "Weathervio được vận hành độc lập, không có tòa soạn và không có tập đoàn truyền thông phía sau. Nó khởi đầu từ một bực bội giản dị: ứng dụng thời tiết nào cũng đưa ra một con số, không ứng dụng nào nói con số ấy chắc đến đâu, và gần như không ứng dụng nào biết đến ngôi làng người ta thực sự sống. Vì vậy nó được dựng theo chiều ngược lại: mọi nơi trên trái đất, và sự thành thật về mức độ các mô hình bất đồng.",
    sourcesH: "Dữ liệu đến từ đâu",
    sourceOpenMeteo: "Lớp tổng hợp mà các trang này truy vấn: các lần chạy mô hình toàn cầu và khu vực, chất lượng không khí, phấn hoa và kho tái phân tích, qua một API mở.",
    sourceMetNo: "Viện Khí tượng Na Uy — nguồn thứ hai độc lập giúp một địa điểm vẫn tra được khi luồng chính đang quá tải.",
    sourceDwd: "Cơ quan khí tượng Đức chạy ICON, mô hình độ phân giải cao gánh phần Trung Âu trong hỗn hợp.",
    sourceEcmwf: "Trung tâm Dự báo Thời tiết Hạn vừa châu Âu — mô hình tham chiếu toàn cầu, và là bộ tái phân tích ERA5 đứng sau mọi giá trị trung bình khí hậu và mọi kỷ lục trên trang này.",
    sourceCams: "Dịch vụ Giám sát Khí quyển Copernicus cung cấp các trường chất ô nhiễm và phấn hoa làm nền cho các trang chất lượng không khí và phấn hoa.",
    blendH: "Các mô hình được kết hợp ra sao",
    blendBody1:
      "Phần lớn các trang chỉ hiện một hàng số, nhưng hàng số ấy không phải một mô hình duy nhất. Với mỗi giờ, chúng tôi truy vấn nhiều lần chạy độc lập và lấy hỗn hợp của chúng làm ước lượng tốt nhất, bởi không mô hình nào thắng ở mọi nơi: mô hình này nắm sương mù ven biển tốt hơn, mô hình kia nắm sườn khuất gió của dãy núi, mô hình khác nắm đường đi của một cơn dông mùa hè.",
    blendBody2:
      "«Mức đồng thuận giữa các mô hình» hiển thị ở trang chủ và ở các trang độ tin cậy dự báo chính là độ tản mát giữa những lần chạy đó. Khi chúng nằm trong khoảng một độ so với nhau, độ tin cậy cao và bạn có thể lên kế hoạch theo con số. Khi chúng trải ra năm độ hoặc thậm chí không thống nhất được là có mưa hay không, độ tin cậy thấp — và đó chính là điều đáng biết trước khi quyết định. Vì thế chúng tôi phơi bày sự bất đồng thay vì giấu nó sau một con số gọn gàng.",
    blendBody3:
      "Cụ thể, có năm lượt chạy đi vào hỗn hợp: best_match của Open-Meteo, IFS của ECMWF, ICON của cơ quan khí tượng Đức, GFS của NOAA và GEM của cơ quan khí tượng Canada. Các đại lượng liên tục như nhiệt độ và tốc độ gió được lấy trung bình không trọng số, còn hướng gió lấy trung bình vòng tròn, vì trung bình của 350 và 10 độ là 0 chứ không phải 180. Biểu tượng thời tiết hoàn toàn không lấy trung bình mà do đa số quyết định. Không mô hình nào được ưu tiên theo vùng: nơi nào một mô hình đúng hơn một cách có hệ thống thì điều đó lộ ra ở độ phân tán, chứ không nằm trong trọng số chúng tôi đặt bằng tay.",
    limitsH: "Dự báo yếu ở đâu",
    limitsBody1:
      "Dông mùa hè là trường hợp khó nhất: mô hình đặt chúng vào một vùng chứ không vào một con phố, nên một ổ dông có thể đi lệch mười cây số mà xét theo vùng thì trang vẫn đúng. Sương mù thung lũng và vũng không khí lạnh là điểm yếu thứ hai, vì chúng hình thành dưới độ phân giải của lưới toàn cầu. Ranh giới tuyết dịch chuyển theo vài trăm mét độ cao. Còn phấn hoa là sản phẩm châu Âu: ngoài vùng CAMS, chúng tôi thà không đưa ra giá trị nào còn hơn đưa ra phỏng đoán.",
    limitsBody2:
      "Cảnh báo chính thức luôn được ưu tiên. Khi cơ quan khí tượng quốc gia phát cảnh báo bão, lũ hay nắng nóng, cảnh báo đó mới là căn cứ — trang này là hỗ trợ dựa trên mô hình để lập kế hoạch, không phải vật thay thế.",
  },
};

/** Lokalisierte /about-Prosa; Englisch, wo keine Uebersetzung steht. */
export function aboutCopy(lang: string, key: string): string {
  return ABOUT_COPY[lang as PageLang]?.[key] ?? ABOUT_COPY_EN[key] ?? "";
}

/**
 * Die Datenquellen, einzeln und verlinkt. Name und URL sind Eigennamen und stehen deshalb
 * EINMAL hier; uebersetzt ist nur der Satz, was daraus kommt (sourceXxx oben).
 */
export const ABOUT_SOURCES: Array<{ key: string; name: string; url: string }> = [
  { key: "sourceOpenMeteo", name: "Open-Meteo", url: "https://open-meteo.com/" },
  { key: "sourceMetNo", name: "MET Norway", url: "https://www.met.no/en" },
  { key: "sourceDwd", name: "DWD ICON", url: "https://www.dwd.de/EN/research/weatherforecasting/num_modelling/01_num_weather_prediction_modells/icon_description.html" },
  { key: "sourceEcmwf", name: "ECMWF · ERA5", url: "https://www.ecmwf.int/" },
  { key: "sourceCams", name: "Copernicus CAMS", url: "https://atmosphere.copernicus.eu/" },
];
