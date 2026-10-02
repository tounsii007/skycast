// Deutsche Fassung des Lesehilfe-Blocks der Index-Hubs (components/seo/HubGuide).
//
// Befund vom 02.10.2026, gegen die Produktion gemessen (v1.36.8, ausgeliefertes HTML, Huelle
// abgezogen): die lokalisierten Zwillinge verloren die Haelfte ihres Inhalts, weil dieser Block
// nur auf den `(en)`-Routen stand und hartes Englisch war.
//
//     /air-quality   747 Woerter  ->  /de/air-quality   412  (55 %)
//     /pollen        668          ->  /de/pollen        354  (53 %)
//     /climate       661          ->  /de/climate       344  (52 %)
//
// Namentlich fehlten auf /de/air-quality vier Abschnitte: „How to read the air quality index“,
// „European Air Quality Index bands“, „The pollutants that drive the index“ und „Data & method“.
//
// EIGENE DATEI, nicht in die Komponente: das hier ist Fliesstext, der je Sprache einmal
// geschrieben und von einem zweiten Leser geprueft wird — nicht Code, der sich aus der Vorlage
// ableiten laesst. Weitere Sprachen kommen als eigene Dateien daneben; die Komponente kennt nur
// die Tabelle und das Tor.
//
// TYPOGRAFIE: deutsche Anfuehrungszeichen „…“ und der Gedankenstrich als Halbgeviert mit
// Leerzeichen ( – ), nicht der englische Geviertstrich. Beides prueft lib/seo/typography.guard.
import type { GuideContent, HubView } from "@/components/seo/hub-guide-content";

export const HUB_GUIDE_DE: Record<HubView, GuideContent> = {
  "air-quality": {
    heading: "Den Luftqualitätsindex lesen",
    lead: [
      "Die Luftqualität wird im Europäischen Luftqualitätsindex (EAQI) angegeben, einer sechsstufigen Skala, die sich am jeweils schlechtesten Schadstoff eines Ortes bemisst. Eine Stadt kann bei den Feinstaubwerten in der Stufe „gut“ liegen und an einem heißen Nachmittag trotzdem durch bodennahes Ozon auf „mäßig“ rutschen – die angezeigte Stufe nennt also immer den Schadstoff, der gerade den Ausschlag gibt.",
      "Die Ortsseiten zeigen darüber hinaus den Verlauf der letzten 24 Stunden und den Tageshöchstwert je Schadstoff. Damit ist erkennbar, ob die Luft sich gerade bessert oder verschlechtert, statt nur eine Momentaufnahme zu liefern.",
    ],
    scaleTitle: "Die Stufen des Europäischen Luftqualitätsindex",
    bands: [
      { label: "Gut", range: "0–20", note: "Beste Luftqualität; keine Vorsichtsmaßnahmen nötig." },
      { label: "Ausreichend", range: "20–40", note: "Für die Allgemeinbevölkerung unbedenklich." },
      { label: "Mäßig", range: "40–60", note: "Besonders empfindliche Menschen sollten längere Anstrengung im Freien einschränken." },
      { label: "Schlecht", range: "60–80", note: "Empfindliche Gruppen (Asthma, Herz- oder Lungenerkrankungen) sollten sich im Freien weniger anstrengen." },
      { label: "Sehr schlecht", range: "80–100", note: "Auch Gesunde können Beschwerden bemerken; empfindliche Gruppen bleiben besser drinnen." },
      { label: "Äußerst schlecht", range: "ab 100", note: "Gesundheitswarnung; Aktivität im Freien vermeiden." },
    ],
    termsTitle: "Die Schadstoffe hinter dem Index",
    terms: [
      { term: "PM2,5", def: "Feinstaub unter 2,5 µm – der gesundheitlich wichtigste Schadstoff, klein genug, um tief in die Lunge und in den Blutkreislauf zu gelangen." },
      { term: "PM10", def: "Gröberer Staub bis 10 µm: Straßenstaub, Reifenabrieb, Pollenbruchstücke." },
      { term: "O₃ (Ozon)", def: "Bodennahes Ozon, das sich unter Sonneneinstrahlung bildet – es erreicht an warmen, klaren Nachmittagen seine Höchstwerte." },
      { term: "NO₂ (Stickstoffdioxid)", def: "Stammt vor allem aus Verkehr und Verbrennung und ist der Leitwert für Belastung an innerstädtischen Straßen." },
      { term: "SO₂ (Schwefeldioxid)", def: "Entsteht beim Verbrennen fossiler Brennstoffe; relevant in der Nähe von Industrie und Schifffahrt." },
    ],
    sourceTitle: "Daten und Verfahren",
    source: "Die Werte stammen aus der globalen Vorhersage des Copernicus Atmosphere Monitoring Service (CAMS) über Open-Meteo und werden stündlich aktualisiert. Die angezeigte Stufe ist die Standardskala der Europäischen Umweltagentur; je Ort lässt sich zusätzlich der US-amerikanische AQI abrufen.",
  },
  pollen: {
    heading: "Die Pollenvorhersage lesen",
    lead: [
      "Die Pollenbelastung wird nach Allergen getrennt ausgewiesen, denn welche Jahreszeit jemandem zu schaffen macht, hängt davon ab, worauf er reagiert. Baumpollen (Erle, Birke, Olive) bestimmen das Spätwinter- und Frühjahrshalbjahr, Gräser übernehmen bis in den Hochsommer, Kräuter wie Beifuß und Ambrosia reichen bis in den Herbst – „starker Pollenflug“ im April und im August meint also selten denselben Auslöser.",
      "Jede Ortsseite zeigt einen Vier-Tage-Ausblick mit dem Höchstwert je Allergen. So lässt sich um genau die Pollenart herum planen, auf die man reagiert, statt sich an einer einzigen Sammelzahl zu orientieren.",
    ],
    scaleTitle: "Typischer Pollenkalender der Nordhalbkugel",
    bands: [
      { label: "Erle", range: "Jan–Apr", note: "Früheste Baumpollen; reicht noch in den Winter hinein." },
      { label: "Birke", range: "Mär–Mai", note: "Eine der allergenreichsten Baumpollenarten Europas." },
      { label: "Gräser", range: "Mai–Aug", note: "Der verbreitetste Auslöser; Höhepunkt im Frühsommer." },
      { label: "Olive", range: "Apr–Jun", note: "Mittelmeerraum; hohe Belastung rund um die Blüte." },
      { label: "Beifuß", range: "Jul–Sep", note: "Kräuterpollen des Spätsommers." },
      { label: "Ambrosia", range: "Aug–Okt", note: "Stark allergen; der Wind trägt die Pollen über weite Strecken." },
    ],
    termsTitle: "Die Belastungsstufen lesen",
    terms: [
      { term: "Körner je m³", def: "Pollen werden in Körnern je Kubikmeter Luft gemessen; daraus bildet die App je Allergen die Stufen gering, mäßig, hoch und sehr hoch." },
      { term: "Höchstwert statt Mittel", def: "Der Tageswert ist der Höchstwert des Tages – die schlimmste Stunde –, nicht der Tagesdurchschnitt. Er zeigt also, wie belastend der Tag im ungünstigsten Moment wird." },
      { term: "Einfluss des Wetters", def: "Trockene, warme und windige Tage treiben die Werte nach oben; anhaltender Regen wäscht die Pollen aus der Luft und verschafft vorübergehend Ruhe." },
    ],
    sourceTitle: "Abdeckung und Quelle",
    source: "Die Pollendaten stammen aus dem europäischen CAMS-Modell über Open-Meteo. Es deckt Europa und den Mittelmeerraum ab, etwa von 30 bis 72° Nord und von 25° West bis 45° Ost. Für Orte außerhalb dieses Gebiets – etwa die Kanarischen Inseln oder Amerika – liegen keine Pollendaten vor; für sie wird auch keine Pollenseite veröffentlicht.",
  },
  climate: {
    heading: "Klimamittelwerte lesen",
    lead: [
      "Das Klima ist das langfristige Muster hinter dem Wetter einzelner Tage. Diese Seiten fassen ein Jahrzehnt der ERA5-Reanalyse zu Monatsmitteln, Rekordwerten und der Zahl bemerkenswerter Tage zusammen. Sie beantworten damit die Frage, wie ein Ort in einem bestimmten Monat üblicherweise ist – und das kann eine Wettervorhersage Wochen oder Monate im Voraus nicht leisten.",
      "Weil für jede Stadt dieselbe Grundlage gerechnet wird, sind die Monatswerte zwischen Zielen unmittelbar vergleichbar. Genau das macht sie für die Planung einer Reise oder eines Umzugs brauchbar.",
    ],
    scaleTitle: "Was die einzelnen Klimawerte bedeuten",
    bands: [
      { label: "Monatsmittel", range: "je Monat", note: "Die mittlere Temperatur und Niederschlagsmenge dieses Monats über den gesamten Bezugszeitraum." },
      { label: "Rekordwert", range: "Jahrzehnt", note: "Der heißeste, kälteste und nasseste Tag sowie die wärmste Nacht im Zeitfenster der Reanalyse." },
      { label: "Heiße Tage", range: "ab 30 °C", note: "Zahl der Tage, die mindestens 30 °C erreichen – ein Maß für die Sommerhitze." },
      { label: "Frosttage", range: "unter 0 °C", note: "Tage, die unter den Gefrierpunkt fallen – ein Maß für die Winterkälte." },
      { label: "Tropennächte", range: "ab 20 °C", note: "Nächte, die nicht unter 20 °C abkühlen; sie stehen für schwül-drückende Hitze." },
    ],
    termsTitle: "Die wichtigsten Begriffe",
    terms: [
      { term: "Mittelwert und Normalwert", def: "Ein Normalwert ist ein Mittel über einen festen, mehrjährigen Bezugszeitraum. Ein einzelnes warmes oder kaltes Jahr verzerrt ihn deshalb nicht." },
      { term: "Reanalyse", def: "ERA5 verbindet historische Messungen mit einem physikalischen Modell und rekonstruiert daraus eine durchgehende Stundenreihe für die ganze Erde – auch für Orte ohne Wetterstation." },
      { term: "Erwärmungstrend", def: "Die Veränderung der Jahresmitteltemperatur über den Bezugszeitraum. Sie steht dabei, damit nicht nur der Mittelwert sichtbar ist, sondern auch die Richtung." },
    ],
    sourceTitle: "Daten und Verfahren",
    source: "Die Mittelwerte stammen aus der ERA5-Reanalyse des EZMW. Für das Wetter der jüngsten Vergangenheit sind die Rückblick-Seiten je Ort zuständig, und was auf einer Reise zu erwarten ist, zeigen die Seiten zur besten Reisezeit, die jeden Monat nach Annehmlichkeit bewerten.",
  },
  "flood-risk": {
    heading: "Die Hochwasseransicht lesen",
    lead: [
      "Die Hochwassergefahr leitet sich hier aus dem simulierten Abfluss ab – der Wassermenge, die je Sekunde an einem Punkt vorbeiläuft, gemessen in Kubikmetern je Sekunde (m³/s). Jede Ortsseite greift auf das nächstgelegene modellierte Flussbett zu, liest dessen aktuellen Abfluss und vergleicht ihn mit der jahrzehntelangen Geschichte desselben Flusses. Daraus ergibt sich, ob er gerade wenig, normal oder viel Wasser führt.",
      "Die Gefahrenstufe ist der ehrliche Teil daran: sie hält einen plausiblen Abfluss der nächsten Zeit – die obere Grenze des Ensembles über den kommenden Monat – gegen die geschätzten zwei-, fünf- und zwanzigjährlichen Hochwasserstände. Ein Fluss, der im Sommer wenig Wasser führt, steht deshalb auf „gering“, obwohl seine Sieben-Monats-Spanne immer einen wasserreichen Winterausläufer enthält. Das ist Modellauskunft zur frühen Einordnung – amtliche Warnungen, getrennt ausgewiesen, haben immer Vorrang.",
    ],
    scaleTitle: "Wie die Hochwasserstufe zustande kommt",
    bands: [
      { label: "Gering", range: "unter dem 2-jährlichen Hochwasser", note: "Der Abfluss liegt im üblichen Bereich; im kommenden Monat kein Hochwassersignal." },
      { label: "Erhöht", range: "ab dem 2-jährlichen Hochwasser", note: "Ein plausibler Abfluss der nächsten Zeit erreicht das zweijährliche Niveau – beobachtenswert." },
      { label: "Hoch", range: "ab dem 5-jährlichen Hochwasser", note: "Das Ensemble erreicht binnen eines Monats das fünfjährliche Niveau; amtliche Warnungen aufmerksam verfolgen." },
      { label: "Sehr hoch", range: "ab dem 20-jährlichen Hochwasser", note: "Das Ensemble erreicht das zwanzigjährliche Niveau; amtlichen Warnungen und den Hinweisen des Katastrophenschutzes folgen." },
    ],
    termsTitle: "Die wichtigsten Begriffe",
    terms: [
      { term: "Abfluss", def: "Die Wassermenge, die je Sekunde an einem Punkt vorbeiläuft (m³/s). Sie steigt mit Regen und Schneeschmelze und fällt in Trockenperioden." },
      { term: "Wiederkehrintervall", def: "Ein „zweijährliches Hochwasser“ ist ein Abfluss, der im Mittel alle zwei Jahre einmal überschritten wird, geschätzt aus den Jahreshöchstwerten der Modellreihe. Das sind statistische Schätzungen, keine amtlichen Bemessungswerte." },
      { term: "Ensemble-Streuung", def: "Die GloFAS-Vorhersage aus 50 Läufen, dargestellt als Minimum-Maximum-Spanne und als Band zwischen dem 25. und 75. Perzentil um den Median. Sie weitet sich, je weiter die Vorhersage reicht." },
      { term: "Perzentil", def: "Wo der heutige Abfluss innerhalb der gesamten Verteilung dieses Flusses liegt; 100 % wäre der höchste je verzeichnete Wert." },
    ],
    sourceTitle: "Daten und Verfahren",
    source: "Der Abfluss wird vom Global Flood Awareness System (GloFAS) des Copernicus-Katastrophenschutzdienstes über Open-Meteo simuliert – eine Reanalyse ab den 1980er- und 1990er-Jahren mit einer Ensemble-Vorhersage über rund sieben Monate, täglich aktualisiert. Es ist keine amtliche Hochwasservorhersage und ersetzt die Warnungen der zuständigen nationalen Behörde nicht.",
  },
  "river-weather": {
    heading: "Die Flusswetter-Ansicht lesen",
    lead: [
      "Flusswetter beschreibt, wie viel Wasser der Fluss eines Ortes gerade führt und wie sich das zu seinem gewohnten Jahresgang verhält. Dahinter steckt dasselbe GloFAS-Modell wie bei der Hochwasseransicht, nur auf den Alltagsabfluss bezogen statt auf die Gefahr – nützlich für Paddler, Angler, Hydrologen und alle, die einen Fluss vor der Haustür im Blick behalten.",
      "Jede Ortsseite zeigt den aktuellen Abfluss gegen den jahreszeitlichen Normalwert, den Trend über 7, 30 und 90 Tage, die Ensemble-Vorhersage und einen Jahresgang Monat für Monat, aus dem sich ablesen lässt, wann dieser Fluss viel und wann er wenig Wasser führt.",
    ],
    scaleTitle: "Was die Abflusswerte aussagen",
    bands: [
      { label: "Weit unter dem Normalwert", range: "niedriges Perzentil", note: "Trockenheit; der Fluss führt für die Jahreszeit auffällig wenig Wasser." },
      { label: "Etwa im Normalbereich", range: "mittleres Perzentil", note: "Üblicher Abfluss für diesen Fluss zu dieser Jahreszeit." },
      { label: "Über dem Normalwert", range: "hohes Perzentil", note: "Angeschwollen durch Regen oder Schneeschmelze; der Fluss führt mehr Wasser als sonst." },
      { label: "Wasserreiche Jahreszeit", range: "jahreszeitlicher Höchststand", note: "Die Monate, in denen gerade dieser Fluss üblicherweise am meisten Wasser führt." },
    ],
    termsTitle: "Die wichtigsten Begriffe",
    terms: [
      { term: "Abfluss (m³/s)", def: "Die Wassermenge, die je Sekunde vorbeiläuft – das übliche Maß dafür, wie viel Wasser ein Fluss führt." },
      { term: "Jahreszeitlicher Normalwert", def: "Der mittlere Abfluss des laufenden Kalendermonats über die gesamte Messreihe. So wird „viel Wasser“ an der richtigen Jahreszeit gemessen." },
      { term: "Trend", def: "Die prozentuale Veränderung des Abflusses über die letzten 7, 30 und 90 Tage – ein steigender, fallender oder gleichbleibender Fluss." },
      { term: "Ensemble-Vorhersage", def: "Der Ausblick des GloFAS-Ensembles; die nahe Zukunft ist fein aufgelöst, und die Unsicherheit wächst mit der Vorhersagedauer." },
    ],
    sourceTitle: "Daten und Verfahren",
    source: "Der Abfluss wird vom GloFAS-Modell des Copernicus-Katastrophenschutzdienstes über Open-Meteo simuliert, weltweit nach demselben Verfahren und täglich aktualisiert. Es sind Modellwerte, keine Ablesungen an einem Pegel; amtliche Wasserstände nennt der zuständige hydrologische Dienst.",
  },
};
