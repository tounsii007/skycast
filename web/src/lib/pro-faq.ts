// Professional FAQ for the /pro board — explains the specialist metrics (flight
// category, CAPE, ET₀, VPD, fire risk, the garden verdicts and the data source)
// in plain language. Kept OUT of the i18n-coverage gate on purpose: the answers
// are long-form editorial prose translated natively per language and filled in
// batches, with a graceful English fallback for any locale not yet covered
// (proFaq()). A dedicated equal-length test guards parity once all 35 are in.

export interface ProFaqItem {
  q: string;
  a: string;
}

/** Per-locale FAQ. English is the canonical set; other locales mirror its order
 *  and length. Languages are added in batches — missing ones fall back to en. */
export const PRO_FAQ: Record<string, ProFaqItem[]> = {
  en: [
    { q: "What do the flight categories VFR, MVFR, IFR and LIFR mean?", a: "They classify flying conditions from the estimated cloud ceiling and visibility: VFR is clear, MVFR is marginal, IFR requires instruments and LIFR is the most restrictive. The board always shows the more limiting of the two." },
    { q: "What does the storm risk (CAPE) indicate?", a: "CAPE — convective available potential energy, in joules per kilogram — measures how unstable the atmosphere is. Higher values mean more fuel for thunderstorms, and the risk tier is tempered by the rain probability so dry instability is not overstated." },
    { q: "What is ET₀ (reference evapotranspiration)?", a: "ET₀ estimates how many millimetres of water a reference grass surface loses to evaporation and plant transpiration per day. It is the standard yardstick for irrigation planning: compare it with rainfall to see the daily water balance." },
    { q: "What does the vapour pressure deficit (VPD) tell me?", a: "VPD, in kilopascals, is the gap between how much moisture the air could hold and how much it actually holds. An optimal band (roughly 0.8–1.2 kPa) keeps plants transpiring steadily; too low invites fungal disease, too high causes heat stress." },
    { q: "How is the fire-weather risk calculated?", a: "It combines temperature, low humidity and wind into a 0–100 score, raised further after dry spells. It is a general guide to how readily vegetation could ignite and spread fire — not an official fire-danger rating from your local authority." },
    { q: "How are the garden recommendations derived?", a: "The watering, sowing, mowing and fungal-risk verdicts combine root-zone soil moisture and 6 cm soil temperature with rainfall, evapotranspiration and humidity — for example, sowing turns favourable once the soil warms past about 8 °C with no frost ahead." },
    { q: "Where does the data come from and how often is it updated?", a: "The board is computed from numerical weather-model data via Open-Meteo and refreshes automatically. Each value reflects the latest available model run for your exact location, and a badge shows how long ago it was last updated." },
  ],
  de: [
    { q: "Was bedeuten die Flugkategorien VFR, MVFR, IFR und LIFR?", a: "Sie klassifizieren die Flugbedingungen aus geschätzter Wolkenuntergrenze und Sicht: VFR ist frei, MVFR grenzwertig, IFR erfordert Instrumente und LIFR ist am stärksten eingeschränkt. Angezeigt wird stets der einschränkendere der beiden Werte." },
    { q: "Was sagt das Gewitterrisiko (CAPE) aus?", a: "CAPE – konvektiv verfügbare potenzielle Energie in Joule pro Kilogramm – misst, wie labil die Atmosphäre ist. Höhere Werte bedeuten mehr Energie für Gewitter; die Risikostufe wird durch die Regenwahrscheinlichkeit gedämpft, damit trockene Labilität nicht überzeichnet wird." },
    { q: "Was ist ET₀ (Referenz-Verdunstung)?", a: "ET₀ schätzt, wie viele Millimeter Wasser eine Referenz-Grasfläche pro Tag durch Verdunstung und Transpiration verliert. Es ist die Standardgröße der Bewässerungsplanung: Der Vergleich mit dem Niederschlag zeigt die tägliche Wasserbilanz." },
    { q: "Was bedeutet das Dampfdruckdefizit (VPD)?", a: "VPD in Kilopascal ist die Differenz zwischen der maximal möglichen und der tatsächlichen Luftfeuchte. Ein optimaler Bereich (etwa 0,8–1,2 kPa) hält Pflanzen gleichmäßig in Transpiration; zu niedrig begünstigt Pilzkrankheiten, zu hoch verursacht Hitzestress." },
    { q: "Wie wird die Waldbrandgefahr berechnet?", a: "Sie verbindet Temperatur, niedrige Luftfeuchte und Wind zu einem Wert von 0–100, der nach Trockenperioden zusätzlich steigt. Sie ist ein allgemeiner Anhaltspunkt für die Entzündbarkeit der Vegetation – keine amtliche Waldbrandwarnung deiner Behörde." },
    { q: "Wie entstehen die Garten-Empfehlungen?", a: "Die Hinweise zu Gießen, Aussaat, Mähen und Pilzrisiko verbinden Bodenfeuchte im Wurzelraum und Bodentemperatur in 6 cm mit Niederschlag, Verdunstung und Luftfeuchte – die Aussaat wird etwa günstig, sobald der Boden über rund 8 °C erwärmt ist und kein Frost droht." },
    { q: "Woher stammen die Daten und wie oft werden sie aktualisiert?", a: "Das Board wird aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisiert sich automatisch. Jeder Wert spiegelt den neuesten verfügbaren Modelllauf für deinen genauen Ort wider; ein Hinweis zeigt, wie lange die letzte Aktualisierung her ist." },
  ],
  fr: [
    { q: "Que signifient les catégories de vol VFR, MVFR, IFR et LIFR\u00a0?", a: "Elles classent les conditions de vol selon le plafond nuageux estimé et la visibilité\u00a0: VFR est dégagé, MVFR marginal, IFR exige les instruments et LIFR est le plus restrictif. Le tableau affiche toujours la plus contraignante des deux." },
    { q: "Qu'indique le risque d'orage (CAPE)\u00a0?", a: "La CAPE — énergie potentielle de convection disponible, en joules par kilogramme — mesure l'instabilité de l'atmosphère. Des valeurs élevées signifient plus d'énergie pour les orages\u00a0; le niveau est modéré par la probabilité de pluie afin de ne pas surestimer une instabilité sèche." },
    { q: "Qu'est-ce que l'ET₀ (évapotranspiration de référence)\u00a0?", a: "L'ET₀ estime le nombre de millimètres d'eau qu'une surface de gazon de référence perd par évaporation et transpiration chaque jour. C'est la mesure standard pour planifier l'arrosage\u00a0: comparez-la à la pluie pour voir le bilan hydrique quotidien." },
    { q: "Que signifie le déficit de pression de vapeur (VPD)\u00a0?", a: "Le VPD, en kilopascals, est l'écart entre l'humidité que l'air pourrait contenir et celle qu'il contient réellement. Une plage optimale (environ 0,8–1,2 kPa) maintient une transpiration régulière\u00a0; trop bas favorise les maladies fongiques, trop haut provoque un stress thermique." },
    { q: "Comment le risque d'incendie est-il calculé\u00a0?", a: "Il combine température, faible humidité et vent en un score de 0 à 100, majoré après les périodes sèches. C'est un repère général de l'inflammabilité de la végétation — pas un indice officiel de danger d'incendie de votre autorité locale." },
    { q: "Comment sont établies les recommandations de jardinage\u00a0?", a: "Les conseils d'arrosage, de semis, de tonte et de risque fongique combinent l'humidité du sol dans la zone racinaire et la température du sol à 6 cm avec la pluie, l'évapotranspiration et l'humidité — le semis devient favorable dès que le sol dépasse environ 8 °C sans gel à venir." },
    { q: "D'où proviennent les données et à quelle fréquence sont-elles mises à jour\u00a0?", a: "Le tableau est calculé à partir de données de modèles météo numériques via Open-Meteo et se met à jour automatiquement. Chaque valeur reflète la dernière sortie de modèle disponible pour votre lieu précis, et une étiquette indique l'ancienneté de la mise à jour." },
  ],
  es: [
    { q: "¿Qué significan las categorías de vuelo VFR, MVFR, IFR y LIFR?", a: "Clasifican las condiciones de vuelo según el techo de nubes estimado y la visibilidad: VFR es despejado, MVFR marginal, IFR exige instrumentos y LIFR es el más restrictivo. El panel muestra siempre la más limitante de las dos." },
    { q: "¿Qué indica el riesgo de tormenta (CAPE)?", a: "El CAPE — energía potencial convectiva disponible, en julios por kilogramo — mide la inestabilidad de la atmósfera. Valores altos implican más energía para tormentas; el nivel se atenúa con la probabilidad de lluvia para no exagerar una inestabilidad seca." },
    { q: "¿Qué es la ET₀ (evapotranspiración de referencia)?", a: "La ET₀ estima cuántos milímetros de agua pierde al día una superficie de césped de referencia por evaporación y transpiración. Es la medida estándar para planificar el riego: compárala con la lluvia para ver el balance hídrico diario." },
    { q: "¿Qué indica el déficit de presión de vapor (VPD)?", a: "El VPD, en kilopascales, es la diferencia entre la humedad que el aire podría contener y la que contiene. Un rango óptimo (unos 0,8–1,2 kPa) mantiene la transpiración; demasiado bajo favorece hongos, demasiado alto provoca estrés térmico." },
    { q: "¿Cómo se calcula el riesgo de incendio?", a: "Combina temperatura, baja humedad y viento en una puntuación de 0 a 100, que aumenta tras periodos secos. Es una orientación general sobre la inflamabilidad de la vegetación, no un índice oficial de peligro de incendio de tu autoridad local." },
    { q: "¿Cómo se obtienen las recomendaciones de jardinería?", a: "Los avisos de riego, siembra, siega y riesgo de hongos combinan la humedad del suelo en la zona radicular y la temperatura del suelo a 6 cm con la lluvia, la evapotranspiración y la humedad — sembrar resulta favorable cuando el suelo supera unos 8 °C sin heladas a la vista." },
    { q: "¿De dónde proceden los datos y con qué frecuencia se actualizan?", a: "El panel se calcula a partir de datos de modelos meteorológicos numéricos vía Open-Meteo y se actualiza automáticamente. Cada valor refleja la última pasada de modelo disponible para tu ubicación exacta, y una etiqueta indica cuándo se actualizó por última vez." },
  ],
  it: [
    { q: "Cosa significano le categorie di volo VFR, MVFR, IFR e LIFR?", a: "Classificano le condizioni di volo in base al plafond nuvoloso stimato e alla visibilità: VFR indica condizioni buone, MVFR condizioni marginali, IFR richiede la strumentazione e LIFR è il più restrittivo. Il pannello mostra sempre la più limitante delle due." },
    { q: "Cosa indica il rischio di temporale (CAPE)?", a: "La CAPE — energia potenziale convettiva disponibile, in joule per chilogrammo — misura l'instabilità dell'atmosfera. Valori alti significano più energia per i temporali; il livello è mitigato dalla probabilità di pioggia per non sovrastimare un'instabilità secca." },
    { q: "Che cos'è l'ET₀ (evapotraspirazione di riferimento)?", a: "L'ET₀ stima quanti millimetri d'acqua un prato di riferimento perde al giorno per evaporazione e traspirazione. È la misura standard per pianificare l'irrigazione: confrontala con la pioggia per vedere il bilancio idrico giornaliero." },
    { q: "Cosa indica il deficit di pressione di vapore (VPD)?", a: "Il VPD, in kilopascal, è la differenza tra l'umidità che l'aria potrebbe contenere e quella che contiene. Un intervallo ottimale (circa 0,8–1,2 kPa) mantiene la traspirazione; troppo basso favorisce le malattie fungine, troppo alto causa stress termico." },
    { q: "Come viene calcolato il rischio di incendio?", a: "Combina temperatura, bassa umidità e vento in un punteggio da 0 a 100, aumentato dopo periodi secchi. È un'indicazione generale sull'infiammabilità della vegetazione, non un indice ufficiale di pericolo incendi della tua autorità locale." },
    { q: "Come nascono i consigli per il giardino?", a: "I suggerimenti su irrigazione, semina, taglio e rischio fungino combinano l'umidità del suolo nella zona radicale e la temperatura del suolo a 6 cm con pioggia, evapotraspirazione e umidità — la semina diventa favorevole quando il suolo supera circa 8 °C senza gelate in arrivo." },
    { q: "Da dove provengono i dati e con quale frequenza si aggiornano?", a: "Il pannello è calcolato da dati di modelli meteo numerici tramite Open-Meteo e si aggiorna automaticamente. Ogni valore riflette l'ultima corsa del modello disponibile per la tua località esatta, e un'etichetta indica a quando risale l'ultimo aggiornamento." },
  ],
  pt: [
    { q: "O que significam as categorias de voo VFR, MVFR, IFR e LIFR?", a: "Classificam as condições de voo pelo teto de nuvens estimado e pela visibilidade: VFR indica boas condições, MVFR condições marginais, IFR exige instrumentos e LIFR é o mais restritivo. O painel mostra sempre a mais limitante das duas." },
    { q: "O que indica o risco de trovoada (CAPE)?", a: "A CAPE — energia potencial convectiva disponível, em joules por quilograma — mede a instabilidade da atmosfera. Valores altos significam mais energia para trovoadas; o nível é moderado pela probabilidade de chuva para não exagerar uma instabilidade seca." },
    { q: "O que é a ET₀ (evapotranspiração de referência)?", a: "A ET₀ estima quantos milímetros de água uma superfície de relva de referência perde por dia por evaporação e transpiração. É a medida padrão para planear a rega: compare-a com a chuva para ver o balanço hídrico diário." },
    { q: "O que indica o défice de pressão de vapor (VPD)?", a: "O VPD, em quilopascais, é a diferença entre a humidade que o ar poderia conter e a que contém. Uma faixa ótima (cerca de 0,8–1,2 kPa) mantém a transpiração; demasiado baixo favorece fungos, demasiado alto causa stress térmico." },
    { q: "Como é calculado o risco de incêndio?", a: "Combina temperatura, baixa humidade e vento numa pontuação de 0 a 100, aumentada após períodos secos. É uma orientação geral sobre a inflamabilidade da vegetação, não um índice oficial de perigo de incêndio da sua autoridade local." },
    { q: "Como surgem as recomendações de jardinagem?", a: "As indicações de rega, sementeira, corte da relva e risco fúngico combinam a humidade do solo na zona radicular e a temperatura do solo a 6 cm com a chuva, a evapotranspiração e a humidade — semear torna-se favorável quando o solo passa dos cerca de 8 °C sem geada à vista." },
    { q: "De onde vêm os dados e com que frequência são atualizados?", a: "O painel é calculado a partir de dados de modelos meteorológicos numéricos via Open-Meteo e atualiza-se automaticamente. Cada valor reflete a execução de modelo mais recente disponível para o seu local exato, e uma etiqueta indica há quanto tempo foi atualizado." },
  ],
  nl: [
    { q: "Wat betekenen de vluchtcategorieën VFR, MVFR, IFR en LIFR?", a: "Ze delen de vliegomstandigheden in op basis van het geschatte wolkenplafond en het zicht: VFR is helder, MVFR marginaal, IFR vereist instrumenten en LIFR is het meest beperkend. Het board toont altijd de meest beperkende van de twee." },
    { q: "Wat geeft het onweersrisico (CAPE) aan?", a: "CAPE – beschikbare convectieve potentiële energie, in joule per kilogram – meet hoe onstabiel de atmosfeer is. Hogere waarden betekenen meer energie voor onweer; het niveau wordt getemperd door de neerslagkans, zodat droge instabiliteit niet wordt overdreven." },
    { q: "Wat is ET₀ (referentieverdamping)?", a: "ET₀ schat hoeveel millimeter water een referentiegrasoppervlak per dag verliest door verdamping en transpiratie. Het is de standaardmaat voor irrigatieplanning: vergelijk het met de neerslag om de dagelijkse waterbalans te zien." },
    { q: "Wat zegt het dampdrukdeficit (VPD)?", a: "VPD, in kilopascal, is het verschil tussen hoeveel vocht de lucht zou kunnen bevatten en hoeveel ze bevat. Een optimaal bereik (ongeveer 0,8–1,2 kPa) houdt planten gelijkmatig aan het transpireren; te laag bevordert schimmelziekten, te hoog geeft hittestress." },
    { q: "Hoe wordt het risico op natuurbrand berekend?", a: "Het combineert temperatuur, lage luchtvochtigheid en wind tot een score van 0–100, die na droge periodes verder stijgt. Het is een algemene richtlijn voor de ontvlambaarheid van vegetatie – geen officiële natuurbrandwaarschuwing van je lokale overheid." },
    { q: "Hoe komen de tuinadviezen tot stand?", a: "De adviezen voor water geven, zaaien, maaien en schimmelrisico combineren de bodemvochtigheid in de wortelzone en de bodemtemperatuur op 6 cm met neerslag, verdamping en luchtvochtigheid – zaaien wordt gunstig zodra de bodem warmer is dan ongeveer 8 °C en er geen vorst op komst is." },
    { q: "Waar komen de gegevens vandaan en hoe vaak worden ze bijgewerkt?", a: "Het board wordt berekend uit numerieke weermodeldata via Open-Meteo en wordt automatisch bijgewerkt. Elke waarde weerspiegelt de nieuwste beschikbare modelrun voor jouw exacte locatie, en een label toont hoelang geleden het is bijgewerkt." },
  ],
  pl: [
    { q: "Co oznaczają kategorie lotu VFR, MVFR, IFR i LIFR?", a: "Klasyfikują warunki lotu na podstawie szacowanej podstawy chmur i widzialności: VFR to warunki dobre, MVFR graniczne, IFR wymaga przyrządów, a LIFR jest najbardziej restrykcyjny. Tablica zawsze pokazuje bardziej ograniczającą z dwóch." },
    { q: "Co wskazuje ryzyko burzy (CAPE)?", a: "CAPE – dostępna konwekcyjna energia potencjalna, w dżulach na kilogram – mierzy niestabilność atmosfery. Wyższe wartości oznaczają więcej energii dla burz; poziom ryzyka jest łagodzony przez prawdopodobieństwo opadów, aby nie zawyżać suchej niestabilności." },
    { q: "Czym jest ET₀ (ewapotranspiracja odniesienia)?", a: "ET₀ szacuje, ile milimetrów wody referencyjna powierzchnia trawy traci dziennie przez parowanie i transpirację. To standardowa miara przy planowaniu nawadniania: porównaj ją z opadami, aby zobaczyć dobowy bilans wodny." },
    { q: "Co oznacza deficyt ciśnienia pary wodnej (VPD)?", a: "VPD, w kilopaskalach, to różnica między tym, ile wilgoci powietrze mogłoby pomieścić, a ile zawiera. Optymalny zakres (około 0,8–1,2 kPa) utrzymuje równomierną transpirację; zbyt niski sprzyja chorobom grzybowym, zbyt wysoki powoduje stres cieplny." },
    { q: "Jak obliczane jest ryzyko pożaru?", a: "Łączy temperaturę, niską wilgotność i wiatr w wynik 0–100, rosnący po okresach suszy. To ogólna wskazówka co do łatwości zapłonu roślinności – a nie oficjalny wskaźnik zagrożenia pożarowego lokalnych służb." },
    { q: "Jak powstają zalecenia ogrodnicze?", a: "Wskazówki dotyczące podlewania, siewu, koszenia i ryzyka chorób grzybowych łączą wilgotność gleby w strefie korzeniowej i temperaturę gleby na 6 cm z opadami, ewapotranspiracją i wilgotnością – siew staje się korzystny, gdy gleba przekroczy około 8 °C bez nadchodzących przymrozków." },
    { q: "Skąd pochodzą dane i jak często są aktualizowane?", a: "Tablica jest obliczana z danych numerycznych modeli pogody przez Open-Meteo i aktualizuje się automatycznie. Każda wartość odzwierciedla najnowszy dostępny przebieg modelu dla twojej dokładnej lokalizacji, a etykieta pokazuje, kiedy ostatnio ją zaktualizowano." },
  ],
  ru: [
    { q: "Что означают категории полёта VFR, MVFR, IFR и LIFR?", a: "Они классифицируют условия полёта по оценённой нижней границе облаков и видимости: VFR — без ограничений, MVFR — пограничные условия, IFR — полёт по приборам, а LIFR — самые жёсткие ограничения. На панели всегда показывается более ограничивающее из двух значений." },
    { q: "Что показывает риск грозы (CAPE)?", a: "CAPE — доступная конвективная потенциальная энергия в джоулях на килограмм — измеряет неустойчивость атмосферы. Более высокие значения означают больше энергии для гроз; уровень риска корректируется с учётом вероятности осадков, чтобы не преувеличивать сухую неустойчивость." },
    { q: "Что такое ET₀ (эталонная эвапотранспирация)?", a: "ET₀ оценивает, сколько миллиметров воды эталонная травяная поверхность теряет за сутки на испарение и транспирацию. Это стандартная мера для планирования полива: сравните её с осадками, чтобы увидеть суточный водный баланс." },
    { q: "Что показывает дефицит давления пара (VPD)?", a: "VPD в килопаскалях — это разница между тем, сколько влаги воздух мог бы удержать и сколько удерживает. Оптимальный диапазон (примерно 0,8–1,2 кПа) поддерживает ровную транспирацию; слишком низкий способствует грибковым болезням, слишком высокий вызывает тепловой стресс." },
    { q: "Как рассчитывается пожарная опасность?", a: "Она объединяет температуру, низкую влажность и ветер в оценку 0–100, повышающуюся после засушливых периодов. Это общий ориентир воспламеняемости растительности, а не официальный индекс пожарной опасности местных служб." },
    { q: "Как формируются садовые рекомендации?", a: "Советы по поливу, посеву, кошению и риску грибковых болезней объединяют влажность почвы в корневой зоне и температуру почвы на 6 см с осадками, эвапотранспирацией и влажностью — посев становится благоприятным, когда почва прогревается выше примерно 8 °C и заморозков не ожидается." },
    { q: "Откуда берутся данные и как часто они обновляются?", a: "Панель рассчитывается по данным численных моделей погоды через Open-Meteo и обновляется автоматически. Каждое значение отражает последний доступный прогон модели для вашего точного местоположения, а метка показывает, когда было последнее обновление." },
  ],
  uk: [
    { q: "Що означають категорії польоту VFR, MVFR, IFR і LIFR?", a: "Вони класифікують умови польоту за оціненою нижньою межею хмар і видимістю: VFR — ясно, MVFR — межово, IFR потребує приладів, а LIFR найбільш обмежений. Панель завжди показує більш обмежувальне з двох значень." },
    { q: "Що показує ризик грози (CAPE)?", a: "CAPE — доступна конвективна потенційна енергія в джоулях на кілограм — вимірює нестійкість атмосфери. Вищі значення означають більше енергії для гроз; рівень пом'якшується ймовірністю опадів, щоб не перебільшувати суху нестійкість." },
    { q: "Що таке ET₀ (еталонна евапотранспірація)?", a: "ET₀ оцінює, скільки міліметрів води еталонна трав'яна поверхня втрачає за добу на випаровування і транспірацію. Це стандартна міра для планування поливу: порівняйте її з опадами, щоб побачити добовий водний баланс." },
    { q: "Що показує дефіцит тиску пари (VPD)?", a: "VPD у кілопаскалях — це різниця між тим, скільки вологи повітря могло б утримати і скільки утримує. Оптимальний діапазон (близько 0,8–1,2 кПа) підтримує рівну транспірацію; надто низький сприяє грибковим хворобам, надто високий спричиняє тепловий стрес." },
    { q: "Як розраховується пожежна небезпека?", a: "Вона поєднує температуру, низьку вологість і вітер в оцінку 0–100, що зростає після посушливих періодів. Це загальний орієнтир займистості рослинності, а не офіційний індекс пожежної небезпеки вашої служби." },
    { q: "Як формуються садові рекомендації?", a: "Поради щодо поливу, сівби, косіння та ризику грибка поєднують вологість ґрунту в кореневій зоні та температуру ґрунту на 6 см з опадами, евапотранспірацією і вологістю — сівба стає сприятливою, коли ґрунт прогрівається вище приблизно 8 °C і заморозків не очікується." },
    { q: "Звідки беруться дані та як часто вони оновлюються?", a: "Панель обчислюється за даними числових моделей погоди через Open-Meteo й оновлюється автоматично. Кожне значення відображає останній доступний прогін моделі для вашого точного розташування, а позначка показує, коли було останнє оновлення." },
  ],
  ro: [
    { q: "Ce înseamnă categoriile de zbor VFR, MVFR, IFR și LIFR?", a: "Clasifică condițiile de zbor după plafonul de nori estimat și vizibilitate: VFR este senin, MVFR marginal, IFR necesită instrumente, iar LIFR este cel mai restrictiv. Panoul ia în calcul întotdeauna valoarea mai restrictivă dintre cele două." },
    { q: "Ce indică riscul de furtună (CAPE)?", a: "CAPE — energia potențială convectivă disponibilă, în jouli pe kilogram — măsoară instabilitatea atmosferei. Valorile mari înseamnă mai multă energie pentru furtuni; nivelul este temperat de probabilitatea de ploaie, ca să nu supraestimeze o instabilitate uscată." },
    { q: "Ce este ET₀ (evapotranspirația de referință)?", a: "ET₀ estimează câți milimetri de apă pierde zilnic o suprafață de iarbă de referință prin evaporare și transpirație. Este măsura standard pentru planificarea irigării: compar-o cu ploaia pentru a vedea bilanțul hidric zilnic." },
    { q: "Ce indică deficitul de presiune a vaporilor (VPD)?", a: "VPD, în kilopascali, este diferența dintre cât de multă umezeală poate reține aerul și cât reține. Un interval optim (circa 0,8–1,2 kPa) menține transpirația constantă; prea mic favorizează bolile fungice, prea mare provoacă stres termic." },
    { q: "Cum se calculează riscul de incendiu?", a: "Combină temperatura, umiditatea scăzută și vântul într-un scor de la 0 la 100, mărit după perioadele secetoase. Este un reper general al inflamabilității vegetației, nu un indice oficial de pericol de incendiu al autorității tale." },
    { q: "Cum apar recomandările de grădinărit?", a: "Sfaturile privind udarea, semănatul, cositul și riscul de boli fungice combină umiditatea solului în zona rădăcinilor și temperatura solului la 6 cm cu ploaia, evapotranspirația și umiditatea — semănatul devine favorabil când solul depășește circa 8 °C, fără îngheț prognozat." },
    { q: "De unde provin datele și cât de des sunt actualizate?", a: "Panoul este calculat din date de modele meteo numerice prin Open-Meteo și se actualizează automat. Fiecare valoare reflectă cea mai recentă rulare de model disponibilă pentru locul tău exact, iar o etichetă arată de cât timp a fost actualizată." },
  ],
  el: [
    { q: "Τι σημαίνουν οι κατηγορίες πτήσης VFR, MVFR, IFR και LIFR;", a: "Κατηγοριοποιούν τις συνθήκες πτήσης με βάση την εκτιμώμενη βάση των νεφών και την ορατότητα: VFR είναι καθαρά, MVFR οριακά, IFR απαιτεί όργανα και LIFR είναι το πιο περιοριστικό. Ο πίνακας δείχνει πάντα το πιο περιοριστικό από τα δύο." },
    { q: "Τι δείχνει ο κίνδυνος καταιγίδας (CAPE);", a: "Το CAPE — διαθέσιμη δυναμική ενέργεια συναγωγής, σε τζάουλ ανά κιλό — μετρά την αστάθεια της ατμόσφαιρας. Υψηλότερες τιμές σημαίνουν περισσότερη ενέργεια για καταιγίδες· το επίπεδο κινδύνου μετριάζεται από την πιθανότητα βροχής, ώστε να μην υπερεκτιμάται η ξηρή αστάθεια." },
    { q: "Τι είναι το ET₀ (εξατμισοδιαπνοή αναφοράς);", a: "Το ET₀ εκτιμά πόσα χιλιοστά νερού χάνει ημερησίως μια επιφάνεια χλόης αναφοράς μέσω εξάτμισης και διαπνοής. Είναι το πρότυπο μέτρο για τον προγραμματισμό άρδευσης: συγκρίνετέ το με τη βροχή για το ημερήσιο υδατικό ισοζύγιο." },
    { q: "Τι δείχνει το έλλειμμα πίεσης ατμών (VPD);", a: "Το VPD, σε κιλοπασκάλ, είναι η διαφορά μεταξύ της υγρασίας που θα μπορούσε να συγκρατήσει ο αέρας και αυτής που συγκρατεί. Ένα ιδανικό εύρος (περίπου 0,8–1,2 kPa) διατηρεί σταθερή διαπνοή· πολύ χαμηλό ευνοεί τους μύκητες, πολύ υψηλό προκαλεί θερμικό στρες." },
    { q: "Πώς υπολογίζεται ο κίνδυνος πυρκαγιάς;", a: "Συνδυάζει θερμοκρασία, χαμηλή υγρασία και άνεμο σε βαθμολογία 0–100, που αυξάνεται μετά από ξηρές περιόδους. Είναι γενική ένδειξη της αναφλεξιμότητας της βλάστησης, όχι επίσημος δείκτης κινδύνου πυρκαγιάς των αρμόδιων αρχών." },
    { q: "Πώς προκύπτουν οι συστάσεις κηπουρικής;", a: "Οι οδηγίες για πότισμα, σπορά, κούρεμα και κίνδυνο μύκητα συνδυάζουν την υγρασία του εδάφους στη ριζική ζώνη και τη θερμοκρασία εδάφους στα 6 cm με βροχή, εξατμισοδιαπνοή και υγρασία — η σπορά ευνοείται όταν το έδαφος ξεπεράσει περίπου τους 8 °C χωρίς να αναμένεται παγετός." },
    { q: "Από πού προέρχονται τα δεδομένα και πόσο συχνά ενημερώνονται;", a: "Ο πίνακας υπολογίζεται από δεδομένα αριθμητικών μοντέλων καιρού μέσω Open-Meteo και ενημερώνεται αυτόματα. Κάθε τιμή αντικατοπτρίζει την πιο πρόσφατη διαθέσιμη εκτέλεση μοντέλου για την ακριβή τοποθεσία σας, και μια σήμανση δείχνει πόσο πριν ενημερώθηκε." },
  ],
  cs: [
    { q: "Co znamenají letové kategorie VFR, MVFR, IFR a LIFR?", a: "Klasifikují letové podmínky podle odhadnuté základny oblačnosti a dohlednosti: VFR znamená podmínky bez omezení, MVFR mezní, IFR vyžaduje přístroje a LIFR je nejvíce omezující. Panel vždy zobrazuje omezenější z obou hodnot." },
    { q: "Co udává riziko bouřky (CAPE)?", a: "CAPE – dostupná konvektivní potenciální energie v joulech na kilogram – měří nestabilitu atmosféry. Vyšší hodnoty znamenají více energie pro bouřky; úroveň je zmírněna pravděpodobností srážek, aby se nepřeceňovala suchá nestabilita." },
    { q: "Co je ET₀ (referenční evapotranspirace)?", a: "ET₀ odhaduje, kolik milimetrů vody ztratí referenční travnatý povrch za den odpařováním a transpirací. Je to standardní míra pro plánování závlahy: porovnejte ji se srážkami a uvidíte denní vodní bilanci." },
    { q: "Co udává deficit tlaku vodní páry (VPD)?", a: "VPD v kilopascalech je rozdíl mezi tím, kolik vlhkosti by vzduch mohl pojmout a kolik jí skutečně obsahuje. Optimální rozmezí (asi 0,8–1,2 kPa) udržuje rovnoměrnou transpiraci; příliš nízký VPD podporuje houbové choroby, příliš vysoký způsobuje tepelný stres." },
    { q: "Jak se počítá riziko požáru?", a: "Kombinuje teplotu, nízkou vlhkost a vítr do skóre 0–100, které po suchých obdobích dále roste. Je to obecné vodítko k zápalnosti vegetace, nikoli oficiální stupeň požárního nebezpečí vyhlášený místními úřady." },
    { q: "Jak vznikají zahradní doporučení?", a: "Rady k zálivce, setí, sekání a riziku plísní kombinují vlhkost půdy v kořenové zóně a teplotu půdy v hloubce 6 cm se srážkami, evapotranspirací a vlhkostí – pro setí jsou podmínky příznivé, jakmile se půda ohřeje nad zhruba 8 °C a nehrozí mráz." },
    { q: "Odkud data pocházejí a jak často se aktualizují?", a: "Panel se počítá z dat numerických předpovědních modelů přes Open-Meteo a aktualizuje se automaticky. Každá hodnota odráží nejnovější dostupný běh modelu pro vaši přesnou polohu a odznak ukazuje, jak dávno proběhla poslední aktualizace." },
  ],
  sk: [
    { q: "Čo znamenajú letové kategórie VFR, MVFR, IFR a LIFR?", a: "Klasifikujú letové podmienky podľa odhadovanej základne oblačnosti a dohľadnosti: VFR znamená dobré podmienky, MVFR hraničné, IFR vyžaduje let podľa prístrojov a LIFR je najprísnejšia kategória. Panel vždy zobrazuje obmedzujúcejšiu z oboch hodnôt." },
    { q: "Čo udáva riziko búrky (CAPE)?", a: "CAPE – dostupná konvektívna potenciálna energia v jouloch na kilogram – meria nestabilitu atmosféry. Vyššie hodnoty znamenajú viac energie pre búrky; úroveň je zmiernená pravdepodobnosťou zrážok, aby sa nepreceňovala suchá nestabilita." },
    { q: "Čo je ET₀ (referenčná evapotranspirácia)?", a: "ET₀ odhaduje, koľko milimetrov vody stratí referenčný trávnatý povrch za deň vyparovaním a transpiráciou. Je to štandardná miera na plánovanie závlahy: porovnajte ju so zrážkami a uvidíte dennú vodnú bilanciu." },
    { q: "Čo udáva deficit tlaku vodnej pary (VPD)?", a: "VPD v kilopascaloch je rozdiel medzi tým, koľko vlhkosti by vzduch mohol pojať a koľko jej skutočne obsahuje. Optimálne rozmedzie (asi 0,8–1,2 kPa) udržiava rovnomernú transpiráciu; príliš nízke podporuje hubové choroby, príliš vysoké spôsobuje tepelný stres." },
    { q: "Ako sa počíta riziko požiaru?", a: "Kombinuje teplotu, nízku vlhkosť a vietor do skóre 0–100, ktoré po suchých obdobiach ďalej rastie. Je to všeobecné vodidlo k zápalnosti vegetácie, nie oficiálny index nebezpečenstva požiaru vášho úradu." },
    { q: "Ako vznikajú záhradné odporúčania?", a: "Rady k zalievaniu, siatiu, koseniu a riziku hubových chorôb kombinujú vlhkosť pôdy v koreňovej zóne a teplotu pôdy v hĺbke 6 cm so zrážkami, evapotranspiráciou a vlhkosťou – siatie sa stáva priaznivým, keď sa pôda zohreje nad zhruba 8 °C a nehrozí mráz." },
    { q: "Odkiaľ dáta pochádzajú a ako často sa aktualizujú?", a: "Panel sa počíta z dát numerických predpovedných modelov cez Open-Meteo a aktualizuje sa automaticky. Každá hodnota odráža najnovší dostupný beh modelu pre vašu presnú polohu a odznak ukazuje, ako dávno prebehla posledná aktualizácia." },
  ],
  hu: [
    { q: "Mit jelentenek a VFR, MVFR, IFR és LIFR repülési kategóriák?", a: "A becsült felhőalap és a látótávolság alapján osztályozzák a repülési feltételeket: a VFR tiszta, az MVFR határeset, az IFR műszereket igényel, a LIFR a legkorlátozóbb. A tábla mindig a kettő közül a korlátozóbbat mutatja." },
    { q: "Mit jelez a zivatarkockázat (CAPE)?", a: "A CAPE – rendelkezésre álló konvektív potenciális energia, joule per kilogrammban – a légkör instabilitását méri. A magasabb értékek több energiát jelentenek a zivataroknak; a szintet a csapadék valószínűsége mérsékli, hogy a száraz instabilitást ne becsülje túl." },
    { q: "Mi az ET₀ (referencia-evapotranszspiráció)?", a: "Az ET₀ megbecsüli, hány milliméter vizet veszít naponta egy referencia-fűfelület párolgással és párologtatással. Ez az öntözéstervezés standard mértéke: hasonlítsd össze a csapadékkal, és megkapod a napi vízmérleget." },
    { q: "Mit jelez a gőznyomáshiány (VPD)?", a: "A VPD kilopascalban a levegő maximális és tényleges nedvességtartalma közötti különbség. Az optimális tartomány (kb. 0,8–1,2 kPa) egyenletes párologtatást tart fenn; a túl alacsony a gombás betegségeknek kedvez, a túl magas hőstresszt okoz." },
    { q: "Hogyan számítják a tűzveszélyt?", a: "A hőmérsékletet, az alacsony páratartalmat és a szelet egyesíti 0–100 pontszámmá, amely száraz időszakok után tovább nő. Ez a növényzet gyúlékonyságának általános iránymutatása, nem a hatóság hivatalos tűzveszélyességi indexe." },
    { q: "Hogyan születnek a kerti ajánlások?", a: "Az öntözésre, vetésre, fűnyírásra és gombakockázatra vonatkozó javaslatok a gyökérzóna talajnedvességét és a 6 cm-es talajhőmérsékletet kombinálják a csapadékkal, a párolgással és a páratartalommal – a vetés akkor kedvező, ha a talaj kb. 8 °C fölé melegszik, és nincs fagy kilátásban." },
    { q: "Honnan származnak az adatok, és milyen gyakran frissülnek?", a: "A táblát numerikus időjárási modellek adataiból számítjuk az Open-Meteón keresztül, és automatikusan frissül. Minden érték a pontos helyedre elérhető legfrissebb modellfutást tükrözi, egy jelvény pedig mutatja, mikor frissült utoljára." },
  ],
  sv: [
    { q: "Vad betyder flygkategorierna VFR, MVFR, IFR och LIFR?", a: "De klassar flygförhållandena utifrån uppskattad molnbas och sikt: VFR är klart, MVFR marginellt, IFR kräver instrument och LIFR är mest begränsande. Tavlan visar alltid den mest begränsande av de två." },
    { q: "Vad anger åskrisken (CAPE)?", a: "CAPE – tillgänglig konvektiv potentiell energi, i joule per kilogram – mäter hur instabil atmosfären är. Högre värden betyder mer energi för åskväder; nivån dämpas av nederbördssannolikheten så att torr instabilitet inte överdrivs." },
    { q: "Vad är ET₀ (referensavdunstning)?", a: "ET₀ uppskattar hur många millimeter vatten en referensgräsyta förlorar per dag genom avdunstning och transpiration. Det är standardmåttet för bevattningsplanering: jämför det med nederbörden för att se den dagliga vattenbalansen." },
    { q: "Vad säger ångtrycksdeficitet (VPD)?", a: "VPD, i kilopascal, är skillnaden mellan hur mycket fukt luften kan hålla och hur mycket den håller. Ett optimalt intervall (ungefär 0,8–1,2 kPa) ger växterna en jämn transpiration; för lågt gynnar svampsjukdomar, för högt ger värmestress." },
    { q: "Hur beräknas brandrisken?", a: "Den kombinerar temperatur, låg luftfuktighet och vind till en poäng 0–100, som stiger ytterligare efter torrperioder. Det är en allmän vägledning om vegetationens antändlighet – inte en officiell brandriskklass från din myndighet." },
    { q: "Hur tas trädgårdsråden fram?", a: "Råden om vattning, sådd, klippning och svamprisk kombinerar markfukten i rotzonen och marktemperaturen på 6 cm med nederbörd, avdunstning och luftfuktighet – sådd blir gynnsam när marken värms över ungefär 8 °C utan frost i sikte." },
    { q: "Var kommer data ifrån och hur ofta uppdateras de?", a: "Tavlan beräknas från numeriska vädermodelldata via Open-Meteo och uppdateras automatiskt. Varje värde speglar den senaste tillgängliga modellkörningen för din exakta plats, och en märkning visar hur länge sedan den uppdaterades." },
  ],
  da: [
    { q: "Hvad betyder flykategorierne VFR, MVFR, IFR og LIFR?", a: "De klassificerer flyveforholdene ud fra den anslåede skybase og sigtbarhed: VFR er klart, MVFR marginalt, IFR kræver instrumenter, og LIFR er mest begrænsende. Tavlen viser altid den mest begrænsende af de to." },
    { q: "Hvad angiver tordenvejrsrisikoen (CAPE)?", a: "CAPE – tilgængelig konvektiv potentiel energi, i joule pr. kilo – måler, hvor ustabil atmosfæren er. Højere værdier betyder mere energi til tordenvejr; niveauet dæmpes af nedbørssandsynligheden, så tør ustabilitet ikke overdrives." },
    { q: "Hvad er ET₀ (referencefordampning)?", a: "ET₀ estimerer, hvor mange millimeter vand en referencegræsflade taber pr. dag ved fordampning og transpiration. Det er standardmålet til vandingsplanlægning: sammenlign med nedbøren for den daglige vandbalance." },
    { q: "Hvad siger damptryksunderskuddet (VPD)?", a: "VPD, i kilopascal, er forskellen mellem, hvor meget fugt luften kunne rumme, og hvor meget den rummer. Et optimalt interval (ca. 0,8–1,2 kPa) holder jævn transpiration; for lavt fremmer svamp, for højt giver varmestress." },
    { q: "Hvordan beregnes brandfaren?", a: "Den kombinerer temperatur, lav luftfugtighed og vind til en score på 0–100, der stiger yderligere efter tørre perioder. Det er en generel vejledning om vegetationens antændelighed – ikke et officielt brandfareindeks fra din myndighed." },
    { q: "Hvordan fremkommer haverådene?", a: "Rådene om vanding, såning, slåning og svamperisiko kombinerer jordfugten i rodzonen og jordtemperaturen i 6 cm med nedbør, fordampning og luftfugtighed – såning bliver gunstig, når jorden varmes over ca. 8 °C uden frost i sigte." },
    { q: "Hvor kommer data fra, og hvor ofte opdateres de?", a: "Tavlen beregnes ud fra numeriske vejrmodeldata via Open-Meteo og opdateres automatisk. Hver værdi afspejler den nyeste tilgængelige modelkørsel for din nøjagtige placering, og et mærke viser, hvor længe det er siden, den blev opdateret." },
  ],
  fi: [
    { q: "Mitä lentoluokat VFR, MVFR, IFR ja LIFR tarkoittavat?", a: "Ne luokittelevat lento-olosuhteet arvioidun pilvikorkeuden ja näkyvyyden mukaan: VFR on selkeä, MVFR rajallinen, IFR edellyttää mittarilentoa ja LIFR on rajoittavin. Taulu näyttää aina näistä rajoittavamman." },
    { q: "Mitä ukkosriski (CAPE) kertoo?", a: "CAPE – käytettävissä oleva konvektiivinen potentiaalienergia jouleina kiloa kohti – mittaa ilmakehän epävakautta. Korkeammat arvot tarkoittavat enemmän energiaa ukkosille; tasoa hillitsee sateen todennäköisyys, jottei kuivaa epävakautta liioitella." },
    { q: "Mikä on ET₀ (referenssihaihdunta)?", a: "ET₀ arvioi, montako millimetriä vettä vertailunurmi menettää päivässä haihtumisen ja kasvien haihdutuksen kautta. Se on kastelun suunnittelun vakiomitta: vertaa sitä sateeseen nähdäksesi päivittäisen vesitaseen." },
    { q: "Mitä vesihöyryn kyllästysvajaus (VPD) kertoo?", a: "VPD kilopascaleina on ero sen välillä, kuinka paljon vesihöyryä ilmaan mahtuisi ja kuinka paljon siinä on. Ihanteellinen alue (noin 0,8–1,2 kPa) pitää haihdunnan tasaisena; liian matala suosii sienitauteja, liian korkea aiheuttaa lämpöstressiä." },
    { q: "Miten paloriski lasketaan?", a: "Se yhdistää lämpötilan, matalan kosteuden ja tuulen pisteytykseen 0–100, joka nousee kuivien jaksojen jälkeen. Se on yleinen viite kasvillisuuden syttyvyydestä – ei viranomaisen virallinen paloriskiluokka." },
    { q: "Miten puutarhasuositukset syntyvät?", a: "Kastelun, kylvön, ruohonleikkuun ja sienitautiriskin ohjeet yhdistävät juuristovyöhykkeen maankosteuden ja 6 cm:n maalämpötilan sateeseen, haihduntaan ja kosteuteen – kylvö muuttuu suotuisaksi, kun maa lämpenee yli noin 8 °C eikä hallaa ole tulossa." },
    { q: "Mistä tiedot ovat peräisin ja kuinka usein ne päivittyvät?", a: "Taulu lasketaan numeeristen säämallien datasta Open-Meteon kautta ja päivittyy automaattisesti. Jokainen arvo heijastaa uusinta saatavilla olevaa malliajoa tarkalle sijainnillesi, ja merkki näyttää, kuinka kauan sitten se päivitettiin." },
  ],
  nb: [
    { q: "Hva betyr flykategoriene VFR, MVFR, IFR og LIFR?", a: "De klassifiserer flyforholdene ut fra anslått skybase og sikt: VFR er klart, MVFR marginalt, IFR krever instrumenter, og LIFR er mest begrensende. Tavlen viser alltid den mest begrensende av de to." },
    { q: "Hva angir tordenværsrisikoen (CAPE)?", a: "CAPE – tilgjengelig konvektiv potensiell energi, i joule per kilo – måler hvor ustabil atmosfæren er. Høyere verdier betyr mer energi til tordenvær; nivået dempes av nedbørssannsynligheten, så tørr ustabilitet ikke overdrives." },
    { q: "Hva er ET₀ (referansefordamping)?", a: "ET₀ anslår hvor mange millimeter vann en referansegressflate taper per dag ved fordamping og transpirasjon. Det er standardmålet for vanningsplanlegging: sammenlign med nedbøren for den daglige vannbalansen." },
    { q: "Hva sier damptrykksunderskuddet (VPD)?", a: "VPD, i kilopascal, er forskjellen mellom hvor mye fukt luften kunne holde og hvor mye den holder. Et optimalt område (rundt 0,8–1,2 kPa) holder jevn transpirasjon; for lavt fremmer sopp, for høyt gir varmestress." },
    { q: "Hvordan beregnes brannfaren?", a: "Den kombinerer temperatur, lav luftfuktighet og vind til en poengsum 0–100, som øker ytterligere etter tørre perioder. Det er en generell veiledning om vegetasjonens antennelighet – ikke en offisiell brannfareindeks fra myndigheten din." },
    { q: "Hvordan blir hagerådene til?", a: "Rådene om vanning, såing, klipping og soppfare kombinerer jordfuktigheten i rotsonen og jordtemperaturen på 6 cm med nedbør, fordamping og luftfuktighet – såing blir gunstig når jorda varmes over rundt 8 °C uten frost i sikte." },
    { q: "Hvor kommer dataene fra, og hvor ofte oppdateres de?", a: "Tavlen beregnes fra numeriske værmodelldata via Open-Meteo og oppdateres automatisk. Hver verdi gjenspeiler den nyeste tilgjengelige modellkjøringen for din nøyaktige plassering, og et merke viser hvor lenge det er siden den sist ble oppdatert." },
  ],
  bg: [
    { q: "Какво означават летателните категории VFR, MVFR, IFR и LIFR?", a: "Класифицират условията за полет според оценената долна граница на облаците и видимостта: VFR е ясно, MVFR гранично, IFR изисква прибори, а LIFR е най-ограничаващо. Таблото винаги показва по-ограничаващата от двете." },
    { q: "Какво показва рискът от гръмотевична буря (CAPE)?", a: "CAPE – налична конвективна потенциална енергия в джаули на килограм – измерва нестабилността на атмосферата. По-високите стойности означават повече енергия за бури; нивото на риска се смекчава от вероятността за валеж, за да не се преувеличава суха нестабилност." },
    { q: "Какво е ET₀ (референтна евапотранспирация)?", a: "ET₀ оценява колко милиметра вода губи дневно референтна тревна повърхност чрез изпарение и транспирация. Това е стандартната мярка за планиране на напояването: сравнете я с валежа, за да видите дневния воден баланс." },
    { q: "Какво показва дефицитът на парно налягане (VPD)?", a: "VPD в килопаскали е разликата между това колко влага може да задържи въздухът и колко задържа. Оптималният диапазон (около 0,8–1,2 kPa) поддържа равномерна транспирация; твърде нисък благоприятства гъбички, твърде висок причинява топлинен стрес." },
    { q: "Как се изчислява опасността от пожар?", a: "Комбинира температура, ниска влажност и вятър в оценка 0–100, която нараства след сухи периоди. Това е общ ориентир за запалимостта на растителността, а не официален индекс за опасност от пожар на местните власти." },
    { q: "Как се получават градинските препоръки?", a: "Съветите за поливане, сеитба, косене и риск от гъбички съчетават влажността на почвата в кореновата зона и температурата на почвата на 6 см с валеж, евапотранспирация и влажност – условията за сеитба стават благоприятни, когато почвата се затопли над около 8 °C без предстоящ мраз." },
    { q: "Откъде идват данните и колко често се обновяват?", a: "Таблото се изчислява от данни на числени метеорологични модели чрез Open-Meteo и се обновява автоматично. Всяка стойност отразява най-новото налично изпълнение на модела за точното ви местоположение, а етикет показва кога е обновено последно." },
  ],
  hr: [
    { q: "Što znače kategorije leta VFR, MVFR, IFR i LIFR?", a: "Klasificiraju uvjete leta prema procijenjenoj bazi oblaka i vidljivosti: VFR je vedro, MVFR granično, IFR zahtijeva instrumente, a LIFR je najograničavajući. Ploča uvijek prikazuje nepovoljniju od tih dviju vrijednosti." },
    { q: "Što pokazuje rizik od grmljavine (CAPE)?", a: "CAPE – dostupna konvektivna potencijalna energija u džulima po kilogramu – mjeri nestabilnost atmosfere. Veće vrijednosti znače više energije za grmljavinske oluje; razina se ublažava vjerojatnošću oborina kako se suha nestabilnost ne bi precijenila." },
    { q: "Što je ET₀ (referentna evapotranspiracija)?", a: "ET₀ procjenjuje koliko milimetara vode referentna travnata površina gubi dnevno isparavanjem i transpiracijom. To je standardna mjera za planiranje navodnjavanja: usporedite je s oborinom za dnevnu vodnu bilancu." },
    { q: "Što pokazuje deficit tlaka vodene pare (VPD)?", a: "VPD, u kilopaskalima, razlika je između količine vlage koju zrak može zadržati i koju zadržava. Optimalni raspon (otprilike 0,8–1,2 kPa) održava ravnomjernu transpiraciju; prenizak pogoduje gljivičnim bolestima, previsok uzrokuje toplinski stres." },
    { q: "Kako se izračunava rizik od požara?", a: "Kombinira temperaturu, nisku vlažnost i vjetar u ocjenu 0–100, koja dodatno raste nakon suhih razdoblja. To je opća smjernica o zapaljivosti vegetacije, a ne službeni indeks opasnosti od požara nadležne službe." },
    { q: "Kako nastaju vrtne preporuke?", a: "Savjeti za zalijevanje, sjetvu, košnju i rizik od gljivičnih bolesti kombiniraju vlažnost tla u zoni korijena i temperaturu tla na 6 cm s oborinom, evapotranspiracijom i vlažnošću – sjetva postaje povoljna kad se tlo zagrije iznad otprilike 8 °C bez mraza na vidiku." },
    { q: "Odakle dolaze podaci i koliko se često ažuriraju?", a: "Ploča se izračunava iz podataka numeričkih vremenskih modela putem Open-Meteo i automatski se ažurira. Svaka vrijednost odražava najnovije dostupno izvođenje modela za vašu točnu lokaciju, a oznaka pokazuje koliko je davno ažurirana." },
  ],
  sl: [
    { q: "Kaj pomenijo letalske kategorije VFR, MVFR, IFR in LIFR?", a: "Razvrščajo pogoje letenja glede na ocenjeno spodnjo mejo oblakov in vidljivost: VFR je jasno, MVFR mejno, IFR zahteva inštrumente, LIFR pa je najbolj omejujoč. Plošča vedno prikaže bolj omejujočo od obeh." },
    { q: "Kaj kaže nevarnost neviht (CAPE)?", a: "CAPE – razpoložljiva konvektivna potencialna energija v joulih na kilogram – meri nestabilnost ozračja. Višje vrednosti pomenijo več energije za nevihte; raven ublaži verjetnost padavin, da se suha nestabilnost ne precenjuje." },
    { q: "Kaj je ET₀ (referenčna evapotranspiracija)?", a: "ET₀ oceni, koliko milimetrov vode referenčna travnata površina izgubi na dan z izhlapevanjem in transpiracijo. To je standardna mera za načrtovanje namakanja: primerjajte jo s padavinami za dnevno vodno bilanco." },
    { q: "Kaj kaže primanjkljaj parnega tlaka (VPD)?", a: "VPD v kilopaskalih je razlika med tem, koliko vlage bi zrak lahko zadržal in koliko je zadrži. Optimalno območje (okoli 0,8–1,2 kPa) ohranja enakomerno transpiracijo; prenizko spodbuja glive, previsoko povzroča toplotni stres." },
    { q: "Kako se izračuna požarna ogroženost?", a: "Združuje temperaturo, nizko vlago in veter v oceno 0–100, ki po suhih obdobjih še naraste. To je splošna usmeritev o vnetljivosti vegetacije, ne uradni indeks požarne ogroženosti vaše službe." },
    { q: "Kako nastanejo vrtnarska priporočila?", a: "Nasveti za zalivanje, setev, košnjo in tveganje gliv združujejo vlažnost tal v koreninski coni in temperaturo tal na 6 cm s padavinami, evapotranspiracijo in vlago – setev postane ugodna, ko se tla segrejejo nad približno 8 °C brez napovedane pozebe." },
    { q: "Od kod prihajajo podatki in kako pogosto se posodabljajo?", a: "Plošča se izračuna iz podatkov numeričnih vremenskih modelov prek Open-Meteo in se samodejno posodablja. Vsaka vrednost odraža najnovejši razpoložljivi zagon modela za vašo natančno lokacijo, oznaka pa pokaže, kako dolgo nazaj je bila posodobljena." },
  ],
  lt: [
    { q: "Ką reiškia skrydžio kategorijos VFR, MVFR, IFR ir LIFR?", a: "Jos klasifikuoja skrydžio sąlygas pagal apytikslę debesų apatinę ribą ir matomumą: VFR – giedra, MVFR – ribinė, IFR reikalauja prietaisų, o LIFR yra labiausiai ribojantis. Skydelis visada rodo labiau ribojančią iš dviejų." },
    { q: "Ką rodo perkūnijos rizika (CAPE)?", a: "CAPE – prieinama konvekcinė potencinė energija džauliais kilogramui – matuoja atmosferos nestabilumą. Didesnės reikšmės reiškia daugiau energijos perkūnijoms; lygį švelnina kritulių tikimybė, kad sausas nestabilumas nebūtų pervertintas." },
    { q: "Kas yra ET₀ (etaloninė evapotranspiracija)?", a: "ET₀ įvertina, kiek milimetrų vandens etaloninis žolės paviršius netenka per parą dėl garavimo ir transpiracijos. Tai standartinis laistymo planavimo matas: palyginkite jį su krituliais, kad matytumėte paros vandens balansą." },
    { q: "Ką rodo garų slėgio deficitas (VPD)?", a: "VPD kilopaskaliais yra skirtumas tarp to, kiek drėgmės oras galėtų sulaikyti ir kiek sulaiko. Optimalus diapazonas (apie 0,8–1,2 kPa) palaiko tolygią transpiraciją; per mažas skatina grybelį, per didelis sukelia šilumos stresą." },
    { q: "Kaip apskaičiuojama gaisro rizika?", a: "Ji sujungia temperatūrą, žemą drėgmę ir vėją į 0–100 balų vertę, kuri po sausų laikotarpių dar padidėja. Tai bendra augalijos degumo nuoroda, o ne oficialus jūsų tarnybos gaisro pavojaus indeksas." },
    { q: "Kaip gaunamos sodo rekomendacijos?", a: "Patarimai dėl laistymo, sėjos, pjovimo ir grybelio rizikos sujungia dirvožemio drėgmę šaknų zonoje ir dirvožemio temperatūrą 6 cm gylyje su krituliais, evapotranspiracija ir drėgme – sėja tampa palanki, kai dirva įšyla virš maždaug 8 °C ir nenumatoma šalnų." },
    { q: "Iš kur gaunami duomenys ir kaip dažnai jie atnaujinami?", a: "Skydelis apskaičiuojamas iš skaitmeninių orų modelių duomenų per Open-Meteo ir atnaujinamas automatiškai. Kiekviena reikšmė atspindi naujausią prieinamą modelio paleidimą jūsų tiksliai vietai, o ženklelis rodo, kada paskutinį kartą atnaujinta." },
  ],
  lv: [
    { q: "Ko nozīmē lidojuma kategorijas VFR, MVFR, IFR un LIFR?", a: "Tās klasificē lidojuma apstākļus pēc aptuvenās mākoņu apakšējās robežas un redzamības: VFR ir skaidrs, MVFR robežstāvoklis, IFR prasa instrumentus, bet LIFR ir visierobežojošākais. Panelis vienmēr rāda ierobežojošāko no abām." },
    { q: "Ko norāda pērkona negaisa risks (CAPE)?", a: "CAPE – pieejamā konvektīvā potenciālā enerģija džoulos uz kilogramu – mēra atmosfēras nestabilitāti. Augstākas vērtības nozīmē vairāk enerģijas negaisiem; līmeni mīkstina nokrišņu varbūtība, lai nepārvērtētu sausu nestabilitāti." },
    { q: "Kas ir ET₀ (references evapotranspirācija)?", a: "ET₀ novērtē, cik milimetru ūdens references zāliena virsma dienā zaudē iztvaikošanā un transpirācijā. Tas ir standarta mērs apūdeņošanas plānošanai: salīdziniet to ar nokrišņiem, lai redzētu dienas ūdens bilanci." },
    { q: "Ko norāda tvaika spiediena deficīts (VPD)?", a: "VPD kilopaskālos ir starpība starp to, cik daudz mitruma gaiss varētu saturēt un cik satur. Optimāls diapazons (aptuveni 0,8–1,2 kPa) uztur vienmērīgu transpirāciju; pārāk zems veicina sēnītes, pārāk augsts rada karstuma stresu." },
    { q: "Kā tiek aprēķināts ugunsgrēka risks?", a: "Tas apvieno temperatūru, zemu mitrumu un vēju vērtējumā 0–100, kas pēc sausiem periodiem vēl pieaug. Tā ir vispārīga norāde par veģetācijas uzliesmojamību, nevis jūsu dienesta oficiāls ugunsbīstamības indekss." },
    { q: "Kā rodas dārza ieteikumi?", a: "Ieteikumi par laistīšanu, sēju, pļaušanu un sēnīšu risku apvieno augsnes mitrumu sakņu zonā un augsnes temperatūru 6 cm dziļumā ar nokrišņiem, evapotranspirāciju un mitrumu – sēja kļūst labvēlīga, kad augsne sasilst virs aptuveni 8 °C bez gaidāmām salnām." },
    { q: "No kurienes nāk dati un cik bieži tie tiek atjaunināti?", a: "Panelis tiek aprēķināts no skaitlisko laika modeļu datiem, izmantojot Open-Meteo, un atjauninās automātiski. Katra vērtība atspoguļo jaunāko pieejamo modeļa palaišanu jūsu precīzajai atrašanās vietai, un atzīme rāda, cik sen tas atjaunināts." },
  ],
  et: [
    { q: "Mida tähendavad lennukategooriad VFR, MVFR, IFR ja LIFR?", a: "Need liigitavad lennutingimused hinnangulise pilvede alapiiri ja nähtavuse järgi: VFR on selge, MVFR piiripealne, IFR nõuab instrumente ja LIFR on kõige piiravam. Tahvel näitab alati kahest piiravamat." },
    { q: "Mida näitab äikeserisk (CAPE)?", a: "CAPE – saadaolev konvektiivne potentsiaalne energia džaulides kilogrammi kohta – mõõdab atmosfääri ebastabiilsust. Kõrgemad väärtused tähendavad rohkem energiat äikesele; taset pehmendab sademete tõenäosus, et kuiva ebastabiilsust üle ei hinnataks." },
    { q: "Mis on ET₀ (võrdlus-evapotranspiratsioon)?", a: "ET₀ hindab, mitu millimeetrit vett kaotab võrdlusrohupind päevas aurustumise ja transpiratsiooni kaudu. See on kastmise planeerimise standardmõõt: võrdle seda sademetega, et näha päevast veebilanssi." },
    { q: "Mida näitab veeauru rõhu puudujääk (VPD)?", a: "VPD kilopaskalites on vahe selle vahel, kui palju niiskust õhk suudaks hoida ja kui palju hoiab. Optimaalne vahemik (umbes 0,8–1,2 kPa) hoiab ühtlast transpiratsiooni; liiga madal soodustab seenhaigusi, liiga kõrge põhjustab kuumastressi." },
    { q: "Kuidas arvutatakse tuleoht?", a: "See koondab temperatuuri, madala niiskuse ja tuule üheks hindeks skaalal 0–100, mis pärast kuivi perioode veelgi tõuseb. See on üldine juhis taimestiku süttivuse kohta, mitte ametiasutuse ametlik tuleohuindeks." },
    { q: "Kuidas tekivad aiasoovitused?", a: "Kastmise, külvi, niitmise ja seenhaiguste riski soovitused ühendavad mullaniiskuse juurevööndis ja mullatemperatuuri 6 cm sügavusel sademete, aurustumise ja õhuniiskusega – külv muutub soodsaks, kui muld soojeneb üle umbes 8 °C ja külma pole tulemas." },
    { q: "Kust andmed pärinevad ja kui sageli neid uuendatakse?", a: "Tahvel arvutatakse numbriliste ilmamudelite andmetest Open-Meteo kaudu ja uueneb automaatselt. Iga väärtus peegeldab uusimat saadaolevat mudelijooksu sinu täpsele asukohale ning märgis näitab, kui kaua aega tagasi seda uuendati." },
  ],
  ca: [
    { q: "Què signifiquen les categories de vol VFR, MVFR, IFR i LIFR?", a: "Classifiquen les condicions de vol segons el sostre de núvols estimat i la visibilitat: VFR és clar, MVFR marginal, IFR requereix instruments i LIFR és el més restrictiu. El tauler mostra sempre el més limitant dels dos." },
    { q: "Què indica el risc de tempesta (CAPE)?", a: "El CAPE — energia potencial convectiva disponible, en joules per quilogram — mesura la inestabilitat de l'atmosfera. Els valors alts impliquen més energia per a les tempestes; el nivell es modera amb la probabilitat de pluja per no exagerar una inestabilitat seca." },
    { q: "Què és l'ET₀ (evapotranspiració de referència)?", a: "L'ET₀ estima quants mil·límetres d'aigua perd al dia una superfície d'herba de referència per evaporació i transpiració. És la mesura estàndard per planificar el reg: compara-la amb la pluja per veure el balanç hídric diari." },
    { q: "Què indica el dèficit de pressió de vapor (VPD)?", a: "El VPD, en quilopascals, és la diferència entre la humitat que l'aire podria contenir i la que conté. Un rang òptim (uns 0,8–1,2 kPa) manté la transpiració constant; massa baix afavoreix els fongs, massa alt provoca estrès tèrmic." },
    { q: "Com es calcula el risc d'incendi?", a: "Combina temperatura, humitat baixa i vent en una puntuació de 0 a 100, que augmenta després de períodes secs. És una orientació general sobre la inflamabilitat de la vegetació, no un índex oficial de perill d'incendi de les autoritats locals." },
    { q: "Com s'obtenen les recomanacions de jardineria?", a: "Els consells de reg, sembra, sega i risc de fongs combinen la humitat del sòl a la zona radicular i la temperatura del sòl a 6 cm amb la pluja, l'evapotranspiració i la humitat — sembrar és favorable quan el sòl supera els 8 °C aproximadament sense glaçades a la vista." },
    { q: "D'on provenen les dades i amb quina freqüència s'actualitzen?", a: "El tauler es calcula a partir de dades de models meteorològics numèrics via Open-Meteo i s'actualitza automàticament. Cada valor reflecteix l'última execució de model disponible per a la teva ubicació exacta, i una etiqueta indica quan es va actualitzar per darrera vegada." },
  ],
  is: [
    { q: "Hvað þýða flugflokkarnir VFR, MVFR, IFR og LIFR?", a: "Þeir flokka flugskilyrði eftir áætluðum skýjabotni og skyggni: VFR er heiðskírt, MVFR jaðartilfelli, IFR krefst mælitækja og LIFR er mest takmarkandi. Borðið sýnir alltaf það takmarkandi af tvennu." },
    { q: "Hvað gefur þrumuveðurshættan (CAPE) til kynna?", a: "CAPE – tiltæk iðustreymisorka, í júlum á kílógramm – mælir óstöðugleika lofthjúpsins. Hærri gildi þýða meiri orku fyrir þrumuveður; stigið er mildað af úrkomulíkum svo þurr óstöðugleiki sé ekki ofmetinn." },
    { q: "Hvað er ET₀ (viðmiðunaruppgufun)?", a: "ET₀ metur hversu marga millímetra af vatni viðmiðunargrasflöt tapar á dag með uppgufun og útgufun. Það er staðalmælikvarði fyrir vökvunaráætlun: berðu hana saman við úrkomu til að sjá daglegt vatnsjafnvægi." },
    { q: "Hvað segir gufuþrýstingshalli (VPD)?", a: "VPD, í kílópaskölum, er munurinn á því hversu mikinn raka loftið gæti haldið og hversu mikinn það heldur. Kjörbil (um 0,8–1,2 kPa) heldur jafnri útgufun; of lágt ýtir undir sveppi, of hátt veldur hitaálagi." },
    { q: "Hvernig er gróðureldahætta reiknuð?", a: "Hún sameinar hita, lágan raka og vind í einkunn 0–100, sem hækkar enn frekar eftir þurrkatímabil. Þetta er almenn viðmiðun um eldfimi gróðurs – ekki opinber gróðureldavísitala frá yfirvöldum þínum." },
    { q: "Hvernig verða garðráðleggingarnar til?", a: "Ráð um vökvun, sáningu, slátt og sveppahættu sameina jarðvegsraka í rótarsvæði og jarðvegshita á 6 cm við úrkomu, uppgufun og raka – sáning verður hagstæð þegar jarðvegur hlýnar yfir um 8 °C án frosts framundan." },
    { q: "Hvaðan koma gögnin og hversu oft eru þau uppfærð?", a: "Borðið er reiknað úr gögnum tölulegra veðurlíkana gegnum Open-Meteo og uppfærist sjálfkrafa. Hvert gildi endurspeglar nýjustu tiltæku líkankeyrslu fyrir nákvæma staðsetningu þína, og merki sýnir hversu langt er síðan það var uppfært." },
  ],
  tr: [
    { q: "VFR, MVFR, IFR ve LIFR uçuş kategorileri ne anlama gelir?", a: "Uçuş koşullarını tahmini bulut tabanı ve görüşe göre sınıflar: VFR açık, MVFR sınırda, IFR aletli uçuş gerektirir ve LIFR en kısıtlayıcıdır. Panel her zaman ikisinden daha kısıtlayıcı olanı gösterir." },
    { q: "Fırtına riski (CAPE) neyi gösterir?", a: "CAPE – kilogram başına joule cinsinden kullanılabilir konvektif potansiyel enerji – atmosferin kararsızlığını ölçer. Yüksek değerler gök gürültülü fırtınalar için daha çok enerji demektir; kuru kararsızlığın abartılmaması için seviye yağış olasılığıyla yumuşatılır." },
    { q: "ET₀ (referans buharlaşma-terleme) nedir?", a: "ET₀, referans bir çim yüzeyinin buharlaşma ve terleme yoluyla günde kaç milimetre su kaybettiğini tahmin eder. Sulama planlaması için standart ölçüdür: günlük su dengesini görmek için yağışla karşılaştırın." },
    { q: "Buhar basıncı açığı (VPD) neyi ifade eder?", a: "Kilopaskal cinsinden VPD, havanın tutabileceği nem ile tuttuğu nem arasındaki farktır. İdeal aralık (yaklaşık 0,8–1,2 kPa) terlemeyi dengede tutar; çok düşük değerler mantar hastalıklarına zemin hazırlar, çok yüksek değerler ısı stresine yol açar." },
    { q: "Yangın riski nasıl hesaplanır?", a: "Sıcaklık, düşük nem ve rüzgârı 0–100 arası bir puanda birleştirir; kurak dönemlerden sonra daha da yükselir. Bitki örtüsünün tutuşabilirliğine dair genel bir rehberdir – yerel makamların resmî yangın tehlikesi derecelendirmesi değildir." },
    { q: "Bahçe önerileri nasıl oluşur?", a: "Sulama, ekim, biçme ve mantar riski önerileri kök bölgesindeki toprak nemini ve 6 cm toprak sıcaklığını yağış, buharlaşma-terleme ve nemle birleştirir – toprak yaklaşık 8 °C'nin üzerine ısındığında ve don beklenmediğinde ekim uygun hale gelir." },
    { q: "Veriler nereden gelir ve ne sıklıkla güncellenir?", a: "Panel, Open-Meteo üzerinden sayısal hava modeli verilerinden hesaplanır ve otomatik güncellenir. Her değer, tam konumunuz için mevcut en son model çalıştırmasını yansıtır ve bir rozet en son ne zaman güncellendiğini gösterir." },
  ],
  ar: [
    { q: "ماذا تعني فئات الطيران VFR وMVFR وIFR وLIFR؟", a: "تصنّف ظروف الطيران حسب قاعدة السحب المقدَّرة والرؤية: VFR صافٍ، وMVFR حدّي، وIFR يتطلب الأجهزة، وLIFR هو الأكثر تقييدًا. تعرض اللوحة دائمًا الأكثر تقييدًا من الاثنين." },
    { q: "ماذا يشير إليه خطر العواصف الرعدية (CAPE)؟", a: "يقيس CAPE — الطاقة الكامنة الحملية المتاحة بالجول لكل كيلوغرام — عدم استقرار الغلاف الجوي. القيم الأعلى تعني طاقة أكبر للعواصف؛ ويُخفَّف المستوى باحتمال المطر حتى لا يُبالَغ في عدم الاستقرار الجاف." },
    { q: "ما هو ET₀ (البخر-نتح المرجعي)؟", a: "يقدّر ET₀ كم مليمترًا من الماء يفقده سطح عشبي مرجعي يوميًا عبر التبخر والنتح. وهو المقياس القياسي لتخطيط الري: قارنه بالمطر لرؤية الميزان المائي اليومي." },
    { q: "ماذا يدل عليه عجز ضغط البخار (VPD)؟", a: "VPD بالكيلوباسكال هو الفرق بين ما يمكن أن يحمله الهواء من رطوبة وما يحمله فعليًا. النطاق الأمثل (نحو 0.8–1.2 كيلوباسكال) يبقي النتح منتظمًا؛ المنخفض جدًا يشجّع الفطريات، والمرتفع جدًا يسبّب إجهادًا حراريًا." },
    { q: "كيف يُحسب خطر الحرائق؟", a: "يجمع الحرارة والرطوبة المنخفضة والرياح في درجة من 0 إلى 100، ترتفع أكثر بعد فترات الجفاف. وهو دليل عام على قابلية النبات للاشتعال، وليس مؤشرًا رسميًا لخطر الحرائق من جهتك المحلية." },
    { q: "كيف تُشتق توصيات الحديقة؟", a: "تجمع نصائح الري والبذر والجزّ وخطر الفطريات بين رطوبة التربة في منطقة الجذور ودرجة حرارة التربة عند 6 cm مع المطر والبخر-نتح والرطوبة — يصبح البذر مناسبًا عندما تدفأ التربة فوق نحو 8 °C دون صقيع قادم." },
    { q: "من أين تأتي البيانات وكم مرة يتم تحديثها؟", a: "تُحسب اللوحة من بيانات نماذج الطقس العددية عبر Open-Meteo وتُحدَّث تلقائيًا. تعكس كل قيمة أحدث تشغيل نموذج متاح لموقعك الدقيق، وتُظهر شارة منذ متى جرى آخر تحديث." },
  ],
  fa: [
    { q: "رده‌های پروازی VFR، MVFR، IFR و LIFR چه معنایی دارند؟", a: "شرایط پرواز را بر اساس سقف ابر برآوردی و دید طبقه‌بندی می‌کنند: VFR صاف، MVFR مرزی، IFR نیازمند ابزار دقیق و LIFR محدودکننده‌ترین است. تابلو همیشه محدودکننده‌ترینِ این دو را نشان می‌دهد." },
    { q: "خطر رعدوبرق (CAPE) چه چیزی را نشان می‌دهد؟", a: "CAPE — انرژی پتانسیل همرفتی در دسترس، برحسب ژول بر کیلوگرم — ناپایداری جو را می‌سنجد. مقادیر بالاتر یعنی انرژی بیشتر برای توفان؛ سطح آن با احتمال بارش تعدیل می‌شود تا ناپایداری خشک بیش‌ازحد برآورد نشود." },
    { q: "ET₀ (تبخیر-تعرق مرجع) چیست؟", a: "ET₀ برآورد می‌کند یک سطح چمن مرجع روزانه چند میلی‌متر آب را از طریق تبخیر و تعرق از دست می‌دهد. این معیار استاندارد برنامه‌ریزی آبیاری است: آن را با بارش مقایسه کنید تا موازنه آبی روزانه را ببینید." },
    { q: "کمبود فشار بخار (VPD) چه می‌گوید؟", a: "VPD برحسب کیلوپاسکال، اختلاف میان رطوبتی است که هوا می‌تواند نگه دارد و آنچه واقعاً نگه می‌دارد. بازه بهینه (حدود 0.8 تا 1.2 کیلوپاسکال) تعرق را یکنواخت نگه می‌دارد؛ خیلی کم زمینه‌ساز بیماری‌های قارچی می‌شود و خیلی زیاد تنش گرمایی ایجاد می‌کند." },
    { q: "خطر آتش‌سوزی چگونه محاسبه می‌شود؟", a: "دما، رطوبت پایین و باد را در امتیازی 0 تا 100 ترکیب می‌کند که پس از دوره‌های خشک بالاتر می‌رود. این یک راهنمای کلی درباره اشتعال‌پذیری پوشش گیاهی است، نه شاخص رسمی خطر آتش‌سوزی که مرجع محلی شما اعلام می‌کند." },
    { q: "توصیه‌های باغبانی چگونه استخراج می‌شوند؟", a: "توصیه‌های آبیاری، کاشت، چمن‌زنی و خطر قارچ، رطوبت خاک در ناحیه ریشه و دمای خاک در 6 سانتی‌متر را با بارش، تبخیر-تعرق و رطوبت ترکیب می‌کنند — کاشت زمانی مناسب می‌شود که خاک بالای حدود 8 درجه سانتی‌گراد گرم شود و یخبندانی در پیش نباشد." },
    { q: "داده‌ها از کجا می‌آیند و هر چند وقت به‌روزرسانی می‌شوند؟", a: "تابلو از داده‌های مدل‌های عددی هواشناسی از طریق Open-Meteo محاسبه می‌شود و به‌طور خودکار به‌روزرسانی می‌شود. هر مقدار جدیدترین اجرای مدل در دسترس برای موقعیت دقیق شما را نشان می‌دهد و برچسبی نشان می‌دهد آخرین به‌روزرسانی چه زمانی بوده است." },
  ],
  ja: [
    { q: "飛行カテゴリー VFR・MVFR・IFR・LIFR は何を意味しますか？", a: "推定される雲底高度と視程から飛行条件を分類します。VFRは良好、MVFRは限界的、IFRは計器が必要、LIFRが最も厳しい状態です。ボードは常に二つのうち厳しいほうを表示します。" },
    { q: "雷雨リスク（CAPE）は何を示しますか？", a: "CAPE（利用可能対流有効位置エネルギー、J/kg）は大気の不安定さを測ります。値が高いほど雷雨のエネルギーが大きく、乾いた不安定を過大評価しないよう、レベルは降水確率で抑えられます。" },
    { q: "ET₀（基準蒸発散量）とは何ですか？", a: "ET₀は、基準となる芝地が1日に蒸発と蒸散で失う水量をミリ単位で見積もります。灌漑計画の標準指標であり、降水量と比べれば日々の水収支が分かります。" },
    { q: "飽差（VPD）は何を表しますか？", a: "VPD（kPa）は、空気が保持できる水分量と実際の水分量との差です。最適域（およそ0.8〜1.2 kPa）は蒸散を安定させます。低すぎると病害を招き、高すぎると高温ストレスになります。" },
    { q: "火災危険度はどのように算出されますか？", a: "気温・低い湿度・風を0〜100のスコアに統合し、乾燥が続くとさらに上がります。植生の燃えやすさの一般的な目安であり、当局の公式な火災危険度指数ではありません。" },
    { q: "園芸の推奨はどのように導かれますか？", a: "水やり・播種・芝刈り・病害リスクの判定は、根圏の土壌水分と6cmの地温を、降水・蒸発散・湿度と組み合わせます。地温が約8 °Cを超え霜の心配がなければ播種が適期になります。" },
    { q: "データはどこから来て、どのくらいの頻度で更新されますか？", a: "ボードはOpen-Meteoを通じた数値気象モデルのデータから計算され、自動で更新されます。各値は現在地に対する最新の利用可能なモデル実行を反映し、最終更新からの経過をバッジで示します。" },
  ],
  zh: [
    { q: "飞行类别 VFR、MVFR、IFR 和 LIFR 是什么意思？", a: "它们根据估算的云底高度和能见度对飞行条件分级：VFR 晴好、MVFR 临界、IFR 需仪表、LIFR 最受限。面板始终显示两者中更受限的一项。" },
    { q: "雷暴风险（CAPE）表示什么？", a: "CAPE（对流有效位能，单位焦耳每千克）衡量大气的不稳定程度。数值越高，雷暴可用能量越多；为避免高估干性不稳定，等级会随降水概率而缓和。" },
    { q: "什么是 ET₀（参考蒸散量）？", a: "ET₀ 估算参照草面每天通过蒸发和蒸腾损失多少毫米水分。它是灌溉规划的标准尺度：与降水对比即可看出每日水分平衡。" },
    { q: "水汽压差（VPD）说明什么？", a: "VPD（千帕）是空气能容纳的水分与实际含有水分之差。最佳区间（约 0.8–1.2 kPa）可维持稳定蒸腾；过低易生真菌，过高造成高温胁迫。" },
    { q: "火险是如何计算的？", a: "它将气温、低湿度和风综合为 0–100 的分值，干旱后还会升高。这是植被可燃性的一般参考，并非当地部门的官方火险等级。" },
    { q: "园艺建议是如何得出的？", a: "浇水、播种、割草和真菌风险的判断，将根区土壤湿度与 6 厘米地温同降水、蒸散和湿度结合——当地温升至约 8 ℃ 以上且无霜冻时，播种即转为有利。" },
    { q: "数据来自哪里，多久更新一次？", a: "面板由 Open-Meteo 的数值天气模式数据计算，并自动刷新。每个数值都反映你所在位置最新可用的模式运行，并以标记显示距上次更新的时间。" },
  ],
  ko: [
    { q: "비행 범주 VFR, MVFR, IFR, LIFR은 무엇을 의미하나요?", a: "추정 운저 고도와 시정으로 비행 조건을 분류합니다: VFR은 양호, MVFR은 경계, IFR은 계기 필요, LIFR은 가장 제한적입니다. 보드는 항상 둘 중 더 제한적인 값을 표시합니다." },
    { q: "뇌우 위험(CAPE)은 무엇을 나타내나요?", a: "CAPE(가용 대류 잠재 에너지, J/kg)는 대기의 불안정도를 측정합니다. 값이 높을수록 뇌우 에너지가 크며, 비가 없는 불안정 대기를 과대평가하지 않도록 강수 확률로 등급이 완화됩니다." },
    { q: "ET₀(기준 증발산량)이란 무엇인가요?", a: "ET₀은 기준 잔디면이 증발과 증산으로 하루에 잃는 물의 양을 밀리미터로 추정합니다. 관개 계획의 표준 척도로, 강수량과 비교하면 일일 물수지를 알 수 있습니다." },
    { q: "수증기압 부족(VPD)은 무엇을 뜻하나요?", a: "VPD(킬로파스칼)는 공기가 담을 수 있는 수분과 실제 담은 수분의 차이입니다. 최적 범위(약 0.8–1.2 kPa)는 증산을 고르게 유지합니다. 너무 낮으면 곰팡이를, 너무 높으면 고온 스트레스를 유발합니다." },
    { q: "화재 위험은 어떻게 계산되나요?", a: "기온, 낮은 습도, 바람을 0–100 점수로 결합하며 건조한 날이 이어지면 더 높아집니다. 식생의 발화 용이성에 대한 일반적 안내이며, 관할 기관의 공식 산불위험지수는 아닙니다." },
    { q: "정원 권장 사항은 어떻게 도출되나요?", a: "물주기, 파종, 잔디깎기, 곰팡이 위험 판단은 뿌리 구역의 토양 수분과 6cm 지온을 강수, 증발산, 습도와 결합합니다 — 지온이 약 8℃를 넘고 서리가 없을 때 파종이 유리해집니다." },
    { q: "데이터는 어디에서 오고 얼마나 자주 갱신되나요?", a: "보드는 Open-Meteo를 통한 수치예보모델 데이터로 계산되며 자동으로 갱신됩니다. 각 값은 정확한 위치에 대한 최신 가용 모델 실행을 반영하며, 배지가 마지막 갱신 시점을 표시합니다." },
  ],
  vi: [
    { q: "Các hạng bay VFR, MVFR, IFR và LIFR nghĩa là gì?", a: "Chúng phân loại điều kiện bay theo trần mây ước tính và tầm nhìn: VFR là quang đãng, MVFR giáp ranh, IFR cần thiết bị, còn LIFR hạn chế nhất. Bảng luôn hiển thị mức hạn chế hơn trong hai." },
    { q: "Nguy cơ dông (CAPE) cho biết điều gì?", a: "CAPE — thế năng đối lưu khả dụng, tính bằng jun trên kilôgam — đo mức bất ổn định của khí quyển. Giá trị càng cao nghĩa là càng nhiều năng lượng cho dông; mức độ được điều tiết theo xác suất mưa để không phóng đại bất ổn định khô." },
    { q: "ET₀ (bốc thoát hơi tham chiếu) là gì?", a: "ET₀ ước tính một bề mặt cỏ tham chiếu mất bao nhiêu milimét nước mỗi ngày qua bốc hơi và thoát hơi. Đây là thước đo chuẩn để lập kế hoạch tưới: so với lượng mưa để thấy cân bằng nước hằng ngày." },
    { q: "Thâm hụt áp suất hơi (VPD) nói lên điều gì?", a: "VPD, tính bằng kilôpascal, là chênh lệch giữa lượng ẩm không khí có thể chứa và lượng nó thực chứa. Khoảng tối ưu (khoảng 0,8–1,2 kPa) giữ thoát hơi đều; quá thấp dễ nấm, quá cao gây stress nhiệt." },
    { q: "Nguy cơ cháy được tính như thế nào?", a: "Nó kết hợp nhiệt độ, độ ẩm thấp và gió thành điểm 0–100, tăng thêm sau các đợt khô. Đây là chỉ dẫn chung về khả năng bắt lửa của thảm thực vật — không phải chỉ số nguy cơ cháy chính thức của cơ quan địa phương." },
    { q: "Các khuyến nghị làm vườn được rút ra thế nào?", a: "Các gợi ý về tưới, gieo, cắt cỏ và nguy cơ nấm kết hợp độ ẩm đất vùng rễ và nhiệt độ đất ở 6 cm với lượng mưa, bốc thoát hơi và độ ẩm — gieo trở nên thuận lợi khi đất ấm trên khoảng 8 °C và không có sương giá sắp tới." },
    { q: "Dữ liệu đến từ đâu và cập nhật bao lâu một lần?", a: "Bảng được tính từ dữ liệu mô hình thời tiết số qua Open-Meteo và tự động làm mới. Mỗi giá trị phản ánh lần chạy mô hình mới nhất hiện có cho vị trí chính xác của bạn, và một nhãn cho biết đã cập nhật cách đây bao lâu." },
  ],
};

/** FAQ for a locale, falling back to the base language then English. */
export function proFaq(lang: string): ProFaqItem[] {
  return PRO_FAQ[lang] ?? PRO_FAQ[lang.split("-")[0]] ?? PRO_FAQ.en;
}

// ── Intro copy ──────────────────────────────────────────────────────────────
// A short crawlable lead + the board's five metric groups, rendered ABOVE the
// (client, geolocation-gated) board so the page ships real, keyword-rich content
// in its SSR HTML instead of only skeletons. Same editorial-prose / EN-fallback
// contract as the FAQ above (kept out of the i18n-coverage gate on purpose).

export interface ProIntroGroup {
  label: string;
  text: string;
}
export interface ProIntroContent {
  lead: string;
  groups: ProIntroGroup[];
}

export const PRO_INTRO: Record<string, ProIntroContent> = {
  en: {
    lead: "The Pro Weather Board turns the raw numerical forecast for your exact location into 16 specialist metrics — the signals that solar operators, pilots, farmers, sailors and grounds crews actually plan around. Every value is computed live from the latest model run via Open-Meteo and grouped into five themes:",
    groups: [
      { label: "Solar & wind energy", text: "Shortwave solar radiation and a photovoltaic-yield estimate, plus gusts and 80 m wind for turbine and rooftop planning." },
      { label: "Aviation", text: "VFR / MVFR / IFR / LIFR flight categories from cloud ceiling and visibility, alongside storm energy (CAPE) tempered by rain probability." },
      { label: "Agriculture & soil", text: "Root-zone soil moisture, 6 cm soil temperature, reference evapotranspiration (ET₀) and vapour-pressure deficit (VPD), with plain-language watering, sowing and mowing verdicts." },
      { label: "Marine", text: "Wave and swell height for coastal and open-water conditions." },
      { label: "Comfort & atmosphere", text: "Apparent temperature, humidity, surface pressure, visibility and a fire-weather risk score." },
    ],
  },
  de: {
    lead: "Das Pro-Wetterboard verwandelt die numerische Vorhersage für deinen genauen Ort in 16 Fachwerte – die Signale, mit denen Solarbetreiber, Piloten, Landwirte, Segler und Platzwarte tatsächlich planen. Jeder Wert wird live aus dem neuesten Modelllauf über Open-Meteo berechnet und in fünf Themen gruppiert:",
    groups: [
      { label: "Solar- & Windenergie", text: "Kurzwellige Solarstrahlung und eine PV-Ertragsschätzung, dazu Böen und 80-m-Wind für Turbinen- und Dachplanung." },
      { label: "Luftfahrt", text: "Flugkategorien VFR / MVFR / IFR / LIFR aus Wolkenuntergrenze und Sicht, dazu Gewitterenergie (CAPE), gedämpft durch die Regenwahrscheinlichkeit." },
      { label: "Landwirtschaft & Boden", text: "Bodenfeuchte im Wurzelraum, Bodentemperatur in 6 cm, Referenz-Verdunstung (ET₀) und Dampfdruckdefizit (VPD) – mit klaren Hinweisen zu Gießen, Aussaat und Mähen." },
      { label: "Marine", text: "Wellen- und Dünungshöhe für Küsten- und Offenwasser-Bedingungen." },
      { label: "Komfort & Atmosphäre", text: "Gefühlte Temperatur, Luftfeuchte, Luftdruck, Sichtweite und ein Waldbrand-Risikowert." },
    ],
  },
  fr: {
    lead: "Le tableau météo Pro transforme la prévision numérique de votre position exacte en 16 mesures spécialisées — les signaux autour desquels planifient réellement exploitants solaires, pilotes, agriculteurs, marins et personnels d'entretien des terrains. Chaque valeur est calculée en direct à partir du dernier cycle de modèle via Open-Meteo et regroupée en cinq thèmes\u00a0:",
    groups: [
      { label: "Énergie solaire et éolienne", text: "Rayonnement solaire de courtes longueurs d'onde et estimation de production photovoltaïque, plus rafales et vent à 80 m pour la planification des éoliennes et des toitures." },
      { label: "Aviation", text: "Catégories de vol VFR / MVFR / IFR / LIFR d'après le plafond nuageux et la visibilité, avec l'énergie orageuse (CAPE) modérée par la probabilité de pluie." },
      { label: "Agriculture et sol", text: "Humidité du sol dans la zone racinaire, température du sol à 6 cm, évapotranspiration de référence (ET₀) et déficit de pression de vapeur (VPD), avec des conseils clairs d'arrosage, de semis et de tonte." },
      { label: "Marine", text: "Hauteur des vagues et de la houle pour les conditions côtières et de haute mer." },
      { label: "Confort et atmosphère", text: "Température ressentie, humidité, pression, visibilité et un indice de risque d'incendie." },
    ],
  },
  es: {
    lead: "El panel meteorológico Pro convierte el pronóstico numérico de tu ubicación exacta en 16 métricas especializadas: las señales con las que realmente planifican operadores solares, pilotos, agricultores, navegantes y personal de mantenimiento de campos. Cada valor se calcula en directo a partir de la última pasada de modelo vía Open-Meteo y se agrupa en cinco temas:",
    groups: [
      { label: "Energía solar y eólica", text: "Radiación solar de onda corta y una estimación de producción fotovoltaica, además de rachas y viento a 80 m para la planificación de turbinas y cubiertas." },
      { label: "Aviación", text: "Categorías de vuelo VFR / MVFR / IFR / LIFR según el techo de nubes y la visibilidad, junto con la energía tormentosa (CAPE) moderada por la probabilidad de lluvia." },
      { label: "Agricultura y suelo", text: "Humedad del suelo en la zona radicular, temperatura del suelo a 6 cm, evapotranspiración de referencia (ET₀) y déficit de presión de vapor (VPD), con indicaciones claras de riego, siembra y siega." },
      { label: "Marina", text: "Altura de las olas y del mar de fondo para condiciones costeras y de mar abierto." },
      { label: "Confort y atmósfera", text: "Temperatura aparente, humedad, presión, visibilidad y un índice de riesgo de incendio." },
    ],
  },
  it: {
    lead: "Il pannello meteo Pro trasforma le previsioni numeriche della tua posizione esatta in 16 metriche specialistiche: i segnali su cui pianificano davvero operatori del solare, piloti, agricoltori, naviganti e addetti alla manutenzione dei campi. Ogni valore è calcolato in tempo reale dall'ultima corsa del modello via Open-Meteo e raggruppato in cinque temi:",
    groups: [
      { label: "Energia solare ed eolica", text: "Radiazione solare a onde corte e una stima di resa fotovoltaica, oltre a raffiche e vento a 80 m per la pianificazione di turbine e coperture." },
      { label: "Aviazione", text: "Categorie di volo VFR / MVFR / IFR / LIFR in base al plafond nuvoloso e alla visibilità, con l'energia temporalesca (CAPE) mitigata dalla probabilità di pioggia." },
      { label: "Agricoltura e suolo", text: "Umidità del suolo nella zona radicale, temperatura del suolo a 6 cm, evapotraspirazione di riferimento (ET₀) e deficit di pressione di vapore (VPD), con indicazioni chiare di irrigazione, semina e taglio." },
      { label: "Mare", text: "Altezza delle onde e del mare lungo per condizioni costiere e di mare aperto." },
      { label: "Comfort e atmosfera", text: "Temperatura percepita, umidità, pressione, visibilità e un indice di rischio incendio." },
    ],
  },
  pt: {
    lead: "O painel meteorológico Pro transforma a previsão numérica da sua localização exata em 16 métricas especializadas: os sinais com que realmente planeiam operadores solares, pilotos, agricultores, navegantes e equipas de manutenção de campos. Cada valor é calculado em direto a partir da última execução de modelo via Open-Meteo e agrupado em cinco temas:",
    groups: [
      { label: "Energia solar e eólica", text: "Radiação solar de onda curta e uma estimativa de produção fotovoltaica, além de rajadas e vento a 80 m para o planeamento de turbinas e coberturas." },
      { label: "Aviação", text: "Categorias de voo VFR / MVFR / IFR / LIFR consoante o teto de nuvens e a visibilidade, com a energia das trovoadas (CAPE) moderada pela probabilidade de chuva." },
      { label: "Agricultura e solo", text: "Humidade do solo na zona radicular, temperatura do solo a 6 cm, evapotranspiração de referência (ET₀) e défice de pressão de vapor (VPD), com indicações claras de rega, sementeira e corte da relva." },
      { label: "Marítimo", text: "Altura das ondas e da ondulação para condições costeiras e de mar aberto." },
      { label: "Conforto e atmosfera", text: "Temperatura aparente, humidade, pressão, visibilidade e um índice de risco de incêndio." },
    ],
  },
  nl: {
    lead: "Het Pro-weerboard zet de numerieke verwachting voor jouw exacte locatie om in 16 specialistische indicatoren: de signalen waarmee exploitanten van zonneparken, piloten, boeren, zeilers en terreinbeheerders daadwerkelijk plannen. Elke waarde wordt live berekend uit de nieuwste modelrun via Open-Meteo en gegroepeerd in vijf thema's:",
    groups: [
      { label: "Zonne- en windenergie", text: "Kortgolvige zonnestraling en een schatting van de fotovoltaïsche opbrengst, plus windstoten en wind op 80 m voor de planning van windturbines en dakinstallaties." },
      { label: "Luchtvaart", text: "Vluchtcategorieën VFR / MVFR / IFR / LIFR op basis van wolkenplafond en zicht, met onweersenergie (CAPE) getemperd door de regenkans." },
      { label: "Landbouw en bodem", text: "Bodemvochtigheid in de wortelzone, bodemtemperatuur op 6 cm, referentieverdamping (ET₀) en dampdrukdeficit (VPD), met duidelijke aanwijzingen voor water geven, zaaien en maaien." },
      { label: "Maritiem", text: "Golf- en deiningshoogte voor kust- en openwateromstandigheden." },
      { label: "Comfort en atmosfeer", text: "Gevoelstemperatuur, luchtvochtigheid, luchtdruk, zicht en een natuurbrandrisicoscore." },
    ],
  },
  pl: {
    lead: "Tablica pogodowa Pro przekształca numeryczną prognozę dla twojej dokładnej lokalizacji w 16 specjalistycznych wskaźników: sygnałów, według których faktycznie planują operatorzy instalacji słonecznych, piloci, rolnicy, żeglarze i ekipy utrzymujące tereny zielone. Każda wartość jest obliczana na żywo z najnowszego przebiegu modelu przez Open-Meteo i pogrupowana w pięć tematów:",
    groups: [
      { label: "Energia słoneczna i wiatrowa", text: "Krótkofalowe promieniowanie słoneczne i szacunek uzysku fotowoltaicznego, a także porywy i wiatr na 80 m do planowania turbin i dachów." },
      { label: "Lotnictwo", text: "Kategorie lotu VFR / MVFR / IFR / LIFR na podstawie podstawy chmur i widzialności, z energią burzową (CAPE) łagodzoną prawdopodobieństwem deszczu." },
      { label: "Rolnictwo i gleba", text: "Wilgotność gleby w strefie korzeniowej, temperatura gleby na 6 cm, ewapotranspiracja odniesienia (ET₀) i deficyt ciśnienia pary (VPD), z jasnymi wskazówkami dotyczącymi podlewania, siewu i koszenia." },
      { label: "Warunki morskie", text: "Wysokość fali i martwej fali dla warunków przybrzeżnych i pełnomorskich." },
      { label: "Komfort i atmosfera", text: "Temperatura odczuwalna, wilgotność, ciśnienie, widzialność i wskaźnik zagrożenia pożarowego." },
    ],
  },
  ru: {
    lead: "Панель Pro превращает численный прогноз для вашего точного местоположения в 16 специализированных показателей — сигналов, по которым действительно планируют операторы солнечных станций, пилоты, фермеры, моряки и работники по уходу за территориями. Каждое значение рассчитывается в реальном времени по последнему прогону модели через Open-Meteo; все показатели сгруппированы по пяти темам:",
    groups: [
      { label: "Солнечная и ветровая энергия", text: "Коротковолновая солнечная радиация и оценка выработки фотоэлектрических панелей, а также порывы и ветер на 80 м для планирования турбин и крыш." },
      { label: "Авиация", text: "Категории полёта VFR / MVFR / IFR / LIFR по нижней границе облаков и видимости, а также конвективная энергия (CAPE) с поправкой на вероятность дождя." },
      { label: "Сельское хозяйство и почва", text: "Влажность почвы в корневой зоне, температура почвы на 6 см, эталонная эвапотранспирация (ET₀) и дефицит давления пара (VPD), с понятными подсказками по поливу, посеву и кошению." },
      { label: "Море", text: "Высота волн и зыби у побережья и в открытом море." },
      { label: "Комфорт и атмосфера", text: "Ощущаемая температура, влажность, давление, видимость и показатель пожарной опасности." },
    ],
  },
  uk: {
    lead: "Панель Pro перетворює чисельний прогноз для вашого точного розташування на 16 спеціалізованих показників — сигналів, за якими справді планують оператори сонячних станцій, пілоти, фермери, моряки та працівники з догляду за територіями. Кожне значення обчислюється в реальному часі за останнім прогоном моделі через Open-Meteo; усі значення згруповано за п'ятьма темами:",
    groups: [
      { label: "Сонячна та вітрова енергія", text: "Короткохвильова сонячна радіація та оцінка виробітку фотоелектричних панелей, а також пориви й вітер на 80 м для планування турбін і дахів." },
      { label: "Авіація", text: "Категорії польоту VFR / MVFR / IFR / LIFR за нижньою межею хмар і видимістю, з енергією гроз (CAPE), пом'якшеною ймовірністю дощу." },
      { label: "Сільське господарство та ґрунт", text: "Вологість ґрунту в кореневій зоні, температура ґрунту на 6 см, еталонна евапотранспірація (ET₀) і дефіцит тиску пари (VPD), із зрозумілими підказками щодо поливу, сівби й косіння." },
      { label: "Морське", text: "Висота хвиль і брижів для прибережних і відкритих морських умов." },
      { label: "Комфорт і атмосфера", text: "Відчутна температура, вологість, тиск, видимість і показник пожежної небезпеки." },
    ],
  },
  ro: {
    lead: "Panoul meteo Pro transformă prognoza numerică pentru locația ta exactă în 16 metrici specializate: semnalele după care planifică de fapt operatorii solari, piloții, fermierii, navigatorii și echipele de întreținere a terenurilor. Fiecare valoare este calculată în timp real din cea mai recentă rulare de model prin Open-Meteo și grupată în cinci teme:",
    groups: [
      { label: "Energie solară și eoliană", text: "Radiație solară de undă scurtă și o estimare a producției fotovoltaice, plus rafale și vânt la 80 m pentru planificarea turbinelor și a acoperișurilor." },
      { label: "Aviație", text: "Categorii de zbor VFR / MVFR / IFR / LIFR în funcție de plafonul de nori și vizibilitate, cu energia furtunilor (CAPE) temperată de probabilitatea de ploaie." },
      { label: "Agricultură și sol", text: "Umiditatea solului în zona rădăcinilor, temperatura solului la 6 cm, evapotranspirația de referință (ET₀) și deficitul de presiune a vaporilor (VPD), cu indicații clare de udare, semănat și cosit." },
      { label: "Condiții maritime", text: "Înălțimea valurilor și a hulei pentru condiții de coastă și de larg." },
      { label: "Confort și atmosferă", text: "Temperatura resimțită, umiditatea, presiunea, vizibilitatea și un indice de risc de incendiu." },
    ],
  },
  sv: {
    lead: "Pro-vädertavlan omvandlar den numeriska prognosen för din exakta plats till 16 specialiserade mått: de signaler som solkraftsoperatörer, piloter, lantbrukare, seglare och planvårdare faktiskt planerar efter. Varje värde beräknas i realtid från den senaste modellkörningen via Open-Meteo och grupperas i fem teman:",
    groups: [
      { label: "Sol- och vindenergi", text: "Kortvågig solstrålning och en uppskattning av solcellsutbytet, plus byar och vind på 80 m för turbin- och takplanering." },
      { label: "Flyg", text: "Flygkategorier VFR / MVFR / IFR / LIFR utifrån molnbas och sikt, med åskenergi (CAPE) dämpad av regnsannolikheten." },
      { label: "Jordbruk och mark", text: "Markfukt i rotzonen, marktemperatur på 6 cm, referensavdunstning (ET₀) och ångtrycksdeficit (VPD), med tydliga råd om vattning, sådd och klippning." },
      { label: "Marint", text: "Våg- och dyningshöjd för förhållanden vid kusten och på öppet vatten." },
      { label: "Komfort och atmosfär", text: "Upplevd temperatur, luftfuktighet, lufttryck, sikt och en brandriskpoäng." },
    ],
  },
  el: {
    lead: "Ο πίνακας καιρού Pro μετατρέπει την αριθμητική πρόγνωση για την ακριβή σας τοποθεσία σε 16 εξειδικευμένους δείκτες: τα σήματα με βάση τα οποία σχεδιάζουν στην πράξη διαχειριστές φωτοβολταϊκών, πιλότοι, αγρότες, ναυτικοί και συνεργεία συντήρησης γηπέδων. Κάθε τιμή υπολογίζεται ζωντανά από την πιο πρόσφατη εκτέλεση μοντέλου μέσω Open-Meteo και ομαδοποιείται σε πέντε θέματα:",
    groups: [
      { label: "Ηλιακή και αιολική ενέργεια", text: "Ηλιακή ακτινοβολία μικρού μήκους κύματος και εκτίμηση φωτοβολταϊκής απόδοσης, καθώς και ριπές και άνεμος στα 80 m για τον προγραμματισμό ανεμογεννητριών και εγκαταστάσεων σε ταράτσες." },
      { label: "Αεροπορία", text: "Κατηγορίες πτήσης VFR / MVFR / IFR / LIFR με βάση τη βάση των νεφών και την ορατότητα, με την ενέργεια καταιγίδας (CAPE) μετριασμένη από την πιθανότητα βροχής." },
      { label: "Γεωργία και έδαφος", text: "Υγρασία εδάφους στη ζώνη ριζών, θερμοκρασία εδάφους στα 6 cm, εξατμισοδιαπνοή αναφοράς (ET₀) και έλλειμμα πίεσης ατμών (VPD), με σαφείς οδηγίες ποτίσματος, σποράς και κουρέματος." },
      { label: "Θάλασσα", text: "Ύψος κυμάτων και αποθαλασσίας για παράκτιες συνθήκες και συνθήκες ανοιχτής θάλασσας." },
      { label: "Άνεση και ατμόσφαιρα", text: "Αισθητή θερμοκρασία, υγρασία, πίεση, ορατότητα και δείκτης κινδύνου πυρκαγιάς." },
    ],
  },
  sk: {
    lead: "Panel počasia Pro premieňa numerickú predpoveď pre vašu presnú polohu na 16 špecializovaných ukazovateľov: signály, podľa ktorých v praxi plánujú prevádzkovatelia solárnych elektrární, piloti, farmári, námorníci a údržbári ihrísk. Každá hodnota sa počíta naživo z najnovšieho behu modelu cez Open-Meteo a je zoskupená do piatich tém:",
    groups: [
      { label: "Solárna a veterná energia", text: "Krátkovlnné slnečné žiarenie a odhad fotovoltického výnosu, ako aj nárazy vetra a vietor vo výške 80 m na plánovanie veterných turbín a strešných inštalácií." },
      { label: "Letectvo", text: "Letové kategórie VFR / MVFR / IFR / LIFR podľa základne oblačnosti a dohľadnosti, s energiou búrok (CAPE) zmiernenou pravdepodobnosťou dažďa." },
      { label: "Poľnohospodárstvo a pôda", text: "Vlhkosť pôdy v koreňovej zóne, teplota pôdy v hĺbke 6 cm, referenčná evapotranspirácia (ET₀) a deficit tlaku vodnej pary (VPD), s jasnými pokynmi na zalievanie, siatie a kosenie." },
      { label: "More", text: "Výška vĺn a vlnenia pre pobrežné podmienky a podmienky na otvorenom mori." },
      { label: "Komfort a atmosféra", text: "Pocitová teplota, vlhkosť, tlak, dohľadnosť a ukazovateľ požiarneho rizika." },
    ],
  },
  cs: {
    lead: "Panel počasí Pro proměňuje numerickou předpověď pro vaši přesnou polohu na 16 specializovaných ukazatelů: signály, podle kterých v praxi plánují provozovatelé solárních elektráren, piloti, farmáři, námořníci a údržbáři hřišť. Každá hodnota se počítá naživo z nejnovějšího běhu modelu přes Open-Meteo a je seskupena do pěti témat:",
    groups: [
      { label: "Solární a větrná energie", text: "Krátkovlnné sluneční záření a odhad fotovoltaického výnosu, a také nárazy a vítr v 80 m pro plánování větrných turbín a střešních instalací." },
      { label: "Letectví", text: "Letové kategorie VFR / MVFR / IFR / LIFR podle základny oblačnosti a dohlednosti, s energií bouřek (CAPE) zmírněnou pravděpodobností deště." },
      { label: "Zemědělství a půda", text: "Vlhkost půdy v kořenové zóně, teplota půdy v hloubce 6 cm, referenční evapotranspirace (ET₀) a deficit tlaku vodní páry (VPD), s jasnými pokyny k zalévání, setí a sečení." },
      { label: "Moře", text: "Výška vln a vlnění pro pobřežní podmínky a podmínky na otevřeném moři." },
      { label: "Komfort a atmosféra", text: "Pocitová teplota, vlhkost, tlak, dohlednost a ukazatel požárního rizika." },
    ],
  },
  da: {
    lead: "Pro-vejrtavlen omdanner den numeriske prognose for din nøjagtige placering til 16 specialiserede mål: de signaler, som solkraftoperatører, piloter, landmænd, sejlere og baneplejere faktisk planlægger efter. Hver værdi beregnes live fra den nyeste modelkørsel via Open-Meteo og grupperes i fem temaer:",
    groups: [
      { label: "Sol- og vindenergi", text: "Kortbølget solstråling og et estimat af solcelleudbyttet, samt vindstød og vind i 80 m til turbine- og tagplanlægning." },
      { label: "Luftfart", text: "Flyvekategorier VFR / MVFR / IFR / LIFR ud fra skybase og sigtbarhed, med tordenenergi (CAPE) dæmpet af regnsandsynligheden." },
      { label: "Landbrug og jord", text: "Jordfugt i rodzonen, jordtemperatur i 6 cm, referencefordampning (ET₀) og damptryksunderskud (VPD), med tydelige anvisninger om vanding, såning og slåning." },
      { label: "Marint", text: "Bølge- og dønningshøjde for kyst- og åbenvandsforhold." },
      { label: "Komfort og atmosfære", text: "Følt temperatur, luftfugtighed, lufttryk, sigtbarhed og en brandrisikoscore." },
    ],
  },
  nb: {
    lead: "Pro-værtavlen gjør den numeriske prognosen for din nøyaktige plassering om til 16 spesialiserte mål: signalene som solkraftoperatører, piloter, bønder, seilere og baneansvarlige faktisk planlegger etter. Hver verdi beregnes live fra den nyeste modellkjøringen via Open-Meteo og grupperes i fem temaer:",
    groups: [
      { label: "Sol- og vindenergi", text: "Kortbølget solstråling og et anslag over solcelleutbyttet, samt vindkast og vind i 80 m høyde til planlegging av vindturbiner og takanlegg." },
      { label: "Luftfart", text: "Flykategorier VFR / MVFR / IFR / LIFR ut fra skybase og sikt, med tordenenergi (CAPE) dempet av regnsannsynligheten." },
      { label: "Landbruk og jord", text: "Jordfuktighet i rotsonen, jordtemperatur i 6 cm, referansefordamping (ET₀) og damptrykksunderskudd (VPD), med tydelige anvisninger om vanning, såing og klipping." },
      { label: "Hav", text: "Bølge- og dønningshøyde langs kysten og på åpent hav." },
      { label: "Komfort og atmosfære", text: "Følt temperatur, luftfuktighet, lufttrykk, sikt og en brannrisikoscore." },
    ],
  },
  fi: {
    lead: "Pro-säätaulu muuntaa tarkan sijaintisi numeerisen ennusteen 16 erikoistuneeksi mittariksi: signaaleiksi, joiden mukaan aurinkovoimaloiden operaattorit, lentäjät, viljelijät, purjehtijat ja kenttähuoltajat todella suunnittelevat. Jokainen arvo lasketaan reaaliaikaisesti uusimmasta malliajosta Open-Meteon kautta ja ryhmitellään viiteen teemaan:",
    groups: [
      { label: "Aurinko- ja tuulienergia", text: "Lyhytaaltoinen auringonsäteily ja arvio aurinkosähkön tuotosta sekä puuskat ja tuuli 80 metrissä turbiini- ja kattosuunnitteluun." },
      { label: "Ilmailu", text: "Lentoluokat VFR / MVFR / IFR / LIFR pilvikorkeuden ja näkyvyyden mukaan, ukkosenergia (CAPE) sateen todennäköisyydellä tasoitettuna." },
      { label: "Maatalous ja maaperä", text: "Maaperän kosteus juuristovyöhykkeellä, maalämpötila 6 cm:ssä, referenssihaihdunta (ET₀) ja vesihöyryn kyllästysvajaus (VPD), selkein ohjein kastelusta, kylvöstä ja ruohonleikkuusta." },
      { label: "Meri", text: "Aallon ja maininkien korkeus rannikko- ja avomeriolosuhteisiin." },
      { label: "Mukavuus ja ilmakehä", text: "Tuntuva lämpötila, kosteus, paine, näkyvyys ja paloriskipisteet." },
    ],
  },
  hu: {
    lead: "A Pro időjárási tábla a pontos helyed numerikus előrejelzését 16 szakosított mutatóvá alakítja: azokká a jelzésekké, amelyek szerint a napelemes üzemeltetők, pilóták, gazdálkodók, tengerészek és pályakarbantartók valóban terveznek. Minden értéket valós időben, a legfrissebb modellfutásból számítunk ki az Open-Meteón keresztül, és öt témába soroljuk:",
    groups: [
      { label: "Nap- és szélenergia", text: "Rövidhullámú napsugárzás és fotovoltaikus hozambecslés, valamint széllökések és szél 80 méteren a turbina- és tetőtervezéshez." },
      { label: "Repülés", text: "VFR / MVFR / IFR / LIFR repülési kategóriák a felhőalap és a látótávolság alapján, a zivatarenergiát (CAPE) az esővalószínűséggel mérsékelve." },
      { label: "Mezőgazdaság és talaj", text: "Talajnedvesség a gyökérzónában, talajhőmérséklet 6 cm-en, referencia-evapotranszspiráció (ET₀) és gőznyomáshiány (VPD), világos útmutatással az öntözésről, vetésről és fűnyírásról." },
      { label: "Tengeri", text: "Hullám- és holthullám-magasság parti és nyílt vízi viszonyokhoz." },
      { label: "Komfort és légkör", text: "Hőérzet, páratartalom, nyomás, látótávolság és tűzkockázati pontszám." },
    ],
  },
  bg: {
    lead: "Про таблото за време превръща числената прогноза за точното ви местоположение в 16 специализирани показателя: сигналите, по които реално планират операторите на соларни централи, пилотите, фермерите, моряците и поддръжката на терени. Всяка стойност се изчислява на живо от най-новото изпълнение на модела през Open-Meteo и е групирана в пет теми:",
    groups: [
      { label: "Слънчева и вятърна енергия", text: "Късовълнова слънчева радиация и оценка на фотоволтаичния добив, както и пориви и вятър на 80 м за планиране на вятърни турбини и покривни инсталации." },
      { label: "Авиация", text: "Летателни категории VFR / MVFR / IFR / LIFR според долната граница на облаците и видимостта, с енергията на бурите (CAPE), смекчена от вероятността за дъжд." },
      { label: "Земеделие и почва", text: "Влажност на почвата в кореновата зона, температура на почвата на 6 см, референтна евапотранспирация (ET₀) и дефицит на парното налягане (VPD), с ясни указания за поливане, сеитба и косене." },
      { label: "Море", text: "Височина на вълните и на мъртвото вълнение за крайбрежни и открити морски условия." },
      { label: "Комфорт и атмосфера", text: "Усещана температура, влажност, налягане, видимост и показател за риск от пожар." },
    ],
  },
  hr: {
    lead: "Pro ploča vremena pretvara numeričku prognozu za vašu točnu lokaciju u 16 specijaliziranih pokazatelja: signale prema kojima doista planiraju operateri solarnih elektrana, piloti, poljoprivrednici, jedriličari i održavatelji terena. Svaka se vrijednost izračunava uživo iz najnovijeg izvođenja modela putem Open-Meteo i grupirana je u pet tema:",
    groups: [
      { label: "Solarna i vjetroenergija", text: "Kratkovalno Sunčevo zračenje i procjena fotonaponskog prinosa, kao i udari i vjetar na 80 m za planiranje turbina i krovova." },
      { label: "Zrakoplovstvo", text: "Kategorije leta VFR / MVFR / IFR / LIFR prema bazi oblaka i vidljivosti, s energijom grmljavine (CAPE) ublaženom vjerojatnošću kiše." },
      { label: "Poljoprivreda i tlo", text: "Vlaga tla u zoni korijena, temperatura tla na 6 cm, referentna evapotranspiracija (ET₀) i deficit tlaka vodene pare (VPD), s jasnim uputama za zalijevanje, sjetvu i košnju." },
      { label: "More", text: "Visina valova i mrtvog mora za obalne uvjete i uvjete otvorenog mora." },
      { label: "Udobnost i atmosfera", text: "Osjetna temperatura, vlažnost, tlak, vidljivost i pokazatelj rizika od požara." },
    ],
  },
  sl: {
    lead: "Pro vremenska plošča spremeni numerično napoved za vašo natančno lokacijo v 16 specializiranih kazalnikov: signale, po katerih dejansko načrtujejo upravljavci sončnih elektrarn, piloti, kmetje, jadralci in vzdrževalci igrišč. Vsaka vrednost se izračuna v živo iz najnovejšega zagona modela prek Open-Meteo in je razvrščena v pet tem:",
    groups: [
      { label: "Sončna in vetrna energija", text: "Kratkovalovno sončno sevanje in ocena fotonapetostnega donosa ter sunki in veter na 80 m za načrtovanje turbin in streh." },
      { label: "Letalstvo", text: "Letalske kategorije VFR / MVFR / IFR / LIFR glede na spodnjo mejo oblakov in vidljivost, z energijo neviht (CAPE), ublaženo z verjetnostjo dežja." },
      { label: "Kmetijstvo in tla", text: "Vlaga tal v koreninskem območju, temperatura tal na 6 cm, referenčna evapotranspiracija (ET₀) in primanjkljaj parnega tlaka (VPD), z jasnimi napotki za zalivanje, setev in košnjo." },
      { label: "Morsko", text: "Višina valov in mrtvega valovanja za obalne razmere in razmere na odprtem morju." },
      { label: "Udobje in ozračje", text: "Občutena temperatura, vlažnost, tlak, vidnost in kazalnik požarne ogroženosti." },
    ],
  },
  et: {
    lead: "Pro ilmatahvel muudab sinu täpse asukoha numbrilise prognoosi 16 spetsialiseeritud näitajaks: signaalideks, mille järgi tegelikult planeerivad päikeseelektrijaamade operaatorid, piloodid, põllumehed, purjetajad ja väljakuhooldajad. Iga väärtus arvutatakse reaalajas uusimast mudelijooksust Open-Meteo kaudu ja rühmitatakse viide teemasse:",
    groups: [
      { label: "Päikese- ja tuuleenergia", text: "Lühilaineline päikesekiirgus ja päikesepaneelide toodangu hinnang ning puhangud ja tuul 80 m kõrgusel turbiinide ja katuste planeerimiseks." },
      { label: "Lennundus", text: "Lennukategooriad VFR / MVFR / IFR / LIFR pilvede alumise piiri ja nähtavuse järgi, äikeseenergiaga (CAPE), mida vihma tõenäosus pehmendab." },
      { label: "Põllumajandus ja muld", text: "Mulla niiskus juurevööndis, mulla temperatuur 6 cm sügavusel, võrdlus-evapotranspiratsioon (ET₀) ja veeauru rõhu puudujääk (VPD), selgete juhistega kastmise, külvi ja niitmise kohta." },
      { label: "Merendus", text: "Lainete ja ummiklainete kõrgus ranniku- ja avamere tingimusteks." },
      { label: "Mugavus ja atmosfäär", text: "Tajutav temperatuur, niiskus, rõhk, nähtavus ja tuleohu näitaja." },
    ],
  },
  lv: {
    lead: "Pro laika panelis pārvērš jūsu precīzās atrašanās vietas skaitlisko prognozi 16 specializētos rādītājos: signālos, pēc kuriem patiešām plāno saules elektrostaciju operatori, piloti, lauksaimnieki, jūrnieki un laukumu uzturētāji. Katra vērtība tiek aprēķināta reāllaikā no jaunākā modeļa palaidiena, izmantojot Open-Meteo, un ir sagrupēta piecās tēmās:",
    groups: [
      { label: "Saules un vēja enerģija", text: "Īsviļņu saules starojums un fotoelektriskās ražas novērtējums, kā arī brāzmas un vējš 80 m augstumā turbīnu un jumtu plānošanai." },
      { label: "Aviācija", text: "Lidojuma kategorijas VFR / MVFR / IFR / LIFR pēc mākoņu apakšējās robežas un redzamības, ar pērkona negaisa enerģiju (CAPE), ko mīkstina lietus varbūtība." },
      { label: "Lauksaimniecība un augsne", text: "Augsnes mitrums sakņu zonā, augsnes temperatūra 6 cm dziļumā, atsauces evapotranspirācija (ET₀) un tvaika spiediena deficīts (VPD), ar skaidriem norādījumiem par laistīšanu, sēju un pļaušanu." },
      { label: "Jūras", text: "Viļņu un mirušā viļņojuma augstums piekrastes un atklātas jūras apstākļiem." },
      { label: "Komforts un atmosfēra", text: "Sajustā temperatūra, mitrums, spiediens, redzamība un ugunsgrēka riska rādītājs." },
    ],
  },
  lt: {
    lead: "Pro orų lenta paverčia jūsų tikslios vietos skaitinę prognozę 16 specializuotų rodiklių: signalais, pagal kuriuos iš tikrųjų planuoja saulės elektrinių operatoriai, pilotai, ūkininkai, jūrininkai ir aikštynų prižiūrėtojai. Kiekviena vertė apskaičiuojama tikruoju laiku iš naujausio modelio paleidimo per Open-Meteo ir sugrupuota į penkias temas:",
    groups: [
      { label: "Saulės ir vėjo energija", text: "Trumpabangė saulės spinduliuotė ir fotovoltinio našumo įvertis bei gūsiai ir vėjas 80 m aukštyje turbinų ir stogų planavimui." },
      { label: "Aviacija", text: "Skrydžio kategorijos VFR / MVFR / IFR / LIFR pagal debesų apatinę ribą ir matomumą, su perkūnijos energija (CAPE), sušvelninta lietaus tikimybe." },
      { label: "Žemės ūkis ir dirvožemis", text: "Dirvožemio drėgmė šaknų zonoje, dirvožemio temperatūra 6 cm gylyje, etaloninis garavimas (ET₀) ir garų slėgio deficitas (VPD), su aiškiais nurodymais dėl laistymo, sėjos ir pjovimo." },
      { label: "Jūrinė", text: "Bangų ir bangavimo aukštis pakrantės ir atviros jūros sąlygoms." },
      { label: "Komfortas ir atmosfera", text: "Juntamoji temperatūra, drėgmė, slėgis, matomumas ir gaisro rizikos rodiklis." },
    ],
  },
  ca: {
    lead: "El tauler meteorològic Pro converteix la previsió numèrica de la teva ubicació exacta en 16 mètriques especialitzades: els senyals amb què realment planifiquen operadors solars, pilots, agricultors, navegants i personal de manteniment de terrenys. Cada valor es calcula en directe a partir de l'última execució de model mitjançant Open-Meteo i s'agrupa en cinc temes:",
    groups: [
      { label: "Energia solar i eòlica", text: "Radiació solar d'ona curta i una estimació del rendiment fotovoltaic, a més de ratxes i vent a 80 m per a la planificació de turbines i cobertes." },
      { label: "Aviació", text: "Categories de vol VFR / MVFR / IFR / LIFR segons el sostre de núvols i la visibilitat, amb l'energia de les tempestes (CAPE) moderada per la probabilitat de pluja." },
      { label: "Agricultura i sòl", text: "Humitat del sòl a la zona radicular, temperatura del sòl a 6 cm, evapotranspiració de referència (ET₀) i dèficit de pressió de vapor (VPD), amb indicacions clares de reg, sembra i sega." },
      { label: "Marí", text: "Alçada de les ones i del mar de fons per a condicions costaneres i de mar obert." },
      { label: "Confort i atmosfera", text: "Sensació tèrmica, humitat, pressió, visibilitat i un índex de risc d'incendi." },
    ],
  },
  is: {
    lead: "Pro-veðurtaflan breytir tölulegu spánni fyrir nákvæma staðsetningu þína í 16 sérhæfða mælikvarða: merkin sem sólarorkurekendur, flugmenn, bændur, siglingamenn og vallarumsjónarmenn skipuleggja raunverulega eftir. Hvert gildi er reiknað í rauntíma úr nýjustu líkankeyrslu gegnum Open-Meteo og flokkað í fimm þemu:",
    groups: [
      { label: "Sólar- og vindorka", text: "Skammbylgju sólargeislun og mat á sólarrafmagnsafköstum, ásamt hviðum og vindi í 80 m fyrir skipulagningu hverfla og þaka." },
      { label: "Flug", text: "Flugflokkar VFR / MVFR / IFR / LIFR út frá skýjabotni og skyggni, með þrumuveðursorku (CAPE) sem rigningarlíkur milda." },
      { label: "Landbúnaður og jarðvegur", text: "Jarðvegsraki í rótarsvæði, jarðvegshiti í 6 cm, viðmiðunaruppgufun (ET₀) og gufuþrýstingshalli (VPD), með skýrum leiðbeiningum um vökvun, sáningu og slátt." },
      { label: "Haf og sjór", text: "Öldu- og undiröldu hæð fyrir strand- og úthafsaðstæður." },
      { label: "Þægindi og andrúmsloft", text: "Upplifaður hiti, raki, þrýstingur, skyggni og brunahættustig." },
    ],
  },
  tr: {
    lead: "Pro hava durumu panosu, tam konumunuzun sayısal tahminini 16 özel ölçüme dönüştürür: güneş enerjisi operatörlerinin, pilotların, çiftçilerin, denizcilerin ve saha bakım ekiplerinin planlarını gerçekten dayandırdığı sinyaller. Her değer, Open-Meteo aracılığıyla en son model çalıştırmasından canlı olarak hesaplanır ve beş temada gruplanır:",
    groups: [
      { label: "Güneş ve rüzgâr enerjisi", text: "Kısa dalga güneş radyasyonu ve fotovoltaik verim tahmini, ayrıca türbin ve çatı planlaması için hamleler ve 80 m'de rüzgâr." },
      { label: "Havacılık", text: "Bulut tabanı ve görüşe göre VFR / MVFR / IFR / LIFR uçuş kategorileri, yağmur olasılığıyla yumuşatılmış fırtına enerjisi (CAPE) ile." },
      { label: "Tarım ve toprak", text: "Kök bölgesinde toprak nemi, 6 cm'de toprak sıcaklığı, referans buharlaşma-terleme (ET₀) ve buhar basıncı açığı (VPD), sulama, ekim ve biçme için net yönlendirmelerle." },
      { label: "Deniz", text: "Kıyı ve açık deniz koşulları için dalga ve ölü dalga yüksekliği." },
      { label: "Konfor ve atmosfer", text: "Hissedilen sıcaklık, nem, basınç, görüş ve yangın riski puanı." },
    ],
  },
  vi: {
    lead: "Bảng thời tiết Pro biến dự báo số cho vị trí chính xác của bạn thành 16 chỉ số chuyên biệt: những tín hiệu mà nhà vận hành điện mặt trời, phi công, nông dân, thủy thủ và người bảo trì sân bãi thực sự dùng để lập kế hoạch. Mỗi giá trị được tính trực tiếp từ lần chạy mô hình mới nhất qua Open-Meteo và được nhóm thành năm chủ đề:",
    groups: [
      { label: "Năng lượng mặt trời và gió", text: "Bức xạ mặt trời sóng ngắn và ước tính sản lượng quang điện, cùng giật và gió ở 80 m cho việc lập kế hoạch tua-bin và mái nhà." },
      { label: "Hàng không", text: "Các hạng bay VFR / MVFR / IFR / LIFR theo trần mây và tầm nhìn, với năng lượng dông (CAPE) được làm dịu bởi xác suất mưa." },
      { label: "Nông nghiệp và đất", text: "Độ ẩm đất vùng rễ, nhiệt độ đất ở 6 cm, bốc thoát hơi tham chiếu (ET₀) và thâm hụt áp suất hơi (VPD), với hướng dẫn rõ ràng về tưới, gieo và cắt cỏ." },
      { label: "Biển", text: "Chiều cao sóng và sóng lừng cho điều kiện ven bờ và ngoài khơi." },
      { label: "Tiện nghi và khí quyển", text: "Nhiệt độ cảm nhận, độ ẩm, áp suất, tầm nhìn và điểm rủi ro cháy." },
    ],
  },
  ja: {
    lead: "Pro 気象ボードは、現在地の数値予報を 16 の専門的な指標に変えます。太陽光発電の運用者・パイロット・農家・船乗り・施設管理者が実際に計画の拠り所とするシグナルです。各値は Open-Meteo 経由の最新のモデル実行からリアルタイムで計算され、5 つのテーマに分類されます。",
    groups: [
      { label: "太陽光・風力エネルギー", text: "短波日射と太陽光発電量の見積もり、加えてタービンや屋根の計画のための 80 m の突風と風。" },
      { label: "航空", text: "雲底と視程に基づく VFR / MVFR / IFR / LIFR 飛行区分。降水確率で和らげた雷雨エネルギー（CAPE）を伴います。" },
      { label: "農業・土壌", text: "根圏の土壌水分、深さ 6 cm の地温、基準蒸発散量（ET₀）、飽差（VPD）。灌水・播種・刈り取りの明確な指針付き。" },
      { label: "海洋", text: "沿岸および外洋の条件のための波とうねりの高さ。" },
      { label: "快適性・大気", text: "体感温度、湿度、気圧、視程、火災危険度スコア。" },
    ],
  },
  zh: {
    lead: "Pro 气象面板将你精确位置的数值预报转化为 16 项专业指标：太阳能运营方、飞行员、农户、船员和场地维护人员真正据以规划的信号。每个数值都通过 Open-Meteo 从最新的模式运行实时计算，并归为五个主题：",
    groups: [
      { label: "太阳能与风能", text: "短波太阳辐射和光伏产出估算，以及用于风机和屋顶规划的阵风与 80 米高度风速。" },
      { label: "航空", text: "根据云底高度和能见度划分的 VFR / MVFR / IFR / LIFR 飞行类别，配以由降雨概率调和的雷暴能量（CAPE）。" },
      { label: "农业与土壤", text: "根区土壤湿度、6 厘米地温、参考蒸散量（ET₀）和水汽压差（VPD），并附浇灌、播种和割草的明确指引。" },
      { label: "海洋", text: "沿海和外海条件的浪高与涌浪高度。" },
      { label: "舒适度与大气", text: "体感温度、湿度、气压、能见度和火险评分。" },
    ],
  },
  ko: {
    lead: "Pro 기상 보드는 정확한 위치의 수치 예보를 16개의 전문 지표로 바꿉니다: 태양광 운영자, 조종사, 농부, 항해자, 경기장 관리자가 실제로 계획의 근거로 삼는 신호입니다. 각 값은 Open-Meteo를 통해 최신 모델 실행에서 실시간으로 계산되어 다섯 가지 주제로 묶입니다.",
    groups: [
      { label: "태양광·풍력 에너지", text: "단파 일사와 태양광 발전량 추정, 그리고 터빈 및 옥상 설비 계획을 위한 돌풍과 80m 고도 풍속." },
      { label: "항공", text: "운저 고도와 시정에 따른 VFR / MVFR / IFR / LIFR 비행 범주, 강수 확률로 보정한 뇌우 에너지(CAPE) 포함." },
      { label: "농업·토양", text: "뿌리 구역의 토양 수분, 6cm 지온, 기준 증발산량(ET₀), 수증기압 부족(VPD), 물주기·파종·잔디깎기에 대한 명확한 지침 포함." },
      { label: "해양", text: "연안과 외해 조건을 위한 파고와 너울 높이." },
      { label: "쾌적성·대기", text: "체감 온도, 습도, 기압, 시정, 화재 위험 점수." },
    ],
  },
  ar: {
    lead: "تحوّل لوحة الطقس Pro التوقعات العددية لموقعك الدقيق إلى 16 مقياسًا متخصصًا: الإشارات التي يخطّط وفقها فعليًا مشغّلو الطاقة الشمسية والطيّارون والمزارعون والبحّارة والقائمون على صيانة الملاعب. تُحسب كل قيمة مباشرةً من أحدث تشغيل للنموذج عبر Open-Meteo وتُجمَّع في خمسة محاور:",
    groups: [
      { label: "الطاقة الشمسية والرياح", text: "الإشعاع الشمسي قصير الموجة وتقدير مردود الطاقة الكهروضوئية، بالإضافة إلى الهبّات والرياح عند 80 م لتخطيط التوربينات والأسطح." },
      { label: "الطيران", text: "فئات الطيران VFR / MVFR / IFR / LIFR بناءً على قاعدة السحب ومدى الرؤية، مع طاقة العواصف الرعدية (CAPE) مُلطَّفة باحتمال المطر." },
      { label: "الزراعة والتربة", text: "رطوبة التربة في منطقة الجذور، وحرارة التربة عند 6 cm، والتبخر-النتح المرجعي (ET₀)، وعجز ضغط البخار (VPD)، مع إرشادات واضحة للري والبذر والجزّ." },
      { label: "بحري", text: "ارتفاع الأمواج والموج البعيد لظروف الساحل والبحر المفتوح." },
      { label: "الراحة والغلاف الجوي", text: "الحرارة المحسوسة والرطوبة والضغط ومدى الرؤية ودرجة خطر الحريق." },
    ],
  },
  fa: {
    lead: "تابلوی هوای Pro پیش‌بینی عددی مکان دقیق شما را به 16 سنجه تخصصی بدل می‌کند: سیگنال‌هایی که بهره‌برداران خورشیدی، خلبانان، کشاورزان، دریانوردان و مسئولان نگهداری زمین‌های ورزشی واقعاً بر پایه آن‌ها برنامه‌ریزی می‌کنند. هر مقدار به‌صورت زنده از آخرین اجرای مدل از طریق Open-Meteo محاسبه و در پنج محور دسته‌بندی می‌شود:",
    groups: [
      { label: "انرژی خورشیدی و بادی", text: "تابش خورشیدی موج‌کوتاه و برآورد بازده فتوولتائیک، و نیز تندبادها و باد در 80 متری برای برنامه‌ریزی توربین‌ها و بام‌ها." },
      { label: "هوانوردی", text: "رده‌های پرواز VFR / MVFR / IFR / LIFR بر پایه سقف ابر و دید، با انرژی توفان تندری (CAPE) که با احتمال باران تعدیل می‌شود." },
      { label: "کشاورزی و خاک", text: "رطوبت خاک در ناحیه ریشه، دمای خاک در 6 سانتی‌متری، تبخیر-تعرق مرجع (ET₀) و کمبود فشار بخار (VPD)، با راهنمایی روشن برای آبیاری، کاشت و چمن‌زنی." },
      { label: "دریایی", text: "ارتفاع موج و خیزاب برای شرایط ساحلی و دریای آزاد." },
      { label: "آسایش و جو", text: "دمای محسوس، رطوبت، فشار، دید و امتیاز خطر آتش‌سوزی." },
    ],
  },
};

/** Intro copy for a locale, falling back to the base language then English. */
/** True when /pro is NATIVELY translated for `lang` (intro AND FAQ present, not an
 *  English fallback) — drives per-locale indexability of the localized /<lang>/pro twin
 *  (see localizedViewMetadata; mirrors isViewTranslated for the VIEW_SEO app-views). */
export function hasProLocale(lang: string): boolean {
  if (lang === "en" || lang === "en-US") return true;
  const base = lang.split("-")[0];
  return (lang in PRO_FAQ || base in PRO_FAQ) && (lang in PRO_INTRO || base in PRO_INTRO);
}

export function proIntro(lang: string): ProIntroContent {
  return PRO_INTRO[lang] ?? PRO_INTRO[lang.split("-")[0]] ?? PRO_INTRO.en;
}
