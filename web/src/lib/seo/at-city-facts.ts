// ORTSFAKTEN FÜR ÖSTERREICHISCHE STÄDTE – auf Deutsch, und zwar auf ÖSTERREICHISCHEM Deutsch.
//
// ── DAS ß IST DER UNTERSCHIED ZUR SCHWESTERDATEI ─────────────────────────────────────────────
//
// `ch-city-facts` und `li-city-facts` schreiben kein ß – Schweizer Hochdeutsch kennt es nicht,
// und Liechtenstein folgt der Schweizer Schreibung. Österreich schreibt es wie Deutschland.
// Dieselbe Sprache, dieselbe Schicht, zwei Orthografien, und ein Wächter prüft beide Richtungen.
//
// Für die GEMEINSAMEN Vorlagen in `alpine-city-copy` folgt daraus eine Bauregel: dort darf gar
// kein ß-Wort vorkommen, weil ein und derselbe Satz in Wien und in Zürich erscheint. „das heißt"
// ginge in Wien und wäre in Zürich falsch, „das heisst" umgekehrt. Die Vorlagen weichen deshalb
// aus – „das bedeutet", „häufig" statt „regelmäßig", „hoch" statt „groß". In DIESER Datei und in
// den Faktensätzen der Schwesterdateien gilt dagegen die Schreibung des jeweiligen Landes.
//
// ── WAS GEMESSEN WURDE (09.10.2026) ──────────────────────────────────────────────────────────
//
// Trends geo=AT, Anker `wetter` = 56,8:
//
//     wetter morgen 53,4 · heute 11,3 · 16 tage 11,0 · 14 tage 7,6 · 7 tage 5,3
//     bergfex 4,6 · regenradar 1,4 · meteo 0,9 · pollen 0 · uv index 0 · luftqualität 0
//
// `meteo` ist in Österreich tot (0,9) – in der Schweiz liegt es bei 23,8. Österreich sucht
// einsprachig „wetter". Und `bergfex` steht in **19 von 20** Autovervollständigungen, oft auf
// Rang 1; das ist eine stärkere Markenpräsenz als SRF in der Schweiz (8 von 15).
//
// DIE ENTITÄT IST DAS BUNDESLAND. bergfex beschreibt Innsbruck als „Innsbruck, Tirol,
// Österreich, 580 m" – Region, Land und HÖHE, genau das Schweizer Paar mit anderem Namen.
// wetter.at führt es im Pfad (`/oesterreich/tirol/innsbruck`), wetter.ORF.at ebenso. In der
// Anfrage taucht es dort auf, wo der Name mehrdeutig ist: `wetter salzburg stadt` (Stadt gegen
// Land), `wetter leoben steiermark`, `wetter sölden tirol`.
//
// ── WARUM DIE PRÄPOSITION IM FELD STEHT UND NICHT IN DER VORLAGE ─────────────────────────────
//
// Die neun Bundesländer verlangen drei verschiedene Präpositionen: „in Tirol", aber „im
// Burgenland", „in der Steiermark", „im Land Salzburg". Eine Vorlage, die nur den Namen
// einsetzt, kann das nicht wissen. `regionIn` trägt deshalb die fertige Umstandsangabe – und
// dieselbe Lösung trägt in der Schweiz die Kantone und in Liechtenstein das Land.
//
// „im Land Salzburg" ist zudem keine Umständlichkeit, sondern die gemessene Unterscheidung:
// `wetter salzburg stadt` steht in der Autovervollständigung auf Rang 1, weil Stadt und
// Bundesland denselben Namen tragen.
//
// Höhe und Bundesland stammen aus der Open-Meteo-Geokodierung, aufgelöst über die
// LIVE-KOORDINATEN der jeweiligen Seite – nicht über die Namenssuche mit der größten
// Einwohnerzahl. Die hätte für `gmund` Oberösterreich geliefert, während die Seite bei
// 48,77/14,98 liegt, also auf Gmünd im Waldviertel zeigt.
import type { AlpineStadtFakten } from "./alpine-city-types";

/** Schlüssel ist der SLUG aus `/weather/austria/<slug>` – am 09.10.2026 gegen die Live-Seite
 *  geprüft: Status, robots, Canonical und H1 je Eintrag.
 *
 *  NICHT enthalten sind die 26 Stadtbezirke, die die Sitemap als Orte führt (Favoriten,
 *  Donaustadt, Floridsdorf, Ottakring … für Wien, Geidorf, Gries, Jakomini für Graz, Hötting
 *  und Pradl für Innsbruck). Sie sind am Namen nicht von einer Kleinstadt zu unterscheiden und
 *  würden sich zu zwanzigst den Wettertext Wiens teilen. */
export const atStadtFakten: Record<string, AlpineStadtFakten> = {
  // ── Die neun Landeshauptstädte ────────────────────────────────────────────────────────────
  vienna: {
    kt: "", hoehe: 171,
    de: {
      regionIn: "im Bundesland Wien",
      lage: "am Ostrand der Alpen, wo sich das Wiener Becken zur pannonischen Tiefebene öffnet",
      praegung: "Die Stadt liegt im Übergang zwischen alpinem und pannonischem Klima, und das zeigt sich an trockenen, heißen Sommern und an einer Jahresniederschlagsmenge, die deutlich unter der von Salzburg liegt",
      zweitens: "Zwischen Wienerwald und Ebene entsteht eine Düse, die den Nordwestwind beschleunigt – die windstärkste Lage unter den österreichischen Großstädten",
    },
  },
  graz: {
    kt: "", hoehe: 362,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Becken an der Mur, von Hügelzügen nach Norden und Westen gedeckt",
      praegung: "Das nach Süden offene Becken fängt submediterrane Luft ein und bringt die wärmsten Herbsttage des Landes",
      zweitens: "Dieselbe Kessellage bezahlt sich im Winter: unter einer Inversion staut sich die Luft tagelang, und die Feinstaubwerte gehören dann zu den höchsten Österreichs",
    },
  },
  linz: {
    kt: "", hoehe: 266,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Donautal am Durchbruch zwischen Mühlviertel und Alpenvorland",
      praegung: "Das Flusstal sammelt an ruhigen Herbstnächten die Kaltluft, und zäher Nebel hält sich hier länger als auf den Höhen des Mühlviertels",
      zweitens: "Nach Süden hin steigt das Gelände zum Alpenvorland an, was bei Nordstaulagen für mehr Niederschlag sorgt als im Donautal flussabwärts",
    },
  },
  salzburg: {
    kt: "", hoehe: 424,
    de: {
      regionIn: "im Land Salzburg",
      lage: "am Nordrand der Kalkalpen, zwischen Mönchsberg und Kapuzinerberg",
      praegung: "Direkt vor der ersten Kette der Alpen steigt jede Nordwestströmung an, und daraus folgt die höchste Niederschlagsmenge unter den österreichischen Landeshauptstädten",
      zweitens: "Der feine Dauerregen, der dabei entsteht, hat einen eigenen Namen in der Stadt, und er fällt vor allem im Sommerhalbjahr",
    },
  },
  innsbruck: {
    kt: "", hoehe: 570,
    de: {
      regionIn: "in Tirol",
      lage: "im Inntal zwischen Nordkette und Patscherkofel",
      praegung: "Die Stadt ist eine der klassischen Föhnlagen des Alpenraums: fällt die Südströmung über den Hauptkamm ab, steigt die Temperatur im Winter binnen Stunden zweistellig",
      zweitens: "Das enge Tal mit Bergen von über zweitausend Metern auf beiden Seiten verkürzt den Tag im Winter erheblich, und die Sonne erreicht die Talsohle Monate lang nur flach",
    },
  },
  "klagenfurt-am-worthersee": {
    kt: "", hoehe: 450,
    de: {
      regionIn: "in Kärnten",
      lage: "im abflussarmen Becken am Ostende des Wörthersees",
      praegung: "Das Klagenfurter Becken ist die berüchtigtste Kältefalle des österreichischen Flachlands: in klaren Winternächten sammelt sich die Kaltluft, und die Tiefstwerte unterbieten die der Alpentäler ringsum",
      zweitens: "Im Sommer kehrt sich die Lage um – der See wärmt sich stark auf, und die Zahl der Badetage übertrifft die jeder anderen Landeshauptstadt",
    },
  },
  bregenz: {
    kt: "", hoehe: 405,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Ostufer des Bodensees, am Fuß des Pfänders",
      praegung: "Der große Wasserkörper im Westen mildert die Winter und dämpft die Sommerhitze, wie es sonst keine Lage in Österreich erlebt",
      zweitens: "Zugleich steigt der Pfänder unmittelbar hinter der Stadt auf, und Nordweststau an seiner Flanke bringt eine der höchsten Niederschlagssummen des Landes",
    },
  },
  eisenstadt: {
    kt: "", hoehe: 182,
    de: {
      regionIn: "im Burgenland",
      lage: "am Südhang des Leithagebirges, über der Ebene zum Neusiedler See",
      praegung: "Dies ist die wärmste und trockenste Ecke Österreichs: pannonisches Klima mit heißen Sommern, milden Wintern und einer Jahresniederschlagsmenge unter der Hälfte der von Salzburg",
      zweitens: "Der Hang im Rücken fängt die Sonne, und die Reben reichen bis an den Stadtrand heran",
    },
  },
  "sankt-polten": {
    kt: "", hoehe: 265,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Traisental am Übergang vom Alpenvorland zum Wienerwald",
      praegung: "Die Lage zwischen Voralpen und Ebene bringt ein Mischklima, das weder die Niederschläge des Alpenrands noch die Trockenheit des Ostens ganz erreicht",
      zweitens: "In der Flussniederung sammelt sich an windstillen Nächten Kaltluft, und der erste Frost kommt früher als auf den umliegenden Höhen",
    },
  },

  // ── Kärnten und Steiermark ────────────────────────────────────────────────────────────────
  villach: {
    kt: "", hoehe: 494,
    de: {
      regionIn: "in Kärnten",
      lage: "an der Drau, wo Gailtal und Drautal zusammentreffen",
      praegung: "Über die Karawanken greift mediterraner Einfluss bis hierher durch, und die Sonnenscheindauer übertrifft die des Klagenfurter Beckens deutlich",
      zweitens: "Bei südlicher Anströmung staut sich feuchte Mittelmeerluft an den Gebirgszügen, und die Niederschläge fallen dann in kurzer Zeit und kräftig",
    },
  },
  wolfsberg: {
    kt: "", hoehe: 461,
    de: {
      regionIn: "in Kärnten",
      lage: "im Lavanttal zwischen Koralpe und Saualpe",
      praegung: "Das beidseitig von Mittelgebirgen gefasste Tal liegt im Regenschatten und ist eine der trockeneren Lagen Kärntens",
      zweitens: "Die Talachse von Nord nach Süd leitet Kaltluft aus den Bergen ab, was die Nächte auch im Sommer frisch hält",
    },
  },
  leoben: {
    kt: "", hoehe: 543,
    de: {
      regionIn: "in der Steiermark",
      lage: "in der Murschleife zwischen Hochschwab und Gleinalpe",
      praegung: "Das enge Tal mit Bergen auf beiden Seiten ist eine ausgeprägte Inversionslage, und im Winter liegt die Stadt oft tagelang unter einer Dunstschicht",
      zweitens: "Über dem Talboden bricht die Sonne an solchen Tagen erst spät durch, während die Hänge ein paar hundert Meter höher schon frei sind",
    },
  },

  // ── Vorarlberg ────────────────────────────────────────────────────────────────────────────
  dornbirn: {
    kt: "", hoehe: 437,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Ostrand der Rheinebene, vor dem Eingang zum Bregenzerwald",
      praegung: "Die Stadt steht genau dort, wo die feuchte Nordwestluft auf den ersten Anstieg trifft, und das macht sie zu einer der niederschlagsreichsten Lagen Österreichs",
      zweitens: "Die flache Ebene im Westen lässt an klaren Nächten die Kaltluft abfließen, sodass die Fröste schwächer ausfallen als in den Seitentälern",
    },
  },
  feldkirch: {
    kt: "", hoehe: 526,
    de: {
      regionIn: "in Vorarlberg",
      lage: "an der Talenge, wo die Ill aus dem Walgau in die Rheinebene tritt",
      praegung: "Die Enge bündelt die Südströmung, und der Föhn setzt sich hier oft durch, wenn die Rheinebene weiter nördlich noch im Hochnebel liegt",
      zweitens: "Dieselbe Engstelle staut im Gegenzug die Kaltluft des Walgaus, was die Winternächte kälter ausfallen lässt als an der offenen Ebene",
    },
  },
  lustenau: {
    kt: "", hoehe: 405,
    de: {
      regionIn: "in Vorarlberg",
      lage: "auf dem flachen Talboden der Rheinebene, unmittelbar an der Schweizer Grenze",
      praegung: "Die Ebene ohne jedes schützende Relief ist eine der nebelreichsten Lagen Vorarlbergs, und die Hochnebeldecke hält sich im Spätherbst oft ganztägig",
      zweitens: "Zum Bodensee hin offen, bekommt der Ort die auflandigen Winde ungebremst ab",
    },
  },
  hohenems: {
    kt: "", hoehe: 522,
    de: {
      regionIn: "in Vorarlberg",
      lage: "zwischen Schlossberg und Rheinebene, am Fuß der ersten Felswand",
      praegung: "Der Fels im Rücken speichert die Tageswärme und gibt sie abends ab, was die Spätsommerabende hier milder macht als auf dem offenen Talboden",
      zweitens: "Bei Nordwestlagen steigt die Luft an derselben Wand auf, und der Niederschlag fällt höher aus als wenige Kilometer westlich",
    },
  },
  bludenz: {
    kt: "", hoehe: 567,
    de: {
      regionIn: "in Vorarlberg",
      lage: "im Talkessel, in dem fünf Täler zusammenlaufen",
      praegung: "Der Knotenpunkt mehrerer Täler macht das Wetter hier schwerer vorhersagbar als anderswo: je nach Anströmung entscheidet ein anderes Tal, welche Luft ankommt",
      zweitens: "Aus dem Süden greift der Föhn durch das Montafon herein und räumt die Bewölkung oft innerhalb einer Stunde ab",
    },
  },

  // ── Tirol und Salzburg ────────────────────────────────────────────────────────────────────
  telfs: {
    kt: "", hoehe: 637,
    de: {
      regionIn: "in Tirol",
      lage: "im Oberinntal am Fuß der Mieminger Kette",
      praegung: "Die Talweitung westlich von Innsbruck liegt höher und offener, was die Nächte kühler und die Sonnenscheindauer länger ausfallen lässt",
      zweitens: "Der Föhn aus dem Süden erreicht auch diesen Talabschnitt, verliert auf dem Weg aber an Kraft gegenüber dem Inntal weiter östlich",
    },
  },
  "saalfelden-am-steinernen-meer": {
    kt: "", hoehe: 748,
    de: {
      regionIn: "im Land Salzburg",
      lage: "im Becken zwischen Steinernem Meer und Leoganger Steinbergen",
      praegung: "Auf knapp 750 Metern und ringsum von Kalkstöcken umstellt, ist dies eine der ausgeprägten Kältelagen des Landes – in klaren Winternächten sackt die Temperatur tief ab",
      zweitens: "Die Kalkwände im Norden stauen jede Nordwestströmung, und die Schneedecke hält sich im Becken länger als in vergleichbarer Höhe weiter östlich",
    },
  },

  // ── Oberösterreich ────────────────────────────────────────────────────────────────────────
  wels: {
    kt: "", hoehe: 317,
    de: {
      regionIn: "in Oberösterreich",
      lage: "auf der Welser Heide, der weiten Schotterebene an der Traun",
      praegung: "Die flache, trockene Schotterebene heizt sich im Sommer stark auf und kühlt in klaren Nächten ebenso schnell wieder aus",
      zweitens: "Ohne Relief, das die Luft anhebt, fällt hier weniger Niederschlag als im nahen Alpenvorland",
    },
  },
  steyr: {
    kt: "", hoehe: 290,
    de: {
      regionIn: "in Oberösterreich",
      lage: "dort, wo die Enns den gleichnamigen Fluss aufnimmt, am Nordrand der Voralpen",
      praegung: "Die beiden Flusstäler leiten Kaltluft aus den Voralpen heran, und die Nächte bleiben kühler als im offenen Alpenvorland",
      zweitens: "Nach Süden hin steigt das Gelände rasch an, sodass Staulagen hier früher Niederschlag bringen als in der Ebene flussabwärts",
    },
  },
  traun: {
    kt: "", hoehe: 273,
    de: {
      regionIn: "in Oberösterreich",
      lage: "am gleichnamigen Fluss südlich der Landeshauptstadt, im flachen Alpenvorland",
      praegung: "Die Lage im Flussniederungsbereich macht den Ort nebelanfällig, besonders im Spätherbst, wenn die Sonne die Decke nicht mehr aufbricht",
      zweitens: "Zwischen Fluss und Ebene fehlt jede Erhebung, die den Wind bremsen könnte, und Westlagen kommen ungedämpft an",
    },
  },

  // ── Niederösterreich ──────────────────────────────────────────────────────────────────────
  "wiener-neustadt": {
    kt: "", hoehe: 270,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Steinfeld, der trockenen Schotterebene südlich des Wiener Beckens",
      praegung: "Das Steinfeld ist eine der trockensten Gegenden Österreichs, und der durchlässige Schotterboden verstärkt die Trockenheit zusätzlich",
      zweitens: "Zwischen Rosaliengebirge und Leithagebirge entsteht eine Lücke, durch die der Wind nahezu ungebremst streicht",
    },
  },
  baden: {
    kt: "", hoehe: 230,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Thermenlinie am Ostrand des Wienerwalds",
      praegung: "Der nach Osten abfallende Hang liegt windgeschützt und sonnig, und die Reben stehen deshalb bis dicht an die Stadt heran",
      zweitens: "Die pannonische Ebene im Osten bringt im Sommer trockene Hitze, während der Wienerwald im Rücken die Nächte etwas abkühlt",
    },
  },
  modling: {
    kt: "", hoehe: 222,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Austritt der Mödlingbach-Klause aus dem Wienerwald",
      praegung: "Am Übergang vom bewaldeten Hügelland zur offenen Ebene mischen sich zwei Wetterlagen, und Gewitter aus dem Wienerwald entladen sich häufig genau über diesem Streifen",
      zweitens: "Der Kalkboden der Thermenlinie speichert Wärme und macht die Lage zu einer der frühesten im Frühjahr",
    },
  },
  klosterneuburg: {
    kt: "", hoehe: 192,
    de: {
      regionIn: "in Niederösterreich",
      lage: "zwischen Donau und den Weinhängen des Wienerwalds",
      praegung: "Der Fluss im Osten und der bewaldete Hang im Westen ergeben eine geschützte Lage mit milden Wintern für diese Breite",
      zweitens: "Durch das Donautal zieht der Wind in der Längsachse, und Nordwestlagen bringen hier spürbar stärkere Böen als im Wiener Becken",
    },
  },
  stockerau: {
    kt: "", hoehe: 171,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Nordufer der Donau, am Rand der Au und des Weinviertels",
      praegung: "Die weite Ebene liegt im Einflussbereich des pannonischen Klimas mit trockenen Sommern und kalten, aber schneearmen Wintern",
      zweitens: "Über den Donauauen bildet sich an ruhigen Herbstnächten zuverlässig Nebel, der sich erst im Lauf des Vormittags lichtet",
    },
  },
  amstetten: {
    kt: "", hoehe: 277,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Mostviertel zwischen Ybbs und Url, im hügeligen Alpenvorland",
      praegung: "Das Alpenvorland bekommt von beiden Seiten etwas ab: Staulagen aus Nordwest bringen Niederschlag, östliche Lagen bringen die Trockenheit des Wiener Beckens",
      zweitens: "In den Mulden zwischen den Hügeln sammelt sich an klaren Nächten Kaltluft, und Spätfröste treffen die Obstgärten dort härter als auf den Kuppen",
    },
  },
  perchtoldsdorf: {
    kt: "", hoehe: 257,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Südrand des Wienerwalds, unmittelbar an der Stadtgrenze der Bundeshauptstadt",
      praegung: "Die Hanglage über der Ebene liegt windgeschützt nach Westen und offen nach Osten, was lange, warme Herbste begünstigt",
      zweitens: "Von den bewaldeten Höhen fließt nachts kühle Luft herab, sodass die Sommernächte milder bleiben als wenige Kilometer weiter östlich",
    },
  },
  "krems-an-der-donau": {
    kt: "", hoehe: 195,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Ostausgang der Wachau, wo sich das Donautal zum Tullnerfeld öffnet",
      praegung: "Das enge Durchbruchstal im Westen und die offene Ebene im Osten treffen hier aufeinander, und die wärmespeichernden Terrassen tragen Reben bis an den Fluss",
      zweitens: "Durch das Tal zieht der Wind in der Längsachse, was die Luft trocken hält und Spätfröste im Weinbau abmildert",
    },
  },

  // ── Tirol: Inntal, Seitentäler und die Hochlagen ──────────────────────────────────────────
  //
  // Die Höhenspanne dieses Blocks ist die größte der Tabelle: von Kufstein auf 483 m bis Ischgl
  // auf 1.378 m. In einem Gebirgsland ist die Höhe kein Beiwerk, sondern die Hauptangabe — sie
  // entscheidet über die Form des Niederschlags, über die Länge der Schneedecke und darüber,
  // ob ein Ort unter oder über der winterlichen Inversion liegt.
  kufstein: {
    kt: "", hoehe: 483,
    de: {
      regionIn: "in Tirol",
      lage: "an der Talenge des Unterinntals vor der bayerischen Grenze",
      praegung: "Dies ist der tiefstgelegene Punkt Tirols, und die nach Norden offene Talenge lässt die wärmere Luft des Alpenvorlands herein",
      zweitens: "Bei Südwind greift der Föhn durch das Inntal bis hierher durch und räumt die Bewölkung oft innerhalb einer Stunde ab",
    },
  },
  worgl: {
    kt: "", hoehe: 506,
    de: {
      regionIn: "in Tirol",
      lage: "im Unterinntal, wo die Brixentaler Ache in den Inn mündet",
      praegung: "Am Zusammentreffen zweier Täler mischen sich zwei Luftkörper, und die Bewölkung wechselt hier rascher als in einem geschlossenen Talabschnitt",
      zweitens: "Die Talsohle sammelt in klaren Nächten Kaltluft aus beiden Seitentälern, sodass die Tiefstwerte unter denen der Hanglagen bleiben",
    },
  },
  schwaz: {
    kt: "", hoehe: 537,
    de: {
      regionIn: "in Tirol",
      lage: "im Unterinntal zwischen Kellerjoch und den Wänden des Karwendels",
      praegung: "Die hohen Wände auf beiden Seiten verkürzen den Tag im Winterhalbjahr deutlich, und die Sonne erreicht die Talsohle monatelang nur flach",
      zweitens: "Dieselben Wände schirmen gegen Nordwest ab, weshalb die Niederschlagssumme unter der des nahen Alpennordrands bleibt",
    },
  },
  "hall-in-tirol": {
    kt: "", hoehe: 587,
    de: {
      regionIn: "in Tirol",
      lage: "im Inntal östlich der Landeshauptstadt, unter den Wänden des Bettelwurfs",
      praegung: "Der Talabschnitt liegt in derselben Föhnrinne wie Innsbruck, und ein Durchbruch aus dem Süden hebt die Temperatur binnen Stunden zweistellig",
      zweitens: "Zwischen zwei Gebirgszügen eingefasst, bleibt die Luft bei Hochdruck lange stehen, und die Nebeldecke hält sich im Spätherbst oft bis Mittag",
    },
  },
  imst: {
    kt: "", hoehe: 823,
    de: {
      regionIn: "in Tirol",
      lage: "auf einer Terrasse über dem Oberinntal, am Ausgang des Gurgltals",
      praegung: "Die Lage über der Talsohle bringt einen entscheidenden Vorteil im Winter: die Kaltluft sammelt sich unten, und der Ort liegt an Inversionstagen darüber",
      zweitens: "Im Regenschatten der Lechtaler Alpen fällt deutlich weniger Niederschlag als am Alpennordrand wenige Dutzend Kilometer weiter nördlich",
    },
  },
  landeck: {
    kt: "", hoehe: 789,
    de: {
      regionIn: "in Tirol",
      lage: "an der Talgabelung, wo die Sanna aus dem Stanzertal den Inn erreicht",
      praegung: "Die enge Gabelung bündelt die Südströmung, und der Föhn gehört hier zu den häufigsten Wetterlagen des Winterhalbjahrs",
      zweitens: "Das Inntal liegt auf dieser Höhe bereits im inneralpinen Trockengebiet, und die Jahresniederschläge unterbieten die des Alpenrands deutlich",
    },
  },
  lienz: {
    kt: "", hoehe: 681,
    de: {
      regionIn: "in Tirol",
      lage: "im Becken am Zusammenfluss von Isel und Drau, vor den Lienzer Dolomiten",
      praegung: "Südlich des Alpenhauptkamms gilt eine andere Ordnung: die Sonnenscheindauer übertrifft die des Inntals deutlich, und mediterrane Luft greift über das Drautal herein",
      zweitens: "Das geschlossene Becken sammelt in klaren Winternächten die Kaltluft, und die Tiefstwerte fallen dann tiefer aus als die Höhenlage erwarten lässt",
    },
  },
  "sankt-johann-in-tirol": {
    kt: "", hoehe: 659,
    de: {
      regionIn: "in Tirol",
      lage: "im Becken am Fuß der Nordwand des Wilden Kaisers",
      praegung: "Die Kalkwände im Norden stauen jede Nordwestströmung, und daraus folgen hohe Niederschlagssummen und eine lange Schneedecke",
      zweitens: "Das von Bergen umstellte Becken ist zugleich eine ausgeprägte Kältelage, in der die Temperatur in klaren Nächten rasch absackt",
    },
  },
  kitzbuhel: {
    kt: "", hoehe: 751,
    de: {
      regionIn: "in Tirol",
      lage: "zwischen Hahnenkamm und Kitzbüheler Horn, im Tal der Ache",
      praegung: "Die umliegenden Grasberge reichen kaum über zweitausend Meter, weshalb die Schneesicherheit hier stärker von der Wetterlage abhängt als in den Hochtälern des Oberlands",
      zweitens: "Die Lage am Alpennordrand bringt bei Nordstau viel Niederschlag, und im Frühjahr geht er in den mittleren Lagen früh in Regen über",
    },
  },
  mayrhofen: {
    kt: "", hoehe: 633,
    de: {
      regionIn: "in Tirol",
      lage: "am Talschluss des Zillertals, wo vier Gründe auseinanderlaufen",
      praegung: "Am Ende eines langen Nord-Süd-Tals staut sich die Luft bei nördlicher Anströmung, und der Niederschlag fällt kräftiger aus als im unteren Talabschnitt",
      zweitens: "Die hohen Kämme im Süden halten die Mittelmeerluft ab, sodass das Wetter hier vom Alpennordrand bestimmt wird und nicht vom Süden",
    },
  },
  "seefeld-in-tirol": {
    kt: "", hoehe: 1180,
    de: {
      regionIn: "in Tirol",
      lage: "auf dem Hochplateau zwischen Karwendel und Wetterstein, über dem Inntal",
      praegung: "Das Plateau liegt gut sechshundert Meter über der Landeshauptstadt und hat damit ein eigenes Klima: kühlere Sommer, längere Schneedecke und an Inversionstagen Sonne über dem Nebel im Tal",
      zweitens: "Nach Norden offen, fängt die Hochfläche die feuchte Anströmung ab, und die Niederschläge fallen im Winterhalbjahr fast durchweg als Schnee",
    },
  },
  solden: {
    kt: "", hoehe: 1368,
    de: {
      regionIn: "in Tirol",
      lage: "im hinteren Ötztal, umgeben von Dreitausendern und Gletschern",
      praegung: "Auf dieser Höhe im Inneren der Alpen ist der Winter lang und trocken: die Kämme ringsum nehmen den anströmenden Luftmassen auf allen Seiten die Feuchte",
      zweitens: "Die Gletscher in den Seitentälern erzeugen eigene Fallwinde, und die Temperatur zwischen Talboden und Bergstation unterscheidet sich oft um mehr als zehn Grad",
    },
  },
  ischgl: {
    kt: "", hoehe: 1378,
    de: {
      regionIn: "in Tirol",
      lage: "im Paznaun zwischen Verwall und Samnaungruppe",
      praegung: "Das enge Hochtal liegt im inneralpinen Trockengebiet und bekommt seinen Niederschlag vor allem dann, wenn eine Südwestlage die Feuchte über den Kamm hebt",
      zweitens: "Die Steilhänge auf beiden Seiten verkürzen den Sonnentag im Winter erheblich, und die Schneedecke hält sich bis weit ins Frühjahr",
    },
  },

  // ── Land Salzburg ─────────────────────────────────────────────────────────────────────────
  hallein: {
    kt: "", hoehe: 447,
    de: {
      regionIn: "im Land Salzburg",
      lage: "im Salzachtal südlich der Landeshauptstadt, unter dem Dürrnberg",
      praegung: "Das Tal liegt unmittelbar vor der ersten Kette der Kalkalpen, und jede Nordwestströmung steigt hier an – die Niederschlagssumme gehört zu den höchsten des Landes",
      zweitens: "Zwischen den Talflanken sammelt sich an ruhigen Herbstnächten die Kaltluft, und der Nebel löst sich später auf als in der offenen Ebene",
    },
  },
  "zell-am-see": {
    kt: "", hoehe: 764,
    de: {
      regionIn: "im Land Salzburg",
      lage: "zwischen dem See und der Schmittenhöhe, vor den Hohen Tauern",
      praegung: "Der See mildert die Nächte am Ufer, während der Talkessel ringsum in klaren Winternächten die Kaltluft sammelt – zwei Effekte, die sich auf engem Raum überlagern",
      zweitens: "Die Hohen Tauern im Süden halten die Mittelmeerluft ab, sodass das Wetter vom Alpennordrand kommt und Staulagen aus Nordwest den Ton angeben",
    },
  },
  "bad-hofgastein": {
    kt: "", hoehe: 836,
    de: {
      regionIn: "im Land Salzburg",
      lage: "im Gasteinertal, eingefasst von den Hängen des Tauernhauptkamms",
      praegung: "Das tief eingeschnittene Nord-Süd-Tal liegt im Übergangsbereich: bei Nordstau fällt Niederschlag, bei Südlagen greift der Föhn über den Kamm und bringt klare Sicht",
      zweitens: "Die steilen Flanken nehmen dem Ort im Hochwinter mehrere Stunden Sonne am Tag, und die Schneedecke hält sich entsprechend lange",
    },
  },

  // ── Steiermark ────────────────────────────────────────────────────────────────────────────
  knittelfeld: {
    kt: "", hoehe: 654,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Aichfeld, der weiten Talebene am oberen Lauf der Mur",
      praegung: "Diese Ebene ist eine der berüchtigtsten Kältefallen Österreichs: die Kaltluft der umliegenden Berge sammelt sich im flachen Becken, und in klaren Winternächten entstehen hier Tiefstwerte, die sonst nur Hochlagen erreichen",
      zweitens: "Im Sommer kehrt sich die Lage um, und die geschützte Beckenlage bringt heiße Nachmittage mit kräftiger Gewitterneigung",
    },
  },
  "bruck-an-der-mur": {
    kt: "", hoehe: 572,
    de: {
      regionIn: "in der Steiermark",
      lage: "am Zusammenfluss von Mur und Mürz, wo zwei Täler aufeinandertreffen",
      praegung: "Die Talgabelung führt zwei Luftkörper zusammen, und bei welchem Wetter welcher den Ausschlag gibt, entscheidet die Anströmungsrichtung",
      zweitens: "Die engen Täler begünstigen Inversionen, unter denen sich die Luft im Winter tagelang staut",
    },
  },
  kapfenberg: {
    kt: "", hoehe: 502,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Mürztal, zwischen den Hängen der Fischbacher Alpen und des Hochschwabs",
      praegung: "Das enge Tal ist eine ausgeprägte Inversionslage, in der sich die bodennahe Luft im Winter über Tage nicht austauscht",
      zweitens: "Aus dem Nordosten greifen bei Staulagen feuchte Luftmassen über den Semmering herein, was dem Tal mehr Schnee bringt als dem Grazer Becken",
    },
  },
  voitsberg: {
    kt: "", hoehe: 391,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Kainachtal westlich von Graz, am Fuß der Gleinalpe",
      praegung: "Der Gebirgszug im Norden schirmt gegen die kalten Nordwestlagen ab und lässt das Tal milder ausfallen als die Hochflächen ringsum",
      zweitens: "Zum Grazer Becken hin offen, bekommt der Ort dessen sommerliche Wärme mit, ohne dessen winterliche Dunstdecke ganz zu teilen",
    },
  },
  deutschlandsberg: {
    kt: "", hoehe: 362,
    de: {
      regionIn: "in der Steiermark",
      lage: "am Ostfuß der Koralpe, über dem weststeirischen Hügelland",
      praegung: "Der Hang nach Osten fängt die Morgensonne, und die Reben der Weststeiermark reichen bis an den Ortsrand",
      zweitens: "Von der Koralpe fließt nachts kühle Luft herab, was die Sommernächte erträglicher macht als in der Ebene weiter östlich",
    },
  },
  leibnitz: {
    kt: "", hoehe: 273,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Sulmtal, im Hügelland der südlichen Landesteile",
      praegung: "Dies ist einer der wärmsten Flecken des Landes: submediterraner Einfluss, lange Herbste und eine Vegetationszeit, die jene des Grazer Beckens übertrifft",
      zweitens: "Die feuchte Wärme begünstigt im Sommer schwere Gewitter, und das Hügelland gehört zu den hagelträchtigsten Gegenden Österreichs",
    },
  },
  feldbach: {
    kt: "", hoehe: 283,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Raabtal, im welligen Hügelland der östlichen Landesteile",
      praegung: "Das offene Hügelland im Osten liegt schon im Einflussbereich der pannonischen Trockenheit und bekommt weniger Niederschlag als der Alpenrand",
      zweitens: "Was im Sommer fällt, fällt konzentriert: die Gewitter über dem Hügelland bringen in Stunden, was anderswo Tage brauchen",
    },
  },
  schladming: {
    kt: "", hoehe: 738,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Ennstal zwischen den Wänden des Dachsteins und den Tauern",
      praegung: "Das Tal liegt zwischen zwei hohen Gebirgsgruppen und bekommt von beiden Seiten Staulagen ab – aus Nordwest am Dachstein, aus Süd an den Tauern",
      zweitens: "Die Talsohle sammelt in klaren Winternächten Kaltluft, während die Hänge darüber wärmer bleiben und früher Sonne bekommen",
    },
  },

  // ── Kärnten ───────────────────────────────────────────────────────────────────────────────
  "spittal-an-der-drau": {
    kt: "", hoehe: 553,
    de: {
      regionIn: "in Kärnten",
      lage: "im Drautal unter dem Goldeck, nahe dem Millstätter See",
      praegung: "Das breite Tal führt mediterrane Luft aus dem Südwesten heran, und die Sonnenscheindauer liegt über der des Alpennordrands",
      zweitens: "Bei Staulagen aus dem Süden fällt der Niederschlag in kurzer Zeit und kräftig, weil die feuchte Adrialuft an den Gailtaler Alpen aufsteigt",
    },
  },
  "sankt-veit-an-der-glan": {
    kt: "", hoehe: 485,
    de: {
      regionIn: "in Kärnten",
      lage: "im Glantal am Nordrand des Zollfelds, nördlich der Landeshauptstadt",
      praegung: "Das flache Becken teilt die Eigenart des Klagenfurter Beckens: in klaren Winternächten sammelt sich die Kaltluft, und der Nebel hält sich hartnäckig",
      zweitens: "Im Sommer heizt sich dieselbe geschützte Mulde kräftig auf, und die Zahl der heißen Tage übertrifft die der umliegenden Höhen",
    },
  },
  volkermarkt: {
    kt: "", hoehe: 463,
    de: {
      regionIn: "in Kärnten",
      lage: "über dem Stausee im Jauntal, am Südrand der Saualpe",
      praegung: "Das nach Süden offene Tal bekommt die Mittelmeerluft, die über die Karawanken hereingreift, und die Herbste fallen entsprechend lang und mild aus",
      zweitens: "Die große Wasserfläche im Tal erhöht die Luftfeuchte und begünstigt an kühlen Morgen zähe Nebelfelder",
    },
  },
  "feldkirchen-in-karnten": {
    kt: "", hoehe: 543,
    de: {
      regionIn: "in Kärnten",
      lage: "zwischen dem Ossiacher See und dem Tiebeltal, am Fuß der Gerlitzen",
      praegung: "Zwischen See und Bergflanke liegt ein schmaler milder Streifen, auf dem die Nächte weniger kühl ausfallen als im offenen Becken",
      zweitens: "Von der Gerlitzen fließt nachts Kaltluft herab, die sich mit der milden Seeluft mischt und das Gebiet nebelanfällig macht",
    },
  },
  hermagor: {
    kt: "", hoehe: 605,
    de: {
      regionIn: "in Kärnten",
      lage: "im Gailtal zwischen Karnischen Alpen und Gailtaler Alpen",
      praegung: "Dieses Tal liegt der Adria näher als jeder andere Ort des Landes, und ein Mittelmeertief kann hier Niederschlagsmengen bringen, die zu den höchsten Österreichs zählen",
      zweitens: "Dieselbe Südlage schenkt dem Tal im Winter viel Sonne, sobald die feuchte Strömung abgeklungen ist",
    },
  },

  // ── Oberösterreich ────────────────────────────────────────────────────────────────────────
  leonding: {
    kt: "", hoehe: 289,
    de: {
      regionIn: "in Oberösterreich",
      lage: "am Osthang des Kürnbergs, westlich der Landeshauptstadt über der Donau",
      praegung: "Die Hanglage über dem Flusstal liegt an Inversionstagen häufig oberhalb der Nebeldecke, die das Donautal füllt",
      zweitens: "Der bewaldete Rücken im Westen bremst die Weststürme, und die Böenspitzen fallen niedriger aus als in der offenen Ebene",
    },
  },
  marchtrenk: {
    kt: "", hoehe: 299,
    de: {
      regionIn: "in Oberösterreich",
      lage: "auf der flachen Schotterebene zwischen Linz und Wels",
      praegung: "Der durchlässige Schotterboden speichert kaum Wasser, und die Ebene trocknet in einer sommerlichen Hochdruckphase rasch aus",
      zweitens: "Ohne jede Erhebung, die Luft anheben könnte, fällt weniger Niederschlag als im nahen Voralpenbereich",
    },
  },
  vocklabruck: {
    kt: "", hoehe: 438,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Hausruckviertel, am Übergang zum Salzkammergut",
      praegung: "Zum Alpenrand hin steigt das Gelände an, und Nordweststaulagen bringen dem Gebiet mehr Niederschlag als dem Donautal",
      zweitens: "Die Seen des Salzkammerguts im Süden erhöhen die Luftfeuchte, was im Herbst zähe Frühnebel begünstigt",
    },
  },
  "ried-im-innkreis": {
    kt: "", hoehe: 435,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im hügeligen Innviertel zwischen Inn und Hausruck",
      praegung: "Das wellige Hügelland bekommt von Westen die feuchte Atlantikluft und liegt zugleich weit genug vom Alpenrand entfernt, um dessen Staulagen nur abgeschwächt zu spüren",
      zweitens: "In den Mulden zwischen den Hügeln sammelt sich nachts Kaltluft, und Spätfröste treffen die Senken härter als die Kuppen",
    },
  },

  // ── Burgenland: der trockenste und wärmste Teil Österreichs ───────────────────────────────
  "neusiedl-am-see": {
    kt: "", hoehe: 125,
    de: {
      regionIn: "im Burgenland",
      lage: "am Nordufer des Steppensees, am Rand der pannonischen Ebene",
      praegung: "Dies ist der tiefstgelegene Punkt der Tabelle und zugleich einer der wärmsten und trockensten Flecken Österreichs, mit einer Jahresniederschlagsmenge unter der Hälfte der von Salzburg",
      zweitens: "Der flache See und die offene Ebene ringsum bieten dem Wind keinen Widerstand, weshalb hier die beständigsten Windverhältnisse des Landes herrschen",
    },
  },
  rust: {
    kt: "", hoehe: 127,
    de: {
      regionIn: "im Burgenland",
      lage: "am Westufer des Steppensees, vor dem Anstieg zum Leithagebirge",
      praegung: "Zwischen Wasserfläche und Hügelzug liegt ein außergewöhnlich mildes Band, auf dem die Reben bis ans Schilf reichen",
      zweitens: "Der flache See erwärmt sich im Frühjahr rasch und gibt die Wärme im Herbst langsam wieder ab, was die Vegetationszeit an seinem Ufer verlängert",
    },
  },
  mattersburg: {
    kt: "", hoehe: 267,
    de: {
      regionIn: "im Burgenland",
      lage: "im Wulkatal am Fuß des Rosaliengebirges",
      praegung: "Der Höhenzug im Westen nimmt der Westströmung einen Teil der Feuchte, und das Tal liegt in seinem Regenschatten",
      zweitens: "Nach Osten öffnet sich die Landschaft zur pannonischen Ebene, von der die trockene Sommerhitze hereinreicht",
    },
  },
  oberwart: {
    kt: "", hoehe: 316,
    de: {
      regionIn: "im Burgenland",
      lage: "im Pinkatal, im welligen Hügelland der südlichen Landesteile",
      praegung: "Das Hügelland im Süden ist milder als der Norden des Landes und bekommt zugleich etwas mehr Niederschlag, weil die Alpenausläufer näher liegen",
      zweitens: "Im Sommer schieben sich von Südwesten Gewitter über die Hügel, die örtlich sehr unterschiedlich ausfallen",
    },
  },
  gussing: {
    kt: "", hoehe: 232,
    de: {
      regionIn: "im Burgenland",
      lage: "um einen Vulkankegel im südburgenländischen Hügelland",
      praegung: "Die geschützte Lage im Hügelland begünstigt lange, milde Herbste, wie sie sonst nur in der südlichen Steiermark vorkommen",
      zweitens: "Der freistehende Kegel über der Landschaft ist bei Westwind stärker exponiert als die Senken ringsum, in denen sich nachts die Kaltluft sammelt",
    },
  },
  jennersdorf: {
    kt: "", hoehe: 242,
    de: {
      regionIn: "im Burgenland",
      lage: "im Raabtal, im südöstlichsten Winkel des Landes nahe zwei Staatsgrenzen",
      praegung: "Hier treffen pannonische Trockenheit und der feuchtere Einfluss der illyrischen Südostalpen aufeinander, was das Gebiet niederschlagsreicher macht als den Norden des Landes",
      zweitens: "Die Mulden des Hügellandes sind im Winter ausgeprägte Kältelöcher, in denen die Temperatur nachts deutlich unter die der Kuppen fällt",
    },
  },

  // ── Niederösterreich, zweite Charge ───────────────────────────────────────────────────────
  schwechat: {
    kt: "", hoehe: 163,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Mündung des gleichnamigen Flusses in die Donau, südöstlich der Bundeshauptstadt",
      praegung: "Die flache Ebene am Eingang zum Wiener Becken liegt voll im pannonischen Einflussbereich, mit trockenen Sommern und geringen Jahresniederschlägen",
      zweitens: "Zwischen Donau und Ebene fehlt jedes bremsende Relief, weshalb der Nordwestwind hier ungewöhnlich beständig weht",
    },
  },
  korneuburg: {
    kt: "", hoehe: 164,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am linken Donauufer gegenüber dem Bisamberg, am Rand des Weinviertels",
      praegung: "Das Weinviertel gehört zu den trockensten Gegenden des Landes, und die offene Ebene verstärkt im Sommer die Hitze",
      zweitens: "Über den Donauauen bildet sich an ruhigen Herbstnächten verlässlich Nebel, der sich erst im Lauf des Vormittags auflöst",
    },
  },
  ganserndorf: {
    kt: "", hoehe: 164,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Marchfeld, der weiten Ebene zwischen Donau und March",
      praegung: "Das Marchfeld ist die trockenste Landschaft Österreichs, und die Ebene ohne jedes Relief liefert dem Wind keinerlei Widerstand",
      zweitens: "Im Sommer heizt sich der offene Boden stark auf, und die Hitzetage übertreffen die jeder anderen Gegend des Landes",
    },
  },
  traiskirchen: {
    kt: "", hoehe: 204,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Thermenlinie, wo der Wienerwald in die Ebene übergeht",
      praegung: "Der wärmespeichernde Kalkboden am Fuß der Hänge macht diesen Streifen zu einer der frühesten Lagen im Frühjahr",
      zweitens: "Gewitter, die sich über dem Wienerwald bilden, ziehen häufig genau über diesen Übergangsstreifen ab",
    },
  },
  "bad-voslau": {
    kt: "", hoehe: 262,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Ostrand des Wienerwalds, über der Ebene des Steinfelds",
      praegung: "Die geschützte Hanglage und der warme Untergrund ergeben ein Kleinklima, in dem die Reben bis an den Ortsrand reichen",
      zweitens: "Zum Steinfeld hin öffnet sich die trockene Schotterebene, deren Hitze im Sommer bis hierher reicht",
    },
  },
  ternitz: {
    kt: "", hoehe: 395,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Schwarzatal unterhalb der Nordwand des Schneebergs",
      praegung: "Der hohe Gebirgsstock im Westen staut die anströmende Luft, und die Niederschlagssummen übertreffen die des nahen Wiener Beckens deutlich",
      zweitens: "Aus demselben Gebirge fließt nachts Kaltluft ins Tal, weshalb die Nächte kühler bleiben als in der Ebene",
    },
  },
  neunkirchen: {
    kt: "", hoehe: 372,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Schwarzatal am Nordfuß des Semmerings",
      praegung: "Am Übergang vom Wiener Becken zum Gebirge mischen sich zwei Wetterlagen, und was in der Ebene als Regen ankommt, ist hier im Winter oft schon Schnee",
      zweitens: "Durch die Talöffnung nach Nordosten zieht die trockene Luft des Beckens herein und dämpft die Niederschläge gegenüber den Hängen ringsum",
    },
  },
  hollabrunn: {
    kt: "", hoehe: 257,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im welligen Weinviertel, nördlich des Donautals",
      praegung: "Das Hügelland gehört zur trockensten Zone des Landes, und die Sommer fallen heiß und niederschlagsarm aus",
      zweitens: "Die Kuppen liegen im Winter über den Kaltluftseen der Senken, in denen sich der Frost länger hält",
    },
  },
  horn: {
    kt: "", hoehe: 307,
    de: {
      regionIn: "in Niederösterreich",
      lage: "in einer geschützten Beckenlage am Südostrand des Waldviertels",
      praegung: "Das Becken ist eine Wärmeinsel im sonst rauen Waldviertel: die Vegetationszeit beginnt hier Wochen früher als auf den Hochflächen wenige Kilometer nordwestlich",
      zweitens: "Dieselbe Muldenlage lässt in klaren Nächten die Kaltluft stehen, und Spätfröste treffen die Obstkulturen am Boden härter als an den Hängen",
    },
  },
  gmund: {
    kt: "", hoehe: 497,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Lainsitz im nördlichen Waldviertel, unmittelbar an der Staatsgrenze",
      praegung: "Die Hochfläche des nördlichen Waldviertels ist die kälteste bewohnte Gegend des Landes außerhalb der Alpen, mit langen Wintern und kurzer Vegetationszeit",
      zweitens: "Über den Mooren und Teichen der Umgebung bildet sich in klaren Nächten dichter Bodennebel, und Frühfröste setzen hier früher ein als anderswo im Land",
    },
  },
  melk: {
    kt: "", hoehe: 222,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Westeingang der Wachau, auf dem Felssporn über der Donau",
      praegung: "Das enge Durchbruchstal der Donau bündelt den Wind in seiner Längsachse, was die Luft trocken hält und Nebel schneller auflöst als in der offenen Ebene",
      zweitens: "Die nach Süden geneigten Terrassen über dem Fluss speichern Wärme und machen den Streifen am Hang deutlich milder als das Umland",
    },
  },
  lilienfeld: {
    kt: "", hoehe: 378,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im oberen Traisental, zwischen den Hängen der niederösterreichischen Voralpen",
      praegung: "Die Voralpen stauen die Nordwestströmung, und die Schneedecke hält sich hier Wochen länger als im nahen Alpenvorland",
      zweitens: "Das enge Tal sammelt an klaren Nächten die Kaltluft der umliegenden Hänge, weshalb die Tiefstwerte unter denen der Hanglagen bleiben",
    },
  },

  // ── DRITTE CHARGE: die Bezirkshauptstädte, die ich beim ersten Mal übersehen habe ──────────
  //
  // Die zweite Charge meldete „Österreich vollständig". Das galt gegen MEINE Kandidatenliste,
  // nicht gegen den indexierbaren Bestand — und übersehen war eine ganze KLASSE: die
  // Bezirkshauptstädte. Sie liegen fast alle unter 20.000 Einwohnern und kommen über die
  // Verwaltungssitz-Ausnahme herein, genau wie Liechtensteins Gemeinden.
  //
  // Die Gegenprobe lief diesmal über eine UNABHÄNGIGE Quelle: Wikidata lieferte die Hauptorte
  // aller politischen Bezirke und alle Gemeinden ab 9.000 Einwohnern, daraus 428 Slug-Varianten
  // (die Slug-Regel des Ortsspeichers ist nicht durchgängig — „Sankt Pölten" wird
  // `sankt-polten`, „St. Moritz" aber `st-moritz`), und jede davon wurde live sondiert.
  // Ergebnis: 134 belegte österreichische Orte statt der 81, die ich für alle gehalten hatte.
  oberpullendorf: {
    kt: "", hoehe: 246,
    de: {
      regionIn: "im Burgenland",
      lage: "im mittelburgenländischen Becken zwischen Ödenburger Gebirge und Buckliger Welt",
      praegung: "Das Becken liegt im Übergang zwischen pannonischer Trockenheit und dem feuchteren Alpenostrand, was die Sommer heiß und die Niederschläge unbeständig macht",
      zweitens: "Die geschützte Mulde begünstigt den Rotwein, und die Vegetationszeit beginnt hier früher als in den Hügeln ringsum",
    },
  },

  // ── Kärnten ───────────────────────────────────────────────────────────────────────────────
  "finkenstein-am-faaker-see": {
    kt: "", hoehe: 569,
    de: {
      regionIn: "in Kärnten",
      lage: "zwischen dem See und der Nordflanke des Mittagskogels",
      praegung: "Die Karawanken im Süden lassen mediterrane Luft über die Pässe herein, und der See erwärmt sich im Sommer stärker als jedes andere Gewässer dieser Höhe",
      zweitens: "Bei südlicher Anströmung staut sich feuchte Adrialuft an der Gebirgswand, und die Niederschläge fallen dann in kurzer Zeit und kräftig",
    },
  },
  "sankt-andra": {
    kt: "", hoehe: 430,
    de: {
      regionIn: "in Kärnten",
      lage: "im Lavanttal zwischen Koralpe und Saualpe, südlich der Bezirkshauptstadt",
      praegung: "Das beidseitig gefasste Tal liegt im Regenschatten und gehört zu den trockeneren und wärmeren Gegenden des Landes",
      zweitens: "In der flachen Talsohle sammelt sich an klaren Nächten Kaltluft, und der Nebel hält sich im Herbst länger als an den Hängen",
    },
  },

  // ── Land Salzburg ─────────────────────────────────────────────────────────────────────────
  bischofshofen: {
    kt: "", hoehe: 558,
    de: {
      regionIn: "im Land Salzburg",
      lage: "im Salzachtal am Eingang zum Pongau, unter den Wänden des Hochkönigs",
      praegung: "Der Kalkstock im Nordwesten staut die anströmende Luft, und die Niederschlagssumme liegt über der des Salzburger Beckens",
      zweitens: "Das enge Tal mit hohen Wänden auf beiden Seiten verkürzt den Sonnentag im Hochwinter erheblich",
    },
  },
  "sankt-johann-im-pongau": {
    kt: "", hoehe: 597,
    de: {
      regionIn: "im Land Salzburg",
      lage: "in der Talweitung der Salzach, vor dem Anstieg zu den Hohen Tauern",
      praegung: "Die Weitung öffnet den Blick nach Süden, und bei Föhnlagen räumt die herabfallende Luft die Bewölkung innerhalb einer Stunde ab",
      zweitens: "Zwischen den Kalkalpen im Norden und den Tauern im Süden bekommt der Talabschnitt von beiden Seiten Staulagen ab",
    },
  },
  "bad-gastein": {
    kt: "", hoehe: 998,
    de: {
      regionIn: "im Land Salzburg",
      lage: "an der Talstufe über dem Wasserfall, im hinteren Gasteinertal",
      praegung: "Das tief eingeschnittene Nord-Süd-Tal kurz vor dem Tauernhauptkamm bekommt bei Nordstau viel Niederschlag und bei Südlagen den Föhn",
      zweitens: "Die steilen Flanken nehmen dem Ort im Hochwinter mehrere Stunden Sonne am Tag, und die Schneedecke hält sich bis weit ins Frühjahr",
    },
  },
  "seekirchen-am-wallersee": {
    kt: "", hoehe: 510,
    de: {
      regionIn: "im Land Salzburg",
      lage: "am Nordufer des Sees im flachen Alpenvorland des Flachgaus",
      praegung: "Die offene Seenlandschaft nördlich der Kalkalpen bekommt noch einen Teil des Nordweststaus ab, ohne die hohen Summen des Gebirgsrands zu erreichen",
      zweitens: "Über der Wasserfläche bildet sich im Spätherbst zäher Nebel, der sich an windstillen Tagen kaum auflöst",
    },
  },
  tamsweg: {
    kt: "", hoehe: 1026,
    de: {
      regionIn: "im Land Salzburg",
      lage: "im Lungauer Hochtal, ringsum von Gebirgsgruppen abgeschlossen",
      praegung: "Dieses abgeschlossene Hochtal ist der Kältepol Österreichs: in klaren Winternächten sackt die Temperatur hier tiefer als an jedem anderen bewohnten Ort des Landes",
      zweitens: "Dieselbe Abgeschlossenheit hält die Feuchte draußen, weshalb das Tal trotz der Höhe vergleichsweise wenig Niederschlag bekommt und viele klare Tage zählt",
    },
  },
  kaprun: {
    kt: "", hoehe: 786,
    de: {
      regionIn: "im Land Salzburg",
      lage: "am Talschluss unter der Nordflanke des Kitzsteinhorns",
      praegung: "Der Gletscher im Talhintergrund erzeugt eigene Fallwinde, und zwischen Talboden und Bergstation unterscheidet sich die Temperatur oft um mehr als zehn Grad",
      zweitens: "Bei Nordstau wird die feuchte Luft am Tauernhauptkamm gehoben, und der Niederschlag fällt im Talschluss kräftiger aus als am Talausgang",
    },
  },
  mittersill: {
    kt: "", hoehe: 786,
    de: {
      regionIn: "im Land Salzburg",
      lage: "auf dem breiten Talboden des Oberpinzgaus, zwischen Tauern und Kitzbüheler Alpen",
      praegung: "Das Tal verläuft von Ost nach West und liegt damit quer zur Hauptanströmung, was die Wetterlagen hier langsamer wechseln lässt als in den Nord-Süd-Tälern",
      zweitens: "Der flache Talboden sammelt in klaren Nächten die Kaltluft beider Gebirgsseiten, und Frühfröste setzen früh ein",
    },
  },

  // ── Niederösterreich ──────────────────────────────────────────────────────────────────────
  tulln: {
    kt: "", hoehe: 175,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am rechten Donauufer im weiten Tullnerfeld",
      praegung: "Die offene Beckenlandschaft zwischen Wienerwald und Donau liegt im pannonischen Einflussbereich mit trockenen Sommern",
      zweitens: "Über den Donauauen bildet sich an ruhigen Herbstnächten verlässlich Nebel, der sich erst im Lauf des Vormittags lichtet",
    },
  },
  "brunn-am-gebirge": {
    kt: "", hoehe: 223,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Thermenlinie am Südostrand des Wienerwalds",
      praegung: "Der wärmespeichernde Kalkboden am Hangfuß macht diesen Streifen zu einer der frühesten Lagen im Frühjahr",
      zweitens: "Gewitter, die sich über dem bewaldeten Höhenzug bilden, entladen sich häufig genau über der Übergangszone zur Ebene",
    },
  },
  "strasshof-an-der-nordbahn": {
    kt: "", hoehe: 161,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Marchfeld, der weiten Ebene östlich der Bundeshauptstadt",
      praegung: "Das Marchfeld ist die trockenste Landschaft Österreichs, und die flache Ebene bietet dem Wind keinerlei Widerstand",
      zweitens: "Der sandige Untergrund heizt sich im Sommer rasch auf und kühlt in klaren Nächten ebenso schnell wieder aus",
    },
  },
  purkersdorf: {
    kt: "", hoehe: 250,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Wiental, mitten im bewaldeten Hügelland des Wienerwalds",
      praegung: "Der Wald ringsum hält die Luft feuchter und die Sommertage kühler als in der nahen Ebene",
      zweitens: "In der Talsohle fließt nachts die Kaltluft der umliegenden Hänge zusammen, weshalb die Tiefstwerte unter denen der Stadtränder bleiben",
    },
  },
  "gerasdorf-bei-wien": {
    kt: "", hoehe: 158,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Südrand des Weinviertels, unmittelbar nördlich der Stadtgrenze",
      praegung: "Die offene Ebene liegt voll im pannonischen Einflussbereich, mit heißen Sommern und geringen Jahresniederschlägen",
      zweitens: "Zwischen Bisamberg und Marchfeld entsteht eine Lücke, durch die der Nordwestwind nahezu ungebremst streicht",
    },
  },
  "wiener-neudorf": {
    kt: "", hoehe: 202,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Übergang von der Thermenlinie zur Ebene des südlichen Wiener Beckens",
      praegung: "Die Lage zwischen bewaldetem Hang und offener Ebene bringt beides: die Wärme des Beckens und die Gewitter aus dem Hügelland",
      zweitens: "Der durchlässige Schotterboden speichert wenig Wasser, und bei längerer Trockenheit fällt das hier eher auf als auf schwereren Böden",
    },
  },
  guntramsdorf: {
    kt: "", hoehe: 188,
    de: {
      regionIn: "in Niederösterreich",
      lage: "an der Thermenlinie, wo die Rebflächen in die Ebene auslaufen",
      praegung: "Der Streifen am Hangfuß ist windgeschützt und sonnig, und die Vegetationszeit beginnt hier früher als wenige Kilometer östlich",
      zweitens: "Aus der pannonischen Ebene reicht im Sommer die trockene Hitze bis hierher, während der Wienerwald die Nächte etwas abkühlt",
    },
  },
  "gross-enzersdorf": {
    kt: "", hoehe: 156,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Rand der Donauauen, im westlichen Marchfeld",
      praegung: "Die Auwälder an der Donau erhöhen die Luftfeuchte, während die Ebene dahinter zu den trockensten Gegenden des Landes zählt",
      zweitens: "Über den Auen bildet sich an klaren Herbstnächten dichter Bodennebel, der sich zur offenen Feldflur hin rasch auflöst",
    },
  },
  mistelbach: {
    kt: "", hoehe: 228,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im welligen Weinviertel, nördlich des Donautals",
      praegung: "Das Hügelland gehört zur trockensten Zone des Landes, und die Sommer fallen heiß und niederschlagsarm aus",
      zweitens: "In den Senken zwischen den Kuppen sammelt sich in klaren Nächten Kaltluft, und der Frost hält sich dort länger als oben",
    },
  },
  ebreichsdorf: {
    kt: "", hoehe: 199,
    de: {
      regionIn: "in Niederösterreich",
      lage: "am Nordrand des Steinfelds im südlichen Wiener Becken",
      praegung: "Die trockene Schotterebene gehört zu den niederschlagsärmsten Gegenden Österreichs, und der Boden hält das Wasser kaum",
      zweitens: "Zwischen den Gebirgszügen im Westen und Osten entsteht eine Windlücke, durch die die Strömung beschleunigt",
    },
  },
  "waidhofen-an-der-thaya": {
    kt: "", hoehe: 493,
    de: {
      regionIn: "in Niederösterreich",
      lage: "auf der Hochfläche des nördlichen Waldviertels, nahe der Staatsgrenze",
      praegung: "Diese Hochfläche ist die kälteste bewohnte Gegend des Landes außerhalb der Alpen, mit langen Wintern und kurzer Vegetationszeit",
      zweitens: "Über den Mooren und Teichen der Umgebung bildet sich in klaren Nächten dichter Bodennebel, und Frühfröste setzen früher ein als anderswo",
    },
  },
  scheibbs: {
    kt: "", hoehe: 344,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Erlauftal am Nordrand der Voralpen, im Mostviertel",
      praegung: "Der Anstieg zu den Voralpen hebt die anströmende Luft, und die Niederschlagssumme übertrifft die des flachen Alpenvorlands",
      zweitens: "Aus den Bergen fließt nachts kühle Luft ins Tal, weshalb die Sommernächte frischer bleiben als in der Donauniederung",
    },
  },
  "waidhofen-an-der-ybbs": {
    kt: "", hoehe: 360,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Ybbstal am Übergang vom Mostviertel zur Eisenwurzen",
      praegung: "Das enge Flusstal zwischen bewaldeten Höhen leitet die Kaltluft der Voralpen ab und hält die Nächte kühler als das offene Vorland",
      zweitens: "Staulagen aus Nordwest bringen hier mehr Niederschlag als im Donautal, und im Winter fällt er häufiger als Schnee",
    },
  },
  berndorf: {
    kt: "", hoehe: 311,
    de: {
      regionIn: "in Niederösterreich",
      lage: "im Triestingtal am Ostrand des Wienerwalds",
      praegung: "Das Tal öffnet sich nach Osten zum Wiener Becken und bekommt von dort die trockene Sommerwärme der pannonischen Ebene",
      zweitens: "Die bewaldeten Höhen im Westen halten die Westströmung auf, und ihr Niederschlag fällt überwiegend auf der anderen Seite",
    },
  },

  // ── Oberösterreich ────────────────────────────────────────────────────────────────────────
  "attnang-puchheim": {
    kt: "", hoehe: 417,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Hausruckviertel an der Ager, zwischen Hügelland und Seenplatte",
      praegung: "Zum Alpenrand hin steigt das Gelände an, und Nordweststaulagen bringen dem Gebiet mehr Niederschlag als dem Donautal",
      zweitens: "Die Seen des Salzkammerguts im Süden erhöhen die Luftfeuchte, was im Herbst zähe Frühnebel begünstigt",
    },
  },
  perg: {
    kt: "", hoehe: 252,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Machland am Donauufer, am Südrand des Mühlviertler Granitlands",
      praegung: "Die Donauniederung ist eine ausgeprägte Nebellage, während das Granithochland wenige Kilometer nördlich an denselben Tagen in der Sonne liegt",
      zweitens: "Das flache Machland liegt im Regenschatten des Mühlviertels und bekommt weniger Niederschlag als die Höhen darüber",
    },
  },
  scharding: {
    kt: "", hoehe: 319,
    de: {
      regionIn: "in Oberösterreich",
      lage: "am Hochufer über dem Inn, an der Grenze zu Bayern",
      praegung: "Das Innviertel liegt offen nach Westen und bekommt die atlantische Feuchte, bevor sie das Alpenvorland erreicht",
      zweitens: "Im Flusstal sammelt sich an ruhigen Herbstnächten Kaltluft, und der Nebel hält sich dort länger als auf dem Hochufer",
    },
  },
  grieskirchen: {
    kt: "", hoehe: 334,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Trattnachtal, im welligen Hügelland des Hausruckviertels",
      praegung: "Das Hügelland fängt von Westen die feuchte Atlantikluft ab, liegt aber weit genug vom Alpenrand entfernt, um dessen Staulagen nur abgeschwächt zu spüren",
      zweitens: "In den Mulden zwischen den Hügeln sammelt sich nachts Kaltluft, und Spätfröste treffen die Senken härter als die Kuppen",
    },
  },
  schwanenstadt: {
    kt: "", hoehe: 390,
    de: {
      regionIn: "in Oberösterreich",
      lage: "an der Ager im Übergang vom Hausruck zum Alpenvorland",
      praegung: "Der Anstieg zum Alpenrand im Süden sorgt bei Nordweststau für mehr Niederschlag als in der Ebene flussabwärts",
      zweitens: "Das Flusstal leitet die Kaltluft aus dem Vorgebirge ab, weshalb die Nächte kühler ausfallen als im offenen Hügelland",
    },
  },
  "zwettl-an-der-rodl": {
    kt: "", hoehe: 617,
    de: {
      regionIn: "in Oberösterreich",
      lage: "im Rodltal auf der Granithochfläche des Mühlviertels",
      praegung: "Die Hochfläche nördlich der Donau ist rauer als das Alpenvorland: längere Winter, kürzere Vegetationszeit und mehr Schneetage",
      zweitens: "An Inversionstagen liegt der Ort über der Nebeldecke des Donautals und bekommt Sonne, während unten der Hochnebel steht",
    },
  },

  // ── Steiermark ────────────────────────────────────────────────────────────────────────────
  weiz: {
    kt: "", hoehe: 506,
    de: {
      regionIn: "in der Steiermark",
      lage: "am Ausgang der Klamm, wo das Bergland in das oststeirische Hügelland übergeht",
      praegung: "Die Schwelle zwischen Gebirge und Hügelland bringt zwei Wetterlagen zusammen, und Gewitter entladen sich häufig genau über dieser Kante",
      zweitens: "Nach Süden öffnet sich das wärmere Hügelland, aus dem die submediterrane Wärme bis an den Bergfuß reicht",
    },
  },
  judenburg: {
    kt: "", hoehe: 754,
    de: {
      regionIn: "in der Steiermark",
      lage: "auf der Terrasse über dem Murboden, am Westrand des Aichfelds",
      praegung: "Die weite Talebene darunter ist eine der berüchtigtsten Kältefallen des Landes, und in klaren Winternächten sackt die Temperatur dort tief ab",
      zweitens: "Die Terrassenlage über der Sohle liegt an solchen Tagen etwas über dem Kaltluftsee und bleibt dadurch milder als der Talboden",
    },
  },
  seiersberg: {
    kt: "", hoehe: 342,
    de: {
      regionIn: "in der Steiermark",
      lage: "am Südrand des Grazer Feldes, unterhalb der Hügel des Plabutschzugs",
      praegung: "Das nach Süden offene Becken fängt submediterrane Luft ein und bringt lange, warme Herbste",
      zweitens: "Dieselbe Kessellage bezahlt sich im Winter: unter einer Inversion staut sich die Luft tagelang und der Dunst bleibt liegen",
    },
  },
  trofaiach: {
    kt: "", hoehe: 660,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Vordernberger Tal zwischen Reiting und Eisenerzer Alpen",
      praegung: "Das von hohen Gebirgsstöcken gefasste Tal ist eine ausgeprägte Inversionslage mit kalten, oft nebligen Wintern",
      zweitens: "Nordweststaulagen werden an den Kalkwänden gehoben, und die Schneedecke hält sich hier länger als im Mürztal",
    },
  },
  liezen: {
    kt: "", hoehe: 642,
    de: {
      regionIn: "in der Steiermark",
      lage: "auf dem breiten Boden des Ennstals, zwischen Dachstein und Totem Gebirge",
      praegung: "Der weite, flache Talboden sammelt die Kaltluft beider Gebirgsseiten und zählt zu den frostreichsten Lagen des Landes",
      zweitens: "Die Kalkstöcke im Norden stauen jede Nordwestströmung, und die Niederschlagssumme übertrifft die der östlichen Landesteile deutlich",
    },
  },
  gleisdorf: {
    kt: "", hoehe: 362,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Raabtal, im welligen Hügelland östlich der Landeshauptstadt",
      praegung: "Das offene Hügelland liegt schon im Einflussbereich der pannonischen Trockenheit und bekommt weniger Niederschlag als der Alpenrand",
      zweitens: "Was im Sommer fällt, fällt konzentriert: die Gewitter über dem Hügelland gehören zu den hagelträchtigsten des Landes",
    },
  },
  furstenfeld: {
    kt: "", hoehe: 255,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Feistritztal im östlichen Hügelland, nahe der Landesgrenze",
      praegung: "Dies ist eine der wärmsten und trockensten Ecken des Landes, mit pannonischem Einfluss und langer Vegetationszeit",
      zweitens: "Die flache Talweitung heizt sich im Sommer stark auf, und die Zahl der heißen Tage übertrifft die des Grazer Beckens",
    },
  },
  koflach: {
    kt: "", hoehe: 451,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Kainachtal am Fuß der Gleinalpe und der Stubalpe",
      praegung: "Der Gebirgszug im Norden schirmt gegen die kalten Nordwestlagen ab, und das Tal fällt milder aus als die Hochflächen ringsum",
      zweitens: "Von den Almen fließt nachts kühle Luft ins Becken, was die Sommernächte erträglicher macht als in der Ebene",
    },
  },
  hartberg: {
    kt: "", hoehe: 396,
    de: {
      regionIn: "in der Steiermark",
      lage: "am Fuß des Masenbergs, am Rand des oststeirischen Hügellands",
      praegung: "Am Übergang vom Bergland zum Hügelland treffen die feuchtere Luft des Alpenostrands und die pannonische Trockenheit aufeinander",
      zweitens: "Der Hang im Rücken fängt die Morgensonne, und die Obstkulturen reichen bis an den Ortsrand",
    },
  },
  gratwein: {
    kt: "", hoehe: 406,
    de: {
      regionIn: "in der Steiermark",
      lage: "im Murtal nördlich der Landeshauptstadt, am Fuß des Plabutschzugs",
      praegung: "Das enge Flusstal leitet die Kaltluft aus dem Bergland ab und bleibt in klaren Nächten kühler als das Becken weiter südlich",
      zweitens: "Unter einer winterlichen Inversion staut sich auch hier die Luft, und der Dunst zieht sich das ganze Tal entlang",
    },
  },
  murau: {
    kt: "", hoehe: 841,
    de: {
      regionIn: "in der Steiermark",
      lage: "im oberen Murtal, eingefasst von den Niederen Tauern und der Gurktaler Gruppe",
      praegung: "Das hoch gelegene Tal zählt zu den kältesten bewohnten Gegenden des Landes, und die Schneedecke hält sich dort Monate",
      zweitens: "Die Gebirgsgruppen ringsum nehmen der Strömung von allen Seiten die Feuchte, weshalb das Tal trotz der Höhe vergleichsweise trocken ist",
    },
  },
  "bad-radkersburg": {
    kt: "", hoehe: 212,
    de: {
      regionIn: "in der Steiermark",
      lage: "an der Mur im südöstlichsten Winkel des Landes, an der Staatsgrenze",
      praegung: "Dies ist die wärmste und sonnigste Ecke der Steiermark, mit pannonischem Klima und einer Vegetationszeit, die jede andere Landesgegend übertrifft",
      zweitens: "Die flache Flussebene heizt sich im Sommer stark auf, und die Gewitter kommen hier meist aus Südwesten über die slowenische Grenze",
    },
  },

  // ── Tirol ─────────────────────────────────────────────────────────────────────────────────
  rum: {
    kt: "", hoehe: 623,
    de: {
      regionIn: "in Tirol",
      lage: "auf der Hangterrasse über dem Inntal, östlich der Landeshauptstadt",
      praegung: "Die Terrasse liegt in derselben Föhnrinne wie das Becken darunter, aber hoch genug, um an Inversionstagen über dem Dunst zu stehen",
      zweitens: "Die Nordkette im Rücken wirft im Hochwinter früh Schatten, was die Abkühlung am Nachmittag beschleunigt",
    },
  },
  reutte: {
    kt: "", hoehe: 856,
    de: {
      regionIn: "in Tirol",
      lage: "im Lechtal des Außerferns, unmittelbar am Alpennordrand",
      praegung: "Der Talabschnitt liegt vor der ersten Kette und bekommt bei Nordweststau die höchsten Niederschlagssummen Tirols",
      zweitens: "Anders als das Inntal liegt das Außerfern im Einzugsbereich des Alpenvorlands, und das Wetter kommt hier aus Nordwesten statt aus dem Süden",
    },
  },
  "matrei-in-osttirol": {
    kt: "", hoehe: 946,
    de: {
      regionIn: "in Tirol",
      lage: "im Iseltal am Südrand der Hohen Tauern",
      praegung: "Südlich des Alpenhauptkamms gilt eine andere Ordnung: mehr Sonnenstunden als im Inntal und Niederschlag vor allem bei Südstau",
      zweitens: "Das tief eingeschnittene Tal sammelt in klaren Winternächten die Kaltluft der Gletschertäler darüber",
    },
  },

  // ── Vorarlberg ────────────────────────────────────────────────────────────────────────────
  hard: {
    kt: "", hoehe: 396,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Bodenseeufer, wo der Rhein in den See mündet",
      praegung: "Der große Wasserkörper mildert die Winter und dämpft die Sommerhitze wie an keiner anderen Lage des Landes",
      zweitens: "Über der Wasserfläche bilden sich im Spätherbst ausgedehnte Nebelfelder, die mit auflandigem Wind bis ins Hinterland ziehen",
    },
  },
  lauterach: {
    kt: "", hoehe: 413,
    de: {
      regionIn: "in Vorarlberg",
      lage: "im Rheindelta zwischen Riedlandschaft und Seeufer",
      praegung: "Das flache Ried mit hohem Grundwasserstand ist eine der nebelreichsten Lagen des Rheintals",
      zweitens: "Zum See hin offen, bekommt der Ort die auflandigen Winde ungebremst ab, während der Pfänderstock im Osten die Westströmung staut",
    },
  },
  wolfurt: {
    kt: "", hoehe: 413,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Hangfuß des Pfänderstocks, am Ostrand der Rheinebene",
      praegung: "Der Anstieg unmittelbar im Osten hebt die feuchte Nordwestluft, und die Niederschlagssumme übertrifft die der offenen Ebene",
      zweitens: "Die Hanglage über dem Talboden liegt an Nebeltagen häufig knapp über der Hochnebeldecke, die die Ebene füllt",
    },
  },
  rankweil: {
    kt: "", hoehe: 471,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Fuß des Hohen Freschen, am Ostrand der Rheinebene",
      praegung: "Zwischen Ebene und Bergflanke liegt ein schmaler Streifen, auf dem die Kaltluft der Nacht abfließt statt sich zu sammeln",
      zweitens: "Bei Südlagen greift der Föhn aus dem Walgau herein und räumt die Bewölkung oft innerhalb einer Stunde ab",
    },
  },
  gotzis: {
    kt: "", hoehe: 427,
    de: {
      regionIn: "in Vorarlberg",
      lage: "am Hangfuß zwischen Rheinebene und den ersten Felswänden",
      praegung: "Der Fels im Rücken speichert die Tageswärme und gibt sie abends ab, was die Spätsommerabende milder macht als auf dem offenen Talboden",
      zweitens: "Bei Nordwestlagen steigt die Luft an derselben Wand auf, und der Niederschlag fällt höher aus als wenige Kilometer westlich",
    },
  },
  altach: {
    kt: "", hoehe: 413,
    de: {
      regionIn: "in Vorarlberg",
      lage: "auf dem flachen Talboden der Rheinebene, nahe der Schweizer Grenze",
      praegung: "Die Ebene ohne schützendes Relief ist eine der nebelreicheren Lagen des Landes, und die Decke hält sich im Spätherbst oft ganztägig",
      zweitens: "Der Föhn aus dem Süden erreicht den Talboden abgeschwächt, weil sich die Strömung in der breiten Ebene verteilt",
    },
  },
  nenzing: {
    kt: "", hoehe: 527,
    de: {
      regionIn: "in Vorarlberg",
      lage: "im Walgau am Eingang zum Gamperdonatal",
      praegung: "Das Seitental führt nachts die Kaltluft der Berge in den Walgau, und die Tiefstwerte bleiben unter denen der Rheinebene",
      zweitens: "Bei Südlagen bündelt der Walgau die Strömung, und der Föhn erreicht hier höhere Spitzen als im offenen Rheintal",
    },
  },
  lech: {
    kt: "", hoehe: 1442,
    de: {
      regionIn: "in Vorarlberg",
      lage: "im hintersten Talkessel am Nordfuß des Arlbergs",
      praegung: "Auf dieser Höhe und unmittelbar am Alpennordrand fällt mehr Schnee als fast überall sonst im Land, und die Decke hält sich bis weit ins Frühjahr",
      zweitens: "Die steilen Flanken ringsum verkürzen den Sonnentag im Hochwinter und halten die Kaltluft im Kessel",
    },
  },
};

/** Für den Wächter und für Aufrufer, die wissen wollen, ob sich das Einhängen lohnt. */
export const AT_SLUGS = Object.keys(atStadtFakten);
