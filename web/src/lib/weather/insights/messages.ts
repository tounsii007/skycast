// Localized copy for the weather-insight engine, in every page language (en + SEO_LANGS).
//
// Templates carry {placeholders} filled from WeatherInsight.values. The engine hands over
// language-NEUTRAL data and this layer renders it the way the rest of the city page does,
// through the same formatters and the same BCP-47 tag (BCP47[lang]):
//   • a number       → fmtNum: the language's decimal separator and minus sign, Latin digits
//                      in every script (ar and fa included), no grouping
//   • "HH:MM"        → fmtClock: the 24-hour clock of the language (fi and da write 14.00)
//   • "YYYY-MM-DD"   → day and month name, as Intl writes a date in that language
// Units (°C, km/h, mm) and the percent sign stay IN the template, spelled the way the
// language spells them — lib/units METRIC_UNIT_LABELS and typography.guard PERCENT.
//
// Each language is its own `xx: { … }` block on purpose: that is the shape
// seo/typography.guard.test.ts reads, so its dash, percent, unit and no-break-space rules
// gate this file too. The earlier `const DE: Bundle = {…}` form was invisible to it, which
// is how "{top}%" without the no-break space got through in German.
//
// Keep keys in sync with engine.ts messageKeys. engine.test.ts checks that every page
// language resolves every key, with exactly the placeholders of the English template.

import { fmtClock, fmtNum } from "@/lib/units";
import { dtf } from "@/lib/intl-cache";
import { BCP47, type PageLang } from "@/lib/seo/i18n-seo";

export interface InsightCopy {
  title: string;
  body: string;
}

type Bundle = Record<string, InsightCopy>;

const BUNDLES: Record<string, Bundle> = {
  en: {
    "insight.section": {
      title: "What stands out in today's weather",
      body: "Data-driven highlights for this location, from the current forecast run.",
    },
    "insight.feelsWarmer": {
      title: "Feels warmer than it is",
      body: "It feels about {delta} °C warmer than the air temperature — around {feels} °C instead of {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Feels colder than it is",
      body: "It feels about {delta} °C colder than the air temperature — around {feels} °C instead of {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Driest daytime window",
      body: "The driest stretch for being outdoors is roughly {start}–{end}, with a low chance of rain.",
    },
    "insight.dryAllDay": {
      title: "Dry through the day",
      body: "No meaningful rain is expected during daylight hours — good for outdoor plans.",
    },
    "insight.windPeak": {
      title: "Windiest around {time}",
      body: "The strongest gusts are expected near {time} and may reach about {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropical night",
      body: "Overnight the temperature only falls to about {min} °C — a tropical night that can make sleeping difficult.",
    },
    "insight.coldNight": {
      title: "Hard frost overnight",
      body: "The temperature drops to about {min} °C overnight — a hard frost is likely.",
    },
    "insight.rainOnset": {
      title: "Rain arrives around {time}",
      body: "It stays dry for now; rain becomes likely from about {time} ({prob}% chance). Around {total} mm is expected over the next 24 hours.",
    },
    "insight.rainBreak": {
      title: "Rain eases around {time}",
      body: "The rain should ease off from about {time}. Around {total} mm is still expected over the next 24 hours.",
    },
    "insight.consensus.high": {
      title: "Confident forecast",
      body: "The forecast models agree closely on temperature (within {spread} °C), so today's forecast is relatively reliable.",
    },
    "insight.consensus.medium": {
      title: "Moderately confident forecast",
      body: "The models differ by about {spread} °C on temperature — a moderate level of forecast uncertainty.",
    },
    "insight.consensus.low": {
      title: "Uncertain forecast",
      body: "The models disagree by about {spread} °C on temperature, so today's forecast is less certain than usual.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Warmer than yesterday",
      body: "Today should be about {delta} °C warmer than yesterday.",
    },
    "insight.vsYesterdayCooler": {
      title: "Cooler than yesterday",
      body: "Today should be about {delta} °C cooler than yesterday.",
    },
    "insight.tempAnomalyAbove": {
      title: "Warmer than the seasonal normal",
      body: "The forecast high of {temp} °C is about {delta} °C above the long-term average for {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Cooler than the seasonal normal",
      body: "The forecast high of {temp} °C is about {delta} °C below the long-term average for {period}.",
    },
    "insight.percentileWarm": {
      title: "Among the warmest for the season",
      body: "The expected high ranks among the warmest {top}% of comparable days around {period} since {since}.",
    },
    "insight.percentileCold": {
      title: "Among the coolest for the season",
      body: "The expected high ranks among the coolest {bottom}% of comparable days around {period} since {since}.",
    },
  },
  de: {
    "insight.section": {
      title: "Was heute beim Wetter auffällt",
      body: "Datenbasierte Auffälligkeiten für diesen Ort aus dem aktuellen Prognoselauf.",
    },
    "insight.feelsWarmer": {
      title: "Fühlt sich wärmer an",
      body: "Es fühlt sich rund {delta} °C wärmer an als die Lufttemperatur – etwa {feels} °C statt {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Fühlt sich kälter an",
      body: "Es fühlt sich rund {delta} °C kälter an als die Lufttemperatur – etwa {feels} °C statt {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Trockenstes Zeitfenster tagsüber",
      body: "Die trockenste Phase für Aktivitäten im Freien liegt etwa zwischen {start} und {end} Uhr, mit geringer Regenwahrscheinlichkeit.",
    },
    "insight.dryAllDay": {
      title: "Tagsüber durchweg trocken",
      body: "Tagsüber ist kein nennenswerter Regen zu erwarten – gut für Aktivitäten im Freien.",
    },
    "insight.windPeak": {
      title: "Am windigsten gegen {time} Uhr",
      body: "Die stärksten Böen werden gegen {time} Uhr erwartet und können etwa {gust} km/h erreichen.",
    },
    "insight.warmNight": {
      title: "Tropennacht",
      body: "Die Temperatur sinkt nachts nur auf etwa {min} °C – eine Tropennacht, die den Schlaf erschweren kann.",
    },
    "insight.coldNight": {
      title: "Strenger Frost in der Nacht",
      body: "Die Temperatur fällt nachts auf etwa {min} °C – strenger Frost ist wahrscheinlich.",
    },
    "insight.rainOnset": {
      title: "Regen ab etwa {time} Uhr",
      body: "Vorerst bleibt es trocken; ab etwa {time} Uhr wird Regen wahrscheinlich ({prob}\u00a0%). In den nächsten 24 Stunden werden rund {total} mm erwartet.",
    },
    "insight.rainBreak": {
      title: "Regen lässt gegen {time} Uhr nach",
      body: "Der Regen sollte ab etwa {time} Uhr nachlassen. In den nächsten 24 Stunden werden noch rund {total} mm erwartet.",
    },
    "insight.consensus.high": {
      title: "Verlässliche Prognose",
      body: "Die Wettermodelle stimmen bei der Temperatur eng überein (innerhalb von {spread} °C) – die heutige Vorhersage ist relativ verlässlich.",
    },
    "insight.consensus.medium": {
      title: "Mäßig sichere Prognose",
      body: "Die Modelle unterscheiden sich bei der Temperatur um etwa {spread} °C – eine mittlere Prognoseunsicherheit.",
    },
    "insight.consensus.low": {
      title: "Unsichere Prognose",
      body: "Die Modelle weichen bei der Temperatur um etwa {spread} °C voneinander ab – die heutige Vorhersage ist unsicherer als sonst.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Wärmer als gestern",
      body: "Heute wird es voraussichtlich rund {delta} °C wärmer als gestern.",
    },
    "insight.vsYesterdayCooler": {
      title: "Kühler als gestern",
      body: "Heute wird es voraussichtlich rund {delta} °C kühler als gestern.",
    },
    "insight.tempAnomalyAbove": {
      title: "Wärmer als das jahreszeitliche Mittel",
      body: "Die vorhergesagte Höchsttemperatur von {temp} °C liegt etwa {delta} °C über dem langjährigen Mittel für den {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Kühler als das jahreszeitliche Mittel",
      body: "Die vorhergesagte Höchsttemperatur von {temp} °C liegt etwa {delta} °C unter dem langjährigen Mittel für den {period}.",
    },
    "insight.percentileWarm": {
      title: "Unter den wärmsten Tagen um diese Jahreszeit",
      body: "Die erwartete Höchsttemperatur zählt zu den wärmsten {top}\u00a0% vergleichbarer Tage um den {period} seit {since}.",
    },
    "insight.percentileCold": {
      title: "Unter den kühlsten Tagen um diese Jahreszeit",
      body: "Die erwartete Höchsttemperatur zählt zu den kühlsten {bottom}\u00a0% vergleichbarer Tage um den {period} seit {since}.",
    },
  },
  es: {
    "insight.section": {
      title: "Lo más destacado del tiempo de hoy",
      body: "Aspectos destacados para esta localidad, calculados a partir de los datos de la previsión más reciente.",
    },
    "insight.feelsWarmer": {
      title: "Sensación térmica más alta que la real",
      body: "La sensación térmica es unos {delta} °C superior a la temperatura del aire: alrededor de {feels} °C en lugar de {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Sensación térmica más baja que la real",
      body: "La sensación térmica es unos {delta} °C inferior a la temperatura del aire: alrededor de {feels} °C en lugar de {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Franja más seca del día",
      body: "La franja más seca para estar al aire libre va, aproximadamente, de {start} a {end}, con baja probabilidad de lluvia.",
    },
    "insight.dryAllDay": {
      title: "Seco durante todo el día",
      body: "No se espera lluvia apreciable durante las horas de luz, así que es un buen día para actividades al aire libre.",
    },
    "insight.windPeak": {
      title: "Rachas más fuertes hacia las {time}",
      body: "Las rachas más fuertes se esperan hacia las {time} y podrían alcanzar unos {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Noche tropical",
      body: "Por la noche, la temperatura solo bajará hasta unos {min} °C: una noche tropical que puede dificultar el descanso.",
    },
    "insight.coldNight": {
      title: "Helada fuerte esta noche",
      body: "Por la noche, la temperatura bajará hasta unos {min} °C: es probable una helada fuerte.",
    },
    "insight.rainOnset": {
      title: "Lluvia hacia las {time}",
      body: "De momento no llueve, pero es probable que empiece a llover hacia las {time} ({prob}\u00a0% de probabilidad). Para las próximas 24 horas se prevé un acumulado aproximado de {total} mm.",
    },
    "insight.rainBreak": {
      title: "La lluvia remite hacia las {time}",
      body: "La lluvia debería remitir hacia las {time}. Aun así, para las próximas 24 horas se prevé un acumulado aproximado de {total} mm.",
    },
    "insight.consensus.high": {
      title: "Previsión fiable",
      body: "Los modelos meteorológicos apenas difieren en la temperatura (margen de {spread} °C), así que la previsión de hoy es relativamente fiable.",
    },
    "insight.consensus.medium": {
      title: "Previsión moderadamente fiable",
      body: "Entre los modelos hay una diferencia de unos {spread} °C en la temperatura, lo que supone una incertidumbre moderada en la previsión.",
    },
    "insight.consensus.low": {
      title: "Previsión incierta",
      body: "Entre los modelos hay una diferencia de unos {spread} °C en la temperatura, por lo que la previsión de hoy es menos fiable de lo habitual.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Más calor que ayer",
      body: "Hoy se esperan unos {delta} °C más que ayer.",
    },
    "insight.vsYesterdayCooler": {
      title: "Más fresco que ayer",
      body: "Hoy se esperan unos {delta} °C menos que ayer.",
    },
    "insight.tempAnomalyAbove": {
      title: "Más cálido de lo normal para la época",
      body: "La máxima prevista, {temp} °C, queda unos {delta} °C por encima de la media climatológica del {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Más fresco de lo normal para la época",
      body: "La máxima prevista, {temp} °C, queda unos {delta} °C por debajo de la media climatológica del {period}.",
    },
    "insight.percentileWarm": {
      title: "Entre los días más cálidos de la época",
      body: "La máxima prevista se sitúa en el {top}\u00a0% más cálido de los días comparables en torno al {period} registrados desde {since}.",
    },
    "insight.percentileCold": {
      title: "Entre los días más frescos de la época",
      body: "La máxima prevista se sitúa en el {bottom}\u00a0% más fresco de los días comparables en torno al {period} registrados desde {since}.",
    },
  },
  fr: {
    "insight.section": {
      title: "Ce qui ressort de la météo du jour",
      body: "Faits marquants calculés pour ce lieu à partir des données de la prévision la plus récente.",
    },
    "insight.feelsWarmer": {
      title: "Ressenti plus chaud que la réalité",
      body: "On ressent environ {delta} °C de plus que la température de l'air, soit près de {feels} °C au lieu de {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Ressenti plus froid que la réalité",
      body: "On ressent environ {delta} °C de moins que la température de l'air, soit près de {feels} °C au lieu de {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Créneau le plus sec de la journée",
      body: "Le créneau le plus sec pour sortir se situe environ entre {start} et {end}, avec un faible risque de pluie.",
    },
    "insight.dryAllDay": {
      title: "Sec toute la journée",
      body: "Aucune pluie notable n'est attendue en journée, un temps propice aux activités de plein air.",
    },
    "insight.windPeak": {
      title: "Vent le plus fort vers {time}",
      body: "Les rafales les plus fortes sont attendues vers {time} et pourraient atteindre environ {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Nuit tropicale",
      body: "La nuit, la température ne descendra qu'à environ {min} °C — une nuit tropicale, qui peut rendre le sommeil difficile.",
    },
    "insight.coldNight": {
      title: "Forte gelée cette nuit",
      body: "La température descendra à environ {min} °C cette nuit — une forte gelée est probable.",
    },
    "insight.rainOnset": {
      title: "Pluie attendue vers {time}",
      body: "Le temps reste sec pour l'instant, mais la pluie devient probable à partir de {time} environ (probabilité de {prob}\u00a0%). On attend environ {total} mm au cours des 24 prochaines heures.",
    },
    "insight.rainBreak": {
      title: "Accalmie vers {time}",
      body: "La pluie devrait s'estomper à partir de {time} environ. On attend encore environ {total} mm au cours des 24 prochaines heures.",
    },
    "insight.consensus.high": {
      title: "Prévision fiable",
      body: "Les modèles de prévision donnent des températures très proches (à {spread} °C près), ce qui rend la prévision du jour relativement fiable.",
    },
    "insight.consensus.medium": {
      title: "Prévision moyennement fiable",
      body: "Les modèles diffèrent d'environ {spread} °C sur la température, soit une incertitude de prévision modérée.",
    },
    "insight.consensus.low": {
      title: "Prévision incertaine",
      body: "Les modèles divergent d'environ {spread} °C sur la température, si bien que la prévision du jour est plus incertaine que d'habitude.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Plus chaud qu'hier",
      body: "Aujourd'hui, il devrait faire environ {delta} °C de plus qu'hier.",
    },
    "insight.vsYesterdayCooler": {
      title: "Plus frais qu'hier",
      body: "Aujourd'hui, il devrait faire environ {delta} °C de moins qu'hier.",
    },
    "insight.tempAnomalyAbove": {
      title: "Plus chaud que la normale de saison",
      body: "La température maximale prévue, {temp} °C, dépasse d'environ {delta} °C la normale climatique du {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Plus frais que la normale de saison",
      body: "La température maximale prévue, {temp} °C, est inférieure d'environ {delta} °C à la normale climatique du {period}.",
    },
    "insight.percentileWarm": {
      title: "Parmi les jours les plus chauds de la saison",
      body: "La maximale attendue figure parmi les {top}\u00a0% les plus élevées relevées pour des jours comparables autour du {period} depuis {since}.",
    },
    "insight.percentileCold": {
      title: "Parmi les jours les plus frais de la saison",
      body: "La maximale attendue figure parmi les {bottom}\u00a0% les plus basses relevées pour des jours comparables autour du {period} depuis {since}.",
    },
  },
  it: {
    "insight.section": {
      title: "Cosa spicca nel meteo di oggi",
      body: "Punti salienti per questa località, ricavati dai dati dell'ultimo aggiornamento delle previsioni.",
    },
    "insight.feelsWarmer": {
      title: "Temperatura percepita più alta",
      body: "La temperatura percepita supera di circa {delta} °C quella dell'aria: intorno a {feels} °C invece di {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Temperatura percepita più bassa",
      body: "La temperatura percepita è inferiore di circa {delta} °C a quella dell'aria: intorno a {feels} °C invece di {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Le ore più asciutte della giornata",
      body: "La fascia oraria più asciutta per stare all'aperto va all'incirca dalle ore {start} alle ore {end}, con una bassa probabilità di pioggia.",
    },
    "insight.dryAllDay": {
      title: "Asciutto per tutta la giornata",
      body: "Nelle ore di luce non sono previste piogge significative: buone condizioni per le attività all'aperto.",
    },
    "insight.windPeak": {
      title: "Vento più forte verso le ore {time}",
      body: "Le raffiche più forti sono attese verso le ore {time} e potrebbero raggiungere circa {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Notte tropicale",
      body: "Nella notte la temperatura scende solo fino a circa {min} °C: una notte tropicale, che può rendere difficile dormire.",
    },
    "insight.coldNight": {
      title: "Gelata intensa nella notte",
      body: "Nella notte la temperatura scende fino a circa {min} °C: è probabile una gelata intensa.",
    },
    "insight.rainOnset": {
      title: "Pioggia in arrivo verso le ore {time}",
      body: "Per ora il tempo resta asciutto; dalle ore {time} circa la pioggia diventa probabile ({prob}\u00a0%). Nelle prossime 24 ore si prevede un accumulo di circa {total} mm.",
    },
    "insight.rainBreak": {
      title: "Tregua dalla pioggia verso le ore {time}",
      body: "Dalle ore {time} circa la pioggia dovrebbe concedere una tregua. Nelle prossime 24 ore si prevede comunque un accumulo di circa {total} mm.",
    },
    "insight.consensus.high": {
      title: "Previsione affidabile",
      body: "I modelli meteorologici sono in stretto accordo sulla temperatura (scarto entro {spread} °C), quindi la previsione di oggi è relativamente affidabile.",
    },
    "insight.consensus.medium": {
      title: "Previsione moderatamente affidabile",
      body: "Sulla temperatura i modelli differiscono di circa {spread} °C: l'incertezza della previsione è moderata.",
    },
    "insight.consensus.low": {
      title: "Previsione incerta",
      body: "Sulla temperatura i modelli divergono di circa {spread} °C, quindi la previsione di oggi è meno sicura del solito.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Temperature più alte di ieri",
      body: "Oggi le temperature dovrebbero essere di circa {delta} °C più alte di ieri.",
    },
    "insight.vsYesterdayCooler": {
      title: "Temperature più basse di ieri",
      body: "Oggi le temperature dovrebbero essere di circa {delta} °C più basse di ieri.",
    },
    "insight.tempAnomalyAbove": {
      title: "Temperature sopra la media stagionale",
      body: "La massima prevista di {temp} °C supera di circa {delta} °C la media climatica per il giorno {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Temperature sotto la media stagionale",
      body: "La massima prevista di {temp} °C è inferiore di circa {delta} °C alla media climatica per il giorno {period}.",
    },
    "insight.percentileWarm": {
      title: "Tra i giorni più caldi per il periodo",
      body: "Dal {since}, tra i giorni comparabili intorno a questa data ({period}), la massima prevista rientra nella fascia più calda ({top}\u00a0% dei giorni).",
    },
    "insight.percentileCold": {
      title: "Tra i giorni più freddi per il periodo",
      body: "Dal {since}, tra i giorni comparabili intorno a questa data ({period}), la massima prevista rientra nella fascia più fredda ({bottom}\u00a0% dei giorni).",
    },
  },
  pt: {
    "insight.section": {
      title: "O que se destaca no tempo de hoje",
      body: "Destaques para esta localidade, calculados a partir dos dados da previsão mais recente.",
    },
    "insight.feelsWarmer": {
      title: "Sensação térmica acima da temperatura real",
      body: "A sensação térmica é cerca de {delta} °C superior à temperatura do ar: aproximadamente {feels} °C, em vez de {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Sensação térmica abaixo da temperatura real",
      body: "A sensação térmica é cerca de {delta} °C inferior à temperatura do ar: aproximadamente {feels} °C, em vez de {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Período mais seco do dia",
      body: "O período mais seco para estar ao ar livre vai, aproximadamente, das {start} às {end}, com baixa probabilidade de chuva.",
    },
    "insight.dryAllDay": {
      title: "Seco durante todo o dia",
      body: "Não se espera chuva significativa durante as horas de luz, o que é bom para atividades ao ar livre.",
    },
    "insight.windPeak": {
      title: "Rajadas mais fortes por volta das {time}",
      body: "As rajadas mais fortes são esperadas por volta das {time} e poderão atingir cerca de {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Noite tropical",
      body: "Durante a noite, a temperatura só desce até cerca de {min} °C: uma noite tropical, que pode dificultar o sono.",
    },
    "insight.coldNight": {
      title: "Geada forte durante a noite",
      body: "Durante a noite, a temperatura desce até cerca de {min} °C: é provável uma geada forte.",
    },
    "insight.rainOnset": {
      title: "Chuva por volta das {time}",
      body: "Para já, o tempo mantém-se seco, mas é provável que comece a chover por volta das {time} ({prob}\u00a0% de probabilidade). Nas próximas 24 horas, espera-se um total de cerca de {total} mm.",
    },
    "insight.rainBreak": {
      title: "A chuva abranda por volta das {time}",
      body: "A chuva deverá abrandar a partir das {time}, aproximadamente. Ainda assim, nas próximas 24 horas espera-se um total de cerca de {total} mm.",
    },
    "insight.consensus.high": {
      title: "Previsão fiável",
      body: "Os modelos de previsão estão muito de acordo quanto à temperatura (margem de {spread} °C), pelo que a previsão de hoje é relativamente fiável.",
    },
    "insight.consensus.medium": {
      title: "Previsão moderadamente fiável",
      body: "Os modelos diferem em cerca de {spread} °C quanto à temperatura, o que representa uma incerteza moderada na previsão.",
    },
    "insight.consensus.low": {
      title: "Previsão incerta",
      body: "Os modelos divergem em cerca de {spread} °C quanto à temperatura, pelo que a previsão de hoje é menos segura do que o habitual.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Mais quente do que ontem",
      body: "Hoje deverá estar cerca de {delta} °C mais quente do que ontem.",
    },
    "insight.vsYesterdayCooler": {
      title: "Mais fresco do que ontem",
      body: "Hoje deverá estar cerca de {delta} °C mais fresco do que ontem.",
    },
    "insight.tempAnomalyAbove": {
      title: "Mais quente do que o normal para a época",
      body: "A máxima prevista, de {temp} °C, fica cerca de {delta} °C acima da normal climatológica do dia {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Mais fresco do que o normal para a época",
      body: "A máxima prevista, de {temp} °C, fica cerca de {delta} °C abaixo da normal climatológica do dia {period}.",
    },
    "insight.percentileWarm": {
      title: "Entre os dias mais quentes da época",
      body: "Desde {since}, não mais de {top}\u00a0% dos dias comparáveis em torno do dia {period} tiveram uma máxima mais alta do que a prevista.",
    },
    "insight.percentileCold": {
      title: "Entre os dias mais frescos da época",
      body: "Desde {since}, não mais de {bottom}\u00a0% dos dias comparáveis em torno do dia {period} tiveram uma máxima mais baixa do que a prevista.",
    },
  },
  nl: {
    "insight.section": {
      title: "Opvallend in het weer van vandaag",
      body: "Opvallende punten voor deze locatie, berekend uit de gegevens van de actuele weersverwachting.",
    },
    "insight.feelsWarmer": {
      title: "Voelt warmer aan dan het is",
      body: "De gevoelstemperatuur ligt zo'n {delta} °C boven de luchttemperatuur – ongeveer {feels} °C in plaats van {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Voelt kouder aan dan het is",
      body: "De gevoelstemperatuur ligt zo'n {delta} °C onder de luchttemperatuur – ongeveer {feels} °C in plaats van {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Droogste periode overdag",
      body: "De droogste periode om buiten te zijn is ongeveer tussen {start} en {end} uur, met weinig kans op regen.",
    },
    "insight.dryAllDay": {
      title: "Overdag droog",
      body: "Overdag wordt geen noemenswaardige regen verwacht – gunstig voor activiteiten in de buitenlucht.",
    },
    "insight.windPeak": {
      title: "Meeste wind rond {time} uur",
      body: "De zwaarste windstoten worden rond {time} uur verwacht en kunnen oplopen tot ongeveer {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropische nacht",
      body: "De temperatuur daalt komende nacht maar tot ongeveer {min} °C – een tropische nacht, die het slapen lastig kan maken.",
    },
    "insight.coldNight": {
      title: "Strenge vorst in de nacht",
      body: "De temperatuur daalt komende nacht tot ongeveer {min} °C – strenge vorst is waarschijnlijk.",
    },
    "insight.rainOnset": {
      title: "Rond {time} uur komt er regen",
      body: "Voorlopig blijft het droog; vanaf ongeveer {time} uur wordt regen waarschijnlijk ({prob}\u00a0% kans). In de komende 24 uur wordt zo'n {total} mm verwacht.",
    },
    "insight.rainBreak": {
      title: "Rond {time} uur wordt het droog",
      body: "De regen houdt naar verwachting vanaf ongeveer {time} uur op. In de komende 24 uur wordt nog zo'n {total} mm verwacht.",
    },
    "insight.consensus.high": {
      title: "Betrouwbare verwachting",
      body: "De weermodellen zijn het nagenoeg eens over de temperatuur (binnen {spread} °C), dus de verwachting voor vandaag is vrij betrouwbaar.",
    },
    "insight.consensus.medium": {
      title: "Redelijk betrouwbare verwachting",
      body: "De modellen verschillen zo'n {spread} °C in de temperatuur – een matige onzekerheid in de verwachting.",
    },
    "insight.consensus.low": {
      title: "Onzekere verwachting",
      body: "De modellen lopen zo'n {spread} °C uiteen in de temperatuur, dus de verwachting voor vandaag is onzekerder dan normaal.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Warmer dan gisteren",
      body: "Vandaag wordt het naar verwachting zo'n {delta} °C warmer dan gisteren.",
    },
    "insight.vsYesterdayCooler": {
      title: "Kouder dan gisteren",
      body: "Vandaag wordt het naar verwachting zo'n {delta} °C kouder dan gisteren.",
    },
    "insight.tempAnomalyAbove": {
      title: "Warmer dan normaal voor de tijd van het jaar",
      body: "De verwachte maximumtemperatuur van {temp} °C ligt zo'n {delta} °C boven het langjarig gemiddelde voor {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Kouder dan normaal voor de tijd van het jaar",
      body: "De verwachte maximumtemperatuur van {temp} °C ligt zo'n {delta} °C onder het langjarig gemiddelde voor {period}.",
    },
    "insight.percentileWarm": {
      title: "Een van de warmste dagen voor de tijd van het jaar",
      body: "De verwachte maximumtemperatuur hoort bij de warmste {top}\u00a0% van vergelijkbare dagen rond {period} sinds {since}.",
    },
    "insight.percentileCold": {
      title: "Een van de koudste dagen voor de tijd van het jaar",
      body: "De verwachte maximumtemperatuur hoort bij de koudste {bottom}\u00a0% van vergelijkbare dagen rond {period} sinds {since}.",
    },
  },
  pl: {
    "insight.section": {
      title: "Co wyróżnia dzisiejszą pogodę",
      body: "Najważniejsze wnioski z danych dla tej lokalizacji, na podstawie aktualnej prognozy.",
    },
    "insight.feelsWarmer": {
      title: "Odczuwalnie cieplej niż w rzeczywistości",
      body: "Temperatura odczuwalna jest o około {delta} °C wyższa niż temperatura powietrza – to mniej więcej {feels} °C zamiast {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Odczuwalnie zimniej niż w rzeczywistości",
      body: "Temperatura odczuwalna jest o około {delta} °C niższa niż temperatura powietrza – to mniej więcej {feels} °C zamiast {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Najsuchsza część dnia",
      body: "Najsuchszy czas na przebywanie na zewnątrz to mniej więcej godziny {start}–{end}, z niewielką szansą na deszcz.",
    },
    "insight.dryAllDay": {
      title: "Sucho przez cały dzień",
      body: "W ciągu dnia nie przewiduje się istotnych opadów – to dobre warunki do aktywności na świeżym powietrzu.",
    },
    "insight.windPeak": {
      title: "Najsilniejszy wiatr około godz. {time}",
      body: "Najsilniejsze porywy wiatru są spodziewane około godz. {time} i mogą osiągnąć prędkość rzędu {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Noc tropikalna",
      body: "W nocy temperatura spadnie tylko do około {min} °C – to noc tropikalna, która może utrudniać sen.",
    },
    "insight.coldNight": {
      title: "Silny mróz w nocy",
      body: "W nocy temperatura spadnie do około {min} °C – prawdopodobny jest silny mróz.",
    },
    "insight.rainOnset": {
      title: "Deszcz nadejdzie około godz. {time}",
      body: "Na razie jest sucho; od około godz. {time} prawdopodobny jest deszcz (szansa {prob}\u00a0%). W ciągu najbliższych 24 godzin prognozuje się około {total} mm opadów.",
    },
    "insight.rainBreak": {
      title: "Deszcz ustąpi około godz. {time}",
      body: "Deszcz powinien ustąpić około godz. {time}. W ciągu najbliższych 24 godzin prognozuje się jeszcze około {total} mm opadów.",
    },
    "insight.consensus.high": {
      title: "Wysoka pewność prognozy",
      body: "Modele pogodowe są bardzo zgodne co do temperatury (rozrzut w granicach {spread} °C), więc dzisiejsza prognoza jest stosunkowo pewna.",
    },
    "insight.consensus.medium": {
      title: "Umiarkowana pewność prognozy",
      body: "Modele różnią się w prognozie temperatury o około {spread} °C – to umiarkowany poziom niepewności prognozy.",
    },
    "insight.consensus.low": {
      title: "Niska pewność prognozy",
      body: "Rozbieżność między modelami w prognozie temperatury wynosi około {spread} °C, dlatego dzisiejsza prognoza jest mniej pewna niż zwykle.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Cieplej niż wczoraj",
      body: "Dziś powinno być o około {delta} °C cieplej niż wczoraj.",
    },
    "insight.vsYesterdayCooler": {
      title: "Chłodniej niż wczoraj",
      body: "Dziś powinno być o około {delta} °C chłodniej niż wczoraj.",
    },
    "insight.tempAnomalyAbove": {
      title: "Cieplej niż zwykle o tej porze roku",
      body: "Prognozowana temperatura maksymalna wynosi {temp} °C, czyli o około {delta} °C więcej niż średnia wieloletnia dla {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Chłodniej niż zwykle o tej porze roku",
      body: "Prognozowana temperatura maksymalna wynosi {temp} °C, czyli o około {delta} °C mniej niż średnia wieloletnia dla {period}.",
    },
    "insight.percentileWarm": {
      title: "Wśród najcieplejszych dni o tej porze roku",
      body: "Oczekiwana temperatura maksymalna plasuje dzisiejszy dzień wśród {top}\u00a0% najcieplejszych porównywalnych dni w okolicach {period}, notowanych od {since} roku.",
    },
    "insight.percentileCold": {
      title: "Wśród najchłodniejszych dni o tej porze roku",
      body: "Oczekiwana temperatura maksymalna plasuje dzisiejszy dzień wśród {bottom}\u00a0% najchłodniejszych porównywalnych dni w okolicach {period}, notowanych od {since} roku.",
    },
  },
  ru: {
    "insight.section": {
      title: "Чем примечательна погода сегодня",
      body: "Главные выводы из данных текущего расчёта прогноза для этого места.",
    },
    "insight.feelsWarmer": {
      title: "Ощущается теплее, чем на самом деле",
      body: "Ощущаемая температура примерно на {delta} °C выше температуры воздуха — около {feels} °C вместо {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Ощущается холоднее, чем на самом деле",
      body: "Ощущаемая температура примерно на {delta} °C ниже температуры воздуха — около {feels} °C вместо {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Самый сухой отрезок дня",
      body: "Суше всего на улице будет примерно с {start} до {end}: вероятность дождя в это время низкая.",
    },
    "insight.dryAllDay": {
      title: "Сухо весь день",
      body: "В светлое время суток существенных осадков не ожидается — можно планировать дела на свежем воздухе.",
    },
    "insight.windPeak": {
      title: "Пик ветра — около {time}",
      body: "Самые сильные порывы ветра ожидаются около {time} и могут достигать примерно {gust} км/ч.",
    },
    "insight.warmNight": {
      title: "Тропическая ночь",
      body: "Ночью температура опустится лишь примерно до {min} °C — тропическая ночь, из-за которой может быть трудно уснуть.",
    },
    "insight.coldNight": {
      title: "Сильный мороз ночью",
      body: "Ночью температура опустится примерно до {min} °C — вероятен сильный мороз.",
    },
    "insight.rainOnset": {
      title: "Дождь начнётся около {time}",
      body: "Пока сухо, но примерно с {time} ожидается дождь (вероятность {prob}\u00a0%). За ближайшие 24 часа прогнозируется около {total} мм осадков.",
    },
    "insight.rainBreak": {
      title: "Дождь стихнет около {time}",
      body: "Примерно с {time} дождь должен стихнуть. За ближайшие 24 часа ещё ожидается около {total} мм осадков.",
    },
    "insight.consensus.high": {
      title: "Высокая уверенность в прогнозе",
      body: "Прогностические модели хорошо согласуются по температуре (расхождение в пределах {spread} °C), поэтому прогноз на сегодня относительно надёжен.",
    },
    "insight.consensus.medium": {
      title: "Средняя уверенность в прогнозе",
      body: "Модели различаются в оценке температуры примерно на {spread} °C — это умеренная неопределённость прогноза.",
    },
    "insight.consensus.low": {
      title: "Низкая уверенность в прогнозе",
      body: "Оценки температуры у моделей расходятся примерно на {spread} °C, поэтому уверенность в прогнозе на сегодня ниже обычной.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Теплее, чем вчера",
      body: "Сегодня, по прогнозу, будет примерно на {delta} °C теплее, чем вчера.",
    },
    "insight.vsYesterdayCooler": {
      title: "Холоднее, чем вчера",
      body: "Сегодня, по прогнозу, будет примерно на {delta} °C холоднее, чем вчера.",
    },
    "insight.tempAnomalyAbove": {
      title: "Теплее климатической нормы",
      body: "По прогнозу, максимальная температура составит {temp} °C — примерно на {delta} °C выше многолетней нормы для {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Холоднее климатической нормы",
      body: "По прогнозу, максимальная температура составит {temp} °C — примерно на {delta} °C ниже многолетней нормы для {period}.",
    },
    "insight.percentileWarm": {
      title: "Среди самых тёплых дней для этого времени года",
      body: "Ожидаемая максимальная температура — в числе {top}\u00a0% самых высоких за сопоставимые дни около {period} с {since} года.",
    },
    "insight.percentileCold": {
      title: "Среди самых холодных дней для этого времени года",
      body: "Ожидаемая максимальная температура — в числе {bottom}\u00a0% самых низких за сопоставимые дни около {period} с {since} года.",
    },
  },
  uk: {
    "insight.section": {
      title: "Що вирізняє погоду сьогодні",
      body: "Головні висновки з даних поточного розрахунку прогнозу для цього місця.",
    },
    "insight.feelsWarmer": {
      title: "Відчувається тепліше, ніж насправді",
      body: "Температура за відчуттями приблизно на {delta} °C вища за температуру повітря — близько {feels} °C замість {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Відчувається холодніше, ніж насправді",
      body: "Температура за відчуттями приблизно на {delta} °C нижча за температуру повітря — близько {feels} °C замість {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Найсухіший проміжок дня",
      body: "Найсухіше надворі буде приблизно з {start} до {end}: імовірність дощу в цей час низька.",
    },
    "insight.dryAllDay": {
      title: "Сухо весь день",
      body: "У світлу пору доби істотних опадів не очікується — можна планувати справи на свіжому повітрі.",
    },
    "insight.windPeak": {
      title: "Пік вітру — близько {time}",
      body: "Найсильніші пориви вітру очікуються близько {time} і можуть сягати приблизно {gust} км/год.",
    },
    "insight.warmNight": {
      title: "Тропічна ніч",
      body: "Уночі температура знизиться лише приблизно до {min} °C — тропічна ніч, яка може заважати сну.",
    },
    "insight.coldNight": {
      title: "Сильний мороз уночі",
      body: "Уночі температура знизиться приблизно до {min} °C — імовірний сильний мороз.",
    },
    "insight.rainOnset": {
      title: "Дощ почнеться близько {time}",
      body: "Поки що сухо, але приблизно з {time} очікується дощ (імовірність {prob}\u00a0%). За наступні 24 години прогнозується близько {total} мм опадів.",
    },
    "insight.rainBreak": {
      title: "Дощ ущухне близько {time}",
      body: "Приблизно з {time} дощ має ущухнути. За наступні 24 години ще очікується близько {total} мм опадів.",
    },
    "insight.consensus.high": {
      title: "Висока впевненість у прогнозі",
      body: "Прогностичні моделі добре узгоджуються щодо температури (розбіжність у межах {spread} °C), тому прогноз на сьогодні відносно надійний.",
    },
    "insight.consensus.medium": {
      title: "Середня впевненість у прогнозі",
      body: "Моделі різняться в оцінці температури приблизно на {spread} °C — це помірна невизначеність прогнозу.",
    },
    "insight.consensus.low": {
      title: "Низька впевненість у прогнозі",
      body: "Оцінки температури в моделях розходяться приблизно на {spread} °C, тому впевненість у прогнозі на сьогодні нижча, ніж зазвичай.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Тепліше, ніж учора",
      body: "Сьогодні, за прогнозом, буде приблизно на {delta} °C тепліше, ніж учора.",
    },
    "insight.vsYesterdayCooler": {
      title: "Холодніше, ніж учора",
      body: "Сьогодні, за прогнозом, буде приблизно на {delta} °C холодніше, ніж учора.",
    },
    "insight.tempAnomalyAbove": {
      title: "Тепліше за кліматичну норму",
      body: "За прогнозом, максимальна температура становитиме {temp} °C — приблизно на {delta} °C вище за багаторічну норму для {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Холодніше за кліматичну норму",
      body: "За прогнозом, максимальна температура становитиме {temp} °C — приблизно на {delta} °C нижче за багаторічну норму для {period}.",
    },
    "insight.percentileWarm": {
      title: "Серед найтепліших днів для цієї пори року",
      body: "Очікувана максимальна температура — серед {top}\u00a0% найвищих для порівнянних днів близько {period} з {since} року.",
    },
    "insight.percentileCold": {
      title: "Серед найхолодніших днів для цієї пори року",
      body: "Очікувана максимальна температура — серед {bottom}\u00a0% найнижчих для порівнянних днів близько {period} з {since} року.",
    },
  },
  ro: {
    "insight.section": {
      title: "Ce iese în evidență la vremea de azi",
      body: "Repere bazate pe date pentru această localitate, din cea mai recentă actualizare a prognozei.",
    },
    "insight.feelsWarmer": {
      title: "Se simte mai cald decât este",
      body: "Temperatura resimțită este cu aproximativ {delta} °C mai mare decât cea a aerului: circa {feels} °C în loc de {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Se simte mai frig decât este",
      body: "Temperatura resimțită este cu aproximativ {delta} °C mai mică decât cea a aerului: circa {feels} °C în loc de {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Cel mai uscat interval din timpul zilei",
      body: "Cel mai uscat interval pentru activități în aer liber este aproximativ între orele {start} și {end}, cu șanse mici de ploaie.",
    },
    "insight.dryAllDay": {
      title: "Vreme uscată toată ziua",
      body: "Pe timpul zilei nu sunt așteptate ploi semnificative: condiții bune pentru activități în aer liber.",
    },
    "insight.windPeak": {
      title: "Cel mai puternic vânt în jurul orei {time}",
      body: "Cele mai puternice rafale sunt așteptate în jurul orei {time} și pot atinge aproximativ {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Noapte tropicală",
      body: "Peste noapte, temperatura coboară doar până la aproximativ {min} °C: o noapte tropicală, care poate îngreuna somnul.",
    },
    "insight.coldNight": {
      title: "Ger puternic în cursul nopții",
      body: "Peste noapte, temperatura scade până la aproximativ {min} °C, așa că este probabil să fie ger puternic.",
    },
    "insight.rainOnset": {
      title: "Ploaia începe în jurul orei {time}",
      body: "Deocamdată vremea rămâne uscată; ploaia devine probabilă începând din jurul orei {time} (șanse de {prob}\u00a0%). În următoarele 24 de ore se estimează o cantitate de circa {total} mm.",
    },
    "insight.rainBreak": {
      title: "Ploaia se oprește în jurul orei {time}",
      body: "Ploaia ar trebui să se oprească în jurul orei {time}. În următoarele 24 de ore se estimează totuși o cantitate de circa {total} mm.",
    },
    "insight.consensus.high": {
      title: "Prognoză de încredere",
      body: "Modelele meteorologice concordă foarte bine în privința temperaturii (diferențe de cel mult {spread} °C), așa că prognoza de azi este relativ fiabilă.",
    },
    "insight.consensus.medium": {
      title: "Prognoză cu încredere moderată",
      body: "Modelele diferă cu aproximativ {spread} °C în privința temperaturii: un nivel moderat de incertitudine a prognozei.",
    },
    "insight.consensus.low": {
      title: "Prognoză incertă",
      body: "Modelele diverg cu aproximativ {spread} °C în privința temperaturii, așa că prognoza de azi este mai puțin sigură decât de obicei.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Mai cald decât ieri",
      body: "Astăzi ar trebui să fie cu aproximativ {delta} °C mai cald decât ieri.",
    },
    "insight.vsYesterdayCooler": {
      title: "Mai rece decât ieri",
      body: "Astăzi ar trebui să fie cu aproximativ {delta} °C mai rece decât ieri.",
    },
    "insight.tempAnomalyAbove": {
      title: "Mai cald decât normalul perioadei",
      body: "Maxima prognozată, de {temp} °C, este cu aproximativ {delta} °C peste media multianuală pentru data de {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Mai rece decât normalul perioadei",
      body: "Maxima prognozată, de {temp} °C, este cu aproximativ {delta} °C sub media multianuală pentru data de {period}.",
    },
    "insight.percentileWarm": {
      title: "Printre cele mai calde zile pentru sezon",
      body: "Maxima așteptată se situează printre cele mai calde {top}\u00a0% dintre zilele comparabile din jurul datei de {period}, din {since} încoace.",
    },
    "insight.percentileCold": {
      title: "Printre cele mai reci zile pentru sezon",
      body: "Maxima așteptată se situează printre cele mai reci {bottom}\u00a0% dintre zilele comparabile din jurul datei de {period}, din {since} încoace.",
    },
  },
  el: {
    "insight.section": {
      title: "Τι ξεχωρίζει στον σημερινό καιρό",
      body: "Βασικά σημεία για αυτή την τοποθεσία, από τα δεδομένα της τρέχουσας ενημέρωσης της πρόγνωσης.",
    },
    "insight.feelsWarmer": {
      title: "Αισθητή θερμοκρασία πάνω από την πραγματική",
      body: "Η αισθητή θερμοκρασία είναι περίπου {delta} °C υψηλότερη από τη θερμοκρασία του αέρα — περίπου {feels} °C αντί για {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Αισθητή θερμοκρασία κάτω από την πραγματική",
      body: "Η αισθητή θερμοκρασία είναι περίπου {delta} °C χαμηλότερη από τη θερμοκρασία του αέρα — περίπου {feels} °C αντί για {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Το πιο ξηρό διάστημα της ημέρας",
      body: "Για δραστηριότητες στο ύπαιθρο, ο πιο ξηρός καιρός αναμένεται περίπου από τις {start} έως τις {end}, με μικρή πιθανότητα βροχής.",
    },
    "insight.dryAllDay": {
      title: "Χωρίς βροχή όλη την ημέρα",
      body: "Κατά τη διάρκεια της ημέρας δεν αναμένεται αξιόλογη βροχή — ευνοϊκές συνθήκες για δραστηριότητες στο ύπαιθρο.",
    },
    "insight.windPeak": {
      title: "Ο ισχυρότερος άνεμος γύρω στις {time}",
      body: "Οι ισχυρότερες ριπές αναμένονται γύρω στις {time} και μπορεί να φτάσουν περίπου τα {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Τροπική νύχτα",
      body: "Τη νύχτα η θερμοκρασία θα πέσει μόνο έως τους {min} °C περίπου — τροπική νύχτα, που μπορεί να δυσκολέψει τον ύπνο.",
    },
    "insight.coldNight": {
      title: "Ισχυρός παγετός τη νύχτα",
      body: "Τη νύχτα η θερμοκρασία θα πέσει περίπου στους {min} °C — είναι πιθανός ισχυρός παγετός.",
    },
    "insight.rainOnset": {
      title: "Έρχεται βροχή γύρω στις {time}",
      body: "Για την ώρα δεν βρέχει, όμως από τις {time} περίπου αναμένεται βροχή, με πιθανότητα {prob}\u00a0%. Το συνολικό ύψος βροχής τις επόμενες 24 ώρες εκτιμάται σε περίπου {total} mm.",
    },
    "insight.rainBreak": {
      title: "Η βροχή υποχωρεί γύρω στις {time}",
      body: "Από τις {time} περίπου η βροχή αναμένεται να υποχωρήσει. Για τις επόμενες 24 ώρες προβλέπεται ακόμη ύψος βροχής περίπου {total} mm.",
    },
    "insight.consensus.high": {
      title: "Υψηλή αξιοπιστία πρόγνωσης",
      body: "Τα μοντέλα πρόγνωσης συμφωνούν σε μεγάλο βαθμό για τη θερμοκρασία (απόκλιση έως {spread} °C), οπότε η σημερινή πρόγνωση είναι σχετικά αξιόπιστη.",
    },
    "insight.consensus.medium": {
      title: "Μέτρια αξιοπιστία πρόγνωσης",
      body: "Τα μοντέλα διαφέρουν κατά περίπου {spread} °C στη θερμοκρασία — μέτριος βαθμός αβεβαιότητας στην πρόγνωση.",
    },
    "insight.consensus.low": {
      title: "Χαμηλή αξιοπιστία πρόγνωσης",
      body: "Τα μοντέλα αποκλίνουν κατά περίπου {spread} °C στη θερμοκρασία, οπότε η σημερινή πρόγνωση είναι λιγότερο βέβαιη από ό,τι συνήθως.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Θερμότερη ημέρα από χθες",
      body: "Η σημερινή ημέρα αναμένεται περίπου {delta} °C θερμότερη από τη χθεσινή.",
    },
    "insight.vsYesterdayCooler": {
      title: "Ψυχρότερη ημέρα από χθες",
      body: "Η σημερινή ημέρα αναμένεται περίπου {delta} °C ψυχρότερη από τη χθεσινή.",
    },
    "insight.tempAnomalyAbove": {
      title: "Θερμοκρασία πάνω από τα κανονικά της εποχής",
      body: "Η προβλεπόμενη μέγιστη θερμοκρασία για σήμερα, {period}, είναι {temp} °C — περίπου {delta} °C πάνω από τον μακροχρόνιο μέσο όρο για αυτή την ημερομηνία.",
    },
    "insight.tempAnomalyBelow": {
      title: "Θερμοκρασία κάτω από τα κανονικά της εποχής",
      body: "Η προβλεπόμενη μέγιστη θερμοκρασία για σήμερα, {period}, είναι {temp} °C — περίπου {delta} °C κάτω από τον μακροχρόνιο μέσο όρο για αυτή την ημερομηνία.",
    },
    "insight.percentileWarm": {
      title: "Από τις θερμότερες ημέρες για την εποχή",
      body: "Σήμερα, {period}, η αναμενόμενη μέγιστη θερμοκρασία βρίσκεται στο υψηλότερο {top}\u00a0% όσων έχουν καταγραφεί από το {since} σε αντίστοιχες ημέρες γύρω από αυτή την ημερομηνία.",
    },
    "insight.percentileCold": {
      title: "Από τις ψυχρότερες ημέρες για την εποχή",
      body: "Σήμερα, {period}, η αναμενόμενη μέγιστη θερμοκρασία βρίσκεται στο χαμηλότερο {bottom}\u00a0% όσων έχουν καταγραφεί από το {since} σε αντίστοιχες ημέρες γύρω από αυτή την ημερομηνία.",
    },
  },
  sk: {
    "insight.section": {
      title: "Čo je na dnešnom počasí pozoruhodné",
      body: "Hlavné zistenia z údajov aktuálneho výpočtu predpovede pre toto miesto.",
    },
    "insight.feelsWarmer": {
      title: "Pocitovo teplejšie, ako ukazuje teplomer",
      body: "Pocitová teplota je približne o {delta} °C vyššia ako teplota vzduchu – zhruba {feels} °C namiesto {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Pocitovo chladnejšie, ako ukazuje teplomer",
      body: "Pocitová teplota je približne o {delta} °C nižšia ako teplota vzduchu – zhruba {feels} °C namiesto {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Najsuchšia časť dňa",
      body: "Najsuchší úsek dňa na pobyt vonku je približne od {start} do {end}; pravdepodobnosť dažďa je vtedy nízka.",
    },
    "insight.dryAllDay": {
      title: "Cez deň sucho",
      body: "Počas dňa sa neočakáva žiadny výraznejší dážď – vhodné na aktivity vonku.",
    },
    "insight.windPeak": {
      title: "Najsilnejší vietor okolo {time}",
      body: "Najsilnejšie nárazy vetra sa očakávajú okolo {time} a môžu dosiahnuť približne {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropická noc",
      body: "V noci teplota klesne len približne na {min} °C – ide o tropickú noc, ktorá môže sťažiť spánok.",
    },
    "insight.coldNight": {
      title: "Silný mráz v noci",
      body: "Teplota v noci klesne približne na {min} °C – je pravdepodobný silný mráz.",
    },
    "insight.rainOnset": {
      title: "Dážď príde okolo {time}",
      body: "Zatiaľ je sucho; približne od {time} bude dážď pravdepodobný ({prob}\u00a0%). Počas nasledujúcich 24 hodín sa očakáva okolo {total} mm zrážok.",
    },
    "insight.rainBreak": {
      title: "Dážď ustane okolo {time}",
      body: "Približne od {time} by mal dážď ustávať. Počas nasledujúcich 24 hodín sa však ešte očakáva okolo {total} mm zrážok.",
    },
    "insight.consensus.high": {
      title: "Spoľahlivá predpoveď",
      body: "Predpovedné modely sa v odhade teploty dobre zhodujú (rozdiely do {spread} °C), takže dnešná predpoveď je pomerne spoľahlivá.",
    },
    "insight.consensus.medium": {
      title: "Stredne spoľahlivá predpoveď",
      body: "Modely sa v odhade teploty líšia približne o {spread} °C – neistota predpovede je teda stredná.",
    },
    "insight.consensus.low": {
      title: "Neistá predpoveď",
      body: "Modely sa v odhade teploty rozchádzajú približne o {spread} °C, takže dnešná predpoveď je menej istá ako zvyčajne.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Teplejšie ako včera",
      body: "Dnes by malo byť približne o {delta} °C teplejšie ako včera.",
    },
    "insight.vsYesterdayCooler": {
      title: "Chladnejšie ako včera",
      body: "Dnes by malo byť približne o {delta} °C chladnejšie ako včera.",
    },
    "insight.tempAnomalyAbove": {
      title: "Teplejšie ako zvyčajne v tomto období",
      body: "Predpovedané maximum {temp} °C je približne o {delta} °C nad dlhodobým priemerom pre deň {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Chladnejšie ako zvyčajne v tomto období",
      body: "Predpovedané maximum {temp} °C je približne o {delta} °C pod dlhodobým priemerom pre deň {period}.",
    },
    "insight.percentileWarm": {
      title: "Medzi najteplejšími dňami v tomto období",
      body: "Očakávané maximum zaraďuje dnešný deň medzi {top}\u00a0% najteplejších porovnateľných dní okolo {period} zaznamenaných od roku {since}.",
    },
    "insight.percentileCold": {
      title: "Medzi najchladnejšími dňami v tomto období",
      body: "Očakávané maximum zaraďuje dnešný deň medzi {bottom}\u00a0% najchladnejších porovnateľných dní okolo {period} zaznamenaných od roku {since}.",
    },
  },
  sv: {
    "insight.section": {
      title: "Det som sticker ut i dagens väder",
      body: "Datadrivna höjdpunkter för den här platsen, från den aktuella modellkörningen.",
    },
    "insight.feelsWarmer": {
      title: "Känns varmare än det är",
      body: "Det känns ungefär {delta} °C varmare än lufttemperaturen – runt {feels} °C i stället för {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Känns kallare än det är",
      body: "Det känns ungefär {delta} °C kallare än lufttemperaturen – runt {feels} °C i stället för {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Torraste perioden dagtid",
      body: "Den torraste perioden för att vara ute är ungefär kl. {start}–{end}, med liten risk för regn.",
    },
    "insight.dryAllDay": {
      title: "Uppehåll hela dagen",
      body: "Inget nämnvärt regn väntas under de ljusa timmarna – bra läge för utomhusplaner.",
    },
    "insight.windPeak": {
      title: "Blåsigast runt kl. {time}",
      body: "De kraftigaste byarna väntas runt kl. {time} och kan nå omkring {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropisk natt",
      body: "Under natten sjunker temperaturen bara till omkring {min} °C – en tropisk natt som kan göra det svårt att sova.",
    },
    "insight.coldNight": {
      title: "Tvåsiffriga minusgrader i natt",
      body: "Under natten sjunker temperaturen till omkring {min} °C – det blir troligen mycket kallt.",
    },
    "insight.rainOnset": {
      title: "Regn väntas runt kl. {time}",
      body: "Det är uppehåll än så länge; från omkring kl. {time} blir regn troligt ({prob}\u00a0% sannolikhet). Under de kommande 24 timmarna väntas omkring {total} mm.",
    },
    "insight.rainBreak": {
      title: "Uppehåll runt kl. {time}",
      body: "Regnet ser ut att upphöra från omkring kl. {time}. Under de kommande 24 timmarna väntas ändå omkring {total} mm.",
    },
    "insight.consensus.high": {
      title: "Säker prognos",
      body: "Vädermodellerna är mycket eniga om temperaturen (inom {spread} °C), så dagens prognos är relativt säker.",
    },
    "insight.consensus.medium": {
      title: "Ganska säker prognos",
      body: "Modellerna skiljer sig åt med omkring {spread} °C i temperatur – en måttlig osäkerhet i prognosen.",
    },
    "insight.consensus.low": {
      title: "Osäker prognos",
      body: "Modellerna går isär med omkring {spread} °C i temperatur, så dagens prognos är osäkrare än vanligt.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Varmare än i går",
      body: "I dag väntas det bli omkring {delta} °C varmare än i går.",
    },
    "insight.vsYesterdayCooler": {
      title: "Kallare än i går",
      body: "I dag väntas det bli omkring {delta} °C kallare än i går.",
    },
    "insight.tempAnomalyAbove": {
      title: "Varmare än normalt för årstiden",
      body: "Dagens väntade maxtemperatur på {temp} °C ligger omkring {delta} °C över normalvärdet för den {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Kallare än normalt för årstiden",
      body: "Dagens väntade maxtemperatur på {temp} °C ligger omkring {delta} °C under normalvärdet för den {period}.",
    },
    "insight.percentileWarm": {
      title: "Bland de varmaste för årstiden",
      body: "Den väntade maxtemperaturen hör till de varmaste {top}\u00a0% av jämförbara dagar kring den {period} sedan {since}.",
    },
    "insight.percentileCold": {
      title: "Bland de kallaste för årstiden",
      body: "Den väntade maxtemperaturen hör till de kallaste {bottom}\u00a0% av jämförbara dagar kring den {period} sedan {since}.",
    },
  },
  fi: {
    "insight.section": {
      title: "Huomionarvoista tämän päivän säässä",
      body: "Dataan perustuvia huomioita tästä paikasta tuoreimman ennusteajon pohjalta.",
    },
    "insight.feelsWarmer": {
      title: "Tuntuu todellista lämpimämmältä",
      body: "Tuntuva lämpötila on noin {delta} °C ilman lämpötilaa korkeampi – noin {feels} °C, kun mittari näyttää {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Tuntuu todellista kylmemmältä",
      body: "Tuntuva lämpötila on noin {delta} °C ilman lämpötilaa alempi – noin {feels} °C, kun mittari näyttää {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Päiväsajan kuivin jakso",
      body: "Kuivin jakso ulkoiluun on suunnilleen klo {start}–{end} ja sateen todennäköisyys on silloin pieni.",
    },
    "insight.dryAllDay": {
      title: "Poutaa koko päivän",
      body: "Valoisana aikana ei odoteta mainittavaa sadetta – hyvät olosuhteet ulkoiluun.",
    },
    "insight.windPeak": {
      title: "Tuulisinta noin klo {time}",
      body: "Voimakkaimmat puuskat ovat odotettavissa klo {time} tienoilla ja niiden nopeus voi olla noin {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Trooppinen yö",
      body: "Tulevan yön alin lämpötila on vain noin {min} °C – kyseessä on trooppinen yö, joka voi vaikeuttaa nukkumista.",
    },
    "insight.coldNight": {
      title: "Kireää pakkasta ensi yönä",
      body: "Tulevan yön alin lämpötila on noin {min} °C – kireää pakkasta on todennäköisesti luvassa.",
    },
    "insight.rainOnset": {
      title: "Sade alkaa noin klo {time}",
      body: "Toistaiseksi on poutaa, mutta noin klo {time} alkaen sataa todennäköisesti ({prob}\u00a0%). Seuraavien 24 tunnin aikana sadetta odotetaan noin {total} mm.",
    },
    "insight.rainBreak": {
      title: "Sade hellittää noin klo {time}",
      body: "Sateen odotetaan hellittävän noin klo {time} alkaen. Seuraavien 24 tunnin aikana sadetta on silti odotettavissa noin {total} mm.",
    },
    "insight.consensus.high": {
      title: "Varma ennuste",
      body: "Säämallit ovat lämpötilasta hyvin yksimielisiä (ero enintään {spread} °C), joten tämän päivän ennuste on melko luotettava.",
    },
    "insight.consensus.medium": {
      title: "Kohtalaisen varma ennuste",
      body: "Mallien lämpötilaennusteet eroavat toisistaan noin {spread} °C – ennusteessa on kohtalaista epävarmuutta.",
    },
    "insight.consensus.low": {
      title: "Epävarma ennuste",
      body: "Mallien lämpötilaennusteet poikkeavat toisistaan noin {spread} °C, joten tämän päivän ennuste on tavallista epävarmempi.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Eilistä lämpimämpää",
      body: "Tänään on ennusteen mukaan noin {delta} °C lämpimämpää kuin eilen.",
    },
    "insight.vsYesterdayCooler": {
      title: "Eilistä kylmempää",
      body: "Tänään on ennusteen mukaan noin {delta} °C kylmempää kuin eilen.",
    },
    "insight.tempAnomalyAbove": {
      title: "Tavanomaista lämpimämpää",
      body: "Ennustettu ylin lämpötila, {temp} °C, on noin {delta} °C korkeampi kuin pitkän aikavälin keskiarvo {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Tavanomaista kylmempää",
      body: "Ennustettu ylin lämpötila, {temp} °C, on noin {delta} °C alempi kuin pitkän aikavälin keskiarvo {period}.",
    },
    "insight.percentileWarm": {
      title: "Vuodenajan lämpimimpien joukossa",
      body: "Odotettu ylin lämpötila on lämpimimmän {top}\u00a0%:n joukossa, kun vertailuna ovat vastaavat päivät {period} tienoilla vuodesta {since} lähtien.",
    },
    "insight.percentileCold": {
      title: "Vuodenajan kylmimpien joukossa",
      body: "Odotettu ylin lämpötila on kylmimmän {bottom}\u00a0%:n joukossa, kun vertailuna ovat vastaavat päivät {period} tienoilla vuodesta {since} lähtien.",
    },
  },
  nb: {
    "insight.section": {
      title: "Dette skiller seg ut i dagens vær",
      body: "Datadrevne høydepunkter for dette stedet, basert på den aktuelle modellkjøringen.",
    },
    "insight.feelsWarmer": {
      title: "Føles varmere enn det er",
      body: "Det føles omtrent {delta} °C varmere enn lufttemperaturen – rundt {feels} °C i stedet for {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Føles kaldere enn det er",
      body: "Det føles omtrent {delta} °C kaldere enn lufttemperaturen – rundt {feels} °C i stedet for {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Tørreste periode på dagtid",
      body: "Den tørreste perioden for å være ute er omtrent mellom kl. {start} og {end}, med liten sjanse for regn.",
    },
    "insight.dryAllDay": {
      title: "Tørt hele dagen",
      body: "Det ventes ikke noe nevneverdig regn i de lyse timene – fint for planer utendørs.",
    },
    "insight.windPeak": {
      title: "Mest vind rundt kl. {time}",
      body: "De kraftigste vindkastene ventes rundt kl. {time} og kan komme opp i omtrent {gust} km/t.",
    },
    "insight.warmNight": {
      title: "Tropenatt",
      body: "Til natten synker temperaturen bare til rundt {min} °C – en tropenatt som kan gjøre det vanskelig å sove.",
    },
    "insight.coldNight": {
      title: "Streng frost til natten",
      body: "Til natten synker temperaturen til rundt {min} °C – det blir trolig streng frost.",
    },
    "insight.rainOnset": {
      title: "Regn på vei rundt kl. {time}",
      body: "Foreløpig holder det seg tørt, men fra rundt kl. {time} er det sannsynlig med regn ({prob}\u00a0% sjanse). Det ventes rundt {total} mm i løpet av de neste 24 timene.",
    },
    "insight.rainBreak": {
      title: "Regnet gir seg rundt kl. {time}",
      body: "Regnet ser ut til å gi seg fra rundt kl. {time}. Det ventes likevel rundt {total} mm i løpet av de neste 24 timene.",
    },
    "insight.consensus.high": {
      title: "Sikker prognose",
      body: "Værmodellene er svært samstemte om temperaturen (innenfor {spread} °C), så dagens prognose er relativt pålitelig.",
    },
    "insight.consensus.medium": {
      title: "Middels sikker prognose",
      body: "Modellenes temperaturer ligger rundt {spread} °C fra hverandre – en moderat usikkerhet i prognosen.",
    },
    "insight.consensus.low": {
      title: "Usikker prognose",
      body: "Modellene er uenige om temperaturen og ligger rundt {spread} °C fra hverandre, så dagens prognose er mer usikker enn vanlig.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Varmere enn i går",
      body: "I dag blir det trolig rundt {delta} °C varmere enn i går.",
    },
    "insight.vsYesterdayCooler": {
      title: "Kaldere enn i går",
      body: "I dag blir det trolig rundt {delta} °C kaldere enn i går.",
    },
    "insight.tempAnomalyAbove": {
      title: "Varmere enn normalt for årstiden",
      body: "Den varslede maksimumstemperaturen på {temp} °C ligger rundt {delta} °C over normalen for {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Kaldere enn normalt for årstiden",
      body: "Den varslede maksimumstemperaturen på {temp} °C ligger rundt {delta} °C under normalen for {period}.",
    },
    "insight.percentileWarm": {
      title: "Blant årstidens varmeste dager",
      body: "Den ventede maksimumstemperaturen er blant de varmeste {top}\u00a0% av sammenlignbare dager rundt {period} siden {since}.",
    },
    "insight.percentileCold": {
      title: "Blant årstidens kaldeste dager",
      body: "Den ventede maksimumstemperaturen er blant de kaldeste {bottom}\u00a0% av sammenlignbare dager rundt {period} siden {since}.",
    },
  },
  bg: {
    "insight.section": {
      title: "Какво се откроява във времето днес",
      body: "Основни изводи от данните на текущото изчисление на прогнозата за това място.",
    },
    "insight.feelsWarmer": {
      title: "Усеща се по-топло, отколкото всъщност е",
      body: "Усещаната температура е с около {delta} °C по-висока от температурата на въздуха – приблизително {feels} °C вместо {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Усеща се по-студено, отколкото всъщност е",
      body: "Усещаната температура е с около {delta} °C по-ниска от температурата на въздуха – приблизително {feels} °C вместо {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Най-сухият период през деня",
      body: "Най-сухо навън ще бъде приблизително от {start} до {end} – вероятността за дъжд е ниска.",
    },
    "insight.dryAllDay": {
      title: "Сухо през целия ден",
      body: "През светлата част от деня не се очакват съществени валежи – подходящо за дейности на открито.",
    },
    "insight.windPeak": {
      title: "Най-силен вятър около {time}",
      body: "Най-силните пориви на вятъра се очакват около {time} и могат да достигнат приблизително {gust} км/ч.",
    },
    "insight.warmNight": {
      title: "Тропическа нощ",
      body: "През нощта температурата ще спадне едва до около {min} °C – тропическа нощ, която може да затрудни съня.",
    },
    "insight.coldNight": {
      title: "Силен мраз през нощта",
      body: "През нощта температурата ще спадне до около {min} °C – вероятен е силен мраз.",
    },
    "insight.rainOnset": {
      title: "Започва да вали около {time}",
      body: "Засега е сухо, но от около {time} се очаква дъжд с вероятност {prob}\u00a0%. Прогнозният валеж за следващите 24 часа е около {total} мм.",
    },
    "insight.rainBreak": {
      title: "Дъждът утихва около {time}",
      body: "Около {time} дъждът би трябвало да утихне. За следващите 24 часа все пак се очаква валеж от около {total} мм.",
    },
    "insight.consensus.high": {
      title: "Висока увереност в прогнозата",
      body: "Прогностичните модели са в добро съгласие за температурата (разлика до {spread} °C), затова днешната прогноза е сравнително надеждна.",
    },
    "insight.consensus.medium": {
      title: "Средна увереност в прогнозата",
      body: "Оценките на моделите за температурата се различават с около {spread} °C – умерена несигурност на прогнозата.",
    },
    "insight.consensus.low": {
      title: "Ниска увереност в прогнозата",
      body: "Оценките на моделите за температурата се разминават с около {spread} °C, затова днешната прогноза е по-несигурна от обикновено.",
    },
    "insight.vsYesterdayWarmer": {
      title: "По-топло от вчера",
      body: "Днес се очаква да е с около {delta} °C по-топло от вчера.",
    },
    "insight.vsYesterdayCooler": {
      title: "По-хладно от вчера",
      body: "Днес се очаква да е с около {delta} °C по-хладно от вчера.",
    },
    "insight.tempAnomalyAbove": {
      title: "По-топло от климатичната норма",
      body: "Прогнозната максимална температура от {temp} °C е с около {delta} °C над средната многогодишна стойност за {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "По-хладно от климатичната норма",
      body: "Прогнозната максимална температура от {temp} °C е с около {delta} °C под средната многогодишна стойност за {period}.",
    },
    "insight.percentileWarm": {
      title: "Сред най-топлите дни за сезона",
      body: "Очакваната максимална температура попада в най-високите {top}\u00a0% за сравнимите дни около {period} от {since} г. насам.",
    },
    "insight.percentileCold": {
      title: "Сред най-студените дни за сезона",
      body: "Очакваната максимална температура попада в най-ниските {bottom}\u00a0% за сравнимите дни около {period} от {since} г. насам.",
    },
  },
  hr: {
    "insight.section": {
      title: "Po čemu se ističe današnje vrijeme",
      body: "Ključne značajke za ovo mjesto na temelju podataka iz aktualnog izračuna prognoze.",
    },
    "insight.feelsWarmer": {
      title: "Osjeća se toplije nego što jest",
      body: "Osjetna temperatura je otprilike {delta} °C viša od temperature zraka – oko {feels} °C umjesto {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Osjeća se hladnije nego što jest",
      body: "Osjetna temperatura je otprilike {delta} °C niža od temperature zraka – oko {feels} °C umjesto {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Najsuši dio dana",
      body: "Za boravak na otvorenom najsuše će biti otprilike od {start} do {end}, uz malu vjerojatnost kiše.",
    },
    "insight.dryAllDay": {
      title: "Suho tijekom dana",
      body: "Danju se ne očekuje značajnija kiša – povoljno za aktivnosti na otvorenom.",
    },
    "insight.windPeak": {
      title: "Najjači vjetar oko {time}",
      body: "Najjači udari vjetra očekuju se oko {time} i mogli bi dosegnuti otprilike {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropska noć",
      body: "Noću će se temperatura spustiti samo na oko {min} °C – riječ je o tropskoj noći, koja može otežati spavanje.",
    },
    "insight.coldNight": {
      title: "Jak mraz u noći",
      body: "Noću će se temperatura spustiti na oko {min} °C – vjerojatan je jak mraz.",
    },
    "insight.rainOnset": {
      title: "Kiša stiže oko {time}",
      body: "Zasad je suho, a od otprilike {time} kiša je vjerojatna ({prob}\u00a0%). U sljedeća 24 sata očekuje se oko {total} mm oborine.",
    },
    "insight.rainBreak": {
      title: "Kiša jenjava oko {time}",
      body: "Kiša bi trebala jenjati od otprilike {time}. Ipak se u sljedeća 24 sata očekuje još oko {total} mm oborine.",
    },
    "insight.consensus.high": {
      title: "Pouzdana prognoza",
      body: "Prognostički modeli se u procjeni temperature dobro slažu (razlika do {spread} °C), pa je današnja prognoza razmjerno pouzdana.",
    },
    "insight.consensus.medium": {
      title: "Umjereno pouzdana prognoza",
      body: "Modeli se u procjeni temperature razlikuju za otprilike {spread} °C – nesigurnost prognoze je umjerena.",
    },
    "insight.consensus.low": {
      title: "Nesigurna prognoza",
      body: "Modeli se u procjeni temperature razilaze za otprilike {spread} °C, pa je današnja prognoza nesigurnija nego inače.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Toplije nego jučer",
      body: "Danas bi trebalo biti za otprilike {delta} °C toplije nego jučer.",
    },
    "insight.vsYesterdayCooler": {
      title: "Hladnije nego jučer",
      body: "Danas bi trebalo biti za otprilike {delta} °C hladnije nego jučer.",
    },
    "insight.tempAnomalyAbove": {
      title: "Toplije nego inače u ovo doba godine",
      body: "Prognozirana najviša temperatura od {temp} °C je otprilike {delta} °C iznad višegodišnjeg prosjeka za {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Hladnije nego inače u ovo doba godine",
      body: "Prognozirana najviša temperatura od {temp} °C je otprilike {delta} °C ispod višegodišnjeg prosjeka za {period}.",
    },
    "insight.percentileWarm": {
      title: "Među najtoplijim danima u ovo doba godine",
      body: "Očekivana najviša temperatura svrstava današnji dan među {top}\u00a0% najtoplijih usporedivih dana oko {period} zabilježenih od {since}. godine.",
    },
    "insight.percentileCold": {
      title: "Među najhladnijim danima u ovo doba godine",
      body: "Očekivana najviša temperatura svrstava današnji dan među {bottom}\u00a0% najhladnijih usporedivih dana oko {period} zabilježenih od {since}. godine.",
    },
  },
  lv: {
    "insight.section": {
      title: "Kas izceļas šodienas laikapstākļos",
      body: "Galvenās atziņas par šo vietu, iegūtas no pašreizējā prognozes aprēķina datiem.",
    },
    "insight.feelsWarmer": {
      title: "Šķiet siltāk nekā patiesībā",
      body: "Sajūtu temperatūra ir par aptuveni {delta} °C augstāka nekā gaisa temperatūra – ap {feels} °C, nevis {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Šķiet aukstāk nekā patiesībā",
      body: "Sajūtu temperatūra ir par aptuveni {delta} °C zemāka nekā gaisa temperatūra – ap {feels} °C, nevis {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Sausākais dienas posms",
      body: "Sausākais laiks, lai uzturētos ārā, ir aptuveni no plkst. {start} līdz {end}, un lietus varbūtība tad ir neliela.",
    },
    "insight.dryAllDay": {
      title: "Sauss visu dienu",
      body: "Dienas gaišajā laikā nav gaidāms ievērojams lietus – labi apstākļi aktivitātēm brīvā dabā.",
    },
    "insight.windPeak": {
      title: "Stiprākais vējš ap plkst. {time}",
      body: "Stiprākās vēja brāzmas gaidāmas ap plkst. {time}, un to ātrums var sasniegt aptuveni {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropiskā nakts",
      body: "Naktī temperatūra pazemināsies tikai līdz aptuveni {min} °C – tā ir tropiskā nakts, kas var apgrūtināt miegu.",
    },
    "insight.coldNight": {
      title: "Naktī stiprs sals",
      body: "Naktī temperatūra pazemināsies līdz aptuveni {min} °C – visticamāk, būs stiprs sals.",
    },
    "insight.rainOnset": {
      title: "Lietus sāksies ap plkst. {time}",
      body: "Pagaidām saglabājas sauss laiks, bet aptuveni no plkst. {time}, visticamāk, līs (varbūtība {prob}\u00a0%). Tuvāko 24 stundu laikā gaidāmais nokrišņu daudzums ir aptuveni {total} mm.",
    },
    "insight.rainBreak": {
      title: "Lietus pierims ap plkst. {time}",
      body: "Lietum vajadzētu pierimt aptuveni no plkst. {time}. Tuvāko 24 stundu laikā vēl gaidāmais nokrišņu daudzums ir aptuveni {total} mm.",
    },
    "insight.consensus.high": {
      title: "Uzticama prognoze",
      body: "Prognozes modeļi temperatūras ziņā labi saskan (starpība līdz {spread} °C), tāpēc šodienas prognoze ir samērā uzticama.",
    },
    "insight.consensus.medium": {
      title: "Mēreni droša prognoze",
      body: "Modeļu temperatūras prognozes atšķiras par aptuveni {spread} °C – tā ir mērena prognozes nenoteiktība.",
    },
    "insight.consensus.low": {
      title: "Nedroša prognoze",
      body: "Modeļu temperatūras prognozes savstarpēji atšķiras par aptuveni {spread} °C, tāpēc šodienas prognoze ir mazāk droša nekā parasti.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Siltāk nekā vakar",
      body: "Šodien vajadzētu būt par aptuveni {delta} °C siltāk nekā vakar.",
    },
    "insight.vsYesterdayCooler": {
      title: "Vēsāk nekā vakar",
      body: "Šodien vajadzētu būt par aptuveni {delta} °C vēsāk nekā vakar.",
    },
    "insight.tempAnomalyAbove": {
      title: "Siltāk nekā parasti šajā gadalaikā",
      body: "Prognozētā maksimālā temperatūra {temp} °C ir par aptuveni {delta} °C augstāka nekā ilggadējā vidējā vērtība šim datumam ({period}).",
    },
    "insight.tempAnomalyBelow": {
      title: "Vēsāk nekā parasti šajā gadalaikā",
      body: "Prognozētā maksimālā temperatūra {temp} °C ir par aptuveni {delta} °C zemāka nekā ilggadējā vidējā vērtība šim datumam ({period}).",
    },
    "insight.percentileWarm": {
      title: "Starp siltākajām dienām šajā gadalaikā",
      body: "Pēc gaidāmās maksimālās temperatūras šī diena ietilpst {top}\u00a0% siltāko salīdzināmo dienu skaitā, kas reģistrētas ap šo datumu ({period}) kopš {since}. gada.",
    },
    "insight.percentileCold": {
      title: "Starp vēsākajām dienām šajā gadalaikā",
      body: "Pēc gaidāmās maksimālās temperatūras šī diena ietilpst {bottom}\u00a0% vēsāko salīdzināmo dienu skaitā, kas reģistrētas ap šo datumu ({period}) kopš {since}. gada.",
    },
  },
  et: {
    "insight.section": {
      title: "Mis tänases ilmas silma paistab",
      body: "Andmetel põhinevad tähelepanekud selle asukoha kohta, aluseks praegune prognoosiarvutus.",
    },
    "insight.feelsWarmer": {
      title: "Tundub soojem kui tegelikult",
      body: "Tajutav temperatuur on ligikaudu {feels} °C ehk umbes {delta} °C kõrgem kui õhutemperatuur ({temp} °C).",
    },
    "insight.feelsColder": {
      title: "Tundub külmem kui tegelikult",
      body: "Tajutav temperatuur on ligikaudu {feels} °C ehk umbes {delta} °C madalam kui õhutemperatuur ({temp} °C).",
    },
    "insight.driestWindow": {
      title: "Päeva kuivim ajavahemik",
      body: "Õues olemiseks on kõige kuivem aeg umbes kella {start}–{end}, mil vihma tõenäosus on väike.",
    },
    "insight.dryAllDay": {
      title: "Kogu päeva kuiv",
      body: "Valgel ajal ei ole märkimisväärset vihma oodata – hea aeg õues tegutsemiseks.",
    },
    "insight.windPeak": {
      title: "Kõige tuulisem umbes kell {time}",
      body: "Tugevaimaid tuulepuhanguid on oodata umbes kell {time}, nende kiirus võib olla ligikaudu {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Troopiline öö",
      body: "Öösel ei lange temperatuur madalamale kui umbes {min} °C – see on troopiline öö, mis võib und segada.",
    },
    "insight.coldNight": {
      title: "Öösel tugev pakane",
      body: "Öine madalaim temperatuur on umbes {min} °C – tõenäoliselt tuleb tugev pakane.",
    },
    "insight.rainOnset": {
      title: "Vihm saabub umbes kell {time}",
      body: "Esialgu püsib ilm kuiv, kuid kella {time} paiku hakkab tõenäoliselt sadama (vihma tõenäosus {prob}\u00a0%). Järgmise 24 tunni jooksul on oodata umbes {total} mm sademeid.",
    },
    "insight.rainBreak": {
      title: "Vihm vaibub umbes kell {time}",
      body: "Vihm peaks vaibuma kella {time} paiku. Järgmise 24 tunni jooksul on oodata veel umbes {total} mm sademeid.",
    },
    "insight.consensus.high": {
      title: "Usaldusväärne prognoos",
      body: "Prognoosimudelid on temperatuuri osas väga üksmeelsed (erinevus kuni {spread} °C), seega on tänane prognoos suhteliselt usaldusväärne.",
    },
    "insight.consensus.medium": {
      title: "Mõõdukalt kindel prognoos",
      body: "Mudelite temperatuuriprognoosid erinevad umbes {spread} °C võrra – prognoosi ebakindlus on mõõdukas.",
    },
    "insight.consensus.low": {
      title: "Ebakindel prognoos",
      body: "Mudelite temperatuuriprognoosid lahknevad umbes {spread} °C võrra, seega on tänane prognoos tavalisest ebakindlam.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Soojem kui eile",
      body: "Täna peaks olema umbes {delta} °C soojem kui eile.",
    },
    "insight.vsYesterdayCooler": {
      title: "Jahedam kui eile",
      body: "Täna peaks olema umbes {delta} °C jahedam kui eile.",
    },
    "insight.tempAnomalyAbove": {
      title: "Soojem kui sel ajal tavaliselt",
      body: "Prognoositud maksimumtemperatuur {temp} °C on umbes {delta} °C kõrgem selle kuupäeva ({period}) pikaajalisest keskmisest.",
    },
    "insight.tempAnomalyBelow": {
      title: "Jahedam kui sel ajal tavaliselt",
      body: "Prognoositud maksimumtemperatuur {temp} °C on umbes {delta} °C madalam selle kuupäeva ({period}) pikaajalisest keskmisest.",
    },
    "insight.percentileWarm": {
      title: "Aastaaja soojimate päevade seas",
      body: "Oodatava maksimumtemperatuuri järgi kuulub tänane päev {top}\u00a0% soojimate hulka, kui võrrelda sarnaste päevadega selle kuupäeva ({period}) paiku alates aastast {since}.",
    },
    "insight.percentileCold": {
      title: "Aastaaja jahedaimate päevade seas",
      body: "Oodatava maksimumtemperatuuri järgi kuulub tänane päev {bottom}\u00a0% jahedaimate hulka, kui võrrelda sarnaste päevadega selle kuupäeva ({period}) paiku alates aastast {since}.",
    },
  },
  ca: {
    "insight.section": {
      title: "El més destacat del temps d'avui",
      body: "Aspectes destacats d'aquesta localitat, calculats a partir de les dades de la previsió més recent.",
    },
    "insight.feelsWarmer": {
      title: "Sensació tèrmica més alta que la real",
      body: "La sensació tèrmica és uns {delta} °C superior a la temperatura de l'aire: aproximadament {feels} °C, quan el termòmetre marca {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Sensació tèrmica més baixa que la real",
      body: "La sensació tèrmica és uns {delta} °C inferior a la temperatura de l'aire: aproximadament {feels} °C, quan el termòmetre marca {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Franja més seca del dia",
      body: "La franja més seca per estar a l'aire lliure va aproximadament de les {start} a les {end}, amb poca probabilitat de pluja.",
    },
    "insight.dryAllDay": {
      title: "Sec durant tot el dia",
      body: "No s'espera pluja apreciable durant les hores de llum, així que és un bon dia per a activitats a l'aire lliure.",
    },
    "insight.windPeak": {
      title: "Ratxes més fortes cap a les {time}",
      body: "Les ratxes més fortes s'esperen cap a les {time} i podrien arribar a uns {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Nit tropical",
      body: "A la nit, la temperatura només baixarà fins a uns {min} °C: una nit tropical que pot dificultar el descans.",
    },
    "insight.coldNight": {
      title: "Glaçada forta aquesta nit",
      body: "A la nit, la temperatura baixarà fins a uns {min} °C: és probable una glaçada forta.",
    },
    "insight.rainOnset": {
      title: "Pluja cap a les {time}",
      body: "De moment no plou, però cap a les {time} la pluja passa a ser probable ({prob}\u00a0% de probabilitat). L'acumulat previst per a les pròximes 24 hores és d'aproximadament {total} mm.",
    },
    "insight.rainBreak": {
      title: "La pluja amaina cap a les {time}",
      body: "La pluja hauria d'amainar cap a les {time}. Tot i així, per a les pròximes 24 hores encara es preveu un acumulat d'aproximadament {total} mm.",
    },
    "insight.consensus.high": {
      title: "Previsió fiable",
      body: "Els models meteorològics gairebé no difereixen en la temperatura (diferències de fins a {spread} °C), de manera que la previsió d'avui és relativament fiable.",
    },
    "insight.consensus.medium": {
      title: "Previsió moderadament fiable",
      body: "Entre els models hi ha una diferència d'uns {spread} °C en la temperatura, cosa que suposa una incertesa moderada en la previsió.",
    },
    "insight.consensus.low": {
      title: "Previsió incerta",
      body: "Entre els models hi ha una diferència d'uns {spread} °C en la temperatura, de manera que la previsió d'avui és menys segura que de costum.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Més calor que ahir",
      body: "Avui la temperatura serà uns {delta} °C més alta que ahir.",
    },
    "insight.vsYesterdayCooler": {
      title: "Més fresc que ahir",
      body: "Avui la temperatura serà uns {delta} °C més baixa que ahir.",
    },
    "insight.tempAnomalyAbove": {
      title: "Més calor del normal per a l'època",
      body: "La màxima prevista, {temp} °C, queda uns {delta} °C per sobre de la mitjana climàtica del dia {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Més fresc del normal per a l'època",
      body: "La màxima prevista, {temp} °C, queda uns {delta} °C per sota de la mitjana climàtica del dia {period}.",
    },
    "insight.percentileWarm": {
      title: "Entre els dies més càlids de l'època",
      body: "Des de {since}, només un {top}\u00a0% dels dies comparables entorn del dia {period} han tingut una màxima més alta que la prevista.",
    },
    "insight.percentileCold": {
      title: "Entre els dies més frescos de l'època",
      body: "Des de {since}, només un {bottom}\u00a0% dels dies comparables entorn del dia {period} han tingut una màxima més baixa que la prevista.",
    },
  },
  is: {
    "insight.section": {
      title: "Það sem sker sig úr í veðri dagsins",
      body: "Helstu atriði fyrir þennan stað, lesin úr gögnum nýjustu spákeyrslunnar.",
    },
    "insight.feelsWarmer": {
      title: "Upplifaður hiti hærri en lofthiti",
      body: "Upplifaður hiti er um {delta} °C hærri en lofthitinn – eða um {feels} °C í stað {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Upplifaður hiti lægri en lofthiti",
      body: "Upplifaður hiti er um {delta} °C lægri en lofthitinn – eða um {feels} °C í stað {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Þurrasti hluti dagsins",
      body: "Þurrasti tíminn til útiveru er um það bil frá kl. {start} til {end}, og þá eru litlar líkur á rigningu.",
    },
    "insight.dryAllDay": {
      title: "Þurrt yfir daginn",
      body: "Ekki er búist við teljandi rigningu meðan bjart er – gott veður til útivistar.",
    },
    "insight.windPeak": {
      title: "Hvassast um kl. {time}",
      body: "Snörpustu vindhviðurnar eru væntanlegar um kl. {time} og gætu náð um {gust} km/klst.",
    },
    "insight.warmNight": {
      title: "Hitabeltisnótt",
      body: "Næstu nótt fer hitinn aðeins niður í um {min} °C – hitabeltisnótt sem getur valdið svefnerfiðleikum.",
    },
    "insight.coldNight": {
      title: "Hörkufrost næstu nótt",
      body: "Næstu nótt fer hitinn niður í um {min} °C – líklega verður hörkufrost.",
    },
    "insight.rainOnset": {
      title: "Fer að rigna um kl. {time}",
      body: "Fyrst um sinn helst þurrt, en frá því um kl. {time} er rigning líkleg ({prob}\u00a0% líkur). Búist er við um {total} mm næsta sólarhringinn.",
    },
    "insight.rainBreak": {
      title: "Uppstytta um kl. {time}",
      body: "Það ætti að stytta upp um kl. {time}. Þó er enn búist við um {total} mm næsta sólarhringinn.",
    },
    "insight.consensus.high": {
      title: "Traust spá",
      body: "Veðurlíkönunum ber vel saman um hitann (munurinn er í mesta lagi {spread} °C), svo spá dagsins er tiltölulega áreiðanleg.",
    },
    "insight.consensus.medium": {
      title: "Nokkuð traust spá",
      body: "Munurinn á hitaspá líkananna er um {spread} °C – hófleg óvissa í spánni.",
    },
    "insight.consensus.low": {
      title: "Óviss spá",
      body: "Líkönunum ber illa saman um hitann – munurinn er um {spread} °C, svo spá dagsins er óvissari en venjulega.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Hlýrra en í gær",
      body: "Í dag verður líklega um {delta} °C hlýrra en í gær.",
    },
    "insight.vsYesterdayCooler": {
      title: "Kaldara en í gær",
      body: "Í dag verður líklega um {delta} °C kaldara en í gær.",
    },
    "insight.tempAnomalyAbove": {
      title: "Hlýrra en venja er á þessum árstíma",
      body: "Spáð er að hámarkshitinn verði {temp} °C, sem er um {delta} °C yfir langtímameðaltali {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Kaldara en venja er á þessum árstíma",
      body: "Spáð er að hámarkshitinn verði {temp} °C, sem er um {delta} °C undir langtímameðaltali {period}.",
    },
    "insight.percentileWarm": {
      title: "Meðal hlýjustu daga árstímans",
      body: "Spáður hámarkshiti er í hópi hlýjustu {top}\u00a0% sambærilegra daga í kringum {period} frá árinu {since}.",
    },
    "insight.percentileCold": {
      title: "Meðal köldustu daga árstímans",
      body: "Spáður hámarkshiti er í hópi köldustu {bottom}\u00a0% sambærilegra daga í kringum {period} frá árinu {since}.",
    },
  },
  tr: {
    "insight.section": {
      title: "Bugünkü havada öne çıkanlar",
      body: "Güncel model tahmininden derlenmiş, bu konuma ait veriye dayalı öne çıkan noktalar.",
    },
    "insight.feelsWarmer": {
      title: "Olduğundan sıcak hissediliyor",
      body: "Hissedilen sıcaklık, hava sıcaklığının yaklaşık {delta} °C üzerinde – {temp} °C yerine {feels} °C civarında.",
    },
    "insight.feelsColder": {
      title: "Olduğundan soğuk hissediliyor",
      body: "Hissedilen sıcaklık, hava sıcaklığının yaklaşık {delta} °C altında – {temp} °C yerine {feels} °C civarında.",
    },
    "insight.driestWindow": {
      title: "Gün içindeki en kuru zaman aralığı",
      body: "Dışarıda vakit geçirmek için en kuru zaman dilimi yaklaşık saat {start} ile {end} arası; yağmur olasılığı düşük.",
    },
    "insight.dryAllDay": {
      title: "Gün boyu kuru",
      body: "Gündüz saatlerinde kayda değer yağmur beklenmiyor – açık hava planları için uygun.",
    },
    "insight.windPeak": {
      title: "En güçlü rüzgâr saat {time} civarında",
      body: "En güçlü rüzgâr hamlelerinin saat {time} civarında görülmesi bekleniyor; hamleler yaklaşık {gust} km/h düzeyine ulaşabilir.",
    },
    "insight.warmNight": {
      title: "Tropikal gece",
      body: "Gece sıcaklık ancak {min} °C civarına kadar düşüyor – uykuyu zorlaştırabilecek tropikal bir gece.",
    },
    "insight.coldNight": {
      title: "Gece boyunca sert don",
      body: "Gece sıcaklık {min} °C civarına kadar düşüyor – sert don muhtemel.",
    },
    "insight.rainOnset": {
      title: "Yağmur saat {time} civarında başlıyor",
      body: "Şimdilik hava kuru kalıyor; saat {time} civarından itibaren yağmur muhtemel (olasılık %{prob}). Önümüzdeki 24 saatte yaklaşık {total} mm yağış bekleniyor.",
    },
    "insight.rainBreak": {
      title: "Yağmur saat {time} civarında diniyor",
      body: "Yağmurun saat {time} civarından itibaren dinmesi bekleniyor. Önümüzdeki 24 saatte yine de yaklaşık {total} mm yağış öngörülüyor.",
    },
    "insight.consensus.high": {
      title: "Güvenilir tahmin",
      body: "Tahmin modelleri sıcaklık konusunda büyük ölçüde hemfikir (fark en fazla {spread} °C); bu nedenle bugünkü tahmin görece güvenilir.",
    },
    "insight.consensus.medium": {
      title: "Orta güvenilirlikte tahmin",
      body: "Modellerin sıcaklık tahminleri arasında yaklaşık {spread} °C fark var – tahmin belirsizliği orta düzeyde.",
    },
    "insight.consensus.low": {
      title: "Belirsiz tahmin",
      body: "Modellerin sıcaklık tahminleri birbirinden yaklaşık {spread} °C ayrışıyor; bu yüzden bugünkü tahmin olağandan daha belirsiz.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Dünden daha sıcak",
      body: "Bugünün dünden yaklaşık {delta} °C daha sıcak olması bekleniyor.",
    },
    "insight.vsYesterdayCooler": {
      title: "Dünden daha serin",
      body: "Bugünün dünden yaklaşık {delta} °C daha serin olması bekleniyor.",
    },
    "insight.tempAnomalyAbove": {
      title: "Mevsim normallerinin üzerinde",
      body: "Tahmin edilen en yüksek sıcaklık {temp} °C; bu, {period} için uzun yıllar ortalamasının yaklaşık {delta} °C üzerinde.",
    },
    "insight.tempAnomalyBelow": {
      title: "Mevsim normallerinin altında",
      body: "Tahmin edilen en yüksek sıcaklık {temp} °C; bu, {period} için uzun yıllar ortalamasının yaklaşık {delta} °C altında.",
    },
    "insight.percentileWarm": {
      title: "Mevsimin en sıcak günleri arasında",
      body: "Beklenen en yüksek sıcaklık, {since} yılından bu yana kaydedilen, {period} civarındaki kıyaslanabilir günler arasında en sıcak %{top} içinde yer alıyor.",
    },
    "insight.percentileCold": {
      title: "Mevsimin en serin günleri arasında",
      body: "Beklenen en yüksek sıcaklık, {since} yılından bu yana kaydedilen, {period} civarındaki kıyaslanabilir günler arasında en serin %{bottom} içinde yer alıyor.",
    },
  },
  ar: {
    "insight.section": {
      title: "أبرز ملامح طقس اليوم",
      body: "إضاءات مبنية على البيانات لهذا الموقع، مستخلصة من أحدث تحديث للتوقعات.",
    },
    "insight.feelsWarmer": {
      title: "الجو يبدو أدفأ مما هو عليه",
      body: "الحرارة المحسوسة أعلى من حرارة الهواء بنحو {delta} °C، إذ تبلغ قرابة {feels} °C بدلًا من {temp} °C.",
    },
    "insight.feelsColder": {
      title: "الجو يبدو أبرد مما هو عليه",
      body: "الحرارة المحسوسة أدنى من حرارة الهواء بنحو {delta} °C، إذ تبلغ قرابة {feels} °C بدلًا من {temp} °C.",
    },
    "insight.driestWindow": {
      title: "أكثر فترات النهار جفافًا",
      body: "أكثر الفترات جفافًا لقضاء الوقت في الهواء الطلق تمتد تقريبًا من الساعة {start} إلى الساعة {end}، واحتمال المطر خلالها منخفض.",
    },
    "insight.dryAllDay": {
      title: "جافّ طوال النهار",
      body: "لا يُتوقع هطول أمطار تُذكر خلال ساعات النهار، ما يجعل النهار مناسبًا للأنشطة في الهواء الطلق.",
    },
    "insight.windPeak": {
      title: "أشد الرياح نحو الساعة {time}",
      body: "يُتوقع أن تبلغ الهبّات أقصى شدتها نحو الساعة {time}، وقد تصل سرعتها إلى نحو {gust} km/h.",
    },
    "insight.warmNight": {
      title: "ليلة مدارية",
      body: "لا تنخفض درجة الحرارة الليلة إلا إلى نحو {min} °C، لتكون ليلة مدارية قد يصعب فيها النوم.",
    },
    "insight.coldNight": {
      title: "صقيع شديد ليلًا",
      body: "تنخفض درجة الحرارة ليلًا إلى نحو {min} °C، ومن المرجح حدوث صقيع شديد.",
    },
    "insight.rainOnset": {
      title: "هطول المطر نحو الساعة {time}",
      body: "يبقى الجو جافًا في الوقت الحالي، لكن هطول المطر يصبح مرجحًا بدءًا من نحو الساعة {time} (احتمال {prob}%). ويُتوقع أن تبلغ كمية الأمطار نحو {total} mm خلال الـ24 ساعة القادمة.",
    },
    "insight.rainBreak": {
      title: "المطر يخفّ نحو الساعة {time}",
      body: "يُرجَّح أن يخفّ المطر بدءًا من نحو الساعة {time}. ولا يزال من المتوقع أن تبلغ كمية الأمطار نحو {total} mm خلال الـ24 ساعة القادمة.",
    },
    "insight.consensus.high": {
      title: "توقعات موثوقة",
      body: "تتفق نماذج التنبؤ اتفاقًا كبيرًا على درجة الحرارة (بفارق لا يتجاوز {spread} °C)، لذا فإن توقعات اليوم موثوقة نسبيًا.",
    },
    "insight.consensus.medium": {
      title: "توقعات متوسطة الموثوقية",
      body: "تختلف النماذج في درجة الحرارة بنحو {spread} °C، وهو مستوى متوسط من عدم اليقين في التوقعات.",
    },
    "insight.consensus.low": {
      title: "توقعات غير مؤكدة",
      body: "تتباين النماذج في درجة الحرارة بنحو {spread} °C، لذا فإن توقعات اليوم أقل يقينًا من المعتاد.",
    },
    "insight.vsYesterdayWarmer": {
      title: "أدفأ من أمس",
      body: "يُتوقع أن يكون اليوم أدفأ من أمس بنحو {delta} °C.",
    },
    "insight.vsYesterdayCooler": {
      title: "أبرد من أمس",
      body: "يُتوقع أن يكون اليوم أبرد من أمس بنحو {delta} °C.",
    },
    "insight.tempAnomalyAbove": {
      title: "أدفأ من المعدل الموسمي",
      body: "تبلغ الدرجة العظمى المتوقعة {temp} °C، أي أعلى بنحو {delta} °C من المعدل طويل الأمد ليوم {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "أبرد من المعدل الموسمي",
      body: "تبلغ الدرجة العظمى المتوقعة {temp} °C، أي أدنى بنحو {delta} °C من المعدل طويل الأمد ليوم {period}.",
    },
    "insight.percentileWarm": {
      title: "من أدفأ الأيام في مثل هذا الوقت من العام",
      body: "تُصنَّف الدرجة العظمى المتوقعة ضمن أدفأ {top}% من الأيام المماثلة القريبة من {period} منذ عام {since}.",
    },
    "insight.percentileCold": {
      title: "من أبرد الأيام في مثل هذا الوقت من العام",
      body: "تُصنَّف الدرجة العظمى المتوقعة ضمن أبرد {bottom}% من الأيام المماثلة القريبة من {period} منذ عام {since}.",
    },
  },
  cs: {
    "insight.section": {
      title: "Co je na dnešním počasí pozoruhodné",
      body: "Hlavní zjištění z dat aktuálního výpočtu předpovědi pro toto místo.",
    },
    "insight.feelsWarmer": {
      title: "Pocitově tepleji, než ukazuje teploměr",
      body: "Pocitová teplota je zhruba o {delta} °C vyšší než teplota vzduchu – asi {feels} °C místo {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Pocitově chladněji, než ukazuje teploměr",
      body: "Pocitová teplota je zhruba o {delta} °C nižší než teplota vzduchu – asi {feels} °C místo {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Nejsušší část dne",
      body: "Nejsušší úsek dne pro pobyt venku je zhruba od {start} do {end}; pravděpodobnost deště je tehdy nízká.",
    },
    "insight.dryAllDay": {
      title: "Přes den sucho",
      body: "Během dne se neočekává žádný výraznější déšť – vhodné pro aktivity venku.",
    },
    "insight.windPeak": {
      title: "Nejsilnější vítr kolem {time}",
      body: "Nejsilnější nárazy větru se očekávají kolem {time} a mohou dosáhnout zhruba {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropická noc",
      body: "V noci teplota klesne jen zhruba na {min} °C – jde o tropickou noc, která může ztížit spánek.",
    },
    "insight.coldNight": {
      title: "Silný mráz v noci",
      body: "Teplota v noci klesne zhruba na {min} °C – je pravděpodobný silný mráz.",
    },
    "insight.rainOnset": {
      title: "Déšť dorazí kolem {time}",
      body: "Zatím zůstává sucho; zhruba od {time} bude déšť pravděpodobný ({prob}\u00a0%). Během příštích 24 hodin se očekává kolem {total} mm srážek.",
    },
    "insight.rainBreak": {
      title: "Déšť ustane kolem {time}",
      body: "Zhruba od {time} by měl déšť ustávat. Během příštích 24 hodin se ale ještě očekává kolem {total} mm srážek.",
    },
    "insight.consensus.high": {
      title: "Spolehlivá předpověď",
      body: "Předpovědní modely se v odhadu teploty dobře shodují (rozdíly do {spread} °C), takže dnešní předpověď je poměrně spolehlivá.",
    },
    "insight.consensus.medium": {
      title: "Středně spolehlivá předpověď",
      body: "Modely se v odhadu teploty liší zhruba o {spread} °C – nejistota předpovědi je tedy střední.",
    },
    "insight.consensus.low": {
      title: "Nejistá předpověď",
      body: "Modely se v odhadu teploty rozcházejí zhruba o {spread} °C, takže dnešní předpověď je méně jistá než obvykle.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Tepleji než včera",
      body: "Dnes by mělo být zhruba o {delta} °C tepleji než včera.",
    },
    "insight.vsYesterdayCooler": {
      title: "Chladněji než včera",
      body: "Dnes by mělo být zhruba o {delta} °C chladněji než včera.",
    },
    "insight.tempAnomalyAbove": {
      title: "Tepleji než obvykle v tuto roční dobu",
      body: "Předpovídané maximum {temp} °C je zhruba o {delta} °C nad dlouhodobým průměrem pro den {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Chladněji než obvykle v tuto roční dobu",
      body: "Předpovídané maximum {temp} °C je zhruba o {delta} °C pod dlouhodobým průměrem pro den {period}.",
    },
    "insight.percentileWarm": {
      title: "Mezi nejteplejšími dny v tuto roční dobu",
      body: "Očekávané maximum řadí dnešní den mezi {top}\u00a0% nejteplejších srovnatelných dnů kolem {period} zaznamenaných od roku {since}.",
    },
    "insight.percentileCold": {
      title: "Mezi nejchladnějšími dny v tuto roční dobu",
      body: "Očekávané maximum řadí dnešní den mezi {bottom}\u00a0% nejchladnějších srovnatelných dnů kolem {period} zaznamenaných od roku {since}.",
    },
  },
  hu: {
    "insight.section": {
      title: "Ami a mai időjárásban kiemelkedik",
      body: "Erre a helyre vonatkozó tudnivalók, az aktuális előrejelzési modellfutás adataiból kiemelve.",
    },
    "insight.feelsWarmer": {
      title: "Melegebbnek érződik a valóságosnál",
      body: "A hőérzet mintegy {delta} °C-kal magasabb a léghőmérsékletnél – {temp} °C helyett nagyjából {feels} °C.",
    },
    "insight.feelsColder": {
      title: "Hidegebbnek érződik a valóságosnál",
      body: "A hőérzet mintegy {delta} °C-kal alacsonyabb a léghőmérsékletnél – {temp} °C helyett nagyjából {feels} °C.",
    },
    "insight.driestWindow": {
      title: "Legszárazabb időszak napközben",
      body: "Szabadtéri programokhoz nagyjából {start} és {end} között a legszárazabb az idő, alacsony esővalószínűséggel.",
    },
    "insight.dryAllDay": {
      title: "Napközben végig száraz",
      body: "A nappali órákban nem várható számottevő eső – kedvező idő a szabadtéri programokhoz.",
    },
    "insight.windPeak": {
      title: "{time} körül a legerősebb a szél",
      body: "A legerősebb széllökések {time} körül várhatók, sebességük elérheti a mintegy {gust} km/h-t.",
    },
    "insight.warmNight": {
      title: "Trópusi éjszaka",
      body: "Éjszaka a hőmérséklet csak mintegy {min} °C-ig süllyed – ez trópusi éjszaka, amely megnehezítheti az alvást.",
    },
    "insight.coldNight": {
      title: "Éjszakai kemény fagy",
      body: "Éjszaka a hőmérséklet nagyjából {min} °C-ig süllyed – kemény fagy valószínű.",
    },
    "insight.rainOnset": {
      title: "Eső érkezik {time} körül",
      body: "Egyelőre száraz marad az idő; {time} körül azonban valószínűvé válik az eső (esélye {prob}\u00a0%). A következő 24 órában nagyjából {total} mm eső várható.",
    },
    "insight.rainBreak": {
      title: "Az eső {time} körül alábbhagy",
      body: "Az eső várhatóan {time} körül alábbhagy. A következő 24 órában még így is nagyjából {total} mm eső várható.",
    },
    "insight.consensus.high": {
      title: "Megbízható előrejelzés",
      body: "Az előrejelzési modellek szinte egybehangzóan jelzik a hőmérsékletet (legfeljebb {spread} °C eltéréssel), így a mai előrejelzés viszonylag megbízható.",
    },
    "insight.consensus.medium": {
      title: "Közepesen megbízható előrejelzés",
      body: "A modellek a hőmérsékletben mintegy {spread} °C-kal térnek el egymástól – ez közepes fokú előrejelzési bizonytalanság.",
    },
    "insight.consensus.low": {
      title: "Bizonytalan előrejelzés",
      body: "A modellek a hőmérsékletben mintegy {spread} °C-kal eltérnek egymástól, így a mai előrejelzés a szokásosnál bizonytalanabb.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Melegebb, mint tegnap",
      body: "Ma várhatóan mintegy {delta} °C-kal melegebb lesz, mint tegnap.",
    },
    "insight.vsYesterdayCooler": {
      title: "Hűvösebb, mint tegnap",
      body: "Ma várhatóan mintegy {delta} °C-kal hűvösebb lesz, mint tegnap.",
    },
    "insight.tempAnomalyAbove": {
      title: "Melegebb a sokéves átlagnál",
      body: "Az előrejelzett {temp} °C-os napi maximum mintegy {delta} °C-kal magasabb az erre a napra ({period}) jellemző sokéves átlagnál.",
    },
    "insight.tempAnomalyBelow": {
      title: "Hűvösebb a sokéves átlagnál",
      body: "Az előrejelzett {temp} °C-os napi maximum mintegy {delta} °C-kal alacsonyabb az erre a napra ({period}) jellemző sokéves átlagnál.",
    },
    "insight.percentileWarm": {
      title: "Az évszak legmelegebb napjai között",
      body: "A várható napi maximum az összehasonlítható, {since} óta feljegyzett, {period} körüli napok legmelegebb {top}\u00a0%-a közé tartozik.",
    },
    "insight.percentileCold": {
      title: "Az évszak leghűvösebb napjai között",
      body: "A várható napi maximum az összehasonlítható, {since} óta feljegyzett, {period} körüli napok leghűvösebb {bottom}\u00a0%-a közé tartozik.",
    },
  },
  da: {
    "insight.section": {
      title: "Værd at bemærke i dagens vejr",
      body: "Datadrevne højdepunkter for dette sted, baseret på den aktuelle modelkørsel.",
    },
    "insight.feelsWarmer": {
      title: "Føles varmere, end det er",
      body: "Det føles omkring {delta} °C varmere end lufttemperaturen – cirka {feels} °C i stedet for {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Føles koldere, end det er",
      body: "Det føles omkring {delta} °C koldere end lufttemperaturen – cirka {feels} °C i stedet for {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Tørreste tidsrum i dagtimerne",
      body: "Det tørreste tidsrum til at være udendørs er cirka kl. {start}–{end}, med lav risiko for regn.",
    },
    "insight.dryAllDay": {
      title: "Tørt hele dagen",
      body: "Der ventes ingen nævneværdig regn i dagtimerne – godt for udendørs planer.",
    },
    "insight.windPeak": {
      title: "Mest vind omkring kl. {time}",
      body: "De kraftigste vindstød ventes omkring kl. {time} og kan nå op på cirka {gust} km/t.",
    },
    "insight.warmNight": {
      title: "Tropenat",
      body: "Til natten falder temperaturen kun til omkring {min} °C – en tropenat, der kan gøre det svært at sove.",
    },
    "insight.coldNight": {
      title: "Hård frost til natten",
      body: "Til natten falder temperaturen til omkring {min} °C – det bliver sandsynligvis hård frost.",
    },
    "insight.rainOnset": {
      title: "Regn på vej omkring kl. {time}",
      body: "Det holder tørt indtil videre, men fra omkring kl. {time} vil det sandsynligvis regne ({prob}\u00a0% risiko). Der ventes omkring {total} mm i løbet af de næste 24 timer.",
    },
    "insight.rainBreak": {
      title: "Regnen stilner af omkring kl. {time}",
      body: "Regnen ser ud til at stilne af fra omkring kl. {time}. Der ventes dog stadig omkring {total} mm i løbet af de næste 24 timer.",
    },
    "insight.consensus.high": {
      title: "Sikker prognose",
      body: "Vejrmodellerne er meget enige om temperaturen (inden for {spread} °C), så dagens prognose er forholdsvis pålidelig.",
    },
    "insight.consensus.medium": {
      title: "Nogenlunde sikker prognose",
      body: "Modellernes temperaturer ligger omkring {spread} °C fra hinanden – en moderat usikkerhed i prognosen.",
    },
    "insight.consensus.low": {
      title: "Usikker prognose",
      body: "Modellerne er uenige om temperaturen og ligger omkring {spread} °C fra hinanden, så dagens prognose er mere usikker end normalt.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Varmere end i går",
      body: "I dag ventes det at blive omkring {delta} °C varmere end i går.",
    },
    "insight.vsYesterdayCooler": {
      title: "Koldere end i går",
      body: "I dag ventes det at blive omkring {delta} °C koldere end i går.",
    },
    "insight.tempAnomalyAbove": {
      title: "Varmere end normalt for årstiden",
      body: "Den forventede maksimumtemperatur på {temp} °C ligger omkring {delta} °C over normalen for den {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Koldere end normalt for årstiden",
      body: "Den forventede maksimumtemperatur på {temp} °C ligger omkring {delta} °C under normalen for den {period}.",
    },
    "insight.percentileWarm": {
      title: "Blandt årstidens varmeste dage",
      body: "Den forventede maksimumtemperatur er blandt de varmeste {top}\u00a0% af sammenlignelige dage omkring den {period} siden {since}.",
    },
    "insight.percentileCold": {
      title: "Blandt årstidens koldeste dage",
      body: "Den forventede maksimumtemperatur er blandt de koldeste {bottom}\u00a0% af sammenlignelige dage omkring den {period} siden {since}.",
    },
  },
  sl: {
    "insight.section": {
      title: "Kaj izstopa v današnjem vremenu",
      body: "Ključne ugotovitve za ta kraj na podlagi podatkov aktualnega izračuna napovedi.",
    },
    "insight.feelsWarmer": {
      title: "Zdi se topleje, kot je v resnici",
      body: "Občutena temperatura je za približno {delta} °C višja od temperature zraka – okoli {feels} °C namesto {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Zdi se hladneje, kot je v resnici",
      body: "Občutena temperatura je za približno {delta} °C nižja od temperature zraka – okoli {feels} °C namesto {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Najbolj suh del dneva",
      body: "Za bivanje na prostem bo najbolj suho približno od {start} do {end}, ko bo verjetnost dežja majhna.",
    },
    "insight.dryAllDay": {
      title: "Čez dan suho",
      body: "Podnevi ni pričakovati omembe vrednega dežja – primerno za dejavnosti na prostem.",
    },
    "insight.windPeak": {
      title: "Najbolj vetrovno okoli {time}",
      body: "Najmočnejši sunki vetra bodo predvidoma okoli {time} in lahko dosežejo približno {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropska noč",
      body: "Ponoči se bo temperatura spustila le na približno {min} °C – gre za tropsko noč, ki lahko oteži spanje.",
    },
    "insight.coldNight": {
      title: "Ponoči močan mraz",
      body: "Ponoči se bo temperatura spustila na približno {min} °C – verjeten je močan mraz.",
    },
    "insight.rainOnset": {
      title: "Dež se začne okoli {time}",
      body: "Zaenkrat ostaja suho, od približno {time} pa bo dež verjeten ({prob}\u00a0%). V naslednjih 24 urah je pričakovati okoli {total} mm padavin.",
    },
    "insight.rainBreak": {
      title: "Dež poneha okoli {time}",
      body: "Dež naj bi ponehal okoli {time}. V naslednjih 24 urah je še vedno pričakovati okoli {total} mm padavin.",
    },
    "insight.consensus.high": {
      title: "Zanesljiva napoved",
      body: "Napovedni modeli se pri temperaturi dobro ujemajo (razlike do {spread} °C), zato je današnja napoved razmeroma zanesljiva.",
    },
    "insight.consensus.medium": {
      title: "Zmerno zanesljiva napoved",
      body: "Modeli se pri temperaturi razlikujejo za približno {spread} °C – negotovost napovedi je zmerna.",
    },
    "insight.consensus.low": {
      title: "Negotova napoved",
      body: "Modeli se pri temperaturi razhajajo za približno {spread} °C, zato je današnja napoved bolj negotova kot običajno.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Topleje kot včeraj",
      body: "Danes bo predvidoma za približno {delta} °C topleje kot včeraj.",
    },
    "insight.vsYesterdayCooler": {
      title: "Hladneje kot včeraj",
      body: "Danes bo predvidoma za približno {delta} °C hladneje kot včeraj.",
    },
    "insight.tempAnomalyAbove": {
      title: "Topleje kot običajno v tem letnem času",
      body: "Napovedana najvišja temperatura {temp} °C je za približno {delta} °C nad dolgoletnim povprečjem za {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Hladneje kot običajno v tem letnem času",
      body: "Napovedana najvišja temperatura {temp} °C je za približno {delta} °C pod dolgoletnim povprečjem za {period}.",
    },
    "insight.percentileWarm": {
      title: "Med najtoplejšimi dnevi v tem letnem času",
      body: "Pričakovana najvišja temperatura se uvršča med {top}\u00a0% najvišjih vrednosti, zabeleženih od leta {since} za {period} in dneve okoli njega.",
    },
    "insight.percentileCold": {
      title: "Med najhladnejšimi dnevi v tem letnem času",
      body: "Pričakovana najvišja temperatura se uvršča med {bottom}\u00a0% najnižjih vrednosti, zabeleženih od leta {since} za {period} in dneve okoli njega.",
    },
  },
  lt: {
    "insight.section": {
      title: "Kuo išsiskiria šiandienos orai",
      body: "Duomenimis pagrįstos įžvalgos apie šią vietovę, parengtos pagal dabartinį prognozės skaičiavimą.",
    },
    "insight.feelsWarmer": {
      title: "Juntama šilčiau nei iš tikrųjų",
      body: "Juntamoji temperatūra yra maždaug {delta} °C aukštesnė už oro temperatūrą – apie {feels} °C, o ne {temp} °C.",
    },
    "insight.feelsColder": {
      title: "Juntama šalčiau nei iš tikrųjų",
      body: "Juntamoji temperatūra yra maždaug {delta} °C žemesnė už oro temperatūrą – apie {feels} °C, o ne {temp} °C.",
    },
    "insight.driestWindow": {
      title: "Sausiausias dienos metas",
      body: "Sausiausias laikas būti lauke – maždaug {start}–{end}, kai lietaus tikimybė nedidelė.",
    },
    "insight.dryAllDay": {
      title: "Sausa visą dieną",
      body: "Šviesiuoju paros metu reikšmingo lietaus nenumatoma – palankios sąlygos veiklai lauke.",
    },
    "insight.windPeak": {
      title: "Stipriausias vėjas apie {time}",
      body: "Stipriausių vėjo gūsių tikimasi apie {time}, jie gali siekti maždaug {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Tropinė naktis",
      body: "Naktį temperatūra nukris tik iki maždaug {min} °C – tai tropinė naktis, kuri gali trukdyti miegoti.",
    },
    "insight.coldNight": {
      title: "Naktį stiprus šaltis",
      body: "Naktį temperatūra nukris iki maždaug {min} °C – tikėtinas stiprus šaltis.",
    },
    "insight.rainOnset": {
      title: "Lietus prasidės apie {time}",
      body: "Kol kas sausa, bet maždaug nuo {time} tikėtinas lietus (tikimybė {prob}\u00a0%). Per artimiausias 24 valandas numatoma apie {total} mm kritulių.",
    },
    "insight.rainBreak": {
      title: "Lietus aprims apie {time}",
      body: "Lietus turėtų aprimti apie {time}. Per artimiausias 24 valandas dar numatoma apie {total} mm kritulių.",
    },
    "insight.consensus.high": {
      title: "Patikima prognozė",
      body: "Orų modeliai dėl temperatūros labai sutaria (skirtumas iki {spread} °C), todėl šiandienos prognozė gana patikima.",
    },
    "insight.consensus.medium": {
      title: "Vidutiniškai patikima prognozė",
      body: "Modelių temperatūros prognozės skiriasi maždaug {spread} °C – tai vidutinis prognozės neapibrėžtumas.",
    },
    "insight.consensus.low": {
      title: "Mažiau patikima prognozė",
      body: "Modeliai dėl temperatūros nesutaria (skirtumas maždaug {spread} °C), todėl šiandienos prognozė mažiau patikima nei įprastai.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Šilčiau nei vakar",
      body: "Šiandien turėtų būti maždaug {delta} °C šilčiau nei vakar.",
    },
    "insight.vsYesterdayCooler": {
      title: "Vėsiau nei vakar",
      body: "Šiandien turėtų būti maždaug {delta} °C vėsiau nei vakar.",
    },
    "insight.tempAnomalyAbove": {
      title: "Šilčiau nei įprasta šiuo metų laiku",
      body: "Prognozuojama aukščiausia temperatūra {temp} °C yra maždaug {delta} °C aukštesnė už daugiametį {period} vidurkį.",
    },
    "insight.tempAnomalyBelow": {
      title: "Vėsiau nei įprasta šiuo metų laiku",
      body: "Prognozuojama aukščiausia temperatūra {temp} °C yra maždaug {delta} °C žemesnė už daugiametį {period} vidurkį.",
    },
    "insight.percentileWarm": {
      title: "Tarp šilčiausių dienų šiuo metų laiku",
      body: "Pagal numatomą aukščiausią temperatūrą ši diena patenka į {top}\u00a0% šilčiausių panašių dienų apie {period}, užfiksuotų nuo {since} metų.",
    },
    "insight.percentileCold": {
      title: "Tarp vėsiausių dienų šiuo metų laiku",
      body: "Pagal numatomą aukščiausią temperatūrą ši diena patenka į {bottom}\u00a0% vėsiausių panašių dienų apie {period}, užfiksuotų nuo {since} metų.",
    },
  },
  fa: {
    "insight.section": {
      title: "نکته‌های برجستهٔ هوای امروز",
      body: "نکته‌های برجستهٔ داده‌محور برای این مکان، برگرفته از اجرای کنونی مدل پیش‌بینی.",
    },
    "insight.feelsWarmer": {
      title: "گرم‌تر از دمای واقعی حس می‌شود",
      body: "دمای محسوس حدود {delta} °C بالاتر از دمای هواست — نزدیک به {feels} °C به‌جای {temp} °C.",
    },
    "insight.feelsColder": {
      title: "سردتر از دمای واقعی حس می‌شود",
      body: "دمای محسوس حدود {delta} °C پایین‌تر از دمای هواست — نزدیک به {feels} °C به‌جای {temp} °C.",
    },
    "insight.driestWindow": {
      title: "خشک‌ترین بازهٔ روز",
      body: "خشک‌ترین بازه برای حضور در فضای باز تقریباً از ساعت {start} تا {end} است و احتمال باران در آن کم است.",
    },
    "insight.dryAllDay": {
      title: "خشک در سراسر روز",
      body: "در ساعات روز باران قابل‌توجهی پیش‌بینی نمی‌شود — مناسب برای برنامه‌های فضای باز.",
    },
    "insight.windPeak": {
      title: "اوج وزش باد حوالی ساعت {time}",
      body: "شدیدترین تندبادها حوالی ساعت {time} پیش‌بینی می‌شوند و ممکن است سرعتشان به حدود {gust} km/h برسد.",
    },
    "insight.warmNight": {
      title: "شب حاره‌ای",
      body: "دما در طول شب تنها تا حدود {min} °C پایین می‌آید — شبی حاره‌ای که ممکن است خوابیدن را دشوار کند.",
    },
    "insight.coldNight": {
      title: "یخبندان شدید در شب",
      body: "دما در طول شب تا حدود {min} °C پایین می‌آید — یخبندان شدید محتمل است.",
    },
    "insight.rainOnset": {
      title: "آغاز باران حوالی ساعت {time}",
      body: "فعلاً هوا خشک می‌ماند؛ از حدود ساعت {time} بارش باران محتمل می‌شود (احتمال {prob}%). در 24 ساعت آینده حدود {total} mm باران پیش‌بینی می‌شود.",
    },
    "insight.rainBreak": {
      title: "باران حوالی ساعت {time} فروکش می‌کند",
      body: "انتظار می‌رود باران از حدود ساعت {time} فروکش کند. با این حال، در 24 ساعت آینده هنوز حدود {total} mm باران پیش‌بینی می‌شود.",
    },
    "insight.consensus.high": {
      title: "پیش‌بینی قابل‌اعتماد",
      body: "مدل‌های پیش‌بینی دربارهٔ دما توافق زیادی دارند (اختلاف حداکثر {spread} °C)، بنابراین پیش‌بینی امروز نسبتاً قابل‌اعتماد است.",
    },
    "insight.consensus.medium": {
      title: "پیش‌بینی با اطمینان متوسط",
      body: "مدل‌ها دربارهٔ دما حدود {spread} °C با هم اختلاف دارند — عدم قطعیت پیش‌بینی در حد متوسط است.",
    },
    "insight.consensus.low": {
      title: "پیش‌بینی نامطمئن",
      body: "مدل‌ها دربارهٔ دما حدود {spread} °C اختلاف نظر دارند، بنابراین پیش‌بینی امروز از حد معمول نامطمئن‌تر است.",
    },
    "insight.vsYesterdayWarmer": {
      title: "گرم‌تر از دیروز",
      body: "انتظار می‌رود امروز حدود {delta} °C گرم‌تر از دیروز باشد.",
    },
    "insight.vsYesterdayCooler": {
      title: "خنک‌تر از دیروز",
      body: "انتظار می‌رود امروز حدود {delta} °C خنک‌تر از دیروز باشد.",
    },
    "insight.tempAnomalyAbove": {
      title: "گرم‌تر از نرمال فصلی",
      body: "دمای بیشینهٔ پیش‌بینی‌شده {temp} °C است؛ یعنی حدود {delta} °C بالاتر از میانگین بلندمدت برای {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "خنک‌تر از نرمال فصلی",
      body: "دمای بیشینهٔ پیش‌بینی‌شده {temp} °C است؛ یعنی حدود {delta} °C پایین‌تر از میانگین بلندمدت برای {period}.",
    },
    "insight.percentileWarm": {
      title: "در میان گرم‌ترین روزهای این موقع از سال",
      body: "دمای بیشینهٔ مورد انتظار جزو {top}% گرم‌ترین روزهای مشابه در حوالی {period} از سال {since} تاکنون است.",
    },
    "insight.percentileCold": {
      title: "در میان خنک‌ترین روزهای این موقع از سال",
      body: "دمای بیشینهٔ مورد انتظار جزو {bottom}% خنک‌ترین روزهای مشابه در حوالی {period} از سال {since} تاکنون است.",
    },
  },
  ja: {
    "insight.section": {
      title: "今日の天気のポイント",
      body: "最新の予報計算のデータをもとに、この地点で注目すべき点をまとめています。",
    },
    "insight.feelsWarmer": {
      title: "体感温度が気温より高め",
      body: "気温は{temp} °Cですが、体感温度はそれより約{delta} °C高い{feels} °C前後です。",
    },
    "insight.feelsColder": {
      title: "体感温度が気温より低め",
      body: "気温は{temp} °Cですが、体感温度はそれより約{delta} °C低い{feels} °C前後です。",
    },
    "insight.driestWindow": {
      title: "日中で最も雨の心配が少ない時間帯",
      body: "屋外で過ごすのに最も雨の心配が少ないのは、おおむね{start}〜{end}の時間帯で、降水確率は低めです。",
    },
    "insight.dryAllDay": {
      title: "日中は雨の心配なし",
      body: "日中はまとまった雨の心配はない見込みで、屋外での予定に適しています。",
    },
    "insight.windPeak": {
      title: "風が最も強まるのは{time}頃",
      body: "{time}頃に最も強い風が吹く見込みで、最大瞬間風速は{gust} km/h前後に達する可能性があります。",
    },
    "insight.warmNight": {
      title: "夜も気温が20 °Cを下回らない",
      body: "夜間の気温は{min} °C前後までしか下がらない見込みです。20 °Cを下回らない夜は寝苦しくなることがあります。",
    },
    "insight.coldNight": {
      title: "夜間は厳しい冷え込み",
      body: "夜間は気温が{min} °C前後まで下がり、厳しい冷え込みとなる見込みです。",
    },
    "insight.rainOnset": {
      title: "{time}頃から雨の見込み",
      body: "しばらくは雨の心配はありませんが、{time}頃から雨の可能性が高まります（降水確率{prob}%）。今後24時間の降水量は{total} mm前後の見込みです。",
    },
    "insight.rainBreak": {
      title: "{time}頃に雨がやむ見込み",
      body: "雨は{time}頃にはやむ見込みですが、今後24時間の降水量は{total} mm前後と予想されます。",
    },
    "insight.consensus.high": {
      title: "信頼度の高い予報",
      body: "各予報モデルの気温の予測はよく一致しており（差は{spread} °C以内）、今日の予報の信頼性は比較的高くなっています。",
    },
    "insight.consensus.medium": {
      title: "信頼度が中程度の予報",
      body: "予報モデル間で気温の予測に約{spread} °Cの差があり、予報の不確実性は中程度です。",
    },
    "insight.consensus.low": {
      title: "信頼度の低い予報",
      body: "予報モデル間で気温の予測に約{spread} °Cの開きがあり、今日の予報は通常より不確実性が高くなっています。",
    },
    "insight.vsYesterdayWarmer": {
      title: "昨日より気温が高い",
      body: "今日は昨日より気温が約{delta} °C高くなる見込みです。",
    },
    "insight.vsYesterdayCooler": {
      title: "昨日より気温が低い",
      body: "今日は昨日より気温が約{delta} °C低くなる見込みです。",
    },
    "insight.tempAnomalyAbove": {
      title: "平年より気温が高い",
      body: "予想最高気温は{temp} °Cで、{period}の平年値を約{delta} °C上回っています。",
    },
    "insight.tempAnomalyBelow": {
      title: "平年より気温が低い",
      body: "予想最高気温は{temp} °Cで、{period}の平年値を約{delta} °C下回っています。",
    },
    "insight.percentileWarm": {
      title: "この時期としては有数の高温",
      body: "予想最高気温は、{since}年以降の同じ時期（{period}前後）の日の中で上位{top}%に入る高さです。",
    },
    "insight.percentileCold": {
      title: "この時期としては有数の低温",
      body: "予想最高気温は、{since}年以降の同じ時期（{period}前後）の日の中で下位{bottom}%に入る低さです。",
    },
  },
  zh: {
    "insight.section": {
      title: "今日天气要点",
      body: "根据最新一轮预报数据，提炼出该地天气中值得关注的要点。",
    },
    "insight.feelsWarmer": {
      title: "体感温度高于气温",
      body: "体感温度比气温高约{delta} °C：气温为{temp} °C，体感却在{feels} °C左右。",
    },
    "insight.feelsColder": {
      title: "体感温度低于气温",
      body: "体感温度比气温低约{delta} °C：气温为{temp} °C，体感却在{feels} °C左右。",
    },
    "insight.driestWindow": {
      title: "白天最不易下雨的时段",
      body: "白天最不易下雨、适合户外活动的时段大约在{start}至{end}，降水概率较低。",
    },
    "insight.dryAllDay": {
      title: "白天基本无雨",
      body: "预计白天没有明显降雨，适合安排户外活动。",
    },
    "insight.windPeak": {
      title: "{time}左右风力最大",
      body: "最强阵风预计出现在{time}前后，风速可能达到{gust} km/h左右。",
    },
    "insight.warmNight": {
      title: "夜间气温不低于20 °C",
      body: "夜间气温只会降到{min} °C左右，整夜不低于20 °C，可能影响睡眠。",
    },
    "insight.coldNight": {
      title: "夜间严寒",
      body: "夜间气温将降至{min} °C左右，很可能出现严寒天气。",
    },
    "insight.rainOnset": {
      title: "{time}左右开始有雨",
      body: "暂时不会下雨；{time}左右起降雨的可能性增大（降水概率{prob}%）。未来24小时预计累计降水量约{total} mm。",
    },
    "insight.rainBreak": {
      title: "{time}左右雨渐停",
      body: "降雨预计从{time}左右起逐渐停止。未来24小时累计降水量仍有约{total} mm。",
    },
    "insight.consensus.high": {
      title: "预报可信度高",
      body: "各预报模式对气温的预测高度一致（相差在{spread} °C以内），今日预报相对可靠。",
    },
    "insight.consensus.medium": {
      title: "预报可信度中等",
      body: "各预报模式对气温的预测相差约{spread} °C，预报存在中等程度的不确定性。",
    },
    "insight.consensus.low": {
      title: "预报可信度较低",
      body: "各预报模式对气温的预测存在约{spread} °C的分歧，今日预报的不确定性高于平常。",
    },
    "insight.vsYesterdayWarmer": {
      title: "气温高于昨天",
      body: "今天气温预计比昨天高约{delta} °C。",
    },
    "insight.vsYesterdayCooler": {
      title: "气温低于昨天",
      body: "今天气温预计比昨天低约{delta} °C。",
    },
    "insight.tempAnomalyAbove": {
      title: "气温高于常年同期",
      body: "预报最高气温为{temp} °C，较{period}的常年平均值偏高约{delta} °C。",
    },
    "insight.tempAnomalyBelow": {
      title: "气温低于常年同期",
      body: "预报最高气温为{temp} °C，较{period}的常年平均值偏低约{delta} °C。",
    },
    "insight.percentileWarm": {
      title: "属同期最暖之列",
      body: "与{since}年以来历年{period}前后的日子相比，预计最高气温位居最暖的前{top}%。",
    },
    "insight.percentileCold": {
      title: "属同期最冷之列",
      body: "与{since}年以来历年{period}前后的日子相比，预计最高气温位居最冷的前{bottom}%。",
    },
  },
  ko: {
    "insight.section": {
      title: "오늘 날씨에서 눈여겨볼 점",
      body: "최신 예보 데이터를 바탕으로 이 지역 날씨의 주요 특징을 정리했습니다.",
    },
    "insight.feelsWarmer": {
      title: "기온보다 높은 체감온도",
      body: "기온은 {temp} °C이지만 체감온도는 이보다 약 {delta} °C 높은 {feels} °C 안팎입니다.",
    },
    "insight.feelsColder": {
      title: "기온보다 낮은 체감온도",
      body: "기온은 {temp} °C이지만 체감온도는 이보다 약 {delta} °C 낮은 {feels} °C 안팎입니다.",
    },
    "insight.driestWindow": {
      title: "비 걱정이 가장 적은 낮 시간대",
      body: "야외 활동을 하기에 비 걱정이 가장 적은 시간대는 대략 {start}부터 {end}까지로, 강수확률이 낮습니다.",
    },
    "insight.dryAllDay": {
      title: "낮 동안 비 소식 없음",
      body: "낮 동안에는 뚜렷한 비가 예상되지 않아 야외 일정을 잡기에 좋습니다.",
    },
    "insight.windPeak": {
      title: "{time}경 가장 강한 바람",
      body: "가장 강한 돌풍은 {time}경에 예상되며, 순간풍속이 약 {gust} km/h에 이를 수 있습니다.",
    },
    "insight.warmNight": {
      title: "밤에도 기온 20 °C 이상",
      body: "밤사이 기온이 약 {min} °C까지만 내려가겠습니다. 기온이 20 °C 아래로 떨어지지 않는 밤에는 잠들기 어려울 수 있습니다.",
    },
    "insight.coldNight": {
      title: "밤사이 강추위",
      body: "밤사이 기온이 약 {min} °C까지 떨어져 강추위가 예상됩니다.",
    },
    "insight.rainOnset": {
      title: "{time}경부터 비",
      body: "당분간은 비가 오지 않겠지만 {time}경부터 비가 올 가능성이 높아지겠습니다(강수확률 {prob}%). 앞으로 24시간 동안 약 {total} mm의 비가 예상됩니다.",
    },
    "insight.rainBreak": {
      title: "{time}경부터 비 그칠 전망",
      body: "비는 {time}경부터 차차 그치겠습니다. 다만 앞으로 24시간 동안 약 {total} mm의 비가 예상됩니다.",
    },
    "insight.consensus.high": {
      title: "신뢰도가 높은 예보",
      body: "예보 모델들의 기온 예측이 잘 일치하고 있어(차이 {spread} °C 이내) 오늘 예보는 비교적 신뢰할 만합니다.",
    },
    "insight.consensus.medium": {
      title: "신뢰도가 보통인 예보",
      body: "예보 모델 간 기온 차이가 약 {spread} °C로, 예보의 불확실성이 중간 정도입니다.",
    },
    "insight.consensus.low": {
      title: "신뢰도가 낮은 예보",
      body: "예보 모델들의 기온 예측이 약 {spread} °C 차이로 엇갈리고 있어 오늘 예보는 평소보다 불확실성이 큽니다.",
    },
    "insight.vsYesterdayWarmer": {
      title: "어제보다 높은 기온",
      body: "오늘은 어제보다 기온이 약 {delta} °C 높겠습니다.",
    },
    "insight.vsYesterdayCooler": {
      title: "어제보다 낮은 기온",
      body: "오늘은 어제보다 기온이 약 {delta} °C 낮겠습니다.",
    },
    "insight.tempAnomalyAbove": {
      title: "평년보다 높은 기온",
      body: "예상 최고기온은 {temp} °C로 {period} 평년값보다 약 {delta} °C 높습니다.",
    },
    "insight.tempAnomalyBelow": {
      title: "평년보다 낮은 기온",
      body: "예상 최고기온은 {temp} °C로 {period} 평년값보다 약 {delta} °C 낮습니다.",
    },
    "insight.percentileWarm": {
      title: "이맘때로는 손꼽히는 고온",
      body: "예상 최고기온은 {since}년 이후 매년 {period} 전후의 날들 가운데 상위 {top}%에 드는 높은 수준입니다.",
    },
    "insight.percentileCold": {
      title: "이맘때로는 손꼽히는 저온",
      body: "예상 최고기온은 {since}년 이후 매년 {period} 전후의 날들 가운데 하위 {bottom}%에 드는 낮은 수준입니다.",
    },
  },
  vi: {
    "insight.section": {
      title: "Điểm đáng chú ý trong thời tiết hôm nay",
      body: "Các điểm nổi bật cho địa điểm này, được rút ra từ dữ liệu của bản dự báo mới nhất.",
    },
    "insight.feelsWarmer": {
      title: "Nhiệt độ cảm nhận cao hơn thực tế",
      body: "Nhiệt độ không khí là {temp} °C nhưng cảm giác như khoảng {feels} °C, cao hơn chừng {delta} °C.",
    },
    "insight.feelsColder": {
      title: "Nhiệt độ cảm nhận thấp hơn thực tế",
      body: "Nhiệt độ không khí là {temp} °C nhưng cảm giác như khoảng {feels} °C, thấp hơn chừng {delta} °C.",
    },
    "insight.driestWindow": {
      title: "Khung giờ ban ngày khô ráo nhất",
      body: "Khung giờ khô ráo nhất cho các hoạt động ngoài trời là khoảng từ {start} đến {end}, khi khả năng có mưa thấp.",
    },
    "insight.dryAllDay": {
      title: "Khô ráo suốt ban ngày",
      body: "Dự kiến ban ngày không có mưa đáng kể, thuận lợi cho các hoạt động ngoài trời.",
    },
    "insight.windPeak": {
      title: "Gió mạnh nhất vào khoảng {time}",
      body: "Gió giật mạnh nhất dự kiến vào khoảng {time}, có thể lên tới chừng {gust} km/h.",
    },
    "insight.warmNight": {
      title: "Nhiệt độ ban đêm không dưới 20 °C",
      body: "Về đêm, nhiệt độ chỉ hạ xuống khoảng {min} °C và không xuống dưới 20 °C, có thể gây khó ngủ.",
    },
    "insight.coldNight": {
      title: "Băng giá khắc nghiệt về đêm",
      body: "Nhiệt độ về đêm giảm xuống khoảng {min} °C, nhiều khả năng xảy ra băng giá khắc nghiệt.",
    },
    "insight.rainOnset": {
      title: "Có mưa từ khoảng {time}",
      body: "Trước mắt trời vẫn khô ráo; từ khoảng {time} nhiều khả năng sẽ có mưa (xác suất {prob}\u00a0%). Dự kiến lượng mưa khoảng {total} mm trong 24 giờ tới.",
    },
    "insight.rainBreak": {
      title: "Mưa ngớt từ khoảng {time}",
      body: "Mưa sẽ ngớt dần từ khoảng {time}. Dự kiến vẫn có khoảng {total} mm mưa trong 24 giờ tới.",
    },
    "insight.consensus.high": {
      title: "Dự báo có độ tin cậy cao",
      body: "Các mô hình dự báo cho kết quả nhiệt độ rất sát nhau (chênh lệch trong vòng {spread} °C), nên dự báo hôm nay tương đối đáng tin cậy.",
    },
    "insight.consensus.medium": {
      title: "Dự báo có độ tin cậy trung bình",
      body: "Các mô hình chênh lệch khoảng {spread} °C về nhiệt độ, tức là dự báo có mức độ không chắc chắn trung bình.",
    },
    "insight.consensus.low": {
      title: "Dự báo có độ tin cậy thấp",
      body: "Các mô hình lệch nhau khoảng {spread} °C về nhiệt độ, nên dự báo hôm nay kém chắc chắn hơn thường lệ.",
    },
    "insight.vsYesterdayWarmer": {
      title: "Nhiệt độ cao hơn hôm qua",
      body: "Hôm nay nhiệt độ dự kiến cao hơn hôm qua khoảng {delta} °C.",
    },
    "insight.vsYesterdayCooler": {
      title: "Nhiệt độ thấp hơn hôm qua",
      body: "Hôm nay nhiệt độ dự kiến thấp hơn hôm qua khoảng {delta} °C.",
    },
    "insight.tempAnomalyAbove": {
      title: "Nhiệt độ cao hơn trung bình nhiều năm",
      body: "Nhiệt độ cao nhất dự báo là {temp} °C, cao hơn khoảng {delta} °C so với trung bình nhiều năm của ngày {period}.",
    },
    "insight.tempAnomalyBelow": {
      title: "Nhiệt độ thấp hơn trung bình nhiều năm",
      body: "Nhiệt độ cao nhất dự báo là {temp} °C, thấp hơn khoảng {delta} °C so với trung bình nhiều năm của ngày {period}.",
    },
    "insight.percentileWarm": {
      title: "Nhiệt độ thuộc nhóm cao nhất cùng thời kỳ",
      body: "So với những ngày tương tự quanh ngày {period} kể từ năm {since}, nhiệt độ cao nhất dự kiến hôm nay thuộc nhóm {top}\u00a0% cao nhất.",
    },
    "insight.percentileCold": {
      title: "Nhiệt độ thuộc nhóm thấp nhất cùng thời kỳ",
      body: "So với những ngày tương tự quanh ngày {period} kể từ năm {since}, nhiệt độ cao nhất dự kiến hôm nay thuộc nhóm {bottom}\u00a0% thấp nhất.",
    },
  },
};

const CLOCK = /^\d{2}:\d{2}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// French writes the first of the month as an ordinal — "1er avril" — where Intl writes "1 avril".
const FIRST_OF_MONTH: Record<string, string> = { fr: "1er" };

/** One value in the page language — the three shapes are listed in the header. */
function localize(v: string | number, tag: string): string {
  // `+ 0` folds a negative zero (Math.round(-0.4)) into 0; Intl would print "-0".
  if (typeof v === "number") return Number.isFinite(v) ? fmtNum(v + 0, tag, { maximumFractionDigits: 1 }) : "";
  if (CLOCK.test(v)) return fmtClock(`2000-01-01T${v}`, tag) || v;
  if (DAY.test(v)) {
    // Pinned to UTC like fmtZoned, so the calendar day never shifts with the server's zone —
    // but through the cached factory, since this runs on every city render.
    const [y, m, d] = v.split("-").map(Number);
    const first = d === 1 ? FIRST_OF_MONTH[tag.slice(0, 2)] : undefined;
    return dtf(tag, { day: "numeric", month: "long", timeZone: "UTC" })
      .formatToParts(new Date(Date.UTC(y, m - 1, d)))
      .map((p) => (first && p.type === "day" ? first : p.value))
      .join("");
  }
  return v;
}

// Spanish, Catalan and Portuguese set an article in front of a clock time, and it agrees with
// the HOUR: "las 14:00" but "la 01:00", "das 14:00" but "da 01:00". The template cannot know
// the hour, so the one singular hour is put right after substitution.
const ONE_OCLOCK: Record<string, [RegExp, string][]> = {
  es: [[/(^|\s)las (01:\d\d)/g, "$1la $2"]],
  ca: [[/(^|\s)les (01:\d\d)/g, "$1la $2"]],
  pt: [[/(^|\s)das (01:\d\d)/g, "$1da $2"], [/(^|\s)às (01:\d\d)/g, "$1à $2"]],
};

// Only ASCII spaces are collapsed: the no-break space in front of "%" must survive.
const sub = (t: string, v: Record<string, string>, lang: string) =>
  (ONE_OCLOCK[lang] ?? []).reduce(
    (s, [re, to]) => s.replace(re, to),
    t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "").replace(/ {2,}/g, " ").trim(),
  );

/** Resolve a messageKey + values into localized { title, body }. A language without copy
 *  gets the English text with English number formatting; an unknown key returns null
 *  (never throws). */
export function insightCopy(
  lang: string,
  messageKey: string,
  values: Record<string, string | number>,
): InsightCopy | null {
  const own = BUNDLES[lang]?.[messageKey];
  const entry = own ?? BUNDLES.en[messageKey];
  if (!entry) return null;
  const at = own ? lang : "en";
  // The site's English is British, and so is a date in its prose: "15 July", not the en-US
  // "July 15" that the bare "en" of BCP47 gives (that tag also feeds hreflang, so it stays).
  // Digits and the 24-hour clock come out the same either way.
  const tag = at === "en" ? "en-GB" : BCP47[at as PageLang] ?? BCP47.en;
  const v: Record<string, string> = {};
  for (const [k, x] of Object.entries(values)) v[k] = localize(x, tag);
  return { title: sub(entry.title, v, at), body: sub(entry.body, v, at) };
}

/** Languages with native insight copy. */
export const INSIGHT_NATIVE_LANGS = Object.keys(BUNDLES);

/** Every message key, read off the English reference bundle. */
export const INSIGHT_MESSAGE_KEYS = Object.keys(BUNDLES.en);
