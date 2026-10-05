// DEUTSCHE ORTSFAKTEN – die Datenschicht hinter dem deutschsprachigen Zusatzabsatz, den
// `de-city-copy.ts` auf JEDER Ansicht eines deutschen Ortes ausspielt.
//
// WARUM ES DIESE DATEI GIBT. Das Stadtporträt (city-desc-overrides) steht nur auf
// /weather/germany/<stadt>. Alle anderen Ansichten eines deutschen Ortes – Regenradar,
// Pollenflug, Luftqualität, UV-Index, Klima, Rückblick, Langfristtrend, Hitze, Wind, Solar … –
// tragen über die Ortsgrenze hinweg denselben Fließtext: den sonnengeometrischen Absatz
// (city-vertical-context), der sich allein aus der geografischen Breite ableitet. Zwei
// deutsche Städte liegen aber selten mehr als drei Breitengrade auseinander, und so stand auf
// /de/uv-index/germany/kiel praktisch derselbe Absatz wie auf .../munich.
//
// WAS HIER ANDERS IST. Jeder Eintrag nennt, was den deutschen Suchenden von Google hierher
// bringt und was auf der Seite selbst sonst nirgends steht: das Bundesland (die Entität, nach
// der im deutschen Markt mitgesucht wird), die naturräumliche Lage und zwei verschiedene
// Sätze darüber, WARUM das Wetter hier so ausfällt. Daraus baut `de-city-copy.ts` je Ansicht
// einen anderen Absatz – ortsgenau, ohne eine einzige Zahl, die beim nächsten Crawl anders
// aussieht.
//
// ── DREI REGELN FÜR DIE FELDER, und alle drei sind grammatisch begründet ──────────────────
//
// 1. KEIN FELD ENTHÄLT DEN STADTNAMEN. Der Name kommt lokalisiert aus dem Aufrufer und wird
//    nie gebeugt. Stünde er hier, hätte eine Vorlage zwei Namen im selben Satz.
//
// 2. `lage` IST EINE PRÄPOSITIONALPHRASE, klein beginnend, ohne Punkt. Sie muss hinter
//    „{name} liegt …“ ebenso tragen wie hinter „… die Lage …“. Darum nie mit einem Verb
//    anfangen und nie mit einem Nebensatz enden.
//
// 3. `praegung` UND `zweitens` SIND VOLLSTÄNDIGE HAUPTSÄTZE, klein beginnend, ohne
//    Schlusspunkt, mit eigenem Subjekt und eigenem Verb. Das ist der Punkt, an dem die
//    Schwesterdatei city-desc-overrides einmal teuer gelernt hat: ein Prädikat, das an einem
//    blanken Platzhalter hängt, kongruiert mit einem Geschlecht, das die Vorlage nicht kennen
//    kann. Hier kann das nicht passieren, weil jeder Satz sein Subjekt MITBRINGT – die
//    Vorlage stellt ihn hinter einen Doppelpunkt oder ein Semikolon und konjugiert nichts.
//
// Zwei Felder statt einem, weil derselbe Ort auf bis zu fünfzehn Ansichten erscheint: die
// Vorlagen wechseln zwischen `praegung` und `zweitens`, sodass ein Leser, der von der
// Regenradar- auf die Pollenseite derselben Stadt wechselt, nicht denselben Satz wiederfindet.
//
// TYPOGRAFIE: deutscher Halbgeviertstrich mit Leerzeichen ( – ), nie der Geviertstrich;
// deutsche Anführungszeichen „…“. lib/seo/typography.guard prüft beides über diese Datei mit.
//
// FAKTENSTAND: Bundesland, Fluss, Naturraum und die beschriebenen Wettermechanismen sind
// nachschlagbare, über Jahre stabile Tatsachen. Bewusst NICHT aufgenommen: Einwohnerzahlen,
// Höhenangaben, Messrekorde und Rangbehauptungen („die wärmste Stadt“) – sie veralten, sind
// je nach Bezugszeitraum verschieden und wären genau die Klasse Aussage, die eine Charge im
// Nachhinein teuer macht.

/** Die drei Felder, die eine deutsche Stadt für den Zusatzabsatz mitbringt. */
export interface DeStadtFakten {
  /** Bundesland, ausgeschrieben – die Entität, die im deutschen Markt mitgesucht wird. */
  land: string;
  /** Präpositionalphrase ohne Stadtname, klein beginnend, ohne Punkt. */
  lage: string;
  /** Vollständiger Hauptsatz ohne Stadtname, klein beginnend, ohne Punkt. */
  praegung: string;
  /** Zweiter Hauptsatz, anderer Aspekt – damit Ansichten sich nicht wiederholen. */
  zweitens: string;
}

/** Schlüssel ist der kanonische DB-Slug OHNE Länderpräfix, wie ihn city-desc-overrides
 *  hinter „de/“ führt (also „munich“, nicht „muenchen“). */
export const DE_STADT_FAKTEN: Record<string, DeStadtFakten> = {
  aachen: {
    land: "Nordrhein-Westfalen",
    lage: "im Dreiländereck am Nordrand der Eifel, im äußersten Westen Deutschlands",
    praegung: "die Westlage am Eifelrand fängt die atlantischen Fronten als Erstes ab, weshalb hier mehr Niederschlag fällt als in der Kölner Bucht nebenan",
    zweitens: "die Winter bleiben mild und nass, längere Frostperioden sind die Ausnahme",
  },
  aalen: {
    land: "Baden-Württemberg",
    lage: "im Kochertal am Nordrand der Schwäbischen Alb",
    praegung: "der Albtrauf im Süden hebt die Luft an, sodass Schauer und Gewitter sich über den Höhen verstärken, bevor sie das Tal erreichen",
    zweitens: "im Winter sammelt sich kalte Luft im Talgrund, während die Albhochfläche darüber in der Sonne liegen kann",
  },
  achern: {
    land: "Baden-Württemberg",
    lage: "am Fuß des Nordschwarzwalds in der Ortenau, wo die Acher die Berge verlässt",
    praegung: "der Oberrheingraben staut hier die Wärme, und die Reben an den unteren Hängen reifen früher als fast überall sonst im Land",
    zweitens: "nach Osten steigt der Schwarzwald rasch an, und mit jedem Höhenmeter nimmt der Regen zu, den die Ebene davor nicht abbekommt",
  },
  achim: {
    land: "Niedersachsen",
    lage: "an der Weser zwischen Bremen und Verden",
    praegung: "zwischen Geest und Marsch wechselt der Boden auf kurzer Strecke, und mit ihm, wie schnell er nach Regen abtrocknet",
    zweitens: "Weserhochwasser ist hier ein Thema des Winterhalbjahrs, wenn Dauerregen das Einzugsgebiet im Bergland füllt",
  },
  ahaus: {
    land: "Nordrhein-Westfalen",
    lage: "im westlichen Münsterland nahe der niederländischen Grenze",
    praegung: "zwischen dem Teutoburger Wald im Osten und der Nordsee im Westen liegt nichts, was die heranziehende Luft aufhält",
    zweitens: "die sandigen Böden trocknen nach Regen schnell ab und heizen sich im Sommer entsprechend rasch auf",
  },
  ahlen: {
    land: "Nordrhein-Westfalen",
    lage: "an der Werse in der Westfälischen Bucht, südöstlich von Münster",
    praegung: "die Bucht öffnet sich nach Westen und nimmt den atlantischen Regen als eine der ersten Landschaften Westfalens auf",
    zweitens: "im Sommer reichen Gewitter vom Sauerland bis hierher, verlieren auf dem Weg über das flache Land aber an Kraft",
  },
  ahrensburg: {
    land: "Schleswig-Holstein",
    lage: "auf der Geest nordöstlich von Hamburg",
    praegung: "sandiger Geestboden und feuchte Niederungen liegen dicht beieinander und reagieren verschieden schnell auf denselben Regen",
    zweitens: "im Winter entscheidet die Windrichtung, ob milde Nordseeluft oder trockene Kälte aus dem Osten den Tag bestimmt",
  },
  albstadt: {
    land: "Baden-Württemberg",
    lage: "hoch auf der Schwäbischen Alb zwischen Eyach und Schmiecha",
    praegung: "die Hochfläche der Alb liegt deutlich über dem Vorland, und das macht den Winter hier länger und kälter als wenige Kilometer weiter unten",
    zweitens: "der Kalkstein nimmt das Wasser auf, sodass die Hochfläche trotz ordentlicher Niederschläge an der Oberfläche trocken wirkt",
  },
  alsdorf: {
    land: "Nordrhein-Westfalen",
    lage: "im Aachener Revier zwischen Wurm und Jülicher Börde",
    praegung: "der Eifelrand im Süden nimmt der Westluft schon einen Teil der Feuchtigkeit, bevor sie die Börde erreicht",
    zweitens: "die Halden des früheren Steinkohlebergbaus überragen eine sonst flache Landschaft und sind an windigen Tagen deutlich rauer",
  },
  altenburg: {
    land: "Thüringen",
    lage: "im Altenburger Land zwischen Thüringer Becken und Leipziger Tieflandsbucht",
    praegung: "zwei Regenschatten überlagern sich hier, der des Harzes und der des Thüringer Waldes, und zusammen ergeben sie eine der trockensten Ecken Mitteldeutschlands",
    zweitens: "der fruchtbare Lössboden der Gegend lebt von genau diesem Umstand: viel Sonne, wenig Niederschlag, lange Vegetationszeit",
  },
  amberg: {
    land: "Bayern",
    lage: "an der Vils in der Oberpfalz, zwischen Fränkischer Alb und Oberpfälzer Wald",
    praegung: "die Oberpfalz liegt zwischen zwei Mittelgebirgen und bekommt von beiden Seiten weniger Regen ab als deren Luvhänge",
    zweitens: "im Winter sinkt die Kaltluft in das Vilstal, sodass Frost dort früher einsetzt und länger bleibt als auf den Höhen",
  },
  andernach: {
    land: "Rheinland-Pfalz",
    lage: "am Rhein am Übergang vom Neuwieder Becken zum Mittelrheintal",
    praegung: "hier verengt sich das Tal, und der Wind beschleunigt spürbar, wenn er von Nordwesten in den Durchbruch gedrückt wird",
    zweitens: "die geschützte Beckenlage flussaufwärts ist mild genug für Wein, während es im engen Tal flussabwärts rauer zugeht",
  },
  "annaberg-buchholz": {
    land: "Sachsen",
    lage: "hoch im Erzgebirge über dem Tal der Sehma",
    praegung: "die Höhenlage im Erzgebirge bringt lange, schneesichere Winter, wie sie im sächsischen Tiefland unbekannt sind",
    zweitens: "bei Nordweststau regnet und schneit es hier tagelang, während das Egertal auf der böhmischen Seite im Trockenen liegt",
  },
  ansbach: {
    land: "Bayern",
    lage: "an der Fränkischen Rezat im mittelfränkischen Hügelland",
    praegung: "das Becken liegt im Windschatten der Frankenhöhe und bekommt weniger Niederschlag als die Höhenzüge ringsum",
    zweitens: "an klaren Nächten sammelt sich im Rezattal die Kaltluft, und Spätfröste reichen bis weit in den Mai",
  },
  apolda: {
    land: "Thüringen",
    lage: "im Ilmtal am Ostrand des Thüringer Beckens",
    praegung: "das Thüringer Becken liegt im doppelten Regenschatten und gehört zu den trockensten Landschaften Deutschlands",
    zweitens: "im Winter hält sich über dem Becken tagelang Hochnebel, während die Höhen ringsum in der Sonne liegen",
  },
  arnsberg: {
    land: "Nordrhein-Westfalen",
    lage: "in einer engen Schleife der Ruhr mitten im Sauerland",
    praegung: "das Sauerland hebt die feuchte Westluft an, und an seinen Höhen fällt ein Vielfaches dessen, was unten im Ruhrgebiet ankommt",
    zweitens: "der Arnsberger Wald ringsum hält die Feuchtigkeit, und auf den Höhen liegt der Schnee Wochen länger als im Tal",
  },
  arnstadt: {
    land: "Thüringen",
    lage: "an der Gera am Südrand des Thüringer Beckens, vor dem Thüringer Wald",
    praegung: "hier endet das trockene Becken und der Anstieg zum Thüringer Wald beginnt, und auf diesen wenigen Kilometern verdoppelt sich der Niederschlag beinahe",
    zweitens: "bei Südwestwind kommt die Luft als warmer Fallwind vom Gebirge herunter und macht die Stadt auffällig mild",
  },
  aschaffenburg: {
    land: "Bayern",
    lage: "am Main vor dem Spessart, am östlichen Rand des Rhein-Main-Beckens",
    praegung: "der Spessart nimmt der Westströmung Feuchtigkeit, sodass das Maintal im Windschatten vergleichsweise trocken und warm bleibt",
    zweitens: "im Sommer zählt die Gegend zu den wärmsten Bayerns, im Winter steht im Tal zäher Nebel",
  },
  aschersleben: {
    land: "Sachsen-Anhalt",
    lage: "an der Eine im nördlichen Harzvorland",
    praegung: "der Harz liegt genau im Westen und fängt die atlantische Feuchtigkeit ab, bevor sie das Vorland erreicht",
    zweitens: "was hier als Wind ankommt, ist oft schon über das Gebirge gestiegen und entsprechend trocken und warm",
  },
  attendorn: {
    land: "Nordrhein-Westfalen",
    lage: "im Biggetal mitten im Sauerland",
    praegung: "das Sauerland zwingt die feuchte Westluft nach oben, und die Gegend zählt zu den niederschlagsreichsten Nordrhein-Westfalens",
    zweitens: "der Biggesee im Tal speichert Wärme und verzögert im Herbst die Abkühlung der Luft über dem Wasser",
  },
  augsburg: {
    land: "Bayern",
    lage: "im Alpenvorland am Zusammenfluss von Lech und Wertach",
    praegung: "die Nähe der Alpen bringt im Sommer häufige Wärmegewitter, die von Süden heranziehen",
    zweitens: "föhnige Südlagen räumen den Himmel frei und lassen die Alpenkette am Horizont scharf hervortreten",
  },
  aurich: {
    land: "Niedersachsen",
    lage: "mitten in Ostfriesland zwischen Nordseeküste und Geestrücken",
    praegung: "die offene Küstenlandschaft kennt keinen Windschatten, und der Wind gehört hier zu jedem Tag des Jahres",
    zweitens: "die Nordsee hält die Winter so mild, dass länger liegender Schnee die Ausnahme bleibt",
  },
  backnang: {
    land: "Baden-Württemberg",
    lage: "an der Murr im schwäbischen Hügelland nordöstlich von Stuttgart",
    praegung: "das Murrtal liegt im Lee des Schwarzwalds, und der Niederschlag fällt deutlich geringer aus als an dessen Westhang",
    zweitens: "in den Talsohlen sammelt sich an klaren Nächten die Kaltluft, während die Weinberge an den Hängen darüber frostfrei bleiben",
  },
  "bad-harzburg": {
    land: "Niedersachsen",
    lage: "am Nordrand des Harzes, wo die Radau aus dem Gebirge tritt",
    praegung: "der Harz steigt unmittelbar südlich steil an, und an dieser Kante regnet sich die Westluft mit voller Wucht ab",
    zweitens: "bei Südlage kommt der Wind als warmer, trockener Fallwind vom Gebirge herunter und lässt die Temperatur rasch steigen",
  },
  "bad-hersfeld": {
    land: "Hessen",
    lage: "im Fuldatal zwischen Knüllgebirge und Rhön",
    praegung: "die umliegenden Mittelgebirge schirmen das Tal ab, sodass der Wind meist schwach bleibt und sich nachts Kaltluft am Talgrund sammelt",
    zweitens: "auf den Höhen ringsum fällt im Winter deutlich mehr Schnee als in der Stadt selbst",
  },
  "bad-homburg-vor-der-hohe": {
    land: "Hessen",
    lage: "am Südhang des Taunus über dem Rhein-Main-Becken",
    praegung: "der Taunus schirmt den Hang nach Norden ab, und die nach Süden geneigte Lage sammelt die Sonne des Beckens darunter",
    zweitens: "wenige Kilometer bergauf im Taunus fällt deutlich mehr Niederschlag, und der Schnee bleibt dort Wochen länger liegen",
  },
  "bad-honnef": {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein am Fuß des Siebengebirges",
    praegung: "das Siebengebirge im Rücken und der Strom davor ergeben eine windgeschützte Lage, in der sogar Mandeln und Feigen durch den Winter kommen",
    zweitens: "über dem Rhein bildet sich an ruhigen Herbstmorgen Nebel, der sich zwischen den Bergkuppen lange hält",
  },
  "bad-kreuznach": {
    land: "Rheinland-Pfalz",
    lage: "an der Nahe kurz vor deren Mündung in den Rhein",
    praegung: "das Nahetal liegt im Regenschatten von Hunsrück und Soonwald und zählt zu den trockensten und wärmsten Gegenden Deutschlands",
    zweitens: "die geringe Niederschlagsmenge und die vielen Sonnenstunden sind der Grund, warum an diesen Hängen seit Jahrhunderten Wein wächst",
  },
  "bad-mergentheim": {
    land: "Baden-Württemberg",
    lage: "im Taubertal im Nordosten Baden-Württembergs",
    praegung: "das Taubertal ist eine geschützte Furche zwischen Hochflächen, und darin bleibt es wärmer und trockener als auf den Ebenen darüber",
    zweitens: "an klaren Nächten fließt Kaltluft von den Hochflächen in das Tal, sodass der Frost im Talgrund früher einsetzt",
  },
  "bad-nauheim": {
    land: "Hessen",
    lage: "in der Wetterau am Fuß des Taunus",
    praegung: "die Wetterau ist eine breite, fruchtbare Senke zwischen Taunus und Vogelsberg, in der sich die Wärme des Rhein-Main-Beckens nach Norden fortsetzt",
    zweitens: "die beiden Mittelgebirge nehmen der Westluft einen Teil des Regens, sodass die Senke selbst vergleichsweise trocken bleibt",
  },
  "bad-neuenahr-ahrweiler": {
    land: "Rheinland-Pfalz",
    lage: "im engen Ahrtal zwischen den Höhen der Eifel",
    praegung: "das enge, nach Süden geöffnete Tal sammelt die Sonne und ist warm genug für den nördlichsten Rotweinanbau Deutschlands",
    zweitens: "dieselbe Enge wird bei Starkregen zum Risiko: was auf den Eifelhöhen fällt, sammelt sich im Talgrund",
  },
  "bad-oeynhausen": {
    land: "Nordrhein-Westfalen",
    lage: "an der Weser vor der Porta Westfalica",
    praegung: "im Durchbruch der Porta beschleunigt der Wind, und die Luft strömt zwischen Wiehengebirge und Wesergebirge wie durch ein Tor",
    zweitens: "nördlich davon beginnt die Norddeutsche Tiefebene, südlich steigen die Höhen an – zwei Wetterlandschaften auf wenigen Kilometern",
  },
  "bad-oldesloe": {
    land: "Schleswig-Holstein",
    lage: "an der Trave zwischen Hamburg und Lübeck",
    praegung: "zwischen Nordsee und Ostsee liegt der Ort fast in der Mitte, und beide Meere greifen abwechselnd nach dem Wetter",
    zweitens: "in der Traveniederung steht an klaren Herbstmorgen lange Nebel, während die Geest ringsum früher aufklart",
  },
  "bad-salzuflen": {
    land: "Nordrhein-Westfalen",
    lage: "an der Salze im Lipper Bergland, vor dem Teutoburger Wald",
    praegung: "der Teutoburger Wald im Norden nimmt der Westluft beim Aufsteigen die Feuchtigkeit und schirmt zugleich gegen kalte Nordwinde ab",
    zweitens: "in der geschützten Senke bleibt der Wind schwach genug, dass die Kurgärten auch im Winter mild liegen",
  },
  "bad-soden-am-taunus": {
    land: "Hessen",
    lage: "am Südhang des Taunus, dicht am Rhein-Main-Becken",
    praegung: "die Hanglage über dem Becken verbindet dessen Wärme mit dem Windschutz des Gebirges im Rücken",
    zweitens: "bei austauscharmem Hochdruckwetter staut sich im Becken darunter der Dunst, während es am Hang schon klarer ist",
  },
  "bad-vilbel": {
    land: "Hessen",
    lage: "an der Nidda am Übergang vom Rhein-Main-Becken zur Wetterau",
    praegung: "das Niddatal leitet die warme Luft des Beckens nach Norden, und die Wetterau profitiert davon bis weit ins Hinterland",
    zweitens: "im Tal selbst sammelt sich an klaren Nächten Kaltluft, sodass Frost dort früher einsetzt als an den Hängen",
  },
  "bad-zwischenahn": {
    land: "Niedersachsen",
    lage: "am Zwischenahner Meer im Ammerland, westlich von Oldenburg",
    praegung: "der flache See erwärmt sich im Sommer schnell und gibt die Wärme ebenso schnell wieder ab, ohne den Winter nennenswert zu mildern",
    zweitens: "die Nähe der Nordsee hält die Jahreszeiten gedämpft, und Regen fällt in jedem Monat",
  },
  "baden-baden": {
    land: "Baden-Württemberg",
    lage: "am Westrand des Nordschwarzwalds über der Oberrheinebene",
    praegung: "die geschützte Hanglage am Oberrheingraben gehört zu den mildesten Lagen Deutschlands, und der Frühling setzt hier früher ein als fast überall sonst im Land",
    zweitens: "steigt feuchte Westluft an den Schwarzwaldhängen auf, fällt wenige Kilometer östlich ein Vielfaches an Regen",
  },
  baesweiler: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Aachen und der niederländischen Grenze auf der Jülicher Börde",
    praegung: "die Börde liegt im Lee der Eifel und ist eine der trockeneren Landschaften Nordrhein-Westfalens",
    zweitens: "über der offenen Ackerebene weht es kräftig, weil zwischen hier und der Nordsee kein Höhenzug mehr liegt",
  },
  balingen: {
    land: "Baden-Württemberg",
    lage: "an der Eyach am Fuß des Albtraufs",
    praegung: "der Albtrauf steigt östlich steil an und zwingt die Luft nach oben, sodass Schauer sich über der Kante verstärken",
    zweitens: "im Eyachtal staut sich an klaren Nächten die Kaltluft, die von der Albhochfläche herunterfließt",
  },
  bamberg: {
    land: "Bayern",
    lage: "an der Regnitz im Obermaintal, zwischen Steigerwald und Fränkischer Schweiz",
    praegung: "das Becken liegt im Regenschatten des Steigerwalds und zählt zu den trockeneren Ecken Frankens",
    zweitens: "im Flusstal hält sich der Nebel nach klaren Herbstnächten lange, während die Höhen ringsum früher aufklaren",
  },
  baunatal: {
    land: "Hessen",
    lage: "südwestlich von Kassel am Südrand des Habichtswalds",
    praegung: "der bewaldete Habichtswald im Norden hebt die Westluft an und nimmt ihr einen Teil der Feuchtigkeit, ehe sie die Senke erreicht",
    zweitens: "nachts rutscht die kalte Luft von den Waldhöhen in das Tal der Bauna, während es oben milder bleibt",
  },
  bautzen: {
    land: "Sachsen",
    lage: "über der Spree in der Oberlausitz",
    praegung: "die Oberlausitz liegt weit im Osten, und das kontinentale Wetter setzt sich hier mit kalten Wintern und warmen, trockenen Sommern durch",
    zweitens: "das Lausitzer Bergland im Süden fängt bei Südwestlagen einen Teil des Regens ab, bevor er die Stadt erreicht",
  },
  bayreuth: {
    land: "Bayern",
    lage: "am Roten Main zwischen Fränkischer Schweiz und Fichtelgebirge",
    praegung: "das Fichtelgebirge im Nordosten macht die Winter kälter und schneesicherer als im übrigen Franken",
    zweitens: "im Sommer ziehen Gewitter bevorzugt von den Höhenzügen her auf die Stadt zu",
  },
  beckum: {
    land: "Nordrhein-Westfalen",
    lage: "auf der Beckumer Höhe am Südrand der Westfälischen Bucht",
    praegung: "der Höhenrücken hebt die Luft gerade so weit an, dass über ihm mehr Regen fällt als in der Bucht davor",
    zweitens: "der Kalkstein im Untergrund hat die Gegend geprägt, und auf den offenen Höhen weht es spürbar frischer als unten",
  },
  bedburg: {
    land: "Nordrhein-Westfalen",
    lage: "an der Erft im Rheinischen Revier westlich von Köln",
    praegung: "die Niederrheinische Bucht liegt geschützt zwischen Eifel und Bergischem Land und bleibt entsprechend mild",
    zweitens: "über der Erft und den Seen des früheren Tagebaus steht im Herbst häufig Nebel",
  },
  bensheim: {
    land: "Hessen",
    lage: "an der Bergstraße am Westhang des Odenwalds",
    praegung: "die Bergstraße liegt im Windschatten des Odenwalds und ist so mild, dass die Obstblüte hier Wochen vor dem Bundesdurchschnitt beginnt",
    zweitens: "wenige Kilometer östlich im Odenwald fällt deutlich mehr Niederschlag, und der Frühling kommt dort merklich später",
  },
  bergheim: {
    land: "Nordrhein-Westfalen",
    lage: "an der Erft im Rheinischen Revier, mitten in der Niederrheinischen Bucht",
    praegung: "die Bucht liegt nach Süden geschützt und zählt zu den wärmsten und trockensten Landstrichen im Rheinland",
    zweitens: "über der offenen Börde weht es kräftig, weil kein Höhenzug zwischen hier und der Nordsee liegt",
  },
  "bergisch-gladbach": {
    land: "Nordrhein-Westfalen",
    lage: "am Westrand des Bergischen Landes östlich von Köln",
    praegung: "schon der leichte Anstieg ins Bergische Land genügt, damit hier mehr Regen fällt als in der Kölner Bucht wenige Kilometer weiter westlich",
    zweitens: "strenger Frost ist selten, dafür reihen sich im Winter graue, feuchte Tage aneinander",
  },
  bergkamen: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe am Nordostrand des Ruhrgebiets",
    praegung: "die Lippeniederung ist flach und nach Westen offen, sodass Regen und Wind das ganze Jahr über ungehindert ankommen",
    zweitens: "nach Süden steigt das Land zum Haarstrang an, und was hier ein Schauer war, wird dort oft zu längerem Regen",
  },
  berlin: {
    land: "Berlin",
    lage: "an der Spree in der Norddeutschen Tiefebene, zwischen Seen und Kiefernwäldern",
    praegung: "hier treffen atlantische und kontinentale Luft aufeinander, weshalb das Wetter zwischen mildem Westwetter und trockenem Ostwetter hin- und herspringt",
    zweitens: "die Stadt ist trockener als der Westen Deutschlands, und die bebaute Fläche hält die Sommernächte spürbar wärmer als das Umland",
  },
  bernau: {
    land: "Brandenburg",
    lage: "am Rand des Barnim nordöstlich von Berlin",
    praegung: "der Barnim ist eine flache Hochfläche, auf der sich in klaren Nächten die Kaltluft sammelt und Frost früher einsetzt als in der Stadt",
    zweitens: "das kontinentale Brandenburg bekommt wenig Regen, und trockene Hochdruckphasen halten sich oft über Wochen",
  },
  bernburg: {
    land: "Sachsen-Anhalt",
    lage: "an der Saale im Magdeburger Börderaum",
    praegung: "die Börde liegt tief im Regenschatten des Harzes und gehört zu den trockensten Gegenden Deutschlands",
    zweitens: "im Saaletal sammelt sich an klaren Nächten Kaltluft, und über dem Fluss steht im Herbst lange Nebel",
  },
  "biberach-an-der-riss": {
    land: "Baden-Württemberg",
    lage: "im Rißtal in Oberschwaben, zwischen Donau und Bodensee",
    praegung: "das oberschwäbische Hügelland bekommt reichlich Niederschlag, weil die Alpen im Süden die feuchte Südwestluft anheben",
    zweitens: "im Winter liegt häufig Schnee, und bei Föhnlagen gibt der Himmel den Blick bis zur Alpenkette frei",
  },
  bielefeld: {
    land: "Nordrhein-Westfalen",
    lage: "am Fuß des Teutoburger Waldes in Ostwestfalen",
    praegung: "der Höhenzug zwingt die feuchte Westluft nach oben, sodass über der Stadt mehr Regen fällt als in der Ebene davor",
    zweitens: "am Bielefelder Pass beschleunigt der Wind spürbar, wenn er den Kamm durchquert",
  },
  "bietigheim-bissingen": {
    land: "Baden-Württemberg",
    lage: "am Zusammenfluss von Enz und Metter nördlich von Stuttgart",
    praegung: "das Enztal liegt im Lee des Schwarzwalds und zählt zu den niederschlagsärmeren Ecken Württembergs",
    zweitens: "die nach Süden geneigten Weinhänge über dem Fluss halten die Wärme bis in den Herbst, wo der Talgrund schon auskühlt",
  },
  "bingen-am-rhein": {
    land: "Rheinland-Pfalz",
    lage: "an der Nahemündung, wo der Rhein in das enge Mittelrheintal einbiegt",
    praegung: "am Binger Loch verengt sich das Tal abrupt, und der Wind gewinnt dort spürbar an Kraft",
    zweitens: "die nach Süden gewandten Schieferhänge speichern die Tageswärme und geben sie nachts an die Reben zurück",
  },
  "bitterfeld-wolfen": {
    land: "Sachsen-Anhalt",
    lage: "zwischen Mulde und Fuhne im mitteldeutschen Industrierevier",
    praegung: "zwischen Harz und Fläming fällt so wenig Regen wie fast nirgends in Deutschland, und die Sommer werden entsprechend heiß",
    zweitens: "die Tagebauseen der Umgebung dämpfen die Temperaturausschläge und lassen im Herbst über dem Wasser Nebel aufsteigen",
  },
  "blankenfelde-mahlow": {
    land: "Brandenburg",
    lage: "am Südrand Berlins auf dem flachen Teltow",
    praegung: "der Teltow ist eine offene Hochfläche ohne Windschutz, auf der die Nacht schneller auskühlt als in der Stadt nebenan",
    zweitens: "Brandenburg bekommt wenig Regen, und trockene Hochdruckphasen halten sich hier oft über Wochen",
  },
  boblingen: {
    land: "Baden-Württemberg",
    lage: "auf den Gäuflächen zwischen Schönbuch und Schwarzwaldrand",
    praegung: "die Hochfläche liegt rund zweihundert Meter über dem Neckartal, und Wind wie Kälte erreichen sie als Erste",
    zweitens: "der Schönbuch im Osten hält die Feuchtigkeit, während die offenen Gäuflächen rascher abtrocknen",
  },
  bocholt: {
    land: "Nordrhein-Westfalen",
    lage: "an der Bocholter Aa im westlichen Münsterland, dicht an der niederländischen Grenze",
    praegung: "zwischen hier und der niederländischen Küste liegt keine einzige Erhebung, und das Wetter kommt entsprechend unverbraucht an",
    zweitens: "die Aa und ihre Auen halten die Feuchtigkeit, und über ihnen steht im Herbst schon früh am Abend der Nebel",
  },
  bochum: {
    land: "Nordrhein-Westfalen",
    lage: "mitten im Ruhrgebiet auf der welligen Hochfläche zwischen Ruhr und Emscher",
    praegung: "die dichte Bebauung des Reviers speichert Wärme, sodass die Nächte milder ausfallen als im offenen Umland",
    zweitens: "der Niederschlag kommt fast immer mit westlichen Winden, und die Winter bleiben mild und nass",
  },
  bonn: {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein am Südende der Kölner Bucht, vor dem Siebengebirge",
    praegung: "die geschützte Lage in der Bucht zählt zu den mildesten Deutschlands, und der Weinbau reicht bis an die Stadtgrenze heran",
    zweitens: "im Herbst steht über dem Strom häufig zäher Nebel, bis die Sonne ihn mittags auflöst",
  },
  borken: {
    land: "Nordrhein-Westfalen",
    lage: "im westlichen Münsterland nahe der niederländischen Grenze",
    praegung: "die Ebene öffnet sich nach Nordwesten zur Nordsee, und ein Sturmtief verliert auf dem Weg hierher kaum an Kraft",
    zweitens: "die Winter bleiben mild und nass; eine geschlossene Schneedecke hält selten länger als ein paar Tage",
  },
  bottrop: {
    land: "Nordrhein-Westfalen",
    lage: "am Nordrand des Ruhrgebiets vor dem Niederrheinischen Tiefland",
    praegung: "die offene Ebene im Norden lässt den Westwind ungebremst heran, und Sturmtiefs treffen hier mit voller Kraft ein",
    zweitens: "die Winter sind mild und regnerisch, geschlossene Schneedecken halten selten lange",
  },
  bramsche: {
    land: "Niedersachsen",
    lage: "an der Hase nördlich des Wiehengebirges",
    praegung: "das Wiehengebirge im Süden nimmt der Westluft beim Aufsteigen Feuchtigkeit ab, sodass es nördlich davon trockener bleibt",
    zweitens: "im Hasetal halten sich Bodenfrost und Nebel länger als auf dem Geestrücken darüber",
  },
  "brandenburg-an-der-havel": {
    land: "Brandenburg",
    lage: "an der Havel zwischen Seen im Herzen des Havellands",
    praegung: "das Binnenland östlich der Elbe bekommt weniger Regen als der Westen, und trockene Hochdruckphasen halten sich oft über Wochen",
    zweitens: "die Seen dämpfen die Temperaturschwankungen und lassen im Herbst Nebel über dem Wasser stehen",
  },
  braunschweig: {
    land: "Niedersachsen",
    lage: "an der Oker im Flachland zwischen Harz und Lüneburger Heide",
    praegung: "der Harz im Süden nimmt der Westströmung Feuchtigkeit, sodass die Stadt im Regenschatten vergleichsweise trocken liegt",
    zweitens: "die offene Börde lässt im Winter kontinentale Kaltluft aus dem Osten ungehindert heran",
  },
  bremen: {
    land: "Bremen",
    lage: "an der Weser im norddeutschen Flachland, gut sechzig Kilometer vor der Nordsee",
    praegung: "die Weser trägt die Nordseeluft bis in die Stadt, und mit ihr kommt ein Wetter, das selten extrem und selten beständig ist",
    zweitens: "an der Weser zieht im Herbst und Winter häufig Nebel auf, wenn milde Luft über kühleres Wasser streicht",
  },
  bremerhaven: {
    land: "Bremen",
    lage: "an der Wesermündung unmittelbar an der Nordsee",
    praegung: "das Meer vor der Haustür hält die Winter mild und die Sommer kühl, und der Wind fehlt hier fast nie",
    zweitens: "auflandiger Nordwest bringt die Seeluft ungefiltert in die Stadt und lässt die Temperatur binnen Stunden umschlagen",
  },
  bretten: {
    land: "Baden-Württemberg",
    lage: "im Kraichgau zwischen Schwarzwald und Odenwald",
    praegung: "der Kraichgau ist eine sanfte Hügellandschaft zwischen zwei Mittelgebirgen und liegt im Windschatten beider",
    zweitens: "der tiefgründige Lössboden und die milde Lage ergeben eine der längsten Vegetationszeiten Südwestdeutschlands",
  },
  brilon: {
    land: "Nordrhein-Westfalen",
    lage: "auf der Briloner Hochfläche im Hochsauerland",
    praegung: "die Hochfläche liegt deutlich über dem Umland, und der Winter dauert hier spürbar länger als in den Tälern",
    zweitens: "bei Nordweststau fällt auf den Höhen tagelang Schnee, während es in der Soester Börde darunter nur regnet",
  },
  bruchsal: {
    land: "Baden-Württemberg",
    lage: "am Ostrand der Oberrheinebene, wo der Kraichgau beginnt",
    praegung: "die Rheinebene staut die Wärme, und der Übergang zum Kraichgau bleibt mild genug für Obst- und Weinbau",
    zweitens: "bei austauscharmem Hochdruck im Winter hält sich über der Ebene tagelang Hochnebel",
  },
  bruhl: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Köln und Bonn am Fuß der bewaldeten Ville",
    praegung: "die Kölner Bucht liegt nach Süden geschützt und gehört zu den mildesten Landstrichen Deutschlands",
    zweitens: "die Ville ist der einzige Höhenzug zwischen Rhein und Erft, und über ihr fällt etwas mehr Regen als in der Niederung",
  },
  "buchholz-in-der-nordheide": {
    land: "Niedersachsen",
    lage: "am Nordrand der Lüneburger Heide südlich von Hamburg",
    praegung: "die sandigen Heideböden speichern wenig Wasser und erwärmen sich im Sommer schneller als die Marschen an der Elbe",
    zweitens: "die Höhen der Nordheide fangen von der Westluft etwas mehr Regen ab als das Flachland ringsum",
  },
  budingen: {
    land: "Hessen",
    lage: "im Tal der Seemenbach am Westrand des Vogelsbergs",
    praegung: "der Vogelsberg im Osten ist das größte Vulkanmassiv Mitteleuropas und nimmt der Westluft nach dem Aufsteigen den Regen",
    zweitens: "im Winter trennt oft nur ein kurzer Anstieg die regennasse Stadt von den verschneiten Basalthöhen darüber",
  },
  buhl: {
    land: "Baden-Württemberg",
    lage: "am Westfuß des Nordschwarzwalds in der Ortenau",
    praegung: "die Hanglage über der Rheinebene verbindet deren gestaute Wärme mit dem Windschutz des Gebirges im Rücken",
    zweitens: "an Sommernachmittagen bauen sich über dem Schwarzwaldrand Gewitter auf, die anschließend in die Ebene ziehen",
  },
  buren: {
    land: "Nordrhein-Westfalen",
    lage: "an der Alme auf der Paderborner Hochfläche",
    praegung: "die offene Hochfläche liegt dem Westwind frei ausgesetzt, weshalb die Gegend dicht mit Windrädern besetzt ist",
    zweitens: "der Kalkstein schluckt das Wasser, sodass die Hochfläche nach Regen rasch wieder trocken wirkt",
  },
  "burg-bei-magdeburg": {
    land: "Sachsen-Anhalt",
    lage: "östlich der Elbe am Rand der Magdeburger Börde",
    praegung: "die Börde liegt tief im Regenschatten des Harzes und zählt zu den trockensten Gegenden Deutschlands",
    zweitens: "über der offenen Ackerebene weht es kräftig, und im Sommer steht die Hitze dort ungebremst",
  },
  burgdorf: {
    land: "Niedersachsen",
    lage: "nordöstlich von Hannover im flachen Land zwischen Aue und Fuhse",
    praegung: "die norddeutsche Ebene mischt hier maritimes und kontinentales Wetter, ohne dass sich eines dauerhaft durchsetzt",
    zweitens: "über den feuchten Niederungen der Fuhse steht im Herbst häufig Nebel, während die Geest früher aufklart",
  },
  butzbach: {
    land: "Hessen",
    lage: "in der Wetterau am Osthang des Taunus",
    praegung: "am Osthang des Taunus beginnt der Anstieg, und schon die ersten Höhenmeter kosten die Luft einen Teil ihrer Wärme",
    zweitens: "unten in der Wetterau bleibt es trockener und wärmer als oben auf den bewaldeten Kuppen, und der Unterschied ist an einem Tag spürbar",
  },
  buxtehude: {
    land: "Niedersachsen",
    lage: "an der Este am Rand des Alten Landes, südwestlich von Hamburg",
    praegung: "das Alte Land ist Marschland am Elbufer, und die Nähe des Stroms hält die Spätfröste in Grenzen, von denen der Obstbau lebt",
    zweitens: "bei auflandigem Nordwest drückt die Nordsee das Wasser die Elbe hinauf, und die Deiche werden zum Thema",
  },
  calw: {
    land: "Baden-Württemberg",
    lage: "im engen Nagoldtal mitten im Nordschwarzwald",
    praegung: "die Talsohle liegt zwischen bewaldeten Hängen, die den Wind fernhalten und die Sonne erst spät hereinlassen",
    zweitens: "auf den Höhen ringsum fällt ein Vielfaches an Niederschlag, und der Schnee hält dort Wochen länger als unten",
  },
  "castrop-rauxel": {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Emscher und Rhein-Herne-Kanal mitten im östlichen Ruhrgebiet",
    praegung: "die Wasserläufe und Kanäle liegen alle auf gleicher Höhe, und ohne Relief entscheidet allein die Zugrichtung, wo ein Schauer niedergeht",
    zweitens: "zwischen den Halden und der Bebauung bleibt die Wärme länger stehen als über den Feldern im Norden",
  },
  celle: {
    land: "Niedersachsen",
    lage: "an der Aller am Südrand der Lüneburger Heide",
    praegung: "die sandigen Heideböden erwärmen sich rasch, sodass Sommertage hier heißer werden als in der Umgebung und die Nächte stärker abkühlen",
    zweitens: "im Allertal sammelt sich bei klarem Himmel Kaltluft, und Spätfröste reichen bis in den Mai",
  },
  chemnitz: {
    land: "Sachsen",
    lage: "am Nordfuß des Erzgebirges im sächsischen Hügelland",
    praegung: "das Erzgebirge im Süden staut die Wolken, und bei Nordwestlagen fällt an seinem Fuß kräftiger Steigungsregen",
    zweitens: "die Höhenlage macht die Winter kälter und schneereicher als in den sächsischen Flusstälern",
  },
  cloppenburg: {
    land: "Niedersachsen",
    lage: "auf der Geest im südlichen Oldenburger Münsterland",
    praegung: "die flache Geest zwischen Hunte und Ems liegt offen zur Nordsee, und das Wetter wechselt entsprechend rasch",
    zweitens: "die sandigen Böden lassen Regen schnell versickern, sodass Trockenperioden im Sommer früh spürbar werden",
  },
  coburg: {
    land: "Bayern",
    lage: "an der Itz am Südrand des Thüringer Waldes",
    praegung: "der Thüringer Wald im Norden schirmt die Stadt gegen kalte Nordwestwinde ab und nimmt der Luft zugleich einen Teil ihrer Feuchtigkeit",
    zweitens: "im Itztal sammelt sich in klaren Nächten Kaltluft, sodass der Frost früher einsetzt als auf den Höhen",
  },
  coesfeld: {
    land: "Nordrhein-Westfalen",
    lage: "an der Berkel im westlichen Münsterland, vor den Baumbergen",
    praegung: "die Baumberge im Osten sind die einzige nennenswerte Erhebung des Münsterlands und fangen von der Westluft etwas Regen ab",
    zweitens: "vor ihnen liegt die Ebene offen, und Sturmtiefs vom Atlantik erreichen sie ohne Abschwächung",
  },
  coswig: {
    land: "Sachsen",
    lage: "an der Elbe zwischen Dresden und Meißen",
    praegung: "das Elbtal ist hier eine geschützte Furche mit kontinentalem Einschlag und weniger Regen als der Westen Deutschlands",
    zweitens: "die nach Süden geneigten Hänge über dem Strom sind warm genug für den Weinbau, der das Tal seit Jahrhunderten prägt",
  },
  cottbus: {
    land: "Brandenburg",
    lage: "an der Spree in der Niederlausitz",
    praegung: "die Lausitz gehört zu den trockensten und sonnenreichsten Gegenden Deutschlands, und kontinentale Ostlagen setzen sich hier besonders deutlich durch",
    zweitens: "die Sommer werden heiß, und die sandigen Böden trocknen dabei rasch aus",
  },
  crailsheim: {
    land: "Baden-Württemberg",
    lage: "an der Jagst im hohenlohischen Hügelland",
    praegung: "das Hohenloher Land liegt im Lee des Schwarzwalds und bekommt deutlich weniger Regen als dessen Westhang",
    zweitens: "im Jagsttal steht die kalte Luft an klaren Morgen lange im Grund, während die Hochflächen längst in der Sonne liegen",
  },
  cuxhaven: {
    land: "Niedersachsen",
    lage: "an der Elbmündung, wo der Strom in die Nordsee übergeht",
    praegung: "hier beginnt die offene See, und Wind gehört an diesem Küstenabschnitt zu beinahe jedem Tag des Jahres",
    zweitens: "das Meer hält die Winter mild und die Sommer kühl; die höchsten Temperaturen fallen regelmäßig schwächer aus als im Binnenland",
  },
  dachau: {
    land: "Bayern",
    lage: "an der Amper am Nordrand der Münchner Schotterebene",
    praegung: "die Alpen im Süden sind nah genug, dass Staulagen bis hierher reichen und im Sommer Gewitter aus dem Voralpenland heranziehen",
    zweitens: "das Dachauer Moos im Osten ist eine Niederung, in der sich nachts die kalte Luft sammelt und der Frost früher einsetzt",
  },
  darmstadt: {
    land: "Hessen",
    lage: "am Westrand des Odenwalds, wo die Bergstraße in die Rheinebene übergeht",
    praegung: "die Bergstraße liegt im Windschatten des Odenwalds und zählt zu den wärmsten Landstrichen Deutschlands",
    zweitens: "der Frühling beginnt hier früh, die Obstblüte liegt regelmäßig Wochen vor dem Bundesdurchschnitt",
  },
  datteln: {
    land: "Nordrhein-Westfalen",
    lage: "am Dattelner Meer, wo vier Kanäle am Nordrand des Ruhrgebiets zusammentreffen",
    praegung: "die flache Lippeniederung setzt dem Westwind nichts entgegen, und Regen fällt in jedem Monat",
    zweitens: "nach Norden geht die Industrielandschaft in das offene Münsterland über, das nachts spürbar stärker auskühlt",
  },
  deggendorf: {
    land: "Bayern",
    lage: "an der Donau am Fuß des Bayerischen Waldes",
    praegung: "der Bayerische Wald steigt unmittelbar nördlich an und staut die Wolken, sodass an seinem Fuß mehr Regen fällt als im Donautal flussabwärts",
    zweitens: "bei Hochwasser im Alpenraum steigt die Donau hier mit Verzögerung an, weil das Wasser erst von weit her anrollt",
  },
  delbruck: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Senne und Lippeniederung westlich von Paderborn",
    praegung: "die Senne ist eine sandige Heidelandschaft, deren Boden sich im Sommer rasch erwärmt und nachts ebenso schnell auskühlt",
    zweitens: "nach Osten steigt das Land zur Egge an, und dort fällt aus derselben Luft deutlich mehr Niederschlag",
  },
  delitzsch: {
    land: "Sachsen",
    lage: "in der Leipziger Tieflandsbucht nördlich von Leipzig",
    praegung: "die Bucht liegt im Regenschatten des Harzes und gehört zu den trockensten Landschaften Deutschlands",
    zweitens: "auf der offenen Ebene kann der Wind über weite Strecken Anlauf nehmen, und kontinentale Ostlagen setzen sich leicht durch",
  },
  delmenhorst: {
    land: "Niedersachsen",
    lage: "an der Delme zwischen Geest und Marsch, westlich von Bremen",
    praegung: "zwischen Nordsee und Weser liegt nichts, was den Wind bremst, und das Wetter wechselt entsprechend rasch",
    zweitens: "auf den feuchten Wiesen der Marsch steht an Herbstmorgen Nebel, während die sandige Geest daneben früher abtrocknet",
  },
  dessau: {
    land: "Sachsen-Anhalt",
    lage: "am Zusammenfluss von Mulde und Elbe im Flachland",
    praegung: "die Lage im Regenschatten des Harzes macht die Gegend zu einer der trockensten Deutschlands",
    zweitens: "die Elbauen begünstigen den Herbstnebel und bestimmen bei Hochwasser den Rhythmus der Stadt",
  },
  detmold: {
    land: "Nordrhein-Westfalen",
    lage: "an der Werre unterhalb des Teutoburger Waldes in Ostwestfalen-Lippe",
    praegung: "der Kamm im Nordwesten nimmt der Westluft beim Aufsteigen die Feuchtigkeit, sodass über ihm deutlich mehr Regen fällt als in der Stadt",
    zweitens: "in der Senke darunter sammelt sich an klaren Nächten Kaltluft, und der Nebel hält bis in den Vormittag",
  },
  dietzenbach: {
    land: "Hessen",
    lage: "im Rodgau südöstlich von Frankfurt, am Rand des Rhein-Main-Beckens",
    praegung: "im Rhein-Main-Becken staut sich die Wärme, und die Sommer zählen regelmäßig zu den heißesten des Landes",
    zweitens: "die Kiefernwälder des Rodgaus stehen auf Sand, der nach Regen schnell abtrocknet und im Sommer die Brandgefahr hebt",
  },
  dillenburg: {
    land: "Hessen",
    lage: "im Dilltal zwischen Westerwald und Rothaargebirge",
    praegung: "zwei Mittelgebirge rahmen das schmale Tal, und an beiden regnet sich die Westluft ab, ehe sie den Talgrund erreicht",
    zweitens: "im Winter liegt die Schneefallgrenze häufig zwischen Tal und Höhenrand, sodass beide zugleich verschiedenes Wetter haben",
  },
  dinslaken: {
    land: "Nordrhein-Westfalen",
    lage: "am Niederrhein, wo die Emscher in den Strom mündet",
    praegung: "an der Emschermündung treffen die aufgeheizte Luft des Reviers und die offene Rheinniederung aufeinander",
    zweitens: "die geringe Höhe über dem Strom lässt in klaren Nächten zuverlässig Bodennebel entstehen",
  },
  ditzingen: {
    land: "Baden-Württemberg",
    lage: "auf dem Strohgäu nordwestlich von Stuttgart",
    praegung: "das Strohgäu ist eine offene Lössplatte im Lee des Schwarzwalds und zählt zu den trockeneren Landstrichen Württembergs",
    zweitens: "über der ebenen Fläche weht es stärker als im Stuttgarter Kessel, dafür steht dort seltener Dunst",
  },
  dobeln: {
    land: "Sachsen",
    lage: "in einer Schleife der Freiberger Mulde im sächsischen Hügelland",
    praegung: "zwischen Erzgebirge und Tiefland gelegen, bekommt die Gegend weniger Steigungsregen ab als der Gebirgsrand im Süden",
    zweitens: "im eingeschnittenen Muldetal bleibt die kalte Luft morgens lange stehen, während die Hochflächen schon aufklaren",
  },
  dormagen: {
    land: "Nordrhein-Westfalen",
    lage: "am linken Rheinufer auf halbem Weg zwischen Köln und Düsseldorf",
    praegung: "die Rheinschiene liegt im Windschatten der Eifel und friert selten länger durch",
    zweitens: "in der flachen Niederung füllt sich die Luft an klaren Herbstnächten mit Nebel, der erst mittags aufreißt",
  },
  dorsten: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe am Nordwestrand des Ruhrgebiets, vor der Hohen Mark",
    praegung: "die Lippe-Niederung ist nach Westen offen und nimmt den Regen zu jeder Jahreszeit an",
    zweitens: "der Waldgürtel der Hohen Mark im Norden kühlt stärker aus als die bebaute Fläche im Süden",
  },
  dortmund: {
    land: "Nordrhein-Westfalen",
    lage: "am Ostrand des Ruhrgebiets am Übergang zum Sauerland",
    praegung: "nach Süden steigt das Land zum Sauerland an, sodass Schauer sich dort verstärken, nachdem sie die Stadt passiert haben",
    zweitens: "die Winter bleiben mild, und der meiste Niederschlag fällt bei westlicher Strömung",
  },
  dresden: {
    land: "Sachsen",
    lage: "an der Elbe in einem breiten Talkessel vor dem Erzgebirge",
    praegung: "der Talkessel hält die Luft fest: im Sommer staut sich die Wärme, im Winter sammelt sich Kaltluft am Talgrund",
    zweitens: "das Elbtal trägt einen kontinentalen Einschlag und bekommt weniger Niederschlag als der Westen Deutschlands",
  },
  duisburg: {
    land: "Nordrhein-Westfalen",
    lage: "an der Mündung der Ruhr in den Rhein, am Übergang zum Niederrhein",
    praegung: "die offene Niederrheinebene lässt den Westwind ungebremst heran, und mit ihm kommt der Regen zu jeder Jahreszeit",
    zweitens: "über dem Rhein bildet sich an ruhigen Herbstmorgen beständiger Nebel",
  },
  duren: {
    land: "Nordrhein-Westfalen",
    lage: "an der Rur zwischen Eifelrand und Jülicher Börde",
    praegung: "die Eifel im Südwesten nimmt der Westluft ihre Feuchtigkeit, sodass die Börde dahinter im Lee vergleichsweise trocken liegt",
    zweitens: "die Winter fallen mild aus, und über der Rur steht an ruhigen Herbstmorgen dichter Nebel",
  },
  dusseldorf: {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein am Übergang von der Kölner Bucht zum Niederrhein",
    praegung: "die geschützte Rheinschiene zählt zu den mildesten Gegenden Deutschlands, und strenge Winter sind selten",
    zweitens: "im Sommer staut sich in der Niederung schwüle Luft, die sich am Nachmittag in Gewittern entlädt",
  },
  erfurt: {
    land: "Thüringen",
    lage: "im Thüringer Becken an der Gera, zwischen Thüringer Wald und Harz",
    praegung: "das Becken liegt gleich doppelt im Regenschatten – Harz im Nordwesten, Thüringer Wald im Südwesten – und gehört zu den trockensten Landschaften Deutschlands",
    zweitens: "im Winter sammelt sich im Becken kalte Luft, und Hochnebel hält sich dann tagelang",
  },
  erlangen: {
    land: "Bayern",
    lage: "an der Regnitz im Mittelfränkischen Becken",
    praegung: "das Becken liegt im Windschatten des Steigerwalds, sodass hier weniger Regen fällt als in den fränkischen Höhenzügen",
    zweitens: "im Flusstal hält sich an Herbstmorgen der Nebel, während die Sonne die Hänge schon erreicht hat",
  },
  eschweiler: {
    land: "Nordrhein-Westfalen",
    lage: "an der Inde zwischen Eifelrand und Jülicher Börde",
    praegung: "hier endet der Anstieg zur Eifel, und mit ihm endet auch der Steigungsregen, der wenige Kilometer südlich noch fällt",
    zweitens: "die Börde gehört zu den fruchtbarsten und zugleich trockensten Landschaften Nordrhein-Westfalens",
  },
  essen: {
    land: "Nordrhein-Westfalen",
    lage: "im Zentrum des Ruhrgebiets zwischen Ruhrtal und Emscherzone",
    praegung: "das Ruhrtal im Süden führt feuchte Luft heran, die über den Höhen des Bergischen Landes rasch in Schauer übergeht",
    zweitens: "die dichte Bebauung macht die Nächte milder, als es die Lage allein erwarten ließe",
  },
  esslingen: {
    land: "Baden-Württemberg",
    lage: "am Neckar unterhalb von Weinbergen, östlich von Stuttgart",
    praegung: "das enge Neckartal staut die Sommerwärme zwischen seinen Hängen, genau wie es der Stuttgarter Kessel wenige Kilometer westlich tut",
    zweitens: "die nach Süden geneigten Weinlagen zählen zu den wärmsten Württembergs, während sich nachts im Talgrund die Kaltluft sammelt",
  },
  flensburg: {
    land: "Schleswig-Holstein",
    lage: "an der Flensburger Förde ganz im Norden, unmittelbar an der dänischen Grenze",
    praegung: "zwei Meere wirken hier zugleich – die Ostsee vor der Tür, die Nordsee wenige Dutzend Kilometer westlich –, und beides macht das Wetter mild, feucht und windig",
    zweitens: "im Winter kann Ostwind über die offene See Schneeschauer heranführen, die sich an der Küste abregnen",
  },
  "frankfurt-am-main": {
    land: "Hessen",
    lage: "am Main im nördlichen Teil der Oberrheinischen Tiefebene, vom Taunus abgeschirmt",
    praegung: "das geschützte Becken gehört zu den wärmsten Winkeln Deutschlands, die Winde bleiben schwach und die Sommer werden heiß",
    zweitens: "bei ruhigem Hochdruckwetter staut sich die Luft im Becken, und Dunst wie Schwüle halten sich hartnäckig",
  },
  "frankfurt-oder": {
    land: "Brandenburg",
    lage: "an der Oder unmittelbar an der polnischen Grenze",
    praegung: "das kontinentale Wetter setzt sich hier deutlich durch: kalte Winter, warme und trockene Sommer, wenig Niederschlag",
    zweitens: "im Odertal sammelt sich an klaren Nächten Kaltluft, und über dem Strom steht im Herbst lange Nebel",
  },
  freiburg: {
    land: "Baden-Württemberg",
    lage: "am Westrand des Schwarzwalds, wo die Dreisam in die Oberrheinebene austritt",
    praegung: "die im Oberrheingraben gestaute Warmluft macht die Stadt zu einer der wärmsten und sonnigsten Deutschlands",
    zweitens: "an den Schwarzwaldhängen dahinter regnet sich die Westluft ab, und im Sommer schicken die Berge Gewitter das Tal hinunter",
  },
  friedrichshafen: {
    land: "Baden-Württemberg",
    lage: "am Nordufer des Bodensees mit Blick auf die Alpen",
    praegung: "der See wirkt als Wärmespeicher: er mildert die Winter, verzögert den Herbst und lässt am Ufer Obst reifen, das weiter nördlich nicht gedeiht",
    zweitens: "im Spätherbst legt sich dichter Seenebel über das Ufer, während das Hinterland darüber in der Sonne liegt",
  },
  fulda: {
    land: "Hessen",
    lage: "im Fuldaer Becken zwischen Rhön und Vogelsberg",
    praegung: "zwei Mittelgebirge rahmen das Becken, das darin geschützt liegt, während auf Rhön und Vogelsberg deutlich mehr Niederschlag fällt",
    zweitens: "im Winter liegt die Schneefallgrenze oft knapp über der Stadt, und auf den Höhen hält der Schnee Wochen länger",
  },
  furth: {
    land: "Bayern",
    lage: "am Zusammenfluss von Rednitz und Pegnitz zur Regnitz, unmittelbar westlich von Nürnberg",
    praegung: "das Mittelfränkische Becken liegt im Windschatten der umliegenden Höhen und bekommt vergleichsweise wenig Niederschlag",
    zweitens: "in den Flusstälern sammelt sich an klaren Nächten Kaltluft, und Nebel ist im Herbst die Regel",
  },
  garbsen: {
    land: "Niedersachsen",
    lage: "in der flachen Leineniederung westlich von Hannover",
    praegung: "die Leineniederung westlich der Stadt ist flach und nass, und über ihr kühlt die Luft in klaren Nächten rasch aus",
    zweitens: "nach Westen öffnet sich das norddeutsche Flachland, aus dem der Wind über Dutzende Kilometer ohne Hindernis herankommt",
  },
  "garmisch-partenkirchen": {
    land: "Bayern",
    lage: "auf dem ebenen Talboden unterhalb des Wettersteins, wo Loisach und Partnach zusammentreffen",
    praegung: "die Berge ringsum machen das Wetter: sie zwingen feuchte Luft nach oben, sodass im Tal mehr Niederschlag fällt als im Vorland",
    zweitens: "setzt der Föhn von Süden ein, reißt die Wolkendecke auf und die Gipfel wirken zum Greifen nah",
  },
  gelsenkirchen: {
    land: "Nordrhein-Westfalen",
    lage: "in der Emscherzone mitten im nördlichen Ruhrgebiet",
    praegung: "die flache Emscherzone bietet dem Westwind keinen Widerstand, und der Regen verteilt sich gleichmäßig über das Jahr",
    zweitens: "die versiegelte Fläche des Reviers hält die Wärme, sodass Sommernächte hier wärmer bleiben als im Münsterland",
  },
  gera: {
    land: "Thüringen",
    lage: "an der Weißen Elster im Ostthüringer Hügelland",
    praegung: "das Tal der Weißen Elster liegt im Windschatten des Thüringer Waldes und bekommt weniger Regen als dessen Westseite",
    zweitens: "im Winter sammelt sich im Talgrund Kaltluft, während es auf den umgebenden Höhen milder bleibt",
  },
  giessen: {
    land: "Hessen",
    lage: "im Gießener Becken an der Lahn, zwischen Vogelsberg, Taunus und Westerwald",
    praegung: "drei Mittelgebirge umschließen das Becken, in dem sich der Wind beruhigt und sich an klaren Nächten Kaltluft sammelt",
    zweitens: "Schauer verstärken sich an den umliegenden Höhen, ehe sie das Becken erreichen",
  },
  gladbeck: {
    land: "Nordrhein-Westfalen",
    lage: "am Nordrand des Ruhrgebiets, wo die Emscherzone ins Münsterland übergeht",
    praegung: "nach Norden öffnet sich das flache Münsterland, aus dem der Westwind ohne Abschwächung herankommt",
    zweitens: "die versiegelte Fläche im Süden speichert die Tageswärme und gibt sie nachts langsamer ab als die Felder im Norden",
  },
  goppingen: {
    land: "Baden-Württemberg",
    lage: "im Filstal am Fuß der Schwäbischen Alb, unterhalb des Hohenstaufens",
    praegung: "der Albtrauf im Süden hebt die Luft an, sodass sich Schauer und Gewitter über der Steilkante verstärken",
    zweitens: "im Filstal sammelt sich an klaren Nächten Kaltluft, und der Nebel löst sich dort später auf als an den Hängen",
  },
  gorlitz: {
    land: "Sachsen",
    lage: "an der Neiße ganz im Osten Deutschlands, am Rand der Oberlausitz",
    praegung: "weiter östlich liegt keine deutsche Stadt mehr, und entsprechend deutlich setzt sich hier das kontinentale Wetter mit kalten Wintern und warmen, trockenen Sommern durch",
    zweitens: "im Winter bringen Ostlagen trockene Kälte, während der Westen Deutschlands im Regen steht",
  },
  gottingen: {
    land: "Niedersachsen",
    lage: "im Leinetal zwischen Harz und Weserbergland",
    praegung: "das Leinetal liegt im Regenschatten des Weserberglands und bekommt weniger Niederschlag als die Höhen ringsum",
    zweitens: "in der Talsenke staut sich im Winter Kaltluft, und der Nebel hält sich dann oft den ganzen Tag",
  },
  grevenbroich: {
    land: "Nordrhein-Westfalen",
    lage: "an der Erft in der Niederrheinischen Bucht, westlich von Düsseldorf",
    praegung: "die geschützte Bucht gehört zu den mildesten Gegenden Nordrhein-Westfalens, und strenger Frost bleibt die Ausnahme",
    zweitens: "über der Erft bildet sich an ruhigen Herbstmorgen beständiger Nebel, der sich in der windstillen Bucht hält",
  },
  gutersloh: {
    land: "Nordrhein-Westfalen",
    lage: "an der Dalke in der Ostmünsterländer Parklandschaft, südwestlich des Teutoburger Waldes",
    praegung: "die flache, nach Westen offene Landschaft nimmt die atlantische Feuchtigkeit ungebremst auf",
    zweitens: "der Teutoburger Wald im Nordosten hält einen Teil des Regens zurück, sodass es hier trockener bleibt als an seinem Kamm",
  },
  hagen: {
    land: "Nordrhein-Westfalen",
    lage: "am Nordrand des Sauerlands, wo Volme und Lenne in die Ruhr münden",
    praegung: "hier beginnt der Anstieg ins Sauerland, und die Westluft regnet sich an dieser ersten Steigung ab",
    zweitens: "im Winter liegt die Schneefallgrenze häufig zwischen Talsohle und Höhenstadtteilen – oben fällt Schnee, unten Regen",
  },
  "halle-saale": {
    land: "Sachsen-Anhalt",
    lage: "an der Saale am Ostrand des Harzvorlands",
    praegung: "der Harz im Westen fängt die Feuchtigkeit ab, sodass die Stadt in einem der trockensten Gebiete Deutschlands liegt",
    zweitens: "die offene Lage lässt im Winter kontinentale Kaltluft aus dem Osten ungehindert heran",
  },
  hamburg: {
    land: "Hamburg",
    lage: "beiderseits der Elbe, rund hundert Kilometer vor der Nordsee",
    praegung: "die Nähe zum Meer macht das Wetter maritim: mild, feucht und oft windig, mit Regen in jedem Monat",
    zweitens: "der Wind weht an der Elbe fast immer, und er dreht mit jedem Tief, das über die Nordsee heranzieht",
  },
  hameln: {
    land: "Niedersachsen",
    lage: "an der Weser im Weserbergland, wo der Fluss zwischen bewaldeten Höhen verläuft",
    praegung: "das Wesertal ist hier ein schmaler Gang zwischen bewaldeten Höhen, und er zwingt den Wind in seine Richtung",
    zweitens: "an den Hängen beiderseits fällt mehr Regen als auf der Talsohle, und der Schnee bleibt dort oben länger liegen",
  },
  hamm: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe am Ostrand der Westfälischen Bucht",
    praegung: "die flache Bucht bietet keinen Widerstand, und Westwind wie Regen erreichen die Stadt ungebremst",
    zweitens: "nach Süden steigt das Land zum Haarstrang an, wo Schauer sich verstärken",
  },
  "hanau-am-main": {
    land: "Hessen",
    lage: "am Main, wo die Kinzig aus dem Spessartvorland zufließt, am Ostrand des Rhein-Main-Beckens",
    praegung: "das vom Taunus abgeschirmte Becken gehört zu den wärmsten Winkeln Deutschlands, und der Wind bleibt darin schwach",
    zweitens: "im Sommer staut sich die Wärme im Maintal, im Winter hält sich dort zäher Nebel",
  },
  hannover: {
    land: "Niedersachsen",
    lage: "an der Leine im norddeutschen Flachland, vor dem Weserbergland",
    praegung: "die Lage zwischen Küste und Mittelgebirge mischt maritimes und kontinentales Wetter, ohne dass sich eines dauerhaft durchsetzt",
    zweitens: "nach Süden steigt das Land an, sodass Schauer dort kräftiger ausfallen als über der Stadt",
  },
  hattingen: {
    land: "Nordrhein-Westfalen",
    lage: "im Ruhrtal am Südrand des Ruhrgebiets, am Fuß des Bergischen Landes",
    praegung: "nach Süden steigt das Land an, und mit jedem Höhenmeter nimmt der Niederschlag spürbar zu",
    zweitens: "die Talsohle liegt windgeschützt, sodass sich Frost und Nebel dort länger halten als auf den Höhen",
  },
  heidelberg: {
    land: "Baden-Württemberg",
    lage: "am Austritt des Neckars aus dem Odenwald in die Oberrheinebene",
    praegung: "der Odenwald schirmt das Neckartal nach Osten ab, und die Warmluft des Oberrheingrabens macht die Gegend zu einer der mildesten Deutschlands",
    zweitens: "im engen Talausgang wird der Wind kanalisiert, und im Sommer staut sich die Wärme zwischen den Hängen",
  },
  heilbronn: {
    land: "Baden-Württemberg",
    lage: "am Neckar im Heilbronner Becken, zwischen Löwensteiner Bergen und Kraichgau",
    praegung: "das geschützte Becken zählt zu den wärmsten und trockensten Gegenden Deutschlands, und der Weinbau prägt die Hänge ringsum",
    zweitens: "bei ruhigem Winterwetter sammelt sich im Becken kalte Luft, und Hochnebel hält sich tagelang",
  },
  herford: {
    land: "Nordrhein-Westfalen",
    lage: "am Zusammenfluss von Werre und Aa, zwischen Teutoburger Wald und Wiehengebirge",
    praegung: "die Werre sammelt hier das Wasser des Ravensberger Hügellands, und ihr Tal leitet den Wind in seine eigene Richtung",
    zweitens: "zwischen den beiden Höhenzügen bleibt der Niederschlag mäßig, während auf ihren Kämmen ein Vielfaches niedergeht",
  },
  herne: {
    land: "Nordrhein-Westfalen",
    lage: "mitten im Ruhrgebiet zwischen Emscher und Rhein-Herne-Kanal",
    praegung: "hier ist das Revier am dichtesten bebaut, und die gespeicherte Tageswärme hält die Nächte über dem Umland",
    zweitens: "Kanal und Emscher liegen auf derselben Höhe wie die Stadt, sodass dem Wind auf keiner Seite etwas im Weg steht",
  },
  herten: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Emscherzone und Münsterland am Nordrand des Ruhrgebiets",
    praegung: "die flache Zone setzt dem Westwind nichts entgegen, und Regen fällt in jedem Monat",
    zweitens: "die Halden des früheren Bergbaus sind die auffälligsten Erhebungen weit und breit und fangen den Wind als Erste ab",
  },
  hilden: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Rheinebene und Bergischem Land, südöstlich von Düsseldorf",
    praegung: "hier endet die milde Rheinschiene am Anstieg zum Bergischen Land, und nach Osten nimmt der Niederschlag rasch zu",
    zweitens: "die sandigen Böden der Hildener Heide erwärmen sich schneller als das Lehmland ringsum",
  },
  hildesheim: {
    land: "Niedersachsen",
    lage: "an der Innerste am Nordrand des Harzvorlands",
    praegung: "die Hildesheimer Börde liegt im Regenschatten des Harzes und gehört zu den trockeneren Landstrichen Niedersachsens",
    zweitens: "nach Süden steigt das Land zum Harz an, wo aus demselben Wetter deutlich mehr Niederschlag wird",
  },
  hof: {
    land: "Bayern",
    lage: "hoch an der Saale im bayerischen Vogtland, zwischen Fichtelgebirge und Frankenwald",
    praegung: "die Höhenlage macht die Stadt zu einem der kältesten Standorte unter den deutschen Städten dieser Größe",
    zweitens: "die Winter bringen strengen Frost und verlässlichen Schnee, die Sommer bleiben vergleichsweise kühl",
  },
  ingolstadt: {
    land: "Bayern",
    lage: "an der Donau zwischen Fränkischer Alb und Alpenvorland",
    praegung: "im flachen Donautal sammelt sich bei klarem Himmel Kaltluft, sodass Nebel und Frost hier hartnäckiger sind als auf der Alb",
    zweitens: "im Sommer ziehen Gewitter aus dem Alpenvorland heran und entladen sich über dem Tal",
  },
  iserlohn: {
    land: "Nordrhein-Westfalen",
    lage: "auf den Höhen des Märkischen Sauerlands über dem Lennetal",
    praegung: "der erste Anstieg ins Sauerland hebt die feuchte Westluft an, und sie regnet sich an dieser Kante ab",
    zweitens: "im Winter liegt die Schneefallgrenze häufig zwischen Innenstadt und Höhenlagen, sodass beide zugleich anderes Wetter haben",
  },
  jena: {
    land: "Thüringen",
    lage: "im engen Saaletal zwischen steilen Muschelkalkhängen",
    praegung: "die Hänge schützen das Tal so gut, dass hier eine der wärmsten Lagen Thüringens entstanden ist",
    zweitens: "der enge Talschlauch kanalisiert den Wind und hält im Winter die Kaltluft am Boden fest",
  },
  kaiserslautern: {
    land: "Rheinland-Pfalz",
    lage: "am Nordrand des Pfälzerwalds im Tal der Lauter",
    praegung: "der Pfälzerwald im Süden hebt die feuchte Westluft an, sodass über der Stadt mehr Regen fällt als in der Rheinebene",
    zweitens: "die geschlossene Waldfläche hält die Feuchtigkeit und kühlt nachts stärker aus als die offene Rheinebene nebenan",
  },
  karlsruhe: {
    land: "Baden-Württemberg",
    lage: "in der Oberrheinebene am Fuß des Nordschwarzwalds",
    praegung: "der Oberrheingraben staut die Wärme und macht die Stadt zu einer der wärmsten Deutschlands, mit frühem Frühling und heißen Sommern",
    zweitens: "an schwülen Sommernachmittagen entstehen über dem Schwarzwaldrand Gewitter, die anschließend in die Ebene ziehen",
  },
  kassel: {
    land: "Hessen",
    lage: "im Fuldatal in der Senke zwischen Habichtswald, Kaufunger Wald und Reinhardswald",
    praegung: "die Senke liegt geschützt, während an den umgebenden Höhen ein Vielfaches an Niederschlag fällt",
    zweitens: "im Winter trennt oft nur die Schneefallgrenze die Innenstadt von den Höhen über ihr",
  },
  "kempten-allgau": {
    land: "Bayern",
    lage: "an der Iller im Allgäu, im nördlichen Vorland der Alpen",
    praegung: "das Allgäu gehört zu den niederschlagsreichsten Gegenden Deutschlands, weil die Alpen die feuchte Südwestluft nach oben zwingen",
    zweitens: "im Winter fällt reichlich Schnee, und bei Föhn klart es binnen Stunden auf",
  },
  kerpen: {
    land: "Nordrhein-Westfalen",
    lage: "in der Kölner Bucht am Rand der bewaldeten Ville, westlich von Köln",
    praegung: "die nach Süden geschützte Bucht zählt zu den mildesten Gegenden Deutschlands, und der Frühling setzt hier früh ein",
    zweitens: "die Ville ist der einzige nennenswerte Höhenzug der Gegend, und über der offenen Börde daneben weht es deutlich kräftiger",
  },
  kiel: {
    land: "Schleswig-Holstein",
    lage: "an der Kieler Förde, die weit ins Land hineingreift, an der Ostsee",
    praegung: "die See hält die Winter mild und die Sommer kühl, und Wind fehlt hier selten",
    zweitens: "der meiste Niederschlag fällt im Spätsommer und Herbst, wenn das Ostseewasser noch warm ist",
  },
  koblenz: {
    land: "Rheinland-Pfalz",
    lage: "am Deutschen Eck, wo die Mosel in den Rhein mündet, zwischen Eifel, Hunsrück, Taunus und Westerwald",
    praegung: "vier Mittelgebirge rahmen das Flusstal, das darin windgeschützt und mild liegt – der Weinbau reicht bis in die Stadt",
    zweitens: "die Talenge beschleunigt den Wind, sobald er von Westen durch das Moseltal hereinkommt",
  },
  koln: {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein in der Kölner Bucht",
    praegung: "die Bucht ist nach Nordwesten offen und nach Süden geschützt, woraus eines der mildesten Klimate Deutschlands entsteht",
    zweitens: "in der tief gelegenen Flussniederung hält sich an stillen Herbstmorgen lange der Nebel",
  },
  konstanz: {
    land: "Baden-Württemberg",
    lage: "am Bodensee, wo der Rhein den See verlässt, unmittelbar an der Schweizer Grenze",
    praegung: "der Bodensee wirkt als Wärmespeicher: er mildert die Winter, verzögert den Herbst und macht die Ufer zu einer der mildesten Lagen Deutschlands",
    zweitens: "über dem See bildet sich im Spätherbst dichter Nebel, während die Höhen ringsum in der Sonne liegen",
  },
  krefeld: {
    land: "Nordrhein-Westfalen",
    lage: "am linken Niederrhein westlich des Stroms",
    praegung: "die offene Niederrheinebene lässt den atlantischen Westwind ungebremst heran, und der Regen verteilt sich gleichmäßig über das Jahr",
    zweitens: "die Winter bleiben mild, längere Frostperioden sind die Ausnahme",
  },
  landshut: {
    land: "Bayern",
    lage: "an der Isar im niederbayerischen Hügelland",
    praegung: "das Isartal liegt zwischen Alpenvorland und Donauebene, sodass sowohl Alpengewitter als auch kontinentale Trockenlagen bis hierher reichen",
    zweitens: "an klaren Herbstnächten fließt Kaltluft in das Tal, und über dem Fluss steht am Morgen Nebel",
  },
  langenfeld: {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein zwischen Düsseldorf und Köln, vor dem Anstieg ins Bergische Land",
    praegung: "die Niederung liegt im Windschatten der Eifel und zählt zu den niederschlagsärmsten Ecken des Rheinlands",
    zweitens: "wenige Kilometer östlich steigt das Land an, und dort fällt aus derselben Luft deutlich mehr Regen",
  },
  leipzig: {
    land: "Sachsen",
    lage: "in der flachen Leipziger Tieflandsbucht im Regenschatten des Harzes",
    praegung: "die Bucht gehört zu den trockensten Gegenden Deutschlands, und die offene Ebene lässt dem Wind zu jeder Jahreszeit freien Lauf",
    zweitens: "kontinentale Ostlagen setzen sich hier durch, mit kalten, grauen Wintern und warmen, trockenen Sommern",
  },
  leverkusen: {
    land: "Nordrhein-Westfalen",
    lage: "am Rhein zwischen Köln und dem Bergischen Land",
    praegung: "die milde Rheinschiene geht hier in den Anstieg zum Bergischen Land über, und mit jedem Höhenmeter nach Osten nimmt der Niederschlag zu",
    zweitens: "im Winter fällt in der Rheinniederung Regen, wo wenige Kilometer östlich schon Schnee liegt",
  },
  "limburg-an-der-lahn": {
    land: "Hessen",
    lage: "im Limburger Becken an der Lahn, zwischen Westerwald und Taunus",
    praegung: "das Becken liegt windgeschützt zwischen zwei Mittelgebirgen und ist deutlich milder als die Höhen ringsum",
    zweitens: "an klaren Nächten sammelt sich im Becken Kaltluft, und der Nebel über der Lahn hält bis in den Vormittag",
  },
  lindau: {
    land: "Bayern",
    lage: "am bayerischen Ufer des Bodensees, vor dem Alpenpanorama",
    praegung: "der See mildert die Winter und verzögert den Herbst, sodass hier Obst und Wein reifen, die weiter nördlich nicht mehr gedeihen",
    zweitens: "im Sommer entstehen über den Alpen Gewitter, die am Abend über den See heranziehen",
  },
  lippstadt: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe in der östlichen Westfälischen Bucht, vor dem Haarstrang",
    praegung: "die Lippe sammelt hier das Wasser vom Haarstrang, und ihr Tal bleibt feuchter als die Bördeflächen darüber",
    zweitens: "was über der Stadt nur ein Schauer war, wird am Anstieg nach Süden oft zu stundenlangem Regen",
  },
  lubeck: {
    land: "Schleswig-Holstein",
    lage: "an der Trave wenige Kilometer vor der Ostsee",
    praegung: "die Ostsee hält die Winter milder und die Sommer kühler, als es die Lage im Binnenland erwarten ließe",
    zweitens: "im Spätherbst, wenn das Meer noch warm ist, bringen Nordostlagen kräftige Schauer an die Küste",
  },
  ludenscheid: {
    land: "Nordrhein-Westfalen",
    lage: "hoch auf einem Bergrücken zwischen Volme und Lenne im Märkischen Sauerland",
    praegung: "die Höhenlage zwingt die atlantische Westluft nach oben, und die Stadt zählt zu den niederschlagsreichsten Deutschlands",
    zweitens: "der Schnee hält auf dem Rücken deutlich länger als in den Tälern beiderseits",
  },
  ludwigsburg: {
    land: "Baden-Württemberg",
    lage: "auf den Höhen über dem Neckartal nördlich von Stuttgart, am Rand des Strohgäus",
    praegung: "die offene Hochfläche ist windiger und eine Spur kühler als der Talkessel im Süden",
    zweitens: "das Strohgäu liegt im Lee des Schwarzwalds und gehört zu den trockeneren Landstrichen Württembergs",
  },
  "ludwigshafen-am-rhein": {
    land: "Rheinland-Pfalz",
    lage: "am Rhein in der Oberrheinischen Tiefebene, gegenüber von Mannheim",
    praegung: "der Oberrheingraben ist der wärmste Landstrich Deutschlands, und die Stadt liegt mitten darin",
    zweitens: "im Sommer staut sich in der Ebene schwüle Luft, die sich am Abend in Gewittern entlädt",
  },
  luneburg: {
    land: "Niedersachsen",
    lage: "an der Ilmenau am Nordrand der Lüneburger Heide",
    praegung: "die sandigen Heideböden speichern wenig Wasser, erwärmen sich rasch und kühlen nachts stark aus",
    zweitens: "die Heide zählt zu den trockeneren Gegenden Norddeutschlands, weil die Feuchtigkeit schon weiter westlich fällt",
  },
  lunen: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe nördlich von Dortmund, am Übergang zur Westfälischen Bucht",
    praegung: "hier endet das Ruhrgebiet und die offene Bucht beginnt, sodass der Westwind von Norden her freien Zugang hat",
    zweitens: "im Lippetal sammelt sich an klaren Nächten Kaltluft, und über dem Fluss steht am Morgen Nebel",
  },
  magdeburg: {
    land: "Sachsen-Anhalt",
    lage: "an der Elbe in der Magdeburger Börde",
    praegung: "die Börde liegt im Regenschatten des Harzes und ist eine der trockensten Gegenden Deutschlands",
    zweitens: "die offene Ebene lässt im Winter kontinentale Kaltluft heran und im Sommer die Hitze ungebremst stehen",
  },
  mainz: {
    land: "Rheinland-Pfalz",
    lage: "am Rhein gegenüber der Mainmündung, vor dem Rheinhessischen Hügelland",
    praegung: "die geschützte Lage im Oberrheingraben macht die Gegend zu einer der wärmsten und trockensten Deutschlands",
    zweitens: "an ruhigen Herbstmorgen steht über dem Strom dichter Nebel, bis die Sonne ihn auflöst",
  },
  mannheim: {
    land: "Baden-Württemberg",
    lage: "am Zusammenfluss von Rhein und Neckar in der Oberrheinischen Tiefebene",
    praegung: "der Oberrheingraben staut die Wärme, und die Stadt zählt regelmäßig zu den heißesten Orten Deutschlands",
    zweitens: "die dichte Bebauung in der windschwachen Ebene lässt die Sommernächte kaum abkühlen",
  },
  "marburg-an-der-lahn": {
    land: "Hessen",
    lage: "im engen Lahntal zwischen Burgwald, Rothaargebirge und Vogelsberg",
    praegung: "das enge Tal hält im Winter die Kaltluft fest, während die Hänge darüber in der Sonne liegen können",
    zweitens: "die umliegenden Höhen bekommen deutlich mehr Niederschlag als der Talgrund",
  },
  marl: {
    land: "Nordrhein-Westfalen",
    lage: "an der Lippe am Nordrand des Ruhrgebiets, vor der Haard",
    praegung: "die Lippe-Niederung ist nach Nordwesten offen, und zwischen ihr und der Nordsee liegt keine Erhebung",
    zweitens: "der Waldgürtel der Haard kühlt in klaren Nächten stärker aus als die bebaute Fläche südlich davon",
  },
  minden: {
    land: "Nordrhein-Westfalen",
    lage: "an der Weser bei der Porta Westfalica, wo der Fluss das Weserbergland durchbricht",
    praegung: "die Porta Westfalica ist ein Tor für den Wind: im Durchbruch beschleunigt die Strömung spürbar",
    zweitens: "nördlich davon beginnt die Norddeutsche Tiefebene, südlich steigen die Höhen an – das Wetter wechselt auf wenigen Kilometern",
  },
  moers: {
    land: "Nordrhein-Westfalen",
    lage: "am linken Niederrhein westlich von Duisburg",
    praegung: "die flache Niederrheinebene liegt im Westwind und bekommt Regen zu jeder Jahreszeit",
    zweitens: "die Nähe zum Rhein und die geringe Höhe lassen an Herbstmorgen beständigen Nebel entstehen",
  },
  monchengladbach: {
    land: "Nordrhein-Westfalen",
    lage: "am Niederrhein westlich des Stroms, nahe der niederländischen Grenze",
    praegung: "hier reicht das maritime Wetter der Nordseeküste weit herein: milde Winter, gemäßigte Sommer und Regen über das ganze Jahr verteilt",
    zweitens: "Sturmtiefs vom Atlantik erreichen die offene Ebene ohne nennenswerte Abschwächung",
  },
  mulheim: {
    land: "Nordrhein-Westfalen",
    lage: "im Ruhrtal zwischen Essen und Duisburg",
    praegung: "das Ruhrtal führt die feuchte Westluft heran, und nach Süden steigt das Land zum Bergischen Land an, wo mehr Regen fällt",
    zweitens: "in der Talniederung hält sich der Nebel länger als auf den Höhen der Nachbarstädte",
  },
  munich: {
    land: "Bayern",
    lage: "an der Isar im bayerischen Alpenvorland, rund fünfzig Kilometer vor den Alpen",
    praegung: "die Berge sind nah genug, um das Wetter zu bestimmen: Staulagen bringen Dauerregen, und an Föhntagen klärt ein warmer, trockener Wind die Luft",
    zweitens: "die Winter sind kalt und schneereich, die Sommer warm mit schweren Gewittern aus dem Alpenraum",
  },
  munster: {
    land: "Nordrhein-Westfalen",
    lage: "in der Westfälischen Bucht zwischen Teutoburger Wald und Ruhrgebiet",
    praegung: "die flache, nach Westen offene Bucht fängt die atlantische Feuchtigkeit ab, und die Stadt gilt nicht ohne Grund als regenreich",
    zweitens: "die Winter bleiben mild, und Schnee hält sich im Flachland selten lange",
  },
  neubrandenburg: {
    land: "Mecklenburg-Vorpommern",
    lage: "am Tollensesee in der Mecklenburgischen Seenplatte",
    praegung: "die Seenplatte liegt im Übergang zwischen maritimem und kontinentalem Wetter, und im Winter setzt sich die kalte Ostluft häufiger durch als an der Küste",
    zweitens: "die Seen dämpfen die Temperaturschwankungen und begünstigen den Nebel über dem Wasser",
  },
  neumunster: {
    land: "Schleswig-Holstein",
    lage: "mitten in Schleswig-Holstein auf der Geest, zwischen Nord- und Ostsee",
    praegung: "auf der sandigen Geest versickert das Wasser rasch, und der Boden erwärmt sich schneller als die Marschen an den Küsten",
    zweitens: "keine der beiden Küsten liegt nah genug, um die Temperatur zu deckeln, und so fallen die Ausschläge größer aus als dort",
  },
  neuss: {
    land: "Nordrhein-Westfalen",
    lage: "am linken Rheinufer gegenüber von Düsseldorf",
    praegung: "das linke Ufer liegt flacher und windoffener als die Stadt gegenüber, und der Strom selbst dämpft die Ausschläge",
    zweitens: "über den Hafenbecken und der Erftmündung hält sich der Herbstnebel länger als über dem offenen Land",
  },
  "neustadt-an-der-weinstrasse": {
    land: "Rheinland-Pfalz",
    lage: "am Haardtrand, wo der Pfälzerwald zur Oberrheinebene abfällt",
    praegung: "die Haardt schirmt die Weinberghänge nach Westen ab, und die gestaute Warmluft des Grabens macht diesen Streifen zu einem der wärmsten Deutschlands",
    zweitens: "der Frühling beginnt hier früh, und die Mandelblüte an der Weinstraße liegt Wochen vor dem Bundesdurchschnitt",
  },
  neuwied: {
    land: "Rheinland-Pfalz",
    lage: "im Neuwieder Becken am rechten Rheinufer, zwischen Eifel und Westerwald",
    praegung: "das Becken liegt windgeschützt zwischen zwei Mittelgebirgen und ist milder als die Höhen ringsum",
    zweitens: "über dem Strom hält sich im Herbst zäher Nebel, während der Westerwald darüber früher aufklart",
  },
  norderstedt: {
    land: "Schleswig-Holstein",
    lage: "auf der flachen Geest unmittelbar nördlich von Hamburg",
    praegung: "die Geest liegt offen zur Nordsee hin, und der Wind trägt deren Luft ohne Umweg bis hierher",
    zweitens: "die Wärme der Nachbarstadt reicht in windstillen Nächten bis an den Stadtrand und hält die Temperatur dort oben",
  },
  nuremberg: {
    land: "Bayern",
    lage: "an der Pegnitz im Mittelfränkischen Becken, zwischen Fränkischer Alb und Steigerwald",
    praegung: "das Becken liegt im Windschatten der umgebenden Höhen und bekommt weniger Niederschlag als Franken ringsum",
    zweitens: "die sandigen Böden der Gegend erwärmen sich schnell, sodass Sommertage hier heißer ausfallen als im Umland",
  },
  oberhausen: {
    land: "Nordrhein-Westfalen",
    lage: "in der Emscherzone am Übergang vom Ruhrgebiet zum Niederrhein",
    praegung: "die flache Zone bietet dem Westwind keinen Widerstand, und der Niederschlag verteilt sich gleichmäßig über das Jahr",
    zweitens: "die dicht bebaute Fläche speichert Wärme und hält die Nächte milder als das Umland",
  },
  offenbach: {
    land: "Hessen",
    lage: "am Main unmittelbar östlich von Frankfurt, im Rhein-Main-Becken",
    praegung: "das vom Taunus abgeschirmte Becken ist einer der wärmsten Winkel Deutschlands, mit schwachen Winden und heißen Sommern",
    zweitens: "hier sitzt die Zentrale des Deutschen Wetterdienstes, und der Ortsname steht in Deutschland seit Jahrzehnten für die amtliche Vorhersage",
  },
  offenburg: {
    land: "Baden-Württemberg",
    lage: "am Westrand des Schwarzwalds in der Oberrheinebene, gegenüber dem Elsass",
    praegung: "die Ortenau zählt zu den wärmsten und sonnigsten Landstrichen Deutschlands, und Wein wie Obst prägen die Hänge",
    zweitens: "an Sommernachmittagen bilden sich über dem Schwarzwaldrand Gewitter, die anschließend in die Ebene ziehen",
  },
  oldenburg: {
    land: "Niedersachsen",
    lage: "in der norddeutschen Geest zwischen Weser und Ems, nahe der Nordsee",
    praegung: "die Nähe zur Nordsee macht das Wetter maritim: mild, feucht und windig, mit Regen in jedem Monat",
    zweitens: "in der flachen Marsch- und Geestlandschaft steht im Herbst häufig Nebel über den Wiesen",
  },
  osnabruck: {
    land: "Niedersachsen",
    lage: "im Osnabrücker Hügelland zwischen Teutoburger Wald und Wiehengebirge",
    praegung: "zwei Höhenzüge rahmen die Senke, an ihnen regnet sich die Westluft ab, bevor sie das Münsterland erreicht",
    zweitens: "in der geschützten Senke bleibt der Wind schwach, während es auf den Kämmen deutlich stürmischer zugeht",
  },
  paderborn: {
    land: "Nordrhein-Westfalen",
    lage: "am Fuß des Eggegebirges, wo die Paderquellen entspringen",
    praegung: "an der Senne und am Anstieg zur Egge nimmt der Niederschlag auf wenigen Kilometern spürbar zu",
    zweitens: "auf der offenen Hochfläche weht es kräftig, weshalb die Gegend dicht mit Windrädern besetzt ist",
  },
  passau: {
    land: "Bayern",
    lage: "dort, wo Inn und Ilz in die Donau münden, vor dem Bayerischen Wald",
    praegung: "drei Flüsse und ihre engen Täler bestimmen das Wetter: der Nebel hält sich hartnäckig, und bei Dauerregen im Alpenraum steigt der Inn rasch an",
    zweitens: "der Bayerische Wald im Norden staut die Wolken, sodass an seinem Fuß mehr Niederschlag fällt als im Donautal flussabwärts",
  },
  pforzheim: {
    land: "Baden-Württemberg",
    lage: "am Nordrand des Schwarzwalds, wo Enz, Nagold und Würm zusammenfließen",
    praegung: "hier beginnt der Anstieg in den Schwarzwald, und die Westluft regnet sich an dieser ersten Steigung deutlich ab",
    zweitens: "in den engen Tälern sammelt sich an klaren Nächten Kaltluft, während die Höhen darüber milder bleiben",
  },
  plauen: {
    land: "Sachsen",
    lage: "an der Weißen Elster im sächsischen Vogtland",
    praegung: "die Höhenlage des Vogtlands macht die Winter kälter und schneesicherer als in den sächsischen Flusstälern",
    zweitens: "im engen Elstertal staut sich Kaltluft, sodass die Talsohle regelmäßig kälter ist als die Hänge darüber",
  },
  potsdam: {
    land: "Brandenburg",
    lage: "an der Havel zwischen Seen, unmittelbar südwestlich von Berlin",
    praegung: "die Seenlandschaft dämpft die Temperaturschwankungen, und die Lage im Binnenland hält den Niederschlag niedrig",
    zweitens: "auf dem Telegrafenberg misst eine der ältesten durchgehend geführten Wetterstationen Deutschlands",
  },
  quedlinburg: {
    land: "Sachsen-Anhalt",
    lage: "am Nordrand des Harzes, wo die Bode aus dem Gebirge tritt",
    praegung: "die Stadt liegt im Regenschatten des Harzes, der die Westluft abfängt – wenige Kilometer südlich im Gebirge fällt ein Vielfaches an Niederschlag",
    zweitens: "bei Südwestlagen kommt der Wind als warmer, trockener Fallwind vom Harz herunter",
  },
  ratingen: {
    land: "Nordrhein-Westfalen",
    lage: "am Westrand des Bergischen Landes nördlich von Düsseldorf, an der Anger",
    praegung: "die Stadt sitzt genau auf der Stufe zwischen Rheinebene und Bergland, und schon dieser Absatz genügt für einen spürbaren Unterschied im Regen",
    zweitens: "strenger Frost bleibt selten, und der Niederschlag verteilt sich gleichmäßig über das ganze Jahr",
  },
  ravensburg: {
    land: "Baden-Württemberg",
    lage: "im oberschwäbischen Hügelland zwischen Bodensee und Allgäu",
    praegung: "das Alpenvorland bekommt reichlich Niederschlag, weil die Berge im Süden die feuchte Südwestluft anheben",
    zweitens: "im Winter liegt häufig Schnee, und bei Föhn gibt der Himmel den Blick auf die Alpenkette frei",
  },
  recklinghausen: {
    land: "Nordrhein-Westfalen",
    lage: "am Nordrand des Ruhrgebiets vor dem Münsterland",
    praegung: "nach Norden öffnet sich die flache Westfälische Bucht, aus der der Westwind ungebremst herankommt",
    zweitens: "die Winter bleiben mild und nass, geschlossene Schneedecken halten selten lange",
  },
  regensburg: {
    land: "Bayern",
    lage: "am nördlichsten Punkt der Donau, wo der Strom auf den Bayerischen Wald trifft",
    praegung: "das Donautal liegt im Windschatten der Fränkischen Alb und gehört zu den trockeneren Gegenden Bayerns",
    zweitens: "im Tal sammelt sich an klaren Nächten Kaltluft, sodass Nebel und Frost länger halten als auf den Höhen",
  },
  remscheid: {
    land: "Nordrhein-Westfalen",
    lage: "auf den Höhen des Bergischen Landes über dem Wuppertal",
    praegung: "die Höhenlage im Bergischen Land fängt die atlantische Westluft an der ersten Steigung ab, und sie regnet sich hier ab",
    zweitens: "im Winter fällt oben Schnee, wo im Rheintal wenige Kilometer westlich Regen fällt",
  },
  reutlingen: {
    land: "Baden-Württemberg",
    lage: "am Fuß der Schwäbischen Alb, wo die Echaz aus dem Albtrauf tritt",
    praegung: "der Albtrauf hebt die Luft an, sodass an der Steilkante mehr Niederschlag fällt als im Vorland",
    zweitens: "bei Südwestwind kommt die Luft als warmer Fallwind von der Alb herunter und macht die Stadt auffällig mild",
  },
  rheine: {
    land: "Nordrhein-Westfalen",
    lage: "an der Ems im nördlichen Münsterland, nahe der niederländischen Grenze",
    praegung: "das flache, nach Westen offene Münsterland fängt die atlantische Feuchtigkeit als Erstes ab",
    zweitens: "im Emstal sammelt sich an klaren Nächten Kaltluft, und über dem Wasser steht am Morgen Nebel",
  },
  rosenheim: {
    land: "Bayern",
    lage: "im Inntal im Alpenvorland, unmittelbar vor den Bayerischen Alpen",
    praegung: "das Inntal ist eine der klassischen Föhngassen Deutschlands: bei Südlage fällt warme, trockene Luft aus den Alpen herab",
    zweitens: "bei Nordstaulagen regnet oder schneit es dagegen tagelang, weil die Berge die feuchte Luft festhalten",
  },
  rostock: {
    land: "Mecklenburg-Vorpommern",
    lage: "an der Warnow wenige Kilometer vor der Ostsee",
    praegung: "die Ostsee hält die Winter mild und die Sommer kühl, und auflandiger Wind drückt die Seeluft weit ins Land",
    zweitens: "im Frühjahr bremst das kalte Meer die Erwärmung, im Herbst gibt es die gespeicherte Wärme zurück",
  },
  "russelsheim-am-main": {
    land: "Hessen",
    lage: "am Main kurz vor dessen Mündung in den Rhein, mitten im Rhein-Main-Becken",
    praegung: "das vom Taunus abgeschirmte Becken ist einer der wärmsten Winkel Deutschlands, und die Sommer werden heiß",
    zweitens: "bei ruhigem Hochdruckwetter staut sich die Luft zwischen den Flüssen, und Dunst wie Schwüle halten sich hartnäckig",
  },
  saarbrucken: {
    land: "Saarland",
    lage: "im Saartal zwischen Hunsrück und dem lothringischen Grenzland",
    praegung: "die Westlage im Saartal fängt die atlantische Feuchtigkeit früh ab, und der Niederschlag fällt reichlich und über das Jahr verteilt",
    zweitens: "im Talgrund sammelt sich an klaren Nächten Kaltluft, während die Hänge darüber milder bleiben",
  },
  salzgitter: {
    land: "Niedersachsen",
    lage: "zwischen Harzvorland und Börde, am Salzgitterschen Höhenzug",
    praegung: "die Lage im Regenschatten des Harzes hält den Niederschlag niedrig, und die Bördeböden zählen zu den fruchtbarsten Deutschlands",
    zweitens: "der Höhenzug im Stadtgebiet sorgt dafür, dass sich das Wetter zwischen den Stadtteilen spürbar unterscheidet",
  },
  "sankt-augustin": {
    land: "Nordrhein-Westfalen",
    lage: "an der Sieg in der Köln-Bonner Bucht, vor dem Siebengebirge",
    praegung: "das Siebengebirge im Süden schirmt die Bucht ab, und darin liegt eine der mildesten Gegenden Deutschlands",
    zweitens: "über Sieg und Rhein bildet sich an ruhigen Herbstmorgen beständiger Nebel",
  },
  "schwabisch-gmund": {
    land: "Baden-Württemberg",
    lage: "im Remstal am Nordrand der Schwäbischen Alb",
    praegung: "der Albtrauf im Süden zwingt die Luft nach oben, sodass Schauer und Gewitter sich über den Höhen verstärken",
    zweitens: "im Remstal sammelt sich an klaren Nächten Kaltluft, und der Nebel hält sich morgens länger als an den Hängen",
  },
  schweinfurt: {
    land: "Bayern",
    lage: "am Main im Schweinfurter Becken zwischen Rhön, Haßbergen und Steigerwald",
    praegung: "das Becken liegt gleich mehrfach im Regenschatten und gehört zu den trockensten Gegenden Bayerns",
    zweitens: "die Sommer werden heiß, und bei Hochdruck staut sich die Wärme im Maintal",
  },
  schwerin: {
    land: "Mecklenburg-Vorpommern",
    lage: "zwischen dem Schweriner See und weiteren Seen im westlichen Mecklenburg",
    praegung: "die Lage zwischen Nord- und Ostsee macht das Wetter maritim, ohne dass eine Küste direkt vor der Tür liegt",
    zweitens: "das Wasser der Seen hält die Nächte im Sommer milder und verzögert im Frühjahr die Erwärmung",
  },
  siegen: {
    land: "Nordrhein-Westfalen",
    lage: "im engen Siegtal mitten im Rothaargebirge",
    praegung: "das Siegerland gehört zu den niederschlagsreichsten Gegenden Deutschlands, weil das Rothaargebirge die Westluft anhebt",
    zweitens: "im engen Tal sammelt sich Kaltluft, während auf den Höhen ringsum der Schnee oft Wochen länger liegt",
  },
  sindelfingen: {
    land: "Baden-Württemberg",
    lage: "auf den Höhen zwischen Schwarzwaldrand und Schönbuch, westlich von Stuttgart",
    praegung: "die Hochfläche liegt deutlich über dem Neckartal, und Wind wie Kälte treffen sie zuerst",
    zweitens: "Schnee bleibt hier öfter liegen als unten im Kessel, und der Frühling beginnt eine Spur später",
  },
  solingen: {
    land: "Nordrhein-Westfalen",
    lage: "auf den Höhen des Bergischen Landes über Wupper und Rhein",
    praegung: "die Höhenlage fängt die atlantische Feuchtigkeit ab, sodass hier deutlich mehr Regen fällt als in der Rheinebene darunter",
    zweitens: "im Winter liegt die Schneefallgrenze häufig zwischen Stadt und Rheintal – oben Schnee, unten Regen",
  },
  stolberg: {
    land: "Nordrhein-Westfalen",
    lage: "in den engen Tälern von Inde und Vicht am Nordrand der Eifel",
    praegung: "der Eifelrand fängt die atlantischen Fronten früh ab, und an ihm fällt mehr Niederschlag als in der Börde dahinter",
    zweitens: "in den engen Tälern sammelt sich Kaltluft, während es auf den Höhen darüber gleichzeitig milder sein kann",
  },
  stralsund: {
    land: "Mecklenburg-Vorpommern",
    lage: "am Strelasund gegenüber von Rügen, unmittelbar an der Ostsee",
    praegung: "Rügen liegt wie ein Riegel davor und nimmt der offenen Ostsee die Wucht, ehe sie den schmalen Sund erreicht",
    zweitens: "die Gegend zählt zu den sonnenreichsten Deutschlands, weil die Ostsee im Sommer die Wolkenbildung bremst",
  },
  stuttgart: {
    land: "Baden-Württemberg",
    lage: "in einem Talkessel des Neckars zwischen weinbewachsenen Hängen",
    praegung: "die Kessellage staut im Sommer die Wärme und im Winter die abgestandene Luft, weshalb der Luftaustausch hier ein Dauerthema ist",
    zweitens: "die Sommer gehören zu den wärmsten Deutschlands, und die umliegenden Höhen fangen mehr Regen ab als der Talboden",
  },
  trier: {
    land: "Rheinland-Pfalz",
    lage: "im Moseltal zwischen Eifel und Hunsrück, nahe der luxemburgischen Grenze",
    praegung: "das geschützte Moseltal ist so mild, dass hier seit der Römerzeit Wein wächst – die Hänge ringsum sind nach Süden geneigt",
    zweitens: "über dem Fluss hält sich im Herbst zäher Nebel, der in der engen Talung lange braucht, bis er sich löst",
  },
  troisdorf: {
    land: "Nordrhein-Westfalen",
    lage: "zwischen Sieg und Wahner Heide in der Köln-Bonner Bucht",
    praegung: "die sandigen Böden der Heide erwärmen sich rasch und kühlen ebenso schnell wieder aus",
    zweitens: "die Bucht ringsum zählt zu den mildesten Landstrichen Deutschlands, und der Winter bringt selten eine haltbare Schneedecke",
  },
  tubingen: {
    land: "Baden-Württemberg",
    lage: "am Neckar zwischen Schönbuch und Schwäbischer Alb",
    praegung: "das Neckartal liegt windgeschützt zwischen Wald und Albtrauf, während an der Alb mehr Niederschlag fällt",
    zweitens: "an klaren Nächten fließt Kaltluft von der Alb ins Tal, und über dem Fluss steht am Morgen Nebel",
  },
  ulm: {
    land: "Baden-Württemberg",
    lage: "an der Donau, wo der Strom die Schwäbische Alb verlässt und von Süden die Iller mündet",
    praegung: "im Winter staut sich Kaltluft in der Donauebene, sodass Nebel und Frost hartnäckig sind",
    zweitens: "die Sommer sind warm, und von den Höhen der Alb ziehen am Nachmittag Gewitter ins Tal",
  },
  unna: {
    land: "Nordrhein-Westfalen",
    lage: "am Hellweg vor dem Haarstrang, am Südostrand der Westfälischen Bucht",
    praegung: "der Haarstrang im Süden ist die erste Stufe zum Sauerland, und an ihr verstärken sich Schauer, die über die Stadt hinweggezogen sind",
    zweitens: "auf dem Lössboden des Hellwegs bleibt es trockener als in den Tälern südlich davon",
  },
  velbert: {
    land: "Nordrhein-Westfalen",
    lage: "auf den Höhen des Niederbergischen Landes zwischen Ruhrtal und Rheinebene",
    praegung: "zwischen Ruhrtal und Rheinebene liegt die Stadt auf dem höchsten Punkt, und die Luft muss von beiden Seiten zu ihr aufsteigen",
    zweitens: "auf diesem Rücken bleibt der Winter länger kalt als unten an den Flüssen, und der Schnee hält entsprechend länger",
  },
  viersen: {
    land: "Nordrhein-Westfalen",
    lage: "am linken Niederrhein im Quellgebiet der Niers, nahe der niederländischen Grenze",
    praegung: "zwischen hier und der Nordsee liegt nichts Höheres, und so kommt die Seeluft nahezu unverändert an",
    zweitens: "in den feuchten Niederungen der Niers steht im Herbst und Winter häufig Nebel",
  },
  "villingen-schwenningen": {
    land: "Baden-Württemberg",
    lage: "auf der Baar zwischen Schwarzwald und Schwäbischer Alb",
    praegung: "die Baar ist eine Hochmulde zwischen zwei Gebirgen und zählt zu den kältesten besiedelten Landschaften Deutschlands",
    zweitens: "in klaren Nächten sammelt sich die Kaltluft in der Mulde, sodass der Frost früh einsetzt und lange bleibt",
  },
  weimar: {
    land: "Thüringen",
    lage: "an der Ilm am Ostrand des Thüringer Beckens",
    praegung: "das Thüringer Becken liegt im doppelten Regenschatten von Harz und Thüringer Wald und ist eine der trockensten Landschaften Deutschlands",
    zweitens: "im Winter hält sich im Becken tagelang Hochnebel, während die Höhen darüber in der Sonne liegen",
  },
  wesel: {
    land: "Nordrhein-Westfalen",
    lage: "am Niederrhein, wo die Lippe in den Rhein mündet",
    praegung: "die weite, flache Rheinniederung setzt dem Westwind nichts entgegen, und Sturmtiefs erreichen sie mit voller Kraft",
    zweitens: "an den Flüssen steht im Herbst und Winter häufig Nebel, der sich in der windstillen Niederung lange hält",
  },
  wetzlar: {
    land: "Hessen",
    lage: "an der Lahn, wo sie zwischen Westerwald und Taunus das Hügelland durchschneidet",
    praegung: "das Lahntal liegt geschützt zwischen den Mittelgebirgen, an deren Hängen deutlich mehr Niederschlag fällt",
    zweitens: "an klaren Nächten sammelt sich im Tal Kaltluft, und der Nebel über dem Fluss hält bis in den Vormittag",
  },
  wiesbaden: {
    land: "Hessen",
    lage: "am Südhang des Taunus, wo der Rhein von West nach Süd umbiegt",
    praegung: "der Taunus schirmt die Stadt nach Norden ab, und die nach Süden geneigte Hanglage macht sie zu einer der mildesten Deutschlands",
    zweitens: "die geschützte Lage lässt den Wind schwach bleiben, und im Sommer staut sich die Wärme am Hang",
  },
  wilhelmshaven: {
    land: "Niedersachsen",
    lage: "am Jadebusen unmittelbar an der Nordsee",
    praegung: "offene See vor der Stadt bedeutet milde Winter, kühle Sommer und Wind an fast jedem Tag des Jahres",
    zweitens: "bei auflandigem Nordwest drückt das Wasser in den Jadebusen, und dann wird die Sturmflut zum Thema",
  },
  witten: {
    land: "Nordrhein-Westfalen",
    lage: "im Ruhrtal am Südrand des Ruhrgebiets, vor dem Ardeygebirge",
    praegung: "das Ardeygebirge im Süden hebt die Luft an, sodass über seinen Höhen mehr Regen fällt als in der Talsohle",
    zweitens: "im eingeschnittenen Flusstal bleibt der Wind schwach, und der Nebel über dem Wasser hält sich bis in den Vormittag",
  },
  wolfsburg: {
    land: "Niedersachsen",
    lage: "an der Aller am Rand der Lüneburger Heide, am Mittellandkanal",
    praegung: "die Lage im norddeutschen Binnenland mischt maritimes und kontinentales Wetter, mit weniger Regen als im Westen",
    zweitens: "über den sandigen Böden der Heide erwärmt sich die Luft im Sommer rasch, während die Nächte stark abkühlen",
  },
  worms: {
    land: "Rheinland-Pfalz",
    lage: "am Rhein in der Oberrheinischen Tiefebene, mitten in Rheinhessen",
    praegung: "der Oberrheingraben staut die Wärme, und die Gegend zählt regelmäßig zu den trockensten Deutschlands",
    zweitens: "Hitze und geringe Niederschlagsmengen machen diesen Streifen zu einem der ältesten Weinbaugebiete des Landes",
  },
  wuppertal: {
    land: "Nordrhein-Westfalen",
    lage: "im engen Tal der Wupper mitten im Bergischen Land",
    praegung: "das Bergische Land hebt die atlantische Westluft an, und sie regnet sich hier ab – die Stadt zählt zu den niederschlagsreichsten Deutschlands",
    zweitens: "im engen Tal bleibt der Wind schwach, während es auf den Höhen der Stadtteile deutlich frischer weht",
  },
  wurzburg: {
    land: "Bayern",
    lage: "im Maintal zwischen Steigerwald und Spessart, umgeben von Weinbergen",
    praegung: "das Maindreieck liegt im Regenschatten des Spessarts und zählt zu den wärmsten und trockensten Gegenden Deutschlands",
    zweitens: "im Sommer staut sich die Hitze zwischen den Talhängen, und die Weinlagen leben von der langen Sonnenscheindauer",
  },
  zwickau: {
    land: "Sachsen",
    lage: "an der Zwickauer Mulde am Westfuß des Erzgebirges",
    praegung: "der Westwind muss vor dem Erzgebirge aufsteigen, und ein Teil seiner Feuchtigkeit bleibt schon über dem Muldetal zurück",
    zweitens: "im Muldetal sammelt sich Kaltluft, während im Gebirge darüber der Schnee deutlich länger liegt",
  },
};

/** Die Bundesländer, die in dieser Tabelle vorkommen – der Prüfwert für den Wächter, der
 *  einen Tippfehler im Landesnamen sonst nie bemerken würde. */
export const DE_BUNDESLAENDER: readonly string[] = [
  "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen",
  "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz",
  "Saarland", "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen",
];

/** Fakten zu einem Slug, oder `undefined` – der Aufrufer lässt den Absatz dann weg. */
export function deStadtFakten(slug: string | undefined): DeStadtFakten | undefined {
  return slug ? DE_STADT_FAKTEN[slug.toLowerCase()] : undefined;
}
