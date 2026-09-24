import type { PageLang } from "@/lib/seo/i18n-seo";
import { frInterpolate } from "./fr-liaison";

/**
 * ── Prosa fuer den /air-quality HUB ────────────────────────────────────────────────────────
 *
 * Befund 18.09.2026: 217 Woerter, gleiches Muster wie beim Pollen-Hub. Die Seite sagte „Sie
 * fuehrt mit dem Gesamtindex, dann dem treibenden Schadstoff" — und weder der Gesamtindex
 * noch der treibende Schadstoff standen darauf.
 *
 * Zwei Sorten Text, wie beim Pollen-Hub nebenan:
 *  1. Satzbausteine fuer die LIVE-Zeile am Besucherort (hub-place-block.ts).
 *  2. WHO-RICHTWERT GEGEN EU-GRENZWERT — der Absatz, der erklaert, warum „gut" nach dem
 *     europaeischen Index nicht automatisch „gesund" heisst. Das steht auf keiner deutschen
 *     Wettbewerberseite, und es ist die ehrlichste Sache, die eine Luftqualitaetsseite sagen
 *     kann.
 *
 * Die Zahlen im Kasten sind belegt: WHO-Leitlinien 2021 (PM2,5 5 µg/m³, PM10 15, NO₂ 10 —
 * jeweils Jahresmittel), EU-Richtlinie 2008/50/EG (25 / 40 / 40), und die Neufassung
 * (EU) 2024/2881 senkt ab 2030 auf 10 / 20 / 20. Sie stehen NICHT in den Uebersetzungen,
 * sondern einmal als Daten in AIR_LIMITS — eine Zahl, die 34-mal abgeschrieben wird, ist eine
 * Zahl, die 34-mal driften kann.
 *
 * Kurzlabels (Europaeischer AQI, Schadstoffe, 24-Std-Spitze) kommen aus seo-page-labels und
 * werden hier nicht wiederholt.
 */

export const AIR_HUB_COPY_EN: Record<string, string> = {
  sentAqi: "Air in {city} today: {band} — US AQI {aqi}, European AQI {eu} ({euBand}).",
  // Ohne aufgeloesten Ortsnamen (Ortsverzeichnis nicht erreichbar): derselbe Satz ohne Namen,
  // statt eines Satzes mit einer Luecke darin.
  sentAqiHere: "Air here today: {band} — US AQI {aqi}, European AQI {eu} ({euBand}).",
  sentDominant: "The largest burden comes from {pollutant} at {value} µg/m³ ({level}).",
  sentPm: "Particulates stand at {pm25} µg/m³ PM2.5 and {pm10} µg/m³ PM10 — {verdict}.",
  pmWho: "below the WHO annual guideline of 5 µg/m³",
  pmEu: "between the WHO annual guideline of 5 µg/m³ and the EU limit of 25",
  pmOver: "above the EU limit of 25 µg/m³",
  nowTitle: "Air quality right now where you are",
  allValues: "All air quality values for {city}",
  limitsTitle: "WHO guidelines versus EU limits",
  limitsLead:
    "Two sets of numbers describe the same air. The World Health Organization publishes health-based guideline values: the concentration below which no harm is measurable. The European Union sets legally binding limit values, which weigh health against what is technically and economically achievable. Since 2021 the WHO guideline for fine particulates has been 5 µg/m³ as an annual mean — the EU limit in force is five times higher.",
  limitsNote:
    "That gap is why a city can sit in the “Good” band of the European index and still be above the level the WHO considers safe: the band measures compliance with European policy, not with medical evidence. The revised EU directive closes half the distance from 2030. Until then, read the band as a legal statement and the raw µg/m³ figure as the health one.",
  colWho: "WHO guideline",
  colEu: "EU limit",
  colEu2030: "EU from 2030",
  colMetric: "Annual mean",
};

export const AIR_HUB_COPY: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    sentAqi: "Die Luft in {city} heute: {band} – US AQI {aqi}, Europäischer AQI {eu} ({euBand}).",
    sentAqiHere: "Die Luft hier heute: {band} – US AQI {aqi}, Europäischer AQI {eu} ({euBand}).",
    sentDominant: "Die größte Belastung geht von {pollutant} aus, mit {value} µg/m³ ({level}).",
    sentPm: "Feinstaub liegt bei {pm25} µg/m³ PM2,5 und {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "unter dem WHO-Jahresrichtwert von 5 µg/m³",
    pmEu: "zwischen dem WHO-Jahresrichtwert von 5 µg/m³ und dem EU-Grenzwert von 25",
    pmOver: "über dem EU-Grenzwert von 25 µg/m³",
    nowTitle: "Luftqualität an deinem Standort",
    allValues: "Alle Luftwerte für {city}",
    limitsTitle: "WHO-Richtwerte gegen EU-Grenzwerte",
    limitsLead:
      "Zwei Zahlenwerke beschreiben dieselbe Luft. Die Weltgesundheitsorganisation veröffentlicht gesundheitsbasierte Richtwerte: die Konzentration, unterhalb derer kein Schaden messbar ist. Die Europäische Union setzt rechtsverbindliche Grenzwerte, die Gesundheit gegen das technisch und wirtschaftlich Machbare abwägen. Seit 2021 liegt der WHO-Richtwert für Feinstaub bei 5 µg/m³ im Jahresmittel – der geltende EU-Grenzwert ist fünfmal so hoch.",
    limitsNote:
      "Diese Lücke ist der Grund, warum eine Stadt im europäischen Index in der Stufe „gut“ stehen und trotzdem über dem Wert liegen kann, den die WHO für unbedenklich hält: Die Stufe misst die Einhaltung europäischer Politik, nicht die medizinische Evidenz. Die neugefasste EU-Richtlinie halbiert den Abstand ab 2030. Bis dahin gilt: Die Stufe ist die rechtliche Aussage, die nackte µg/m³-Zahl die gesundheitliche.",
    colWho: "WHO-Richtwert",
    colEu: "EU-Grenzwert",
    colEu2030: "EU ab 2030",
    colMetric: "Jahresmittel",
  },
  es: {
    sentAqi: "El aire de {city} hoy: {band} — ICA de EE. UU. {aqi}, ICA europeo {eu} ({euBand}).",
    sentAqiHere: "El aire aquí hoy: {band} — ICA de EE. UU. {aqi}, ICA europeo {eu} ({euBand}).",
    sentDominant: "La mayor carga — {pollutant}: {value} µg/m³ ({level}).",
    sentPm: "Las partículas están en {pm25} µg/m³ de PM2.5 y {pm10} µg/m³ de PM10: {verdict}.",
    pmWho: "por debajo del valor guía anual de la OMS de 5 µg/m³",
    pmEu: "entre el valor guía anual de la OMS de 5 µg/m³ y el límite de la UE de 25",
    pmOver: "por encima del límite de la UE de 25 µg/m³",
    nowTitle: "La calidad del aire ahora mismo donde estás",
    allValues: "Todos los valores del aire de {city}",
    limitsTitle: "Valores guía de la OMS frente a los límites de la UE",
    limitsLead:
      "Dos conjuntos de cifras describen el mismo aire. La Organización Mundial de la Salud publica valores guía basados en la salud: la concentración por debajo de la cual no se mide daño. La Unión Europea fija valores límite jurídicamente vinculantes, que ponderan la salud frente a lo técnica y económicamente alcanzable. Desde 2021 el valor guía de la OMS para las partículas finas es de 5 µg/m³ de media anual; el límite europeo vigente es cinco veces mayor.",
    limitsNote:
      "Esa brecha explica que una ciudad pueda figurar en la banda «buena» del índice europeo y aun así superar el nivel que la OMS considera seguro: la banda mide el cumplimiento de la política europea, no la evidencia médica. La directiva revisada recorta la mitad de esa distancia a partir de 2030. Hasta entonces, la banda es la afirmación legal y la cifra en µg/m³, la sanitaria.",
    colWho: "Valor guía OMS",
    colEu: "Límite UE",
    colEu2030: "UE desde 2030",
    colMetric: "Media anual",
  },
  fr: {
    sentAqi: "L'air à {city} aujourd'hui : {band} — US AQI {aqi}, IQA européen {eu} ({euBand}).",
    sentAqiHere: "L'air ici aujourd'hui : {band} — US AQI {aqi}, IQA européen {eu} ({euBand}).",
    sentDominant: "La charge la plus forte — {pollutant} : {value} µg/m³ ({level}).",
    sentPm: "Les particules sont à {pm25} µg/m³ de PM2.5 et {pm10} µg/m³ de PM10 — {verdict}.",
    pmWho: "sous la valeur guide annuelle de l'OMS de 5 µg/m³",
    pmEu: "entre la valeur guide annuelle de l'OMS de 5 µg/m³ et la limite européenne de 25",
    pmOver: "au-dessus de la limite européenne de 25 µg/m³",
    nowTitle: "La qualité de l'air en ce moment là où vous êtes",
    allValues: "Toutes les valeurs de l'air pour {city}",
    limitsTitle: "Valeurs guides de l'OMS face aux limites européennes",
    limitsLead:
      "Deux jeux de chiffres décrivent le même air. L'Organisation mondiale de la santé publie des valeurs guides fondées sur la santé : la concentration sous laquelle aucun dommage n'est mesurable. L'Union européenne fixe des valeurs limites juridiquement contraignantes, qui mettent en balance la santé et ce qui est techniquement et économiquement atteignable. Depuis 2021, la valeur guide de l'OMS pour les particules fines est de 5 µg/m³ en moyenne annuelle ; la limite européenne en vigueur est cinq fois plus élevée.",
    limitsNote:
      "Cet écart explique qu'une ville puisse se trouver dans la bande « bonne » de l'indice européen tout en dépassant le niveau que l'OMS juge sûr : la bande mesure la conformité à la politique européenne, pas les données médicales. La directive révisée comble la moitié de l'écart à partir de 2030. D'ici là, la bande est l'énoncé juridique et le chiffre brut en µg/m³ l'énoncé sanitaire.",
    colWho: "Valeur guide OMS",
    colEu: "Limite UE",
    colEu2030: "UE à partir de 2030",
    colMetric: "Moyenne annuelle",
  },
  it: {
    sentAqi: "L'aria a {city} oggi: {band} — US AQI {aqi}, IQA europeo {eu} ({euBand}).",
    sentAqiHere: "L'aria qui oggi: {band} — US AQI {aqi}, IQA europeo {eu} ({euBand}).",
    sentDominant: "L'inquinante principale — {pollutant}: {value} µg/m³ ({level}).",
    sentPm: "Il particolato è a {pm25} µg/m³ di PM2.5 e {pm10} µg/m³ di PM10 — {verdict}.",
    pmWho: "sotto il valore guida annuale dell'OMS di 5 µg/m³",
    pmEu: "tra il valore guida annuale dell'OMS di 5 µg/m³ e il limite UE di 25",
    pmOver: "sopra il limite UE di 25 µg/m³",
    nowTitle: "La qualità dell'aria adesso, dove sei tu",
    allValues: "Tutti i valori dell'aria per {city}",
    limitsTitle: "Valori guida OMS contro limiti UE",
    limitsLead:
      "Due serie di numeri descrivono la stessa aria. L'Organizzazione mondiale della sanità pubblica valori guida basati sulla salute: la concentrazione sotto la quale non si misura alcun danno. L'Unione europea fissa valori limite giuridicamente vincolanti, che bilanciano la salute con ciò che è tecnicamente ed economicamente realizzabile. Dal 2021 il valore guida dell'OMS per il particolato fine è 5 µg/m³ come media annua; il limite UE in vigore è cinque volte più alto.",
    limitsNote:
      "Quel divario è il motivo per cui una città può stare nella fascia «buona» dell'indice europeo ed essere comunque sopra il livello che l'OMS considera sicuro: la fascia misura il rispetto della politica europea, non l'evidenza medica. La direttiva rivista dimezza la distanza dal 2030. Fino ad allora la fascia esprime il giudizio giuridico, il dato in µg/m³ quello sanitario.",
    colWho: "Valore guida OMS",
    colEu: "Limite UE",
    colEu2030: "UE dal 2030",
    colMetric: "Media annua",
  },
  pt: {
    sentAqi: "O ar em {city} hoje: {band} — US AQI {aqi}, IQA europeu {eu} ({euBand}).",
    sentAqiHere: "O ar aqui hoje: {band} — US AQI {aqi}, IQA europeu {eu} ({euBand}).",
    sentDominant: "A maior carga — {pollutant}: {value} µg/m³ ({level}).",
    sentPm: "As partículas estão em {pm25} µg/m³ de PM2.5 e {pm10} µg/m³ de PM10 — {verdict}.",
    pmWho: "abaixo do valor-guia anual da OMS de 5 µg/m³",
    pmEu: "entre o valor-guia anual da OMS de 5 µg/m³ e o limite da UE de 25",
    pmOver: "acima do limite da UE de 25 µg/m³",
    nowTitle: "A qualidade do ar agora onde está",
    allValues: "Todos os valores do ar para {city}",
    limitsTitle: "Valores-guia da OMS contra os limites da UE",
    limitsLead:
      "Dois conjuntos de números descrevem o mesmo ar. A Organização Mundial da Saúde publica valores-guia baseados na saúde: a concentração abaixo da qual não se mede dano. A União Europeia fixa valores-limite juridicamente vinculativos, que ponderam a saúde face ao que é técnica e economicamente alcançável. Desde 2021 o valor-guia da OMS para partículas finas é de 5 µg/m³ em média anual; o limite europeu em vigor é cinco vezes maior.",
    limitsNote:
      "Essa diferença é a razão de uma cidade poder estar na faixa «boa» do índice europeu e ainda assim ficar acima do nível que a OMS considera seguro: a faixa mede o cumprimento da política europeia, não a evidência médica. A diretiva revista reduz essa diferença para metade a partir de 2030. Até lá, leia a faixa como uma indicação legal e o valor em µg/m³ como a indicação sanitária.",
    colWho: "Valor-guia OMS",
    colEu: "Limite UE",
    colEu2030: "UE a partir de 2030",
    colMetric: "Média anual",
  },
  nl: {
    sentAqi: "De lucht in {city} vandaag: {band} – US AQI {aqi}, Europese LKI {eu} ({euBand}).",
    sentAqiHere: "De lucht hier vandaag: {band} – US AQI {aqi}, Europese LKI {eu} ({euBand}).",
    sentDominant: "De grootste belasting komt van {pollutant}, met {value} µg/m³ ({level}).",
    sentPm: "Fijnstof staat op {pm25} µg/m³ PM2.5 en {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "onder de WHO-jaarrichtwaarde van 5 µg/m³",
    pmEu: "tussen de WHO-jaarrichtwaarde van 5 µg/m³ en de EU-grenswaarde van 25",
    pmOver: "boven de EU-grenswaarde van 25 µg/m³",
    nowTitle: "Luchtkwaliteit op dit moment waar jij bent",
    allValues: "Alle luchtwaarden voor {city}",
    limitsTitle: "WHO-richtwaarden tegenover EU-grenswaarden",
    limitsLead:
      "Twee reeksen cijfers beschrijven dezelfde lucht. De Wereldgezondheidsorganisatie publiceert gezondheidsgebaseerde richtwaarden: de concentratie waaronder geen schade meetbaar is. De Europese Unie stelt juridisch bindende grenswaarden vast, die gezondheid afwegen tegen wat technisch en economisch haalbaar is. Sinds 2021 is de WHO-richtwaarde voor fijnstof 5 µg/m³ als jaargemiddelde; de geldende EU-grenswaarde ligt vijf keer hoger.",
    limitsNote:
      "Dat gat verklaart waarom een stad in de klasse „goed” van de Europese index kan staan en toch boven het niveau zit dat de WHO veilig acht: de klasse meet naleving van Europees beleid, niet medisch bewijs. De herziene EU-richtlijn haalt vanaf 2030 de helft van het verschil weg. Tot die tijd is de klasse de juridische uitspraak en het kale µg/m³-getal de gezondheidskundige.",
    colWho: "WHO-richtwaarde",
    colEu: "EU-grenswaarde",
    colEu2030: "EU vanaf 2030",
    colMetric: "Jaargemiddelde",
  },
  pl: {
    sentAqi: "Powietrze w mieście {city} dziś: {band} – US AQI {aqi}, europejski AQI {eu} ({euBand}).",
    sentAqiHere: "Powietrze tutaj dziś: {band} – US AQI {aqi}, europejski AQI {eu} ({euBand}).",
    sentDominant: "Największe obciążenie pochodzi od {pollutant}, przy {value} µg/m³ ({level}).",
    sentPm: "Pyły wynoszą {pm25} µg/m³ PM2.5 i {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "poniżej rocznej wartości wskaźnikowej WHO wynoszącej 5 µg/m³",
    pmEu: "między roczną wartością wskaźnikową WHO 5 µg/m³ a unijnym limitem 25",
    pmOver: "powyżej unijnego limitu 25 µg/m³",
    nowTitle: "Jakość powietrza właśnie teraz tam, gdzie jesteś",
    allValues: "Wszystkie wartości jakości powietrza dla {city}",
    limitsTitle: "Zalecenia WHO a limity UE",
    limitsLead:
      "To samo powietrze opisują dwa zestawy liczb. Światowa Organizacja Zdrowia publikuje wartości oparte na zdrowiu: stężenie, poniżej którego nie da się zmierzyć szkody. Unia Europejska ustala prawnie wiążące wartości dopuszczalne, ważąc zdrowie wobec tego, co jest technicznie i ekonomicznie osiągalne. Od 2021 roku wartość WHO dla pyłu drobnego to 5 µg/m³ jako średnia roczna; obowiązujący limit unijny jest pięć razy wyższy.",
    limitsNote:
      "Ta różnica sprawia, że miasto może mieścić się w klasie „dobra” europejskiego indeksu i mimo to przekraczać poziom uznawany przez WHO za bezpieczny: klasa mierzy zgodność z polityką europejską, a nie dowody medyczne. Znowelizowana dyrektywa UE zmniejsza tę różnicę o połowę od 2030 roku. Do tego czasu klasa jest stwierdzeniem prawnym, a surowa liczba w µg/m³ – zdrowotnym.",
    colWho: "Wartość WHO",
    colEu: "Limit UE",
    colEu2030: "UE od 2030",
    colMetric: "Średnia roczna",
  },
  ru: {
    sentAqi: "Воздух в городе {city} сегодня: {band} — US AQI {aqi}, европейский AQI {eu} ({euBand}).",
    sentAqiHere: "Воздух здесь сегодня: {band} — US AQI {aqi}, европейский AQI {eu} ({euBand}).",
    sentDominant: "Наибольшая нагрузка приходится на {pollutant} — {value} мкг/м³ ({level}).",
    sentPm: "Взвешенные частицы: {pm25} мкг/м³ PM2.5 и {pm10} мкг/м³ PM10 — {verdict}.",
    pmWho: "ниже годового рекомендательного значения ВОЗ в 5 мкг/м³",
    pmEu: "между годовым значением ВОЗ в 5 мкг/м³ и пределом ЕС в 25",
    pmOver: "выше предела ЕС в 25 мкг/м³",
    nowTitle: "Качество воздуха прямо сейчас там, где вы находитесь",
    allValues: "Все показатели воздуха для города {city}",
    limitsTitle: "Рекомендации ВОЗ против предельных значений ЕС",
    limitsLead:
      "Один и тот же воздух описывают два набора чисел. Всемирная организация здравоохранения публикует рекомендательные значения, основанные на здоровье: концентрацию, ниже которой вред не поддаётся измерению. Европейский союз устанавливает юридически обязательные предельные значения, взвешивая здоровье и то, что технически и экономически достижимо. С 2021 года рекомендация ВОЗ по мелким частицам — 5 мкг/м³ как среднегодовое; действующий предел ЕС выше в пять раз.",
    limitsNote:
      "Именно этот разрыв объясняет, почему город может находиться в категории «хорошо» по европейскому индексу и всё же превышать уровень, который ВОЗ считает безопасным: категория отражает соблюдение европейской политики, а не медицинские данные. Пересмотренная директива ЕС вдвое сокращает этот разрыв с 2030 года. До тех пор категория — юридическое утверждение, а голая цифра в мкг/м³ — медицинское.",
    colWho: "Рекомендация ВОЗ",
    colEu: "Предел ЕС",
    colEu2030: "ЕС с 2030",
    colMetric: "Среднегодовое",
  },
  uk: {
    sentAqi: "Повітря в місті {city} сьогодні: {band} — US AQI {aqi}, європейський AQI {eu} ({euBand}).",
    sentAqiHere: "Повітря тут сьогодні: {band} — US AQI {aqi}, європейський AQI {eu} ({euBand}).",
    sentDominant: "Найбільше навантаження дає {pollutant} — {value} мкг/м³ ({level}).",
    sentPm: "Завислі частинки: {pm25} мкг/м³ PM2.5 і {pm10} мкг/м³ PM10 — {verdict}.",
    pmWho: "нижче річного орієнтовного значення ВООЗ у 5 мкг/м³",
    pmEu: "між річним значенням ВООЗ у 5 мкг/м³ та межею ЄС у 25",
    pmOver: "вище межі ЄС у 25 мкг/м³",
    nowTitle: "Якість повітря просто зараз там, де ви є",
    allValues: "Усі показники повітря для міста {city}",
    limitsTitle: "Настанови ВООЗ проти граничних значень ЄС",
    limitsLead:
      "Одне й те саме повітря описують два набори чисел. Всесвітня організація охорони здоров'я публікує орієнтовні значення, що ґрунтуються на здоров'ї: концентрацію, нижче якої шкода не вимірюється. Європейський Союз встановлює юридично обов'язкові граничні значення, зважуючи здоров'я і те, що технічно та економічно досяжне. Від 2021 року настанова ВООЗ щодо дрібних частинок — 5 мкг/м³ як середньорічне; чинна межа ЄС уп'ятеро вища.",
    limitsNote:
      "Саме цей розрив пояснює, чому місто може бути в смузі «добре» європейського індексу й водночас перевищувати рівень, який ВООЗ вважає безпечним: смуга вимірює дотримання європейської політики, а не медичні докази. Переглянута директива ЄС від 2030 року вдвічі скорочує цей розрив. До того часу смуга — це юридичне твердження, а гола цифра в мкг/м³ — медичне.",
    colWho: "Настанова ВООЗ",
    colEu: "Межа ЄС",
    colEu2030: "ЄС від 2030",
    colMetric: "Середньорічне",
  },
  ro: {
    sentAqi: "Aerul din {city} astăzi: {band} — US AQI {aqi}, ICA european {eu} ({euBand}).",
    sentAqiHere: "Aerul de aici astăzi: {band} — US AQI {aqi}, ICA european {eu} ({euBand}).",
    sentDominant: "Cea mai mare încărcătură vine de la {pollutant}, cu {value} µg/m³ ({level}).",
    sentPm: "Pulberile sunt la {pm25} µg/m³ PM2,5 și {pm10} µg/m³ PM10 — {verdict}.",
    pmWho: "sub valoarea-ghid anuală a OMS de 5 µg/m³",
    pmEu: "între valoarea-ghid anuală a OMS de 5 µg/m³ și limita UE de 25",
    pmOver: "peste limita UE de 25 µg/m³",
    nowTitle: "Calitatea aerului chiar acum, acolo unde ești",
    allValues: "Toate valorile aerului pentru {city}",
    limitsTitle: "Valorile-ghid OMS față de limitele UE",
    limitsLead:
      "Două seturi de cifre descriu același aer. Organizația Mondială a Sănătății publică valori-ghid bazate pe sănătate: concentrația sub care nu se măsoară nicio vătămare. Uniunea Europeană stabilește valori-limită obligatorii juridic, care cântăresc sănătatea față de ceea ce este realizabil tehnic și economic. Din 2021, valoarea-ghid a OMS pentru pulberile fine este de 5 µg/m³ ca medie anuală; limita UE în vigoare este de cinci ori mai mare.",
    limitsNote:
      "Această diferență explică de ce un oraș poate sta în categoria „bună” a indicelui european și totuși să depășească nivelul pe care OMS îl consideră sigur: categoria măsoară respectarea politicii europene, nu dovezile medicale. Directiva revizuită înjumătățește distanța începând cu 2030. Până atunci, categoria este reperul juridic, iar cifra brută în µg/m³ este cea de sănătate.",
    colWho: "Valoare-ghid OMS",
    colEu: "Limită UE",
    colEu2030: "UE din 2030",
    colMetric: "Medie anuală",
  },
  el: {
    sentAqi: "Ο αέρας στην πόλη {city} σήμερα: {band} — US AQI {aqi}, Ευρωπαϊκός AQI {eu} ({euBand}).",
    sentAqiHere: "Ο αέρας εδώ σήμερα: {band} — US AQI {aqi}, Ευρωπαϊκός AQI {eu} ({euBand}).",
    sentDominant: "Κύριος ρύπος: {pollutant}, στα {value} µg/m³ ({level}).",
    sentPm: "Τα αιωρούμενα σωματίδια είναι στα {pm25} µg/m³ PM2.5 και {pm10} µg/m³ PM10 — {verdict}.",
    pmWho: "κάτω από την ετήσια κατευθυντήρια τιμή του ΠΟΥ των 5 µg/m³",
    pmEu: "ανάμεσα στην ετήσια κατευθυντήρια τιμή του ΠΟΥ των 5 µg/m³ και στο όριο της ΕΕ των 25",
    pmOver: "πάνω από το όριο της ΕΕ των 25 µg/m³",
    nowTitle: "Η ποιότητα του αέρα αυτή τη στιγμή εκεί που βρίσκεστε",
    allValues: "Όλες οι τιμές ποιότητας αέρα για την πόλη {city}",
    limitsTitle: "Κατευθυντήριες τιμές ΠΟΥ έναντι ορίων ΕΕ",
    limitsLead:
      "Δύο σύνολα αριθμών περιγράφουν τον ίδιο αέρα. Ο Παγκόσμιος Οργανισμός Υγείας δημοσιεύει κατευθυντήριες τιμές με βάση την υγεία: τη συγκέντρωση κάτω από την οποία δεν μετριέται βλάβη. Η Ευρωπαϊκή Ένωση θεσπίζει νομικά δεσμευτικές οριακές τιμές, που σταθμίζουν την υγεία με ό,τι είναι τεχνικά και οικονομικά εφικτό. Από το 2021 η τιμή του ΠΟΥ για τα λεπτά σωματίδια είναι 5 µg/m³ ως ετήσιος μέσος όρος· το ισχύον όριο της ΕΕ είναι πενταπλάσιο.",
    limitsNote:
      "Αυτό το χάσμα εξηγεί γιατί μια πόλη μπορεί να βρίσκεται στη ζώνη «καλή» του ευρωπαϊκού δείκτη και ταυτόχρονα να ξεπερνά το επίπεδο που ο ΠΟΥ θεωρεί ασφαλές: η ζώνη μετρά τη συμμόρφωση με την ευρωπαϊκή πολιτική, όχι τα ιατρικά δεδομένα. Η αναθεωρημένη οδηγία κλείνει το μισό αυτής της απόστασης από το 2030. Ως τότε, η ζώνη είναι η νομική δήλωση και ο αριθμός σε µg/m³ η υγειονομική.",
    colWho: "Τιμή ΠΟΥ",
    colEu: "Όριο ΕΕ",
    colEu2030: "ΕΕ από το 2030",
    colMetric: "Ετήσιος μέσος όρος",
  },
  sk: {
    sentAqi: "Vzduch v meste {city} dnes: {band} – US AQI {aqi}, európsky AQI {eu} ({euBand}).",
    sentAqiHere: "Vzduch tu dnes: {band} – US AQI {aqi}, európsky AQI {eu} ({euBand}).",
    sentDominant: "Najväčšiu záťaž spôsobuje {pollutant} s hodnotou {value} µg/m³ ({level}).",
    sentPm: "Prachové častice dosahujú {pm25} µg/m³ PM2,5 a {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "pod ročnou odporúčanou hodnotou WHO 5 µg/m³",
    pmEu: "medzi ročnou odporúčanou hodnotou WHO 5 µg/m³ a limitom EÚ 25",
    pmOver: "nad limitom EÚ 25 µg/m³",
    nowTitle: "Kvalita ovzdušia práve teraz tam, kde ste",
    allValues: "Všetky hodnoty kvality ovzdušia pre {city}",
    limitsTitle: "Odporúčania WHO a limity EÚ",
    limitsLead:
      "Ten istý vzduch opisujú dve sústavy čísel. Svetová zdravotnícka organizácia zverejňuje hodnoty odvodené zo zdravotných dôkazov: koncentráciu, pod ktorou nie je merateľná škoda. Európska únia stanovuje právne záväzné limitné hodnoty, ktoré zohľadňujú zdravie aj to, čo je technicky a ekonomicky dosiahnuteľné. Od roku 2021 je odporúčanie WHO pre jemné častice 5 µg/m³ ako ročný priemer; platný limit EÚ je päťnásobne vyšší.",
    limitsNote:
      "Práve táto medzera je dôvod, prečo môže mesto stáť v pásme „dobré“ európskeho indexu a napriek tomu prekračovať úroveň, ktorú WHO považuje za bezpečnú: pásmo meria dodržiavanie európskej politiky, nie medicínske dôkazy. Novelizovaná smernica EÚ od roku 2030 zmenšuje odstup na polovicu. Dovtedy je pásmo právnym tvrdením a holé číslo v µg/m³ zdravotným.",
    colWho: "Hodnota WHO",
    colEu: "Limit EÚ",
    colEu2030: "EÚ od 2030",
    colMetric: "Ročný priemer",
  },
  sv: {
    sentAqi: "Luften i {city} i dag: {band} – US AQI {aqi}, europeiskt AQI {eu} ({euBand}).",
    sentAqiHere: "Luften här i dag: {band} – US AQI {aqi}, europeiskt AQI {eu} ({euBand}).",
    sentDominant: "Den största belastningen kommer från {pollutant}, med {value} µg/m³ ({level}).",
    sentPm: "Partiklarna ligger på {pm25} µg/m³ PM2.5 och {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "under WHO:s årsriktvärde på 5 µg/m³",
    pmEu: "mellan WHO:s årsriktvärde på 5 µg/m³ och EU:s gränsvärde på 25",
    pmOver: "över EU:s gränsvärde på 25 µg/m³",
    nowTitle: "Luftkvaliteten just nu där du är",
    allValues: "Alla luftvärden för {city}",
    limitsTitle: "WHO:s riktvärden mot EU:s gränsvärden",
    limitsLead:
      "Två uppsättningar siffror beskriver samma luft. Världshälsoorganisationen publicerar hälsobaserade riktvärden: den halt under vilken ingen skada går att mäta. EU fastställer rättsligt bindande gränsvärden som väger hälsa mot vad som är tekniskt och ekonomiskt möjligt. Sedan 2021 är WHO:s riktvärde för fina partiklar 5 µg/m³ som årsmedelvärde; EU:s gällande gränsvärde är fem gånger högre.",
    limitsNote:
      "Den luckan är skälet till att en stad kan ligga i det europeiska indexets klass ”god” och ändå ligga över den nivå WHO anser säker: klassen mäter efterlevnad av europeisk politik, inte medicinsk evidens. Det reviderade EU-direktivet halverar avståndet från och med 2030. Till dess säger klassen något om det juridiska läget och den rena µg/m³-siffran något om hälsan.",
    colWho: "WHO-riktvärde",
    colEu: "EU-gränsvärde",
    colEu2030: "EU från 2030",
    colMetric: "Årsmedelvärde",
  },
  fi: {
    sentAqi: "Ilmanlaatu paikkakunnalla {city} tänään: {band} – US AQI {aqi}, Euroopan AQI {eu} ({euBand}).",
    sentAqiHere: "Ilmanlaatu täällä tänään: {band} – US AQI {aqi}, Euroopan AQI {eu} ({euBand}).",
    sentDominant: "Suurin kuormitus tulee epäpuhtaudesta {pollutant}, {value} µg/m³ ({level}).",
    sentPm: "PM2,5-pitoisuus on {pm25} µg/m³ ja PM10-pitoisuus {pm10} µg/m³ – {verdict}.",
    pmWho: "alle WHO:n vuosiohjearvon 5 µg/m³",
    pmEu: "WHO:n vuosiohjearvon 5 µg/m³ ja EU:n raja-arvon 25 välissä",
    pmOver: "yli EU:n raja-arvon 25 µg/m³",
    nowTitle: "Ilmanlaatu juuri nyt siellä, missä olet",
    allValues: "Kaikki ilmanlaadun arvot paikkakunnalle {city}",
    limitsTitle: "WHO:n ohjearvot vs. EU:n raja-arvot",
    limitsLead:
      "Samaa ilmaa kuvaa kaksi lukusarjaa. Maailman terveysjärjestö julkaisee terveysperusteisia ohjearvoja: pitoisuuden, jonka alapuolella haittaa ei voi mitata. Euroopan unioni asettaa oikeudellisesti sitovia raja-arvoja, joissa terveyttä punnitaan suhteessa siihen, mikä on teknisesti ja taloudellisesti saavutettavissa. Vuodesta 2021 WHO:n ohjearvo pienhiukkasille on 5 µg/m³ vuosikeskiarvona; voimassa oleva EU:n raja-arvo on viisi kertaa korkeampi.",
    limitsNote:
      "Tämä ero on syy siihen, että kaupunki voi olla eurooppalaisen indeksin luokassa ”hyvä” ja silti ylittää tason, jota WHO pitää turvallisena: luokka mittaa eurooppalaisen politiikan noudattamista, ei lääketieteellistä näyttöä. Uudistettu EU-direktiivi kuroo puolet erosta umpeen vuodesta 2030. Siihen asti luokka on oikeudellinen väite ja paljas µg/m³-luku terveydellinen.",
    colWho: "WHO:n ohjearvo",
    colEu: "EU:n raja-arvo",
    colEu2030: "EU vuodesta 2030",
    colMetric: "Vuosikeskiarvo",
  },
  nb: {
    sentAqi: "Lufta i {city} i dag: {band} – US AQI {aqi}, europeisk AQI {eu} ({euBand}).",
    sentAqiHere: "Lufta her i dag: {band} – US AQI {aqi}, europeisk AQI {eu} ({euBand}).",
    sentDominant: "Den største belastningen kommer fra {pollutant}, på {value} µg/m³ ({level}).",
    sentPm: "Partiklene ligger på {pm25} µg/m³ PM2,5 og {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "under WHOs veiledende årsverdi på 5 µg/m³",
    pmEu: "mellom WHOs veiledende årsverdi på 5 µg/m³ og EUs grenseverdi på 25",
    pmOver: "over EUs grenseverdi på 25 µg/m³",
    nowTitle: "Luftkvaliteten akkurat nå der du er",
    allValues: "Alle luftverdier for {city}",
    limitsTitle: "WHOs veiledende verdier mot EUs grenseverdier",
    limitsLead:
      "To sett tall beskriver den samme lufta. Verdens helseorganisasjon publiserer helsebaserte veiledende verdier: nivået som det ikke lar seg påvise skade under. EU fastsetter rettslig bindende grenseverdier som veier helse mot det som er teknisk og økonomisk mulig. Siden 2021 har WHOs veiledende verdi for fine partikler vært 5 µg/m³ som årsmiddel; EUs gjeldende grenseverdi er fem ganger høyere.",
    limitsNote:
      "Dette gapet er grunnen til at en by kan ligge i den europeiske indeksens klasse «god» og likevel ligge over nivået WHO regner som trygt: klassen måler etterlevelse av europeisk politikk, ikke medisinsk dokumentasjon. Det reviderte EU-direktivet halverer avstanden fra 2030. Inntil da viser klassen den juridiske vurderingen, og det nakne µg/m³-tallet den helsemessige.",
    colWho: "WHO-verdi",
    colEu: "EU-grenseverdi",
    colEu2030: "EU fra 2030",
    colMetric: "Årsmiddel",
  },
  bg: {
    sentAqi: "Качеството на въздуха в град {city} днес: {band} – US AQI {aqi}, европейски AQI {eu} ({euBand}).",
    sentAqiHere: "Качеството на въздуха тук днес: {band} – US AQI {aqi}, европейски AQI {eu} ({euBand}).",
    sentDominant: "Най-голямото натоварване идва от {pollutant} при {value} µg/m³ ({level}).",
    sentPm: "Праховите частици са {pm25} µg/m³ PM2.5 и {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "под годишната насочваща стойност на СЗО от 5 µg/m³",
    pmEu: "между годишната насочваща стойност на СЗО от 5 µg/m³ и пределната стойност на ЕС от 25",
    pmOver: "над пределната стойност на ЕС от 25 µg/m³",
    nowTitle: "Качеството на въздуха точно сега там, където сте",
    allValues: "Всички стойности на въздуха за {city}",
    limitsTitle: "Насоки на СЗО срещу пределни стойности на ЕС",
    limitsLead:
      "Един и същ въздух описват два набора числа. Световната здравна организация публикува насочващи стойности, основани на здравни данни: концентрацията, под която вреда не се измерва. Европейският съюз определя правно обвързващи пределни стойности, които претеглят здравето спрямо технически и икономически постижимото. От 2021 г. насоката на СЗО за фини прахови частици е 5 µg/m³ като средногодишна стойност; действащата пределна стойност на ЕС е пет пъти по-висока.",
    limitsNote:
      "Тази разлика обяснява защо един град може да е в клас „добър“ на европейския индекс и въпреки това да е над нивото, което СЗО смята за безопасно: класът измерва спазването на европейската политика, а не медицинските доказателства. От 2030 г. преработената директива на ЕС премахва половината от разликата. Дотогава приемайте класа като правна оценка, а голата стойност в µg/m³ – като здравна.",
    colWho: "Насочваща стойност на СЗО",
    colEu: "Пределна стойност на ЕС",
    colEu2030: "ЕС от 2030 г.",
    colMetric: "Средногодишно",
  },
  hr: {
    sentAqi: "Kvaliteta zraka u gradu {city} danas: {band} – US AQI {aqi}, europski AQI {eu} ({euBand}).",
    sentAqiHere: "Kvaliteta zraka ovdje danas: {band} – US AQI {aqi}, europski AQI {eu} ({euBand}).",
    sentDominant: "Najveće opterećenje: {pollutant} – {value} µg/m³ ({level}).",
    sentPm: "Lebdeće čestice iznose {pm25} µg/m³ PM2,5 i {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "ispod godišnje smjernice SZO-a od 5 µg/m³",
    pmEu: "između godišnje smjernice SZO-a od 5 µg/m³ i granične vrijednosti EU-a od 25",
    pmOver: "iznad granične vrijednosti EU-a od 25 µg/m³",
    nowTitle: "Kvaliteta zraka upravo sada ondje gdje se nalazite",
    allValues: "Sve vrijednosti kvalitete zraka za grad {city}",
    limitsTitle: "Smjernice SZO-a naspram graničnih vrijednosti EU-a",
    limitsLead:
      "Isti zrak opisuju dva skupa brojeva. Svjetska zdravstvena organizacija objavljuje smjernice utemeljene na zdravlju: koncentraciju ispod koje se šteta ne može izmjeriti. Europska unija propisuje pravno obvezujuće granične vrijednosti koje vagaju zdravlje naspram tehnički i ekonomski ostvarivog. Od 2021. smjernica SZO-a za sitne čestice iznosi 5 µg/m³ kao godišnji prosjek; važeća granica EU-a pet je puta viša.",
    limitsNote:
      "Taj je jaz razlog zašto grad može biti u razredu „dobro“ europskog indeksa, a ipak premašivati razinu koju SZO smatra sigurnom: razred mjeri poštovanje europske politike, a ne medicinske dokaze. Revidirana direktiva EU-a od 2030. prepolovljuje tu razliku. Do tada je razred pravna tvrdnja, a goli broj u µg/m³ zdravstvena.",
    colWho: "Smjernica SZO-a",
    colEu: "Granica EU-a",
    colEu2030: "EU od 2030.",
    colMetric: "Godišnji prosjek",
  },
  lv: {
    sentAqi: "Gaisa kvalitāte vietā {city} šodien: {band} – US AQI {aqi}, Eiropas AQI {eu} ({euBand}).",
    sentAqiHere: "Gaisa kvalitāte šeit šodien: {band} – US AQI {aqi}, Eiropas AQI {eu} ({euBand}).",
    sentDominant: "Lielāko slodzi rada {pollutant} ar {value} µg/m³ ({level}).",
    sentPm: "Daļiņu līmenis ir {pm25} µg/m³ PM2.5 un {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "zem PVO gada vadlīnijas 5 µg/m³",
    pmEu: "starp PVO gada vadlīniju 5 µg/m³ un ES robežvērtību 25",
    pmOver: "virs ES robežvērtības 25 µg/m³",
    nowTitle: "Gaisa kvalitāte tieši tagad tur, kur esi",
    allValues: "Visas gaisa vērtības vietai {city}",
    limitsTitle: "PVO vadlīnijas pret ES robežvērtībām",
    limitsLead:
      "Vienu un to pašu gaisu apraksta divas skaitļu kopas. Pasaules Veselības organizācija publicē uz veselību balstītas vadlīnijas: koncentrāciju, zem kuras kaitējums nav izmērāms. Eiropas Savienība nosaka juridiski saistošas robežvērtības, kurās veselība tiek līdzsvarota ar tehniski un ekonomiski sasniedzamo. Kopš 2021. gada PVO vadlīnija smalkajām daļiņām ir 5 µg/m³ gada vidējā vērtība; spēkā esošā ES robeža ir piecas reizes augstāka.",
    limitsNote:
      "Šī plaisa ir iemesls, kāpēc pilsēta var atrasties Eiropas indeksa joslā „laba“ un tomēr pārsniegt līmeni, ko PVO uzskata par drošu: josla mēra Eiropas politikas ievērošanu, nevis medicīniskos pierādījumus. Pārskatītā ES direktīva no 2030. gada samazina starpību uz pusi. Līdz tam josla ir juridiskais apgalvojums, bet pats µg/m³ skaitlis – veselības apgalvojums.",
    colWho: "PVO vadlīnija",
    colEu: "ES robežvērtība",
    colEu2030: "ES no 2030. gada",
    colMetric: "Gada vidējais",
  },
  et: {
    sentAqi: "Õhk kohas {city} täna: {band} – US AQI {aqi}, Euroopa AQI {eu} ({euBand}).",
    sentAqiHere: "Õhk siin täna: {band} – US AQI {aqi}, Euroopa AQI {eu} ({euBand}).",
    sentDominant: "Suurima koormuse annab {pollutant} tasemel {value} µg/m³ ({level}).",
    sentPm: "Osakeste sisaldus on {pm25} µg/m³ PM2,5 ja {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "alla WHO aasta suunisväärtuse 5 µg/m³",
    pmEu: "WHO aasta suunisväärtuse 5 µg/m³ ja ELi piirväärtuse 25 vahel",
    pmOver: "üle ELi piirväärtuse 25 µg/m³",
    nowTitle: "Õhukvaliteet just praegu seal, kus sa oled",
    allValues: "Kõik õhu näitajad koha {city} kohta",
    limitsTitle: "WHO suunised versus ELi piirväärtused",
    limitsLead:
      "Sama õhku kirjeldavad kaks arvurida. Maailma Terviseorganisatsioon avaldab tervisel põhinevad suunisväärtused: sisalduse, millest allpool ei ole kahju mõõdetav. Euroopa Liit kehtestab õiguslikult siduvad piirväärtused, milles tervist kaalutakse selle suhtes, mis on tehniliselt ja majanduslikult saavutatav. Alates 2021. aastast on WHO suunis peente osakeste kohta 5 µg/m³ aasta keskmisena; kehtiv ELi piirväärtus on viis korda kõrgem.",
    limitsNote:
      "See vahe on põhjus, miks linn võib olla Euroopa indeksi klassis „hea“ ja siiski ületada taset, mida WHO peab ohutuks: klass mõõdab Euroopa poliitika järgimist, mitte meditsiinilisi tõendeid. Muudetud ELi direktiiv vähendab vahet alates 2030. aastast poole võrra. Seni on klass õiguslik väide ja paljas µg/m³ arv terviseväide.",
    colWho: "WHO suunis",
    colEu: "ELi piirväärtus",
    colEu2030: "EL alates 2030",
    colMetric: "Aasta keskmine",
  },
  ca: {
    sentAqi: "L'aire a {city} avui: {band} — AQI dels EUA {aqi}, ICA europeu {eu} ({euBand}).",
    sentAqiHere: "L'aire aquí avui: {band} — AQI dels EUA {aqi}, ICA europeu {eu} ({euBand}).",
    sentDominant: "La càrrega més gran — {pollutant}: {value} µg/m³ ({level}).",
    sentPm: "Les partícules són a {pm25} µg/m³ de PM2.5 i {pm10} µg/m³ de PM10 — {verdict}.",
    pmWho: "per sota del valor guia anual de l'OMS de 5 µg/m³",
    pmEu: "entre el valor guia anual de l'OMS de 5 µg/m³ i el límit de la UE de 25",
    pmOver: "per sobre del límit de la UE de 25 µg/m³",
    nowTitle: "La qualitat de l'aire ara mateix on ets",
    allValues: "Tots els valors de l'aire a {city}",
    limitsTitle: "Valors guia de l'OMS enfront dels límits de la UE",
    limitsLead:
      "Dos conjunts de xifres descriuen el mateix aire. L'Organització Mundial de la Salut publica valors guia basats en la salut: la concentració per sota de la qual no es mesura cap dany. La Unió Europea fixa valors límit jurídicament vinculants, que ponderen la salut enfront d'allò que és tècnicament i econòmicament assolible. Des del 2021 el valor guia de l'OMS per a les partícules fines és de 5 µg/m³ de mitjana anual; el límit europeu vigent és cinc vegades més alt.",
    limitsNote:
      "Aquesta escletxa explica que una ciutat pugui ser a la franja «bona» de l'índex europeu i tot i així superar el nivell que l'OMS considera segur: la franja mesura el compliment de la política europea, no l'evidència mèdica. La directiva revisada retalla la meitat de la distància a partir del 2030. Fins llavors, la franja és l'afirmació legal i la xifra en µg/m³ la sanitària.",
    colWho: "Valor guia OMS",
    colEu: "Límit UE",
    colEu2030: "UE des del 2030",
    colMetric: "Mitjana anual",
  },
  is: {
    sentAqi: "Loftið í {city} í dag: {band} – US AQI {aqi}, evrópsk loftgæðavísitala {eu} ({euBand}).",
    sentAqiHere: "Loftið hér í dag: {band} – US AQI {aqi}, evrópsk loftgæðavísitala {eu} ({euBand}).",
    sentDominant: "Mesta álagið kemur frá {pollutant}, við {value} µg/m³ ({level}).",
    sentPm: "Svifryk mælist {pm25} µg/m³ PM2.5 og {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "undir ársviðmiði WHO sem er 5 µg/m³",
    pmEu: "milli ársviðmiðs WHO sem er 5 µg/m³ og marka ESB sem eru 25",
    pmOver: "yfir mörkum ESB sem eru 25 µg/m³",
    nowTitle: "Loftgæðin núna þar sem þú ert",
    allValues: "Öll loftgæðagildi fyrir {city}",
    limitsTitle: "Viðmið WHO á móti mörkum ESB",
    limitsLead:
      "Tvenns konar tölur lýsa sama loftinu. Alþjóðaheilbrigðismálastofnunin birtir viðmiðunargildi sem byggja á heilsu: styrkinn sem enginn mælanlegur skaði er undir. Evrópusambandið setur lagalega bindandi mörk sem vega heilsu á móti því sem er tæknilega og fjárhagslega gerlegt. Frá 2021 hefur viðmið WHO fyrir fínt svifryk verið 5 µg/m³ sem ársmeðaltal; gildandi mörk ESB eru fimmfalt hærri.",
    limitsNote:
      "Þetta bil skýrir hvers vegna borg getur verið í flokknum „góð“ í evrópsku vísitölunni og samt verið yfir því marki sem WHO telur öruggt: flokkurinn mælir hvort evrópskri stefnu sé fylgt, ekki læknisfræðileg gögn. Endurskoðuð tilskipun ESB lokar helmingi bilsins frá 2030. Þangað til er flokkurinn lagalega yfirlýsingin og bera µg/m³-talan sú heilsufarslega.",
    colWho: "Viðmið WHO",
    colEu: "Mörk ESB",
    colEu2030: "ESB frá 2030",
    colMetric: "Ársmeðaltal",
  },
  tr: {
    sentAqi: "{city} şehrinde hava kalitesi bugün: {band} – US AQI {aqi}, Avrupa HKİ {eu} ({euBand}).",
    sentAqiHere: "Burada hava kalitesi bugün: {band} – US AQI {aqi}, Avrupa HKİ {eu} ({euBand}).",
    sentDominant: "En büyük yükü {pollutant} oluşturuyor: {value} µg/m³ ({level}).",
    sentPm: "Partikül madde {pm25} µg/m³ PM2,5 ve {pm10} µg/m³ PM10 düzeyinde – {verdict}.",
    pmWho: "DSÖ'nün 5 µg/m³'lük yıllık kılavuz değerinin altında",
    pmEu: "DSÖ'nün 5 µg/m³'lük yıllık kılavuz değeri ile 25 µg/m³'lük AB sınırı arasında",
    pmOver: "AB sınırı olan 25 µg/m³'ün üzerinde",
    nowTitle: "Bulunduğunuz yerde hava kalitesi şu anda",
    allValues: "{city} için tüm hava değerleri",
    limitsTitle: "DSÖ kılavuz değerleri ile AB sınır değerleri",
    limitsLead:
      "Aynı havayı iki ayrı sayı dizisi anlatır. Dünya Sağlık Örgütü sağlığa dayalı kılavuz değerler yayımlar: altında ölçülebilir bir zararın bulunmadığı derişim. Avrupa Birliği ise hukuken bağlayıcı sınır değerler koyar; bunlar sağlığı teknik ve ekonomik olarak ulaşılabilir olanla tartar. 2021'den bu yana DSÖ'nün ince partikül kılavuz değeri yıllık ortalama 5 µg/m³; yürürlükteki AB sınırı bunun beş katı.",
    limitsNote:
      "Bu fark, bir şehrin Avrupa endeksinde “iyi” bandında yer alıp yine de DSÖ'nün güvenli saydığı düzeyin üzerinde olmasının nedenidir: bant, tıbbi kanıta değil Avrupa politikasına uyumu ölçer. Gözden geçirilen AB direktifi 2030'dan itibaren aradaki farkın yarısını kapatıyor. O zamana kadar bant hukuki durumu, çıplak µg/m³ değeri ise sağlık açısından durumu gösterir.",
    colWho: "DSÖ kılavuz değeri",
    colEu: "AB sınır değeri",
    colEu2030: "2030'dan itibaren AB",
    colMetric: "Yıllık ortalama",
  },
  ar: {
    sentAqi: "الهواء في {city} اليوم: {band} — US AQI {aqi}، مؤشر جودة الهواء الأوروبي {eu} ({euBand}).",
    sentAqiHere: "الهواء هنا اليوم: {band} — US AQI {aqi}، مؤشر جودة الهواء الأوروبي {eu} ({euBand}).",
    sentDominant: "أكبر حِمل يأتي من {pollutant} عند {value} ميكروغرام/م³ ({level}).",
    sentPm: "الجسيمات عند {pm25} ميكروغرام/م³ من PM2.5 و{pm10} من PM10 — {verdict}.",
    pmWho: "دون القيمة الإرشادية السنوية لمنظمة الصحة العالمية البالغة 5 ميكروغرام/م³",
    pmEu: "بين القيمة الإرشادية السنوية لمنظمة الصحة العالمية البالغة 5 ميكروغرام/م³ وحد الاتحاد الأوروبي البالغ 25",
    pmOver: "فوق حد الاتحاد الأوروبي البالغ 25 ميكروغرام/م³",
    nowTitle: "جودة الهواء الآن حيث أنت",
    allValues: "كل قيم الهواء في {city}",
    limitsTitle: "إرشادات منظمة الصحة العالمية مقابل حدود الاتحاد الأوروبي",
    limitsLead:
      "مجموعتان من الأرقام تصفان الهواء نفسه. تنشر منظمة الصحة العالمية قيمًا إرشادية مبنية على الصحة: التركيز الذي لا يُقاس دونه ضرر. أما الاتحاد الأوروبي فيضع حدودًا مُلزِمة قانونًا توازن بين الصحة وما هو ممكن تقنيًا واقتصاديًا. منذ 2021 صارت القيمة الإرشادية للجسيمات الدقيقة 5 ميكروغرام/م³ كمتوسط سنوي، بينما الحد الأوروبي النافذ أعلى بخمسة أضعاف.",
    limitsNote:
      "هذه الفجوة هي سبب وقوع مدينة في نطاق «جيدة» على المؤشر الأوروبي وتظل فوق المستوى الذي تعدّه المنظمة آمنًا: النطاق يقيس الالتزام بالسياسة الأوروبية لا الأدلة الطبية. التوجيه الأوروبي المُنقَّح يغلق نصف هذه المسافة اعتبارًا من 2030. وحتى ذلك الحين، النطاق قولٌ قانوني والرقم المجرد بالميكروغرام/م³ هو القول الصحي.",
    colWho: "القيمة الإرشادية للمنظمة",
    colEu: "حد الاتحاد الأوروبي",
    colEu2030: "الاتحاد الأوروبي من 2030",
    colMetric: "المتوسط السنوي",
  },
  cs: {
    sentAqi: "Vzduch ve městě {city} dnes: {band} – US AQI {aqi}, evropský AQI {eu} ({euBand}).",
    sentAqiHere: "Vzduch tu dnes: {band} – US AQI {aqi}, evropský AQI {eu} ({euBand}).",
    sentDominant: "Největší zátěž způsobuje {pollutant} při {value} µg/m³ ({level}).",
    sentPm: "Prachové částice dosahují {pm25} µg/m³ PM2.5 a {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "pod roční doporučenou hodnotou WHO 5 µg/m³",
    pmEu: "mezi roční doporučenou hodnotou WHO 5 µg/m³ a limitem EU 25",
    pmOver: "nad limitem EU 25 µg/m³",
    nowTitle: "Kvalita ovzduší právě teď tam, kde jsi",
    allValues: "Všechny hodnoty kvality ovzduší pro město {city}",
    limitsTitle: "Doporučení WHO a limity EU",
    limitsLead:
      "Tentýž vzduch popisují dvě soustavy čísel. Světová zdravotnická organizace zveřejňuje hodnoty založené na dopadech na zdraví: koncentraci, pod níž není měřitelná škoda. Evropská unie stanovuje právně závazné limitní hodnoty, které váží zdraví proti tomu, co je technicky a ekonomicky dosažitelné. Od roku 2021 je doporučení WHO pro jemné částice 5 µg/m³ jako roční průměr; platný limit EU je pětkrát vyšší.",
    limitsNote:
      "Právě tato mezera je důvod, proč může město stát v pásmu „dobré“ evropského indexu a přesto překračovat úroveň, kterou WHO považuje za bezpečnou: pásmo měří dodržování evropské politiky, nikoli lékařské důkazy. Novelizovaná směrnice EU od roku 2030 zmenšuje odstup na polovinu. Do té doby je pásmo právním tvrzením a holé číslo v µg/m³ zdravotním.",
    colWho: "Hodnota WHO",
    colEu: "Limit EU",
    colEu2030: "EU od 2030",
    colMetric: "Roční průměr",
  },
  hu: {
    sentAqi: "{city} levegője ma {band} – US AQI {aqi}, európai AQI {eu} ({euBand}).",
    sentAqiHere: "Az itteni levegő ma {band} – US AQI {aqi}, európai AQI {eu} ({euBand}).",
    sentDominant: "A legnagyobb terhelést a(z) {pollutant} adja, {value} µg/m³ ({level}).",
    sentPm: "A szálló por {pm25} µg/m³ PM2,5 és {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "a WHO 5 µg/m³-es éves irányértéke alatt",
    pmEu: "a WHO 5 µg/m³-es éves irányértéke és az EU 25-ös határértéke között",
    pmOver: "az EU 25 µg/m³-es határértéke fölött",
    nowTitle: "Levegőminőség éppen most ott, ahol vagy",
    allValues: "{city} összes légminőségi értéke",
    limitsTitle: "WHO-irányértékek kontra EU-határértékek",
    limitsLead:
      "Ugyanazt a levegőt két számsor írja le. Az Egészségügyi Világszervezet egészségalapú irányértékeket tesz közzé: azt a koncentrációt, amely alatt nem mérhető káros hatás. Az Európai Unió jogilag kötelező határértékeket állapít meg, amelyek az egészséget a műszakilag és gazdaságilag elérhetővel mérlegelik. 2021 óta a WHO finom szálló porra vonatkozó irányértéke 5 µg/m³ éves átlagban; a hatályos uniós határérték ennek ötszöröse.",
    limitsNote:
      "Ez a rés az oka annak, hogy egy város az európai index „jó” sávjában állhat, és mégis a WHO által biztonságosnak tartott szint fölött lehet: a sáv az európai szabályozásnak való megfelelést méri, nem az orvosi bizonyítékokat. A felülvizsgált uniós irányelv 2030-tól a távolság felét eltünteti. Addig a sáv a jogi megfelelést mutatja, a puszta µg/m³-érték pedig az egészségügyi kockázatot.",
    colWho: "WHO-irányérték",
    colEu: "EU-határérték",
    colEu2030: "EU 2030-tól",
    colMetric: "Éves átlag",
  },
  da: {
    sentAqi: "Luften i {city} i dag: {band} – US AQI {aqi}, europæisk AQI {eu} ({euBand}).",
    sentAqiHere: "Luften her i dag: {band} – US AQI {aqi}, europæisk AQI {eu} ({euBand}).",
    sentDominant: "Den største belastning kommer fra {pollutant} med {value} µg/m³ ({level}).",
    sentPm: "Partiklerne ligger på {pm25} µg/m³ PM2,5 og {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "under WHO's årlige vejledende værdi på 5 µg/m³",
    pmEu: "mellem WHO's årlige vejledende værdi på 5 µg/m³ og EU's grænseværdi på 25",
    pmOver: "over EU's grænseværdi på 25 µg/m³",
    nowTitle: "Luftkvaliteten lige nu der, hvor du er",
    allValues: "Alle luftværdier for {city}",
    limitsTitle: "WHO's vejledende værdier mod EU's grænseværdier",
    limitsLead:
      "To sæt tal beskriver den samme luft. Verdenssundhedsorganisationen udgiver sundhedsbaserede vejledende værdier: den koncentration, hvorunder ingen skade kan måles. EU fastsætter juridisk bindende grænseværdier, der vejer sundhed op mod det teknisk og økonomisk mulige. Siden 2021 har WHO's vejledende værdi for fine partikler været 5 µg/m³ som årsgennemsnit; EU's gældende grænseværdi er fem gange højere.",
    limitsNote:
      "Det spring er grunden til, at en by kan ligge i det europæiske indeks' klasse „god“ og alligevel ligge over det niveau, WHO anser for sikkert: klassen måler efterlevelse af europæisk politik, ikke medicinsk evidens. Det reviderede EU-direktiv fjerner halvdelen af afstanden fra 2030. Indtil da er klassen den juridiske udmelding og det nøgne µg/m³-tal den sundhedsfaglige.",
    colWho: "WHO-værdi",
    colEu: "EU-grænseværdi",
    colEu2030: "EU fra 2030",
    colMetric: "Årsgennemsnit",
  },
  sl: {
    sentAqi: "Kakovost zraka v kraju {city} danes: {band} – US AQI {aqi}, evropski AQI {eu} ({euBand}).",
    sentAqiHere: "Kakovost zraka tu danes: {band} – US AQI {aqi}, evropski AQI {eu} ({euBand}).",
    sentDominant: "Največjo obremenitev povzroča {pollutant} pri {value} µg/m³ ({level}).",
    sentPm: "Delci dosegajo {pm25} µg/m³ PM2.5 in {pm10} µg/m³ PM10 – {verdict}.",
    pmWho: "pod letno smernico SZO (5 µg/m³)",
    pmEu: "med letno smernico SZO (5 µg/m³) in mejno vrednostjo EU (25)",
    pmOver: "nad mejno vrednostjo EU 25 µg/m³",
    nowTitle: "Kakovost zraka prav zdaj tam, kjer si",
    allValues: "Vse vrednosti zraka za {city}",
    limitsTitle: "Smernice SZO proti mejnim vrednostim EU",
    limitsLead:
      "Isti zrak opisujeta dva niza števil. Svetovna zdravstvena organizacija objavlja smernice, utemeljene na zdravju: koncentracijo, pod katero škode ni mogoče izmeriti. Evropska unija določa pravno zavezujoče mejne vrednosti, ki tehtajo med zdravjem ter tehnično in ekonomsko dosegljivim. Od leta 2021 je smernica SZO za drobne delce 5 µg/m³ kot letno povprečje; veljavna mejna vrednost EU je petkrat višja.",
    limitsNote:
      "Prav ta vrzel je razlog, da je mesto lahko v razredu „dobro“ evropskega indeksa in vendar nad ravnjo, ki jo SZO šteje za varno: razred meri skladnost z evropsko politiko, ne z medicinskimi dokazi. Prenovljena direktiva EU od leta 2030 prepolovi to vrzel. Do takrat je razred pravna trditev, gola številka v µg/m³ pa zdravstvena.",
    colWho: "Smernica SZO",
    colEu: "Mejna vrednost EU",
    colEu2030: "EU od 2030",
    colMetric: "Letno povprečje",
  },
  lt: {
    sentAqi: "Oro kokybė vietovėje {city} šiandien: {band} – US AQI {aqi}, Europos AQI {eu} ({euBand}).",
    sentAqiHere: "Oro kokybė čia šiandien: {band} – US AQI {aqi}, Europos AQI {eu} ({euBand}).",
    sentDominant: "Didžiausią apkrovą sukelia {pollutant} – {value} µg/m³ ({level}).",
    sentPm: "Kietosios dalelės yra {pm25} µg/m³ KD2,5 ir {pm10} µg/m³ KD10 – {verdict}.",
    pmWho: "žemiau PSO metinės gairės 5 µg/m³",
    pmEu: "tarp PSO metinės gairės 5 µg/m³ ir ES ribos 25",
    pmOver: "virš ES ribos 25 µg/m³",
    nowTitle: "Oro kokybė dabar ten, kur esi",
    allValues: "Visos oro reikšmės vietovei {city}",
    limitsTitle: "PSO gairės prieš ES ribines vertes",
    limitsLead:
      "Tą patį orą aprašo du skaičių rinkiniai. Pasaulio sveikatos organizacija skelbia sveikata grįstas gaires: koncentraciją, žemiau kurios žala nėra išmatuojama. Europos Sąjunga nustato teisiškai privalomas ribines vertes, kuriose sveikata derinama su tuo, kas techniškai ir ekonomiškai pasiekiama. Nuo 2021 m. PSO gairė smulkioms dalelėms yra 5 µg/m³ metinis vidurkis; galiojanti ES riba penkis kartus didesnė.",
    limitsNote:
      "Būtent šis atotrūkis paaiškina, kodėl miestas gali būti Europos indekso juostoje „gera“ ir vis dėlto viršyti lygį, kurį PSO laiko saugiu: juosta matuoja Europos politikos laikymąsi, o ne medicininius įrodymus. Peržiūrėta ES direktyva nuo 2030 m. sumažina šį skirtumą per pusę. Iki tol juosta yra teisinis teiginys, o plikas skaičius µg/m³ – sveikatos.",
    colWho: "PSO gairė",
    colEu: "ES riba",
    colEu2030: "ES nuo 2030",
    colMetric: "Metinis vidurkis",
  },
  fa: {
    sentAqi: "هوای {city} امروز {band} است — US AQI {aqi}، شاخص کیفیت هوای اروپا {eu} ({euBand}).",
    sentAqiHere: "هوای اینجا امروز {band} است — US AQI {aqi}، شاخص کیفیت هوای اروپا {eu} ({euBand}).",
    sentDominant: "بیشترین بار از {pollutant} می‌آید، با {value} میکروگرم بر مترمکعب ({level}).",
    sentPm: "ذرات معلق {pm25} میکروگرم بر مترمکعب PM2.5 و {pm10} میکروگرم بر مترمکعب PM10 است — {verdict}.",
    pmWho: "زیر رهنمود سالانهٔ سازمان جهانی بهداشت یعنی ۵ میکروگرم بر مترمکعب",
    pmEu: "میان رهنمود سالانهٔ سازمان جهانی بهداشت یعنی ۵ میکروگرم بر مترمکعب و حد اتحادیهٔ اروپا یعنی ۲۵",
    pmOver: "بالاتر از حد اتحادیهٔ اروپا یعنی ۲۵ میکروگرم بر مترمکعب",
    nowTitle: "کیفیت هوا همین حالا، همان‌جا که هستی",
    allValues: "همهٔ مقادیر هوا برای {city}",
    limitsTitle: "رهنمودهای سازمان جهانی بهداشت در برابر حدود اتحادیهٔ اروپا",
    limitsLead:
      "دو دسته عدد همان یک هوا را توصیف می‌کنند. سازمان جهانی بهداشت مقادیر رهنمودی مبتنی بر سلامت منتشر می‌کند: غلظتی که زیر آن آسیبی قابل اندازه‌گیری نیست. اتحادیهٔ اروپا حدود الزام‌آور قانونی تعیین می‌کند که سلامت را در برابر آنچه از نظر فنی و اقتصادی شدنی است می‌سنجد. از ۲۰۲۱ رهنمود سازمان برای ذرات ریز ۵ میکروگرم بر مترمکعب به‌صورت میانگین سالانه است؛ حد جاری اتحادیهٔ اروپا پنج برابر آن است.",
    limitsNote:
      "همین شکاف است که سبب می‌شود شهری در نوار «خوب» شاخص اروپایی بایستد و با این حال بالاتر از سطحی باشد که سازمان جهانی بهداشت ایمن می‌داند: نوار، پایبندی به سیاست اروپایی را می‌سنجد نه شواهد پزشکی را. دستورالعمل بازنگری‌شدهٔ اتحادیهٔ اروپا از ۲۰۳۰ نیمی از این فاصله را می‌بندد. تا آن زمان، نوار گزارهٔ حقوقی است و عدد خام میکروگرم بر مترمکعب گزارهٔ سلامت.",
    colWho: "رهنمود سازمان جهانی بهداشت",
    colEu: "حد اتحادیهٔ اروپا",
    colEu2030: "اتحادیهٔ اروپا از ۲۰۳۰",
    colMetric: "میانگین سالانه",
  },
  ja: {
    sentAqi: "{city}の大気は今日{band}です——US AQI {aqi}、欧州AQI {eu}（{euBand}）。",
    sentAqiHere: "ここの大気は今日{band}です——US AQI {aqi}、欧州AQI {eu}（{euBand}）。",
    sentDominant: "最大の負荷は{pollutant}で、{value} µg/m³（{level}）です。",
    sentPm: "粒子状物質はPM2.5が{pm25} µg/m³、PM10が{pm10} µg/m³——{verdict}。",
    pmWho: "WHOの年平均指針値5 µg/m³を下回っています",
    pmEu: "WHOの年平均指針値5 µg/m³とEUの基準値25の間です",
    pmOver: "EUの基準値25 µg/m³を上回っています",
    nowTitle: "今いる場所の大気質",
    allValues: "{city}の大気質の値をすべて見る",
    limitsTitle: "WHO指針値とEU基準値",
    limitsLead:
      "同じ空気を二組の数字が説明します。世界保健機関は健康に基づく指針値、すなわち害が測定されない濃度を公表します。欧州連合は法的拘束力のある基準値を定め、健康と技術的・経済的に達成可能な水準とを比較考量します。2021年以降、微小粒子状物質に対するWHOの指針値は年平均5 µg/m³であり、現行のEU基準値はその5倍です。",
    limitsNote:
      "この差があるため、ある都市が欧州指数の「良好」に入りながら、WHOが安全とみなす水準を超えていることがあります。指数の区分が測っているのは欧州の政策への適合であって、医学的根拠ではありません。改正EU指令は2030年からこの差の半分を埋めます。それまでは、区分は法的な言明、µg/m³の生の数値が健康上の言明だと読んでください。",
    colWho: "WHO指針値",
    colEu: "EU基準値",
    colEu2030: "2030年からのEU",
    colMetric: "年平均",
  },
  zh: {
    sentAqi: "{city}今天的空气质量：{band}——US AQI {aqi}，欧洲AQI {eu}（{euBand}）。",
    sentAqiHere: "此地今天的空气质量：{band}——US AQI {aqi}，欧洲AQI {eu}（{euBand}）。",
    sentDominant: "首要污染物为{pollutant}，浓度为 {value} µg/m³（{level}）。",
    sentPm: "颗粒物为 PM2.5 {pm25} µg/m³、PM10 {pm10} µg/m³——{verdict}。",
    pmWho: "低于世卫组织 5 µg/m³ 的年均指导值",
    pmEu: "介于世卫组织 5 µg/m³ 的年均指导值与欧盟 25 的限值之间",
    pmOver: "高于欧盟 25 µg/m³ 的限值",
    nowTitle: "你所在位置此刻的空气质量",
    allValues: "查看{city}的全部空气数值",
    limitsTitle: "世卫组织指导值与欧盟限值",
    limitsLead:
      "同一片空气有两套数字。世界卫生组织发布以健康为依据的指导值：低于该浓度便测不到危害。欧盟制定具有法律约束力的限值，在健康与技术、经济可达性之间权衡。自2021年起，世卫组织对细颗粒物的指导值是年均 5 µg/m³，而现行欧盟限值是它的五倍。",
    limitsNote:
      "正因为存在这一差距，一座城市可以处在欧洲指数的“优”档，却仍高于世卫组织视为安全的水平：档位衡量的是对欧洲政策的合规，而不是医学证据。修订后的欧盟指令自2030年起把差距缩小一半。在此之前，请把档位当作法律结论，把 µg/m³ 的原始数值当作健康结论。",
    colWho: "世卫指导值",
    colEu: "欧盟限值",
    colEu2030: "2030年起欧盟",
    colMetric: "年均值",
  },
  ko: {
    sentAqi: "{city}의 대기는 오늘 {band} 수준입니다 — US AQI {aqi}, 유럽 AQI {eu}({euBand}).",
    sentAqiHere: "이곳의 대기는 오늘 {band} 수준입니다 — US AQI {aqi}, 유럽 AQI {eu}({euBand}).",
    sentDominant: "주요 오염물질은 {pollutant}이며 {value} µg/m³({level})입니다.",
    sentPm: "입자상 물질은 PM2.5 {pm25} µg/m³, PM10 {pm10} µg/m³ — {verdict}.",
    pmWho: "WHO 연평균 권고치 5 µg/m³ 아래입니다",
    pmEu: "WHO 연평균 권고치 5 µg/m³와 EU 기준치 25 사이입니다",
    pmOver: "EU 기준치 25 µg/m³보다 높습니다",
    nowTitle: "지금 내 위치의 대기질",
    allValues: "{city}의 모든 대기질 수치 보기",
    limitsTitle: "WHO 권고치와 EU 기준치",
    limitsLead:
      "같은 공기를 두 가지 숫자 체계가 설명합니다. 세계보건기구는 건강에 근거한 권고치, 즉 그 아래에서는 해로움이 측정되지 않는 농도를 발표합니다. 유럽연합은 법적 구속력이 있는 기준치를 정하며, 건강을 기술적·경제적으로 달성 가능한 수준과 견줍니다. 2021년부터 초미세먼지(PM2.5)에 대한 WHO 권고치는 연평균 5 µg/m³이고, 현행 EU 기준치는 그 다섯 배입니다.",
    limitsNote:
      "이 간극 때문에 어떤 도시는 유럽 지수의 “좋음” 구간에 있으면서도 WHO가 안전하다고 보는 수준을 넘을 수 있습니다. 구간이 재는 것은 유럽 정책의 준수 여부이지 의학적 근거가 아닙니다. 개정된 EU 지침은 2030년부터 그 차이의 절반을 메웁니다. 그때까지 구간은 법적 진술로, µg/m³ 수치는 건강 진술로 읽으십시오.",
    colWho: "WHO 권고치",
    colEu: "EU 기준치",
    colEu2030: "2030년부터 EU",
    colMetric: "연평균",
  },
  vi: {
    sentAqi: "Không khí ở {city} hôm nay ở mức {band} — US AQI {aqi}, AQI châu Âu {eu} ({euBand}).",
    sentAqiHere: "Không khí ở đây hôm nay ở mức {band} — US AQI {aqi}, AQI châu Âu {eu} ({euBand}).",
    sentDominant: "Gánh nặng lớn nhất đến từ {pollutant}, ở mức {value} µg/m³ ({level}).",
    sentPm: "Bụi mịn ở mức {pm25} µg/m³ PM2.5 và {pm10} µg/m³ PM10 — {verdict}.",
    pmWho: "dưới giá trị hướng dẫn năm của WHO là 5 µg/m³",
    pmEu: "nằm giữa giá trị hướng dẫn năm 5 µg/m³ của WHO và giới hạn 25 của EU",
    pmOver: "trên giới hạn 25 µg/m³ của EU",
    nowTitle: "Chất lượng không khí ngay lúc này ở nơi bạn đang đứng",
    allValues: "Tất cả chỉ số không khí của {city}",
    limitsTitle: "Hướng dẫn của WHO so với giới hạn của EU",
    limitsLead:
      "Cùng một bầu không khí được mô tả bằng hai bộ số. Tổ chức Y tế Thế giới công bố các giá trị hướng dẫn dựa trên sức khỏe: nồng độ mà dưới mức đó không đo được tác hại. Liên minh châu Âu đặt ra các giới hạn ràng buộc pháp lý, cân nhắc giữa sức khỏe và những gì khả thi về kỹ thuật lẫn kinh tế. Từ năm 2021, giá trị hướng dẫn của WHO cho bụi mịn là 5 µg/m³ trung bình năm; giới hạn hiện hành của EU cao gấp năm lần.",
    limitsNote:
      "Khoảng cách đó lý giải vì sao một thành phố có thể nằm trong nhóm “Tốt” của chỉ số châu Âu mà vẫn vượt mức WHO coi là an toàn: nhóm ấy đo mức tuân thủ chính sách châu Âu, không phải bằng chứng y học. Chỉ thị EU sửa đổi xóa một nửa khoảng cách kể từ năm 2030. Cho đến lúc đó, hãy đọc nhóm như một phát biểu pháp lý và con số µg/m³ như phát biểu về sức khỏe.",
    colWho: "Hướng dẫn WHO",
    colEu: "Giới hạn EU",
    colEu2030: "EU từ 2030",
    colMetric: "Trung bình năm",
  },
};

/** Lokalisierte Hub-Prosa mit `{platzhalter}`-Einsetzung; Englisch, wo keine Uebersetzung steht. */
export function airHubCopy(lang: string, key: string, vars?: Record<string, string>): string {
  let out = AIR_HUB_COPY[lang as PageLang]?.[key] ?? AIR_HUB_COPY_EN[key] ?? "";
  if (vars && lang === "fr") out = frInterpolate(out, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}

/**
 * Die Zahlen des Kastens — EINMAL, als Daten.
 *
 * WHO-Luftgueteleitlinien 2021 (Jahresmittel) gegen die geltende EU-Richtlinie 2008/50/EG und
 * die Neufassung (EU) 2024/2881, die ab 2030 gilt. Die Stoffnamen sind Formeln und brauchen
 * keine Uebersetzung; die Spaltenkoepfe stehen oben in der Tabelle.
 */
export const AIR_LIMITS: Array<{ label: string; who: number; eu: number; eu2030: number }> = [
  { label: "PM2.5", who: 5, eu: 25, eu2030: 10 },
  { label: "PM10", who: 15, eu: 40, eu2030: 20 },
  { label: "NO₂", who: 10, eu: 40, eu2030: 20 },
];
