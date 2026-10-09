// ORTSFAKTEN FÜR LIECHTENSTEIN — alle elf Gemeinden, auf Deutsch.
//
// ── EIN VOLLSTÄNDIGES LAND, und das ist hier die Ausnahme ────────────────────────────────────
//
// Liechtenstein hat elf Gemeinden, und am 09.10.2026 waren live alle elf `index` und
// selbstkanonisch — obwohl die grösste (Schaan) knapp 6.000 Einwohner hat und damit weit unter
// der 20.000er-Schranke liegt. Das leistet die Verwaltungssitz-Ausnahme. Diese Tabelle deckt
// das Land deshalb GANZ ab; es gibt keine zwölfte Zeile, die noch fehlen könnte.
//
// In der SITEMAP steht keine einzige davon. Der Länderhub `/country/liechtenstein` verlinkt
// dagegen 59 Einträge, von denen die meisten Flurnamen sind — am-bach, breita, gmeinsgarta,
// iramalin, pralawisch, uf-da-stotz, ziegelmad. Die elf hier sind die Gemeinden, und sie sind
// von Hand gegen die Live-Seite geprüft, nicht aus dem Hub übernommen.
//
// ── WARUM LIECHTENSTEIN ZUR DEUTSCHSCHWEIZ GEHÖRT, nicht zu Österreich ───────────────────────
//
// Gemessen am 09.10.2026 (`hl=de&gl=LI`): in JEDER der vier geprüften Autovervollständigungen
// steht `wetter <ort> liechtenstein` — der LANDESNAME ist der Unterscheider, so wie `suisse` in
// der Romandie. Und die Marken in den Vorschlägen sind schweizerisch: `wetter vaduz srf meteo`,
// `wetter balzers srf meteo`, `wetter schaan landi`, `wetter vaduz meteo`. `bergfex` kommt vor,
// aber SRF und LANDI stehen davor.
//
// Trends geo=LI, Anker `wetter` = 58,6: `wetter vaduz` 3,7 · `wetter liechtenstein` 0,5.
//
// ── DIE GEOGRAFIE IN EINEM SATZ, weil sie elf Zeilen trägt ───────────────────────────────────
//
// Das Land ist ein schmaler Streifen zwischen dem Rhein im Westen und dem Rätikon im Osten,
// 24 km lang. Acht Gemeinden liegen auf dem Talboden zwischen 434 und 500 m, drei auf der
// Hangterrasse darüber: Schellenberg 631 m, Planken 785 m, Triesenberg 854 m. Diese 420 Meter
// Unterschied sind der eigentliche Wetterunterschied im Land — unter einer winterlichen
// Inversion liegt der Talboden im Hochnebel, während die Terrasse in der Sonne steht.
//
// Das prägende Wetterereignis ist der FÖHN. Das Rheintal ist einer der klassischen
// Föhnkanäle des Alpennordrands, und Vaduz gehört zu den föhnreichsten Orten der Region. Er
// steht deshalb in mehreren Zeilen — aber nie als Suchwort gedacht: am gemeinsamen Anker
// rundet `föhn` auf 0. Er macht den Text ortsecht, mehr nicht.
//
// ── DIE SELBSTNENNUNG, und hier hat sie drei Fälle ───────────────────────────────────────────
//
// `lage` steht im fertigen Absatz direkt hinter dem Ortsnamen („Triesenberg liegt {lage}").
// Drei Gemeinden heissen wie ihr Geländemerkmal: Triesenberg (der Berg über Triesen),
// Schellenberg (der Hügel) und Planken (die Terrasse). Keine der drei `lage`-Angaben darf
// deshalb ihren eigenen Namen tragen, sonst steht dort „Schellenberg liegt auf dem
// Schellenberg". Genau dafür wurde die Regel in der deutschen Kampagne geschrieben.
import type { AlpineStadtFakten } from "./alpine-city-types";

/** Schlüssel ist der SLUG aus `/weather/liechtenstein/<slug>` — am 09.10.2026 gegen die
 *  Live-Seite geprüft: Status, robots, Canonical und H1 je Eintrag. */
export const liGemeindeFakten: Record<string, AlpineStadtFakten> = {
  // ── Oberland, Talboden ─────────────────────────────────────────────────────────────────────
  vaduz: {
    kt: "", hoehe: 465,
    de: {
      regionIn: "in Liechtenstein",
      lage: "am rechten Rheinufer unterhalb des Schlossfelsens",
      praegung: "Der Ort gehört zu den föhnreichsten des Alpennordrands: fällt die Luft aus dem Süden über den Kamm ab, steigt die Temperatur im Winter binnen Stunden um zweistellige Beträge",
      zweitens: "Der warme Hangfuss trägt Reben bis dicht an die Wohnbebauung, was im Talquerschnitt sonst nirgends gelingt",
    },
  },
  schaan: {
    kt: "", hoehe: 453,
    de: {
      regionIn: "in Liechtenstein",
      lage: "auf dem Schwemmfächer des Saminabachs, wo das Tal am breitesten ist",
      praegung: "Die offene Talweite bekommt den Föhn mit voller Kraft und bleibt bei Nordlagen länger im Hochnebel als die Hanglagen gegenüber",
      zweitens: "Zwischen Rhein und Hangfuss gibt es keinen Windschutz, und auflandige Böen aus Nordwest erreichen hier ihre höchsten Werte im Land",
    },
  },
  triesen: {
    kt: "", hoehe: 500,
    de: {
      regionIn: "in Liechtenstein",
      lage: "am Fuss des Falknis, wo sich das Rheintal zu verengen beginnt",
      praegung: "Die Talverengung bündelt die Südströmung, und ein Föhndurchbruch setzt sich hier oft früher durch als weiter talabwärts",
      zweitens: "Der steile Hang im Rücken wirft am Spätnachmittag früh Schatten, was die Abkühlung im Winterhalbjahr beschleunigt",
    },
  },
  balzers: {
    kt: "", hoehe: 476,
    de: {
      regionIn: "in Liechtenstein",
      lage: "an der südlichsten Talenge vor dem Übergang zur Bündner Herrschaft",
      praegung: "An der Pforte zum Churer Rheintal trifft die Südströmung auf den engsten Querschnitt des Landes, und die Böenspitzen fallen entsprechend hoch aus",
      zweitens: "Die Lage im Lee der Berge hält die Jahresniederschläge unter denen der nördlichen Gemeinden",
    },
  },

  // ── Oberland, Hangterrasse ────────────────────────────────────────────────────────────────
  triesenberg: {
    kt: "", hoehe: 854,
    de: {
      regionIn: "in Liechtenstein",
      lage: "auf der Walserterrasse rund 350 Meter über dem Talboden",
      praegung: "Die Höhe entscheidet im Winterhalbjahr über alles: an Inversionstagen liegt die Obergrenze des Hochnebels unterhalb des Ortes, und oben steht die Sonne",
      zweitens: "Dieselben Meter kehren die Verhältnisse im Sommer um – die Nächte bleiben kühler als unten, und der Schnee hält sich im Frühjahr Wochen länger",
    },
  },
  planken: {
    kt: "", hoehe: 785,
    de: {
      regionIn: "in Liechtenstein",
      lage: "auf einer Sonnenterrasse über dem Talausgang, mit Blick nach Westen",
      praegung: "Die kleinste Gemeinde des Landes liegt hoch genug, um an Nebeltagen regelmässig darüber zu stehen",
      zweitens: "Die Westexposition bringt lange Abendsonne und verschiebt die Tageshöchstwerte gegenüber dem Talboden nach hinten",
    },
  },

  // ── Unterland ─────────────────────────────────────────────────────────────────────────────
  eschen: {
    kt: "", hoehe: 446,
    de: {
      regionIn: "in Liechtenstein",
      lage: "in der weiten Ebene des Unterlands, abseits des Hangfusses",
      praegung: "Die offene Ebene ohne schützendes Relief kühlt in klaren Nächten stark aus, und Bodenfrost setzt hier früher ein als im Oberland",
      zweitens: "Der Föhn kommt nur abgeschwächt an, weil die Talachse sich nach Norden öffnet und die Südströmung sich verteilt",
    },
  },
  mauren: {
    kt: "", hoehe: 452,
    de: {
      regionIn: "in Liechtenstein",
      lage: "am nordöstlichen Talrand, an der Grenze zum Vorarlberger Rheintal",
      praegung: "Die Lage am Rand des breiten Rheintals bringt eher das Wetter des österreichischen Nachbartals als das der Talenge im Süden",
      zweitens: "Bei Nordwestlagen staut sich die feuchte Luft am ansteigenden Gelände, und der Niederschlag fällt höher aus als am Talboden weiter südlich",
    },
  },
  ruggell: {
    kt: "", hoehe: 434,
    de: {
      regionIn: "in Liechtenstein",
      lage: "am tiefsten Punkt des Landes, im Riedgebiet am Rheinknie",
      praegung: "Über dem flachen Riet bildet sich in klaren Nächten zuverlässig Bodennebel, und die Tiefstwerte unterbieten die der übrigen Gemeinden regelmässig",
      zweitens: "Das Grundwasser steht hoch, was die Verdunstung erhöht und die Luft im Sommer schwüler macht als wenige Kilometer weiter südlich",
    },
  },
  gamprin: {
    kt: "", hoehe: 470,
    de: {
      regionIn: "in Liechtenstein",
      lage: "auf der Hangkante über dem Rheinknie, nördlich der Talweite",
      praegung: "Die wenigen Meter über der Ebene genügen, damit sich der Nebel hier früher auflöst als unten im Ried",
      zweitens: "Nach Westen offen, zum Hang hin gedeckt – diese Zwischenlage dämpft sowohl die Nachtkälte als auch die Mittagshitze",
    },
  },
  schellenberg: {
    kt: "", hoehe: 631,
    de: {
      regionIn: "in Liechtenstein",
      lage: "auf dem bewaldeten Höhenrücken über dem nördlichen Unterland",
      praegung: "Gut 180 Meter über der Ebene liegt der Ort an Inversionstagen häufig schon in der Sonne, während unten die Nebeldecke steht",
      zweitens: "Der Rücken ist nach allen Seiten frei, und der Wind weht hier spürbar stärker als in den geschützten Dorflagen am Talboden",
    },
  },
};

/** Für den Wächter und für Aufrufer, die wissen wollen, ob sich das Einhängen lohnt. */
export const LI_SLUGS = Object.keys(liGemeindeFakten);
