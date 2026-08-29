// Sentence templates for the derived per-city site facts (city-site-facts.ts).
//
// A language missing here does not get the paragraph — one English paragraph inside a localized
// page is worse than none.
//
// PLACEHOLDERS, per kind:
//   pressureDeepLow / pressureStrongHigh   {city} {lo} {hi} {range}
//   pressureFlat                           {city} {lo} {hi} {range}
//   airMuggy                               {city} {dew}
//   airDry                                 {city} {depression}
//   arcWarming / arcCooling                {city} {shift} {days}
//   cloudPersistent                        {city} {closed}
//   cloudBright                            {city} {clear}
//   visMurky                               {city} {near} {far}
//
// THE `vis` FAMILY IS ONE-SIDED ON PURPOSE. A `visFar` kind was removed before it ever shipped: it
// fired above 25 km, and Open-Meteo caps visibility at about 24 km, so it could not fire at all —
// and its sentence inferred a real sight line from what is only the top of the model's scale. A LOW
// reading is measured rather than clipped, so only that end is reported. See city-site-facts.ts.
//
// WHAT NO SENTENCE MAY SAY, because the page prints it: the current temperature, the apparent
// temperature, the condition, the humidity, the cloud cover, the wind speed, its direction, the
// gusts, the UV index, the visibility and the pressure — all of those are tiles carrying the value
// for THIS hour. Today's maximum, minimum and precipitation probability, the hourly table and the
// sixteen daily rows are on the page too, as is the evergreen intro's latitude band, hemisphere,
// season months and coordinate. Only the SHAPE of a series over the coming days is new here, plus
// the dew point, which exists nowhere else in the app.
//
// {dew}, {shift}, {closed} AND {clear} ARRIVE FINISHED. The first two carry the degree sign and its
// protected space; the last two carry the per-cent sign, set tight or spaced according to the
// language. A template that adds one of its own produces "18.4 °C °C" or "60 % %". {lo}, {hi},
// {range}, {depression}, {far} and {near} are bare numbers and DO need their unit written out —
// hPa, kelvin, kilometres — in whatever form the language uses in prose.
//
// House typography (seo/typography.guard.test.ts): the EN-dash languages break with " – ", the
// rest with " — ", Japanese and Chinese with "——" and no spaces. English is British throughout.
// The per-cent sign is tight in en/ja/ko/zh/ar/fa and takes a protected space in the other 28.
import type { CitySiteFactDict } from "./city-site-facts";
import type { PageLang } from "./i18n-seo";

export const CITY_SITE_FACT_DATA: Partial<Record<PageLang, CitySiteFactDict>> = {
  en: {
    pressureDeepLow:
      "The barometer over {city} drops to {lo} hPa in the coming week, {range} hPa below its own high for the period. A fall that deep is a depression passing more or less overhead rather than brushing by, and it is the reason the wind and the rain in the forecast below arrive together rather than separately.",
    pressureStrongHigh:
      "Pressure builds to {hi} hPa over the week — a ridge rather than a passing fine spell. Highs of that strength steer the Atlantic depressions around a place instead of over it, and they tend to outlast the two or three days a forecast can commit to, so the settled part of the outlook below is the part to trust.",
    pressureFlat:
      "The barometer barely moves: {range} hPa across the whole week, between {lo} and {hi} hPa. A flat trace like this means no front is scheduled to cross {city} at all, and what the daily rows below show is the local cycle of heating and cooling working on unchanged air rather than one air mass replacing another.",
    airMuggy:
      "The dew point climbs to {dew} this week, and the dew point is the number that decides whether warmth feels pleasant or oppressive. Above about eighteen degrees, sweat stops evaporating efficiently — which is why an afternoon in {city} can feel heavier than its temperature alone would suggest, and why the nights give back so little.",
    airDry:
      "The air over {city} runs dry: at its widest the temperature stands {depression} kelvin above the dew point this week. That gap is what lets the heat leave after sunset, so the difference between the afternoon and the small hours is larger here than the daily maxima on their own would lead you to expect.",
    arcCooling:
      "Taken as a whole, the {days}-day outlook bends downwards: its second half averages {shift} colder than its first. That is a change of air mass rather than a run of cool days, and it is the kind of shift the individual rows below make hard to see, because each one differs from its neighbour by very little.",
    arcWarming:
      "Read end to end, the {days}-day outlook climbs: the second half averages {shift} warmer than the first. Sixteen rows read one at a time hide a drift like that, since no single day departs much from the one before it — but the fortnight in {city} finishes in noticeably different air from the one it starts in.",
    cloudPersistent:
      "{closed} of the coming week sits under an effectively closed sky. Cloud that persistent does more than dim the light: it puts a floor under the night-time minimum and a ceiling on the afternoon maximum, so the daily range in {city} compresses and the forecast rows below sit closer together than usual.",
    cloudBright:
      "{clear} of the week's hours pass under a sky that is essentially clear. That matters beyond the light: without cloud to trap it, the ground in {city} loses its heat freely after sunset, so clear spells widen the gap between afternoon and dawn rather than simply making the days pleasanter.",
    visMurky:
      "Visibility closes to {near} km at its worst this week, against {far} km at its best. That range is the week's real story: the same location alternating between clear air and something holding moisture or particles near the ground — mist, haze or the still air under an inversion.",
  },
  de: {
    pressureDeepLow:
      "Der Luftdruck über {city} fällt in der kommenden Woche auf {lo} hPa und damit {range} hPa unter seinen eigenen Höchstwert im Zeitraum. Ein so tiefer Rückgang bedeutet, dass ein Tief mehr oder weniger direkt hinwegzieht und nicht nur streift – und genau deshalb kommen Wind und Regen in der Vorhersage unten gemeinsam und nicht nacheinander.",
    pressureStrongHigh:
      "Der Druck steigt im Wochenverlauf auf {hi} hPa – ein Hochdruckrücken und keine vorübergehend schöne Phase. Hochs dieser Stärke lenken die atlantischen Tiefs um einen Ort herum statt über ihn hinweg, und sie überdauern in der Regel die zwei bis drei Tage, auf die sich eine Vorhersage festlegen kann; der ruhige Teil des Ausblicks unten ist deshalb der belastbare.",
    pressureFlat:
      "Das Barometer rührt sich kaum: {range} hPa über die ganze Woche, zwischen {lo} und {hi} hPa. Eine derart flache Kurve heißt, dass überhaupt keine Front {city} überqueren wird. Was die Tageszeilen unten zeigen, ist der örtliche Rhythmus aus Erwärmung und Auskühlung in unveränderter Luft – und nicht der Austausch einer Luftmasse gegen eine andere.",
    airMuggy:
      "Der Taupunkt steigt in dieser Woche auf {dew}, und der Taupunkt ist die Größe, die darüber entscheidet, ob Wärme angenehm oder drückend wirkt. Oberhalb von etwa achtzehn Grad verdunstet Schweiß nicht mehr wirksam – deshalb kann sich ein Nachmittag in {city} schwerer anfühlen, als es die Temperatur allein nahelegt, und deshalb geben die Nächte so wenig zurück.",
    airDry:
      "Die Luft über {city} ist trocken: Im Tagesmaximum liegt die Temperatur in dieser Woche {depression} Kelvin über dem Taupunkt. Dieser Abstand ist es, der die Wärme nach Sonnenuntergang entweichen lässt – der Unterschied zwischen Nachmittag und früher Nacht fällt hier deshalb größer aus, als die Tageshöchstwerte für sich genommen erwarten ließen.",
    arcCooling:
      "Als Ganzes gelesen neigt sich der {days}-Tage-Ausblick nach unten: Seine zweite Hälfte liegt im Mittel {shift} unter der ersten. Das ist ein Luftmassenwechsel und keine Reihe kühler Tage – und es ist genau die Art von Verschiebung, die die einzelnen Zeilen unten schwer erkennbar machen, weil sich jede nur wenig von ihrer Nachbarin unterscheidet.",
    arcWarming:
      "Von vorn bis hinten gelesen steigt der {days}-Tage-Ausblick an: Die zweite Hälfte liegt im Mittel {shift} über der ersten. Sechzehn einzeln gelesene Zeilen verbergen eine solche Drift, denn kein Tag weicht stark vom vorherigen ab – doch die zwei Wochen enden in {city} in merklich anderer Luft, als sie begonnen haben.",
    cloudPersistent:
      "{closed} der kommenden Woche liegen unter einem faktisch geschlossenen Himmel. So beständige Bewölkung dämpft nicht nur das Licht: Sie legt einen Boden unter das nächtliche Minimum und einen Deckel auf das Nachmittagsmaximum. Der Tagesgang in {city} schrumpft dadurch, und die Vorhersagezeilen unten rücken enger zusammen als sonst.",
    cloudBright:
      "{clear} der Wochenstunden verlaufen unter einem im Wesentlichen klaren Himmel. Das ist mehr als eine Frage des Lichts: Ohne Wolken, die sie festhalten, gibt der Boden in {city} seine Wärme nach Sonnenuntergang ungehindert ab. Klare Abschnitte vergrößern deshalb den Abstand zwischen Nachmittag und Morgengrauen, statt die Tage bloß angenehmer zu machen.",
    visMurky:
      "Die Sichtweite sinkt in dieser Woche im ungünstigsten Fall auf {near} km, gegenüber {far} km im besten. Diese Spanne ist die eigentliche Geschichte der Woche: derselbe Ort im Wechsel zwischen klarer Luft und etwas, das Feuchte oder Partikel bodennah hält – Nebel, Dunst oder die ruhige Luft unter einer Inversion.",
  },
  es: {
    pressureDeepLow:
      "El barómetro sobre {city} baja hasta {lo} hPa en el transcurso de la próxima semana, {range} hPa por debajo de su propio máximo del periodo. Una caída de ese calado corresponde a una borrasca que pasa más o menos por encima, y no a una que se limita a rozar la zona, y es la razón de que el viento y la lluvia de la previsión de abajo lleguen juntos en lugar de por separado.",
    pressureStrongHigh:
      "La presión sube hasta {hi} hPa a lo largo de la semana — una dorsal anticiclónica, no una simple mejoría pasajera. Un anticiclón de esa fuerza desvía las borrascas alrededor del lugar en vez de dejarlas pasar por encima, y suele durar más que los dos o tres días a los que una previsión puede comprometerse; por eso la parte tranquila del pronóstico de abajo es la parte fiable.",
    pressureFlat:
      "El barómetro apenas se mueve: {range} hPa en toda la semana, entre {lo} y {hi} hPa. Un trazo tan plano significa que ningún frente tiene previsto cruzar {city}, y lo que muestran las filas diarias de abajo es el ciclo local de calentamiento y enfriamiento actuando sobre un aire que no cambia, no el relevo de una masa de aire por otra.",
    airMuggy:
      "El punto de rocío sube esta semana hasta {dew}, y el punto de rocío es la magnitud que decide si el calor resulta agradable o agobiante. Por encima de unos dieciocho grados el sudor deja de evaporarse con eficacia — por eso una tarde en {city} puede pesar más de lo que haría pensar la temperatura por sí sola, y por eso las noches alivian tan poco.",
    airDry:
      "El aire sobre {city} es seco: en su momento de mayor separación, la temperatura se sitúa esta semana {depression} kelvin por encima del punto de rocío. Esa distancia es la que deja escapar el calor después de la puesta de sol, de modo que la diferencia entre la tarde y la madrugada resulta aquí mayor de lo que las máximas diarias por sí solas darían a entender.",
    arcCooling:
      "Leída como un todo, la previsión a {days} días se inclina a la baja: su segunda mitad promedia {shift} menos que la primera. Eso es un cambio de masa de aire y no una racha de días frescos, y es justo la clase de giro que las filas de abajo apenas dejan ver, porque cada una se diferencia muy poco de su vecina.",
    arcWarming:
      "Leída de principio a fin, la previsión a {days} días asciende: la segunda mitad promedia {shift} más que la primera. Las filas diarias, leídas de una en una, ocultan una deriva así, porque ningún día se aparta mucho del anterior — pero la quincena termina en {city} con un aire perceptiblemente distinto del que tenía al empezar.",
    cloudPersistent:
      "{closed} de la semana que viene transcurre bajo un cielo prácticamente cerrado. Una nubosidad tan persistente hace algo más que apagar la luz: pone un suelo bajo el mínimo nocturno y un techo sobre el máximo de la tarde, así que la amplitud térmica diaria de {city} se comprime y las filas de la previsión de abajo quedan más juntas de lo habitual.",
    cloudBright:
      "{clear} de las horas de la semana transcurre bajo un cielo esencialmente despejado. Eso importa más allá de la luz: sin nubes que lo retengan, el suelo de {city} pierde su calor sin trabas tras la puesta de sol, de modo que los periodos despejados ensanchan la distancia entre la tarde y el amanecer en lugar de limitarse a hacer los días más agradables.",
    visMurky:
      "La visibilidad se cierra hasta {near} km en el peor momento de la semana, frente a {far} km en el mejor. Esa oscilación es la verdadera historia de la semana: un mismo lugar alternando entre aire limpio y algo que retiene humedad o partículas cerca del suelo — niebla, calima o el aire quieto bajo una inversión.",
  },
  fr: {
    pressureDeepLow:
      "Le baromètre sur {city} descend à {lo} hPa dans la semaine qui vient, soit {range} hPa sous son propre maximum sur la période. Une chute aussi marquée correspond à une dépression qui passe à peu près à la verticale du lieu plutôt que de le frôler, et c'est la raison pour laquelle le vent et la pluie de la prévision ci-dessous arrivent ensemble et non l'un après l'autre.",
    pressureStrongHigh:
      "La pression monte jusqu'à {hi} hPa au fil de la semaine — une dorsale anticyclonique, et non une simple embellie passagère. Un anticyclone de cette force dévie les dépressions atlantiques autour du lieu plutôt que de les laisser passer dessus, et il dure en général plus longtemps que les deux ou trois jours sur lesquels une prévision peut s'engager ; la partie calme des échéances ci-dessous est donc celle à laquelle se fier.",
    pressureFlat:
      "Le baromètre ne bouge presque pas : {range} hPa sur toute la semaine, entre {lo} et {hi} hPa. Un tracé aussi plat signifie qu'aucun front n'est appelé à traverser {city}, et ce que montrent les lignes quotidiennes ci-dessous, c'est le cycle local de réchauffement et de refroidissement travaillant un air inchangé, et non le remplacement d'une masse d'air par une autre.",
    airMuggy:
      "Le point de rosée monte à {dew} cette semaine, et c'est le point de rosée qui décide si la chaleur paraît agréable ou étouffante. Au-delà d'environ dix-huit degrés, la sueur ne s'évapore plus efficacement — d'où le fait qu'un après-midi à {city} puisse peser davantage que sa seule température ne le laisse croire, et que les nuits en restituent si peu.",
    airDry:
      "L'air sur {city} est sec : dans son plus grand écart, la température se tient cette semaine {depression} kelvins au-dessus du point de rosée. C'est cet écart qui laisse la chaleur repartir après le coucher du soleil, si bien que la différence entre l'après-midi et le milieu de la nuit est ici plus grande que les maximales quotidiennes seules ne le laisseraient attendre.",
    arcCooling:
      "Prise dans son ensemble, l'échéance à {days} jours s'infléchit vers le bas : sa seconde moitié se situe en moyenne {shift} sous la première. C'est un changement de masse d'air et non une série de journées fraîches, et c'est exactement le genre de bascule que les lignes ci-dessous rendent difficile à voir, chacune ne différant que très peu de sa voisine.",
    arcWarming:
      "Lue d'un bout à l'autre, l'échéance à {days} jours remonte : la seconde moitié se situe en moyenne {shift} au-dessus de la première. Les lignes quotidiennes prises une à une masquent une dérive de ce type, car aucune journée ne s'écarte beaucoup de la précédente — mais la quinzaine se termine à {city} dans un air nettement différent de celui où elle a commencé.",
    cloudPersistent:
      "{closed} de la semaine à venir se déroule sous un ciel pratiquement fermé. Une nébulosité aussi tenace ne fait pas qu'assombrir la lumière : elle place un plancher sous le minimum nocturne et un plafond sur le maximum de l'après-midi, si bien que l'amplitude quotidienne à {city} se resserre et que les lignes de prévision ci-dessous se rapprochent plus que d'ordinaire.",
    cloudBright:
      "{clear} des heures de la semaine s'écoulent sous un ciel pour ainsi dire dégagé. Cela compte au-delà de la lumière : sans nuages pour la retenir, le sol de {city} perd librement sa chaleur après le coucher du soleil, de sorte que les périodes claires creusent l'écart entre l'après-midi et l'aube au lieu de rendre simplement les journées plus agréables.",
    visMurky:
      "La visibilité se referme jusqu'à {near} km au plus mauvais moment de la semaine, contre {far} km au meilleur. C'est cet intervalle qui raconte vraiment la semaine : un même lieu qui alterne entre air limpide et quelque chose qui retient l'humidité ou les particules près du sol — brume, brouillard ou air immobile sous une inversion.",
  },
  it: {
    pressureDeepLow:
      "Il barometro su {city} scende a {lo} hPa nella settimana che viene, {range} hPa sotto il proprio massimo del periodo. Un calo così profondo è una depressione che transita più o meno sulla verticale del luogo, non una che si limita a sfiorarlo, ed è il motivo per cui il vento e la pioggia della previsione qui sotto arrivano insieme anziché uno dopo l'altro.",
    pressureStrongHigh:
      "La pressione sale fino a {hi} hPa nel corso della settimana — un promontorio anticiclonico, non una schiarita di passaggio. Un anticiclone di questa forza devia le depressioni atlantiche attorno al luogo invece di lasciarle passare sopra, e di norma dura più dei due o tre giorni su cui una previsione può impegnarsi: la parte stabile del quadro qui sotto è quella di cui fidarsi.",
    pressureFlat:
      "Il barometro si muove appena: {range} hPa sull'intera settimana, tra {lo} e {hi} hPa. Una traccia così piatta significa che nessun fronte è destinato ad attraversare {city}, e quello che le righe giornaliere qui sotto mostrano è il ciclo locale di riscaldamento e raffreddamento che lavora su un'aria immutata, non la sostituzione di una massa d'aria con un'altra.",
    airMuggy:
      "Il punto di rugiada sale a {dew} questa settimana, ed è il punto di rugiada a decidere se il caldo risulta gradevole oppure opprimente. Oltre i diciotto gradi circa il sudore smette di evaporare in modo efficace — per questo un pomeriggio a {city} può pesare più di quanto la sola temperatura lasci intendere, e per questo le notti restituiscono così poco.",
    airDry:
      "L'aria sopra {city} è secca: nel momento di massimo scarto la temperatura si tiene questa settimana {depression} kelvin sopra il punto di rugiada. È quella distanza a lasciar andare il calore dopo il tramonto, così che qui il divario tra il pomeriggio e le ore piccole risulti più ampio di quanto le massime giornaliere da sole farebbero prevedere.",
    arcCooling:
      "Presa nel suo insieme, la previsione a {days} giorni piega verso il basso: la sua seconda metà si colloca in media {shift} sotto la prima. È un cambio di massa d'aria, non una serie di giornate fresche, ed è proprio il genere di scarto che le righe qui sotto rendono difficile da cogliere, perché ciascuna si discosta pochissimo da quella accanto.",
    arcWarming:
      "Letta da un capo all'altro, la previsione a {days} giorni sale: la seconda metà si colloca in media {shift} sopra la prima. Le righe giornaliere lette una per una nascondono una deriva del genere, dato che nessun giorno si allontana molto dal precedente — eppure le due settimane a {city} finiscono in un'aria sensibilmente diversa da quella in cui sono cominciate.",
    cloudPersistent:
      "{closed} della settimana in arrivo trascorre sotto un cielo di fatto chiuso. Una nuvolosità così persistente non si limita a smorzare la luce: mette un pavimento sotto il minimo notturno e un soffitto sopra il massimo pomeridiano, così l'escursione giornaliera a {city} si comprime e le righe di previsione qui sotto stanno più vicine del solito.",
    cloudBright:
      "{clear} delle ore della settimana passa sotto un cielo sostanzialmente sereno. La cosa conta al di là della luce: senza nubi a trattenerlo, il suolo a {city} perde liberamente il proprio calore dopo il tramonto, perciò i periodi sereni allargano la distanza tra pomeriggio e alba invece di rendere semplicemente più piacevoli le giornate.",
    visMurky:
      "La visibilità si chiude fino a {near} km nel momento peggiore della settimana, contro {far} km in quello migliore. È questo intervallo la vera storia della settimana: lo stesso luogo che alterna aria limpida e qualcosa che trattiene umidità o particelle vicino al suolo — foschia, nebbia o l'aria ferma sotto un'inversione.",
  },
  pt: {
    pressureDeepLow:
      "O barómetro sobre {city} desce até {lo} hPa na próxima semana, {range} hPa abaixo do seu próprio máximo no período. Uma queda desta profundidade corresponde a uma depressão que passa mais ou menos por cima e não apenas de raspão, e é a razão pela qual o vento e a chuva da previsão em baixo chegam juntos em vez de separados.",
    pressureStrongHigh:
      "A pressão sobe até {hi} hPa ao longo da semana — uma crista anticiclónica e não uma simples melhoria passageira. Um anticiclone desta força desvia as depressões atlânticas em torno do lugar em vez de as deixar passar por cima, e costuma durar mais do que os dois ou três dias a que uma previsão se pode comprometer; por isso a parte calma das previsões em baixo é a parte fiável.",
    pressureFlat:
      "O barómetro quase não se mexe: {range} hPa em toda a semana, entre {lo} e {hi} hPa. Um traço tão plano significa que nenhuma frente está prevista para atravessar {city}, e o que as linhas diárias em baixo mostram é o ciclo local de aquecimento e arrefecimento a trabalhar sobre ar inalterado, e não a substituição de uma massa de ar por outra.",
    airMuggy:
      "O ponto de orvalho sobe até {dew} esta semana, e é o ponto de orvalho que decide se o calor se sente agradável ou abafado. Acima de cerca de dezoito graus o suor deixa de evaporar com eficácia — é por isso que uma tarde em {city} pode pesar mais do que a temperatura sozinha faria supor, e que as noites devolvem tão pouco.",
    airDry:
      "O ar sobre {city} está seco: no seu momento de maior afastamento, a temperatura fica esta semana {depression} kelvin acima do ponto de orvalho. É essa distância que deixa o calor sair depois do pôr do sol, pelo que a diferença entre a tarde e a madrugada é aqui maior do que as máximas diárias por si só levariam a esperar.",
    arcCooling:
      "Lida como um todo, a previsão a {days} dias inclina-se para baixo: a sua segunda metade fica em média {shift} abaixo da primeira. Isto é uma mudança de massa de ar e não uma série de dias frescos, e é justamente o tipo de viragem que as linhas em baixo tornam difícil de ver, porque cada uma difere muito pouco da vizinha.",
    arcWarming:
      "Lida de ponta a ponta, a previsão a {days} dias sobe: a segunda metade fica em média {shift} acima da primeira. As linhas diárias, lidas uma a uma, escondem uma deriva destas, já que nenhum dia se afasta muito do anterior — mas a quinzena acaba em {city} num ar visivelmente diferente daquele em que começou.",
    cloudPersistent:
      "{closed} da semana que vem decorre sob um céu praticamente fechado. Nebulosidade tão persistente faz mais do que abafar a luz: põe um piso sob o mínimo da noite e um teto sobre o máximo da tarde, pelo que a amplitude térmica diária em {city} se comprime e as linhas de previsão em baixo ficam mais juntas do que é habitual.",
    cloudBright:
      "{clear} das horas da semana passam sob um céu essencialmente limpo. Isso conta para além da luz: sem nuvens que o retenham, o solo em {city} perde o calor livremente depois do pôr do sol, de modo que os períodos limpos alargam a distância entre a tarde e o amanhecer em vez de apenas tornarem os dias mais agradáveis.",
    visMurky:
      "A visibilidade fecha até {near} km no pior momento da semana, contra {far} km no melhor. É esse intervalo a verdadeira história da semana: o mesmo lugar a alternar entre ar limpo e algo que retém humidade ou partículas junto ao solo — nevoeiro, bruma ou o ar parado sob uma inversão.",
  },
  nl: {
    pressureDeepLow:
      "De luchtdruk boven {city} zakt in de komende week naar {lo} hPa, {range} hPa onder de hoogste stand van diezelfde periode. Zo'n diepe val betekent dat een depressie min of meer over de plaats heen trekt in plaats van er alleen langs te scheren – en juist daarom komen wind en regen in de verwachting hieronder samen aan en niet los van elkaar.",
    pressureStrongHigh:
      "De druk stijgt in de loop van de week tot {hi} hPa – een hogedrukrug en geen voorbijgaande mooie periode. Hogedruk van die kracht leidt de Atlantische depressies om een plaats heen in plaats van eroverheen, en houdt langer stand dan de twee of drie dagen waarop een verwachting zich kan vastleggen: het bestendige deel van het vooruitzicht hieronder is dus het deel waarop je kunt bouwen.",
    pressureFlat:
      "De barometer beweegt nauwelijks: {range} hPa over de hele week, tussen {lo} en {hi} hPa. Zo'n vlakke lijn betekent dat er helemaal geen front over {city} zal trekken. Wat de dagelijkse rijen hieronder laten zien, is de plaatselijke afwisseling van opwarmen en afkoelen in onveranderde lucht – en niet de ene luchtmassa die de andere vervangt.",
    airMuggy:
      "Het dauwpunt loopt deze week op tot {dew}, en het dauwpunt is de grootheid die bepaalt of warmte aangenaam of drukkend aanvoelt. Boven ongeveer achttien graden verdampt zweet niet meer doeltreffend – daarom kan een middag in {city} zwaarder aanvoelen dan de temperatuur alleen doet vermoeden, en daarom geven de nachten zo weinig terug.",
    airDry:
      "De lucht boven {city} is droog: op zijn ruimst staat de temperatuur deze week {depression} kelvin boven het dauwpunt. Die afstand is wat de warmte na zonsondergang laat ontsnappen, en daardoor valt het verschil tussen de middag en de kleine uurtjes hier groter uit dan de dagmaxima op zichzelf zouden doen verwachten.",
    arcCooling:
      "Als geheel gelezen buigt de {days}-daagse verwachting omlaag: de tweede helft ligt gemiddeld {shift} lager dan de eerste. Dat is een wisseling van luchtmassa en geen reeks koele dagen – precies het soort verschuiving dat de afzonderlijke rijen hieronder moeilijk zichtbaar maken, omdat elke rij maar weinig van de vorige verschilt.",
    arcWarming:
      "Van begin tot eind gelezen loopt de {days}-daagse verwachting op: de tweede helft ligt gemiddeld {shift} hoger dan de eerste. Rijen die een voor een worden gelezen, verbergen zo'n drift, want geen enkele dag wijkt sterk af van de vorige – maar de twee weken eindigen in {city} in merkbaar andere lucht dan waarin ze begonnen.",
    cloudPersistent:
      "{closed} van de komende week ligt onder een vrijwel gesloten hemel. Zulke hardnekkige bewolking dempt niet alleen het licht: ze legt een bodem onder het nachtelijke minimum en een deksel op het middagmaximum. Daardoor krimpt de dagelijkse temperatuurschommeling in {city} en komen de rijen van de verwachting hieronder dichter bij elkaar te liggen dan gewoonlijk.",
    cloudBright:
      "{clear} van de uren in deze week verstrijkt onder een vrijwel onbewolkte hemel. Dat is meer dan een kwestie van licht: zonder wolken die haar vasthouden, staat de bodem in {city} zijn warmte na zonsondergang ongehinderd af. Heldere perioden vergroten daarom het verschil tussen middag en dageraad, in plaats van de dagen alleen maar aangenamer te maken.",
    visMurky:
      "Het zicht loopt deze week in het slechtste geval terug tot {near} km, tegenover {far} km op zijn best. Dat bereik is het eigenlijke verhaal van de week: dezelfde plek wisselt af tussen heldere lucht en iets dat vocht of deeltjes vlak boven de grond vasthoudt – mist, nevel of de stilstaande lucht onder een inversie.",
  },
  pl: {
    pressureDeepLow:
      "Ciśnienie nad miejscowością {city} spada w nadchodzącym tygodniu do {lo} hPa, czyli {range} hPa poniżej własnego maksimum z tego samego okresu. Tak głęboki spadek oznacza niż przechodzący mniej więcej nad głową, a nie taki, który ociera się o okolicę bokiem – i właśnie dlatego wiatr i deszcz w prognozie poniżej przychodzą razem, a nie osobno.",
    pressureStrongHigh:
      "Ciśnienie rośnie w ciągu tygodnia do {hi} hPa – to klin wyżowy, a nie przelotna ładna pogoda. Wyże tej siły prowadzą atlantyckie niże dookoła miejsca, zamiast nad nim, i zwykle trwają dłużej niż te dwa czy trzy dni, na które prognoza potrafi się zdecydować; dlatego to właśnie spokojnej części dalszej prognozy warto tu ufać.",
    pressureFlat:
      "Barometr niemal stoi w miejscu: {range} hPa przez cały tydzień, między {lo} a {hi} hPa. Tak płaski przebieg oznacza, że w tym czasie żaden front nie przejdzie nad miejscowością {city}, a to, co pokazują dzienne wiersze poniżej, jest miejscowym rytmem nagrzewania i wychładzania tego samego powietrza – nie wymianą jednej masy powietrza na drugą.",
    airMuggy:
      "Punkt rosy dochodzi w tym tygodniu do {dew}, a to właśnie punkt rosy rozstrzyga, czy ciepło jest przyjemne, czy duszne. Powyżej mniej więcej osiemnastu stopni pot przestaje skutecznie odparowywać – dlatego popołudnie w miejscowości {city} bywa cięższe, niż wynikałoby z samej temperatury, i dlatego noce oddają tak niewiele.",
    airDry:
      "Powietrze nad miejscowością {city} jest suche: w najszerszym momencie tygodnia temperatura stoi o {depression} K powyżej punktu rosy. Ten odstęp sprawia, że ciepło ucieka po zachodzie słońca, więc różnica między popołudniem a godzinami przed świtem jest tu większa, niż kazałyby się spodziewać same wartości maksymalne.",
    arcCooling:
      "Czytana jako całość, prognoza na {days} dni opada: jej druga połowa wypada średnio o {shift} chłodniej niż pierwsza. To wymiana masy powietrza, a nie seria chłodniejszych dni – i akurat takie przesunięcie trudno dostrzec w pojedynczych wierszach poniżej, bo każdy różni się od sąsiedniego naprawdę niewiele.",
    arcWarming:
      "Czytana od początku do końca, prognoza na {days} dni idzie w górę: druga połowa wypada średnio o {shift} cieplej niż pierwsza. Wiersze oglądane po kolei taki dryf ukrywają, bo żaden dzień nie odbiega mocno od poprzedniego – ale całe to okno kończy się w miejscowości {city} w wyraźnie innym powietrzu, niż się zaczęło.",
    cloudPersistent:
      "{closed} nadchodzącego tygodnia upływa pod praktycznie zamkniętym niebem. Tak trwałe zachmurzenie nie tylko przygasza światło: podkłada podłogę pod nocne minimum i kładzie sufit na popołudniowe maksimum. Dobowa amplituda w miejscowości {city} przez to maleje, a wiersze prognozy poniżej leżą bliżej siebie niż zwykle.",
    cloudBright:
      "{clear} godzin tygodnia mija pod niebem w zasadzie bezchmurnym. Rzecz nie kończy się na świetle: bez chmur, które zatrzymałyby ciepło, grunt w miejscowości {city} oddaje je po zachodzie słońca bez przeszkód. Pogodne odcinki powiększają więc odstęp między popołudniem a świtem, zamiast po prostu uprzyjemniać dni.",
    visMurky:
      "W najgorszym momencie tygodnia widzialność zmniejsza się do {near} km, wobec {far} km w najlepszym. Ta rozpiętość jest prawdziwą historią tygodnia: to samo miejsce na przemian w czystym powietrzu i w czymś, co utrzymuje wilgoć albo cząstki tuż nad ziemią – we mgle, w zamgleniu lub w spokojnym powietrzu pod inwersją.",
  },
  ru: {
    pressureDeepLow:
      "Барометр над городом {city} опускается на этой неделе до {lo} гПа, на {range} гПа ниже собственного максимума за тот же период. Падение такой глубины означает, что циклон проходит более или менее прямо над головой, а не задевает краем, и именно поэтому ветер и дождь в прогнозе ниже приходят вместе, а не по очереди.",
    pressureStrongHigh:
      "За неделю давление вырастает до {hi} гПа — это гребень антициклона, а не короткое прояснение. Антициклоны такой силы уводят циклоны в обход, а не пропускают их над городом, и держатся дольше тех двух-трёх дней, на которые прогноз вообще способен опереться. Поэтому спокойной части прогноза ниже можно доверять.",
    pressureFlat:
      "Барометр почти не двигается: {range} гПа за всю неделю, между {lo} и {hi} гПа. Настолько ровный ход означает, что ни один фронт за это время город не пересечёт: {city} остаётся в одной и той же воздушной массе. То, что показывают суточные строки ниже, — местный ритм прогрева и выхолаживания в неизменном воздухе, а не смена одной массы другой.",
    airMuggy:
      "Точка росы поднимается на этой неделе до {dew}, а решает именно она, окажется ли тепло приятным или давящим. Выше примерно восемнадцати градусов пот перестаёт испаряться как следует — поэтому послеполуденные часы в городе {city} ощущаются тяжелее, чем показывает термометр, и поэтому ночь возвращает так мало.",
    airDry:
      "Воздух в городе {city} сухой: в самые сухие часы недели температура превышает точку росы на {depression} К. Именно этот разрыв даёт теплу уйти после захода солнца — поэтому разница между послеполуденными часами и предрассветными здесь больше, чем можно предположить по одним только дневным максимумам.",
    arcCooling:
      "Если читать прогноз целиком, все {days} суток идут под уклон: вторая половина в среднем на {shift} холоднее первой. Это смена воздушной массы, а не просто череда прохладных дней, и именно такой сдвиг отдельные строки ниже показать не могут: каждая отличается от соседней совсем немного.",
    arcWarming:
      "Прочитанный целиком, прогноз на {days} суток идёт вверх: вторая половина в среднем на {shift} теплее первой. Прочитанные по одной, дневные строки такую подвижку скрывают, ведь ни один день сильно не отличается от предыдущего, — но заканчивает {city} этот период в заметно другом воздухе, чем начинает.",
    cloudPersistent:
      "Под фактически закрытым небом проходит {closed} ближайшей недели. Такая устойчивая облачность не просто приглушает свет: она ставит пол под ночной минимум и потолок над дневным максимумом. Суточная амплитуда над городом {city} от этого сжимается, и строки прогноза ниже стоят ближе друг к другу, чем обычно.",
    cloudBright:
      "{clear} часов недели проходит под практически чистым небом. Дело не только в свете: без облаков, которые удерживали бы тепло, земля отдаёт его после захода солнца свободно, и ясные периоды над городом {city} прежде всего увеличивают разрыв между второй половиной дня и рассветом, а не просто делают дни приятнее.",
    visMurky:
      "В худшие часы недели видимость падает до {near} км против {far} км в лучшие. Именно этот размах и есть главная особенность недели: одно и то же место попеременно оказывается то в прозрачном воздухе, то в чём-то, что удерживает влагу или взвесь у самой земли, — в тумане, дымке или в неподвижном воздухе под инверсией.",
  },
  uk: {
    pressureDeepLow:
      "Барометр над містом {city} опускається цього тижня до {lo} гПа, на {range} гПа нижче за власний максимум за той самий період. Падіння такої глибини означає, що циклон проходить більш-менш просто над головою, а не зачіпає краєм, і саме тому вітер і дощ у прогнозі нижче приходять разом, а не по черзі.",
    pressureStrongHigh:
      "За тиждень тиск зростає до {hi} гПа — це гребінь антициклона, а не коротке прояснення. Антициклони такої сили відводять циклони в обхід, а не пропускають їх над містом, і тримаються довше за ті два-три дні, на які прогноз узагалі здатен спертися. Тому спокійній частині прогнозу нижче можна довіряти.",
    pressureFlat:
      "Барометр майже не рухається: {range} гПа за цілий тиждень, між {lo} і {hi} гПа. Настільки рівний хід означає, що жоден фронт за цей час місто не перетне: {city} лишається в одній і тій самій повітряній масі. Те, що показують добові рядки нижче, — місцевий ритм прогрівання і вихолодження в незмінному повітрі, а не заміна однієї маси іншою.",
    airMuggy:
      "Точка роси піднімається цього тижня до {dew}, а вирішує саме вона, чи буде тепло приємним, чи гнітючим. Вище приблизно вісімнадцяти градусів піт перестає випаровуватися як слід — тому пообідні години в місті {city} відчуваються важче, ніж показує термометр, і тому ніч віддає так мало.",
    airDry:
      "Повітря в місті {city} сухе: у найсухіші години тижня температура перевищує точку роси на {depression} К. Саме цей розрив дає теплу піти після заходу сонця — тому різниця між пообідніми і досвітніми годинами тут більша, ніж можна припустити за самими денними максимумами.",
    arcCooling:
      "Якщо читати прогноз цілком, усі {days} діб ідуть під ухил: друга половина в середньому на {shift} холодніша за першу. Це зміна повітряної маси, а не просто низка прохолодних днів, і саме такого зсуву окремі рядки нижче показати не можуть: кожен відрізняється від сусіднього зовсім небагато.",
    arcWarming:
      "Прочитаний цілком, прогноз на {days} діб іде вгору: друга половина в середньому на {shift} тепліша за першу. Прочитані по одному, добові рядки такий дрейф приховують, адже жоден день сильно не відрізняється від попереднього, — але завершує {city} цей період у помітно іншому повітрі, ніж починає.",
    cloudPersistent:
      "Під фактично закритим небом минає {closed} найближчого тижня. Така стійка хмарність не просто приглушає світло: вона ставить підлогу під нічний мінімум і стелю над денним максимумом. Добова амплітуда над містом {city} від цього стискається, і рядки прогнозу нижче стоять ближче один до одного, ніж зазвичай.",
    cloudBright:
      "{clear} годин тижня минає під практично чистим небом. Річ не лише у світлі: без хмар, які утримували б тепло, земля віддає його після заходу сонця вільно, і ясні періоди над містом {city} передусім збільшують розрив між другою половиною дня і світанком, а не просто роблять дні приємнішими.",
    visMurky:
      "У найгірші години тижня видимість падає до {near} км проти {far} км у найкращі. Саме цей розмах і є головною рисою тижня: те саме місце по черзі опиняється то в прозорому повітрі, то в чомусь, що утримує вологу або завись біля самої землі, — у тумані, серпанку чи в нерухомому повітрі під інверсією.",
  },
  ro: {
    pressureDeepLow:
      "La {city}, barometrul coboară la {lo} hPa în săptămâna care vine, cu {range} hPa sub propriul maxim din interval. O scădere atât de adâncă înseamnă o depresiune care trece mai mult sau mai puțin pe deasupra, nu una care doar atinge locul în treacăt, și tocmai de aceea vântul și ploaia din prognoza de mai jos sosesc împreună, nu pe rând.",
    pressureStrongHigh:
      "Presiunea urcă până la {hi} hPa în cursul săptămânii — o dorsală anticiclonică, nu o simplă ameliorare trecătoare. Un anticiclon de asemenea forță abate depresiunile atlantice pe lângă loc, în loc să le lase să treacă peste el, și de regulă ține mai mult decât cele două-trei zile pe care o prognoză și le poate asuma; de aceea partea liniștită a intervalului de mai jos este partea pe care se poate miza.",
    pressureFlat:
      "Barometrul aproape că nu se clintește: {range} hPa în toată săptămâna, între {lo} și {hi} hPa. Un traseu atât de plat înseamnă că niciun front nu urmează să treacă peste {city}, iar ceea ce arată rândurile zilnice de mai jos este ciclul local de încălzire și răcire lucrând asupra unui aer neschimbat, nu înlocuirea unei mase de aer cu alta.",
    airMuggy:
      "Punctul de rouă urcă săptămâna aceasta la {dew}, iar punctul de rouă este mărimea care hotărăște dacă vremea caldă se simte plăcută sau apăsătoare. Peste circa optsprezece grade transpirația nu se mai evaporă eficient — de aceea o după-amiază la {city} poate apăsa mai tare decât ar da de înțeles temperatura singură și de aceea nopțile dau înapoi atât de puțin.",
    airDry:
      "Aerul de la {city} este uscat: la cea mai mare distanță, temperatura se află săptămâna aceasta cu {depression} de kelvini peste punctul de rouă. Tocmai acest ecart lasă căldura să plece după apusul soarelui, așa că diferența dintre după-amiază și miezul nopții este aici mai mare decât ar lăsa să se creadă maximele zilnice luate singure.",
    arcCooling:
      "Citită ca întreg, prognoza pe {days} zile se înclină în jos: a doua ei jumătate stă în medie cu {shift} sub prima. Este o schimbare de masă de aer, nu o serie de zile răcoroase, și este exact genul de mutare pe care rândurile de mai jos o fac greu de văzut, fiindcă fiecare se deosebește foarte puțin de cel de dinaintea lui.",
    arcWarming:
      "Citită de la un capăt la altul, prognoza pe {days} zile urcă: a doua jumătate stă în medie cu {shift} peste prima. Rândurile zilnice, citite unul câte unul, ascund o asemenea deplasare, fiindcă nicio zi nu se depărtează mult de cea dinaintea ei — însă cele două săptămâni se încheie la {city} într-un aer simțitor diferit de cel în care au început.",
    cloudPersistent:
      "{closed} din săptămâna care vine se petrece sub un cer practic închis. O nebulozitate atât de stăruitoare face mai mult decât să stingă lumina: pune o podea sub minimul nopții și un capac peste maximul după-amiezii, astfel încât amplitudinea zilnică la {city} se strânge, iar rândurile de prognoză de mai jos ajung mai apropiate decât de obicei.",
    cloudBright:
      "{clear} din orele săptămânii trec sub un cer în esență senin. Asta contează dincolo de lumină: fără nori care s-o rețină, solul de la {city} își pierde nestingherit căldura după apusul soarelui, așa că intervalele senine lărgesc distanța dintre după-amiază și zori, în loc să facă zilele doar mai plăcute.",
    visMurky:
      "Vizibilitatea se închide până la {near} km în cel mai prost moment al săptămânii, față de {far} km în cel mai bun. Tocmai acest interval este povestea adevărată a săptămânii: același loc alternând între aer limpede și ceva care ține umezeala sau particulele aproape de sol — ceață, pâclă sau aerul nemișcat de sub o inversiune.",
  },
  el: {
    pressureDeepLow:
      "Το βαρόμετρο πάνω από την πόλη {city} υποχωρεί μέσα στην εβδομάδα στα {lo} hPa, {range} hPa κάτω από τη δική του ανώτερη τιμή για την περίοδο. Πτώση τέτοιου βάθους σημαίνει ύφεση που περνά λίγο πολύ από πάνω και όχι ξώφαλτσα, και εκεί βρίσκεται ο λόγος που ο άνεμος και η βροχή στην πρόγνωση παρακάτω έρχονται μαζί αντί να έρθουν χωριστά.",
    pressureStrongHigh:
      "Η πίεση ανεβαίνει μέσα στην εβδομάδα στα {hi} hPa — αντικυκλωνική σφήνα και όχι μια περαστική καλοκαιρία. Αντικυκλώνες αυτής της έντασης στέλνουν τις υφέσεις γύρω από έναν τόπο αντί να τις αφήνουν να περάσουν από πάνω του, και συνήθως αντέχουν περισσότερο από τις δύο ή τρεις ημέρες στις οποίες μπορεί να δεσμευτεί μια πρόγνωση. Το ήρεμο κομμάτι της εικόνας παρακάτω είναι επομένως και το πιο αξιόπιστο.",
    pressureFlat:
      "Το βαρόμετρο μετά βίας κινείται: {range} hPa σε ολόκληρη την εβδομάδα, ανάμεσα στα {lo} και στα {hi} hPa. Μια τόσο επίπεδη γραμμή σημαίνει ότι κανένα μέτωπο δεν πρόκειται να περάσει από την πόλη {city}. Αυτό που δείχνουν οι ημερήσιες γραμμές παρακάτω είναι ο τοπικός κύκλος θέρμανσης και ψύξης μέσα σε αμετάβλητο αέρα, όχι η αντικατάσταση μιας αέριας μάζας από μιαν άλλη.",
    airMuggy:
      "Το σημείο δρόσου ανεβαίνει αυτή την εβδομάδα στους {dew}, και το σημείο δρόσου είναι το μέγεθος που κρίνει αν η ζέστη θα είναι ευχάριστη ή αποπνικτική. Πάνω από τους δεκαοκτώ βαθμούς περίπου ο ιδρώτας παύει να εξατμίζεται αποτελεσματικά — γι' αυτό ένα απόγευμα στην πόλη {city} βαραίνει περισσότερο από όσο υπόσχεται μόνη της η θερμοκρασία, και γι' αυτό οι νύχτες επιστρέφουν τόσο λίγα.",
    airDry:
      "Ο αέρας στην πόλη {city} είναι ξηρός: στις πιο στεγνές ώρες της εβδομάδας η θερμοκρασία στέκεται {depression} K πάνω από το σημείο δρόσου. Αυτό ακριβώς το άνοιγμα αφήνει τη θερμότητα να φύγει μετά τη δύση, οπότε η διαφορά ανάμεσα στο απόγευμα και στις μικρές ώρες βγαίνει εδώ μεγαλύτερη από όση θα υπόσχονταν τα ημερήσια μέγιστα από μόνα τους.",
    arcCooling:
      "Διαβασμένη ως σύνολο, η πρόγνωση των {days} ημερών γέρνει προς τα κάτω: το δεύτερο μισό της βγαίνει κατά μέσο όρο {shift} ψυχρότερο από το πρώτο. Πρόκειται για αλλαγή αέριας μάζας και όχι για μια σειρά δροσερών ημερών, και είναι ακριβώς η μεταβολή που κρύβουν οι μεμονωμένες γραμμές παρακάτω, αφού καθεμιά διαφέρει ελάχιστα από τη διπλανή της.",
    arcWarming:
      "Διαβασμένη από την αρχή ως το τέλος, η πρόγνωση των {days} ημερών ανεβαίνει: το δεύτερο μισό βγαίνει κατά μέσο όρο {shift} θερμότερο από το πρώτο. Οι ημερήσιες γραμμές, διαβασμένες μία μία, κρύβουν μια τέτοια μετατόπιση, αφού καμία μέρα δεν απέχει πολύ από την προηγούμενη — το δεκαπενθήμερο όμως τελειώνει για την πόλη {city} μέσα σε αισθητά διαφορετικό αέρα από εκείνον με τον οποίο ξεκίνησε.",
    cloudPersistent:
      "Η πόλη {city} περνά το {closed} της εβδομάδας που έρχεται κάτω από ουρανό ουσιαστικά κλειστό. Νέφωση τόσο επίμονη κάνει κάτι παραπάνω από το να χαμηλώνει το φως: βάζει πάτωμα κάτω από το νυχτερινό ελάχιστο και ταβάνι πάνω από το απογευματινό μέγιστο. Το ημερήσιο εύρος συμπιέζεται έτσι, και οι γραμμές της πρόγνωσης παρακάτω βρίσκονται πιο κοντά η μία στην άλλη από ό,τι συνήθως.",
    cloudBright:
      "Η πόλη {city} περνά το {clear} των ωρών της εβδομάδας κάτω από ουρανό ουσιαστικά καθαρό. Δεν είναι μόνο ζήτημα φωτός: χωρίς σύννεφα να συγκρατούν τη θερμότητα, το έδαφος τη χάνει ελεύθερα μετά τη δύση, οπότε τα ξάστερα διαστήματα ανοίγουν την απόσταση ανάμεσα στο απόγευμα και στο ξημέρωμα αντί απλώς να κάνουν τις μέρες πιο ευχάριστες.",
    visMurky:
      "Η ορατότητα κλείνει στα {near} χλμ. στη χειρότερη στιγμή της εβδομάδας, έναντι {far} χλμ. στην καλύτερη. Αυτό το άνοιγμα είναι και η πραγματική ιστορία της εβδομάδας: ο ίδιος τόπος εναλλάσσεται ανάμεσα σε καθαρό αέρα και σε κάτι που κρατά υγρασία ή σωματίδια κοντά στο έδαφος — ομίχλη, αχλύ ή τον ακίνητο αέρα κάτω από μια αναστροφή.",
  },
  sk: {
    pressureDeepLow:
      "Tlak vzduchu, ktorý má {city} nad sebou, klesá v nadchádzajúcom týždni až na {lo} hPa – o {range} hPa nižšie, než kam v tom istom období vystúpi. Taký hlboký prepad znamená tlakovú níž prechádzajúcu viac-menej priamo nad hlavou, nie takú, ktorá miesto len obíde okrajom, a práve preto vietor a dážď v predpovedi nižšie prichádzajú spolu, a nie každý zvlášť.",
    pressureStrongHigh:
      "Tlak počas týždňa vystúpi na {hi} hPa – ide o hrebeň vysokého tlaku, nie o prechodne pekné počasie. Tlakové výše takejto sily odkláňajú atlantické níže okolo miesta namiesto ponad neho a spravidla vydržia dlhšie než tie dva či tri dni, na ktoré sa predpoveď dokáže zaviazať; spoľahnúť sa tu preto dá práve na pokojnú časť ďalšieho výhľadu.",
    pressureFlat:
      "Barometer sa takmer nepohne: {range} hPa za celý týždeň, medzi {lo} a {hi} hPa. Taká plochá krivka znamená, že {city} zostáva celé to obdobie v jednom a tom istom vzduchu a nijaký front v tom čase nepríde. Denné riadky nižšie preto ukazujú miestny rytmus ohrievania a ochladzovania nezmeneného vzduchu, a nie výmenu jednej vzduchovej hmoty za druhú.",
    airMuggy:
      "Rosný bod, ktorý má {city} tento týždeň nad sebou, stúpa až na {dew}, a práve rosný bod rozhoduje o tom, či je teplo príjemné, alebo dusné. Nad približne osemnástimi stupňami sa pot prestáva účinne odparovať – preto môže popoludnie pôsobiť ťaživejšie, než by sama teplota naznačovala, a preto noc vráti tak málo.",
    airDry:
      "{city} má nad sebou suchý vzduch: v najširšom okamihu týždňa stojí teplota o {depression} K nad rosným bodom. Práve tento odstup púšťa teplo po západe slnka preč, takže rozdiel medzi popoludním a hodinami pred svitaním je tu väčší, než by samotné denné maximá dávali čakať.",
    arcCooling:
      "Čítaná ako celok, predpoveď na {days} dní mieri nadol: jej druhá polovica vychádza v priemere o {shift} chladnejšie než prvá. Je to výmena vzduchovej hmoty, nie iba rad chladnejších dní – a práve taký posun jednotlivé riadky nižšie ukážu len ťažko, lebo každý sa od suseda líši sotva badateľne.",
    arcWarming:
      "Čítaná od začiatku do konca, predpoveď na {days} dní stúpa: druhá polovica vychádza v priemere o {shift} teplejšie než prvá. Riadky brané jeden po druhom takýto posun skryjú, veď nijaký deň sa od predchádzajúceho príliš nelíši – lenže {city} končí celé to okno v citeľne inom vzduchu, než v akom ho začína.",
    cloudPersistent:
      "{closed} nadchádzajúceho týždňa leží pod prakticky zatiahnutou oblohou. Taká vytrvalá oblačnosť nerobí len šero: nočnému minimu podkladá dno a popoludňajšiemu maximu nasadzuje strop. {city} tým prichádza o kus denného rozpätia a riadky predpovede nižšie ležia bližšie pri sebe než inokedy.",
    cloudBright:
      "{clear} hodín týždňa uplynie pod prakticky jasnou oblohou. Nejde len o svetlo: bez oblakov, ktoré by teplo zadržali, ho pôda po západe slnka vyžiari voľne, a {city} tak s každým vyjasnením zväčšuje odstup medzi popoludním a svitaním; jasno tu neznamená iba príjemnejší deň.",
    visMurky:
      "Dohľadnosť sa tento týždeň v najhoršej chvíli znižuje na {near} km, oproti {far} km v tej najlepšej. Práve toto rozpätie je skutočným príbehom týždňa: to isté miesto sa strieda medzi čistým vzduchom a niečím, čo drží vlhkosť alebo častice tesne nad zemou – hmlou, oparom alebo pokojným vzduchom pod inverziou.",
  },
  sv: {
    pressureDeepLow:
      "Lufttrycket över {city} sjunker under den kommande veckan till {lo} hPa, {range} hPa under periodens eget högsta värde. Ett så djupt fall betyder att ett lågtryck drar in mer eller mindre rakt över platsen i stället för att stryka förbi den – och det är därför vind och regn i prognosen nedan kommer samtidigt i stället för var för sig.",
    pressureStrongHigh:
      "Trycket byggs upp till {hi} hPa under veckan – en högtrycksrygg och inte en förbipasserande fin period. Högtryck av den styrkan styr de atlantiska lågtrycken runt en plats i stället för över den, och de brukar hålla längre än de två eller tre dygn en prognos kan binda sig vid; den lugna delen av utsikterna nedan är därför den som bär.",
    pressureFlat:
      "Barometern rör sig knappt: {range} hPa under hela veckan, mellan {lo} och {hi} hPa. En så flack kurva betyder att ingen front alls är på väg över {city}. Det dygnsraderna nedan visar är den lokala växlingen mellan uppvärmning och avkylning i oförändrad luft – inte att en luftmassa byts ut mot en annan.",
    airMuggy:
      "Daggpunkten stiger den här veckan till {dew}, och det är daggpunkten som avgör om värme känns behaglig eller tryckande. Över ungefär arton grader hinner svetten inte längre avdunsta effektivt – därför kan en eftermiddag i {city} kännas tyngre än vad temperaturen ensam antyder, och därför ger nätterna så lite tillbaka.",
    airDry:
      "Luften över {city} är torr: som mest ligger temperaturen den här veckan {depression} kelvin över daggpunkten. Det avståndet är vad som släpper ut värmen efter solnedgången, och därför blir skillnaden mellan eftermiddagen och småtimmarna större här än vad dygnets högsta temperaturer i sig skulle få en att tro.",
    arcCooling:
      "Läst som en helhet böjer {days}-dygnsprognosen av nedåt: dess andra hälft ligger i genomsnitt {shift} under den första. Det är ett byte av luftmassa och inte en rad svala dagar – och det är just den sortens förskjutning som de enskilda raderna nedan gör svår att se, eftersom varje rad skiljer sig så lite från sin granne.",
    arcWarming:
      "Läst från början till slut stiger {days}-dygnsprognosen: den andra hälften ligger i genomsnitt {shift} över den första. Rader som läses en och en döljer en sådan drift, för ingen enskild dag avviker mycket från den föregående – men de två veckorna slutar i {city} i märkbart annan luft än den de började i.",
    cloudPersistent:
      "{closed} av den kommande veckan ligger under en i praktiken sluten himmel. Ett så ihållande molntäcke dämpar mer än ljuset: det lägger ett golv under nattens minimum och ett tak över eftermiddagens maximum. Dygnsvariationen i {city} krymper därmed, och prognosraderna nedan hamnar närmare varandra än vanligt.",
    cloudBright:
      "{clear} av veckans timmar passerar under en i allt väsentligt klar himmel. Det handlar om mer än ljuset: utan moln som håller kvar den avger marken i {city} sin värme fritt efter solnedgången. Klara perioder vidgar därför avståndet mellan eftermiddag och gryning i stället för att bara göra dagarna trevligare.",
    visMurky:
      "Sikten faller den här veckan till {near} km som sämst, mot {far} km som bäst. Det spannet är veckans egentliga historia: samma plats växlar mellan klar luft och något som håller kvar fukt eller partiklar nära marken – dimma, dis eller den stillastående luften under en inversion.",
  },
  fi: {
    pressureDeepLow:
      "{city} jää tulevalla viikolla matalapaineen alle: ilmanpaine painuu alimmillaan lukemaan {lo} hPa, {range} hPa jakson oman huipun alapuolelle. Näin syvä lasku tarkoittaa, että matalapaineen keskus kulkee suunnilleen suoraan paikan yli eikä vain sivuuta sitä – ja juuri siksi tuuli ja sade saapuvat alla olevassa ennusteessa yhtä aikaa eivätkä erikseen.",
    pressureStrongHigh:
      "Paine kohoaa viikon mittaan lukemaan {hi} hPa – kyse on korkeapaineen selänteestä eikä ohimenevästä poutajaksosta. Näin vahvat korkeapaineet ohjaavat Atlantin matalapaineet paikan ohi eivätkä sen yli, ja ne kestävät yleensä pidempään kuin ne kaksi tai kolme vuorokautta, joihin ennuste voi sitoutua: alla olevan ennusteen vakaa osa on siis se, johon voi luottaa.",
    pressureFlat:
      "Barometri ei juuri liikahda: {range} hPa koko viikon aikana, alimmillaan {lo} ja ylimmillään {hi} hPa. Näin tasainen käyrä tarkoittaa, ettei yksikään rintama ole tulossa paikan yli – {city} pysyy saman ilmamassan sisällä. Alla olevat vuorokausirivit näyttävät siis lämpenemisen ja jäähtymisen paikallista vuorottelua muuttumattomassa ilmassa, eivät ilmamassan vaihtumista.",
    airMuggy:
      "Kastepiste nousee tällä viikolla lukemaan {dew}, ja juuri kastepiste ratkaisee, tuntuuko lämpö miellyttävältä vai painostavalta. Noin kahdeksantoista asteen yläpuolella hiki ei enää haihdu tehokkaasti – siksi {city} tuntuu iltapäivisin raskaammalta kuin pelkkä lämpötilalukema antaisi olettaa, ja siksi yöt palauttavat niin vähän.",
    airDry:
      "{city} hengittää kuivaa ilmaa: laajimmillaan lämpötila on tällä viikolla {depression} kelviniä kastepistettä korkeammalla. Juuri tuo väli päästää lämmön karkuun auringonlaskun jälkeen, ja siksi iltapäivän ja aamuyön välinen ero on täällä suurempi kuin pelkät vuorokauden ylimmät lukemat antaisivat odottaa.",
    arcCooling:
      "Kokonaisuutena luettuna {days} vuorokauden ennuste kääntyy alaspäin: sen jälkimmäinen puolisko on keskimäärin {shift} ensimmäistä viileämpi. Kyse on ilmamassan vaihtumisesta eikä pelkästä viileiden päivien jaksosta – ja juuri tällainen siirtymä on se, jonka alla olevat yksittäiset rivit peittävät, koska kukin rivi eroaa naapuristaan vain vähän.",
    arcWarming:
      "Alusta loppuun luettuna {days} vuorokauden ennuste nousee: jälkimmäinen puolisko on keskimäärin {shift} ensimmäistä lämpimämpi. Yksi kerrallaan luetut rivit kätkevät tällaisen vähittäisen muutoksen, sillä yksikään päivä ei poikkea paljon edellisestään – mutta {city} päättää nämä kaksi viikkoa selvästi toisenlaisessa ilmassa kuin missä se ne aloitti.",
    cloudPersistent:
      "{closed} tulevasta viikosta kuluu käytännössä umpipilvisen taivaan alla. Näin sitkeä pilvipeite ei vain himmennä valoa: se asettaa lattian yön alimmalle lämpötilalle ja katon iltapäivän ylimmälle. Vuorokausivaihtelu kohteessa {city} kutistuu siksi, ja alla olevat ennusterivit asettuvat lähemmäs toisiaan kuin tavallisesti.",
    cloudBright:
      "{clear} viikon tunneista kuluu käytännössä pilvettömän taivaan alla. Kyse on muustakin kuin valosta: kun pilviä ei ole pidättämässä lämpöä, maanpinta kohteessa {city} luovuttaa lämpönsä esteettä auringonlaskun jälkeen. Selkeät jaksot kasvattavat siksi iltapäivän ja aamuhämärän välistä eroa sen sijaan, että vain tekisivät päivistä miellyttävämpiä.",
    visMurky:
      "Näkyvyys painuu tällä viikolla huonoimmillaan {near} kilometriin, kun se parhaimmillaan yltää {far} kilometriin. Tuo vaihteluväli on viikon varsinainen tarina: sama paikka vuorottelee kirkkaan ilman ja jonkin sellaisen välillä, joka pitää kosteutta tai hiukkasia lähellä maanpintaa – sumun, utun tai inversion alle jäävän tyynen ilman.",
  },
  nb: {
    pressureDeepLow:
      "Lufttrykket over {city} faller i løpet av den kommende uka til {lo} hPa, {range} hPa under periodens eget høyeste. Et så dypt fall betyr at et lavtrykk trekker mer eller mindre rett over stedet framfor bare å streife det – og nettopp derfor kommer vind og regn i varselet nedenfor samtidig og ikke hver for seg.",
    pressureStrongHigh:
      "Trykket bygger seg opp til {hi} hPa i løpet av uka – en høytrykksrygg og ikke en forbigående fin periode. Høytrykk av den styrken styrer de atlantiske lavtrykkene utenom et sted i stedet for over det, og de varer gjerne lenger enn de to eller tre døgnene et varsel kan binde seg til; den rolige delen av utsiktene nedenfor er derfor den som holder.",
    pressureFlat:
      "Barometeret rører seg knapt: {range} hPa gjennom hele uka, mellom {lo} og {hi} hPa. En så flat kurve betyr at ingen front i det hele tatt skal krysse {city}. Det døgnradene nedenfor viser, er den lokale vekslingen mellom oppvarming og avkjøling i uendret luft – ikke at én luftmasse avløser en annen.",
    airMuggy:
      "Duggpunktet stiger denne uka til {dew}, og det er duggpunktet som avgjør om varme kjennes behagelig eller trykkende. Over omtrent atten grader rekker ikke svetten lenger å fordampe effektivt – derfor kan en ettermiddag i {city} kjennes tyngre enn temperaturen alene skulle tilsi, og derfor gir nettene så lite tilbake.",
    airDry:
      "Lufta over {city} er tørr: når avstanden er størst, ligger temperaturen denne uka {depression} kelvin over duggpunktet. Den avstanden er det som slipper varmen ut etter solnedgang, og derfor blir forskjellen mellom ettermiddagen og timene før daggry større her enn døgnets høyeste temperaturer i seg selv skulle gi grunn til å vente.",
    arcCooling:
      "Lest under ett bøyer {days}-døgnsvarselet nedover: den andre halvdelen ligger i snitt {shift} under den første. Dette er et skifte av luftmasse og ikke en rekke kjølige dager – og det er nettopp den typen forskyvning de enkelte radene nedenfor gjør vanskelig å få øye på, siden hver rad skiller seg lite fra naboen.",
    arcWarming:
      "Lest fra ende til annen stiger {days}-døgnsvarselet: den andre halvdelen ligger i snitt {shift} over den første. Rader som leses én av gangen, skjuler en slik drift, for ingen enkeltdag avviker mye fra den forrige – men de to ukene ender i {city} i merkbart annen luft enn den de begynte i.",
    cloudPersistent:
      "{closed} av den kommende uka ligger under en i praksis lukket himmel. Et så vedvarende skydekke demper mer enn lyset: det legger et gulv under nattens minimum og et tak over ettermiddagens maksimum. Døgnvariasjonen i {city} krymper dermed, og varselradene nedenfor havner nærmere hverandre enn vanlig.",
    cloudBright:
      "{clear} av ukas timer passerer under en i det vesentlige klar himmel. Det handler om mer enn lyset: uten skyer til å holde på den gir bakken i {city} fra seg varmen fritt etter solnedgang. Klare perioder utvider derfor avstanden mellom ettermiddag og daggry i stedet for bare å gjøre dagene hyggeligere.",
    visMurky:
      "Sikten faller denne uka til {near} km på det verste, mot {far} km på det beste. Det spennet er ukas egentlige historie: samme sted veksler mellom klar luft og noe som holder fuktighet eller partikler nær bakken – tåke, dis eller den stillestående lufta under en inversjon.",
  },
  bg: {
    pressureDeepLow:
      "Атмосферното налягане над {city} през идната седмица пада до {lo} hPa – с {range} hPa под собствения си максимум за същия период. Толкова дълбок спад означава циклон, който минава горе-долу право отгоре, а не такъв, който само закача мястото с края си, и точно затова вятърът и дъждът в прогнозата по-долу идват заедно, а не поотделно.",
    pressureStrongHigh:
      "Налягането през седмицата се качва до {hi} hPa – това е антициклонален гребен, а не преходно хубаво време. Антициклони с такава сила отклоняват атлантическите циклони около мястото, вместо над него, и по правило надживяват двата-трите дни, за които една прогноза може да поеме ангажимент; затова тъкмо на спокойната част от изгледите по-долу си струва да се вярва.",
    pressureFlat:
      "Барометърът почти не помръдва: {range} hPa за цялата седмица, между {lo} и {hi} hPa. Толкова плоска крива означава, че през {city} изобщо няма да мине фронт, а онова, което показват дневните редове по-долу, е местният ритъм на затопляне и изстиване в един и същ въздух – а не смяна на една въздушна маса с друга.",
    airMuggy:
      "Точката на оросяване се качва тази седмица до {dew}, а именно тя решава дали топлината е приятна, или задушна. Над около осемнадесет градуса потта престава да се изпарява ефективно – затова следобедът в {city} може да тежи повече, отколкото подсказва самата температура, и затова нощите връщат толкова малко.",
    airDry:
      "Въздухът над {city} е сух: в най-широкия момент от седмицата температурата стои с {depression} K над точката на оросяване. Точно тази разлика пуска топлината да си отиде след залез, така че разстоянието между следобеда и часовете преди разсъмване тук е по-голямо, отколкото самите дневни максимуми биха подсказали.",
    arcCooling:
      "Прочетена като цяло, прогнозата за {days} дни се извива надолу: втората ѝ половина е средно с {shift} по-хладна от първата. Това е смяна на въздушната маса, а не поредица от по-хладни дни – и точно такова изместване отделните редове по-долу показват трудно, защото всеки се различава от съседния съвсем малко.",
    arcWarming:
      "Прочетена от край до край, прогнозата за {days} дни се изкачва: втората половина е средно с {shift} по-топла от първата. Редовете, гледани един по един, скриват такова плъзгане, защото никой ден не се отклонява силно от предишния – но {city} завършва този период в осезаемо различен въздух от онзи, в който го започва.",
    cloudPersistent:
      "{closed} от идната седмица минава под практически затворено небе. Толкова устойчива облачност не само приглушава светлината: тя поставя долна граница под нощния минимум и таван над следобедния максимум. Дневната амплитуда в {city} така се свива, а редовете на прогнозата по-долу лежат по-близо един до друг от обичайното.",
    cloudBright:
      "{clear} от часовете през седмицата преминават под небе, което е практически ясно. Това не се изчерпва със светлината: без облаци, които да задържат топлината, почвата в {city} я отдава свободно след залез. Затова ясните отрязъци разширяват разликата между следобеда и разсъмването, вместо просто да правят дните по-приятни.",
    visMurky:
      "Видимостта тази седмица в най-лошия момент намалява до {near} км, срещу {far} км в най-добрия. Точно този размах е истинската история на седмицата: едно и също място редува чист въздух с нещо, което задържа влага или частици плътно над земята – мъгла, мараня или спокоен въздух под инверсия.",
  },
  hr: {
    pressureDeepLow:
      "Tlak zraka nad mjestom {city} u nadolazećem tjednu pada na {lo} hPa, {range} hPa ispod vlastitog vrhunca u istom razdoblju. Tako dubok pad znači ciklonu koja prolazi manje-više ravno iznad glave, a ne onu koja mjesto samo okrzne – i upravo je to razlog zašto vjetar i kiša u prognozi ispod stižu zajedno, a ne odvojeno.",
    pressureStrongHigh:
      "Tlak tijekom tjedna raste na {hi} hPa – riječ je o grebenu visokog tlaka, a ne o prolaznom lijepom razdoblju. Anticiklone te snage skreću atlantske ciklone oko mjesta umjesto preko njega i redovito nadžive dva ili tri dana na koja se prognoza može obvezati; stoga se ovdje vrijedi pouzdati upravo u smireni dio onoga što slijedi.",
    pressureFlat:
      "Barometar se jedva miče: {range} hPa kroz cijeli tjedan, između {lo} i {hi} hPa. Tako ravan trag znači da preko mjesta {city} u tom razdoblju neće prijeći nijedna fronta, a ono što dnevni redci ispod pokazuju jest mjesni ritam zagrijavanja i hlađenja istoga zraka – a ne smjena jedne zračne mase drugom.",
    airMuggy:
      "Rosište se ovaj tjedan penje na {dew}, a upravo rosište odlučuje hoće li toplina biti ugodna ili sparna. Iznad otprilike osamnaest stupnjeva znoj prestaje učinkovito isparavati – zato poslijepodne u mjestu {city} može biti teže nego što bi sama temperatura nagovijestila, i zato noći vraćaju tako malo.",
    airDry:
      "Zrak nad mjestom {city} je suh: u najširem trenutku tjedna temperatura stoji za {depression} K iznad rosišta. Upravo taj razmak pušta toplinu da nakon zalaska sunca ode, pa je razlika između poslijepodneva i sati pred zoru ovdje veća nego što bi same dnevne najviše vrijednosti dale naslutiti.",
    arcCooling:
      "Uzeta u cjelini, prognoza za {days} dana svija se prema dolje: njezina je druga polovica u prosjeku za {shift} hladnija od prve. To je smjena zračne mase, a ne niz svježijih dana – i upravo takav pomak pojedinačni redci ispod teško pokazuju, jer se svaki od susjednoga razlikuje tek neznatno.",
    arcWarming:
      "Pročitana s kraja na kraj, prognoza za {days} dana raste: druga je polovica u prosjeku za {shift} toplija od prve. Redci čitani jedan po jedan takav pomak skrivaju, jer nijedan dan ne odudara mnogo od prethodnoga – ali {city} to razdoblje završava u osjetno drukčijem zraku nego što ga počinje.",
    cloudPersistent:
      "{closed} nadolazećeg tjedna prolazi pod praktički zatvorenim nebom. Tako ustrajna naoblaka ne prigušuje samo svjetlo: noćnom minimumu podmeće pod, a poslijepodnevnom maksimumu postavlja strop. Dnevni raspon u mjestu {city} time se stišće, pa prognostički redci ispod leže bliže jedan drugome nego inače.",
    cloudBright:
      "{clear} sati u tjednu protječe pod nebom koje je u biti vedro. To nije samo pitanje svjetla: bez oblaka koji bi zadržali toplinu, tlo u mjestu {city} nakon zalaska sunca otpušta je bez zapreke. Vedri odsječci zato šire razmak između poslijepodneva i svitanja, umjesto da dane naprosto učine ugodnijima.",
    visMurky:
      "Vidljivost se ovaj tjedan u najgorem trenutku smanjuje na {near} km, naspram {far} km u najboljem. Upravo je taj raspon prava priča tjedna: isto mjesto naizmjence u čistom zraku i u nečemu što tik uz tlo zadržava vlagu ili čestice – u magli, sumaglici ili mirnom zraku pod inverzijom.",
  },
  lv: {
    pressureDeepLow:
      "Barometrs virs pilsētas {city} nākamajā nedēļā noslīd līdz {lo} hPa – par {range} hPa zemāk nekā paša perioda augstākais rādījums. Tik dziļš kritums nozīmē ciklonu, kas pārvietojas vairāk vai mazāk tieši pāri, nevis tādu, kas paiet garām ar malu; tieši tāpēc vējš un lietus prognozē zemāk pienāk kopā, nevis katrs par sevi.",
    pressureStrongHigh:
      "Nedēļas laikā spiediens uzkāpj līdz {hi} hPa – tā ir augstspiediena grēda, nevis pārejošs skaidrs posms. Tik spēcīgi augstspiediena apgabali novirza Atlantijas ciklonus ap vietu, nevis pāri tai, un parasti tie noturas ilgāk nekā divas trīs dienas, uz kurām prognoze vispār var uzņemties atbildību; tāpēc tieši mierīgā prognozes daļa zemāk ir tā, kurai var uzticēties.",
    pressureFlat:
      "Barometrs gandrīz nekustas: {range} hPa visas nedēļas garumā, starp {lo} un {hi} hPa. Tik līdzena līkne nozīmē, ka nedēļas laikā pilsētu {city} nešķērsos neviena atmosfēras fronte; tas, ko rāda dienu rindas zemāk, ir vietējais sasilšanas un atdzišanas ritms nemainīgā gaisā – nevis vienas gaisa masas nomaiņa ar citu.",
    airMuggy:
      "Rasas punkts šonedēļ paceļas līdz {dew}, un tieši rasas punkts izšķir, vai siltums šķiet patīkams vai smacīgs. Virs aptuveni astoņpadsmit grādiem sviedri vairs neiztvaiko pietiekami efektīvi – tāpēc pēcpusdiena pilsētā {city} var likties smagāka, nekā liek domāt pati temperatūra, un tāpēc naktis atdod tik maz.",
    airDry:
      "Gaiss virs pilsētas {city} ir sauss: vislielākās starpības brīdī temperatūra šonedēļ ir par {depression} kelviniem augstāka nekā rasas punkts. Tieši šī starpība ļauj siltumam aiziet pēc saulrieta, tāpēc atšķirība starp pēcpusdienu un nakts vidu šeit ir lielāka, nekā vien pēc dienas maksimumiem varētu gaidīt.",
    arcCooling:
      "Kopumā skatoties, {days} dienu prognoze noliecas lejup: tās otrā puse ir vidēji par {shift} vēsāka nekā pirmā. Tā ir gaisa masas maiņa, nevis virkne vēsāku dienu, un tieši šādu nobīdi atsevišķās rindas zemāk padara grūti pamanāmu, jo katra no blakusesošās atšķiras pavisam nedaudz.",
    arcWarming:
      "Lasot no sākuma līdz beigām, {days} dienu prognoze kāpj augšup: otrā puse ir vidēji par {shift} siltāka nekā pirmā. Sešpadsmit pa vienai lasītas rindas šādu dreifu noslēpj, jo neviena diena būtiski neatšķiras no iepriekšējās – taču divas nedēļas pilsētā {city} beidzas manāmi citā gaisā, nekā tās sākās.",
    cloudPersistent:
      "{closed} nākamās nedēļas paiet zem faktiski slēgtām debesīm. Tik noturīgi mākoņi ne tikai aptumšo gaismu: tie noliek grīdu zem nakts minimuma un griestus virs pēcpusdienas maksimuma, tāpēc diennakts amplitūda pilsētā {city} saraujas un prognozes rindas zemāk novietojas tuvāk cita citai nekā parasti.",
    cloudBright:
      "{clear} nedēļas stundu paiet zem būtībā skaidrām debesīm. Tas nozīmē vairāk nekā tikai gaismu: bez mākoņiem, kas to noturētu, zeme pilsētā {city} pēc saulrieta atdod savu siltumu netraucēti. Tāpēc skaidrie posmi palielina atstarpi starp pēcpusdienu un rītausmu, nevis vienkārši padara dienas patīkamākas.",
    visMurky:
      "Redzamība šonedēļ sliktākajā brīdī noslīd līdz {near} km, bet labākajā sasniedz {far} km. Tieši šī amplitūda ir nedēļas īstais stāsts: vienā un tajā pašā vietā mijas dzidrs gaiss un kaut kas, kas notur mitrumu vai daļiņas pie zemes – migla, dūmaka vai mierīgais gaiss zem inversijas.",
  },
  et: {
    pressureDeepLow:
      "Linna {city} kohal langeb õhurõhk tuleval nädalal {lo} hPa-ni, mis jääb {range} hPa võrra allapoole sama perioodi enda kõrgeimat väärtust. Nii sügav langus tähendab, et madalrõhkkond ei riiva seda kohta servapidi, vaid liigub enam-vähem otse üle – ja just seepärast tulevad tuul ja vihm allpool olevas prognoosis koos, mitte teineteise järel.",
    pressureStrongHigh:
      "Õhurõhk kerkib nädala jooksul {hi} hPa-ni – see on kõrgrõhuhari, mitte mööduv ilus ilm. Nii tugevad kõrgrõhkkonnad ei lase madalrõhkkondadel kohast üle minna, vaid juhivad need ümbert mööda, ning püsivad tavaliselt kauem kui need kaks-kolm päeva, mille osas prognoos üldse kindel olla saab. Allpool oleva väljavaate rahulik osa on seetõttu see, mille peale võib loota.",
    pressureFlat:
      "Baromeeter vaevu liigub: {range} hPa kogu nädala peale, {lo} ja {hi} hPa vahel. Nii lame joon tähendab, et ükski front ei liigu sel ajal linnast {city} üle. See, mida allpool olevad päevaread näitavad, on kohalik soojenemise ja jahtumise tsükkel muutumatus õhus, mitte ühe õhumassi vahetumine teise vastu.",
    airMuggy:
      "Kastepunkt tõuseb sel nädalal {dew}-ni, ja just kastepunkt otsustab, kas soojus tundub mõnus või rõhuv. Umbes kaheksateistkümnest kraadist ülalpool ei aurustu higi enam tõhusalt – seepärast võibki pärastlõuna linnas {city} tunduda raskem, kui temperatuur üksi arvata laseks, ja seepärast annab öö nii vähe tagasi.",
    airDry:
      "Õhk on linnas {city} kuiv: nädala kõige kuivematel tundidel seisab temperatuur {depression} K võrra kastepunktist kõrgemal. Just see vahe laseb soojusel pärast päikeseloojangut lahkuda, nii et pärastlõuna ja varaste hommikutundide vahe on siin suurem, kui päevased maksimumid omaette arvata lubaksid.",
    arcCooling:
      "Tervikuna loetuna kaldub {days} päeva väljavaade allapoole: selle teine pool on keskmiselt {shift} külmem kui esimene. See on õhumassi vahetus, mitte lihtsalt jahedate päevade jada – ja täpselt niisugust nihet allpool olevad üksikud read varjavad, sest iga rida erineb naabrist ainult pisut.",
    arcWarming:
      "Algusest lõpuni loetuna tõuseb {days} päeva väljavaade: teine pool on keskmiselt {shift} soojem kui esimene. Ükshaaval loetuna peidavad päevaread sellise triivi ära, sest ükski päev ei erine eelmisest palju – need kaks nädalat lõpetab {city} siiski tuntavalt teistsuguses õhus, kui alustas.",
    cloudPersistent:
      "{city} veedab {closed} tulevast nädalast sisuliselt suletud taeva all. Nii püsiv pilvkate ei tuhmista ainult valgust: see paneb põranda öise miinimumi alla ja lae pärastlõunase maksimumi peale. Ööpäevane kõikumine surutakse sellega kokku ja allpool olevad prognoosiread jäävad üksteisele tavapärasest lähemale.",
    cloudBright:
      "{city} veedab {clear} nädala tundidest sisuliselt selge taeva all. Asi ei ole ainult valguses: kui ei ole pilvi, mis soojust kinni hoiaksid, annab maapind pärast päikeseloojangut oma soojuse vabalt ära. Selged lõigud ei tee päevi seetõttu lihtsalt meeldivamaks, vaid venitavad pärastlõuna ja koidiku vahe laiemaks.",
    visMurky:
      "Nähtavus kahaneb sel nädalal kõige halvemal hetkel {near} km-ni, kõige paremal hetkel on see {far} km. Just see vahemik on nädala tegelik lugu: sama koht vaheldub selge õhu ja millegi vahel, mis hoiab niiskust või osakesi maapinna ligidal – udu, uduvine või inversiooni all seisev liikumatu õhk.",
  },
  ca: {
    pressureDeepLow:
      "El baròmetre sobre {city} baixa fins a {lo} hPa la setmana vinent, {range} hPa per sota del seu propi màxim del període. Una caiguda tan pronunciada correspon a una depressió que passa més o menys per damunt del lloc, i no pas a una que només el frega, i és la raó per la qual el vent i la pluja de la previsió de sota arriben alhora i no per separat.",
    pressureStrongHigh:
      "La pressió puja fins a {hi} hPa al llarg de la setmana — una dorsal anticiclònica, no pas una simple millora passatgera. Un anticicló d'aquesta força desvia les depressions atlàntiques al voltant del lloc en comptes de deixar-les passar per damunt, i sol durar més que els dos o tres dies amb què una previsió es pot comprometre; per això la part tranquil·la de les previsions de sota és la part fiable.",
    pressureFlat:
      "El baròmetre gairebé no es mou: {range} hPa en tota la setmana, entre {lo} i {hi} hPa. Un traç tan pla vol dir que cap front no ha de travessar {city}, i el que mostren les files diàries de sota és el cicle local d'escalfament i refredament actuant sobre un aire que no canvia, i no el relleu d'una massa d'aire per una altra.",
    airMuggy:
      "El punt de rosada puja fins a {dew} aquesta setmana, i és el punt de rosada el que decideix si la calor resulta agradable o xafogosa. Per damunt d'uns divuit graus la suor deixa d'evaporar-se amb eficàcia — per això una tarda a {city} pot pesar més del que faria pensar la temperatura tota sola, i per això les nits en retornen tan poca.",
    airDry:
      "L'aire sobre {city} és sec: en el moment de màxima separació, la temperatura se situa aquesta setmana {depression} kelvin per damunt del punt de rosada. És aquesta distància la que deixa marxar la calor després de la posta de sol, de manera que aquí la diferència entre la tarda i la matinada és més gran del que farien esperar les màximes diàries totes soles.",
    arcCooling:
      "Llegida com un tot, la previsió a {days} dies s'inclina cap avall: la segona meitat se situa de mitjana {shift} per sota de la primera. Això és un canvi de massa d'aire i no pas una ratxa de dies frescos, i és justament la mena de gir que les files de sota fan difícil de veure, perquè cadascuna es diferencia molt poc de la del costat.",
    arcWarming:
      "Llegida de cap a cap, la previsió a {days} dies puja: la segona meitat se situa de mitjana {shift} per damunt de la primera. Les files diàries, llegides d'una en una, amaguen una deriva com aquesta, ja que cap dia no s'aparta gaire de l'anterior — però la quinzena acaba a {city} en un aire perceptiblement diferent del que tenia quan va començar.",
    cloudPersistent:
      "{closed} de la setmana vinent transcorre sota un cel pràcticament tancat. Una nuvolositat tan persistent fa més que apagar la llum: posa un terra sota el mínim nocturn i un sostre sobre el màxim de la tarda, de manera que l'oscil·lació diària a {city} es comprimeix i les files de previsió de sota queden més juntes del que és habitual.",
    cloudBright:
      "{clear} de les hores de la setmana passen sota un cel essencialment serè. Això compta més enllà de la llum: sense núvols que l'aturin, el sòl de {city} perd la calor sense traves després de la posta de sol, i per això els trams serens eixamplen la distància entre la tarda i l'alba en lloc de limitar-se a fer els dies més agradables.",
    visMurky:
      "La visibilitat es tanca fins a {near} km en el pitjor moment de la setmana, davant dels {far} km del millor. Aquesta oscil·lació és la història real de la setmana: un mateix lloc que alterna entre aire net i alguna cosa que reté humitat o partícules arran de terra — boira, calitja o l'aire quiet sota una inversió.",
  },
  is: {
    pressureDeepLow:
      "Loftþrýstingurinn yfir {city} fellur í komandi viku niður í {lo} hPa, {range} hPa undir eigin hámarki tímabilsins. Svo djúpt fall þýðir að lægð fer meira eða minna beint yfir staðinn í stað þess að strjúkast fram hjá honum – og einmitt þess vegna koma vindur og úrkoma í spánni hér að neðan saman en ekki hvort í sínu lagi.",
    pressureStrongHigh:
      "Þrýstingurinn byggist upp í {hi} hPa yfir vikuna – hér er á ferð hæðarhryggur en ekki stuttur góðviðriskafli. Hæðir af þessum styrk beina lægðum Atlantshafsins fram hjá staðnum í stað þess að hleypa þeim yfir hann, og þær endast jafnan lengur en þeir tveir eða þrír sólarhringar sem spá getur bundið sig við; það er því rólegi hluti útlitsins hér að neðan sem heldur.",
    pressureFlat:
      "Loftvogin hreyfist varla: {range} hPa alla vikuna, lægst {lo} og hæst {hi} hPa. Svo flöt lína merkir að engin skil eru yfirhöfuð á leið yfir {city}. Það sem sólarhringsraðirnar hér að neðan sýna er staðbundin hringrás hlýnunar og kólnunar í óbreyttu lofti – ekki að einn loftmassi leysi annan af hólmi.",
    airMuggy:
      "Daggarmarkið hækkar í þessari viku í {dew}, og það er daggarmarkið sem ræður því hvort hitinn er þægilegur eða þrúgandi. Yfir um það bil átján gráðum nær svitinn ekki lengur að gufa upp að gagni – þess vegna getur síðdegi í {city} verið þyngra en hitinn einn gefur til kynna, og þess vegna skila næturnar svo litlu til baka.",
    airDry:
      "Loftið yfir {city} er þurrt: þegar mest lætur stendur hitinn í þessari viku {depression} kelvin yfir daggarmarkinu. Þetta bil er einmitt það sem hleypir hitanum burt eftir sólsetur, og því verður munurinn á síðdeginu og nóttinni meiri hér en hámarkshiti dagsins einn og sér gæfi tilefni til að ætla.",
    arcCooling:
      "Lesin í heild hallar {days} daga spáin niður á við: seinni helmingur hennar er að meðaltali {shift} kaldari en sá fyrri. Þetta eru skipti á loftmassa en ekki runa af svölum dögum – og það er einmitt sú tilfærsla sem einstakar raðir hér að neðan gera erfitt að koma auga á, því hver röð víkur aðeins lítillega frá nágranna sínum.",
    arcWarming:
      "Lesin frá upphafi til enda stígur {days} daga spáin: seinni helmingurinn er að meðaltali {shift} hlýrri en sá fyrri. Raðir sem lesnar eru ein og ein fela slíkt rek, því enginn einstakur dagur víkur mikið frá þeim á undan – en vikurnar tvær enda í {city} í merkjanlega öðru lofti en því sem þær hófust í.",
    cloudPersistent:
      "{closed} af komandi viku líða undir nánast alskýjuðum himni. Svo þrálát skýjahula gerir meira en að deyfa birtuna: hún leggur gólf undir lágmark næturinnar og þak yfir hámark síðdegisins. Sólarhringssveiflan í {city} þrengist þar með, og spáraðirnar hér að neðan færast nær hver annarri en venjulega.",
    cloudBright:
      "{clear} stundanna í vikunni líða undir því sem kalla má heiðan himin. Þetta snýst um meira en birtuna: án skýja til að halda í hann gefur jörðin í {city} frá sér hitann óhindrað eftir sólsetur. Heiðir kaflar auka því bilið milli síðdegis og dögunar í stað þess að gera dagana einungis notalegri.",
    visMurky:
      "Skyggnið fer verst niður í {near} km í þessari viku, á móti {far} km þegar best lætur. Þetta bil er hin eiginlega saga vikunnar: sami staðurinn sveiflast á milli tærs lofts og einhvers sem heldur raka eða ögnum nærri jörðu – þoku, misturs eða kyrra loftsins undir hitahvörfum.",
  },
  tr: {
    pressureDeepLow:
      "{city} üzerindeki basınç önümüzdeki hafta {lo} hPa değerine kadar iniyor; bu, aynı dönemdeki kendi en yüksek değerinin {range} hPa altı. Bu derinlikte bir düşüş, alçak basınç merkezinin kenardan sıyırıp geçmesi değil, aşağı yukarı tam üstten geçmesi demek – aşağıdaki tahminde rüzgârla yağmurun ayrı ayrı değil birlikte gelmesinin nedeni de bu.",
    pressureStrongHigh:
      "Basınç hafta boyunca {hi} hPa değerine yükseliyor – geçici bir güzel havadan çok, oturmuş bir yüksek basınç sırtı. Bu güçteki yüksek basınç alanları alçak basınç merkezlerini bir yerin üzerinden geçirmek yerine çevresinden dolaştırır ve bir tahminin bağlanabildiği iki üç günden daha uzun ömürlü olur. Aşağıdaki görünümün sakin bölümü, bu yüzden güvenilecek bölümdür.",
    pressureFlat:
      "Barometre neredeyse hiç kımıldamıyor: bütün hafta boyunca {lo} ile {hi} hPa arasında, toplam {range} hPa. Bu kadar düz bir çizgi, {city} üzerinden geçmesi beklenen hiçbir cephe olmadığı anlamına gelir. Aşağıdaki günlük satırların gösterdiği şey, bir hava kütlesinin yerini bir başkasına bırakması değil, değişmeyen hava üzerinde işleyen yerel ısınma ve soğuma döngüsüdür.",
    airMuggy:
      "Çiy noktası bu hafta {dew} değerine çıkıyor ve sıcağın hoş mu yoksa bunaltıcı mı olacağına karar veren sayı çiy noktasıdır. Yaklaşık on sekiz derecenin üzerinde ter verimli biçimde buharlaşmaz – {city} kentinde bir öğleden sonranın termometrenin tek başına vaat ettiğinden daha ağır gelmesi de, gecelerin bu kadar az şey geri vermesi de bundandır.",
    airDry:
      "{city} üzerindeki hava kuru: sıcaklık hafta boyunca çiy noktasının en çok {depression} kelvin üzerine çıkıyor. Isının gün batımından sonra kaçmasını sağlayan işte bu aralıktır; öğleden sonra ile sabaha karşı arasındaki fark bu yüzden burada, yalnızca günlük en yüksek değerlere bakarak beklenecek olandan büyüktür.",
    arcCooling:
      "Bir bütün olarak okunduğunda {days} günlük görünüm aşağı kıvrılıyor: ikinci yarısı ilk yarısına göre ortalama {shift} daha soğuk. Bu, bir dizi serin günden çok bir hava kütlesi değişimidir ve aşağıdaki tek tek satırların görünmez kıldığı türden bir kaymadır, çünkü her satır komşusundan yalnızca çok az ayrılır.",
    arcWarming:
      "Baştan sona okunduğunda {days} günlük görünüm yükseliyor: ikinci yarı ilk yarıya göre ortalama {shift} daha sıcak. Tek tek okunan günlük satırlar böyle bir sürüklenmeyi gizler, çünkü hiçbir gün bir öncekinden çok ayrılmaz – ama bu iki hafta {city} için başladığından belirgin biçimde farklı bir havayla bitiyor.",
    cloudPersistent:
      "{city}, önümüzdeki haftanın {closed} kadarını fiilen kapalı bir gökyüzünün altında geçiriyor. Bu kadar kalıcı bir bulut örtüsü yalnızca ışığı azaltmakla kalmaz: gece en düşük değerin altına bir taban, öğleden sonra en yüksek değerin üstüne bir tavan koyar. Günlük sıcaklık genliği böylece daralır ve aşağıdaki tahmin satırları her zamankinden birbirine daha yakın durur.",
    cloudBright:
      "{city}, haftanın saatlerinin {clear} kadarını esas olarak açık bir gökyüzünün altında geçiriyor. Bunun önemi ışıkla sınırlı değil: ısıyı tutacak bulut olmayınca zemin, gün batımından sonra ısısını serbestçe salıyor. Açık dönemler bu yüzden günleri sadece daha hoş kılmaz, öğleden sonra ile şafak arasındaki farkı da açar.",
    visMurky:
      "Görüş mesafesi bu hafta en kötü anında {near} km'ye kadar kapanıyor; en iyi anında ise {far} km'yi buluyor. Haftanın asıl hikâyesi bu aralık: aynı yer, berrak hava ile nemi ya da parçacıkları yere yakın tutan bir şey arasında gidip geliyor – sis, pus ya da bir sıcaklık terselmesinin altındaki durgun hava.",
  },
  ar: {
    pressureDeepLow:
      "ينزل الضغط الجوي فوق {city} في الأسبوع المقبل إلى {lo} hPa، أي {range} hPa دون أعلى قيمة يبلغها في المدة نفسها. وانخفاض بهذا العمق يعني منخفضًا جويًا يعبر فوق المكان نفسه تقريبًا، لا يمرّ بمحاذاته فحسب — وهو سبب وصول الريح والمطر في التوقّعات أدناه معًا لا متعاقبين.",
    pressureStrongHigh:
      "يرتفع الضغط خلال الأسبوع إلى {hi} hPa — وهذا امتداد لمرتفع جوي لا صفاء عابر. فالمرتفعات بهذه القوة تحرف المنخفضات الأطلسية حول المكان بدل أن تمرّرها فوقه، وهي تدوم عادةً أطول من اليومين أو الثلاثة التي يستطيع أي توقّع الالتزام بها؛ لذا فالجزء المستقرّ من التوقّعات أدناه هو الجزء الجدير بالثقة.",
    pressureFlat:
      "لا يكاد الضغط يتحرك: {range} hPa على مدى الأسبوع كله، بين {lo} و{hi} hPa. ومنحنى بهذا الاستواء يعني أنّ أي جبهة لن تعبر {city} أصلًا، وأنّ ما تعرضه صفوف الأيام أدناه هو دورة التسخين والتبريد المحلية تعمل في هواء لم يتبدّل، لا استبدال كتلة هوائية بأخرى.",
    airMuggy:
      "ترتفع نقطة الندى هذا الأسبوع إلى {dew}، ونقطة الندى هي الرقم الذي يقرّر إن كان الدفء لطيفًا أم خانقًا. فوق ثماني عشرة درجة تقريبًا يتوقّف العرق عن التبخّر بكفاءة — ولهذا قد تبدو الظهيرة في {city} أثقل مما توحي به درجة الحرارة وحدها، ولهذا لا تردّ الليالي إلا القليل.",
    airDry:
      "الهواء فوق {city} جافّ: عند أوسع فارق هذا الأسبوع تعلو درجة الحرارة نقطة الندى بمقدار {depression} كلفن. هذا الفارق تحديدًا هو ما يسمح للحرارة بالمغادرة بعد الغروب، فيصير الفرق بين العصر وجوف الليل هنا أكبر مما توحي به القيم العظمى اليومية وحدها.",
    arcCooling:
      "إذا قُرئت توقّعات الأيام الـ{days} ككلّ، فهي تميل إلى الانخفاض: نصفها الثاني أبرد من نصفها الأول بمعدّل {shift}. وهذا تبدّل في الكتلة الهوائية لا سلسلة أيام باردة، وهو تحديدًا نوع الانزياح الذي تُخفيه الصفوف المفردة أدناه، لأن كل صفّ لا يفارق جاره إلا بالقليل.",
    arcWarming:
      "قراءةً من أولها إلى آخرها، ترتفع توقّعات الأيام الـ{days}: النصف الثاني أدفأ من الأول بمعدّل {shift}. ستة عشر صفًّا تُقرأ واحدًا واحدًا تُخفي انسياقًا كهذا، إذ لا يبتعد يوم عن سابقه كثيرًا — لكنّ الأسبوعين ينتهيان في {city} إلى هواء مختلف بوضوح عن الهواء الذي بدآ فيه.",
    cloudPersistent:
      "{closed} من الأسبوع المقبل تمرّ تحت سماء مغلقة عمليًا. وغيم بهذا الثبات يفعل أكثر من إخفات الضوء: يضع أرضية تحت الصغرى الليلية وسقفًا فوق العظمى بعد الظهر، فيتقلّص المدى اليومي في {city} وتتقارب صفوف التوقّعات أدناه أكثر من المعتاد.",
    cloudBright:
      "{clear} من ساعات الأسبوع تمضي تحت سماء صافية في جوهرها. وهذا يتجاوز مسألة الضوء: من دون غيم يحبسها، تفقد الأرض في {city} حرارتها بحرّية بعد الغروب، فالفترات الصافية توسّع المسافة بين العصر والفجر بدل أن تجعل النهار ألطف وحسب.",
    visMurky:
      "ينحسر مدى الرؤية هذا الأسبوع إلى {near} km في أسوأ أحواله، مقابل {far} km في أفضلها. وهذا التفاوت هو حكاية الأسبوع الحقيقية: المكان نفسه يتناوب بين هواء صافٍ وشيء يحبس الرطوبة أو العوالق قرب الأرض — ضباب أو شبورة أو هواء ساكن تحت انقلاب حراري.",
  },
  cs: {
    pressureDeepLow:
      "Tlak vzduchu, který má {city} nad sebou, klesá v nadcházejícím týdnu až na {lo} hPa – o {range} hPa níž, než kam v témže období vystoupí. Tak hluboký propad je tlaková níže procházející víceméně přímo nad hlavou, ne taková, která jen zavadí okrajem, a právě proto vítr a déšť v předpovědi níže přicházejí společně, a ne každý zvlášť.",
    pressureStrongHigh:
      "Tlak během týdne vystoupá na {hi} hPa – to je hřeben vysokého tlaku, ne jen přechodně hezké počasí. Tlakové výše takové síly odklánějí atlantické níže kolem místa namísto přes ně a zpravidla vydrží déle než ty dva tři dny, na které se předpověď dokáže zavázat; spolehnout se tu proto dá právě na klidnou část dalšího výhledu.",
    pressureFlat:
      "Barometr se sotva hne: {range} hPa za celý týden, mezi {lo} a {hi} hPa. Tak plochá křivka znamená, že {city} zůstává celé to období v jednom a témže vzduchu a žádná fronta v tom čase nepřijde. Denní řádky níže proto ukazují místní rytmus ohřívání a ochlazování nezměněného vzduchu, a ne výměnu jedné vzduchové hmoty za druhou.",
    airMuggy:
      "Rosný bod, který má {city} tento týden nad sebou, stoupá až na {dew}, a právě rosný bod rozhoduje o tom, jestli je teplo příjemné, nebo dusné. Nad zhruba osmnácti stupni se pot přestává účinně odpařovat – proto může odpoledne působit tíživěji, než by sama teplota napovídala, a proto noc vrátí tak málo.",
    airDry:
      "{city} má nad sebou suchý vzduch: v nejširším okamžiku týdne stojí teplota o {depression} K nad rosným bodem. Právě tento odstup pouští teplo po západu slunce pryč, takže rozdíl mezi odpolednem a hodinami před svítáním je tu větší, než by samotná denní maxima dávala čekat.",
    arcCooling:
      "Čtena vcelku, předpověď na {days} dní míří dolů: její druhá polovina vychází v průměru o {shift} chladněji než první. To je výměna vzduchové hmoty, ne jen řada chladnějších dnů – a je to přesně ten druh posunu, který jednotlivé řádky níže ukážou jen těžko, protože každý se od svého souseda liší sotva znatelně.",
    arcWarming:
      "Čtena od začátku do konce, předpověď na {days} dní stoupá: druhá polovina vychází v průměru o {shift} tepleji než první. Řádky brané jeden po druhém takový posun schovají, protože žádný den se od předchozího nijak zvlášť neliší – jenže {city} končí celé to okno v citelně jiném vzduchu, než v jakém ho začíná.",
    cloudPersistent:
      "{closed} nadcházejícího týdne leží pod prakticky zataženou oblohou. Tak vytrvalá oblačnost nedělá jen šero: podkládá noční minimum zespodu a odpolednímu maximu nasazuje strop. {city} tím přichází o kus denního rozpětí a řádky předpovědi níže leží blíž u sebe než jindy.",
    cloudBright:
      "{clear} hodin týdne uplyne pod prakticky jasnou oblohou. Nejde jen o světlo: bez mraků, které by teplo udržely, ho půda po západu slunce vyzáří volně, a {city} tak s každým vyjasněním zvětšuje rozestup mezi odpolednem a svítáním; jasno tu neznamená jen příjemnější den.",
    visMurky:
      "Dohlednost se tento týden v nejhorší chvíli snižuje na {near} km, proti {far} km ve chvíli nejlepší. Právě to rozpětí je skutečným příběhem týdne: totéž místo se střídavě ocitá v čistém vzduchu a v něčem, co drží vlhkost nebo částice těsně nad zemí – v mlze, v oparu nebo v klidném vzduchu pod inverzí.",
  },
  hu: {
    pressureDeepLow:
      "{city} fölött a légnyomás a következő héten {lo} hPa-ig süllyed, {range} hPa-lal az időszakon belüli saját csúcsértéke alá. Ilyen mély esés nem érintőlegesen elhaladó, hanem nagyjából a fejünk fölött átvonuló ciklont jelent – és emiatt érkezik a szél és az eső az alábbi előrejelzésben együtt, nem pedig külön-külön.",
    pressureStrongHigh:
      "A nyomás a hét folyamán {hi} hPa-ig épül fel – ez magasnyomású gerinc, nem pedig átmeneti szép idő. Az ilyen erős anticiklonok a ciklonokat nem a hely fölött engedik át, hanem mellette terelik el, és rendszerint tovább kitartanak annál a két-három napnál, amelyre egy előrejelzés egyáltalán elkötelezheti magát. Az alábbi kilátás nyugodt szakasza ezért az, amelyre építeni lehet.",
    pressureFlat:
      "A barométer alig mozdul: egész héten {range} hPa a teljes kilengés, {lo} és {hi} hPa között. Ilyen lapos görbe azt jelenti, hogy {city} fölött egyáltalán nem vonul át front. Amit az alábbi napi sorok mutatnak, az a felmelegedés és a lehűlés helyi ciklusa változatlan levegőben, nem pedig az egyik légtömeg felváltása a másikkal.",
    airMuggy:
      "A harmatpont ezen a héten {dew} értékig emelkedik, és éppen a harmatpont dönti el, hogy a meleg kellemesnek vagy nyomasztónak érződik-e. Nagyjából tizennyolc fok fölött az izzadság már nem párolog el hatékonyan – {city} délutánjai ezért érződhetnek nehezebbnek, mint amit a hőmérséklet önmagában sejtetne, és az éjszakák ezért adnak vissza olyan keveset.",
    airDry:
      "{city} levegője száraz: a hét legszárazabb óráiban a hőmérséklet {depression} kelvinnel áll a harmatpont fölött. Ez a rés engedi el a hőt napnyugta után, így a délután és a hajnali órák közötti különbség itt nagyobb, mint amire a napi maximumok önmagukban következtetni engednének.",
    arcCooling:
      "Egészében olvasva a {days} napos kilátás lefelé hajlik: a második fele átlagosan {shift} értékkel hidegebb az elsőnél. Ez légtömegcsere, nem pedig néhány hűvös nap sorozata – és pontosan az a fajta elmozdulás, amelyet az alábbi napi sorok külön-külön elrejtenek, hiszen mindegyik alig különbözik a szomszédjától.",
    arcWarming:
      "Elejétől a végéig olvasva a {days} napos kilátás emelkedik: a második fele átlagosan {shift} értékkel melegebb az elsőnél. Az egyenként olvasott napi sorok elfedik az ilyen sodródást, mert egyik nap sem tér el nagyon az előzőtől – a két hét azonban {city} térségében érezhetően más levegőben ér véget, mint amelyben elkezdődött.",
    cloudPersistent:
      "A következő hét {closed}-a gyakorlatilag zárt égbolt alatt telik. Az ennyire tartós felhőzet nem csupán a fényt tompítja: padlót tesz az éjszakai minimum alá és plafont a délutáni maximum fölé. {city} napi hőingása ettől összeszűkül, és az alábbi előrejelzési sorok a szokásosnál közelebb kerülnek egymáshoz.",
    cloudBright:
      "A hét óráinak {clear}-a lényegében derült égbolt alatt telik el. Ez nem csak fénykérdés: mivel nincs felhő, amely megtartaná, {city} talaja napnyugta után szabadon adja le a hőjét. A derült szakaszok ezért nem egyszerűen kellemesebbé teszik a napokat, hanem kitágítják a délután és a hajnal közötti különbséget.",
    visMurky:
      "A látótávolság a héten a legrosszabb pillanatában {near} km-re szűkül, a legjobb pillanatában pedig {far} km-ig nyílik. Ez a tartomány a hét igazi története: ugyanaz a hely váltakozik a tiszta levegő és valami között, ami a nedvességet vagy a részecskéket a talaj közelében tartja – köd, pára vagy egy inverzió alatt megülő mozdulatlan levegő.",
  },
  da: {
    pressureDeepLow:
      "Lufttrykket over {city} falder i den kommende uge til {lo} hPa, {range} hPa under periodens eget højeste. Et så dybt fald betyder, at et lavtryk trækker mere eller mindre hen over stedet frem for blot at strejfe det – og netop derfor kommer vind og regn i prognosen nedenfor samtidig og ikke hver for sig.",
    pressureStrongHigh:
      "Trykket bygger sig op til {hi} hPa i løbet af ugen – en højtryksryg og ikke en forbigående pæn periode. Højtryk af den styrke leder de atlantiske lavtryk uden om et sted i stedet for hen over det, og de holder som regel længere end de to eller tre døgn, en prognose kan binde sig til; den rolige del af udsigten nedenfor er derfor den, der holder.",
    pressureFlat:
      "Barometeret rører sig næsten ikke: {range} hPa gennem hele ugen, mellem {lo} og {hi} hPa. En så flad kurve betyder, at der slet ingen front er på vej hen over {city}. Det, døgnrækkerne nedenfor viser, er den lokale vekslen mellem opvarmning og afkøling i uændret luft – ikke at én luftmasse afløser en anden.",
    airMuggy:
      "Dugpunktet stiger i denne uge til {dew}, og det er dugpunktet, der afgør, om varme føles behagelig eller trykkende. Over omkring atten grader når sveden ikke længere at fordampe effektivt – derfor kan en eftermiddag i {city} føles tungere, end temperaturen alene lader ane, og derfor giver nætterne så lidt tilbage.",
    airDry:
      "Luften over {city} er tør: når afstanden er størst, ligger temperaturen i denne uge {depression} kelvin over dugpunktet. Den afstand er det, der lader varmen slippe ud efter solnedgang, og derfor bliver forskellen mellem eftermiddagen og de små timer større her, end døgnets højeste temperaturer i sig selv ville give anledning til at vente.",
    arcCooling:
      "Læst som en helhed bøjer {days}-døgnsprognosen nedad: dens anden halvdel ligger i gennemsnit {shift} under den første. Det er et skift af luftmasse og ikke en række kølige dage – og det er præcis den slags forskydning, som de enkelte rækker nedenfor gør svær at få øje på, fordi hver række kun adskiller sig lidt fra sin nabo.",
    arcWarming:
      "Læst fra ende til anden stiger {days}-døgnsprognosen: anden halvdel ligger i gennemsnit {shift} over den første. Rækker, der læses én ad gangen, skjuler sådan en drift, for ingen enkelt dag afviger meget fra den foregående – men de to uger slutter i {city} i mærkbart anden luft, end de begyndte i.",
    cloudPersistent:
      "{closed} af den kommende uge ligger under en reelt lukket himmel. Et så vedholdende skydække dæmper mere end lyset: det lægger en bund under nattens minimum og et loft over eftermiddagens maksimum. Døgnvariationen i {city} skrumper dermed, og prognoserækkerne nedenfor rykker tættere sammen end sædvanligt.",
    cloudBright:
      "{clear} af ugens timer passerer under en i alt væsentligt klar himmel. Det handler om mere end lyset: uden skyer til at holde på den afgiver jorden i {city} sin varme frit efter solnedgang. Klare perioder øger derfor afstanden mellem eftermiddag og daggry i stedet for blot at gøre dagene rarere.",
    visMurky:
      "Sigtbarheden falder i denne uge ned til {near} km, når den er dårligst, mod {far} km, når den er bedst. Det spænd er ugens egentlige historie: det samme sted skifter mellem klar luft og noget, der holder fugt eller partikler nede ved jorden – tåge, dis eller den stillestående luft under en inversion.",
  },
  sl: {
    pressureDeepLow:
      "Zračni tlak nad krajem {city} v prihodnjem tednu pade na {lo} hPa, kar je {range} hPa pod lastnim vrhom v istem obdobju. Tako globok padec pomeni ciklon, ki gre bolj ali manj naravnost čez, in ne takega, ki kraj le oplazi – prav zato veter in dež v napovedi spodaj prideta skupaj in ne vsak zase.",
    pressureStrongHigh:
      "Tlak se med tednom dvigne na {hi} hPa – to je greben visokega zračnega tlaka, ne le mimobežno lepo vreme. Anticikloni te moči atlantske ciklone speljejo okrog kraja namesto čezenj in praviloma zdržijo dlje od dveh ali treh dni, na katere se napoved lahko zaveže; zato velja tu zaupati prav umirjenemu delu nadaljnjih obetov.",
    pressureFlat:
      "Barometer se komaj gane: {range} hPa čez ves teden, med {lo} in {hi} hPa. Tako ravna sled pomeni, da čez kraj {city} v tem času ne bo šla nobena fronta, in kar kažejo dnevne vrstice spodaj, je krajevni ritem ogrevanja in ohlajanja istega zraka – ne pa zamenjava ene zračne mase z drugo.",
    airMuggy:
      "Rosišče se ta teden povzpne na {dew}, in prav rosišče odloča, ali je toplota prijetna ali soparna. Nad približno osemnajstimi stopinjami znoj ne izhlapeva več učinkovito – zato je popoldne v kraju {city} lahko težje, kot bi kazala sama temperatura, in zato noči vrnejo tako malo.",
    airDry:
      "Zrak nad krajem {city} je suh: v najširšem trenutku tedna stoji temperatura za {depression} K nad rosiščem. Prav ta razmik pusti toploti, da po sončnem zahodu odide, zato je razlika med popoldnevom in urami pred svitom tu večja, kot bi po samih dnevnih vrhovih pričakovali.",
    arcCooling:
      "Brana v celoti, napoved za {days} dni se upogiba navzdol: njena druga polovica je v povprečju za {shift} hladnejša od prve. To je zamenjava zračne mase, ne niz hladnejših dni – in prav takšen premik posamezne vrstice spodaj le stežka pokažejo, saj se vsaka od sosednje loči komaj kaj.",
    arcWarming:
      "Brana od začetka do konca, napoved za {days} dni se vzpenja: druga polovica je v povprečju za {shift} toplejša od prve. Vrstice, brane ena za drugo, tak premik skrijejo, saj noben dan ne odstopa dosti od prejšnjega – vendar {city} to obdobje konča v občutno drugačnem zraku, kot ga začne.",
    cloudPersistent:
      "{closed} prihodnjega tedna mine pod dejansko zaprtim nebom. Tako vztrajna oblačnost ne duši le svetlobe: nočnemu minimumu podloži tla, popoldanskemu vrhu pa postavi strop. Dnevni razpon v kraju {city} se s tem stisne, vrstice napovedi spodaj pa ležijo bliže skupaj kot sicer.",
    cloudBright:
      "{clear} ur v tednu mine pod tako rekoč jasnim nebom. To ni le vprašanje svetlobe: brez oblakov, ki bi toploto zadržali, jo tla v kraju {city} po sončnem zahodu oddajo brez ovir. Jasni odseki zato povečajo razmik med popoldnevom in svitom, namesto da bi dneve zgolj polepšali.",
    visMurky:
      "Vidljivost se ta teden v najslabšem trenutku zmanjša na {near} km, nasproti {far} km v najboljšem. Prav ta razpon je resnična zgodba tedna: isti kraj se izmenično znajde v čistem zraku in v nečem, kar tik nad tlemi zadržuje vlago ali delce – v megli, motnem ozračju ali mirnem zraku pod inverzijo.",
  },
  lt: {
    pressureDeepLow:
      "Artimiausią savaitę barometras virš miesto {city} nukrinta iki {lo} hPa – {range} hPa žemiau paties laikotarpio viršūnės. Toks gilus kritimas reiškia ciklono centrą, praeinantį daugmaž tiesiai virš galvos, o ne prašliaužiantį pro šalį; būtent todėl vėjas ir lietus žemiau pateiktoje prognozėje ateina kartu, o ne vienas po kito.",
    pressureStrongHigh:
      "Per savaitę slėgis pakyla iki {hi} hPa – tai anticiklono ketera, o ne trumpas pragiedrėjimas. Tokio stiprumo anticiklonai atlantinius ciklonus apveda aplink vietovę, o ne perleidžia per ją, ir paprastai išsilaiko ilgiau nei dvi tris dienas, kurioms prognozė apskritai gali prisiimti atsakomybę; todėl ramioji žemiau pateiktos perspektyvos dalis ir yra ta, kuria verta pasikliauti.",
    pressureFlat:
      "Barometras beveik nejuda: {range} hPa per visą savaitę, tarp {lo} ir {hi} hPa. Tokia plokščia kreivė reiškia, kad virš miesto {city} nepereis nė vienas frontas, o tai, ką rodo dienų eilutės žemiau, yra vietinis šilimo ir vėsimo ciklas nepakitusiame ore, o ne vienos oro masės pakeitimas kita.",
    airMuggy:
      "Rasos taškas šią savaitę pakyla iki {dew}, o būtent rasos taškas lemia, ar šiluma bus maloni, ar slegianti. Virš maždaug aštuoniolikos laipsnių prakaitas nebespėja veiksmingai garuoti – todėl popietė mieste {city} gali atrodyti sunkesnė, nei rodytų vien temperatūra, ir todėl naktys taip mažai teatiduoda.",
    airDry:
      "Oras mieste {city} sausas: didžiausias šios savaitės atotrūkis tarp oro temperatūros ir rasos taško siekia {depression} kelvinų. Būtent tas atotrūkis ir leidžia šilumai išeiti po saulėlydžio, todėl skirtumas tarp popietės ir nakties gilumos čia didesnis, nei leistų tikėtis vien dienos maksimumai.",
    arcCooling:
      "Skaitant kaip visumą, {days} dienų prognozė krypsta žemyn: antroji jos pusė vidutiniškai {shift} vėsesnė už pirmąją. Tai oro masės pasikeitimas, o ne kelios vėsesnės dienos iš eilės, ir kaip tik tokį poslinkį atskiros eilutės žemiau padaro sunkiai pastebimą, nes kiekviena nuo kaimyninės skiriasi vos vos.",
    arcWarming:
      "Skaitant nuo pradžios iki galo, {days} dienų prognozė kyla: antroji pusė vidutiniškai {shift} šiltesnė už pirmąją. Šešiolika po vieną skaitomų eilučių tokį dreifą paslepia, nes nė viena diena smarkiai nenutolsta nuo ankstesnės – tačiau dvi savaitės mieste {city} baigiasi pastebimai kitokiame ore, nei prasidėjo.",
    cloudPersistent:
      "{closed} artimiausios savaitės praeina po faktiškai uždaru dangumi. Toks pastovus debesuotumas ne tik pritemdo šviesą: jis pakiša grindis po nakties minimumu ir uždeda lubas ant popietės maksimumo, tad paros amplitudė mieste {city} susitraukia, o prognozės eilutės žemiau susiglaudžia arčiau viena kitos nei įprastai.",
    cloudBright:
      "{clear} savaitės valandų praeina po iš esmės giedru dangumi. Tai svarbu ne vien dėl šviesos: neturėdama debesų, kurie ją sulaikytų, žemė mieste {city} po saulėlydžio šilumą atiduoda laisvai. Todėl giedri tarpsniai ne tiek padaro dienas malonesnes, kiek išplečia atotrūkį tarp popietės ir aušros.",
    visMurky:
      "Blogiausiu metu matomumas šią savaitę susitraukia iki {near} km, o geriausiu siekia {far} km. Būtent šis skirtumas ir yra tikroji savaitės istorija: toje pačioje vietoje kaitaliojasi tai skaidrus oras, tai kažkas, kas laiko drėgmę ar daleles prie pat žemės – rūkas, migla arba ramus oras po inversijos sluoksniu.",
  },
  fa: {
    pressureDeepLow:
      "فشار هوا بر فراز {city} در هفتهٔ پیش رو تا {lo} hPa پایین می‌آید، یعنی {range} hPa کمتر از بیشینهٔ خودش در همین بازه. افتی به این ژرفا یعنی مرکز یک کم‌فشار کمابیش از بالای سر می‌گذرد و تنها از کنار رد نمی‌شود — و همین است که باد و باران در پیش‌بینی زیر با هم می‌رسند، نه یکی پس از دیگری.",
    pressureStrongHigh:
      "فشار در طول هفته تا {hi} hPa بالا می‌رود — این یک زبانهٔ پرفشار است، نه یک گشایش گذرا. پرفشارهایی به این نیرومندی، کم‌فشارهای اطلس را به دور یک مکان می‌گردانند و از فراز آن عبور نمی‌دهند، و معمولاً بیش از آن دو سه روزی دوام می‌آورند که یک پیش‌بینی می‌تواند به آن تعهد بدهد؛ پس بخش آرام چشم‌انداز زیر همان بخشی است که می‌توان به آن تکیه کرد.",
    pressureFlat:
      "فشارسنج تقریباً تکان نمی‌خورد: {range} hPa در تمام هفته، میان {lo} و {hi} hPa. چنین ردّ صافی یعنی قرار نیست هیچ جبهه‌ای از {city} بگذرد، و آنچه ردیف‌های روزانهٔ زیر نشان می‌دهند چرخهٔ محلی گرم و سرد شدن در هوایی دست‌نخورده است، نه جایگزینی یک تودهٔ هوا با تودهٔ دیگر.",
    airMuggy:
      "نقطهٔ شبنم این هفته تا {dew} بالا می‌رود، و نقطهٔ شبنم همان عددی است که تعیین می‌کند گرما دلپذیر باشد یا خفه‌کننده. بالاتر از حدود هجده درجه، عرق دیگر به‌درستی تبخیر نمی‌شود — و به همین دلیل است که بعدازظهر در {city} می‌تواند سنگین‌تر از آنچه دما به‌تنهایی نشان می‌دهد حس شود، و شب‌ها این‌قدر کم پس می‌دهند.",
    airDry:
      "هوای {city} خشک است: در بازترین حالت این هفته، دما {depression} کلوین بالاتر از نقطهٔ شبنم می‌ایستد. همین فاصله است که می‌گذارد گرما پس از غروب بیرون برود؛ از این‌رو تفاوت میان بعدازظهر و دل شب اینجا بزرگ‌تر از آن است که بیشینه‌های روزانه به‌تنهایی انتظارش را برانگیزند.",
    arcCooling:
      "اگر پیش‌بینی {days} روزه را یکپارچه بخوانید، رو به پایین خم می‌شود: نیمهٔ دوم آن به‌طور میانگین {shift} سردتر از نیمهٔ نخست است. این تعویض تودهٔ هوا است، نه چند روز خنک پشت سر هم، و درست همان جابه‌جایی‌ای است که ردیف‌های تک‌تک زیر دیدنش را دشوار می‌کنند، چون هر ردیف تنها اندکی با همسایه‌اش فرق دارد.",
    arcWarming:
      "پیش‌بینی {days} روزه را که سر تا ته بخوانید، بالا می‌رود: نیمهٔ دوم به‌طور میانگین {shift} گرم‌تر از نیمهٔ نخست است. شانزده ردیف که یکی‌یکی خوانده شوند چنین رانشی را پنهان می‌کنند، چون هیچ روزی از روز پیش از خود فاصلهٔ زیادی نمی‌گیرد — اما این دو هفته در {city} در هوایی به‌روشنی متفاوت با هوای آغازش به پایان می‌رسد.",
    cloudPersistent:
      "{closed} از هفتهٔ پیش رو زیر آسمانی عملاً بسته می‌گذرد. ابری به این پایداری تنها نور را کم نمی‌کند: کفی زیر کمینهٔ شبانه می‌گذارد و سقفی بر بیشینهٔ بعدازظهر، پس دامنهٔ شبانه‌روزی در {city} جمع می‌شود و ردیف‌های پیش‌بینی زیر از معمول به هم نزدیک‌تر می‌نشینند.",
    cloudBright:
      "{clear} از ساعت‌های هفته زیر آسمانی می‌گذرد که در عمل صاف است. اهمیتش فراتر از روشنایی است: بدون ابری که گرما را نگه دارد، زمین در {city} پس از غروب گرمای خود را آزادانه از دست می‌دهد؛ پس دوره‌های صاف فاصلهٔ میان بعدازظهر و سپیده‌دم را بازتر می‌کنند، نه اینکه صرفاً روزها را دلپذیرتر کنند.",
    visMurky:
      "دید در بدترین حالت این هفته تا {near} km تنگ می‌شود، در برابر {far} km در بهترین حالت. همین دامنه، داستان واقعی هفته است: یک جای واحد که میان هوای شفاف و چیزی که رطوبت یا ذرات را نزدیک زمین نگه می‌دارد در نوسان است — مه، غبار یا هوای ساکن زیر وارونگی دما.",
  },
  ja: {
    pressureDeepLow:
      "{city}上空の気圧は、この先一週間で{lo} hPaまで下がります。同じ期間の最高値より{range} hPa低い値です。これだけ深い下がり方は、低気圧が縁をかすめて通り過ぎるのではなく、中心がほぼ真上を通っていくことを意味します。気圧の傾きが最も急になるのも、上昇流が集まるのも中心のそばです。下の予報で風と雨が別々にではなく一緒にやって来るのは、そのためです。",
    pressureStrongHigh:
      "気圧は今週{hi} hPaまで高まります。一時的な晴れ間ではなく、腰を据えた高気圧の尾根です。この強さの高気圧は、近づく低気圧をその土地の上に通さず、周囲へ回り込ませます。しかも、予報が確かなことを言える二、三日よりも長く居座るのがふつうです。下の見通しのうち、穏やかに落ち着いた部分こそ信頼できる部分だということになります。",
    pressureFlat:
      "気圧計はほとんど動きません。一週間を通しての振れ幅は{range} hPa、{lo}から{hi} hPaのあいだに収まります。これほど平らな推移は、{city}を横切る前線がこの期間に一つも見込まれていないということです。下の日ごとの行が示しているのは、空気の入れ替わりではなく、居座ったままの同じ空気が昼に暖まり夜に冷える、この土地の一日の周期です。",
    airMuggy:
      "今週は露点が{dew}まで上がります。暑さが心地よく感じられるか、それとも重苦しく感じられるかを決めているのは、相対湿度の数字ではなく露点のほうです。露点がおよそ18度を超えると、汗が効率よく蒸発しなくなり、体が熱を逃がす主な通り道が狭くなります。{city}の午後が気温の数字以上に重く感じられるのも、夜になってもなかなか楽にならないのも、そのためです。",
    airDry:
      "{city}の空気は乾いています。今週いちばん開くときには、気温が露点を{depression}度上回ります。空気中の水蒸気が少ないため、地面から出ていく熱を引き止めるものがありません。この開きこそが、日没後に熱が空へ抜けていく通り道です。だからこの土地では、午後と未明の差が、日ごとの最高気温だけを眺めて思い描くよりも大きく開きます。",
    arcCooling:
      "{days}日間の予報を全体として見ると、線は下へ向かっています。後半の平均は前半より{shift}低くなります。これは涼しい日がたまたま続くのではなく、空気そのものが入れ替わる動きです。下の日ごとの行を一行ずつ読んでも、この傾きは見えてきません。隣り合う日どうしの差が、どれもごくわずかだからです。前半と後半を並べて平均をとってはじめて、傾きは数字になって現れます。",
    arcWarming:
      "{days}日間の予報を頭から終わりまで通して読むと、線は上を向いています。後半の平均は前半より{shift}高くなります。一行ずつ読んでいては、この動きは見えません。前の日と大きく違う日は一日もないからです——それでも{city}の二週間は、始まったときとは明らかに違う空気の中で終わります。",
    cloudPersistent:
      "この先一週間のうち{closed}は、事実上すきまのない曇り空の下にあります。これほど続く雲は、光を弱めるだけではありません。昼は日ざしをさえぎり、夜は地面から逃げようとする熱を押し返すため、夜間の最低気温には床を、午後の最高気温には天井を与えます。{city}の一日の気温差はそのぶん縮み、下の予報の各行も、ふだんより互いに近い値で並ぶことになります。",
    cloudBright:
      "今週の時間のうち{clear}は、ほぼ雲のない空の下を過ぎていきます。これは明るさだけの話ではありません。熱を閉じ込める雲がないため、{city}の地面は日没後に、昼のあいだ蓄えた熱を惜しみなく空へ手放します。晴れた時間帯は、日中を過ごしやすくするというより、午後と夜明けの気温差を広げる方向に働きます。同じ晴天が、昼と夜とでは逆向きに効くわけです。",
    visMurky:
      "視程は今週、最も良いときの{far} kmに対し、最も悪いときには{near} kmまで狭まります。この幅こそが今週の実際の姿です。同じ場所が、澄んだ空気と、水分や粒子を地面近くに抱え込んだ空気とのあいだを行き来します——霧や靄、あるいは逆転層の下によどんだ空気です。視程を決めているのは天気の種類よりも、地面近くの空気がどれだけ入れ替わっているかのほうです。",
  },
  zh: {
    pressureDeepLow:
      "未来一周，{city}上空的气压将降到 {lo} 百帕，比同一时段自身的最高值低 {range} 百帕。跌幅这么深，说明这不是低压外围擦着边缘掠过，而是低压中心大致从头顶正上方推过。气压梯度最陡的地带和辐合上升区都集中在中心附近，两者几乎同时抵达，所以下面预报里的风和雨才会一起到来，而不是先后分开出现。",
    pressureStrongHigh:
      "本周气压一路升到 {hi} 百帕——这是一道站得住的高压脊，而不是一段偶然的好天气。这种强度的高压会把过路的低气压从头顶引开，逼它们绕着走；脊内下沉的气流又不断压制云的发展。它还比预报真正能说准的那两三天更持久，常常一连数日都不见松动，所以下面这份展望里安定的那一段，才是最值得信赖的一段。",
    pressureFlat:
      "气压计几乎不动：整整一周的起伏只有 {range} 百帕，落在 {lo} 到 {hi} 百帕之间。这样平直的曲线意味着这段时间里没有任何锋面会经过{city}，也就没有一团空气被另一团顶替。下面逐日的那几行所呈现的，是同一团空气在原地一次次白天受热、夜间失热的本地节律，而不是天气系统的更替；日与日之间的差别，主要来自太阳而不是来自远方。",
    airMuggy:
      "本周露点升到 {dew}。决定这份暖热是舒服还是憋闷的，是露点，而不是相对湿度的读数。露点是空气冷却到饱和时的温度，也是空气里水汽含量的直接量度；一旦越过十八度上下，空气里的水汽已经足够多，汗液不再能有效蒸发，人体最主要的散热通道就此变窄——{city}的下午之所以比气温读数本身显得更沉重，夜里之所以退不下去多少，都出在这里。",
    airDry:
      "{city}的空气偏干：本周差距最大的时候，气温高出露点 {depression} 度。这道温度露点差就是热量在日落之后的出口——空气里的水汽少，地面的长波辐射几乎不受阻挡地散向天空，没有什么把它拦回来。所以这里下午与凌晨之间的落差，比只看每天的最高气温所能预料的更大：真正把昼夜两头拉开的是这份干燥，而不是白天的热度。",
    arcCooling:
      "把 {days} 天的预报当成一条曲线来看，它是往下走的：后半段的平均值比前半段低 {shift}。这不是碰巧连着几个凉快的日子，而是一次气团的更换：控制这里的空气本身换了一个，来处不同，带来的温度自然也不同。逐行去读下面的表格，几乎看不出这样的转折，因为相邻两天之间的差别都很小，真正的变化只有把前后两半放在一起比较时才显出来。",
    arcWarming:
      "从头读到尾，{days} 天的预报是往上抬的：后半段的平均值比前半段高 {shift}。逐日的数据一行一行地看，会把这样缓慢的抬升藏起来，因为没有哪一天和前一天相差很多——但这半个月结束时，{city}所处的已经是与开始时明显不同的空气。这样的抬升多半来自控制这里的气团换了一个，而不是同一团空气自己一点点变暖。",
    cloudPersistent:
      "未来一周有 {closed} 的时间处在几乎完全封闭的云幕之下。这样持续的云层不只是把光线压暗：云既挡住白天照到地面的阳光，也拦下夜里向外散失的长波辐射，于是它给夜间最低气温垫上一层底，又给午后最高气温盖上一个顶。{city}的昼夜温差因此被压缩，下面几行预报的数值也比平时更挤在一起：夜里不像该有的那样冷，白天也热不上去。",
    cloudBright:
      "本周有 {clear} 的时段是在基本无云的天空下度过的。这件事的意义不止于光线：没有云层把热量拦回来，{city}的地面在日落之后可以毫无阻碍地把白天积下的热量辐射回天空，夜里于是凉得更透。所以晴朗时段与其说是让白天更舒服，不如说是把午后与黎明之间的差距拉得更开，这一点在下面几行的昼夜温差上看得最清楚。",
    visMurky:
      "本周能见度最差时收窄到 {near} 公里，最好时则有 {far} 公里。真正值得一说的是这个跨度：同一个地点在通透的空气和另一种把水汽或颗粒物压在近地面的空气之间来回切换——可能是雾，可能是霾，也可能是逆温层下那层不流动的空气。决定它的与其说是天气类型，不如说是近地面的空气究竟有没有被翻动：风一起、混合一开始，能见度也就回来了。",
  },
  ko: {
    pressureDeepLow:
      "{city} 상공의 기압은 다음 한 주 사이 {lo} hPa까지 내려갑니다. 같은 기간에 기록하는 최고값보다 {range} hPa 낮은 값입니다. 이만큼 깊게 떨어진다는 것은 저기압이 가장자리를 스치고 지나가는 것이 아니라 중심이 거의 머리 위를 통과한다는 뜻입니다. 기압 경도가 가장 가파른 곳도, 상승 기류가 모이는 곳도 모두 중심 부근입니다. 아래 예보에서 바람과 비가 따로따로가 아니라 함께 몰려오는 이유가 여기에 있습니다.",
    pressureStrongHigh:
      "기압은 이번 주에 {hi} hPa까지 올라섭니다. 잠깐 지나가는 좋은 날씨가 아니라 자리를 잡고 버티는 고기압 마루입니다. 이 정도로 강한 고기압은 저기압을 머리 위로 지나가게 두지 않고 주위로 돌려보내고, 마루 안에서 가라앉는 공기는 구름이 자라는 것을 계속 눌러 둡니다. 게다가 예보가 확실하게 말할 수 있는 이삼일보다 오래 남아 있는 편입니다. 그래서 아래 전망에서 잔잔하게 이어지는 구간이 가장 믿을 만한 구간입니다.",
    pressureFlat:
      "기압계가 거의 움직이지 않습니다. 한 주 전체를 통틀어 변동 폭이 {range} hPa에 그치고, {lo}에서 {hi} hPa 사이에 머뭅니다. 이렇게 평평한 곡선은 {city} 위를 지나갈 전선이 이 기간에 하나도 없다는 뜻입니다. 아래 일별 표가 보여 주는 것은 기단이 통째로 바뀌는 과정이 아니라, 그대로 남아 있는 같은 공기가 낮에 데워지고 밤에 식는 이곳의 하루 주기입니다.",
    airMuggy:
      "이번 주 이슬점이 {dew}까지 올라갑니다. 더위가 기분 좋게 느껴질지 답답하게 느껴질지를 가르는 값은 상대습도가 아니라 이슬점입니다. 이슬점이 18도 안팎을 넘어서면 땀이 제대로 증발하지 못해, 몸이 열을 내보내는 주된 통로가 좁아집니다. {city}의 오후가 기온이 알려 주는 것보다 무겁게 느껴지고, 밤이 되어도 좀처럼 풀리지 않는 이유가 여기에 있습니다.",
    airDry:
      "{city}의 공기는 건조합니다. 이번 주 가장 크게 벌어질 때 기온이 이슬점보다 {depression}도 높습니다. 공기 중 수증기가 적어 지면에서 빠져나가는 열을 붙잡아 둘 것이 없고, 이 간격이 해가 진 뒤 열을 하늘로 내보내는 통로가 됩니다. 그래서 오후와 새벽 사이의 차이가 이곳에서는 낮 최고기온만 늘어놓고 짐작하는 것보다 크게 벌어집니다.",
    arcCooling:
      "{days}일 예보를 한 덩어리로 놓고 보면 곡선이 아래로 기웁니다. 뒤쪽 절반의 평균이 앞쪽 절반보다 {shift} 낮습니다. 이것은 서늘한 날이 며칠 이어지는 것이 아니라 기단 자체가 바뀌는 일입니다. 아래 표를 한 줄씩 읽어서는 이런 흐름이 잘 보이지 않습니다. 이웃한 날끼리의 차이가 저마다 아주 작기 때문입니다.",
    arcWarming:
      "{days}일 예보를 처음부터 끝까지 이어서 읽으면 곡선이 올라갑니다. 뒤쪽 절반의 평균이 앞쪽 절반보다 {shift} 높습니다. 한 줄씩 따로 읽으면 이런 흐름은 가려집니다. 바로 앞의 날과 크게 다른 날이 하나도 없기 때문입니다 — 그래도 {city}의 2주는 시작할 때와 눈에 띄게 다른 공기 속에서 끝납니다.",
    cloudPersistent:
      "다가오는 한 주 가운데 {closed}에 해당하는 시간이 사실상 빈틈없이 닫힌 하늘 아래에 놓입니다. 이렇게 오래가는 구름은 빛을 어둡게 하는 데서 그치지 않습니다. 낮에는 햇빛을 가리고 밤에는 지면에서 빠져나가려는 열을 되돌려 보내, 밤 최저기온에는 바닥을, 오후 최고기온에는 천장을 놓습니다. 그래서 {city}의 일교차가 좁아지고, 아래 예보의 각 줄도 평소보다 서로 가까운 값으로 늘어섭니다.",
    cloudBright:
      "이번 주 가운데 {clear}에 해당하는 시간이 사실상 구름 없는 하늘 아래로 지나갑니다. 이는 밝기만의 문제가 아닙니다. 열을 붙잡아 둘 구름이 없으니 {city}의 지면은 해가 진 뒤 낮 동안 쌓인 열을 거침없이 하늘로 내놓습니다. 맑은 구간은 낮을 쾌적하게 만드는 데서 그치지 않고, 오후와 새벽 사이의 간격을 넓히는 쪽으로 작용합니다.",
    visMurky:
      "시정은 이번 주 가장 좋을 때 {far} km, 가장 나쁠 때는 {near} km까지 좁아집니다. 정작 눈여겨볼 것은 이 격차입니다. 같은 자리가 맑은 공기와 물기나 입자를 지면 가까이 붙들고 있는 공기 사이를 오갑니다 — 안개나 연무, 또는 역전층 아래 갇혀 움직이지 않는 공기입니다. 시정을 가르는 것은 날씨의 종류라기보다 지면 가까운 공기가 얼마나 뒤섞이고 있느냐입니다.",
  },
  vi: {
    pressureDeepLow:
      "Tuần tới khí áp trên {city} tụt xuống {lo} hPa, thấp hơn {range} hPa so với chính mức cao nhất của nó trong kỳ. Một cú tụt sâu đến vậy nghĩa là tâm áp thấp đi gần như ngay trên đầu chứ không chỉ sượt qua rìa — và đó là lý do gió và mưa trong bản dự báo bên dưới ập đến cùng lúc thay vì lần lượt.",
    pressureStrongHigh:
      "Khí áp dâng lên {hi} hPa trong tuần — đây là một lưỡi áp cao chứ không phải một quãng đẹp trời thoáng qua. Áp cao mạnh đến mức ấy sẽ lái các áp thấp Đại Tây Dương vòng quanh một nơi thay vì cho chúng đi ngang qua, và thường trụ lâu hơn hai ba ngày mà một bản dự báo dám cam kết; vì thế phần ổn định của triển vọng bên dưới mới là phần đáng tin.",
    pressureFlat:
      "Khí áp gần như đứng yên: {range} hPa trong suốt cả tuần, giữa {lo} và {hi} hPa. Một vệt phẳng như vậy nghĩa là sẽ không có front thời tiết nào băng qua {city}, và những gì các hàng ngày bên dưới cho thấy chỉ là nhịp nóng lên rồi nguội đi tại chỗ trong một khối khí không đổi, chứ không phải khối khí này thay cho khối khí khác.",
    airMuggy:
      "Điểm sương tuần này leo lên {dew}, và điểm sương mới là con số quyết định hơi ấm dễ chịu hay ngột ngạt. Trên khoảng mười tám độ, mồ hôi không còn bay hơi hiệu quả nữa — đó là lý do một buổi chiều ở {city} có thể nặng nề hơn những gì riêng nhiệt độ gợi ý, và là lý do đêm trả lại rất ít.",
    airDry:
      "Không khí trên {city} khô: ở lúc chênh nhiều nhất trong tuần, nhiệt độ đứng cao hơn điểm sương {depression} kelvin. Chính khoảng chênh ấy cho phép nhiệt thoát đi sau hoàng hôn, nên chênh lệch giữa buổi chiều và lúc đêm khuya ở đây lớn hơn những gì riêng các mức cực đại ban ngày khiến ta trông đợi.",
    arcCooling:
      "Đọc như một tổng thể, bản dự báo {days} ngày uốn xuống: nửa sau trung bình lạnh hơn nửa đầu {shift}. Đó là một đợt thay khối khí chứ không phải vài ngày mát nối nhau, và đúng là kiểu dịch chuyển mà từng hàng riêng lẻ bên dưới làm cho khó thấy, bởi hàng nào cũng chỉ khác hàng kề bên rất ít.",
    arcWarming:
      "Đọc từ đầu đến cuối, bản dự báo {days} ngày đi lên: nửa sau trung bình ấm hơn nửa đầu {shift}. Mười sáu hàng đọc lần lượt sẽ giấu mất một xu thế trôi như thế, vì không ngày nào lệch nhiều so với ngày trước nó — nhưng hai tuần ở {city} kết thúc trong một khối khí khác hẳn khối khí lúc nó bắt đầu.",
    cloudPersistent:
      "{closed} tuần tới nằm dưới một bầu trời gần như khép kín. Mây dai dẳng đến vậy không chỉ làm mờ ánh sáng: nó đặt một cái sàn dưới mức thấp nhất ban đêm và một cái trần trên mức cao nhất buổi chiều, nên biên độ ngày đêm ở {city} co lại và các hàng dự báo bên dưới nằm sát nhau hơn thường lệ.",
    cloudBright:
      "{clear} số giờ trong tuần trôi qua dưới một bầu trời về cơ bản là quang. Điều đó quan trọng hơn chuyện ánh sáng: không có mây giữ lại, mặt đất ở {city} nhả nhiệt tự do sau hoàng hôn, nên những quãng quang mây nới rộng khoảng cách giữa buổi chiều và rạng sáng chứ không chỉ khiến ngày dễ chịu hơn.",
    visMurky:
      "Tầm nhìn lúc tệ nhất tuần này khép lại còn {near} km, so với {far} km lúc tốt nhất. Chính biên độ đó mới là câu chuyện thật của tuần: cùng một nơi luân phiên giữa không khí trong và một thứ giữ hơi ẩm hoặc hạt bụi sát mặt đất — sương mù, mù khô, hay lớp không khí lặng dưới nghịch nhiệt.",
  },
};
