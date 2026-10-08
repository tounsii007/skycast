// ORTSFAKTEN FÜR SCHWEIZER STÄDTE — zweisprachig, Deutsch und Französisch.
//
// Schwesterdatei zu `de-city-facts` und `fr-city-facts`, mit EINEM Unterschied im Zuschnitt: die
// deutschen und französischen Tabellen tragen je eine Sprache, weil ein deutscher Ort auf Deutsch
// und ein französischer auf Französisch gesucht wird. Die Schweiz ist beides. Darum trägt jede
// Zeile hier BEIDE Sprachen, und das Tor in `ch-city-copy` lässt `de` und `fr` gleichermassen
// durch — ein Walliser Ort wird in der Romandie französisch und in der Deutschschweiz deutsch
// gesucht, und beide Seiten existieren.
//
// ── DIE DREI SCHWEIZER ENTITÄTEN, gemessen am 08.10.2026 ─────────────────────────────────────
//
// Was in Deutschland das Bundesland und in Frankreich das Département ist, ist hier der KANTON —
// und die Schweizer Wettbewerber schreiben ihn als zweibuchstabiges Kürzel in den Titel:
//
//     meteo-ch.ch   „Wetter Zürich (ZH): heute, morgen & 16 Tage, Temperatur“
//     meteo-ch.ch   „Météo Lausanne (VD) : aujourd'hui et demain, température, 15 jours“
//
// Der zweite Schweizer Zusatz ist die HÖHE ÜBER MEER. SRF Meteo trägt sie in jeder Beschreibung
// („Zürich, 408 m ü.M.“), La Chaîne Météo ebenso („Altitude : 505m“). In einem Land, in dem
// La Chaux-de-Fonds auf 995 m und Bellinzona auf 230 m liegt — 765 Höhenmeter bei 200 km
// Luftlinie —, ist die Höhe eine Wetterangabe und kein Beiwerk.
//
// Der dritte ist das Wort SCHWEIZ selbst: in der französischen Autovervollständigung steht
// `meteo <ville> suisse` in 11 von 15 Listen, meist auf Rang 1.
//
// Höhe, Kanton und Lage stammen aus der Open-Meteo-Geokodierung (08.10.2026) — demselben
// Datenlieferanten, den die Seite ohnehin benutzt —, nicht aus dem Gedächtnis.
//
// ── DIE REGEL, DIE IN DER SCHWEIZ VIEL HÄUFIGER GREIFT ALS IN DEUTSCHLAND ────────────────────
//
// `de-city-facts` hält fest, dass ein Ort nie mit seinem Bundesland gleichgesetzt werden darf,
// weil „Hamburg liegt in Hamburg“ für die drei Stadtstaaten herauskäme. In der Schweiz ist das
// nicht die Ausnahme, sondern fast die Regel: Zürich, Bern, Luzern, Zug, Fribourg, Schaffhausen,
// Neuchâtel, Genf, Basel und St. Gallen heissen wie ihr Kanton — ZEHN der 35 Orte. Darum steht
// der Kanton hier gar nicht erst als nackter Name, sondern ausschliesslich als fertige
// Umstandsangabe (`kantonIn` / `cantonDans`), die auch dann trägt, wenn Ort und Kanton
// denselben Namen haben.
//
// Dasselbe Verfahren löst nebenbei die französische Artikelfrage, an der eine zusammengesetzte
// Vorlage sicher scheitern würde: „dans le canton de Vaud“, aber „du Valais“, „du Tessin“,
// „des Grisons“. Ein Platzhalter, der nur den Kantonsnamen einsetzt, kann das nicht wissen.

/** Die Felder einer Sprache. `lage` und die beiden Sätze sind für diese Sprache geschrieben,
 *  nicht übersetzt — das ist der Unterschied zwischen einer Ortsschicht und einer Lokalisierung. */
export interface ChSprachFakten {
  /** Präpositionalphrase OHNE den Ortsnamen, die hinter den Namen passt: „am unteren Zürichsee“.
   *  Mindestens 25 Zeichen — eine Landschaft ohne Bezugspunkt beantwortet nicht, WO der Ort liegt. */
  lage: string;
  /** Fertiger Hauptsatz zur Wetterprägung, grossgeschrieben beginnend. */
  praegung: string;
  /** Zweiter fertiger Hauptsatz, anderer Zugang als `praegung`. Nie ein Ereignis (Hochwasser,
   *  Sturm), immer ein Wetterzug — die Luftgüteseite kann mit einem Ereignis nichts anfangen. */
  zweitens: string;
  /** Fertige Umstandsangabe mit dem Kanton, inklusive Präposition und Artikel. */
  kantonIn: string;
}

export interface ChStadtFakten {
  /** Das zweibuchstabige Kantonskürzel — die Form, die die Schweizer Wettbewerber in den Titel
   *  setzen. Steht hier als eigenes Feld, weil der Titel es ohne die Präposition braucht. */
  kt: string;
  /** Meter über Meer, aus der Geokodierung. */
  hoehe: number;
  de: ChSprachFakten;
  fr: ChSprachFakten;
}

/** Schlüssel ist der SLUG, wie ihn `/weather/switzerland/<slug>` führt — am 08.10.2026 gegen die
 *  Live-Seite geprüft, H1 und Canonical je Eintrag. Die neun Zürcher Kreise (`zurich-kreis-*`)
 *  stehen bewusst NICHT hier: sie sind Stadtteile, nicht Städte, und würden sich zu neunt den
 *  Wettertext Zürichs teilen. */
export const chStadtFakten: Record<string, ChStadtFakten> = {
  // ── Mittelland und Zürichsee ───────────────────────────────────────────────────────────────
  zurich: {
    kt: "ZH", hoehe: 429,
    de: {
      kantonIn: "im Kanton Zürich",
      lage: "am Nordende des Zürichsees, wo sich die Limmat aus dem Becken löst",
      praegung: "Die Stadt liegt im Mittelland, und das heisst im Winterhalbjahr vor allem eines: Hochnebel, der sich unter einer Inversion staut und tagelang liegen bleiben kann",
      zweitens: "Zwischen Uetliberg und Zürichberg wirkt das Tal wie eine Rinne, die Westwinde beschleunigt und Kaltluft an klaren Nächten am Seeufer sammelt",
    },
    fr: {
      kantonIn: "dans le canton de Zurich",
      lage: "à la pointe nord du lac de Zurich, là où la Limmat quitte la cuvette",
      praegung: "La ville est posée sur le Plateau suisse, ce qui veut dire une chose en hiver : un stratus tenace installé sous une inversion, qui peut rester en place plusieurs jours",
      zweitens: "Entre l'Uetliberg et le Zürichberg, la vallée fait office de couloir : elle accélère les vents d'ouest et rassemble l'air froid au bord du lac par nuit claire",
    },
  },
  winterthur: {
    kt: "ZH", hoehe: 441,
    de: {
      kantonIn: "im Kanton Zürich",
      lage: "in der Talweitung der Eulach zwischen Irchel und Tössbergland",
      praegung: "Das Becken ist nach Nordosten offen und nach Süden durch bewaldete Höhenzüge gedeckt, was die Nächte im Jahresmittel kühler ausfallen lässt als am See",
      zweitens: "Die Lage abseits des Sees nimmt dem Herbst den mildernden Wasserkörper: der erste Frost kommt hier regelmässig früher als dreissig Kilometer weiter südwestlich",
    },
    fr: {
      kantonIn: "dans le canton de Zurich",
      lage: "dans l'élargissement de la vallée de l'Eulach, entre l'Irchel et le Tössbergland",
      praegung: "La cuvette s'ouvre au nord-est et se referme au sud derrière des crêtes boisées, si bien que les nuits y sont en moyenne plus fraîches qu'au bord du lac",
      zweitens: "Loin du lac, l'automne perd son régulateur : les premières gelées arrivent ici régulièrement plus tôt qu'à trente kilomètres au sud-ouest",
    },
  },
  uster: {
    kt: "ZH", hoehe: 469,
    de: {
      kantonIn: "im Kanton Zürich",
      lage: "am Greifensee im Zürcher Oberland, am Übergang zur Hügelstufe",
      praegung: "Der Ort liegt an der Schwelle, an der das flache Mittelland in das Oberland ansteigt, und bekommt von beidem etwas ab",
      zweitens: "Mit jedem Höhenmeter nach Osten fällt mehr Niederschlag, und im Winter geht Regen hier früher in Schnee über als im Stadtzürcher Becken",
    },
    fr: {
      kantonIn: "dans le canton de Zurich",
      lage: "au bord du Greifensee, dans l'Oberland zurichois, au seuil des collines",
      praegung: "La localité se tient au point où le Plateau s'élève vers l'Oberland, et reçoit un peu des deux régimes",
      zweitens: "Chaque mètre gagné vers l'est apporte davantage de précipitations, et en hiver la pluie y passe à la neige plus tôt que dans la cuvette urbaine de Zurich",
    },
  },
  wetzikon: {
    kt: "ZH", hoehe: 539,
    de: {
      kantonIn: "im Kanton Zürich",
      lage: "im Zürcher Oberland auf der Terrasse über dem Pfäffikersee",
      praegung: "Gut hundert Meter über dem Zürichseespiegel macht sich die Höhe im Winter als längere Schneedecke bemerkbar",
      zweitens: "Die Hügelstufe vor den Voralpen hebt anströmende Luft an, und daraus entstehen im Sommerhalbjahr Schauer, die das flache Land weiter westlich auslässt",
    },
    fr: {
      kantonIn: "dans le canton de Zurich",
      lage: "dans l'Oberland zurichois, sur la terrasse dominant le lac de Pfäffikon",
      praegung: "Cent mètres au-dessus du niveau du lac de Zurich, l'altitude se lit en hiver à la durée de l'enneigement",
      zweitens: "Le gradin de collines devant les Préalpes soulève l'air qui l'aborde, et il en naît à la belle saison des averses que la plaine plus à l'ouest ne reçoit pas",
    },
  },
  horgen: {
    kt: "ZH", hoehe: 415,
    de: {
      kantonIn: "im Kanton Zürich",
      lage: "am linken Ufer des Zürichsees unterhalb des Zimmerbergs",
      praegung: "Der See ist hier der eigentliche Wetterfaktor: er dämpft die Nachtkälte im Herbst und hält die Frühjahrswärme zurück",
      zweitens: "Der Hang im Rücken stellt sich den Westwinden entgegen und verschiebt den Niederschlag ein Stück weit auf die Seeseite",
    },
    fr: {
      kantonIn: "dans le canton de Zurich",
      lage: "sur la rive gauche du lac de Zurich, au pied du Zimmerberg",
      praegung: "Le lac est ici le vrai facteur météorologique : il amortit le froid nocturne de l'automne et retient la chaleur du printemps",
      zweitens: "Le versant qui ferme l'arrière-plan s'oppose aux vents d'ouest et décale une part des précipitations vers la rive",
    },
  },
  rapperswil: {
    kt: "SG", hoehe: 408,
    de: {
      kantonIn: "im Kanton St. Gallen",
      lage: "auf der Halbinsel am oberen Zürichsee, wo der Seedamm hinüberführt",
      praegung: "Die Lage weit im Wasser gibt dem Ort milde Nächte und nimmt den Sommertagen ein paar Zehntel der Spitzenwärme",
      zweitens: "Nach Südosten öffnet sich das Linthgebiet zu den Glarner Alpen, und von dort her ziehen Gewitter im Sommer oft als Erstes heran",
    },
    fr: {
      kantonIn: "dans le canton de Saint-Gall",
      lage: "sur la presqu'île du haut lac de Zurich, à l'amorce de la digue",
      praegung: "La position avancée dans l'eau adoucit les nuits et retire quelques dixièmes aux pointes de chaleur estivales",
      zweitens: "Au sud-est, la plaine de la Linth s'ouvre vers les Alpes glaronnaises, et c'est de là que les orages d'été arrivent le plus souvent en premier",
    },
  },
  "rapperswil-jona": {
    kt: "SG", hoehe: 424,
    de: {
      kantonIn: "im Kanton St. Gallen",
      lage: "auf der Terrasse über dem oberen Zürichsee, am Fuss des Bachtels",
      praegung: "Ein paar Höhenmeter über dem Seespiegel reichen aus, damit die Nebelobergrenze an manchen Novembertagen unterhalb des Ortes liegt",
      zweitens: "Der Hang nach Norden fängt die Feuchte ab, die vom See aufsteigt, und beschert dem Gebiet mehr Niederschlagstage als dem gegenüberliegenden Ufer",
    },
    fr: {
      kantonIn: "dans le canton de Saint-Gall",
      lage: "sur la terrasse dominant le haut lac de Zurich, au pied du Bachtel",
      praegung: "Quelques mètres au-dessus du plan d'eau suffisent pour que le sommet du stratus passe, certains jours de novembre, sous le niveau de la localité",
      zweitens: "Le versant exposé au nord retient l'humidité qui monte du lac et vaut au secteur davantage de jours de précipitations que la rive opposée",
    },
  },

  // ── Bern und das westliche Mittelland ──────────────────────────────────────────────────────
  bern: {
    kt: "BE", hoehe: 549,
    de: {
      kantonIn: "im Kanton Bern",
      lage: "in der Aareschlaufe, auf dem Sandsteinsporn über dem Fluss",
      praegung: "Der Alpenkranz im Süden ist nah genug, dass Staulagen hier regelmässig mehr Regen bringen als weiter nördlich im Mittelland",
      zweitens: "In der eingeschnittenen Flussschlaufe hält sich Kaltluft länger als auf den Höhen ringsum, und der Nebel löst sich entsprechend später auf",
    },
    fr: {
      kantonIn: "dans le canton de Berne",
      lage: "dans la boucle de l'Aar, sur l'éperon de grès qui domine la rivière",
      praegung: "La couronne alpine au sud est assez proche pour que les situations de barrage y donnent régulièrement plus de pluie que plus au nord du Plateau",
      zweitens: "Dans la boucle encaissée, l'air froid stagne plus longtemps que sur les hauteurs alentour, et le brouillard se dissipe d'autant plus tard",
    },
  },
  koniz: {
    kt: "BE", hoehe: 577,
    de: {
      kantonIn: "im Kanton Bern",
      lage: "auf dem Hügelland südwestlich der Aareschlaufe, zwischen Gurten und Längenberg",
      praegung: "Die offene Höhenlage über dem Flusstal bringt dem Ort an klaren Wintertagen Sonne, während unten der Nebel steht",
      zweitens: "Gegen die Voralpen hin nimmt der Niederschlag spürbar zu, und ein Südstau macht sich hier früher bemerkbar als im Seeland",
    },
    fr: {
      kantonIn: "dans le canton de Berne",
      lage: "sur les collines au sud-ouest de la boucle de l'Aar, entre le Gurten et le Längenberg",
      praegung: "La position dégagée au-dessus de la vallée vaut à la commune du soleil les jours clairs d'hiver, pendant que le brouillard tient en bas",
      zweitens: "Vers les Préalpes, les précipitations augmentent nettement, et un barrage de sud se fait sentir ici plus tôt que dans le Seeland",
    },
  },
  thun: {
    kt: "BE", hoehe: 560,
    de: {
      kantonIn: "im Kanton Bern",
      lage: "am Ausfluss der Aare aus dem Thunersee, vor der Kette des Stockhorns",
      praegung: "Der Ort steht am Tor zum Berner Oberland, und bei Südwind greift der Föhn aus dem Kandertal bis an den See durch",
      zweitens: "Der tiefe See wirkt als Wärmespeicher und hält die Herbstnächte am Ufer über dem Wert der umliegenden Hügel",
    },
    fr: {
      kantonIn: "dans le canton de Berne",
      lage: "à la sortie de l'Aar du lac de Thoune, face à la chaîne du Stockhorn",
      praegung: "La ville garde l'entrée de l'Oberland bernois, et par vent du sud le fœhn de la vallée de la Kander pousse jusqu'au lac",
      zweitens: "Le lac profond fait réservoir de chaleur et maintient les nuits d'automne au bord de l'eau au-dessus des collines voisines",
    },
  },
  "biel-bienne": {
    kt: "BE", hoehe: 434,
    de: {
      kantonIn: "im Kanton Bern",
      lage: "am Ostende des Bielersees, unmittelbar am Jurasüdfuss",
      praegung: "Der Jura im Rücken schirmt die Stadt gegen Nordwestwind ab und lässt die Rebhänge am See spürbar milder ausfallen als das offene Seeland",
      zweitens: "Zwischen Jurakette und Seebecken bündelt sich die Luft, und die Bise weht hier kräftiger und länger als dreissig Kilometer östlich",
    },
    fr: {
      kantonIn: "dans le canton de Berne",
      lage: "à l'extrémité est du lac de Bienne, au pied sud du Jura",
      praegung: "Le Jura dans le dos abrite la ville du vent de nord-ouest et rend les coteaux du lac sensiblement plus doux que le Seeland ouvert",
      zweitens: "Entre la chaîne et la cuvette lacustre, l'air se canalise : la bise y souffle plus fort et plus longtemps qu'à trente kilomètres à l'est",
    },
  },

  // ── Nordwestschweiz und Hochrhein ──────────────────────────────────────────────────────────
  basel: {
    kt: "BS", hoehe: 279,
    de: {
      kantonIn: "im Kanton Basel-Stadt",
      lage: "im Rheinknie, wo der Strom aus dem Hochrheintal nach Norden schwenkt",
      praegung: "Unter den grossen Schweizer Städten liegt keine tiefer, und die Burgundische Pforte öffnet die Stadt nach Südwesten zur Wärme hin",
      zweitens: "Die Sommer fallen hier regelmässig heisser aus als im übrigen Mittelland, und die Zahl der Frosttage liegt deutlich darunter",
    },
    fr: {
      kantonIn: "dans le canton de Bâle-Ville",
      lage: "dans le coude du Rhin, là où le fleuve oblique vers le nord",
      praegung: "Aucune grande ville suisse ne se tient plus bas, et la trouée de Belfort l'ouvre au sud-ouest, du côté de la chaleur",
      zweitens: "Les étés y sont régulièrement plus chauds que sur le reste du Plateau, et le nombre de jours de gel nettement inférieur",
    },
  },
  schaffhausen: {
    kt: "SH", hoehe: 403,
    de: {
      kantonIn: "im Kanton Schaffhausen",
      lage: "in der Rheinschlaufe unterhalb des Randens, oberhalb des Rheinfalls",
      praegung: "Als einzige Schweizer Stadt nördlich des Rheins steht sie klimatisch schon halb im süddeutschen Raum, mit etwas trockeneren Sommern",
      zweitens: "Der Randen schirmt gegen Westen ab, und im Flusstal sammelt sich an ruhigen Herbstnächten zäher Bodennebel",
    },
    fr: {
      kantonIn: "dans le canton de Schaffhouse",
      lage: "dans la boucle du Rhin au pied du Randen, en amont des chutes",
      praegung: "Seule ville suisse au nord du Rhin, elle relève déjà à demi du climat du sud de l'Allemagne, avec des étés un peu plus secs",
      zweitens: "Le Randen fait écran à l'ouest, et dans la vallée du fleuve un brouillard de sol tenace s'installe lors des nuits calmes d'automne",
    },
  },

  // ── Zentralschweiz ─────────────────────────────────────────────────────────────────────────
  luzern: {
    kt: "LU", hoehe: 437,
    de: {
      kantonIn: "im Kanton Luzern",
      lage: "am Ausfluss der Reuss aus dem Vierwaldstättersee, vor Pilatus und Rigi",
      praegung: "Die Berge stehen hier unmittelbar am Wasser, und ein Südstau an ihrer Nordflanke bringt der Stadt mehr Niederschlag als dem flachen Mittelland",
      zweitens: "Bei Südföhn fällt die Luft über den Alpenkamm herab, die Sicht wird glasklar und die Temperatur steigt binnen Stunden",
    },
    fr: {
      kantonIn: "dans le canton de Lucerne",
      lage: "à la sortie de la Reuss du lac des Quatre-Cantons, face au Pilate et au Rigi",
      praegung: "Les montagnes plongent ici directement dans l'eau, et un barrage de sud sur leur flanc nord vaut à la ville plus de précipitations que le Plateau ouvert",
      zweitens: "Par fœhn du sud, l'air retombe par-dessus la crête alpine : la visibilité devient limpide et la température grimpe en quelques heures",
    },
  },
  emmen: {
    kt: "LU", hoehe: 464,
    de: {
      kantonIn: "im Kanton Luzern",
      lage: "am Zusammenfluss von Kleiner Emme und Reuss, nördlich der Kantonshauptstadt",
      praegung: "Die Talebene liegt offen zwischen zwei Flüssen, und das macht sie zu einer der nebelreicheren Lagen der Zentralschweiz",
      zweitens: "Zum Entlebuch hin steigt das Gelände an, und von dort kommen im Sommerhalbjahr die Gewitterzellen über den Ort",
    },
    fr: {
      kantonIn: "dans le canton de Lucerne",
      lage: "au confluent de la Petite Emme et de la Reuss, au nord du chef-lieu",
      praegung: "La plaine s'étend à découvert entre deux rivières, ce qui en fait l'un des secteurs les plus brumeux de Suisse centrale",
      zweitens: "Vers l'Entlebuch le terrain s'élève, et c'est de là que les cellules orageuses passent sur la commune à la belle saison",
    },
  },
  kriens: {
    kt: "LU", hoehe: 476,
    de: {
      kantonIn: "im Kanton Luzern",
      lage: "am Fuss des Pilatus, am Südrand des Luzerner Beckens",
      praegung: "Der Berg vor der Haustür hebt feuchte Westluft an, und die Niederschlagssumme fällt entsprechend höher aus als wenige Kilometer nordwärts",
      zweitens: "Im Windschatten des Massivs bleibt es bei Nordlagen auffallend ruhig, während das offene Becken schon böig ist",
    },
    fr: {
      kantonIn: "dans le canton de Lucerne",
      lage: "au pied du Pilate, en bordure sud de la cuvette lucernoise",
      praegung: "Le massif tout proche soulève l'air humide d'ouest, et le cumul de précipitations y dépasse celui relevé quelques kilomètres plus au nord",
      zweitens: "À l'abri de la montagne, le temps reste remarquablement calme par régime de nord, alors que la cuvette ouverte est déjà exposée aux rafales",
    },
  },
  zug: {
    kt: "ZG", hoehe: 425,
    de: {
      kantonIn: "im Kanton Zug",
      lage: "zwischen Zugersee und Zugerberg, am Fuss des Hangs",
      praegung: "See und Berg liegen hier eng beieinander: das Wasser mildert die Nächte, der Hang im Rücken hält den Nordwind ab",
      zweitens: "Bei Föhnlagen aus dem Süden reisst die Bewölkung über dem Becken häufig auf, während das Mittelland unter Hochnebel bleibt",
    },
    fr: {
      kantonIn: "dans le canton de Zoug",
      lage: "entre le lac de Zoug et le Zugerberg, au pied du versant",
      praegung: "Lac et montagne se touchent presque : l'eau adoucit les nuits, le versant dans le dos coupe le vent du nord",
      zweitens: "En situation de fœhn du sud, le ciel se dégage souvent au-dessus de la cuvette alors que le Plateau reste sous le stratus",
    },
  },

  // ── Ostschweiz und Bodensee ────────────────────────────────────────────────────────────────
  "sankt-gallen": {
    kt: "SG", hoehe: 684,
    de: {
      kantonIn: "im Kanton St. Gallen",
      lage: "in der Mulde zwischen Rosenberg und Freudenberg, über dem Bodenseeufer",
      praegung: "Keine andere grosse Schweizer Stadt liegt so hoch, und das zeigt sich an der Zahl der Schneetage",
      zweitens: "Der Alpstein südlich der Stadt staut heranziehende Nordwestluft, was die Niederschlagssumme über den Mittelwert des Mittellandes hebt",
    },
    fr: {
      kantonIn: "dans le canton de Saint-Gall",
      lage: "dans la combe entre Rosenberg et Freudenberg, au-dessus de la rive du lac de Constance",
      praegung: "Aucune autre grande ville suisse ne se tient aussi haut, et cela se lit au nombre de jours de neige",
      zweitens: "L'Alpstein, au sud de la ville, bloque l'air de nord-ouest qui l'aborde, ce qui porte le cumul de précipitations au-dessus de la moyenne du Plateau",
    },
  },
  wil: {
    kt: "SG", hoehe: 569,
    de: {
      kantonIn: "im Kanton St. Gallen",
      lage: "auf der Anhöhe über dem Thurtal, am Übergang zum Hinterthurgau",
      praegung: "Die Lage über dem Flusstal hebt den Ort an klaren Wintermorgen gerade so weit über die Kaltluft, dass die Sonne früher durchkommt",
      zweitens: "Von Nordwesten her zieht die Feuchte ungehindert heran, bevor sie weiter östlich am Alpstein ansteigt",
    },
    fr: {
      kantonIn: "dans le canton de Saint-Gall",
      lage: "sur la hauteur dominant la vallée de la Thur, au seuil du Hinterthurgau",
      praegung: "La position au-dessus de la vallée hisse la localité juste assez haut, par matin clair d'hiver, pour que le soleil perce plus tôt",
      zweitens: "L'humidité arrive sans obstacle du nord-ouest avant de s'élever, plus à l'est, contre l'Alpstein",
    },
  },
  frauenfeld: {
    kt: "TG", hoehe: 417,
    de: {
      kantonIn: "im Kanton Thurgau",
      lage: "im breiten Thurtal zwischen Seerücken und Immenberg",
      praegung: "Das offene Tal gehört zu den trockeneren Ecken der Ostschweiz, weil der Alpstein einen Teil der Südstaulagen abfängt",
      zweitens: "In der Flussniederung sammelt sich an windstillen Nächten Kaltluft, und die Frühfröste setzen hier früher ein als am Bodensee",
    },
    fr: {
      kantonIn: "dans le canton de Thurgovie",
      lage: "dans la large vallée de la Thur, entre le Seerücken et l'Immenberg",
      praegung: "La vallée ouverte compte parmi les secteurs les plus secs de Suisse orientale, l'Alpstein interceptant une part des barrages de sud",
      zweitens: "Dans le fond de vallée, l'air froid s'accumule par nuit sans vent, et les gelées précoces y arrivent avant celles du lac de Constance",
    },
  },
  kreuzlingen: {
    kt: "TG", hoehe: 414,
    de: {
      kantonIn: "im Kanton Thurgau",
      lage: "am Südufer des Bodensees, unmittelbar an der Grenze zu Konstanz",
      praegung: "Der grosse Wasserkörper im Norden hält die Winter hier milder und die Sommer ausgeglichener als im Landesinneren",
      zweitens: "Über dem See bilden sich im Spätherbst ausgedehnte Nebelfelder, die mit auflandigem Wind bis in die Stadt ziehen",
    },
    fr: {
      kantonIn: "dans le canton de Thurgovie",
      lage: "sur la rive sud du lac de Constance, à la frontière même de Constance",
      praegung: "La grande masse d'eau au nord y rend les hivers plus doux et les étés plus réguliers que dans l'intérieur des terres",
      zweitens: "En fin d'automne, de vastes nappes de brouillard se forment sur le lac et gagnent la ville dès que le vent porte vers la rive",
    },
  },
  chur: {
    kt: "GR", hoehe: 601,
    de: {
      kantonIn: "im Kanton Graubünden",
      lage: "am Eingang zum Bündner Rheintal, am Fuss von Calanda und Mittenberg",
      praegung: "Die Stadt ist eine der klassischen Föhnlagen der Schweiz: fällt die Luft aus dem Süden über den Alpenkamm ab, steigt die Temperatur im Winter binnen Stunden zweistellig",
      zweitens: "Das enge Tal bündelt den Wind auf seine Achse und hält im Gegenzug den flachen Hochnebel des Mittellandes draussen",
    },
    fr: {
      kantonIn: "dans le canton des Grisons",
      lage: "à l'entrée de la vallée du Rhin grison, au pied du Calanda et du Mittenberg",
      praegung: "La ville est l'un des sites à fœhn classiques de Suisse : quand l'air du sud retombe par-dessus la crête alpine, la température gagne dix degrés en quelques heures, même en hiver",
      zweitens: "La vallée étroite canalise le vent sur son axe et tient à distance, en retour, le stratus bas du Plateau",
    },
  },

  // ── Südschweiz, Tessin ─────────────────────────────────────────────────────────────────────
  lugano: {
    kt: "TI", hoehe: 284,
    de: {
      kantonIn: "im Kanton Tessin",
      lage: "am Luganersee zwischen San Salvatore und Monte Brè",
      praegung: "Südlich des Alpenhauptkamms gilt eine andere Ordnung: milde, nasse Winter, heisse Sommer und die höchsten Niederschlagssummen des Landes bei Südstau",
      zweitens: "Die Sonnenscheindauer übertrifft die der Deutschschweizer Städte deutlich, weil der winterliche Hochnebel des Mittellandes hier nicht hinkommt",
    },
    fr: {
      kantonIn: "dans le canton du Tessin",
      lage: "au bord du lac de Lugano, entre le San Salvatore et le Monte Brè",
      praegung: "Au sud de la crête alpine règne un autre ordre : hivers doux et humides, étés chauds, et les cumuls de précipitations les plus élevés du pays en situation de barrage du sud",
      zweitens: "La durée d'ensoleillement dépasse nettement celle des villes alémaniques, le stratus hivernal du Plateau n'arrivant pas jusqu'ici",
    },
  },
  bellinzona: {
    kt: "TI", hoehe: 230,
    de: {
      kantonIn: "im Kanton Tessin",
      lage: "in der Talsohle der Riviera, wo sich Ticino- und Moesa-Tal treffen",
      praegung: "Kaum ein anderer Ort im Land liegt so tief, und die Sommerhitze staut sich im Talkessel entsprechend",
      zweitens: "Die drei zusammenlaufenden Täler führen feuchte Mittelmeerluft heran, die an den Talflanken aufsteigt und sich in schweren Gewittern entlädt",
    },
    fr: {
      kantonIn: "dans le canton du Tessin",
      lage: "au fond de la plaine de la Riviera, au confluent des vallées du Tessin et de la Moesa",
      praegung: "Presque aucune autre ville du pays ne se tient plus bas, et la chaleur estivale s'accumule d'autant dans la cuvette",
      zweitens: "Les trois vallées convergentes acheminent l'air humide méditerranéen, qui s'élève le long des flancs et se décharge en orages violents",
    },
  },

  // ── Genferseebecken und Waadt ──────────────────────────────────────────────────────────────
  geneva: {
    kt: "GE", hoehe: 400,
    de: {
      kantonIn: "im Kanton Genf",
      lage: "am Ausfluss der Rhone aus dem Genfersee, zwischen Jura und Salève",
      praegung: "Die Rinne zwischen Jura und Voralpen bündelt die Bise, den kalten Nordostwind, der hier tagelang anhalten und die gefühlte Temperatur um mehrere Grad drücken kann",
      zweitens: "Der grosse See wirkt als Puffer und hält die Winter milder, als es die Lage am Jurafuss erwarten liesse",
    },
    fr: {
      kantonIn: "dans le canton de Genève",
      lage: "à la sortie du Rhône du Léman, entre le Jura et le Salève",
      praegung: "Le couloir entre Jura et Préalpes canalise la bise, ce vent froid de nord-est qui peut tenir plusieurs jours et faire chuter le ressenti de plusieurs degrés",
      zweitens: "Le grand lac joue le rôle de tampon et garde les hivers plus doux que ne le laisserait attendre la position au pied du Jura",
    },
  },
  vernier: {
    kt: "GE", hoehe: 440,
    de: {
      kantonIn: "im Kanton Genf",
      lage: "auf der Terrasse rechts der Rhone, westlich der Kantonshauptstadt",
      praegung: "Auf der offenen Hochfläche greift die Bise ungebremst durch, kräftiger als unten am Seeufer",
      zweitens: "Im Sommer heizt sich das flache Gelände am Nachmittag stark auf, und Gewitter entstehen bevorzugt über dem nahen Jurakamm",
    },
    fr: {
      kantonIn: "dans le canton de Genève",
      lage: "sur le plateau en rive droite du Rhône, à l'ouest du chef-lieu",
      praegung: "Sur le plateau dégagé, la bise passe sans obstacle, plus vive qu'en contrebas au bord du lac",
      zweitens: "En été, le terrain plat chauffe fortement l'après-midi, et les orages se forment de préférence au-dessus de la crête jurassienne voisine",
    },
  },
  lancy: {
    kt: "GE", hoehe: 421,
    de: {
      kantonIn: "im Kanton Genf",
      lage: "auf der Anhöhe links der Rhone, südlich der Kantonshauptstadt",
      praegung: "Die Hanglage über dem Flusstal bleibt an Nebeltagen oft knapp über der Hochnebeldecke, die das Becken füllt",
      zweitens: "Zum Salève hin steigt das Gelände an, und von dieser Flanke her ziehen die Sommergewitter über das Gebiet",
    },
    fr: {
      kantonIn: "dans le canton de Genève",
      lage: "sur la hauteur en rive gauche du Rhône, au sud du chef-lieu",
      praegung: "Le coteau au-dessus de la vallée reste souvent, les jours de brouillard, juste au-dessus de la nappe qui remplit la cuvette",
      zweitens: "Vers le Salève le terrain s'élève, et c'est par ce flanc que les orages d'été gagnent le secteur",
    },
  },
  lausanne: {
    kt: "VD", hoehe: 453,
    de: {
      kantonIn: "im Kanton Waadt",
      lage: "an den Hängen über dem Nordufer des Genfersees, oberhalb von Ouchy",
      praegung: "Die Stadt zieht sich über rund dreihundert Höhenmeter den Hang hinauf, und zwischen Seeufer und Oberstadt liegen im Winter regelmässig mehrere Grad",
      zweitens: "Der nach Süden geneigte Hang fängt viel Sonne ein und macht die Lavaux-Terrassen zu einer der mildesten Lagen nördlich der Alpen",
    },
    fr: {
      kantonIn: "dans le canton de Vaud",
      lage: "sur les pentes dominant la rive nord du Léman, au-dessus d'Ouchy",
      praegung: "La ville s'étage sur quelque trois cents mètres de dénivelé, et en hiver plusieurs degrés séparent régulièrement les quais de la ville haute",
      zweitens: "Le versant incliné au sud capte beaucoup de soleil et fait des terrasses de Lavaux l'un des sites les plus doux au nord des Alpes",
    },
  },
  montreux: {
    kt: "VD", hoehe: 403,
    de: {
      kantonIn: "im Kanton Waadt",
      lage: "am oberen Ende des Genfersees, im Halbrund der Rochers-de-Naye",
      praegung: "Die Berge im Rücken und der See davor ergeben eine ausgesprochene Gunstlage, in der Palmen und Feigen im Freien überwintern",
      zweitens: "Bei Südwestwind steigt feuchte Luft an der Bergflanke auf, und die Niederschlagssumme übertrifft die des westlichen Seeufers deutlich",
    },
    fr: {
      kantonIn: "dans le canton de Vaud",
      lage: "à l'extrémité amont du Léman, dans le demi-cercle des Rochers-de-Naye",
      praegung: "Les montagnes dans le dos et le lac devant composent un site privilégié où palmiers et figuiers passent l'hiver en pleine terre",
      zweitens: "Par vent de sud-ouest, l'air humide s'élève le long du flanc et le cumul de précipitations dépasse nettement celui de la rive occidentale",
    },
  },
  "yverdon-les-bains": {
    kt: "VD", hoehe: 438,
    de: {
      kantonIn: "im Kanton Waadt",
      lage: "am Südende des Neuenburgersees, in der Ebene der Orbe",
      praegung: "Die flache Seeebene am Jurafuss ist eine der nebelreichsten Lagen des Landes, weil die Feuchte aus dem See im Becken hängen bleibt",
      zweitens: "Dasselbe offene Becken macht die Bise spürbar, die aus Nordosten über die ganze Seelänge anläuft",
    },
    fr: {
      kantonIn: "dans le canton de Vaud",
      lage: "à l'extrémité sud du lac de Neuchâtel, dans la plaine de l'Orbe",
      praegung: "La plaine lacustre au pied du Jura compte parmi les secteurs les plus brumeux du pays, l'humidité du lac restant piégée dans la cuvette",
      zweitens: "Cette même cuvette ouverte expose la commune à la bise, qui prend son élan sur toute la longueur du lac depuis le nord-est",
    },
  },

  // ── Jura und Drei-Seen-Land ────────────────────────────────────────────────────────────────
  "la-chaux-de-fonds": {
    kt: "NE", hoehe: 995,
    de: {
      kantonIn: "im Kanton Neuenburg",
      lage: "in einem Hochtal des Neuenburger Juras, ohne Abfluss nach Süden",
      praegung: "Dies ist die höchstgelegene Stadt der Schweiz und zugleich eine der kältesten Siedlungen Westeuropas in dieser Grössenordnung",
      zweitens: "Das abflusslose Hochtal sammelt an klaren Winternächten Kaltluft, und die Tiefstwerte unterbieten die des Seeufers regelmässig um zehn Grad und mehr",
    },
    fr: {
      kantonIn: "dans le canton de Neuchâtel",
      lage: "dans une haute vallée du Jura neuchâtelois, sans écoulement vers le sud",
      praegung: "C'est la ville la plus haute de Suisse et l'une des agglomérations les plus froides d'Europe occidentale à cette taille",
      zweitens: "La combe fermée accumule l'air froid par nuit claire d'hiver, et les minima y passent régulièrement dix degrés sous ceux du bord du lac",
    },
  },
  neuchatel: {
    kt: "NE", hoehe: 441,
    de: {
      kantonIn: "im Kanton Neuenburg",
      lage: "am Nordwestufer des Neuenburgersees, am Jurahang",
      praegung: "Zwischen See und Jurakette liegt ein schmales mildes Band, auf dem die Reben bis dicht an die Stadt heranreichen",
      zweitens: "Keine fünfzehn Kilometer entfernt und fünfhundert Meter höher beginnt eine ganz andere Wetterwelt – die Höhe entscheidet hier mehr als die Entfernung",
    },
    fr: {
      kantonIn: "dans le canton de Neuchâtel",
      lage: "sur la rive nord-ouest du lac de Neuchâtel, au flanc du Jura",
      praegung: "Entre le lac et la chaîne s'étire une bande douce et étroite où la vigne monte jusqu'aux portes de la ville",
      zweitens: "À moins de quinze kilomètres et cinq cents mètres plus haut commence un tout autre monde météorologique – ici l'altitude pèse davantage que la distance",
    },
  },

  // ── Freiburg und Voralpen ──────────────────────────────────────────────────────────────────
  fribourg: {
    kt: "FR", hoehe: 610,
    de: {
      kantonIn: "im Kanton Freiburg",
      lage: "auf dem Molassesporn in der Saaneschlaufe, über der Schlucht",
      praegung: "Die Stadt liegt auf der Sprachgrenze und zugleich auf der Wetterscheide zwischen dem offenen Mittelland und den Freiburger Voralpen",
      zweitens: "Im eingeschnittenen Flusstal hält sich die Kaltluft, während die Oberstadt an denselben Wintermorgen schon in der Sonne liegt",
    },
    fr: {
      kantonIn: "dans le canton de Fribourg",
      lage: "sur l'éperon de molasse dans la boucle de la Sarine, au-dessus des gorges",
      praegung: "La ville se tient sur la frontière des langues et, du même coup, sur la limite météorologique entre le Plateau ouvert et les Préalpes fribourgeoises",
      zweitens: "Dans la vallée encaissée l'air froid stagne, alors que la ville haute est déjà au soleil les mêmes matins d'hiver",
    },
  },
  bulle: {
    kt: "FR", hoehe: 771,
    de: {
      kantonIn: "im Kanton Freiburg",
      lage: "im Greyerzerland am Fuss der Freiburger Voralpen",
      praegung: "Direkt vor der Bergkette und deutlich über dem Mittelland fällt hier mehr Niederschlag, und der Schnee bleibt länger liegen",
      zweitens: "Bei Nordwestlagen staut sich die Luft an den Voralpen, und was weiter unten als Regen ankommt, ist hier schon Schneeregen",
    },
    fr: {
      kantonIn: "dans le canton de Fribourg",
      lage: "en Gruyère, au pied des Préalpes fribourgeoises",
      praegung: "Face à la chaîne et nettement au-dessus du Plateau, les précipitations y dépassent celles de la plaine et la neige tient plus longtemps",
      zweitens: "Par régime de nord-ouest, l'air bute contre les Préalpes, et ce qui arrive en pluie plus bas tombe déjà ici en neige fondante",
    },
  },

  // ── Wallis ─────────────────────────────────────────────────────────────────────────────────
  sitten: {
    kt: "VS", hoehe: 500,
    de: {
      kantonIn: "im Kanton Wallis",
      lage: "in der Rhoneebene zwischen den Hügeln von Valère und Tourbillon",
      praegung: "Das innere Rhonetal ist die trockenste bewohnte Gegend der Schweiz: die Alpenketten auf beiden Seiten fangen die Feuchte ab, bevor sie das Tal erreicht",
      zweitens: "Die Sonnenscheindauer gehört zu den höchsten des Landes, und die Sommer fallen heiss und die Winter ausgesprochen klar aus",
    },
    fr: {
      kantonIn: "dans le canton du Valais",
      lage: "dans la plaine du Rhône, entre les collines de Valère et de Tourbillon",
      praegung: "La haute vallée du Rhône est la région habitée la plus sèche de Suisse : les chaînes des deux côtés interceptent l'humidité avant qu'elle n'atteigne la plaine",
      zweitens: "La durée d'ensoleillement compte parmi les plus élevées du pays, avec des étés chauds et des hivers particulièrement limpides",
    },
  },
};

/** Fakten zu einem Ort — oder `undefined`. Liest NUR den Slug; das Länder- und Sprachtor sitzt
 *  in `ch-city-copy`, damit es an genau einer Stelle steht. */
export function chFakten(slug: string | undefined): ChStadtFakten | undefined {
  return slug ? chStadtFakten[slug] : undefined;
}

/** Für den Wächter und für Aufrufer, die wissen wollen, ob sich das Einhängen lohnt. */
export const CH_SLUGS = Object.keys(chStadtFakten);
