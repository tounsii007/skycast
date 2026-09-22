// Copy for the SSR "Forecast confidence" card on the city page (components/weather/
// ForecastConfidenceCard). One `xx: {` block per page language: that is the only shape
// lib/seo/typography.guard reads, so the house rules (dash, quotation marks, the French
// protected space, CJK brackets) hold here as everywhere else. A component file would sit
// outside the guard's walk.
//
// Until 16.09.2026 the card had en + de only, and from v1.26.66 it stayed off in the other 32
// languages rather than render English there. Before translating, the English went through two
// independent fact-checks against what the code measures (16.09.2026):
//   • the spreads describe the present moment — the models' values for the current hour (see
//     lib/forecast-blend) — so no sentence speaks of "today's forecast", and nothing is compared
//     with a "usual" value;
//   • only temperature, wind speed and precipitation are compared. The level was a WEIGHTED mean
//     then (dry weather pins precipitation at 100), hence "taken together" rather than "closely
//     on every variable". Since 16.09.2026 the weakest variable sets it (lib/weather/
//     model-consensus), which only makes "high" stricter, so the sentence still holds;
//   • best_match is a fifth blend member (Open-Meteo's highest-resolution model for the place,
//     e.g. ICON-D2 in Central Europe, HRRR in North America) and the *_seamless members switch
//     to regional models at short range: not "independent global" models, and the four names
//     are models the blend INCLUDES, not the complete set. The spread itself compares the four,
//     with the one farthest from the rest set aside.
// The translations then went through two gates: a native translator per language, and an
// independent native reviewer who saw the rendered card.
//
// Checked for every language by the card test: every field filled, ECMWF/ICON/GFS/GEM unchanged,
// exactly one {list} in `models`. The score ("82/100") is printed by the component, never by
// the copy.
//
// `explain` is keyed rather than an array on purpose: typography.guard skips a line that starts
// with a quotation mark (its filter for the English keys of whole-language files), so array
// items on lines of their own would go unchecked — a planted em dash in the German paragraph
// passed the guard that way.
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";

export type ConfidenceLevel = "high" | "medium" | "low";
export type ConsensusMetricKey = "temperature" | "wind" | "precipitation" | "direction";

/** The explanation paragraphs, in render order. */
export const EXPLAIN_ORDER = ["blend", "spread", "differences", "horizon"] as const;
export type ExplainKey = (typeof EXPLAIN_ORDER)[number];

export interface ForecastConfidenceCopy {
  title: string;
  levels: Record<ConfidenceLevel, string>;
  levelBody: Record<ConfidenceLevel, string>;
  /** Printed right before the score: "Model agreement 82/100". */
  agreement: string;
  metricNames: Record<ConsensusMetricKey, string>;
  explainSummary: string;
  explain: Record<ExplainKey, string>;
  /** Sentence with exactly one {list}, which becomes "ECMWF, ICON, GFS and GEM" in the page
   *  language (Intl.ListFormat, conjunction). */
  models: string;
}

export const FORECAST_CONFIDENCE_COPY: Record<string, ForecastConfidenceCopy> = {
  en: {
    title: "Forecast confidence",
    levels: {
      high: "Relatively high confidence",
      medium: "Moderate confidence",
      low: "Lower confidence",
    },
    levelBody: {
      high: "Taken together, the forecast models largely agree on current temperature, wind and precipitation.",
      medium: "The models partly agree on the current conditions.",
      low: "The models disagree noticeably on the current conditions.",
    },
    agreement: "Model agreement",
    metricNames: {
      temperature: "Temperature",
      wind: "Wind",
      precipitation: "Precipitation",
      direction: "Wind direction",
    },
    explainSummary: "How is this measured?",
    explain: {
      blend: "We blend several weather models, including ECMWF, ICON, GFS and GEM. This score reflects how closely they agree — not a probability of a specific outcome.",
      spread: "A small spread between the models means high agreement; a large spread signals more uncertainty.",
      differences: "Models can differ because of how they represent the atmosphere, especially for precipitation and in unstable weather.",
      horizon: "Confidence naturally falls the further ahead the forecast reaches; this score covers only current temperature, wind and precipitation.",
    },
    models: "Models include {list}.",
  },
  de: {
    title: "Prognosesicherheit",
    levels: {
      high: "Relativ hohe Sicherheit",
      medium: "Mittlere Sicherheit",
      low: "Geringe Sicherheit",
    },
    levelBody: {
      high: "Insgesamt stimmen die Wettermodelle bei den aktuellen Werten für Temperatur, Wind und Niederschlag weitgehend überein.",
      medium: "Die Modelle stimmen beim aktuellen Wetter teilweise überein.",
      low: "Die Modelle weichen beim aktuellen Wetter deutlich voneinander ab.",
    },
    agreement: "Modellübereinstimmung",
    metricNames: {
      temperature: "Temperatur",
      wind: "Wind",
      precipitation: "Niederschlag",
      direction: "Windrichtung",
    },
    explainSummary: "Wie wird das berechnet?",
    explain: {
      blend: "Wir kombinieren mehrere Wettermodelle, darunter ECMWF, ICON, GFS und GEM. Dieser Wert zeigt, wie stark sie übereinstimmen – nicht, wie wahrscheinlich ein bestimmtes Wetterereignis ist.",
      spread: "Eine kleine Streuung zwischen den Modellen bedeutet hohe Übereinstimmung; eine große Streuung deutet auf mehr Unsicherheit hin.",
      differences: "Modelle können sich unterscheiden, weil sie die Atmosphäre unterschiedlich abbilden – besonders beim Niederschlag und bei labiler Wetterlage.",
      horizon: "Die Sicherheit nimmt naturgemäß ab, je weiter die Vorhersage in die Zukunft reicht; dieser Wert bezieht sich nur auf die aktuellen Angaben zu Temperatur, Wind und Niederschlag.",
    },
    models: "Zu den Modellen gehören {list}.",
  },
  es: {
    title: "Fiabilidad del pronóstico",
    levels: {
      high: "Confianza relativamente alta",
      medium: "Confianza media",
      low: "Confianza limitada",
    },
    levelBody: {
      high: "En conjunto, los modelos de pronóstico coinciden en gran medida respecto a la temperatura, el viento y la precipitación actuales.",
      medium: "Los modelos coinciden parcialmente respecto a las condiciones actuales.",
      low: "Los modelos discrepan notablemente en cuanto a las condiciones actuales.",
    },
    agreement: "Concordancia de modelos",
    metricNames: {
      temperature: "Temperatura",
      wind: "Viento",
      precipitation: "Precipitación",
      direction: "Dirección del viento",
    },
    explainSummary: "¿Cómo se calcula esta puntuación?",
    explain: {
      blend: "Combinamos varios modelos meteorológicos, entre ellos ECMWF, ICON, GFS y GEM. Esta puntuación refleja hasta qué punto coinciden, no la probabilidad de que ocurra un fenómeno concreto.",
      spread: "Poca dispersión entre los modelos se traduce en una alta concordancia; mucha dispersión apunta a una mayor incertidumbre.",
      differences: "Los modelos pueden diferir, sobre todo en la precipitación y en situaciones de inestabilidad, porque cada uno representa la atmósfera a su manera.",
      horizon: "Es natural que un pronóstico pierda fiabilidad cuanto mayor sea su alcance; esta puntuación solo abarca la temperatura, el viento y la precipitación actuales.",
    },
    models: "Entre los modelos utilizados figuran {list}.",
  },
  fr: {
    title: "Fiabilité des prévisions",
    levels: {
      high: "Confiance relativement élevée",
      medium: "Confiance modérée",
      low: "Confiance limitée",
    },
    levelBody: {
      high: "Dans l'ensemble, les modèles de prévision s'accordent largement sur les valeurs actuelles de température, de vent et de précipitations.",
      medium: "Les modèles s'accordent en partie sur les conditions actuelles.",
      low: "Les modèles divergent nettement sur les conditions actuelles.",
    },
    agreement: "Accord des modèles",
    metricNames: {
      temperature: "Température",
      wind: "Vent",
      precipitation: "Précipitations",
      direction: "Direction du vent",
    },
    explainSummary: "Comment cet indice est-il calculé\u00a0?",
    explain: {
      blend: "Nous combinons plusieurs modèles météorologiques, dont ECMWF, ICON, GFS et GEM. Cet indice reflète leur degré d'accord, et non la probabilité qu'un phénomène précis se produise.",
      spread: "Une faible dispersion entre les modèles correspond à un accord élevé\u00a0; une forte dispersion est le signe d'une plus grande incertitude.",
      differences: "Les modèles peuvent diverger, en particulier pour les précipitations et par temps instable, car chacun représente l'atmosphère à sa manière.",
      horizon: "La fiabilité d'une prévision diminue naturellement à mesure que l'échéance s'éloigne\u00a0; cet indice ne porte que sur les valeurs actuelles de température, de vent et de précipitations.",
    },
    models: "Parmi les modèles utilisés figurent {list}.",
  },
  it: {
    title: "Affidabilità delle previsioni",
    levels: {
      high: "Affidabilità relativamente alta",
      medium: "Affidabilità media",
      low: "Affidabilità limitata",
    },
    levelBody: {
      high: "Nel complesso, i modelli di previsione concordano in larga misura sui valori attuali di temperatura, vento e precipitazioni.",
      medium: "I modelli concordano in parte sulle condizioni attuali.",
      low: "I modelli divergono sensibilmente sulle condizioni attuali.",
    },
    agreement: "Accordo dei modelli",
    metricNames: {
      temperature: "Temperatura",
      wind: "Vento",
      precipitation: "Precipitazioni",
      direction: "Direzione del vento",
    },
    explainSummary: "Come si calcola questo punteggio?",
    explain: {
      blend: "Combiniamo diversi modelli meteorologici, tra cui ECMWF, ICON, GFS e GEM. Questo punteggio esprime il loro grado di accordo, non la probabilità che si verifichi un determinato fenomeno.",
      spread: "Una dispersione ridotta tra i modelli corrisponde a un accordo elevato; una dispersione ampia è segno di maggiore incertezza.",
      differences: "I modelli possono differire, soprattutto per le precipitazioni e in situazioni di instabilità, perché rappresentano l'atmosfera in modi diversi.",
      horizon: "È naturale che l'affidabilità diminuisca man mano che la previsione si spinge più in là nel tempo; questo punteggio riguarda solo i valori attuali di temperatura, vento e precipitazioni.",
    },
    models: "Tra i modelli utilizzati figurano {list}.",
  },
  pt: {
    title: "Fiabilidade da previsão",
    levels: {
      high: "Confiança relativamente alta",
      medium: "Confiança média",
      low: "Confiança limitada",
    },
    levelBody: {
      high: "No conjunto, os modelos de previsão concordam em grande parte quanto aos valores atuais de temperatura, vento e precipitação.",
      medium: "Os modelos concordam em parte quanto às condições atuais.",
      low: "Os modelos divergem claramente quanto às condições atuais.",
    },
    agreement: "Concordância dos modelos",
    metricNames: {
      temperature: "Temperatura",
      wind: "Vento",
      precipitation: "Precipitação",
      direction: "Direção do vento",
    },
    explainSummary: "Como é calculada esta pontuação?",
    explain: {
      blend: "Combinamos vários modelos meteorológicos, entre os quais ECMWF, ICON, GFS e GEM. Esta pontuação indica até que ponto concordam entre si, e não a probabilidade de ocorrer um fenómeno concreto.",
      spread: "Uma pequena dispersão entre os modelos corresponde a uma concordância elevada; uma grande dispersão é sinal de maior incerteza.",
      differences: "Os modelos podem divergir, sobretudo na precipitação e em situações de instabilidade, porque cada um representa a atmosfera à sua maneira.",
      horizon: "É natural que uma previsão perca fiabilidade quanto maior for o seu alcance; esta pontuação abrange apenas a temperatura, o vento e a precipitação atuais.",
    },
    models: "Entre os modelos utilizados contam-se {list}.",
  },
  nl: {
    title: "Betrouwbaarheid van de verwachting",
    levels: {
      high: "Vrij hoge betrouwbaarheid",
      medium: "Matige betrouwbaarheid",
      low: "Lage betrouwbaarheid",
    },
    levelBody: {
      high: "Alles bij elkaar genomen zijn de weermodellen het grotendeels eens over de actuele temperatuur, wind en neerslag.",
      medium: "De modellen zijn het gedeeltelijk eens over het actuele weer.",
      low: "De modellen lopen duidelijk uiteen wat het actuele weer betreft.",
    },
    agreement: "Overeenstemming tussen modellen",
    metricNames: {
      temperature: "Temperatuur",
      wind: "Wind",
      precipitation: "Neerslag",
      direction: "Windrichting",
    },
    explainSummary: "Hoe wordt dit berekend?",
    explain: {
      blend: "We combineren verschillende weermodellen, waaronder ECMWF, ICON, GFS en GEM. Deze score geeft aan hoe goed ze onderling overeenstemmen, niet hoe groot de kans is op een bepaald weerverschijnsel.",
      spread: "Is de spreiding tussen de modellen klein, dan stemmen ze goed overeen; een grote spreiding wijst op meer onzekerheid.",
      differences: "Modellen kunnen van elkaar verschillen doordat elk model de atmosfeer op zijn eigen manier nabootst. Dat speelt vooral bij neerslag en in onstabiele lucht.",
      horizon: "De betrouwbaarheid neemt uiteraard af naarmate de verwachting verder vooruitkijkt; deze score gaat alleen over de actuele temperatuur, wind en neerslag.",
    },
    models: "De gebruikte modellen zijn onder meer {list}.",
  },
  pl: {
    title: "Wiarygodność prognozy",
    levels: {
      high: "Stosunkowo wysoka wiarygodność",
      medium: "Średnia wiarygodność",
      low: "Niska wiarygodność",
    },
    levelBody: {
      high: "Ogólnie rzecz biorąc, modele prognostyczne są w dużej mierze zgodne co do aktualnej temperatury, wiatru i opadów.",
      medium: "Modele są częściowo zgodne co do aktualnych warunków pogodowych.",
      low: "Wskazania modeli dla aktualnych warunków pogodowych wyraźnie się różnią.",
    },
    agreement: "Zgodność modeli",
    metricNames: {
      temperature: "Temperatura",
      wind: "Wiatr",
      precipitation: "Opady",
      direction: "Kierunek wiatru",
    },
    explainSummary: "Jak to obliczamy?",
    explain: {
      blend: "Łączymy kilka modeli pogodowych, w tym ECMWF, ICON, GFS i GEM. Ta ocena wyraża stopień ich zgodności, a nie prawdopodobieństwo wystąpienia określonego zjawiska pogodowego.",
      spread: "Niewielki rozrzut między modelami oznacza wysoką zgodność, a duży rozrzut wskazuje na większą niepewność.",
      differences: "Modele mogą się różnić, ponieważ w odmienny sposób odwzorowują procesy atmosferyczne, zwłaszcza w przypadku opadów i niestabilnej masy powietrza.",
      horizon: "Im dalej w przyszłość sięga prognoza, tym z natury rzeczy mniejsza jest jej wiarygodność; ta ocena obejmuje tylko aktualną temperaturę, wiatr i opady.",
    },
    models: "Wśród uwzględnionych modeli są {list}.",
  },
  ru: {
    title: "Достоверность прогноза",
    levels: {
      high: "Относительно высокая достоверность",
      medium: "Средняя достоверность",
      low: "Невысокая достоверность",
    },
    levelBody: {
      high: "В совокупности прогностические модели в основном сходятся в оценках текущей температуры, ветра и осадков.",
      medium: "Модели частично сходятся в оценках текущей погоды.",
      low: "Модели заметно расходятся в оценках текущей погоды.",
    },
    agreement: "Согласованность моделей",
    metricNames: {
      temperature: "Температура",
      wind: "Ветер",
      precipitation: "Осадки",
      direction: "Направление ветра",
    },
    explainSummary: "Как рассчитывается этот показатель?",
    explain: {
      blend: "Мы объединяем несколько прогностических моделей, в том числе ECMWF, ICON, GFS и GEM. Этот показатель отражает степень совпадения их данных, а не вероятность того или иного погодного явления.",
      spread: "Небольшой разброс между моделями означает, что они хорошо согласуются; большой разброс указывает на более высокую неопределённость.",
      differences: "Модели могут расходиться, поскольку по-разному воспроизводят процессы в атмосфере, особенно в прогнозе осадков и при её неустойчивом состоянии.",
      horizon: "Достоверность прогноза закономерно снижается с увеличением срока, на который он составлен; этот показатель относится только к текущим значениям температуры, ветра и осадков.",
    },
    models: "В число используемых моделей входят {list}.",
  },
  uk: {
    title: "Достовірність прогнозу",
    levels: {
      high: "Відносно висока достовірність",
      medium: "Середня достовірність",
      low: "Невисока достовірність",
    },
    levelBody: {
      high: "У сукупності прогностичні моделі здебільшого сходяться в оцінках поточної температури, вітру та опадів.",
      medium: "Моделі частково сходяться в оцінках поточної погоди.",
      low: "Моделі помітно розходяться в оцінках поточної погоди.",
    },
    agreement: "Узгодженість моделей",
    metricNames: {
      temperature: "Температура",
      wind: "Вітер",
      precipitation: "Опади",
      direction: "Напрямок вітру",
    },
    explainSummary: "Як обчислюють цей показник?",
    explain: {
      blend: "Ми поєднуємо кілька прогностичних моделей, зокрема ECMWF, ICON, GFS і GEM. Цей показник відображає ступінь їхньої узгодженості, а не ймовірність того чи іншого погодного явища.",
      spread: "Невеликий розкид між моделями означає високу узгодженість, а значний вказує на більшу невизначеність.",
      differences: "Моделі можуть розходитися, оскільки по-різному відтворюють процеси в атмосфері, особливо в прогнозі опадів і за її нестійкого стану.",
      horizon: "Достовірність прогнозу закономірно знижується зі збільшенням терміну, на який його складено; цей показник стосується лише поточних значень температури, вітру та опадів.",
    },
    models: "Серед моделей, які ми використовуємо, є {list}.",
  },
  ro: {
    title: "Fiabilitatea prognozei",
    levels: {
      high: "Fiabilitate relativ ridicată",
      medium: "Fiabilitate medie",
      low: "Fiabilitate scăzută",
    },
    levelBody: {
      high: "În ansamblu, modelele de prognoză sunt în mare măsură de acord în privința valorilor actuale de temperatură, vânt și precipitații.",
      medium: "Modelele sunt parțial de acord în privința vremii actuale.",
      low: "Modelele diferă vizibil în privința vremii actuale.",
    },
    agreement: "Acordul modelelor",
    metricNames: {
      temperature: "Temperatură",
      wind: "Vânt",
      precipitation: "Precipitații",
      direction: "Direcția vântului",
    },
    explainSummary: "Cum se calculează?",
    explain: {
      blend: "Combinăm mai multe modele meteorologice, printre care ECMWF, ICON, GFS și GEM. Acest scor arată în ce măsură modelele sunt de acord, nu probabilitatea ca un anumit fenomen să se producă.",
      spread: "O dispersie mică între modele înseamnă un grad ridicat de acord, iar o dispersie mare indică o incertitudine mai mare.",
      differences: "Modelele pot diferi, mai ales în cazul precipitațiilor și în condiții de instabilitate atmosferică, deoarece fiecare reprezintă atmosfera în felul său.",
      horizon: "Firește, cu cât prognoza privește mai departe în viitor, cu atât fiabilitatea este mai mică; acest scor ia în calcul doar valorile actuale de temperatură, vânt și precipitații.",
    },
    models: "Printre modele se numără {list}.",
  },
  el: {
    title: "Αξιοπιστία πρόγνωσης",
    levels: {
      high: "Σχετικά υψηλή αξιοπιστία",
      medium: "Μέτρια αξιοπιστία",
      low: "Χαμηλή αξιοπιστία",
    },
    levelBody: {
      high: "Συνολικά, τα μοντέλα πρόγνωσης συμφωνούν σε μεγάλο βαθμό ως προς τις τρέχουσες τιμές θερμοκρασίας, ανέμου και βροχόπτωσης.",
      medium: "Τα μοντέλα συμφωνούν εν μέρει ως προς τις τρέχουσες καιρικές συνθήκες.",
      low: "Τα μοντέλα αποκλίνουν αισθητά μεταξύ τους ως προς τις τρέχουσες καιρικές συνθήκες.",
    },
    agreement: "Συμφωνία μοντέλων",
    metricNames: {
      temperature: "Θερμοκρασία",
      wind: "Άνεμος",
      precipitation: "Βροχόπτωση",
      direction: "Διεύθυνση ανέμου",
    },
    explainSummary: "Πώς υπολογίζεται;",
    explain: {
      blend: "Συνδυάζουμε διάφορα μετεωρολογικά μοντέλα, μεταξύ των οποίων τα ECMWF, ICON, GFS και GEM. Ο δείκτης αυτός δείχνει πόσο συμφωνούν μεταξύ τους και όχι την πιθανότητα να συμβεί ένα συγκεκριμένο καιρικό φαινόμενο.",
      spread: "Μικρή διασπορά μεταξύ των μοντέλων σημαίνει υψηλή συμφωνία, ενώ μεγάλη διασπορά υποδηλώνει μεγαλύτερη αβεβαιότητα.",
      differences: "Τα μοντέλα μπορεί να διαφέρουν λόγω του τρόπου με τον οποίο αναπαριστούν την ατμόσφαιρα, ιδίως ως προς τη βροχόπτωση και σε συνθήκες ατμοσφαιρικής αστάθειας.",
      horizon: "Η αξιοπιστία μιας πρόγνωσης μειώνεται φυσιολογικά όσο μεγαλώνει ο χρονικός της ορίζοντας. Ο δείκτης αυτός αφορά μόνο τις τρέχουσες τιμές θερμοκρασίας, ανέμου και βροχόπτωσης.",
    },
    models: "Στα μοντέλα περιλαμβάνονται τα {list}.",
  },
  sk: {
    title: "Spoľahlivosť predpovede",
    levels: {
      high: "Pomerne vysoká spoľahlivosť",
      medium: "Stredná spoľahlivosť",
      low: "Nízka spoľahlivosť",
    },
    levelBody: {
      high: "Celkovo sa predpovedné modely pri aktuálnej teplote, vetre a zrážkach vo veľkej miere zhodujú.",
      medium: "Pri aktuálnom počasí sa modely zhodujú len čiastočne.",
      low: "Pri aktuálnom počasí sa modely zreteľne rozchádzajú.",
    },
    agreement: "Zhoda modelov",
    metricNames: {
      temperature: "Teplota",
      wind: "Vietor",
      precipitation: "Zrážky",
      direction: "Smer vetra",
    },
    explainSummary: "Ako sa to počíta?",
    explain: {
      blend: "Kombinujeme viacero meteorologických modelov vrátane ECMWF, ICON, GFS a GEM. Táto hodnota vyjadruje mieru ich zhody, nie pravdepodobnosť výskytu určitého javu.",
      spread: "Malý rozptyl medzi modelmi znamená vysokú zhodu, veľký rozptyl naopak naznačuje väčšiu neistotu.",
      differences: "Modely sa môžu líšiť, pretože každý z nich inak simuluje procesy v atmosfére, najmä pri zrážkach a labilnom zvrstvení ovzdušia.",
      horizon: "Čím ďalej do budúcnosti predpoveď siaha, tým je jej spoľahlivosť prirodzene nižšia; táto hodnota sa týka iba aktuálnej teploty, vetra a zrážok.",
    },
    models: "Medzi použité modely patria {list}.",
  },
  sv: {
    title: "Prognossäkerhet",
    levels: {
      high: "Relativt hög säkerhet",
      medium: "Medelhög säkerhet",
      low: "Låg säkerhet",
    },
    levelBody: {
      high: "Sammantaget är prognosmodellerna till stor del överens om aktuell temperatur, vind och nederbörd.",
      medium: "Modellerna är delvis överens om det aktuella vädret.",
      low: "Modellerna går tydligt isär om det aktuella vädret.",
    },
    agreement: "Modellöverensstämmelse",
    metricNames: {
      temperature: "Temperatur",
      wind: "Vind",
      precipitation: "Nederbörd",
      direction: "Vindriktning",
    },
    explainSummary: "Hur beräknas detta?",
    explain: {
      blend: "Vi kombinerar flera vädermodeller, bland annat ECMWF, ICON, GFS och GEM. Det här värdet visar hur väl de stämmer överens, inte hur sannolikt ett visst väder är.",
      spread: "Liten spridning mellan modellerna innebär god överensstämmelse, medan stor spridning tyder på större osäkerhet.",
      differences: "Modellerna kan skilja sig åt eftersom de beskriver atmosfären på olika sätt. Det gäller särskilt nederbörd och instabila väderlägen.",
      horizon: "Säkerheten minskar av naturliga skäl ju längre fram i tiden prognosen sträcker sig; det här värdet gäller bara aktuell temperatur, vind och nederbörd.",
    },
    models: "Bland modellerna finns {list}.",
  },
  fi: {
    title: "Ennusteen varmuus",
    levels: {
      high: "Melko korkea varmuus",
      medium: "Kohtalainen varmuus",
      low: "Matala varmuus",
    },
    levelBody: {
      high: "Kokonaisuutena sääennustemallit ovat pitkälti yksimielisiä tämänhetkisestä lämpötilasta, tuulesta ja sademäärästä.",
      medium: "Mallit ovat osittain yksimielisiä tämänhetkisestä säästä.",
      low: "Mallien arviot tämänhetkisestä säästä eroavat selvästi toisistaan.",
    },
    agreement: "Mallien yksimielisyys",
    metricNames: {
      temperature: "Lämpötila",
      wind: "Tuuli",
      precipitation: "Sademäärä",
      direction: "Tuulen suunta",
    },
    explainSummary: "Miten tämä lasketaan?",
    explain: {
      blend: "Yhdistämme useita säämalleja, joihin kuuluvat muun muassa ECMWF, ICON, GFS ja GEM. Arvo kertoo, kuinka yksimielisiä mallit ovat, eikä se ole todennäköisyys sille, että jokin tietty sää toteutuu.",
      spread: "Kun mallien välinen hajonta on pieni, mallit ovat hyvin yksimielisiä; suuri hajonta taas viittaa suurempaan epävarmuuteen.",
      differences: "Mallit voivat poiketa toisistaan, koska ne kuvaavat ilmakehän prosesseja eri tavoin, etenkin sademäärän osalta sekä kuuro- ja ukkossäässä.",
      horizon: "Varmuus luonnollisesti heikkenee, mitä kauemmas tulevaisuuteen ennuste ulottuu. Tämä arvo koskee vain tämänhetkistä lämpötilaa, tuulta ja sademäärää.",
    },
    models: "Malleihin kuuluvat muun muassa {list}.",
  },
  nb: {
    title: "Prognosesikkerhet",
    levels: {
      high: "Forholdsvis høy sikkerhet",
      medium: "Moderat sikkerhet",
      low: "Lav sikkerhet",
    },
    levelBody: {
      high: "Samlet sett er værmodellene i stor grad enige om de aktuelle verdiene for temperatur, vind og nedbør.",
      medium: "Modellene er delvis enige om det aktuelle været.",
      low: "Modellene er tydelig uenige om det aktuelle været.",
    },
    agreement: "Modellsamsvar",
    metricNames: {
      temperature: "Temperatur",
      wind: "Vind",
      precipitation: "Nedbør",
      direction: "Vindretning",
    },
    explainSummary: "Hvordan beregnes dette?",
    explain: {
      blend: "Vi kombinerer flere værmodeller, blant annet ECMWF, ICON, GFS og GEM. Verdien viser hvor godt modellene stemmer overens. Den angir ikke sannsynligheten for at en bestemt værsituasjon inntreffer.",
      spread: "Liten spredning mellom modellene betyr godt samsvar; stor spredning tyder på større usikkerhet.",
      differences: "Modellene kan gi ulike resultater fordi de beskriver atmosfæren på hver sin måte, særlig når det gjelder nedbør og når luften er instabil.",
      horizon: "Sikkerheten avtar naturlig nok jo lenger fram i tid prognosen strekker seg. Denne verdien gjelder bare temperatur, vind og nedbør akkurat nå.",
    },
    models: "Blant modellene er {list}.",
  },
  bg: {
    title: "Надеждност на прогнозата",
    levels: {
      high: "Относително висока увереност",
      medium: "Средна увереност",
      low: "Ниска увереност",
    },
    levelBody: {
      high: "Като цяло оценките на прогнозните модели за текущата температура, вятъра и валежите до голяма степен съвпадат.",
      medium: "Оценките на моделите за времето в момента отчасти съвпадат.",
      low: "Оценките на моделите за времето в момента се различават забележимо.",
    },
    agreement: "Съгласие на моделите",
    metricNames: {
      temperature: "Температура",
      wind: "Вятър",
      precipitation: "Валежи",
      direction: "Посока на вятъра",
    },
    explainSummary: "Как се изчислява този показател?",
    explain: {
      blend: "Съчетаваме няколко прогнозни модела, сред които ECMWF, ICON, GFS и GEM. Този показател отразява степента на съгласие между тях, а не вероятността да настъпи дадено метеорологично явление.",
      spread: "Малкото разсейване между моделите означава високо съгласие, а голямото е признак за по-голяма неопределеност.",
      differences: "Моделите могат да се различават, защото пресъздават процесите в атмосферата по различен начин, особено при валежите и когато тя е неустойчива.",
      horizon: "Естествено, колкото по-далеч в бъдещето стига прогнозата, толкова по-ниска е надеждността ѝ; този показател се отнася само за текущите стойности на температурата, вятъра и валежите.",
    },
    models: "Сред използваните модели са {list}.",
  },
  hr: {
    title: "Pouzdanost prognoze",
    levels: {
      high: "Razmjerno visoka pouzdanost",
      medium: "Umjerena pouzdanost",
      low: "Niska pouzdanost",
    },
    levelBody: {
      high: "Ukupno gledano, prognostički se modeli uglavnom slažu u procjenama trenutačne temperature, vjetra i oborina.",
      medium: "Modeli se djelomično slažu u procjenama trenutačnih vremenskih prilika.",
      low: "Modeli se osjetno razilaze u procjenama trenutačnih vremenskih prilika.",
    },
    agreement: "Slaganje modela",
    metricNames: {
      temperature: "Temperatura",
      wind: "Vjetar",
      precipitation: "Oborine",
      direction: "Smjer vjetra",
    },
    explainSummary: "Kako se izračunava ovaj pokazatelj?",
    explain: {
      blend: "Objedinjujemo nekoliko meteoroloških modela, među kojima su ECMWF, ICON, GFS i GEM. Ovaj pokazatelj odražava stupanj njihova slaganja, a ne vjerojatnost da nastupi određena vremenska pojava.",
      spread: "Mali rasap među modelima znači visok stupanj slaganja, a velik rasap upućuje na veću nesigurnost.",
      differences: "Modeli se mogu razlikovati jer na različite načine prikazuju procese u atmosferi, osobito kad je riječ o oborinama i nestabilnom vremenu.",
      horizon: "Pouzdanost prirodno opada što prognoza seže dalje u budućnost; ovaj se pokazatelj odnosi samo na trenutačnu temperaturu, vjetar i oborine.",
    },
    models: "Među modelima su {list}.",
  },
  lv: {
    title: "Prognozes ticamība",
    levels: {
      high: "Samērā augsta ticamība",
      medium: "Vidēja ticamība",
      low: "Zema ticamība",
    },
    levelBody: {
      high: "Kopumā prognožu modeļu dati par pašreizējo temperatūru, vēju un nokrišņiem lielā mērā saskan.",
      medium: "Modeļu dati par pašreizējiem laikapstākļiem daļēji saskan.",
      low: "Modeļu dati par pašreizējiem laikapstākļiem manāmi atšķiras.",
    },
    agreement: "Modeļu saskaņa",
    metricNames: {
      temperature: "Temperatūra",
      wind: "Vējš",
      precipitation: "Nokrišņi",
      direction: "Vēja virziens",
    },
    explainSummary: "Kā to aprēķina?",
    explain: {
      blend: "Mēs apvienojam vairākus laika prognožu modeļus, tostarp ECMWF, ICON, GFS un GEM. Šis rādītājs parāda, cik cieši to dati saskan, nevis konkrētu laikapstākļu iestāšanās varbūtību.",
      spread: "Neliela izkliede starp modeļiem nozīmē ciešu saskaņu, savukārt liela izkliede liecina par lielāku nenoteiktību.",
      differences: "Modeļi atmosfēras procesus atveido dažādi, tāpēc to dati var atšķirties, jo īpaši nokrišņu ziņā un nestabilā atmosfērā.",
      horizon: "Jo tālāk nākotnē sniedzas prognoze, jo likumsakarīgi zemāka ir tās ticamība; šis rādītājs attiecas tikai uz pašreizējo temperatūru, vēju un nokrišņiem.",
    },
    models: "Modeļu vidū ir {list}.",
  },
  et: {
    title: "Prognoosi kindlus",
    levels: {
      high: "Üsna kõrge kindlus",
      medium: "Keskmine kindlus",
      low: "Pigem madal kindlus",
    },
    levelBody: {
      high: "Kokkuvõttes on prognoosimudelite andmed praeguse temperatuuri, tuule ja sademete kohta suures osas kooskõlas.",
      medium: "Mudelite andmed praeguste ilmaolude kohta on osaliselt kooskõlas.",
      low: "Mudelite andmed praeguste ilmaolude kohta erinevad märgatavalt.",
    },
    agreement: "Mudelite kooskõla",
    metricNames: {
      temperature: "Temperatuur",
      wind: "Tuul",
      precipitation: "Sademed",
      direction: "Tuule suund",
    },
    explainSummary: "Kuidas seda arvutatakse?",
    explain: {
      blend: "Kombineerime mitut ilmamudelit, nende hulgas ECMWF, ICON, GFS ja GEM. See näitaja väljendab, kui hästi nende andmed omavahel kokku langevad, ega ole mõne konkreetse ilmanähtuse tõenäosus.",
      spread: "Väike hajuvus mudelite vahel tähendab head kooskõla, suur hajuvus aga viitab suuremale ebakindlusele.",
      differences: "Iga mudel kirjeldab atmosfääriprotsesse omal moel, mistõttu tulemused võivad erineda, eriti sademete puhul ja ebastabiilse õhumassi korral.",
      horizon: "Mida kaugemale tulevikku prognoos ulatub, seda väiksem on loomulikult selle kindlus; see näitaja hõlmab ainult praegust temperatuuri, tuult ja sademeid.",
    },
    models: "Mudelite hulgas on {list}.",
  },
  ca: {
    title: "Fiabilitat de la previsió",
    levels: {
      high: "Fiabilitat relativament alta",
      medium: "Fiabilitat mitjana",
      low: "Fiabilitat baixa",
    },
    levelBody: {
      high: "En conjunt, els models de previsió coincideixen en gran mesura pel que fa a la temperatura, el vent i la precipitació actuals.",
      medium: "Els models coincideixen en part pel que fa al temps actual.",
      low: "Els models discrepen notablement pel que fa al temps actual.",
    },
    agreement: "Concordança de models",
    metricNames: {
      temperature: "Temperatura",
      wind: "Vent",
      precipitation: "Precipitació",
      direction: "Direcció del vent",
    },
    explainSummary: "Com es calcula?",
    explain: {
      blend: "Combinem diversos models meteorològics, com ara ECMWF, ICON, GFS i GEM. Aquesta puntuació indica fins a quin punt coincideixen, no pas la probabilitat que es produeixi un fenomen concret.",
      spread: "Poca dispersió entre els models vol dir una concordança alta; molta dispersió apunta a més incertesa.",
      differences: "Els models poden discrepar perquè representen l'atmosfera de manera diferent, sobretot en la precipitació i quan el temps és inestable.",
      horizon: "Com és natural, la fiabilitat disminueix a mesura que s'allarga el termini de la previsió; aquesta puntuació només té en compte la temperatura, el vent i la precipitació actuals.",
    },
    models: "Entre els models hi ha {list}.",
  },
  is: {
    title: "Spávissa",
    levels: {
      high: "Fremur mikil vissa",
      medium: "Miðlungs vissa",
      low: "Lítil vissa",
    },
    levelBody: {
      high: "Á heildina litið eru veðurlíkönin að mestu sammála um núverandi hita, vind og úrkomu.",
      medium: "Líkönin eru að hluta sammála um núverandi veður.",
      low: "Líkönin eru greinilega ósammála um núverandi veður.",
    },
    agreement: "Samræmi líkana",
    metricNames: {
      temperature: "Hitastig",
      wind: "Vindur",
      precipitation: "Úrkoma",
      direction: "Vindátt",
    },
    explainSummary: "Hvernig er þetta reiknað?",
    explain: {
      blend: "Við sameinum nokkur veðurlíkön, þar á meðal ECMWF, ICON, GFS og GEM. Gildið sýnir hversu vel þeim ber saman en gefur ekki til kynna líkur á tilteknu veðri.",
      spread: "Lítil dreifing milli líkananna þýðir mikið samræmi; mikil dreifing bendir til meiri óvissu.",
      differences: "Líkönum getur borið á milli vegna þess hvernig þau líkja eftir lofthjúpnum, einkum hvað úrkomu varðar og þegar loft er óstöðugt.",
      horizon: "Eðli málsins samkvæmt minnkar vissan eftir því sem spáin nær lengra fram í tímann. Þetta gildi á aðeins við núverandi hita, vind og úrkomu.",
    },
    models: "Meðal líkananna eru {list}.",
  },
  tr: {
    title: "Tahmin güvenilirliği",
    levels: {
      high: "Görece yüksek güvenilirlik",
      medium: "Orta düzeyde güvenilirlik",
      low: "Düşük güvenilirlik",
    },
    levelBody: {
      high: "Bir bütün olarak bakıldığında tahmin modelleri, mevcut sıcaklık, rüzgâr ve yağış değerlerinde büyük ölçüde uyuşuyor.",
      medium: "Modeller, mevcut hava koşulları konusunda kısmen uyuşuyor.",
      low: "Modeller, mevcut hava koşulları konusunda belirgin biçimde ayrışıyor.",
    },
    agreement: "Model uyumu",
    metricNames: {
      temperature: "Sıcaklık",
      wind: "Rüzgâr",
      precipitation: "Yağış",
      direction: "Rüzgâr yönü",
    },
    explainSummary: "Bu nasıl hesaplanıyor?",
    explain: {
      blend: "Aralarında ECMWF, ICON, GFS ve GEM'in de bulunduğu çeşitli hava tahmin modellerini birleştiriyoruz. Bu puan, modellerin birbiriyle ne kadar uyuştuğunu gösterir; belirli bir hava olayının gerçekleşme olasılığı değildir.",
      spread: "Modeller arasındaki yayılımın küçük olması yüksek uyum anlamına gelir; büyük bir yayılım ise daha fazla belirsizliğe işaret eder.",
      differences: "Modeller atmosferi farklı biçimlerde temsil ettikleri için sonuçları birbirinden ayrılabilir; bu farklar özellikle yağış değerlerinde ve kararsız havada belirginleşir.",
      horizon: "Tahmin ne kadar ileriye uzanırsa güvenilirlik doğal olarak o kadar azalır; bu puan yalnızca mevcut sıcaklık, rüzgâr ve yağış değerlerini kapsar.",
    },
    models: "Kullanılan modeller arasında {list} yer alır.",
  },
  ar: {
    title: "موثوقية التنبؤ",
    levels: {
      high: "موثوقية عالية نسبيًا",
      medium: "موثوقية متوسطة",
      low: "موثوقية منخفضة",
    },
    levelBody: {
      high: "إجمالًا، تتوافق نماذج التنبؤ إلى حدّ كبير في قيمها الحالية لدرجة الحرارة والرياح والهطول.",
      medium: "تتوافق النماذج جزئيًا في تقديرها للأحوال الجوية الحالية.",
      low: "تختلف النماذج اختلافًا ملحوظًا في تقديرها للأحوال الجوية الحالية.",
    },
    agreement: "توافق النماذج",
    metricNames: {
      temperature: "درجة الحرارة",
      wind: "الرياح",
      precipitation: "الهطول",
      direction: "اتجاه الرياح",
    },
    explainSummary: "كيف يُحسب هذا المؤشر؟",
    explain: {
      blend: "نجمع بين عدة نماذج للتنبؤ الجوي، من بينها ECMWF وICON وGFS وGEM. ويعكس هذا المؤشر مدى توافقها فيما بينها، لا احتمال وقوع حالة جوية بعينها.",
      spread: "يدل التشتّت المحدود بين النماذج على توافق عالٍ، أما التشتّت الواسع فيشير إلى قدر أكبر من عدم اليقين.",
      differences: "قد تختلف النماذج بسبب الطريقة التي يمثّل بها كلٌّ منها الغلاف الجوي، ولا سيما في الهطول وفي حالات عدم الاستقرار الجوي.",
      horizon: "تتراجع الموثوقية بطبيعة الحال كلما طال مدى التنبؤ، أما هذا المؤشر فلا يشمل سوى درجة الحرارة والرياح والهطول في الوقت الحالي.",
    },
    models: "من بين النماذج المستخدمة {list}.",
  },
  cs: {
    title: "Spolehlivost předpovědi",
    levels: {
      high: "Poměrně vysoká spolehlivost",
      medium: "Střední spolehlivost",
      low: "Nízká spolehlivost",
    },
    levelBody: {
      high: "Celkově vzato se předpovědní modely u aktuální teploty, větru a srážek do značné míry shodují.",
      medium: "U aktuálního počasí se modely shodují jen částečně.",
      low: "U aktuálního počasí se modely znatelně rozcházejí.",
    },
    agreement: "Shoda modelů",
    metricNames: {
      temperature: "Teplota",
      wind: "Vítr",
      precipitation: "Srážky",
      direction: "Směr větru",
    },
    explainSummary: "Jak se to počítá?",
    explain: {
      blend: "Kombinujeme několik meteorologických modelů, mimo jiné ECMWF, ICON, GFS a GEM. Tato hodnota vyjadřuje míru jejich shody, nikoli pravděpodobnost výskytu určitého jevu.",
      spread: "Malý rozptyl mezi modely znamená vysokou shodu, velký rozptyl naopak naznačuje větší nejistotu.",
      differences: "Modely se mohou lišit, protože každý z nich jinak simuluje děje v atmosféře, zejména u srážek a při labilním zvrstvení ovzduší.",
      horizon: "Čím dále do budoucnosti předpověď sahá, tím je její spolehlivost přirozeně nižší; tato hodnota se týká pouze aktuální teploty, větru a srážek.",
    },
    models: "Mezi použité modely patří {list}.",
  },
  hu: {
    title: "Előrejelzési megbízhatóság",
    levels: {
      high: "Viszonylag magas megbízhatóság",
      medium: "Közepes megbízhatóság",
      low: "Alacsony megbízhatóság",
    },
    levelBody: {
      high: "Összességében az előrejelző modellek nagyrészt egybehangzó képet adnak a jelenlegi hőmérsékletről, szélről és csapadékról.",
      medium: "A modellek részben egybehangzó képet adnak a jelenlegi időjárásról.",
      low: "A modellek érezhetően eltérő képet adnak a jelenlegi időjárásról.",
    },
    agreement: "Modellek egyezése",
    metricNames: {
      temperature: "Hőmérséklet",
      wind: "Szél",
      precipitation: "Csapadék",
      direction: "Szélirány",
    },
    explainSummary: "Hogyan számítjuk ki?",
    explain: {
      blend: "Több időjárási modellt ötvözünk, köztük az ECMWF, ICON, GFS és GEM modellt. Ez az érték azt mutatja, mennyire egyeznek a modellek, nem pedig azt, hogy mekkora eséllyel következik be egy adott időjárási esemény.",
      spread: "A modellek közötti kis szórás nagyfokú egyezést jelent, a nagy szórás pedig nagyobb bizonytalanságra utal.",
      differences: "A modellek eltérően írják le a légköri folyamatokat, ezért eredményeik különbözhetnek, főleg a csapadéknál és labilis légrétegződés esetén.",
      horizon: "Minél távolabbi időszakra szól az előrejelzés, annál kisebb természetesen a megbízhatósága; ez az érték csak a jelenlegi hőmérsékletre, szélre és csapadékra vonatkozik.",
    },
    models: "Többek között a következő modelleket használjuk: {list}.",
  },
  da: {
    title: "Prognosesikkerhed",
    levels: {
      high: "Forholdsvis høj sikkerhed",
      medium: "Moderat sikkerhed",
      low: "Lav sikkerhed",
    },
    levelBody: {
      high: "Samlet set er vejrmodellerne i vid udstrækning enige om de aktuelle værdier for temperatur, vind og nedbør.",
      medium: "Modellerne er delvis enige om det aktuelle vejr.",
      low: "Modellerne er tydeligt uenige om det aktuelle vejr.",
    },
    agreement: "Modeloverensstemmelse",
    metricNames: {
      temperature: "Temperatur",
      wind: "Vind",
      precipitation: "Nedbør",
      direction: "Vindretning",
    },
    explainSummary: "Hvordan beregnes det?",
    explain: {
      blend: "Vi kombinerer flere vejrmodeller, herunder ECMWF, ICON, GFS og GEM. Værdien viser, hvor godt de stemmer overens, og angiver ikke sandsynligheden for, at en bestemt vejrsituation indtræffer.",
      spread: "En lille spredning mellem modellerne betyder, at de stemmer godt overens; en stor spredning tyder på større usikkerhed.",
      differences: "Modellerne kan afvige fra hinanden, fordi de beskriver atmosfæren på hver sin måde, især når det gælder nedbør, og når luften er instabil.",
      horizon: "Sikkerheden falder naturligt nok, jo længere frem i tiden prognosen rækker. Denne værdi gælder kun den aktuelle temperatur, vind og nedbør.",
    },
    models: "Blandt modellerne er {list}.",
  },
  sl: {
    title: "Zanesljivost napovedi",
    levels: {
      high: "Razmeroma visoka zanesljivost",
      medium: "Srednja zanesljivost",
      low: "Nizka zanesljivost",
    },
    levelBody: {
      high: "V celoti gledano se napovedni modeli v veliki meri ujemajo glede trenutne temperature, vetra in padavin.",
      medium: "Glede trenutnega vremena se modeli ujemajo le deloma.",
      low: "Glede trenutnega vremena se modeli opazno razhajajo.",
    },
    agreement: "Ujemanje modelov",
    metricNames: {
      temperature: "Temperatura",
      wind: "Veter",
      precipitation: "Padavine",
      direction: "Smer vetra",
    },
    explainSummary: "Kako se to izračuna?",
    explain: {
      blend: "Združujemo več vremenskih modelov, med drugim ECMWF, ICON, GFS in GEM. Ta vrednost izraža stopnjo njihovega ujemanja, ne pa verjetnosti določenega vremenskega dogodka.",
      spread: "Majhna razpršenost med modeli pomeni visoko stopnjo ujemanja, velika razpršenost pa nakazuje večjo negotovost.",
      differences: "Modeli se lahko razlikujejo, ker vsak na svoj način simulira atmosferske procese, zlasti pri padavinah in v nestabilnem ozračju.",
      horizon: "Čim dlje v prihodnost sega napoved, tem manjša je po naravi stvari njena zanesljivost; ta vrednost zajema le trenutno temperaturo, veter in padavine.",
    },
    models: "Med uporabljenimi modeli so {list}.",
  },
  lt: {
    title: "Prognozės patikimumas",
    levels: {
      high: "Gana didelis patikimumas",
      medium: "Vidutinis patikimumas",
      low: "Mažesnis patikimumas",
    },
    levelBody: {
      high: "Apskritai vertinant, prognozių modelių duomenys apie dabartinę temperatūrą, vėją ir kritulius didžiąja dalimi sutampa.",
      medium: "Modelių duomenys apie dabartines oro sąlygas sutampa iš dalies.",
      low: "Modelių duomenys apie dabartines oro sąlygas pastebimai skiriasi.",
    },
    agreement: "Modelių sutapimas",
    metricNames: {
      temperature: "Temperatūra",
      wind: "Vėjas",
      precipitation: "Krituliai",
      direction: "Vėjo kryptis",
    },
    explainSummary: "Kaip tai apskaičiuojama?",
    explain: {
      blend: "Deriname kelis orų prognozių modelius, tarp jų ECMWF, ICON, GFS ir GEM. Šis rodiklis atspindi, kiek sutampa jų duomenys, tačiau tai nėra tikimybė, kad įvyks konkretus orų reiškinys.",
      spread: "Maža sklaida tarp modelių reiškia didelį sutapimą, o didelė sklaida rodo didesnį neapibrėžtumą.",
      differences: "Modeliai atmosferos procesus atkuria skirtingai, todėl jų duomenys gali skirtis, ypač kritulių atveju ir esant nestabiliai atmosferai.",
      horizon: "Natūralu, kad kuo toliau į ateitį siekia prognozė, tuo mažesnis jos patikimumas; šis rodiklis apima tik dabartinę temperatūrą, vėją ir kritulius.",
    },
    models: "Tarp modelių yra {list}.",
  },
  fa: {
    title: "اطمینان پیش‌بینی",
    levels: {
      high: "اطمینان نسبتاً بالا",
      medium: "اطمینان متوسط",
      low: "اطمینان پایین",
    },
    levelBody: {
      high: "در مجموع، مدل‌های پیش‌بینی در برآورد دما، باد و بارش کنونی تا حد زیادی با یکدیگر توافق دارند.",
      medium: "مدل‌ها در برآورد وضعیت کنونی هوا تا حدی با یکدیگر توافق دارند.",
      low: "مدل‌ها در برآورد وضعیت کنونی هوا اختلاف محسوسی با یکدیگر دارند.",
    },
    agreement: "توافق مدل‌ها",
    metricNames: {
      temperature: "دما",
      wind: "باد",
      precipitation: "بارش",
      direction: "جهت باد",
    },
    explainSummary: "این شاخص چگونه محاسبه می‌شود؟",
    explain: {
      blend: "چند مدل هواشناسی را با هم ترکیب می‌کنیم، از جمله ECMWF،\u200f ICON،\u200f GFS و GEM. این شاخص نشان می‌دهد این مدل‌ها تا چه حد با یکدیگر توافق دارند، نه اینکه یک رویداد جوی مشخص با چه احتمالی رخ می‌دهد.",
      spread: "پراکندگی کم میان مدل‌ها به معنای توافق بالاست و پراکندگی زیاد از عدم‌قطعیت بیشتری خبر می‌دهد.",
      differences: "مدل‌ها جو را به شیوه‌های گوناگون شبیه‌سازی می‌کنند و از همین رو ممکن است نتایج متفاوتی بدهند، به‌ویژه در بارش و در شرایط ناپایداری جوی.",
      horizon: "اطمینان پیش‌بینی به‌طور طبیعی با دورتر شدن افق زمانی آن کاهش می‌یابد؛ این شاخص فقط دما، باد و بارش کنونی را شامل می‌شود.",
    },
    models: "از جمله مدل‌های مورد استفاده می‌توان به {list} اشاره کرد.",
  },
  ja: {
    title: "予報信頼度",
    levels: {
      high: "比較的高い信頼度",
      medium: "中程度の信頼度",
      low: "低めの信頼度",
    },
    levelBody: {
      high: "総合すると、予報モデルは現在の気温・風・降水についておおむね一致しています。",
      medium: "現在の天気について、モデルは部分的に一致しています。",
      low: "現在の天気について、モデル間で目立った食い違いが見られます。",
    },
    agreement: "モデルの一致度",
    metricNames: {
      temperature: "気温",
      wind: "風",
      precipitation: "降水",
      direction: "風向",
    },
    explainSummary: "この数値の算出方法",
    explain: {
      blend: "ECMWF、ICON、GFS、GEMなど、複数の気象モデルを組み合わせています。この数値はモデル同士がどの程度一致しているかを示すもので、特定の天気になる確率ではありません。",
      spread: "モデル間のばらつきが小さければ一致度は高く、ばらつきが大きければ不確実性が高いと考えられます。",
      differences: "大気の再現方法はモデルによって異なるため、予測値に差が出ることがあります。特に降水量では差が出やすく、大気の状態が不安定なときも同様です。",
      horizon: "予報の信頼度は、先の予報になるほど下がるものです。この数値が対象とするのは、現在の気温・風・降水のみです。",
    },
    models: "使用モデルには{list}などがあります。",
  },
  zh: {
    title: "预报可信度",
    levels: {
      high: "可信度较高",
      medium: "可信度中等",
      low: "可信度较低",
    },
    levelBody: {
      high: "综合来看，各预报模型在当前气温、风和降水方面大体一致。",
      medium: "就当前天气而言，各模型的结果部分一致。",
      low: "就当前天气而言，各模型的结果存在明显分歧。",
    },
    agreement: "模型一致性",
    metricNames: {
      temperature: "气温",
      wind: "风",
      precipitation: "降水",
      direction: "风向",
    },
    explainSummary: "这个分数是如何得出的？",
    explain: {
      blend: "我们综合使用多个天气模型，其中包括ECMWF、ICON、GFS和GEM。该分数反映各模型之间的一致程度，而不是某种天气出现的概率。",
      spread: "模型之间的离散程度小，表示一致性高；离散程度大，则提示不确定性更大。",
      differences: "由于各模型模拟大气的方式不同，结果可能会有差异，降水方面以及大气不稳定时尤其如此。",
      horizon: "预报时效越长，可信度自然越低；该分数仅涵盖当前的气温、风和降水。",
    },
    models: "所用模型包括{list}等。",
  },
  ko: {
    title: "예보 신뢰도",
    levels: {
      high: "비교적 높은 신뢰도",
      medium: "보통 수준의 신뢰도",
      low: "낮은 신뢰도",
    },
    levelBody: {
      high: "종합적으로 보면 현재 기온, 바람, 강수에 대한 예보 모델들의 값이 대체로 일치합니다.",
      medium: "현재 날씨에 대한 모델들의 값은 부분적으로만 일치합니다.",
      low: "현재 날씨에 대해 모델 간 차이가 뚜렷합니다.",
    },
    agreement: "모델 일치도",
    metricNames: {
      temperature: "기온",
      wind: "바람",
      precipitation: "강수",
      direction: "풍향",
    },
    explainSummary: "이 점수의 산출 방법",
    explain: {
      blend: "ECMWF, ICON, GFS, GEM 등 여러 기상 모델을 결합해 사용합니다. 이 점수는 모델 간 일치 정도를 나타내며, 특정 날씨가 나타날 확률을 뜻하지는 않습니다.",
      spread: "모델 간 편차가 작으면 일치도가 높다는 뜻이며, 편차가 크면 불확실성이 더 크다는 신호입니다.",
      differences: "모델마다 대기를 재현하는 방식이 달라 값이 서로 다를 수 있습니다. 특히 강수는 차이가 나기 쉽고, 대기가 불안정할 때도 마찬가지입니다.",
      horizon: "예보 기간이 길어질수록 신뢰도가 떨어지기 마련입니다. 이 점수는 현재의 기온, 바람, 강수만을 대상으로 합니다.",
    },
    models: "사용 모델에는 {list} 등이 포함됩니다.",
  },
  vi: {
    title: "Độ tin cậy dự báo",
    levels: {
      high: "Độ tin cậy tương đối cao",
      medium: "Độ tin cậy trung bình",
      low: "Độ tin cậy thấp",
    },
    levelBody: {
      high: "Nhìn chung, các mô hình dự báo phần lớn đồng thuận về nhiệt độ, gió và lượng mưa hiện tại.",
      medium: "Các mô hình chỉ đồng thuận một phần về thời tiết hiện tại.",
      low: "Các mô hình có sự khác biệt rõ rệt về thời tiết hiện tại.",
    },
    agreement: "Mức đồng thuận giữa các mô hình",
    metricNames: {
      temperature: "Nhiệt độ",
      wind: "Gió",
      precipitation: "Lượng mưa",
      direction: "Hướng gió",
    },
    explainSummary: "Điểm số này được tính như thế nào?",
    explain: {
      blend: "Chúng tôi kết hợp nhiều mô hình thời tiết, trong đó có ECMWF, ICON, GFS và GEM. Điểm số này thể hiện mức độ đồng thuận giữa các mô hình chứ không phải xác suất xảy ra một hiện tượng thời tiết cụ thể.",
      spread: "Chênh lệch nhỏ giữa các mô hình nghĩa là mức đồng thuận cao; chênh lệch lớn là dấu hiệu cho thấy độ bất định cao hơn.",
      differences: "Mỗi mô hình mô phỏng khí quyển theo cách riêng nên kết quả có thể khác nhau, nhất là với lượng mưa và khi khí quyển bất ổn định.",
      horizon: "Dự báo cho thời điểm càng xa thì độ tin cậy đương nhiên càng giảm; điểm số này chỉ tính đến nhiệt độ, gió và lượng mưa hiện tại.",
    },
    models: "Trong số các mô hình được sử dụng có {list}.",
  },
};

/** The card's copy for a page language, or null. There is deliberately no English fallback:
 *  a whole English card under a localized H1 is worse than no card. */
export function forecastConfidenceCopy(lang: string): ForecastConfidenceCopy | null {
  return Object.prototype.hasOwnProperty.call(FORECAST_CONFIDENCE_COPY, lang) ? FORECAST_CONFIDENCE_COPY[lang] : null;
}

// One formatter per tag — an Intl constructor is expensive and this runs on every city page.
const listFormats = new Map<string, Intl.ListFormat>();

// Where CLDR's list pattern and the language's own orthography disagree. Persian writes the last
// pair without a comma ("GFS و GEM"); CLDR's fa pattern sets one ("GFS، و GEM"). The native review
// flagged it (16.09.2026), and it contradicted the list the Persian explain.blend spells out. If a
// future ICU drops the comma itself, the replace simply finds nothing.
const LIST_ORTHOGRAPHY = new Map<string, (list: string) => string>([
  ["fa", (list) => list.replace("، و ", " و ")],
]);

/** "Models include ECMWF, ICON, GFS and GEM." — the list joined the way the page language joins
 *  one ("ECMWF、ICON、GFS、GEM" in Japanese, "… GFS und GEM" in German). Server-rendered only, so
 *  Intl differences between Node and the browser cannot cause a hydration mismatch. The English
 *  of the site is British, hence en-GB (no serial comma), as in the weather insights. */
export function modelsLine(lang: string, copy: ForecastConfidenceCopy, models: readonly string[]): string {
  const tag = lang === "en" ? "en-GB" : BCP47[lang as PageLang] ?? "en-GB";
  let lf = listFormats.get(tag);
  if (!lf) {
    lf = new Intl.ListFormat(tag, { type: "conjunction" });
    listFormats.set(tag, lf);
  }
  const list = lf.format(models);
  return copy.models.replace("{list}", LIST_ORTHOGRAPHY.get(lang)?.(list) ?? list);
}
