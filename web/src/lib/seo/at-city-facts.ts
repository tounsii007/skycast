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
};

/** Für den Wächter und für Aufrufer, die wissen wollen, ob sich das Einhängen lohnt. */
export const AT_SLUGS = Object.keys(atStadtFakten);
