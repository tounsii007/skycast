// Ein Schalter, drei Korpora: us-city-copy, gb-city-copy und au-city-copy beliefern alle
// DIESELBE Seite (CityWeather) mit einem Absatz und einer Monats-FAQ, und beide griffen auf
// dasselbe Faktenfeld zu. Darum steht der Schalter hier und nicht dreimal.

/** Steht die Lageklausel auf dieser Seite schon im Rumpf?
 *
 *  GEMESSEN AM 11.10.2026, nachdem die Hauptseite ihren Absatz bekommen hatte (v1.41.11 bis
 *  v1.41.13): die Kaeltemonat-Antwort endet auf „which lies <setting>", und genau dieses
 *  `setting` traegt seither auch der Absatz oben auf derselben Seite. Betroffen sind 1.900
 *  der 1.944 US-Zeilen, 95 der 476 britischen und 70 der 157 australischen — zusammen
 *  2.065 Hauptseiten, auf denen dieselbe Klausel zweimal stand.
 *
 *  NICHT ersatzlos gestrichen, und das ist der Grund fuer den Schalter: auf den
 *  VARIANTENSEITEN (/tomorrow, /weekend, /14-days, /hourly) wird das Portraet bewusst nicht
 *  gezeichnet, dort ist die FAQ-Antwort der einzige Traeger der Lage. Der Aufrufer weiss,
 *  welcher der beiden Faelle vorliegt; diese Funktion kann es nicht wissen. */
export interface CityFaqOpts {
  /** `true`, wenn der Absatz dieses Korpus auf dieser Seite gezeichnet wird. */
  settingShown?: boolean;
}
