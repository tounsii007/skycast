// ORTSFAKTEN FÜR SCHWEIZER STÄDTE — zweisprachig, Deutsch und Französisch.
//
// Schwesterdatei zu `de-city-facts` und `fr-city-facts`, mit EINEM Unterschied im Zuschnitt: die
// deutschen und französischen Tabellen tragen je eine Sprache, weil ein deutscher Ort auf Deutsch
// und ein französischer auf Französisch gesucht wird. Die Schweiz ist beides. Darum trägt jede
// Zeile hier BEIDE Sprachen, und das Tor in `alpine-city-copy` lässt `de` und `fr` gleichermassen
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
// Umstandsangabe (`regionIn` / `cantonDans`), die auch dann trägt, wenn Ort und Kanton
// denselben Namen haben.
//
// Dasselbe Verfahren löst nebenbei die französische Artikelfrage, an der eine zusammengesetzte
// Vorlage sicher scheitern würde: „dans le canton de Vaud“, aber „du Valais“, „du Tessin“,
// „des Grisons“. Ein Platzhalter, der nur den Kantonsnamen einsetzt, kann das nicht wissen.

// Die Feldbeschreibungen stehen seit der Erweiterung auf Österreich und Liechtenstein in
// `alpine-city-types` — dieselbe Zeilenform trägt alle drei Länder, und `regionIn` ist dort
// begründet: in der Schweiz „im Kanton Zürich“, in Österreich „in Tirol“, in Liechtenstein
// „in Liechtenstein“. Eine fertige Umstandsangabe statt eines blossen Namens, weil zehn der
// 35 Schweizer Orte wie ihr Kanton heissen und die österreichischen Bundesländer drei
// verschiedene Präpositionen verlangen.
import type { AlpineSprachFakten, AlpineStadtFakten } from "./alpine-city-types";

export type ChSprachFakten = AlpineSprachFakten;

/** Wie `AlpineStadtFakten`, aber mit PFLICHT-Französisch: `fr` ist im gemeinsamen Typ optional,
 *  weil ein österreichischer Ort keine französische Zeile hat und auch keine bekommen soll.
 *  Für die Schweiz ist sie Pflicht — beide Sprachräume haben dort je eine eigene Seite. */
export type ChStadtFakten = AlpineStadtFakten & { fr: AlpineSprachFakten };

/** Schlüssel ist der SLUG, wie ihn `/weather/switzerland/<slug>` führt — am 08.10.2026 gegen die
 *  Live-Seite geprüft, H1 und Canonical je Eintrag. Die neun Zürcher Kreise (`zurich-kreis-*`)
 *  stehen bewusst NICHT hier: sie sind Stadtteile, nicht Städte, und würden sich zu neunt den
 *  Wettertext Zürichs teilen. */
export const chStadtFakten: Record<string, ChStadtFakten> = {
  // ── Mittelland und Zürichsee ───────────────────────────────────────────────────────────────
  zurich: {
    kt: "ZH", hoehe: 429,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am Nordende des Zürichsees, wo sich die Limmat aus dem Becken löst",
      praegung: "Die Stadt liegt im Mittelland, und das heisst im Winterhalbjahr vor allem eines: Hochnebel, der sich unter einer Inversion staut und tagelang liegen bleiben kann",
      zweitens: "Zwischen Uetliberg und Zürichberg wirkt das Tal wie eine Rinne, die Westwinde beschleunigt und Kaltluft an klaren Nächten am Seeufer sammelt",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "à la pointe nord du lac de Zurich, là où la Limmat quitte la cuvette",
      praegung: "La ville est posée sur le Plateau suisse, ce qui veut dire une chose en hiver : un stratus tenace installé sous une inversion, qui peut rester en place plusieurs jours",
      zweitens: "Entre l'Uetliberg et le Zürichberg, la vallée fait office de couloir : elle accélère les vents d'ouest et rassemble l'air froid au bord du lac par nuit claire",
    },
  },
  winterthur: {
    kt: "ZH", hoehe: 441,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "in der Talweitung der Eulach zwischen Irchel und Tössbergland",
      praegung: "Das Becken ist nach Nordosten offen und nach Süden durch bewaldete Höhenzüge gedeckt, was die Nächte im Jahresmittel kühler ausfallen lässt als am See",
      zweitens: "Die Lage abseits des Sees nimmt dem Herbst den mildernden Wasserkörper: der erste Frost kommt hier regelmässig früher als dreissig Kilometer weiter südwestlich",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans l'élargissement de la vallée de l'Eulach, entre l'Irchel et le Tössbergland",
      praegung: "La cuvette s'ouvre au nord-est et se referme au sud derrière des crêtes boisées, si bien que les nuits y sont en moyenne plus fraîches qu'au bord du lac",
      zweitens: "Loin du lac, l'automne perd son régulateur : les premières gelées arrivent ici régulièrement plus tôt qu'à trente kilomètres au sud-ouest",
    },
  },
  uster: {
    kt: "ZH", hoehe: 469,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am Greifensee im Zürcher Oberland, am Übergang zur Hügelstufe",
      praegung: "Der Ort liegt an der Schwelle, an der das flache Mittelland in das Oberland ansteigt, und bekommt von beidem etwas ab",
      zweitens: "Mit jedem Höhenmeter nach Osten fällt mehr Niederschlag, und im Winter geht Regen hier früher in Schnee über als im Stadtzürcher Becken",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "au bord du Greifensee, dans l'Oberland zurichois, au seuil des collines",
      praegung: "La localité se tient au point où le Plateau s'élève vers l'Oberland, et reçoit un peu des deux régimes",
      zweitens: "Chaque mètre gagné vers l'est apporte davantage de précipitations, et en hiver la pluie y passe à la neige plus tôt que dans la cuvette urbaine de Zurich",
    },
  },
  wetzikon: {
    kt: "ZH", hoehe: 539,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Zürcher Oberland auf der Terrasse über dem Pfäffikersee",
      praegung: "Gut hundert Meter über dem Zürichseespiegel macht sich die Höhe im Winter als längere Schneedecke bemerkbar",
      zweitens: "Die Hügelstufe vor den Voralpen hebt anströmende Luft an, und daraus entstehen im Sommerhalbjahr Schauer, die das flache Land weiter westlich auslässt",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans l'Oberland zurichois, sur la terrasse dominant le lac de Pfäffikon",
      praegung: "Cent mètres au-dessus du niveau du lac de Zurich, l'altitude se lit en hiver à la durée de l'enneigement",
      zweitens: "Le gradin de collines devant les Préalpes soulève l'air qui l'aborde, et il en naît à la belle saison des averses que la plaine plus à l'ouest ne reçoit pas",
    },
  },
  horgen: {
    kt: "ZH", hoehe: 415,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am linken Ufer des Zürichsees unterhalb des Zimmerbergs",
      praegung: "Der See ist hier der eigentliche Wetterfaktor: er dämpft die Nachtkälte im Herbst und hält die Frühjahrswärme zurück",
      zweitens: "Der Hang im Rücken stellt sich den Westwinden entgegen und verschiebt den Niederschlag ein Stück weit auf die Seeseite",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "sur la rive gauche du lac de Zurich, au pied du Zimmerberg",
      praegung: "Le lac est ici le vrai facteur météorologique : il amortit le froid nocturne de l'automne et retient la chaleur du printemps",
      zweitens: "Le versant qui ferme l'arrière-plan s'oppose aux vents d'ouest et décale une part des précipitations vers la rive",
    },
  },
  rapperswil: {
    kt: "SG", hoehe: 408,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "auf der Halbinsel am oberen Zürichsee, wo der Seedamm hinüberführt",
      praegung: "Die Lage weit im Wasser gibt dem Ort milde Nächte und nimmt den Sommertagen ein paar Zehntel der Spitzenwärme",
      zweitens: "Nach Südosten öffnet sich das Linthgebiet zu den Glarner Alpen, und von dort her ziehen Gewitter im Sommer oft als Erstes heran",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "sur la presqu'île du haut lac de Zurich, à l'amorce de la digue",
      praegung: "La position avancée dans l'eau adoucit les nuits et retire quelques dixièmes aux pointes de chaleur estivales",
      zweitens: "Au sud-est, la plaine de la Linth s'ouvre vers les Alpes glaronnaises, et c'est de là que les orages d'été arrivent le plus souvent en premier",
    },
  },
  "rapperswil-jona": {
    kt: "SG", hoehe: 424,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "auf der Terrasse über dem oberen Zürichsee, am Fuss des Bachtels",
      praegung: "Ein paar Höhenmeter über dem Seespiegel reichen aus, damit die Nebelobergrenze an manchen Novembertagen unterhalb des Ortes liegt",
      zweitens: "Der Hang nach Norden fängt die Feuchte ab, die vom See aufsteigt, und beschert dem Gebiet mehr Niederschlagstage als dem gegenüberliegenden Ufer",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "sur la terrasse dominant le haut lac de Zurich, au pied du Bachtel",
      praegung: "Quelques mètres au-dessus du plan d'eau suffisent pour que le sommet du stratus passe, certains jours de novembre, sous le niveau de la localité",
      zweitens: "Le versant exposé au nord retient l'humidité qui monte du lac et vaut au secteur davantage de jours de précipitations que la rive opposée",
    },
  },

  // ── Bern und das westliche Mittelland ──────────────────────────────────────────────────────
  bern: {
    kt: "BE", hoehe: 549,
    de: {
      regionIn: "im Kanton Bern",
      lage: "in der Aareschlaufe, auf dem Sandsteinsporn über dem Fluss",
      praegung: "Der Alpenkranz im Süden ist nah genug, dass Staulagen hier regelmässig mehr Regen bringen als weiter nördlich im Mittelland",
      zweitens: "In der eingeschnittenen Flussschlaufe hält sich Kaltluft länger als auf den Höhen ringsum, und der Nebel löst sich entsprechend später auf",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "dans la boucle de l'Aar, sur l'éperon de grès qui domine la rivière",
      praegung: "La couronne alpine au sud est assez proche pour que les situations de barrage y donnent régulièrement plus de pluie que plus au nord du Plateau",
      zweitens: "Dans la boucle encaissée, l'air froid stagne plus longtemps que sur les hauteurs alentour, et le brouillard se dissipe d'autant plus tard",
    },
  },
  koniz: {
    kt: "BE", hoehe: 577,
    de: {
      regionIn: "im Kanton Bern",
      lage: "auf dem Hügelland südwestlich der Aareschlaufe, zwischen Gurten und Längenberg",
      praegung: "Die offene Höhenlage über dem Flusstal bringt dem Ort an klaren Wintertagen Sonne, während unten der Nebel steht",
      zweitens: "Gegen die Voralpen hin nimmt der Niederschlag spürbar zu, und ein Südstau macht sich hier früher bemerkbar als im Seeland",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "sur les collines au sud-ouest de la boucle de l'Aar, entre le Gurten et le Längenberg",
      praegung: "La position dégagée au-dessus de la vallée vaut à la commune du soleil les jours clairs d'hiver, pendant que le brouillard tient en bas",
      zweitens: "Vers les Préalpes, les précipitations augmentent nettement, et un barrage de sud se fait sentir ici plus tôt que dans le Seeland",
    },
  },
  thun: {
    kt: "BE", hoehe: 560,
    de: {
      regionIn: "im Kanton Bern",
      lage: "am Ausfluss der Aare aus dem Thunersee, vor der Kette des Stockhorns",
      praegung: "Der Ort steht am Tor zum Berner Oberland, und bei Südwind greift der Föhn aus dem Kandertal bis an den See durch",
      zweitens: "Der tiefe See wirkt als Wärmespeicher und hält die Herbstnächte am Ufer über dem Wert der umliegenden Hügel",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "à la sortie de l'Aar du lac de Thoune, face à la chaîne du Stockhorn",
      praegung: "La ville garde l'entrée de l'Oberland bernois, et par vent du sud le fœhn de la vallée de la Kander pousse jusqu'au lac",
      zweitens: "Le lac profond fait réservoir de chaleur et maintient les nuits d'automne au bord de l'eau au-dessus des collines voisines",
    },
  },
  "biel-bienne": {
    kt: "BE", hoehe: 434,
    de: {
      regionIn: "im Kanton Bern",
      lage: "am Ostende des Bielersees, unmittelbar am Jurasüdfuss",
      praegung: "Der Jura im Rücken schirmt die Stadt gegen Nordwestwind ab und lässt die Rebhänge am See spürbar milder ausfallen als das offene Seeland",
      zweitens: "Zwischen Jurakette und Seebecken bündelt sich die Luft, und die Bise weht hier kräftiger und länger als dreissig Kilometer östlich",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "à l'extrémité est du lac de Bienne, au pied sud du Jura",
      praegung: "Le Jura dans le dos abrite la ville du vent de nord-ouest et rend les coteaux du lac sensiblement plus doux que le Seeland ouvert",
      zweitens: "Entre la chaîne et la cuvette lacustre, l'air se canalise : la bise y souffle plus fort et plus longtemps qu'à trente kilomètres à l'est",
    },
  },

  // ── Nordwestschweiz und Hochrhein ──────────────────────────────────────────────────────────
  basel: {
    kt: "BS", hoehe: 279,
    de: {
      regionIn: "im Kanton Basel-Stadt",
      lage: "im Rheinknie, wo der Strom aus dem Hochrheintal nach Norden schwenkt",
      praegung: "Unter den grossen Schweizer Städten liegt keine tiefer, und die Burgundische Pforte öffnet die Stadt nach Südwesten zur Wärme hin",
      zweitens: "Die Sommer fallen hier regelmässig heisser aus als im übrigen Mittelland, und die Zahl der Frosttage liegt deutlich darunter",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Ville",
      lage: "dans le coude du Rhin, là où le fleuve oblique vers le nord",
      praegung: "Aucune grande ville suisse ne se tient plus bas, et la trouée de Belfort l'ouvre au sud-ouest, du côté de la chaleur",
      zweitens: "Les étés y sont régulièrement plus chauds que sur le reste du Plateau, et le nombre de jours de gel nettement inférieur",
    },
  },
  schaffhausen: {
    kt: "SH", hoehe: 403,
    de: {
      regionIn: "im Kanton Schaffhausen",
      lage: "in der Rheinschlaufe unterhalb des Randens, oberhalb des Rheinfalls",
      praegung: "Als einzige Schweizer Stadt nördlich des Rheins steht sie klimatisch schon halb im süddeutschen Raum, mit etwas trockeneren Sommern",
      zweitens: "Der Randen schirmt gegen Westen ab, und im Flusstal sammelt sich an ruhigen Herbstnächten zäher Bodennebel",
    },
    fr: {
      regionIn: "dans le canton de Schaffhouse",
      lage: "dans la boucle du Rhin au pied du Randen, en amont des chutes",
      praegung: "Seule ville suisse au nord du Rhin, elle relève déjà à demi du climat du sud de l'Allemagne, avec des étés un peu plus secs",
      zweitens: "Le Randen fait écran à l'ouest, et dans la vallée du fleuve un brouillard de sol tenace s'installe lors des nuits calmes d'automne",
    },
  },

  // ── Zentralschweiz ─────────────────────────────────────────────────────────────────────────
  luzern: {
    kt: "LU", hoehe: 437,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "am Ausfluss der Reuss aus dem Vierwaldstättersee, vor Pilatus und Rigi",
      praegung: "Die Berge stehen hier unmittelbar am Wasser, und ein Südstau an ihrer Nordflanke bringt der Stadt mehr Niederschlag als dem flachen Mittelland",
      zweitens: "Bei Südföhn fällt die Luft über den Alpenkamm herab, die Sicht wird glasklar und die Temperatur steigt binnen Stunden",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "à la sortie de la Reuss du lac des Quatre-Cantons, face au Pilate et au Rigi",
      praegung: "Les montagnes plongent ici directement dans l'eau, et un barrage de sud sur leur flanc nord vaut à la ville plus de précipitations que le Plateau ouvert",
      zweitens: "Par fœhn du sud, l'air retombe par-dessus la crête alpine : la visibilité devient limpide et la température grimpe en quelques heures",
    },
  },
  emmen: {
    kt: "LU", hoehe: 464,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "am Zusammenfluss von Kleiner Emme und Reuss, nördlich der Kantonshauptstadt",
      praegung: "Die Talebene liegt offen zwischen zwei Flüssen, und das macht sie zu einer der nebelreicheren Lagen der Zentralschweiz",
      zweitens: "Zum Entlebuch hin steigt das Gelände an, und von dort kommen im Sommerhalbjahr die Gewitterzellen über den Ort",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "au confluent de la Petite Emme et de la Reuss, au nord du chef-lieu",
      praegung: "La plaine s'étend à découvert entre deux rivières, ce qui en fait l'un des secteurs les plus brumeux de Suisse centrale",
      zweitens: "Vers l'Entlebuch le terrain s'élève, et c'est de là que les cellules orageuses passent sur la commune à la belle saison",
    },
  },
  kriens: {
    kt: "LU", hoehe: 476,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "am Fuss des Pilatus, am Südrand des Luzerner Beckens",
      praegung: "Der Berg vor der Haustür hebt feuchte Westluft an, und die Niederschlagssumme fällt entsprechend höher aus als wenige Kilometer nordwärts",
      zweitens: "Im Windschatten des Massivs bleibt es bei Nordlagen auffallend ruhig, während das offene Becken schon böig ist",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "au pied du Pilate, en bordure sud de la cuvette lucernoise",
      praegung: "Le massif tout proche soulève l'air humide d'ouest, et le cumul de précipitations y dépasse celui relevé quelques kilomètres plus au nord",
      zweitens: "À l'abri de la montagne, le temps reste remarquablement calme par régime de nord, alors que la cuvette ouverte est déjà exposée aux rafales",
    },
  },
  zug: {
    kt: "ZG", hoehe: 425,
    de: {
      regionIn: "im Kanton Zug",
      lage: "zwischen Zugersee und Zugerberg, am Fuss des Hangs",
      praegung: "See und Berg liegen hier eng beieinander: das Wasser mildert die Nächte, der Hang im Rücken hält den Nordwind ab",
      zweitens: "Bei Föhnlagen aus dem Süden reisst die Bewölkung über dem Becken häufig auf, während das Mittelland unter Hochnebel bleibt",
    },
    fr: {
      regionIn: "dans le canton de Zoug",
      lage: "entre le lac de Zoug et le Zugerberg, au pied du versant",
      praegung: "Lac et montagne se touchent presque : l'eau adoucit les nuits, le versant dans le dos coupe le vent du nord",
      zweitens: "En situation de fœhn du sud, le ciel se dégage souvent au-dessus de la cuvette alors que le Plateau reste sous le stratus",
    },
  },

  // ── Ostschweiz und Bodensee ────────────────────────────────────────────────────────────────
  "sankt-gallen": {
    kt: "SG", hoehe: 684,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "in der Mulde zwischen Rosenberg und Freudenberg, über dem Bodenseeufer",
      praegung: "Keine andere grosse Schweizer Stadt liegt so hoch, und das zeigt sich an der Zahl der Schneetage",
      zweitens: "Der Alpstein südlich der Stadt staut heranziehende Nordwestluft, was die Niederschlagssumme über den Mittelwert des Mittellandes hebt",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "dans la combe entre Rosenberg et Freudenberg, au-dessus de la rive du lac de Constance",
      praegung: "Aucune autre grande ville suisse ne se tient aussi haut, et cela se lit au nombre de jours de neige",
      zweitens: "L'Alpstein, au sud de la ville, bloque l'air de nord-ouest qui l'aborde, ce qui porte le cumul de précipitations au-dessus de la moyenne du Plateau",
    },
  },
  wil: {
    kt: "SG", hoehe: 569,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "auf der Anhöhe über dem Thurtal, am Übergang zum Hinterthurgau",
      praegung: "Die Lage über dem Flusstal hebt den Ort an klaren Wintermorgen gerade so weit über die Kaltluft, dass die Sonne früher durchkommt",
      zweitens: "Von Nordwesten her zieht die Feuchte ungehindert heran, bevor sie weiter östlich am Alpstein ansteigt",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "sur la hauteur dominant la vallée de la Thur, au seuil du Hinterthurgau",
      praegung: "La position au-dessus de la vallée hisse la localité juste assez haut, par matin clair d'hiver, pour que le soleil perce plus tôt",
      zweitens: "L'humidité arrive sans obstacle du nord-ouest avant de s'élever, plus à l'est, contre l'Alpstein",
    },
  },
  frauenfeld: {
    kt: "TG", hoehe: 417,
    de: {
      regionIn: "im Kanton Thurgau",
      lage: "im breiten Thurtal zwischen Seerücken und Immenberg",
      praegung: "Das offene Tal gehört zu den trockeneren Ecken der Ostschweiz, weil der Alpstein einen Teil der Südstaulagen abfängt",
      zweitens: "In der Flussniederung sammelt sich an windstillen Nächten Kaltluft, und die Frühfröste setzen hier früher ein als am Bodensee",
    },
    fr: {
      regionIn: "dans le canton de Thurgovie",
      lage: "dans la large vallée de la Thur, entre le Seerücken et l'Immenberg",
      praegung: "La vallée ouverte compte parmi les secteurs les plus secs de Suisse orientale, l'Alpstein interceptant une part des barrages de sud",
      zweitens: "Dans le fond de vallée, l'air froid s'accumule par nuit sans vent, et les gelées précoces y arrivent avant celles du lac de Constance",
    },
  },
  kreuzlingen: {
    kt: "TG", hoehe: 414,
    de: {
      regionIn: "im Kanton Thurgau",
      lage: "am Südufer des Bodensees, unmittelbar an der Grenze zu Konstanz",
      praegung: "Der grosse Wasserkörper im Norden hält die Winter hier milder und die Sommer ausgeglichener als im Landesinneren",
      zweitens: "Über dem See bilden sich im Spätherbst ausgedehnte Nebelfelder, die mit auflandigem Wind bis in die Stadt ziehen",
    },
    fr: {
      regionIn: "dans le canton de Thurgovie",
      lage: "sur la rive sud du lac de Constance, à la frontière même de Constance",
      praegung: "La grande masse d'eau au nord y rend les hivers plus doux et les étés plus réguliers que dans l'intérieur des terres",
      zweitens: "En fin d'automne, de vastes nappes de brouillard se forment sur le lac et gagnent la ville dès que le vent porte vers la rive",
    },
  },
  chur: {
    kt: "GR", hoehe: 601,
    de: {
      regionIn: "im Kanton Graubünden",
      lage: "am Eingang zum Bündner Rheintal, am Fuss von Calanda und Mittenberg",
      praegung: "Die Stadt ist eine der klassischen Föhnlagen der Schweiz: fällt die Luft aus dem Süden über den Alpenkamm ab, steigt die Temperatur im Winter binnen Stunden zweistellig",
      zweitens: "Das enge Tal bündelt den Wind auf seine Achse und hält im Gegenzug den flachen Hochnebel des Mittellandes draussen",
    },
    fr: {
      regionIn: "dans le canton des Grisons",
      lage: "à l'entrée de la vallée du Rhin grison, au pied du Calanda et du Mittenberg",
      praegung: "La ville est l'un des sites à fœhn classiques de Suisse : quand l'air du sud retombe par-dessus la crête alpine, la température gagne dix degrés en quelques heures, même en hiver",
      zweitens: "La vallée étroite canalise le vent sur son axe et tient à distance, en retour, le stratus bas du Plateau",
    },
  },

  // ── Südschweiz, Tessin ─────────────────────────────────────────────────────────────────────
  lugano: {
    kt: "TI", hoehe: 284,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "am Luganersee zwischen San Salvatore und Monte Brè",
      praegung: "Südlich des Alpenhauptkamms gilt eine andere Ordnung: milde, nasse Winter, heisse Sommer und die höchsten Niederschlagssummen des Landes bei Südstau",
      zweitens: "Die Sonnenscheindauer übertrifft die der Deutschschweizer Städte deutlich, weil der winterliche Hochnebel des Mittellandes hier nicht hinkommt",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "au bord du lac de Lugano, entre le San Salvatore et le Monte Brè",
      praegung: "Au sud de la crête alpine règne un autre ordre : hivers doux et humides, étés chauds, et les cumuls de précipitations les plus élevés du pays en situation de barrage du sud",
      zweitens: "La durée d'ensoleillement dépasse nettement celle des villes alémaniques, le stratus hivernal du Plateau n'arrivant pas jusqu'ici",
    },
  },
  bellinzona: {
    kt: "TI", hoehe: 230,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "in der Talsohle der Riviera, wo sich Ticino- und Moesa-Tal treffen",
      praegung: "Kaum ein anderer Ort im Land liegt so tief, und die Sommerhitze staut sich im Talkessel entsprechend",
      zweitens: "Die drei zusammenlaufenden Täler führen feuchte Mittelmeerluft heran, die an den Talflanken aufsteigt und sich in schweren Gewittern entlädt",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "au fond de la plaine de la Riviera, au confluent des vallées du Tessin et de la Moesa",
      praegung: "Presque aucune autre ville du pays ne se tient plus bas, et la chaleur estivale s'accumule d'autant dans la cuvette",
      zweitens: "Les trois vallées convergentes acheminent l'air humide méditerranéen, qui s'élève le long des flancs et se décharge en orages violents",
    },
  },

  // ── Genferseebecken und Waadt ──────────────────────────────────────────────────────────────
  geneva: {
    kt: "GE", hoehe: 400,
    de: {
      regionIn: "im Kanton Genf",
      lage: "am Ausfluss der Rhone aus dem Genfersee, zwischen Jura und Salève",
      praegung: "Die Rinne zwischen Jura und Voralpen bündelt die Bise, den kalten Nordostwind, der hier tagelang anhalten und die gefühlte Temperatur um mehrere Grad drücken kann",
      zweitens: "Der grosse See wirkt als Puffer und hält die Winter milder, als es die Lage am Jurafuss erwarten liesse",
    },
    fr: {
      regionIn: "dans le canton de Genève",
      lage: "à la sortie du Rhône du Léman, entre le Jura et le Salève",
      praegung: "Le couloir entre Jura et Préalpes canalise la bise, ce vent froid de nord-est qui peut tenir plusieurs jours et faire chuter le ressenti de plusieurs degrés",
      zweitens: "Le grand lac joue le rôle de tampon et garde les hivers plus doux que ne le laisserait attendre la position au pied du Jura",
    },
  },
  vernier: {
    kt: "GE", hoehe: 440,
    de: {
      regionIn: "im Kanton Genf",
      lage: "auf der Terrasse rechts der Rhone, westlich der Kantonshauptstadt",
      praegung: "Auf der offenen Hochfläche greift die Bise ungebremst durch, kräftiger als unten am Seeufer",
      zweitens: "Im Sommer heizt sich das flache Gelände am Nachmittag stark auf, und Gewitter entstehen bevorzugt über dem nahen Jurakamm",
    },
    fr: {
      regionIn: "dans le canton de Genève",
      lage: "sur le plateau en rive droite du Rhône, à l'ouest du chef-lieu",
      praegung: "Sur le plateau dégagé, la bise passe sans obstacle, plus vive qu'en contrebas au bord du lac",
      zweitens: "En été, le terrain plat chauffe fortement l'après-midi, et les orages se forment de préférence au-dessus de la crête jurassienne voisine",
    },
  },
  lancy: {
    kt: "GE", hoehe: 421,
    de: {
      regionIn: "im Kanton Genf",
      lage: "auf der Anhöhe links der Rhone, südlich der Kantonshauptstadt",
      praegung: "Die Hanglage über dem Flusstal bleibt an Nebeltagen oft knapp über der Hochnebeldecke, die das Becken füllt",
      zweitens: "Zum Salève hin steigt das Gelände an, und von dieser Flanke her ziehen die Sommergewitter über das Gebiet",
    },
    fr: {
      regionIn: "dans le canton de Genève",
      lage: "sur la hauteur en rive gauche du Rhône, au sud du chef-lieu",
      praegung: "Le coteau au-dessus de la vallée reste souvent, les jours de brouillard, juste au-dessus de la nappe qui remplit la cuvette",
      zweitens: "Vers le Salève le terrain s'élève, et c'est par ce flanc que les orages d'été gagnent le secteur",
    },
  },
  lausanne: {
    kt: "VD", hoehe: 453,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "an den Hängen über dem Nordufer des Genfersees, oberhalb von Ouchy",
      praegung: "Die Stadt zieht sich über rund dreihundert Höhenmeter den Hang hinauf, und zwischen Seeufer und Oberstadt liegen im Winter regelmässig mehrere Grad",
      zweitens: "Der nach Süden geneigte Hang fängt viel Sonne ein und macht die Lavaux-Terrassen zu einer der mildesten Lagen nördlich der Alpen",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur les pentes dominant la rive nord du Léman, au-dessus d'Ouchy",
      praegung: "La ville s'étage sur quelque trois cents mètres de dénivelé, et en hiver plusieurs degrés séparent régulièrement les quais de la ville haute",
      zweitens: "Le versant incliné au sud capte beaucoup de soleil et fait des terrasses de Lavaux l'un des sites les plus doux au nord des Alpes",
    },
  },
  montreux: {
    kt: "VD", hoehe: 403,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "am oberen Ende des Genfersees, im Halbrund der Rochers-de-Naye",
      praegung: "Die Berge im Rücken und der See davor ergeben eine ausgesprochene Gunstlage, in der Palmen und Feigen im Freien überwintern",
      zweitens: "Bei Südwestwind steigt feuchte Luft an der Bergflanke auf, und die Niederschlagssumme übertrifft die des westlichen Seeufers deutlich",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "à l'extrémité amont du Léman, dans le demi-cercle des Rochers-de-Naye",
      praegung: "Les montagnes dans le dos et le lac devant composent un site privilégié où palmiers et figuiers passent l'hiver en pleine terre",
      zweitens: "Par vent de sud-ouest, l'air humide s'élève le long du flanc et le cumul de précipitations dépasse nettement celui de la rive occidentale",
    },
  },
  "yverdon-les-bains": {
    kt: "VD", hoehe: 438,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "am Südende des Neuenburgersees, in der Ebene der Orbe",
      praegung: "Die flache Seeebene am Jurafuss ist eine der nebelreichsten Lagen des Landes, weil die Feuchte aus dem See im Becken hängen bleibt",
      zweitens: "Dasselbe offene Becken macht die Bise spürbar, die aus Nordosten über die ganze Seelänge anläuft",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "à l'extrémité sud du lac de Neuchâtel, dans la plaine de l'Orbe",
      praegung: "La plaine lacustre au pied du Jura compte parmi les secteurs les plus brumeux du pays, l'humidité du lac restant piégée dans la cuvette",
      zweitens: "Cette même cuvette ouverte expose la commune à la bise, qui prend son élan sur toute la longueur du lac depuis le nord-est",
    },
  },

  // ── Jura und Drei-Seen-Land ────────────────────────────────────────────────────────────────
  "la-chaux-de-fonds": {
    kt: "NE", hoehe: 995,
    de: {
      regionIn: "im Kanton Neuenburg",
      lage: "in einem Hochtal des Neuenburger Juras, ohne Abfluss nach Süden",
      praegung: "Dies ist die höchstgelegene Stadt der Schweiz und zugleich eine der kältesten Siedlungen Westeuropas in dieser Grössenordnung",
      zweitens: "Das abflusslose Hochtal sammelt an klaren Winternächten Kaltluft, und die Tiefstwerte unterbieten die des Seeufers regelmässig um zehn Grad und mehr",
    },
    fr: {
      regionIn: "dans le canton de Neuchâtel",
      lage: "dans une haute vallée du Jura neuchâtelois, sans écoulement vers le sud",
      praegung: "C'est la ville la plus haute de Suisse et l'une des agglomérations les plus froides d'Europe occidentale à cette taille",
      zweitens: "La combe fermée accumule l'air froid par nuit claire d'hiver, et les minima y passent régulièrement dix degrés sous ceux du bord du lac",
    },
  },
  neuchatel: {
    kt: "NE", hoehe: 441,
    de: {
      regionIn: "im Kanton Neuenburg",
      lage: "am Nordwestufer des Neuenburgersees, am Jurahang",
      praegung: "Zwischen See und Jurakette liegt ein schmales mildes Band, auf dem die Reben bis dicht an die Stadt heranreichen",
      zweitens: "Keine fünfzehn Kilometer entfernt und fünfhundert Meter höher beginnt eine ganz andere Wetterwelt – die Höhe entscheidet hier mehr als die Entfernung",
    },
    fr: {
      regionIn: "dans le canton de Neuchâtel",
      lage: "sur la rive nord-ouest du lac de Neuchâtel, au flanc du Jura",
      praegung: "Entre le lac et la chaîne s'étire une bande douce et étroite où la vigne monte jusqu'aux portes de la ville",
      zweitens: "À moins de quinze kilomètres et cinq cents mètres plus haut commence un tout autre monde météorologique – ici l'altitude pèse davantage que la distance",
    },
  },

  // ── Freiburg und Voralpen ──────────────────────────────────────────────────────────────────
  fribourg: {
    kt: "FR", hoehe: 610,
    de: {
      regionIn: "im Kanton Freiburg",
      lage: "auf dem Molassesporn in der Saaneschlaufe, über der Schlucht",
      praegung: "Die Stadt liegt auf der Sprachgrenze und zugleich auf der Wetterscheide zwischen dem offenen Mittelland und den Freiburger Voralpen",
      zweitens: "Im eingeschnittenen Flusstal hält sich die Kaltluft, während die Oberstadt an denselben Wintermorgen schon in der Sonne liegt",
    },
    fr: {
      regionIn: "dans le canton de Fribourg",
      lage: "sur l'éperon de molasse dans la boucle de la Sarine, au-dessus des gorges",
      praegung: "La ville se tient sur la frontière des langues et, du même coup, sur la limite météorologique entre le Plateau ouvert et les Préalpes fribourgeoises",
      zweitens: "Dans la vallée encaissée l'air froid stagne, alors que la ville haute est déjà au soleil les mêmes matins d'hiver",
    },
  },
  bulle: {
    kt: "FR", hoehe: 771,
    de: {
      regionIn: "im Kanton Freiburg",
      lage: "im Greyerzerland am Fuss der Freiburger Voralpen",
      praegung: "Direkt vor der Bergkette und deutlich über dem Mittelland fällt hier mehr Niederschlag, und der Schnee bleibt länger liegen",
      zweitens: "Bei Nordwestlagen staut sich die Luft an den Voralpen, und was weiter unten als Regen ankommt, ist hier schon Schneeregen",
    },
    fr: {
      regionIn: "dans le canton de Fribourg",
      lage: "en Gruyère, au pied des Préalpes fribourgeoises",
      praegung: "Face à la chaîne et nettement au-dessus du Plateau, les précipitations y dépassent celles de la plaine et la neige tient plus longtemps",
      zweitens: "Par régime de nord-ouest, l'air bute contre les Préalpes, et ce qui arrive en pluie plus bas tombe déjà ici en neige fondante",
    },
  },

  // ── Wallis ─────────────────────────────────────────────────────────────────────────────────
  sitten: {
    kt: "VS", hoehe: 500,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "in der Rhoneebene zwischen den Hügeln von Valère und Tourbillon",
      praegung: "Das innere Rhonetal ist die trockenste bewohnte Gegend der Schweiz: die Alpenketten auf beiden Seiten fangen die Feuchte ab, bevor sie das Tal erreicht",
      zweitens: "Die Sonnenscheindauer gehört zu den höchsten des Landes, und die Sommer fallen heiss und die Winter ausgesprochen klar aus",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "dans la plaine du Rhône, entre les collines de Valère et de Tourbillon",
      praegung: "La haute vallée du Rhône est la région habitée la plus sèche de Suisse : les chaînes des deux côtés interceptent l'humidité avant qu'elle n'atteigne la plaine",
      zweitens: "La durée d'ensoleillement compte parmi les plus élevées du pays, avec des étés chauds et des hivers particulièrement limpides",
    },
  },

  // ── ZWEITE CHARGE, 09.10.2026: die Kantonshauptorte und die Orte zwischen 10.000 und 22.000 ──
  //
  // Die erste Charge folgte der Sitemap und kam damit auf 35 Orte. Die Sitemap ist hier aber
  // NICHT die Grundgesamtheit: live sondiert sind weitere 35 Slugs `index` und selbstkanonisch,
  // darunter fast alle kleinen Kantonshauptorte — Appenzell (5.649 Einwohner), Stans, Sarnen,
  // Altdorf, Glarus, Schwyz, Liestal, Delémont. Sie liegen unter der 20.000er-Schranke und
  // kommen über die Verwaltungssitz-Ausnahme herein.
  //
  // NICHT aufgenommen sind `lucerne` und `saint-gallen`. Beide sind indexierbar UND
  // selbstkanonisch, aber sie bedienen dieselbe Stadt wie `luzern` und `sankt-gallen` — zwei
  // Seiten je Ort, die um dieselbe Anfrage konkurrieren. Ihnen einen zweiten, eigenen Text zu
  // schreiben würde das Duplikat vertiefen statt es zu lösen; das ist eine Canonical-Frage.

  // ── Aargau ────────────────────────────────────────────────────────────────────────────────
  aarau: {
    kt: "AG", hoehe: 389,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "an der Aare, wo der Jura ans Mittelland stösst",
      praegung: "Die Kette im Rücken schirmt die Stadt gegen Nordwest ab, und die Aare führt im Winter die Kaltluft aus dem Gebirge heran",
      zweitens: "Im Flusstal hält sich an ruhigen Herbstmorgen zäher Nebel, während die Jurahöhen wenige Kilometer nordwärts längst in der Sonne liegen",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "au bord de l'Aar, là où le Jura vient buter contre le Plateau",
      praegung: "La chaîne dans le dos abrite la ville du nord-ouest, et la rivière achemine en hiver l'air froid venu des hauteurs",
      zweitens: "Dans la vallée, un brouillard tenace s'installe les matins calmes d'automne, alors que les crêtes jurassiennes sont depuis longtemps au soleil",
    },
  },
  baden: {
    kt: "AG", hoehe: 381,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "in der Limmatschlucht, wo der Fluss die Lägern durchbricht",
      praegung: "Die enge Schlucht bündelt den Wind in der Talachse und hält die Luft in Bewegung, wenn das offene Mittelland nebenan unter einer Nebeldecke liegt",
      zweitens: "Die warmen Quellen am Flussufer verraten, wie tief der Bruch reicht, der das Tal geschaffen hat",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "dans les gorges de la Limmat, là où la rivière perce le Lägern",
      praegung: "L'étroitesse des gorges canalise le vent dans l'axe de la vallée et maintient l'air en mouvement quand le Plateau voisin reste sous une nappe de brouillard",
      zweitens: "Les sources chaudes au bord de l'eau disent la profondeur de la faille qui a creusé la vallée",
    },
  },
  brugg: {
    kt: "AG", hoehe: 354,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "am Zusammenfluss von Aare, Reuss und Limmat",
      praegung: "Drei Flüsse auf engem Raum erhöhen die Luftfeuchte, und die Nebelhäufigkeit gehört zu den höchsten des Mittellandes",
      zweitens: "Die Jurahöhen im Norden nehmen der Westströmung einen Teil der Feuchte, sodass die Niederschlagssumme unter der des Alpenrands bleibt",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "au confluent de l'Aar, de la Reuss et de la Limmat",
      praegung: "Trois rivières sur un si petit espace élèvent l'humidité de l'air, et la fréquence des brouillards compte parmi les plus fortes du Plateau",
      zweitens: "Les hauteurs jurassiennes au nord retirent une part de l'humidité au flux d'ouest, si bien que les cumuls restent inférieurs à ceux du pied des Alpes",
    },
  },
  zofingen: {
    kt: "AG", hoehe: 441,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "im Wiggertal zwischen Jurasüdfuss und Napfbergland",
      praegung: "Die Lage im offenen Mittelland ohne schützendes Relief macht den Ort zu einer der nebelreicheren Stellen des Kantons",
      zweitens: "Nach Süden steigt das Gelände zum Napf an, und Staulagen aus Südwest bringen dort mehr Niederschlag als in der Talsohle",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "dans la vallée de la Wigger, entre le pied du Jura et le pays du Napf",
      praegung: "La position en plein Plateau, sans relief protecteur, en fait l'un des secteurs les plus brumeux du canton",
      zweitens: "Vers le sud le terrain monte vers le Napf, et les barrages de sud-ouest y donnent plus de précipitations que dans le fond de vallée",
    },
  },

  // ── Appenzell ─────────────────────────────────────────────────────────────────────────────
  herisau: {
    kt: "AR", hoehe: 780,
    de: {
      regionIn: "im Kanton Appenzell Ausserrhoden",
      lage: "im welligen Hügelland über dem Bodenseeufer",
      praegung: "Im Vorland des Alpsteins und deutlich über dem Rheintal fällt hier mehr Niederschlag als unten im Tal, und die Schneedecke hält sich länger",
      zweitens: "Die offene Hügellage über dem See bringt an Inversionstagen Sonne, während unten am Wasser der Hochnebel steht",
    },
    fr: {
      regionIn: "dans le canton d'Appenzell Rhodes-Extérieures",
      lage: "dans les collines ondulées au-dessus de la rive du lac de Constance",
      praegung: "Dans l'avant-pays de l'Alpstein et bien au-dessus de la vallée du Rhin, les précipitations dépassent celles du fond de vallée et la neige tient plus longtemps",
      zweitens: "La position dégagée au-dessus du lac vaut du soleil les jours d'inversion, pendant que le stratus stagne en bas au bord de l'eau",
    },
  },
  appenzell: {
    kt: "AI", hoehe: 783,
    de: {
      regionIn: "im Kanton Appenzell Innerrhoden",
      lage: "in der Mulde unmittelbar am Fuss des Alpsteins",
      praegung: "Die Kalkwände im Süden stauen jede Nordwestströmung, und die Jahresniederschläge gehören zu den höchsten des Landes ausserhalb der Alpen",
      zweitens: "Dieselben Wände werfen im Hochwinter früh Schatten, was die Abkühlung am Nachmittag beschleunigt",
    },
    fr: {
      regionIn: "dans le canton d'Appenzell Rhodes-Intérieures",
      lage: "dans la cuvette, au pied même du massif de l'Alpstein",
      praegung: "Les parois calcaires au sud bloquent tout flux de nord-ouest, et les cumuls annuels comptent parmi les plus élevés du pays hors des Alpes",
      zweitens: "Ces mêmes parois jettent tôt leur ombre au cœur de l'hiver, ce qui accélère le refroidissement de l'après-midi",
    },
  },

  // ── Beide Basel ───────────────────────────────────────────────────────────────────────────
  liestal: {
    kt: "BL", hoehe: 327,
    de: {
      regionIn: "im Kanton Basel-Landschaft",
      lage: "im Ergolztal zwischen den ersten Jurafalten",
      praegung: "Das Tal öffnet sich nach Norden zur Rheinebene und bekommt von dort die milde Luft, die den Nordwestzipfel des Landes auszeichnet",
      zweitens: "Zwischen den Falten sammelt sich in klaren Nächten Kaltluft, weshalb die Tiefstwerte unter denen der Rheinebene bleiben",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Campagne",
      lage: "dans la vallée de l'Ergolz, entre les premiers plis du Jura",
      praegung: "La vallée s'ouvre au nord sur la plaine rhénane et en reçoit l'air doux qui caractérise la pointe nord-ouest du pays",
      zweitens: "Entre les plis, l'air froid s'accumule par nuit claire, et les minima restent sous ceux de la plaine",
    },
  },
  riehen: {
    kt: "BS", hoehe: 280,
    de: {
      regionIn: "im Kanton Basel-Stadt",
      lage: "am Fuss des Tüllinger Hügels, am Nordostrand der Rheinebene",
      praegung: "Der tief gelegene Nordwestzipfel des Landes ist seine wärmste Ecke, und die Zahl der Frosttage liegt deutlich unter der des Mittellandes",
      zweitens: "Der Hang im Rücken fängt die Abendsonne und verlängert die Vegetationszeit gegenüber dem flachen Talboden",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Ville",
      lage: "au pied de la colline du Tüllinger, en bordure nord-est de la plaine rhénane",
      praegung: "La pointe nord-ouest du pays, la plus basse, en est aussi le coin le plus chaud, et les jours de gel y sont bien moins nombreux que sur le Plateau",
      zweitens: "Le coteau dans le dos capte le soleil du soir et allonge la saison de végétation par rapport au fond de vallée",
    },
  },

  // ── Bern ──────────────────────────────────────────────────────────────────────────────────
  interlaken: {
    kt: "BE", hoehe: 570,
    de: {
      regionIn: "im Kanton Bern",
      lage: "auf dem Schwemmland zwischen Thuner- und Brienzersee",
      praegung: "Zwei grosse Seen auf beiden Seiten halten die Nächte mild und dämpfen die Sommerhitze, wie es sonst keine Lage im Berner Oberland erlebt",
      zweitens: "Aus dem Süden greift der Föhn durch die Täler herein, reisst die Bewölkung auf und hebt die Temperatur binnen Stunden",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "sur les alluvions entre le lac de Thoune et celui de Brienz",
      praegung: "Deux grands lacs de part et d'autre adoucissent les nuits et atténuent la chaleur estivale comme nulle part ailleurs dans l'Oberland bernois",
      zweitens: "Depuis le sud, le fœhn s'engouffre par les vallées, déchire la nébulosité et fait grimper la température en quelques heures",
    },
  },

  // ── Zentral- und Ostschweiz ───────────────────────────────────────────────────────────────
  glarus: {
    kt: "GL", hoehe: 476,
    de: {
      regionIn: "im Kanton Glarus",
      lage: "im engen Linthtal unter den Wänden des Glärnischs",
      praegung: "Das schmale Nord-Süd-Tal ist eine der ausgeprägtesten Föhnrinnen des Landes, und ein Durchbruch aus dem Süden hebt die Temperatur im Winter binnen Stunden zweistellig",
      zweitens: "Die hohen Wände auf beiden Seiten nehmen dem Talboden im Hochwinter mehrere Stunden Sonne am Tag",
    },
    fr: {
      regionIn: "dans le canton de Glaris",
      lage: "dans l'étroite vallée de la Linth, sous les parois du Glärnisch",
      praegung: "Ce couloir nord-sud est l'un des sites à fœhn les plus marqués du pays : une percée venue du sud fait gagner dix degrés en quelques heures, même en hiver",
      zweitens: "Les hautes parois des deux côtés retirent au fond de vallée plusieurs heures de soleil au cœur de l'hiver",
    },
  },
  altdorf: {
    kt: "UR", hoehe: 458,
    de: {
      regionIn: "im Kanton Uri",
      lage: "in der Reussebene am Nordfuss der Gotthardroute",
      praegung: "Dies ist die stärkste Föhnlage der Schweiz: das gerade Nord-Süd-Tal leitet die Fallwinde aus dem Süden ohne Umweg herunter, und die Böenspitzen erreichen Sturmstärke",
      zweitens: "Zwischen den steilen Flanken staut sich im Gegenzug die Kaltluft, wenn kein Föhn weht, und die Nebelobergrenze liegt dann tief",
    },
    fr: {
      regionIn: "dans le canton d'Uri",
      lage: "dans la plaine de la Reuss, au pied nord de la route du Gothard",
      praegung: "C'est le site à fœhn le plus marqué de Suisse : la vallée rectiligne nord-sud achemine les vents descendants sans détour, et les rafales atteignent la force de tempête",
      zweitens: "Entre les flancs raides, l'air froid stagne en revanche dès que le fœhn cesse, et le sommet du brouillard descend alors très bas",
    },
  },
  stans: {
    kt: "NW", hoehe: 453,
    de: {
      regionIn: "im Kanton Nidwalden",
      lage: "in der Ebene der Engelberger Aa unter dem Stanserhorn",
      praegung: "Die Lage am Alpennordrand bringt bei Nordweststau viel Niederschlag, und die Jahressumme übertrifft die des Mittellandes deutlich",
      zweitens: "Der nahe Vierwaldstättersee mildert die Nächte, während die Berge ringsum die Kaltluft in die Ebene leiten",
    },
    fr: {
      regionIn: "dans le canton de Nidwald",
      lage: "dans la plaine de l'Aa d'Engelberg, sous le Stanserhorn",
      praegung: "La position au pied nord des Alpes donne de fortes précipitations en situation de barrage de nord-ouest, et le cumul annuel dépasse nettement celui du Plateau",
      zweitens: "Le lac des Quatre-Cantons tout proche adoucit les nuits, tandis que les montagnes alentour canalisent l'air froid vers la plaine",
    },
  },
  sarnen: {
    kt: "OW", hoehe: 473,
    de: {
      regionIn: "im Kanton Obwalden",
      lage: "am Nordende des Sees, im Tal zum Brünig",
      praegung: "Das Tal liegt unmittelbar vor der ersten Alpenkette, und jede Nordwestströmung steigt hier an – mit entsprechend hohen Niederschlagssummen",
      zweitens: "Bei Südlagen fällt die Luft über den Brünig herab, und die Bewölkung reisst oft innerhalb einer Stunde auf",
    },
    fr: {
      regionIn: "dans le canton d'Obwald",
      lage: "à l'extrémité nord du lac, dans la vallée menant au Brünig",
      praegung: "La vallée se tient juste devant la première chaîne alpine, et tout flux de nord-ouest s'y élève, avec des cumuls à l'avenant",
      zweitens: "En régime de sud, l'air retombe par-dessus le Brünig et le ciel se dégage souvent en moins d'une heure",
    },
  },
  schwyz: {
    kt: "SZ", hoehe: 521,
    de: {
      regionIn: "im Kanton Schwyz",
      lage: "in der Talebene zwischen den Mythen und dem Lauerzersee",
      praegung: "Die Felsgipfel unmittelbar über dem Ort stauen die Nordwestluft und machen das Becken niederschlagsreicher als das Mittelland",
      zweitens: "Die beiden Seen in der Nähe halten die Nächte milder, als es die Höhenlage und die Berge ringsum erwarten lassen",
    },
    fr: {
      regionIn: "dans le canton de Schwytz",
      lage: "dans la plaine entre les Mythen et le lac de Lauerz",
      praegung: "Les sommets rocheux qui dominent directement la localité bloquent l'air de nord-ouest et rendent la cuvette plus arrosée que le Plateau",
      zweitens: "Les deux lacs voisins gardent les nuits plus douces que ne le laisseraient attendre l'altitude et les montagnes alentour",
    },
  },
  einsiedeln: {
    kt: "SZ", hoehe: 882,
    de: {
      regionIn: "im Kanton Schwyz",
      lage: "in einem Hochtal der Voralpen, abseits der grossen Seen",
      praegung: "Auf fast 900 Metern und ohne mildernden Wasserkörper ist dies eine der kühlsten und schneereichsten Lagen des Voralpenraums",
      zweitens: "Das Hochtal staut die feuchte Nordwestluft, und was im Mittelland als Regen ankommt, fällt hier im Winterhalbjahr oft noch als Schnee",
    },
    fr: {
      regionIn: "dans le canton de Schwytz",
      lage: "dans une haute vallée des Préalpes, loin des grands lacs",
      praegung: "À près de 900 mètres et sans masse d'eau pour tempérer, c'est l'un des sites les plus frais et les plus enneigés des Préalpes",
      zweitens: "La haute vallée bloque l'air humide de nord-ouest, et ce qui arrive en pluie sur le Plateau y tombe encore en neige une bonne partie de l'hiver",
    },
  },
  horw: {
    kt: "LU", hoehe: 441,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "am Südufer des Vierwaldstättersees, am Fuss des Pilatus",
      praegung: "Der Berg vor der Haustür hebt die feuchte Westluft an, und die Niederschlagssumme fällt höher aus als wenige Kilometer nordwärts im Becken",
      zweitens: "Der See hält die Nächte am Ufer milder, während vom Massiv her nachts kühle Luft herabfliesst",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "sur la rive sud du lac des Quatre-Cantons, au pied du Pilate",
      praegung: "Le massif tout proche soulève l'air humide d'ouest, et le cumul y dépasse celui relevé quelques kilomètres plus au nord dans la cuvette",
      zweitens: "Le lac garde les nuits plus douces sur la rive, tandis que l'air frais descend du massif après le coucher du soleil",
    },
  },
  arbon: {
    kt: "TG", hoehe: 408,
    de: {
      regionIn: "im Kanton Thurgau",
      lage: "auf der Halbinsel am Südufer des Bodensees",
      praegung: "Der grosse Wasserkörper im Norden mildert die Winter und dämpft die Sommerhitze stärker als an jedem Binnensee des Landes",
      zweitens: "Über der Wasserfläche bilden sich im Spätherbst ausgedehnte Nebelfelder, die mit auflandigem Wind bis an die Uferorte ziehen",
    },
    fr: {
      regionIn: "dans le canton de Thurgovie",
      lage: "sur la presqu'île de la rive sud du lac de Constance",
      praegung: "La grande masse d'eau au nord adoucit les hivers et atténue la chaleur estivale plus fortement que n'importe quel lac intérieur du pays",
      zweitens: "En fin d'automne, de vastes nappes de brouillard se forment sur le plan d'eau et gagnent les rives dès que le vent porte vers la terre",
    },
  },

  // ── Solothurn und Jura ────────────────────────────────────────────────────────────────────
  solothurn: {
    kt: "SO", hoehe: 440,
    de: {
      regionIn: "im Kanton Solothurn",
      lage: "an der Aare am Südfuss des Weissensteins",
      praegung: "Die Jurakette im Norden schirmt die Stadt gegen die kalte Nordwestströmung ab und lässt das Aaretal milder ausfallen als das offene Mittelland",
      zweitens: "Im Flusstal sammelt sich an ruhigen Herbstnächten Nebel, während die Jurahöhen darüber häufig in der Sonne liegen",
    },
    fr: {
      regionIn: "dans le canton de Soleure",
      lage: "au bord de l'Aar, au pied sud du Weissenstein",
      praegung: "La chaîne jurassienne au nord abrite la ville du flux froid de nord-ouest et rend la vallée de l'Aar plus douce que le Plateau ouvert",
      zweitens: "Dans la vallée, le brouillard s'installe les nuits calmes d'automne, alors que les hauteurs du Jura sont souvent au soleil",
    },
  },
  olten: {
    kt: "SO", hoehe: 406,
    de: {
      regionIn: "im Kanton Solothurn",
      lage: "an der Aare am Südausgang des Hauensteins",
      praegung: "Die Talpforte durch den Jura führt die Luft aus dem Nordwesten heran, und das macht den Ort windiger als das übrige Mittelland",
      zweitens: "Im Flusstal hält sich die Nebeldecke im Spätherbst oft ganztägig, während die Juraketten darüber schon frei sind",
    },
    fr: {
      regionIn: "dans le canton de Soleure",
      lage: "au bord de l'Aar, à la sortie sud du Hauenstein",
      praegung: "La trouée à travers le Jura achemine l'air du nord-ouest, ce qui rend la localité plus ventée que le reste du Plateau",
      zweitens: "Dans la vallée, la nappe de brouillard tient souvent toute la journée en fin d'automne, alors que les crêtes au-dessus sont déjà dégagées",
    },
  },
  delemont: {
    kt: "JU", hoehe: 432,
    de: {
      regionIn: "im Kanton Jura",
      lage: "im Längstal zwischen zwei Jurafalten, an der Birs",
      praegung: "Das von beiden Seiten gefasste Tal liegt im Regenschatten der vorderen Ketten und bekommt weniger Niederschlag als deren Westflanken",
      zweitens: "Dieselbe geschlossene Form lässt in klaren Winternächten die Kaltluft stehen, und die Tiefstwerte unterbieten die des Mittellandes",
    },
    fr: {
      regionIn: "dans le canton du Jura",
      lage: "dans la vallée longitudinale entre deux plis du Jura, au bord de la Birse",
      praegung: "Encaissée des deux côtés, la vallée se trouve à l'abri des chaînes antérieures et reçoit moins de précipitations que leurs versants ouest",
      zweitens: "Cette même fermeture laisse stagner l'air froid par nuit claire d'hiver, et les minima descendent sous ceux du Plateau",
    },
  },

  // ── Tessin ────────────────────────────────────────────────────────────────────────────────
  locarno: {
    kt: "TI", hoehe: 206,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "am Nordende des Lago Maggiore, wo die Maggia mündet",
      praegung: "Dies ist der sonnigste und mildeste Ort des Landes: südlich des Alpenhauptkamms, tief gelegen und von Bergen gegen Norden gedeckt",
      zweitens: "Dieselbe Lage bringt bei Südstau die höchsten Niederschlagsmengen der Schweiz, und sie fallen in wenigen Stunden",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "à l'extrémité nord du lac Majeur, à l'embouchure de la Maggia",
      praegung: "C'est le site le plus ensoleillé et le plus doux du pays : au sud de la crête alpine, en position basse et abrité au nord par les montagnes",
      zweitens: "Cette même position donne, en barrage de sud, les cumuls les plus élevés de Suisse — et ils tombent en quelques heures",
    },
  },
  mendrisio: {
    kt: "TI", hoehe: 338,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "im südlichsten Zipfel des Landes, unter dem Monte Generoso",
      praegung: "Weiter südlich liegt kein Ort der Schweiz, und das Klima ist entsprechend: milde, nasse Winter und heisse, gewitterreiche Sommer",
      zweitens: "Die Hügel im Osten stauen die feuchte Luft aus der Poebene, weshalb hier mehr Niederschlag fällt als in der flachen Ebene jenseits der Grenze",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "à la pointe la plus méridionale du pays, sous le Monte Generoso",
      praegung: "Aucune localité suisse ne se tient plus au sud, et le climat s'en ressent : hivers doux et humides, étés chauds et orageux",
      zweitens: "Les collines à l'est bloquent l'air humide de la plaine du Pô, si bien qu'il y pleut davantage que dans la plaine au-delà de la frontière",
    },
  },

  // ── Waadt und Wallis ──────────────────────────────────────────────────────────────────────
  vevey: {
    kt: "VD", hoehe: 388,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "am oberen Genferseeufer unter den Terrassen des Lavaux",
      praegung: "Der See vor der Tür und die Berge im Rücken ergeben eine ausgesprochene Gunstlage mit milden Wintern und langen Herbsten",
      zweitens: "Die nach Süden geneigten Rebterrassen über dem Ort speichern die Wärme des Tages und geben sie nachts an die Hanglagen zurück",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur la rive amont du Léman, sous les terrasses de Lavaux",
      praegung: "Le lac devant et les montagnes derrière composent un site privilégié, aux hivers doux et aux automnes qui s'étirent",
      zweitens: "Les terrasses de vigne exposées au sud emmagasinent la chaleur du jour et la restituent la nuit aux coteaux",
    },
  },
  morges: {
    kt: "VD", hoehe: 380,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "am Nordufer des Genfersees, auf der Rebterrasse der Côte",
      praegung: "Zwischen Jura und See liegt ein schmales mildes Band, auf dem die Reben fast ohne Unterbruch bis ans Wasser reichen",
      zweitens: "Durch die Rinne zwischen Jura und Voralpen fährt die Bise, und sie weht hier über die offene Seefläche ungebremst heran",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur la rive nord du Léman, sur la terrasse viticole de La Côte",
      praegung: "Entre le Jura et le lac s'étire une bande douce et étroite où la vigne descend presque sans interruption jusqu'à l'eau",
      zweitens: "La bise s'engouffre dans le couloir entre Jura et Préalpes et arrive ici sans obstacle par-dessus l'étendue du lac",
    },
  },
  nyon: {
    kt: "VD", hoehe: 401,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "am Seeufer zwischen Jurafuss und Wasser, gegenüber dem Mont-Blanc-Massiv",
      praegung: "Die Rinne des Genfersees bündelt die Bise, und der kalte Nordostwind hält hier oft tagelang an",
      zweitens: "Der See puffert die Temperaturschwankungen und macht die Winter milder, als es die Lage am Jurafuss erwarten liesse",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "au bord du lac, entre le pied du Jura et l'eau, face au massif du Mont-Blanc",
      praegung: "Le couloir du Léman canalise la bise, et ce vent froid de nord-est peut tenir ici plusieurs jours d'affilée",
      zweitens: "Le lac amortit les écarts de température et rend les hivers plus doux que ne le laisserait attendre la position au pied du Jura",
    },
  },
  renens: {
    kt: "VD", hoehe: 441,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "auf der Ebene oberhalb des Seeufers, westlich der Kantonshauptstadt",
      praegung: "Die flache Terrasse über dem See liegt weit genug vom Wasser entfernt, dass dessen mildernde Wirkung nachlässt, und die Nächte fallen kühler aus als am Ufer",
      zweitens: "Auf der offenen Fläche greift die Bise ungebremst durch, kräftiger als unten an den geschützten Hängen",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur le plateau au-dessus de la rive, à l'ouest du chef-lieu",
      praegung: "La terrasse plate domine le lac d'assez loin pour que son effet tempérant s'atténue, et les nuits y sont plus fraîches qu'au bord de l'eau",
      zweitens: "Sur cette surface dégagée, la bise passe sans obstacle, plus vive qu'en bas sur les coteaux abrités",
    },
  },
  sierre: {
    kt: "VS", hoehe: 528,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "in der Rhoneebene vor dem Aufstieg zum Val d'Anniviers",
      praegung: "Dies ist der sonnigste Ort der Schweiz: die Alpenketten auf beiden Seiten fangen die Feuchte ab, bevor sie das innere Rhonetal erreicht",
      zweitens: "Die Trockenheit ist so ausgeprägt, dass die Hänge seit Jahrhunderten über offene Kanäle bewässert werden",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "dans la plaine du Rhône, au seuil du val d'Anniviers",
      praegung: "C'est la localité la plus ensoleillée de Suisse : les chaînes des deux côtés interceptent l'humidité avant qu'elle n'atteigne la haute vallée",
      zweitens: "La sécheresse est telle que les coteaux sont irrigués depuis des siècles par des canaux à ciel ouvert",
    },
  },
  monthey: {
    kt: "VS", hoehe: 413,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "am Talrand der unteren Rhoneebene, unter den Dents du Midi",
      praegung: "Das untere Rhonetal bekommt mehr Niederschlag als das innere Wallis, weil die Feuchte vom Genfersee her ungehindert hereinzieht",
      zweitens: "Aus dem Seitental fällt bei Südwestlagen ein kräftiger Talwind herab, der die Luft austauscht und den Dunst wegräumt",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "en bordure de la plaine du Bas-Rhône, sous les Dents du Midi",
      praegung: "Le Bas-Valais reçoit plus de précipitations que la haute vallée, l'humidité venue du Léman y pénétrant sans obstacle",
      zweitens: "Par régime de sud-ouest, un vent de vallée soutenu descend du val latéral, renouvelle l'air et balaie la brume",
    },
  },

  // ── Zug und Zürich ────────────────────────────────────────────────────────────────────────
  baar: {
    kt: "ZG", hoehe: 447,
    de: {
      regionIn: "im Kanton Zug",
      lage: "im Lorzental nördlich des Sees, am Fuss des Hügelzugs",
      praegung: "Abseits des Seeufers fehlt der mildernde Wasserkörper, und die Nächte fallen im Herbst kühler aus als wenige Kilometer südlich",
      zweitens: "Zum Hügelzug hin steigt das Gelände an, und Gewitter aus dem Südwesten entladen sich häufig genau über dieser Kante",
    },
    fr: {
      regionIn: "dans le canton de Zoug",
      lage: "dans la vallée de la Lorze, au nord du lac, au pied de la croupe boisée",
      praegung: "Loin de la rive, la masse d'eau ne tempère plus rien, et les nuits d'automne y sont plus fraîches que quelques kilomètres au sud",
      zweitens: "Le terrain s'élève vers la croupe, et les orages de sud-ouest se déchargent souvent juste au-dessus de cette rupture de pente",
    },
  },
  opfikon: {
    kt: "ZH", hoehe: 438,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im flachen Glattal nordöstlich der Kantonshauptstadt",
      praegung: "Die offene Talebene ohne schützendes Relief gehört zu den nebelreicheren Lagen des Kantons, besonders im Spätherbst",
      zweitens: "Über der dicht bebauten Fläche bleibt es nachts wärmer als im Umland, und die Nebeldecke löst sich hier etwas früher auf",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans la plaine de la Glatt, au nord-est du chef-lieu",
      praegung: "La plaine ouverte, sans relief protecteur, compte parmi les secteurs les plus brumeux du canton, surtout en fin d'automne",
      zweitens: "Au-dessus du tissu bâti dense, les nuits restent plus douces qu'alentour et la nappe de brouillard se dissipe un peu plus tôt",
    },
  },
  dietikon: {
    kt: "ZH", hoehe: 397,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Limmattal zwischen Heitersberg und Altberg",
      praegung: "Das enge Tal mit bewaldeten Höhen auf beiden Seiten leitet den Westwind in seiner Längsachse und hält die Luft in Bewegung",
      zweitens: "In der Flussniederung sammelt sich an klaren Nächten dennoch Kaltluft, und der Frost setzt hier früher ein als auf den Höhen",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans la vallée de la Limmat, entre le Heitersberg et l'Altberg",
      praegung: "La vallée étroite, bordée de hauteurs boisées, canalise le vent d'ouest dans son axe et maintient l'air en mouvement",
      zweitens: "Dans le fond de vallée, l'air froid s'accumule malgré tout par nuit claire, et le gel y arrive avant les hauteurs",
    },
  },
  bulach: {
    kt: "ZH", hoehe: 419,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Zürcher Unterland zwischen Glattal und Rheinebene",
      praegung: "Das flache Unterland liegt tiefer und offener als das Stadtzürcher Becken, was die Sommertage wärmer und die Winternächte kälter ausfallen lässt",
      zweitens: "Nach Norden öffnet sich das Gelände zum Rhein, und die kalte Luft der Nordwestlagen zieht ungebremst herein",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans le Zürcher Unterland, entre la vallée de la Glatt et la plaine du Rhin",
      praegung: "Cette plaine basse et dégagée se tient plus bas et plus à découvert que la cuvette urbaine, d'où des journées d'été plus chaudes et des nuits d'hiver plus froides",
      zweitens: "Au nord, le terrain s'ouvre vers le Rhin, et l'air froid des régimes de nord-ouest y pénètre sans obstacle",
    },
  },
  meilen: {
    kt: "ZH", hoehe: 464,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am rechten Ufer des Zürichsees, auf der nach Südwesten geneigten Seite",
      praegung: "Die Exposition zur Nachmittagssonne und der See davor ergeben das mildeste Band des Kantons, auf dem die Reben bis ans Wasser reichen",
      zweitens: "Der Wasserkörper dämpft die Nachtkälte im Herbst und verzögert im Frühjahr die Erwärmung gegenüber dem Hinterland",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "sur la rive droite du lac de Zurich, sur le versant incliné au sud-ouest",
      praegung: "L'exposition au soleil de l'après-midi et le lac en contrebas composent la bande la plus douce du canton, où la vigne descend jusqu'à l'eau",
      zweitens: "La masse d'eau amortit le froid nocturne en automne et retarde au printemps le réchauffement par rapport à l'arrière-pays",
    },
  },
  "affoltern-am-albis": {
    kt: "ZH", hoehe: 496,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Hügelland zwischen Albiskette und Reusstal",
      praegung: "Die Lage zwischen zwei Höhenzügen fängt von beiden Seiten etwas ab und liegt im Jahresmittel kühler als die Seeufer des Kantons",
      zweitens: "Zum Reusstal hin fällt das Gelände ab, und von dort zieht an klaren Nächten die Kaltluft in die Senken",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans les collines entre la chaîne de l'Albis et la vallée de la Reuss",
      praegung: "Coincée entre deux croupes, la localité reçoit un peu des deux régimes et reste en moyenne annuelle plus fraîche que les rives du canton",
      zweitens: "Le terrain descend vers la vallée de la Reuss, d'où l'air froid gagne les creux par nuit claire",
    },
  },
  hinwil: {
    kt: "ZH", hoehe: 573,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Zürcher Oberland am Fuss des Bachtels",
      praegung: "Die Hügelstufe vor den Voralpen hebt die anströmende Luft an, und die Niederschlagssumme übertrifft die des flachen Kantonsteils deutlich",
      zweitens: "Rund 150 Meter über dem Seespiegel geht der Niederschlag im Winter früher in Schnee über, und die Decke hält sich länger",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans l'Oberland zurichois, au pied du Bachtel",
      praegung: "Le gradin de collines devant les Préalpes soulève l'air qui l'aborde, et les cumuls y dépassent nettement ceux de la partie plate du canton",
      zweitens: "Quelque 150 mètres au-dessus du plan d'eau, la pluie passe plus tôt à la neige en hiver et le manteau tient plus longtemps",
    },
  },

  // ── DRITTE CHARGE: die Bezirkshauptorte ───────────────────────────────────────────────────
  //
  // Dieselbe Lücke wie in Österreich und aus demselben Grund: die Bezirkshauptorte heben über
  // die Verwaltungssitz-Ausnahme den 20.000er-Boden auf, und ich hatte sie in den ersten beiden
  // Chargen nicht als Klasse gesucht. Die Enumeration (Wikidata: Hauptorte aller Bezirke und
  // Kantone plus alle Gemeinden ab 9.000, daraus 428 live sondierte Slug-Varianten) fand 126
  // belegte Schweizer Orte statt der 70, die ich für alle gehalten hatte.
  //
  // Die neun Zürcher Kreise bleiben weiter draussen — Stadtteile, keine Orte —, und vier
  // DOPPELSEITEN ebenfalls: `lucerne`, `saint-gallen`, `freiburg` und `neuenburg` sind
  // indexierbar und selbstkanonisch, tragen aber dieselben Koordinaten wie `luzern`,
  // `sankt-gallen`, `fribourg` und `neuchatel`. Bei `fribourg`/`freiburg` und
  // `neuchatel`/`neuenburg` ist das am 09.10.2026 Stelle für Stelle nachgemessen: 46.80237/
  // 7.15128 und 46.99179/6.931, beide Male identisch. Ein zweiter eigener Text würde das
  // Duplikat vertiefen statt es zu lösen.

  // ── Aargau ────────────────────────────────────────────────────────────────────────────────
  rheinfelden: {
    kt: "AG", hoehe: 277,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "am Hochrhein an der Landesgrenze, unterhalb des Juras",
      praegung: "Das Rheintal ist hier so tief gelegen wie kaum eine andere Lage des Kantons, und die Zahl der Frosttage liegt entsprechend niedrig",
      zweitens: "Der Jura im Süden nimmt der Westströmung einen Teil der Feuchte, sodass die Jahressumme unter der des Mittellands bleibt",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "sur le Haut-Rhin à la frontière, en contrebas du Jura",
      praegung: "La vallée du Rhin se tient ici plus bas que presque tout autre site du canton, et les jours de gel y sont d'autant moins nombreux",
      zweitens: "Le Jura au sud retire une part de l'humidité au flux d'ouest, si bien que le cumul annuel reste sous celui du Plateau",
    },
  },
  lenzburg: {
    kt: "AG", hoehe: 402,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "am Übergang vom Seetal in die Aareebene, unter dem Schlosshügel",
      praegung: "Die Talöffnung führt die Kaltluft des Seetals in die Ebene, weshalb die Nächte kühler bleiben als an den Hängen ringsum",
      zweitens: "Der freistehende Hügel über dem Ort ist bei Westwind stärker exponiert als die Senken, in denen sich der Nebel hält",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "au passage de la vallée du Seetal vers la plaine de l'Aar, sous la colline du château",
      praegung: "L'ouverture de la vallée amène l'air froid du Seetal dans la plaine, et les nuits y restent plus fraîches que sur les coteaux alentour",
      zweitens: "La colline isolée qui domine la localité est plus exposée au vent d'ouest que les creux où le brouillard s'attarde",
    },
  },
  suhr: {
    kt: "AG", hoehe: 396,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "im Wynental kurz vor dessen Mündung in die Aareebene",
      praegung: "Das enge Tal leitet nachts die Kaltluft aus dem Hinterland ab, und die Tiefstwerte bleiben unter denen der offenen Ebene",
      zweitens: "Zum Jura hin steigt das Gelände an, und Staulagen aus Nordwest bringen dort mehr Niederschlag als in der Talsohle",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "dans la vallée du Wynental, juste avant son débouché dans la plaine de l'Aar",
      praegung: "La vallée étroite évacue la nuit l'air froid de l'arrière-pays, et les minima restent sous ceux de la plaine ouverte",
      zweitens: "Vers le Jura le terrain s'élève, et les barrages de nord-ouest y donnent plus de précipitations que dans le fond de vallée",
    },
  },
  bremgarten: {
    kt: "AG", hoehe: 389,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "in der Flussschlaufe der Reuss, auf dem Sporn über dem Wasser",
      praegung: "Die eingeschnittene Schlaufe sammelt an ruhigen Herbstnächten die Feuchte, und der Nebel hält sich dort länger als auf der Hochfläche",
      zweitens: "Der Fluss führt Kaltluft aus dem Alpenvorland heran, weshalb die Frühfröste hier früher einsetzen als wenige Kilometer nordwärts",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "dans la boucle de la Reuss, sur l'éperon qui domine l'eau",
      praegung: "La boucle encaissée rassemble l'humidité lors des nuits calmes d'automne, et le brouillard y tient plus longtemps que sur le plateau",
      zweitens: "La rivière achemine l'air froid de l'avant-pays alpin, et les gelées précoces y arrivent avant celles des communes plus au nord",
    },
  },
  "bad-zurzach": {
    kt: "AG", hoehe: 345,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "am Hochrhein im Zurzibiet, an der nördlichsten Kantonsgrenze",
      praegung: "Die tiefe Lage am Fluss und die Öffnung nach Norden machen diesen Winkel zu einer der mildesten Gegenden des Kantons",
      zweitens: "Über dem Wasser bildet sich an klaren Herbstnächten dichter Nebel, der sich an windschwachen Tagen kaum löst",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "sur le Haut-Rhin dans le Zurzibiet, à la limite nord du canton",
      praegung: "La position basse au bord du fleuve et l'ouverture vers le nord font de ce coin l'un des plus doux du canton",
      zweitens: "Au-dessus de l'eau, un brouillard dense se forme par nuit claire d'automne et ne se dissipe guère les jours peu ventés",
    },
  },
  laufenburg: {
    kt: "AG", hoehe: 318,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "an der Stromenge des Hochrheins, gegenüber dem badischen Ufer",
      praegung: "Die Flussenge beschleunigt die Luft in der Talachse und hält sie in Bewegung, wenn das Hinterland unter einer Nebeldecke liegt",
      zweitens: "Die bewaldeten Hänge auf beiden Seiten werfen im Hochwinter früh Schatten auf die Talsohle",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "au rétrécissement du Haut-Rhin, face à la rive badoise",
      praegung: "Le resserrement du fleuve accélère l'air dans l'axe de la vallée et le maintient en mouvement quand l'arrière-pays reste sous une nappe de brouillard",
      zweitens: "Les versants boisés des deux côtés jettent tôt leur ombre sur le fond de vallée au cœur de l'hiver",
    },
  },
  unterkulm: {
    kt: "AG", hoehe: 464,
    de: {
      regionIn: "im Kanton Aargau",
      lage: "im oberen Wynental zwischen zwei bewaldeten Höhenzügen",
      praegung: "Das beidseitig gefasste Tal ist eine ausgeprägte Kaltluftrinne, in der sich der Frost länger hält als auf den Kuppen",
      zweitens: "Nach Süden steigt das Gelände zum Napfbergland an, von wo im Sommerhalbjahr die Gewitter heranziehen",
    },
    fr: {
      regionIn: "dans le canton d'Argovie",
      lage: "dans le haut Wynental, entre deux croupes boisées",
      praegung: "Encaissée des deux côtés, la vallée forme un couloir à air froid où le gel tient plus longtemps que sur les sommets",
      zweitens: "Vers le sud le terrain monte vers le pays du Napf, d'où arrivent les orages de la belle saison",
    },
  },

  // ── Basel-Landschaft ──────────────────────────────────────────────────────────────────────
  arlesheim: {
    kt: "BL", hoehe: 332,
    de: {
      regionIn: "im Kanton Basel-Landschaft",
      lage: "am Jurasüdfuss über der Birsebene, südlich der Stadt",
      praegung: "Der Nordwestzipfel des Landes ist seine wärmste Ecke, und die Hanglage am Jurafuss verlängert die Vegetationszeit zusätzlich",
      zweitens: "Von den bewaldeten Höhen fliesst nachts kühle Luft in die Ebene, was die Sommernächte erträglicher macht als in der Stadt",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Campagne",
      lage: "au pied sud du Jura, au-dessus de la plaine de la Birse",
      praegung: "La pointe nord-ouest du pays en est le coin le plus chaud, et le coteau au pied du Jura allonge encore la saison de végétation",
      zweitens: "Des hauteurs boisées, l'air frais descend la nuit dans la plaine, ce qui rend les nuits d'été plus supportables qu'en ville",
    },
  },
  sissach: {
    kt: "BL", hoehe: 374,
    de: {
      regionIn: "im Kanton Basel-Landschaft",
      lage: "im Ergolztal zwischen den vorderen Jurafalten",
      praegung: "Das Tal öffnet sich nach Norden zur Rheinebene und bekommt von dort die milde Luft des Dreiländerecks",
      zweitens: "Zwischen den Falten sammelt sich in klaren Nächten Kaltluft, und die Tiefstwerte unterbieten die der Ebene deutlich",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Campagne",
      lage: "dans la vallée de l'Ergolz, entre les premiers plis du Jura",
      praegung: "La vallée s'ouvre au nord sur la plaine rhénane et en reçoit l'air doux du coin des trois pays",
      zweitens: "Entre les plis, l'air froid s'accumule par nuit claire et les minima descendent nettement sous ceux de la plaine",
    },
  },
  laufen: {
    kt: "BL", hoehe: 354,
    de: {
      regionIn: "im Kanton Basel-Landschaft",
      lage: "im Birstal zwischen den Klusen des Faltenjuras",
      praegung: "Das enge Längstal liegt im Regenschatten der vorderen Ketten und bekommt weniger Niederschlag als deren Westflanken",
      zweitens: "Durch die Klusen zieht der Wind in der Talachse, was die Luft in Bewegung hält und den Nebel schneller auflöst",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Campagne",
      lage: "dans la vallée de la Birse, entre les cluses du Jura plissé",
      praegung: "Cette vallée longitudinale étroite se trouve à l'abri des chaînes antérieures et reçoit moins de précipitations que leurs versants ouest",
      zweitens: "Le vent s'engouffre par les cluses dans l'axe de la vallée, maintient l'air en mouvement et dissipe plus vite le brouillard",
    },
  },
  waldenburg: {
    kt: "BL", hoehe: 544,
    de: {
      regionIn: "im Kanton Basel-Landschaft",
      lage: "im obersten Talabschnitt vor dem Übergang über den Jurakamm",
      praegung: "Der Talschluss unter dem Passübergang ist die höchste und kühlste Lage des Kantons, mit deutlich mehr Schneetagen als die Rheinebene",
      zweitens: "Die steilen Flanken verkürzen den Sonnentag im Winter, und die Kaltluft bleibt im geschlossenen Talende stehen",
    },
    fr: {
      regionIn: "dans le canton de Bâle-Campagne",
      lage: "dans la partie la plus haute de la vallée, avant le passage de la crête jurassienne",
      praegung: "Ce fond de vallée sous le col est le site le plus élevé et le plus frais du canton, avec bien plus de jours de neige que la plaine rhénane",
      zweitens: "Les flancs raides raccourcissent la journée de soleil en hiver, et l'air froid stagne dans ce cul-de-sac",
    },
  },

  // ── Bern und Freiburg ─────────────────────────────────────────────────────────────────────
  ostermundigen: {
    kt: "BE", hoehe: 550,
    de: {
      regionIn: "im Kanton Bern",
      lage: "am Fuss des bewaldeten Höhenzugs östlich der Bundesstadt",
      praegung: "Die Hanglage über dem Aaretal liegt an Inversionstagen häufig oberhalb der Nebeldecke, die das Flusstal füllt",
      zweitens: "Der Alpenkranz im Süden ist nah genug, dass Staulagen hier regelmässig mehr Regen bringen als im nördlichen Mittelland",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "au pied de la croupe boisée à l'est de la ville fédérale",
      praegung: "Le coteau au-dessus de la vallée de l'Aar se tient souvent, les jours d'inversion, au-dessus de la nappe qui remplit la vallée",
      zweitens: "La couronne alpine au sud est assez proche pour que les barrages y donnent régulièrement plus de pluie que dans le nord du Plateau",
    },
  },
  langnau: {
    kt: "BE", hoehe: 677,
    de: {
      regionIn: "im Kanton Bern",
      lage: "in der Talweitung der Ilfis, mitten im Emmental",
      praegung: "Das Hügelland zwischen Mittelland und Voralpen bekommt mehr Niederschlag als die Ebene und hält die Schneedecke länger",
      zweitens: "In den engen Gräben ringsum sammelt sich an klaren Nächten die Kaltluft, und die Senken bleiben kälter als die Egg darüber",
    },
    fr: {
      regionIn: "dans le canton de Berne",
      lage: "dans l'élargissement de la vallée de l'Ilfis, au cœur de l'Emmental",
      praegung: "Ce pays de collines entre Plateau et Préalpes reçoit plus de précipitations que la plaine et garde la neige plus longtemps",
      zweitens: "Dans les combes étroites alentour, l'air froid s'accumule par nuit claire, et les creux restent plus froids que les crêtes",
    },
  },
  tafers: {
    kt: "FR", hoehe: 661,
    de: {
      regionIn: "im Kanton Freiburg",
      lage: "im Sensebezirk auf dem Hügelland östlich der Kantonshauptstadt",
      praegung: "Der Ort liegt auf der Wetterscheide zwischen dem offenen Mittelland und den Freiburger Voralpen und bekommt von beiden Seiten etwas ab",
      zweitens: "In den eingeschnittenen Gräben der Sense staut sich die Kaltluft, während die Hochfläche darüber früher Sonne bekommt",
    },
    fr: {
      regionIn: "dans le canton de Fribourg",
      lage: "dans le district de la Singine, sur les collines à l'est du chef-lieu",
      praegung: "La localité se tient sur la limite météorologique entre le Plateau ouvert et les Préalpes fribourgeoises, et reçoit un peu des deux",
      zweitens: "Dans les gorges encaissées de la Singine, l'air froid stagne, tandis que le plateau au-dessus prend le soleil plus tôt",
    },
  },

  // ── Graubünden ────────────────────────────────────────────────────────────────────────────
  landquart: {
    kt: "GR", hoehe: 532,
    de: {
      regionIn: "im Kanton Graubünden",
      lage: "am Eingang zum Prättigau, wo das Seitental das Rheintal erreicht",
      praegung: "Die Talgabelung bündelt die Südströmung, und der Föhn gehört hier zu den häufigsten Wetterlagen des Winterhalbjahrs",
      zweitens: "Derselbe Knoten leitet bei Nordlagen die Kaltluft aus dem Seitental in die Ebene, wo sie sich sammelt",
    },
    fr: {
      regionIn: "dans le canton des Grisons",
      lage: "à l'entrée du Prättigau, là où la vallée latérale rejoint celle du Rhin",
      praegung: "La fourche des vallées canalise le flux de sud, et le fœhn compte ici parmi les situations les plus fréquentes du semestre d'hiver",
      zweitens: "Le même nœud amène, par régime de nord, l'air froid de la vallée latérale dans la plaine où il s'accumule",
    },
  },
  domat: {
    kt: "GR", hoehe: 585,
    de: {
      regionIn: "im Kanton Graubünden",
      lage: "in der Rheinebene flussabwärts der Kantonshauptstadt, vor dem Calanda",
      praegung: "Die Ebene liegt in derselben Föhnrinne wie das übrige Bündner Rheintal, und die Temperatur steigt bei Südlagen binnen Stunden stark an",
      zweitens: "Das enge Tal hält im Gegenzug den flachen Hochnebel des Mittellandes draussen, weshalb die Wintertage hier häufiger klar sind",
    },
    fr: {
      regionIn: "dans le canton des Grisons",
      lage: "dans la plaine du Rhin en aval du chef-lieu, face au Calanda",
      praegung: "La plaine se trouve dans le même couloir à fœhn que le reste de la vallée du Rhin grison, et la température y grimpe fortement en quelques heures",
      zweitens: "La vallée étroite tient en revanche à distance le stratus bas du Plateau, si bien que les journées d'hiver y sont plus souvent claires",
    },
  },
  tiefencastel: {
    kt: "GR", hoehe: 891,
    de: {
      regionIn: "im Kanton Graubünden",
      lage: "am Talknoten, wo Albula und Julia zusammenfliessen",
      praegung: "Der Knoten mehrerer Hochtäler macht das Wetter schwerer vorhersagbar: je nach Anströmung entscheidet ein anderes Tal, welche Luft ankommt",
      zweitens: "Im inneralpinen Trockengebiet fällt deutlich weniger Niederschlag als am Alpennordrand, und die Wintertage sind oft klar",
    },
    fr: {
      regionIn: "dans le canton des Grisons",
      lage: "au nœud de vallées où l'Albula et la Julia se rejoignent",
      praegung: "La convergence de plusieurs hautes vallées rend le temps plus difficile à prévoir : selon le flux, c'est une autre vallée qui décide de l'air qui arrive",
      zweitens: "Dans la zone sèche intra-alpine, les précipitations sont bien moindres qu'au pied nord des Alpes, et les journées d'hiver souvent limpides",
    },
  },

  // ── Jura ──────────────────────────────────────────────────────────────────────────────────
  moutier: {
    kt: "JU", hoehe: 535,
    de: {
      regionIn: "im Kanton Jura",
      lage: "im Birstal zwischen zwei Klusen des Faltenjuras",
      praegung: "Das enge Tal zwischen hohen Ketten liegt im Regenschatten und sammelt in klaren Nächten die Kaltluft der Hänge",
      zweitens: "Durch die Klusen beschleunigt der Wind in der Talachse, was den Nebel rascher auflöst als in geschlossenen Mulden",
    },
    fr: {
      regionIn: "dans le canton du Jura",
      lage: "dans la vallée de la Birse, entre deux cluses du Jura plissé",
      praegung: "Cette vallée étroite entre de hautes chaînes se trouve à l'abri des pluies et rassemble l'air froid des versants par nuit claire",
      zweitens: "Le vent s'accélère dans l'axe par les cluses, ce qui dissipe le brouillard plus vite que dans les combes fermées",
    },
  },
  porrentruy: {
    kt: "JU", hoehe: 425,
    de: {
      regionIn: "im Kanton Jura",
      lage: "in der Ajoie, der nach Nordwesten offenen Senke jenseits des Juras",
      praegung: "Diese Senke liegt bereits auf der burgundischen Seite des Gebirges und bekommt die atlantische Luft, bevor der Jura ihr die Feuchte nimmt",
      zweitens: "Die offene Lage nach Nordwesten macht den Winter rauer als im Mittelland, obwohl der Ort tiefer liegt als die Täler dahinter",
    },
    fr: {
      regionIn: "dans le canton du Jura",
      lage: "en Ajoie, la dépression ouverte au nord-ouest au-delà du Jura",
      praegung: "Cette cuvette se trouve déjà du côté bourguignon de la montagne et reçoit l'air atlantique avant que le Jura ne lui prenne son humidité",
      zweitens: "L'ouverture au nord-ouest rend l'hiver plus rude que sur le Plateau, bien que la localité soit plus basse que les vallées derrière",
    },
  },

  // ── Luzern ────────────────────────────────────────────────────────────────────────────────
  sursee: {
    kt: "LU", hoehe: 503,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "am Nordende des Sempachersees, im welligen Mittelland",
      praegung: "Der See mildert die Nächte am Ufer, während die offene Hügellandschaft dahinter zu den nebelreicheren Lagen des Kantons zählt",
      zweitens: "Nach Süden steigt das Gelände zu den Voralpen an, und Staulagen bringen dort mehr Niederschlag als im Seebecken",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "à l'extrémité nord du lac de Sempach, dans le Plateau vallonné",
      praegung: "Le lac adoucit les nuits sur la rive, tandis que le pays de collines derrière compte parmi les secteurs les plus brumeux du canton",
      zweitens: "Vers le sud le terrain monte vers les Préalpes, et les barrages y donnent plus de précipitations que dans la cuvette lacustre",
    },
  },
  hochdorf: {
    kt: "LU", hoehe: 491,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "im Seetal zwischen Baldegger- und Hallwilersee",
      praegung: "Das schmale Tal mit zwei Seen hintereinander hält die Luft feucht, und die Nebelhäufigkeit gehört zu den höchsten der Gegend",
      zweitens: "Die Höhenzüge auf beiden Seiten leiten den Wind in die Talachse und bremsen die Querströmung fast vollständig",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "dans le Seetal, entre les lacs de Baldegg et de Hallwil",
      praegung: "Cette vallée étroite avec deux lacs à la suite garde l'air humide, et la fréquence des brouillards y est parmi les plus fortes de la région",
      zweitens: "Les croupes des deux côtés canalisent le vent dans l'axe et freinent presque entièrement le flux transversal",
    },
  },
  willisau: {
    kt: "LU", hoehe: 558,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "im Hinterland am Rand des Napfberglands",
      praegung: "Das zerschnittene Hügelland vor dem Napf bekommt bei Südweststau mehr Niederschlag als das flache Mittelland",
      zweitens: "In den engen Gräben sammelt sich nachts die Kaltluft, und die Frühfröste treffen die Talböden härter als die Kuppen",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "dans l'arrière-pays, en bordure du pays du Napf",
      praegung: "Ce pays de collines entaillé devant le Napf reçoit, en barrage de sud-ouest, plus de précipitations que le Plateau plat",
      zweitens: "Dans les combes étroites, l'air froid s'accumule la nuit, et les gelées précoces frappent les fonds plus durement que les sommets",
    },
  },
  schupfheim: {
    kt: "LU", hoehe: 723,
    de: {
      regionIn: "im Kanton Luzern",
      lage: "im Entlebuch zwischen Napf und den Emmentaler Voralpen",
      praegung: "Dieses Voralpental gehört zu den niederschlagsreichsten Gegenden des Mittellands: jede Nordwestströmung steigt hier an",
      zweitens: "Die Höhe und die Nähe zu den Bergen verlängern die Schneedecke gegenüber dem Seebecken um Wochen",
    },
    fr: {
      regionIn: "dans le canton de Lucerne",
      lage: "en Entlebuch, entre le Napf et les Préalpes de l'Emmental",
      praegung: "Cette vallée préalpine compte parmi les plus arrosées du Plateau : tout flux de nord-ouest s'y élève",
      zweitens: "L'altitude et la proximité des montagnes allongent de plusieurs semaines l'enneigement par rapport à la cuvette lacustre",
    },
  },

  // ── Neuenburg ─────────────────────────────────────────────────────────────────────────────
  "le-locle": {
    kt: "NE", hoehe: 934,
    de: {
      regionIn: "im Kanton Neuenburg",
      lage: "in einem abflusslosen Hochtal des Juras, an der Landesgrenze",
      praegung: "Das geschlossene Hochtal auf über 900 Metern zählt zu den kältesten bewohnten Lagen des Landes, mit langen Wintern und kurzer Vegetationszeit",
      zweitens: "In klaren Winternächten sammelt sich die Kaltluft in der Mulde, und die Tiefstwerte unterbieten die des Seeufers um zehn Grad und mehr",
    },
    fr: {
      regionIn: "dans le canton de Neuchâtel",
      lage: "dans une haute vallée fermée du Jura, à la frontière",
      praegung: "Cette combe fermée à plus de 900 mètres compte parmi les sites habités les plus froids du pays, aux hivers longs et à la végétation brève",
      zweitens: "Par nuit claire d'hiver, l'air froid s'accumule dans la cuvette et les minima passent dix degrés et plus sous ceux du bord du lac",
    },
  },

  // ── Schwyz ────────────────────────────────────────────────────────────────────────────────
  kussnacht: {
    kt: "SZ", hoehe: 440,
    de: {
      regionIn: "im Kanton Schwyz",
      lage: "auf der Landenge zwischen Vierwaldstättersee und Zugersee, am Fuss der Rigi",
      praegung: "Zwei Seen auf beiden Seiten halten die Nächte mild, während der Bergstock im Osten die Nordwestluft anhebt",
      zweitens: "Die Landenge wirkt als Düse zwischen den Becken und führt den Wind beständiger als die geschützten Ufer",
    },
    fr: {
      regionIn: "dans le canton de Schwytz",
      lage: "sur l'isthme entre le lac des Quatre-Cantons et celui de Zoug, au pied du Rigi",
      praegung: "Deux lacs de part et d'autre gardent les nuits douces, tandis que le massif à l'est soulève l'air de nord-ouest",
      zweitens: "L'isthme fait office de buse entre les deux cuvettes et porte le vent plus régulièrement que les rives abritées",
    },
  },
  arth: {
    kt: "SZ", hoehe: 425,
    de: {
      regionIn: "im Kanton Schwyz",
      lage: "am Südende des Zugersees, unter der Nordflanke der Rigi",
      praegung: "Der Bergstock unmittelbar im Süden staut die anströmende Luft, und die Niederschlagssumme übertrifft die des nördlichen Seeufers",
      zweitens: "Der See hält die Nächte am Ufer milder, während von der Bergflanke nachts kühle Luft herabfliesst",
    },
    fr: {
      regionIn: "dans le canton de Schwytz",
      lage: "à l'extrémité sud du lac de Zoug, sous le flanc nord du Rigi",
      praegung: "Le massif juste au sud bloque l'air qui l'aborde, et le cumul y dépasse celui de la rive nord du lac",
      zweitens: "Le lac garde les nuits plus douces sur la rive, tandis que l'air frais descend du versant après le coucher du soleil",
    },
  },
  gersau: {
    kt: "SZ", hoehe: 465,
    de: {
      regionIn: "im Kanton Schwyz",
      lage: "am Südufer des Vierwaldstättersees, unter steil abfallenden Felswänden",
      praegung: "Die nach Süden offene Uferlage mit dem tiefen See davor ist die mildeste Stelle der Zentralschweiz – Edelkastanien gedeihen hier im Freien",
      zweitens: "Die Felswand im Rücken speichert die Tageswärme und gibt sie nachts ab, was die Fröste auf wenige Tage im Jahr beschränkt",
    },
    fr: {
      regionIn: "dans le canton de Schwytz",
      lage: "sur la rive sud du lac des Quatre-Cantons, sous des parois abruptes",
      praegung: "Cette rive exposée au sud, avec le lac profond devant, est le site le plus doux de Suisse centrale — les châtaigniers y poussent en plein air",
      zweitens: "La paroi dans le dos emmagasine la chaleur du jour et la restitue la nuit, ce qui limite le gel à quelques jours par an",
    },
  },

  // ── St. Gallen ────────────────────────────────────────────────────────────────────────────
  sargans: {
    kt: "SG", hoehe: 487,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "am Talknoten zwischen Rheintal und Seeztal, unter dem Burghügel",
      praegung: "Der Knoten zweier Täler ist eine ausgeprägte Föhnlage: fällt die Luft aus dem Süden herab, steigt die Temperatur binnen Stunden stark",
      zweitens: "Bei Nordlagen sammelt sich die Kaltluft beider Täler in der Senke, und der Nebel hält sich dort länger als an den Hängen",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "au nœud entre la vallée du Rhin et celle de la Seez, sous la colline du château",
      praegung: "La rencontre de deux vallées en fait un site à fœhn marqué : quand l'air du sud retombe, la température grimpe fortement en quelques heures",
      zweitens: "Par régime de nord, l'air froid des deux vallées s'accumule dans la dépression, et le brouillard y tient plus longtemps que sur les versants",
    },
  },
  lichtensteig: {
    kt: "SG", hoehe: 638,
    de: {
      regionIn: "im Kanton St. Gallen",
      lage: "auf dem Sporn über der Thur, im mittleren Toggenburg",
      praegung: "Das Tal zwischen Alpstein und Churfirsten bekommt bei Nordweststau viel Niederschlag und hält die Schneedecke länger als das Vorland",
      zweitens: "Die Lage auf dem Sporn über dem Fluss liegt an Inversionstagen häufig knapp über der Kaltluft in der Talsohle",
    },
    fr: {
      regionIn: "dans le canton de Saint-Gall",
      lage: "sur l'éperon dominant la Thur, au cœur du Toggenbourg",
      praegung: "La vallée entre l'Alpstein et les Churfirsten reçoit de fortes précipitations en barrage de nord-ouest et garde la neige plus longtemps que l'avant-pays",
      zweitens: "Perchée sur l'éperon, la localité se tient souvent, les jours d'inversion, juste au-dessus de l'air froid du fond de vallée",
    },
  },

  // ── Tessin ────────────────────────────────────────────────────────────────────────────────
  cevio: {
    kt: "TI", hoehe: 423,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "im Maggiatal, wo das Seitental des Rovana einmündet",
      praegung: "Das enge Tal südlich des Alpenhauptkamms bekommt bei Südstau die höchsten Niederschlagsmengen des Landes, und sie fallen in wenigen Stunden",
      zweitens: "Zwischen steilen Flanken verkürzt sich der Sonnentag im Winter erheblich, während die Sommer heiss und schwül ausfallen",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "dans le val Maggia, là où débouche le vallon de la Rovana",
      praegung: "Cette vallée étroite au sud de la crête alpine reçoit, en barrage de sud, les cumuls les plus élevés du pays — et ils tombent en quelques heures",
      zweitens: "Entre des flancs raides, la journée de soleil se raccourcit beaucoup en hiver, tandis que les étés sont chauds et lourds",
    },
  },
  acquarossa: {
    kt: "TI", hoehe: 552,
    de: {
      regionIn: "im Kanton Tessin",
      lage: "im Bleniotal zwischen Adula und Lukmanier",
      praegung: "Das nach Süden offene Hochtal verbindet mediterrane Wärme mit alpinem Niederschlag und zählt zu den gewitterreichsten Gegenden des Landes",
      zweitens: "Bei Nordföhn fällt die Luft über den Lukmanier ins Tal und räumt die Bewölkung oft innerhalb einer Stunde ab",
    },
    fr: {
      regionIn: "dans le canton du Tessin",
      lage: "dans le val Blenio, entre l'Adula et le Lukmanier",
      praegung: "Cette haute vallée ouverte au sud mêle la chaleur méditerranéenne aux précipitations alpines et compte parmi les secteurs les plus orageux du pays",
      zweitens: "Par fœhn du nord, l'air retombe du Lukmanier dans la vallée et dégage le ciel souvent en moins d'une heure",
    },
  },

  // ── Thurgau ───────────────────────────────────────────────────────────────────────────────
  weinfelden: {
    kt: "TG", hoehe: 429,
    de: {
      regionIn: "im Kanton Thurgau",
      lage: "im Thurtal am Südfuss des Ottenbergs",
      praegung: "Der nach Süden geneigte Hang über dem Tal ist warm genug für Reben, während die Talsohle darunter als Kaltluftsammler wirkt",
      zweitens: "Der Alpstein im Süden fängt einen Teil der Staulagen ab, weshalb das Tal zu den trockeneren Ecken der Ostschweiz zählt",
    },
    fr: {
      regionIn: "dans le canton de Thurgovie",
      lage: "dans la vallée de la Thur, au pied sud de l'Ottenberg",
      praegung: "Le coteau incliné au sud est assez chaud pour la vigne, tandis que le fond de vallée en dessous fait office de réservoir d'air froid",
      zweitens: "L'Alpstein au sud intercepte une part des barrages, si bien que la vallée compte parmi les secteurs les plus secs de Suisse orientale",
    },
  },
  romanshorn: {
    kt: "TG", hoehe: 401,
    de: {
      regionIn: "im Kanton Thurgau",
      lage: "auf der Landzunge am Südufer des Bodensees",
      praegung: "Der grosse Wasserkörper mildert die Winter und dämpft die Sommerhitze stärker als an jedem Binnensee des Landes",
      zweitens: "Über der offenen Wasserfläche weht der Wind beständiger als im Hinterland, und im Spätherbst ziehen Nebelfelder vom See her an Land",
    },
    fr: {
      regionIn: "dans le canton de Thurgovie",
      lage: "sur la pointe de terre de la rive sud du lac de Constance",
      praegung: "La grande masse d'eau adoucit les hivers et atténue la chaleur estivale plus fortement que n'importe quel lac intérieur du pays",
      zweitens: "Au-dessus de l'étendue libre, le vent souffle plus régulièrement que dans l'arrière-pays, et en fin d'automne le brouillard gagne la rive depuis le lac",
    },
  },

  // ── Waadt ─────────────────────────────────────────────────────────────────────────────────
  ecublens: {
    kt: "VD", hoehe: 409,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "auf der Hochfläche westlich der Kantonshauptstadt, über dem Seeufer",
      praegung: "Die flache Terrasse liegt weit genug vom Wasser entfernt, dass dessen mildernde Wirkung nachlässt, und die Nächte fallen kühler aus als am Ufer",
      zweitens: "Auf der offenen Fläche greift die Bise ungebremst durch, kräftiger als unten an den geschützten Hängen",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur le plateau à l'ouest du chef-lieu, au-dessus de la rive",
      praegung: "La terrasse plate est assez éloignée de l'eau pour que son effet tempérant s'atténue, et les nuits y sont plus fraîches qu'au bord du lac",
      zweitens: "Sur cette surface dégagée, la bise passe sans obstacle, plus vive qu'en bas sur les coteaux abrités",
    },
  },
  aigle: {
    kt: "VD", hoehe: 410,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "in der Rhoneebene am Eingang zum Wallis, zwischen den Alpenketten",
      praegung: "Die Talenge bündelt die Südströmung, und der Föhn räumt hier die Bewölkung oft innerhalb einer Stunde ab",
      zweitens: "Die sonnigen Hänge über dem Talboden tragen Reben, während die Ebene darunter in klaren Nächten die Kaltluft sammelt",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "dans la plaine du Rhône, à l'entrée du Valais, entre les chaînes alpines",
      praegung: "Le resserrement de la vallée canalise le flux de sud, et le fœhn y dégage souvent le ciel en moins d'une heure",
      zweitens: "Les coteaux ensoleillés au-dessus de la plaine portent la vigne, tandis que la plaine rassemble l'air froid par nuit claire",
    },
  },
  payerne: {
    kt: "VD", hoehe: 455,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "in der Broyeebene zwischen Neuenburger- und Murtensee",
      praegung: "Die flache Ebene zwischen zwei Seen ist eine der nebelreichsten Lagen des westlichen Mittellands",
      zweitens: "Dieselbe offene Fläche macht die Bise spürbar, die aus Nordosten über die Seen heranläuft",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "dans la plaine de la Broye, entre les lacs de Neuchâtel et de Morat",
      praegung: "Cette plaine entre deux lacs compte parmi les secteurs les plus brumeux de l'ouest du Plateau",
      zweitens: "Cette même étendue dégagée expose la commune à la bise, qui prend son élan par-dessus les lacs depuis le nord-est",
    },
  },
  echallens: {
    kt: "VD", hoehe: 622,
    de: {
      regionIn: "im Kanton Waadt",
      lage: "auf der Hochfläche des Gros-de-Vaud, zwischen Jura und Voralpen",
      praegung: "Die offene Ackerlandschaft liegt höher als die Seeufer und bekommt entsprechend kühlere Nächte und mehr Frosttage",
      zweitens: "Zwischen den beiden Gebirgszügen zieht die Bise ungebremst über die Fläche und trocknet die Böden im Frühjahr rasch aus",
    },
    fr: {
      regionIn: "dans le canton de Vaud",
      lage: "sur le plateau du Gros-de-Vaud, entre Jura et Préalpes",
      praegung: "Ce pays de champs ouvert se tient plus haut que les rives et connaît donc des nuits plus fraîches et davantage de jours de gel",
      zweitens: "Entre les deux chaînes, la bise balaie la surface sans obstacle et assèche vite les sols au printemps",
    },
  },

  // ── Wallis ────────────────────────────────────────────────────────────────────────────────
  conthey: {
    kt: "VS", hoehe: 491,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "in der Rhoneebene westlich der Kantonshauptstadt, am Hangfuss",
      praegung: "Das innere Rhonetal ist die trockenste bewohnte Gegend des Landes, und die Hänge werden seit Jahrhunderten über offene Kanäle bewässert",
      zweitens: "Der nach Süden geneigte Hangfuss fängt viel Sonne, und die Obstkulturen reichen bis an die Ebene heran",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "dans la plaine du Rhône à l'ouest du chef-lieu, au pied du coteau",
      praegung: "La haute vallée du Rhône est la région habitée la plus sèche du pays, et les coteaux y sont irrigués depuis des siècles par des canaux à ciel ouvert",
      zweitens: "Le pied de coteau exposé au sud capte beaucoup de soleil, et les vergers descendent jusqu'à la plaine",
    },
  },
  visp: {
    kt: "VS", hoehe: 653,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "am Eingang zum Vispertal, wo das Seitental die Rhoneebene erreicht",
      praegung: "Die Talgabelung bündelt den Talwind, der an Sommernachmittagen verlässlich aufkommt und die Hitze in der Ebene mildert",
      zweitens: "Im Regenschatten der Gebirgsketten auf beiden Seiten bleibt die Jahressumme weit unter der des Alpennordrands",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "à l'entrée de la vallée de Viège, là où le vallon rejoint la plaine du Rhône",
      praegung: "La fourche des vallées canalise le vent de vallée, qui se lève régulièrement les après-midi d'été et tempère la chaleur de la plaine",
      zweitens: "À l'abri des chaînes des deux côtés, le cumul annuel reste bien en dessous de celui du pied nord des Alpes",
    },
  },
  brig: {
    kt: "VS", hoehe: 680,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "am Fuss des Simplons, wo das Rhonetal nach Süden abbiegt",
      praegung: "Der Passübergang im Süden lässt bei Südlagen feuchte Mittelmeerluft über den Kamm, und der Niederschlag fällt dann kräftig",
      zweitens: "Sonst gilt auch hier die Trockenheit des inneren Rhonetals, mit vielen klaren Tagen und geringen Jahressummen",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "au pied du Simplon, là où la vallée du Rhône s'infléchit vers le sud",
      praegung: "Le col au sud laisse passer, en régime de sud, l'air humide méditerranéen par-dessus la crête, et les précipitations tombent alors avec force",
      zweitens: "Le reste du temps règne la sécheresse de la haute vallée du Rhône, avec de nombreuses journées claires et de faibles cumuls",
    },
  },
  leuk: {
    kt: "VS", hoehe: 744,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "auf der Sonnenterrasse über der Rhoneebene, am Eingang zum Dalatal",
      praegung: "Die Terrasse über dem Talboden liegt an Inversionstagen über der Kaltluft und bekommt deutlich mehr Sonnenstunden als die Ebene",
      zweitens: "Die trockene Südlage begünstigt eine Steppenvegetation, wie sie sonst nirgends nördlich der Alpen vorkommt",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "sur la terrasse ensoleillée au-dessus de la plaine du Rhône, à l'entrée du val de la Dala",
      praegung: "La terrasse domine le fond de vallée et se tient, les jours d'inversion, au-dessus de l'air froid, avec bien plus d'heures de soleil que la plaine",
      zweitens: "Cette exposition sèche et méridionale favorise une végétation steppique sans équivalent au nord des Alpes",
    },
  },
  raron: {
    kt: "VS", hoehe: 644,
    de: {
      regionIn: "im Kanton Wallis",
      lage: "am Felssporn über der Rhoneebene, gegenüber dem Lötschental",
      praegung: "Der freistehende Fels über der Ebene speichert die Tageswärme und gibt sie abends an die Hanglagen zurück",
      zweitens: "Aus dem Seitental gegenüber fällt bei Nordlagen kalte Luft in die Ebene, während der Sporn selbst darüber bleibt",
    },
    fr: {
      regionIn: "dans le canton du Valais",
      lage: "sur l'éperon rocheux dominant la plaine du Rhône, face au Lötschental",
      praegung: "Le rocher isolé au-dessus de la plaine emmagasine la chaleur du jour et la rend le soir aux coteaux",
      zweitens: "Du vallon d'en face, l'air froid descend dans la plaine par régime de nord, tandis que l'éperon reste au-dessus",
    },
  },

  // ── Zürich ────────────────────────────────────────────────────────────────────────────────
  mannedorf: {
    kt: "ZH", hoehe: 460,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am rechten Seeufer, auf der nach Südwesten geneigten Seite",
      praegung: "Die Exposition zur Nachmittagssonne und der See davor ergeben eines der mildesten Bänder des Kantons",
      zweitens: "Der Hang im Rücken steigt zum Pfannenstiel an, von wo nachts kühle Luft ans Ufer herabfliesst",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "sur la rive droite du lac, sur le versant incliné au sud-ouest",
      praegung: "L'exposition au soleil de l'après-midi et le lac en contrebas composent l'une des bandes les plus douces du canton",
      zweitens: "Le coteau dans le dos monte vers le Pfannenstiel, d'où l'air frais descend la nuit jusqu'à la rive",
    },
  },
  dielsdorf: {
    kt: "ZH", hoehe: 435,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "im Unterland am Südfuss der Lägern, dem letzten Jurazug",
      praegung: "Der schmale Felsrücken im Norden schirmt gegen die kalte Nordwestströmung ab und lässt den Hangfuss milder ausfallen als die offene Ebene",
      zweitens: "In der Senke darunter sammelt sich an klaren Nächten Kaltluft, und der Nebel hält sich dort länger als auf dem Rücken",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "dans l'Unterland, au pied sud du Lägern, dernier chaînon jurassien",
      praegung: "L'étroite arête rocheuse au nord protège du flux froid de nord-ouest et rend le pied de coteau plus doux que la plaine ouverte",
      zweitens: "Dans la dépression en contrebas, l'air froid s'accumule par nuit claire et le brouillard y tient plus longtemps que sur l'arête",
    },
  },
  pfaffikon: {
    kt: "ZH", hoehe: 557,
    de: {
      regionIn: "im Kanton Zürich",
      lage: "am Ostufer des gleichnamigen Sees, im Zürcher Oberland",
      praegung: "Die Hügelstufe vor den Voralpen hebt die anströmende Luft an, und die Niederschlagssumme übertrifft die des flachen Kantonsteils",
      zweitens: "Über der Wasserfläche bildet sich im Spätherbst zäher Nebel, der sich an windstillen Tagen kaum auflöst",
    },
    fr: {
      regionIn: "dans le canton de Zurich",
      lage: "sur la rive est du lac du même nom, dans l'Oberland zurichois",
      praegung: "Le gradin de collines devant les Préalpes soulève l'air qui l'aborde, et les cumuls y dépassent ceux de la partie plate du canton",
      zweitens: "Au-dessus du plan d'eau, un brouillard tenace se forme en fin d'automne et ne se dissipe guère les jours sans vent",
    },
  },
};

/** Fakten zu einem Ort — oder `undefined`. Liest NUR den Slug; das Länder- und Sprachtor sitzt
 *  in `alpine-city-copy`, damit es an genau einer Stelle steht. */
export function chFakten(slug: string | undefined): ChStadtFakten | undefined {
  return slug ? chStadtFakten[slug] : undefined;
}

/** Für den Wächter und für Aufrufer, die wissen wollen, ob sich das Einhängen lohnt. */
export const CH_SLUGS = Object.keys(chStadtFakten);
