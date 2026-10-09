import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { slugify } from "./slug";
import { PLACE_NAME_FIXES, fixPlaceName, unusedPlaceNameFixes } from "../../scripts/lib/place-name-fixes.mjs";

/**
 * The place store writes the name GeoNames ships, and GeoNames ships 92 Italian commune names
 * misspelled — twelve in the Aosta Valley and 80 in the rest of the country.
 * scripts/lib/place-name-fixes.mjs corrects them on the way in; this pins the result against the
 * only corpus available in the repo.
 *
 * THERE IS NO WAY TO ASK THE STORE FROM HERE. There is no Postgres in CI, no `.env` locally, and
 * `/api/v1/places` is blocked at the edge with a 404 on purpose — the Next layers call
 * `http://api:8080` on the private network. The dumps in scripts/*.txt are gitignored, so they
 * are not a corpus either. What IS in the repo is the WRITER: load-geonames-db.mjs builds the
 * COPY row that becomes the row in `places`, so running that builder on the verbatim dump lines
 * below tests the stored name itself, not a restatement of the table.
 */

// ── the dump, verbatim ───────────────────────────────────────────────────────
// The twelve GeoNames records, copied unaltered out of scripts/IT.txt on 07.10.2026. Column 2
// is the name the store would hold; note that for Étroubles and Émarèse the correct spelling is
// sitting right there in column 4 (alternateNames), which the loader does not read.
const DUMP_LINES = [
  "3178905\tChatillon\tChatillon\tCastiglion Dora,Chatillion,Chatillon,Châtillon\t45.74991\t7.61668\tP\tPPLA3\tIT\t\t19\tAO\t007020\t\t4334\t549\t513\tEurope/Rome\t2014-04-13",
  "3177330\tEtroubles\tEtroubles\tEtroble,Etroubles,Étroubles\t45.82082\t7.23137\tP\tPPLA3\tIT\t\t19\tAO\t007026\t\t363\t1270\t1278\tEurope/Rome\t2014-04-13",
  "6534906\tHone\tHone\t\t45.61356\t7.73851\tP\tPPLA3\tIT\t\t19\tAO\t007034\t\t1115\t364\t358\tEurope/Rome\t2014-01-11",
  "6535074\tJovencan\tJovencan\t\t45.71486\t7.2726\tP\tPPLA3\tIT\t\t19\tAO\t007038\t\t614\t632\t606\tEurope/Rome\t2014-01-11",
  "3164519\tVerres\tVerres\tCastel Verres,Castel Verrès,Verres,Verrès\t45.66656\t7.68911\tP\tPPLA3\tIT\t\t19\tAO\t007073\t\t2488\t\t382\tEurope/Rome\t2014-05-01",
  "3183030\tAntey-Saint-Andrè\tAntey-Saint-Andre\tAntei Sant'Andrea,Antey-Saint-Andre,Antey-Saint-Andrè,Antey-Saint-André\t45.80603\t7.58666\tP\tPPLA3\tIT\t\t19\tAO\t007002\t\t247\t1074\t1038\tEurope/Rome\t2014-04-13",
  "6534762\tSaint Marcel\tSaint Marcel\t\t45.73146\t7.4482\tP\tPPLA3\tIT\t\t19\tAO\t007060\t\t930\t\t601\tEurope/Rome\t2014-05-01",
  "3169851\tPrè Saint Didier\tPre Saint Didier\tPre-Saint-Didier,Prè-Saint-Didier,Pré-Saint-Didier,San Desiderio Terme\t45.76416\t6.98579\tP\tPPLA3\tIT\t\t19\tAO\t007053\t\t258\t\t1021\tEurope/Rome\t2014-05-10",
  "3169448\tRhemes-Notre-Dame\tRhemes-Notre-Dame\tRheme Notre Dame,Rhemes-Notre-Dame,Rhême Notre Dame,Rhêmes-Notre-Dame\t45.56965\t7.1187\tP\tPPLA3\tIT\t\t19\tAO\t007055\t\t112\t\t1725\tEurope/Rome\t2012-02-15",
  "6534709\tRhemes-Saint-Georges\tRhemes-Saint-Georges\t\t45.65226\t7.1544\tP\tPPLA3\tIT\t\t19\tAO\t007056\t\t195\t\t1171\tEurope/Rome\t2012-02-15",
  "3175838\tGressoney-La-Trinitè\tGressoney-La-Trinite\tGressonei-la-Trinita,Gressonei-la-Trinitá,Gressoney-La-Trinite\t45.82967\t7.82321\tP\tPPLA3\tIT\t\t19\tAO\t007032\t\t164\t\t1633\tEurope/Rome\t2022-01-27",
  "3177403\tEmarese\tEmarese\tEmarese,Emarèse,Émarèse\t45.72489\t7.68976\tP\tPPLA3\tIT\t\t19\tAO\t007025\t\t39\t\t981\tEurope/Rome\t2014-05-18",
];

// ── the names, pinned ───────────────────────────────────────────────────────
// Valle d'Aosta's twelve. Spelled out here rather than derived from the table under test, so
// that an edit to the table has to disagree with this list to pass. `slug` is the URL segment
// the store already holds and that MUST survive the correction untouched.
const AOSTA: { id: number; slug: string; stored: string; correct: string }[] = [
  { id: 3178905, slug: "chatillon", stored: "Chatillon", correct: "Châtillon" },
  { id: 3177330, slug: "etroubles", stored: "Etroubles", correct: "Étroubles" },
  { id: 6534906, slug: "hone", stored: "Hone", correct: "Hône" },
  { id: 6535074, slug: "jovencan", stored: "Jovencan", correct: "Jovençan" },
  { id: 3164519, slug: "verres", stored: "Verres", correct: "Verrès" },
  { id: 3183030, slug: "antey-saint-andre", stored: "Antey-Saint-Andrè", correct: "Antey-Saint-André" },
  { id: 6534762, slug: "saint-marcel", stored: "Saint Marcel", correct: "Saint-Marcel" },
  { id: 3169851, slug: "pre-saint-didier", stored: "Prè Saint Didier", correct: "Pré-Saint-Didier" },
  { id: 3169448, slug: "rhemes-notre-dame", stored: "Rhemes-Notre-Dame", correct: "Rhêmes-Notre-Dame" },
  { id: 6534709, slug: "rhemes-saint-georges", stored: "Rhemes-Saint-Georges", correct: "Rhêmes-Saint-Georges" },
  { id: 3175838, slug: "gressoney-la-trinite", stored: "Gressoney-La-Trinitè", correct: "Gressoney-La-Trinité" },
  { id: 3177403, slug: "emarese", stored: "Emarese", correct: "Émarèse" },
];

// ── the rest of Italy ───────────────────────────────────────────────────────
// The 80 non-Aosta commune seats, each decided against ISTAT's register of comune
// denominations (istat.it, 09.10.2026), joined to the dump on the ISTAT comune code in the
// admin3 column rather than on the name. Spelled out here, independently of the table under
// test, for the same reason AOSTA is: an edit to the table has to DISAGREE with this list to
// pass. Four shapes, and three of them run in both directions — which is why none of this
// could be applied from the audit in bulk:
//   49 capitalisation  42 lose a capital (Cassano all'Ionio), 6 GAIN one (Morra De Sanctis,
//                      Bastia Umbra, Torre Le Nocelle, San Vincenzo La Costa, San Giorgio La
//                      Molara, Sant'Angelo Le Fratte), 1 moves one (Santa Caterina d'Este)
//   16 South Tyrol     a spaced hyphen where the register writes a bare slash
//    9 hyphen/space    6 to a space (Trentola Ducenta), 3 to a hyphen (Toscolano-Maderno)
//    6 diacritic       a missing, misturned or spurious mark (Stalettì, Malé, Cava de' Tirreni)
const ITALIA: { id: number; slug: string; stored: string; correct: string }[] = [
  { id: 6534925, slug: "albese-con-cassano", stored: "Albese Con Cassano", correct: "Albese con Cassano" },
  { id: 2525752, slug: "alcara-li-fusi", stored: "Alcara Li Fusi", correct: "Alcara li Fusi" },
  { id: 6534774, slug: "barbiano-barbian", stored: "Barbiano - Barbian", correct: "Barbiano/Barbian" },
  { id: 3182289, slug: "bastia-umbra", stored: "Bastia umbra", correct: "Bastia Umbra" },
  { id: 3181945, slug: "boffalora-sopra-ticino", stored: "Boffalora Sopra Ticino", correct: "Boffalora sopra Ticino" },
  { id: 6534776, slug: "brennero-brenner", stored: "Brennero - Brenner", correct: "Brennero/Brenner" },
  { id: 6534777, slug: "caines-kuens", stored: "Caines - Kuens", correct: "Caines/Kuens" },
  { id: 3180624, slug: "capriati-a-volturno", stored: "Capriati A Volturno", correct: "Capriati a Volturno" },
  { id: 6534417, slug: "casnate-con-bernate", stored: "Casnate Con Bernate", correct: "Casnate con Bernate" },
  { id: 2525110, slug: "cassano-allionio", stored: "Cassano All'Ionio", correct: "Cassano all'Ionio" },
  { id: 3179737, slug: "castelbello-ciardes-kastelbell-tschars", stored: "Castelbello-Ciardes - Kastelbell-Tschars", correct: "Castelbello-Ciardes/Kastelbell-Tschars" },
  { id: 3179629, slug: "castelletto-sopra-ticino", stored: "Castelletto Sopra Ticino", correct: "Castelletto sopra Ticino" },
  { id: 3179585, slug: "castello-molina-di-fiemme", stored: "Castello Molina di Fiemme", correct: "Castello-Molina di Fiemme" },
  { id: 3179382, slug: "castrignano-de-greci", stored: "Castrignano De' Greci", correct: "Castrignano de' Greci" },
  { id: 3179337, slug: "cava-de-tirreni", stored: "Cava Dè Tirreni", correct: "Cava de' Tirreni" },
  { id: 6535441, slug: "cavaglio-dagogna", stored: "Cavaglio D'Agogna", correct: "Cavaglio d'Agogna" },
  { id: 3179297, slug: "cavaria-con-premezzo", stored: "Cavaria Con Premezzo", correct: "Cavaria con Premezzo" },
  { id: 11238207, slug: "dimaro-folgarida", stored: "Dimaro-Folgarida", correct: "Dimaro Folgarida" },
  { id: 3176801, slug: "fontaneto-dagogna", stored: "Fontaneto D'Agogna", correct: "Fontaneto d'Agogna" },
  { id: 3176615, slug: "fragneto-labate", stored: "Fragneto L'Abate", correct: "Fragneto l'Abate" },
  { id: 6534922, slug: "jerago-con-orago", stored: "Jerago Con Orago", correct: "Jerago con Orago" },
  { id: 6534567, slug: "la-valle-wengen", stored: "La Valle - Wengen", correct: "La Valle/Wengen" },
  { id: 3174950, slug: "lecce-nei-marsi", stored: "Lecce Nei Marsi", correct: "Lecce nei Marsi" },
  { id: 3174186, slug: "male", stored: "Malè", correct: "Malé" },
  { id: 3173789, slug: "masi-torello", stored: "Masi-Torello", correct: "Masi Torello" },
  { id: 3173682, slug: "mazze", stored: "Mazze", correct: "Mazzè" },
  { id: 3172644, slug: "montorio-nei-frentani", stored: "Montorio Nei Frentani", correct: "Montorio nei Frentani" },
  { id: 3172577, slug: "morra-de-sanctis", stored: "Morra de Sanctis", correct: "Morra De Sanctis" },
  { id: 3172510, slug: "motta-de-conti", stored: "Motta Dè Conti", correct: "Motta de' Conti" },
  { id: 3166910, slug: "naz-sciaves-natz-schabs", stored: "Naz-Sciaves - Natz-Schabs", correct: "Naz-Sciaves/Natz-Schabs" },
  { id: 3172033, slug: "oltre-il-colle", stored: "Oltre Il Colle", correct: "Oltre il Colle" },
  { id: 6534239, slug: "pessano-con-bornago", stored: "Pessano Con Bornago", correct: "Pessano con Bornago" },
  { id: 3170487, slug: "poggio-a-caiano", stored: "Poggio A Caiano", correct: "Poggio a Caiano" },
  { id: 6534783, slug: "proves-proveis", stored: "Proves - Proveis", correct: "Proves/Proveis" },
  { id: 6534784, slug: "racines-ratschings", stored: "Racines - Ratschings", correct: "Racines/Ratschings" },
  { id: 6534785, slug: "rasun-anterselva-rasen-antholz", stored: "Rasun Anterselva - Rasen-Antholz", correct: "Rasun-Anterselva/Rasen-Antholz" },
  { id: 3169256, slug: "riva-presso-chieri", stored: "Riva Presso Chieri", correct: "Riva presso Chieri" },
  { id: 3169211, slug: "robecchetto-con-induno", stored: "Robecchetto Con Induno", correct: "Robecchetto con Induno" },
  { id: 6534295, slug: "rocca-de-baldi", stored: "Rocca De' Baldi", correct: "Rocca de' Baldi" },
  { id: 6534749, slug: "rodengo-saiano", stored: "Rodengo-Saiano", correct: "Rodengo Saiano" },
  { id: 6534787, slug: "rodengo-rodeneck", stored: "Rodengo - Rodeneck", correct: "Rodengo/Rodeneck" },
  { id: 3169004, slug: "ronco-alladige", stored: "Ronco All'Adige", correct: "Ronco all'Adige" },
  { id: 3168437, slug: "san-demetrio-ne-vestini", stored: "San Demetrio Ne' Vestini", correct: "San Demetrio ne' Vestini" },
  { id: 6534252, slug: "san-felice-a-cancello", stored: "San Felice A Cancello", correct: "San Felice a Cancello" },
  { id: 3168294, slug: "san-giorgio-la-molara", stored: "San Giorgio la Molara", correct: "San Giorgio La Molara" },
  { id: 6535150, slug: "san-giorgio-su-legnano", stored: "San Giorgio Su Legnano", correct: "San Giorgio su Legnano" },
  { id: 3168258, slug: "san-giovanni-a-piro", stored: "San Giovanni A Piro", correct: "San Giovanni a Piro" },
  { id: 3168027, slug: "san-martino-dallargine", stored: "San Martino Dall'Argine", correct: "San Martino dall'Argine" },
  { id: 3167989, slug: "san-maurizio-dopaglio", stored: "San Maurizio D'Opaglio", correct: "San Maurizio d'Opaglio" },
  { id: 3167963, slug: "san-michele-alladige", stored: "San Michele All'Adige", correct: "San Michele all'Adige" },
  { id: 2523242, slug: "san-vincenzo-la-costa", stored: "San Vincenzo la Costa", correct: "San Vincenzo La Costa" },
  { id: 2523237, slug: "san-vito-sullo-ionio", stored: "San Vito Sullo Ionio", correct: "San Vito sullo Ionio" },
  { id: 6534276, slug: "santagata-li-battiati", stored: "Sant'Agata Li Battiati", correct: "Sant'Agata li Battiati" },
  { id: 6534583, slug: "santalessio-con-vialone", stored: "Sant'Alessio Con Vialone", correct: "Sant'Alessio con Vialone" },
  { id: 6535294, slug: "santangelo-a-cupolo", stored: "Sant'Angelo A Cupolo", correct: "Sant'Angelo a Cupolo" },
  { id: 3167455, slug: "santangelo-a-fasanella", stored: "Sant'Angelo A Fasanella", correct: "Sant'Angelo a Fasanella" },
  { id: 3167453, slug: "santangelo-a-scala", stored: "Sant'Angelo A Scala", correct: "Sant'Angelo a Scala" },
  { id: 6535302, slug: "santangelo-allesca", stored: "Sant'Angelo All'Esca", correct: "Sant'Angelo all'Esca" },
  { id: 3167441, slug: "santangelo-le-fratte", stored: "Sant'Angelo le Fratte", correct: "Sant'Angelo Le Fratte" },
  { id: 12750023, slug: "santa-caterina-deste", stored: "Santa Caterina D'este", correct: "Santa Caterina d'Este" },
  { id: 3167562, slug: "santa-maria-a-vico", stored: "Santa Maria A Vico", correct: "Santa Maria a Vico" },
  { id: 6534269, slug: "santa-maria-la-carita", stored: "Santa Maria La Carità", correct: "Santa Maria la Carità" },
  { id: 6535868, slug: "scena-schenna", stored: "Scena - Schenna", correct: "Scena/Schenna" },
  { id: 2523004, slug: "staletti", stored: "Staletti", correct: "Stalettì" },
  { id: 3165436, slug: "torre-le-nocelle", stored: "Torre le Nocelle", correct: "Torre Le Nocelle" },
  { id: 3165356, slug: "toscolano-maderno", stored: "Toscolano Maderno", correct: "Toscolano-Maderno" },
  { id: 3165296, slug: "travedona-monate", stored: "Travedona Monate", correct: "Travedona-Monate" },
  { id: 3165240, slug: "trentola-ducenta", stored: "Trentola-Ducenta", correct: "Trentola Ducenta" },
  { id: 6534791, slug: "ultimo-ulten", stored: "Ultimo - Ulten", correct: "Ultimo/Ulten" },
  { id: 3165018, slug: "usmate-velate", stored: "Usmate-Velate", correct: "Usmate Velate" },
  { id: 3164965, slug: "vairano-patenora", stored: "Vairano-Patenora", correct: "Vairano Patenora" },
  { id: 6534793, slug: "valle-aurina-ahrntal", stored: "Valle Aurina - Ahrntal", correct: "Valle Aurina/Ahrntal" },
  { id: 6534794, slug: "valle-di-casies-gsies", stored: "Valle di Casies - Gsies", correct: "Valle di Casies/Gsies" },
  { id: 6534795, slug: "vandoies-vintl", stored: "Vandoies - Vintl", correct: "Vandoies/Vintl" },
  { id: 3164722, slug: "vaprio-dagogna", stored: "Vaprio D'Agogna", correct: "Vaprio d'Agogna" },
  { id: 3164712, slug: "varano-de-melegari", stored: "Varano De' Melegari", correct: "Varano de' Melegari" },
  { id: 6534950, slug: "veduggio-con-colzano", stored: "Veduggio Con Colzano", correct: "Veduggio con Colzano" },
  { id: 3164506, slug: "vertemate-con-minoprio", stored: "Vertemate Con Minoprio", correct: "Vertemate con Minoprio" },
  { id: 6534797, slug: "villandro-villanders", stored: "Villandro - Villanders", correct: "Villandro/Villanders" },
  { id: 6534626, slug: "vo", stored: "Vò", correct: "Vo'" },
];

// Their 80 GeoNames records, copied unaltered out of scripts/IT.txt on 09.10.2026.
const DUMP_LINES_ITALIA = [
  "6534925\tAlbese Con Cassano\tAlbese Con Cassano\t\t45.79488\t9.16364\tP\tPPLA3\tIT\t\t09\tCO\t013004\t\t4127\t\t394\tEurope/Rome\t2014-05-01",
  "2525752\tAlcara Li Fusi\tAlcara Li Fusi\tAlcara,Alcara Li Fusi,Alcara li Fusi\t38.02143\t14.70142\tP\tPPLA3\tIT\t\t15\tME\t083001\t\t1974\t400\t406\tEurope/Rome\t2014-04-13",
  "6534774\tBarbiano - Barbian\tBarbiano - Barbian\t\t46.60332\t11.52138\tP\tPPLA3\tIT\t\t17\tBZ\t021007\t\t1520\t\t784\tEurope/Rome\t2012-02-15",
  "3182289\tBastia umbra\tBastia umbra\t\t43.06425\t12.54612\tP\tPPLA3\tIT\t\t18\tPG\t054002\t\t17831\t\t195\tEurope/Rome\t2014-04-13",
  "3181945\tBoffalora Sopra Ticino\tBoffalora Sopra Ticino\tBoffalora,Boffalora Ticino,Boffalora sopra Ticino,ボッファローラ・ソプラ・ティチーノ\t45.46735\t8.83095\tP\tPPLA3\tIT\t\t09\tMI\t015026\t\t3992\t\t138\tEurope/Rome\t2014-05-01",
  "6534776\tBrennero - Brenner\tBrennero - Brenner\t\t46.93813\t11.44247\tP\tPPLA3\tIT\t\t17\tBZ\t021010\t\t2066\t\t1075\tEurope/Rome\t2012-02-15",
  "6534777\tCaines - Kuens\tCaines - Kuens\t\t46.70002\t11.16987\tP\tPPLA3\tIT\t\t17\tBZ\t021014\t\t318\t\t635\tEurope/Rome\t2012-02-15",
  "3180624\tCapriati A Volturno\tCapriati A Volturno\tCapriati a Volturno\t41.46801\t14.14602\tP\tPPLA3\tIT\t\t04\tCE\t061014\t\t1195\t\t283\tEurope/Rome\t2014-04-13",
  "6534417\tCasnate Con Bernate\tCasnate Con Bernate\t\t45.75628\t9.07264\tP\tPPLA3\tIT\t\t09\tCO\t013053\t\t4584\t\t333\tEurope/Rome\t2014-05-01",
  "2525110\tCassano All'Ionio\tCassano All'Ionio\tCassano Jonio,Cassano al Jonio,Cassano all'Ionio,Cassano all'Iónio\t39.78142\t16.32738\tP\tPPLA3\tIT\t\t03\tCS\t078029\t\t11560\t\t164\tEurope/Rome\t2025-10-21",
  "3179737\tCastelbello-Ciardes - Kastelbell-Tschars\tCastelbello-Ciardes - Kastelbell-Tschars\t\t46.62832\t10.90666\tP\tPPLA3\tIT\t\t17\tBZ\t021018\t\t2328\t\t570\tEurope/Rome\t2012-02-16",
  "3179629\tCastelletto Sopra Ticino\tCastelletto Sopra Ticino\tCastelletto,Castelletto Ticino,Castelletto sopra Ticino\t45.72002\t8.63362\tP\tPPLA3\tIT\t\t12\tNO\t003043\t\t9213\t\t209\tEurope/Rome\t2014-05-01",
  "3179585\tCastello Molina di Fiemme\tCastello Molina di Fiemme\tCastello,Castello di Fiemme,Castello di Fiemmo,Castello-Molina di Fiemme\t46.28241\t11.43348\tP\tPPLA3\tIT\t\t17\tTN\t022047\t\t1106\t1005\t970\tEurope/Rome\t2019-10-08",
  "3179382\tCastrignano De' Greci\tCastrignano De' Greci\tCastrignano de' Greci,Castrignano de'Greci\t40.17342\t18.29643\tP\tPPLA3\tIT\t\t13\tLE\t075018\t\t4070\t\t83\tEurope/Rome\t2014-05-10",
  "3179337\tCava Dè Tirreni\tCava De Tirreni\tCava,Cava de' Tirreni,Cava de'Tirreni,Cava dei Tirreni\t40.69954\t14.70773\tP\tPPLA3\tIT\t\t04\tSA\t065037\t\t53130\t\t212\tEurope/Rome\t2022-09-28",
  "6535441\tCavaglio D'Agogna\tCavaglio D'Agogna\t\t45.61317\t8.48613\tP\tPPLA3\tIT\t\t12\tNO\t003045\t\t1275\t\t245\tEurope/Rome\t2014-05-01",
  "3179297\tCavaria Con Premezzo\tCavaria Con Premezzo\tCavaria con Premezzo\t45.69247\t8.80299\tP\tPPLA3\tIT\t\t09\tVA\t012048\t\t5639\t\t271\tEurope/Rome\t2014-04-13",
  "11238207\tDimaro-Folgarida\tDimaro-Folgarida\t\t46.33176\t10.872\tP\tPPLA3\tIT\t\t17\tTN\t022233\t\t0\t\t822\tEurope/Rome\t2016-11-12",
  "3176801\tFontaneto D'Agogna\tFontaneto D'Agogna\tFontaneto d'Agogna\t45.64347\t8.47879\tP\tPPLA3\tIT\t\t12\tNO\t003066\t\t1204\t260\t265\tEurope/Rome\t2014-04-13",
  "3176615\tFragneto L'Abate\tFragneto L'Abate\tFragneto l'Abate\t41.2558\t14.78382\tP\tPPLA3\tIT\t\t04\tBN\t062033\t\t769\t\t475\tEurope/Rome\t2014-04-13",
  "6534922\tJerago Con Orago\tJerago Con Orago\t\t45.70467\t8.79593\tP\tPPLA3\tIT\t\t09\tVA\t012085\t\t4910\t\t320\tEurope/Rome\t2014-05-01",
  "6534567\tLa Valle - Wengen\tLa Valle - Wengen\t\t46.65763\t11.92399\tP\tPPLA3\tIT\t\t17\tBZ\t021117\t\t1232\t\t1347\tEurope/Rome\t2012-02-15",
  "3174950\tLecce Nei Marsi\tLecce Nei Marsi\tLecce dei Marse,Lecce nei Marsi\t41.93436\t13.6843\tP\tPPLA3\tIT\t\t01\tAQ\t066050\t\t1730\t\t738\tEurope/Rome\t2014-04-13",
  "3174186\tMalè\tMale\tMale,Maletum,Malè,Malé,mare,Мале,Մալե,マレ\t46.35356\t10.91246\tP\tPPLA3\tIT\t\t17\tTN\t022110\t\t1872\t738\t746\tEurope/Rome\t2018-06-19",
  "3173789\tMasi-Torello\tMasi-Torello\tMasi Torello\t44.79458\t11.80182\tP\tPPLA3\tIT\t\t05\tFE\t038012\t\t1303\t\t4\tEurope/Rome\t2014-05-04",
  "3173682\tMazze\tMazze\tMasse,Massè,Mazze,Mazzè,mattsue,マッツェ\t45.30025\t7.93272\tP\tPPLA3\tIT\t\t12\tTO\t001148\t\t1324\t\t266\tEurope/Rome\t2014-05-10",
  "3172644\tMontorio Nei Frentani\tMontorio Nei Frentani\tMontorio dei Frentani,Montorio nei Frentani\t41.75884\t14.93314\tP\tPPLA3\tIT\t\t11\tCB\t070047\t\t413\t\t647\tEurope/Rome\t2014-04-13",
  "3172577\tMorra de Sanctis\tMorra de Sanctis\tMorra De Sanctis\t40.92902\t15.24285\tP\tPPLA3\tIT\t\t04\tAV\t064063\t\t573\t\t835\tEurope/Rome\t2014-05-10",
  "3172510\tMotta Dè Conti\tMotta De Conti\t\t45.19356\t8.52094\tP\tPPLA3\tIT\t\t12\tVC\t002082\t\t774\t\t107\tEurope/Rome\t2014-05-10",
  "3166910\tNaz-Sciaves - Natz-Schabs\tNaz-Sciaves - Natz-Schabs\tNatz-Schabs,Naz-Sciaves,Schabs,natsu=shavuesu,ナツ＝シャーヴェス\t46.76883\t11.66558\tP\tPPLA3\tIT\t\t17\tBZ\t021057\t\t2430\t\t777\tEurope/Rome\t2012-02-18",
  "3172033\tOltre Il Colle\tOltre Il Colle\tOltre il Colle\t45.88949\t9.76925\tP\tPPLA3\tIT\t\t09\tBG\t016146\t\t503\t\t1073\tEurope/Rome\t2014-05-10",
  "6534239\tPessano Con Bornago\tPessano Con Bornago\t\t45.54937\t9.38145\tP\tPPLA3\tIT\t\t09\tMI\t015172\t\t8524\t\t148\tEurope/Rome\t2014-05-01",
  "3170487\tPoggio A Caiano\tPoggio A Caiano\tPoggio a Caiano,ポッジョ・ア・カイアーノ\t43.81378\t11.05186\tP\tPPLA3\tIT\t\t16\tPO\t100004\t\t7863\t\t42\tEurope/Rome\t2014-04-13",
  "6534783\tProves - Proveis\tProves - Proveis\t\t46.47661\t11.02247\tP\tPPLA3\tIT\t\t17\tBZ\t021069\t\t288\t\t1412\tEurope/Rome\t2012-02-15",
  "6534784\tRacines - Ratschings\tRacines - Ratschings\t\t46.88183\t11.37827\tP\tPPLA3\tIT\t\t17\tBZ\t021070\t\t4010\t\t975\tEurope/Rome\t2012-02-15",
  "6534785\tRasun Anterselva - Rasen-Antholz\tRasun Anterselva - Rasen-Antholz\tAntholz,Rasen-Antholz,Rasun Anterselva\t46.77853\t12.04729\tP\tPPLA3\tIT\t\t17\tBZ\t021071\t\t2700\t\t1019\tEurope/Rome\t2019-05-16",
  "3169256\tRiva Presso Chieri\tRiva Presso Chieri\tRiva,Riva di Chieri,Riva presso Chieri,リーヴァ・プレッソ・キエーリ\t44.98338\t7.87313\tP\tPPLA3\tIT\t\t12\tTO\t001215\t\t3272\t\t261\tEurope/Rome\t2014-04-13",
  "3169211\tRobecchetto Con Induno\tRobecchetto Con Induno\tRobecchetto con Induno,ロベッケット・コン・インドゥーノ\t45.52848\t8.77068\tP\tPPLA3\tIT\t\t09\tMI\t015183\t\t4634\t\t168\tEurope/Rome\t2014-04-13",
  "6534295\tRocca De' Baldi\tRocca De' Baldi\t\t44.42363\t7.76114\tP\tPPLA3\tIT\t\t12\tCN\t004189\t\t93\t\t414\tEurope/Rome\t2014-05-10",
  "6534749\tRodengo-Saiano\tRodengo-Saiano\t\t45.59958\t10.10717\tP\tPPLA3\tIT\t\t09\tBS\t017163\t\t7507\t\t180\tEurope/Rome\t2012-02-15",
  "6534787\tRodengo - Rodeneck\tRodengo - Rodeneck\t\t46.77953\t11.69048\tP\tPPLA3\tIT\t\t17\tBZ\t021075\t\t1157\t\t899\tEurope/Rome\t2012-02-15",
  "3169004\tRonco All'Adige\tRonco All'Adige\tRonco all'Adige\t45.33647\t11.23658\tP\tPPLA3\tIT\t\t20\tVR\t023064\t\t3360\t\t21\tEurope/Rome\t2014-04-13",
  "3168437\tSan Demetrio Ne' Vestini\tSan Demetrio Ne' Vestini\tSan Demetrio nei Vestini\t42.28963\t13.55519\tP\tPPLA3\tIT\t\t01\tAQ\t066087\t\t1728\t\t643\tEurope/Rome\t2014-05-10",
  "6534252\tSan Felice A Cancello\tSan Felice A Cancello\t\t41.01702\t14.48736\tP\tPPLA3\tIT\t\t04\tCE\t061075\t\t16571\t\t89\tEurope/Rome\t2015-07-20",
  "3168294\tSan Giorgio la Molara\tSan Giorgio la Molara\t\t41.27667\t14.93099\tP\tPPLA3\tIT\t\t04\tBN\t062059\t\t1199\t667\t643\tEurope/Rome\t2014-04-13",
  "6535150\tSan Giorgio Su Legnano\tSan Giorgio Su Legnano\t\t45.57377\t8.91374\tP\tPPLA3\tIT\t\t09\tMI\t015194\t\t6725\t\t199\tEurope/Rome\t2014-05-01",
  "3168258\tSan Giovanni A Piro\tSan Giovanni A Piro\tSan Giovanni a Piro\t40.0515\t15.4462\tP\tPPLA3\tIT\t\t04\tSA\t065119\t\t1897\t\t495\tEurope/Rome\t2014-04-13",
  "3168027\tSan Martino Dall'Argine\tSan Martino Dall'Argine\tSan Martino,San Martino dell'Argine\t45.09715\t10.51766\tP\tPPLA3\tIT\t\t09\tMN\t020059\t\t1595\t\t28\tEurope/Rome\t2014-04-13",
  "3167989\tSan Maurizio D'Opaglio\tSan Maurizio D'Opaglio\tSan Maurizio d'Opaglio\t45.77299\t8.39599\tP\tPPLA3\tIT\t\t12\tNO\t003133\t\t2663\t\t370\tEurope/Rome\t2014-04-13",
  "3167963\tSan Michele All'Adige\tSan Michele All'Adige\tSan Michele,San Michele all'Adige,サン・ミケーレ・アッラーディジェ\t46.18967\t11.13212\tP\tPPLA3\tIT\t\t17\tTN\t022167\t\t2808\t210\t202\tEurope/Rome\t2014-04-13",
  "2523242\tSan Vincenzo la Costa\tSan Vincenzo la Costa\tSan Vincenzo,San Vincenzo La Costa\t39.36544\t16.1511\tP\tPPLA3\tIT\t\t03\tCS\t078135\t\t684\t493\t477\tEurope/Rome\t2014-04-13",
  "2523237\tSan Vito Sullo Ionio\tSan Vito Sullo Ionio\tSan Vito,San Vito sul Ionio,San Vito sull'Jonio,San Vito sullo Ionio,San Vito sullo Iónio\t38.70749\t16.40862\tP\tPPLA3\tIT\t\t03\tCZ\t079122\t\t1619\t392\t392\tEurope/Rome\t2014-04-13",
  "6534276\tSant'Agata Li Battiati\tSant'Agata Li Battiati\t\t37.55745\t15.07999\tP\tPPLA3\tIT\t\t15\tCT\t087045\t\t9828\t\t314\tEurope/Rome\t2014-05-01",
  "6534583\tSant'Alessio Con Vialone\tSant'Alessio Con Vialone\t\t45.22237\t9.22605\tP\tPPLA3\tIT\t\t09\tPV\t018141\t\t570\t\t82\tEurope/Rome\t2014-05-10",
  "6535294\tSant'Angelo A Cupolo\tSant'Angelo A Cupolo\t\t41.06912\t14.80374\tP\tPPLA3\tIT\t\t04\tBN\t062071\t\t577\t\t472\tEurope/Rome\t2014-05-10",
  "3167455\tSant'Angelo A Fasanella\tSant'Angelo A Fasanella\tSant'Angelo Fasanella,Sant'Angelo a Fasanella\t40.45724\t15.34091\tP\tPPLA3\tIT\t\t04\tSA\t065128\t\t716\t\t494\tEurope/Rome\t2014-04-13",
  "3167453\tSant'Angelo A Scala\tSant'Angelo A Scala\tSant'Angelo a Scala\t40.97465\t14.74041\tP\tPPLA3\tIT\t\t04\tAV\t064091\t\t566\t\t590\tEurope/Rome\t2014-04-13",
  "6535302\tSant'Angelo All'Esca\tSant'Angelo All'Esca\t\t41.00662\t14.99305\tP\tPPLA3\tIT\t\t04\tAV\t064090\t\t721\t\t457\tEurope/Rome\t2014-05-01",
  "3167441\tSant'Angelo le Fratte\tSant'Angelo le Fratte\t\t40.5449\t15.56156\tP\tPPLA3\tIT\t\t02\tPZ\t076079\t\t796\t\t534\tEurope/Rome\t2014-04-13",
  "12750023\tSanta Caterina D'este\tSanta Caterina D'este\t\t45.19583\t11.62093\tP\tPPLA3\tIT\t\t20\tPD\t028108\t\t2340\t10\t10\tEurope/Rome\t2024-08-25",
  "3167562\tSanta Maria A Vico\tSanta Maria A Vico\tSanta Maria a Vico\t41.02611\t14.46515\tP\tPPLA3\tIT\t\t04\tCE\t061082\t\t14095\t\t75\tEurope/Rome\t2014-04-13",
  "6534269\tSanta Maria La Carità\tSanta Maria La Carita\t\t40.71611\t14.50984\tP\tPPLA3\tIT\t\t04\tNA\t063090\t\t11210\t\t30\tEurope/Rome\t2014-05-01",
  "6535868\tScena - Schenna\tScena - Schenna\t\t46.69012\t11.18627\tP\tPPLA3\tIT\t\t17\tBZ\t021087\t\t2677\t\t574\tEurope/Rome\t2012-02-15",
  "2523004\tStaletti\tStaletti\tStaletti,Stalettì\t38.76428\t16.53932\tP\tPPLA3\tIT\t\t03\tCZ\t079143\t\t1776\t382\t377\tEurope/Rome\t2014-04-13",
  "3165436\tTorre le Nocelle\tTorre le Nocelle\tTorre Le Nocelle\t41.02312\t14.90934\tP\tPPLA3\tIT\t\t04\tAV\t064110\t\t511\t\t429\tEurope/Rome\t2014-05-10",
  "3165356\tToscolano Maderno\tToscolano Maderno\tToscolano Maderno,Toscolano-Maderno\t45.63977\t10.6076\tP\tPPLA3\tIT\t\t09\tBS\t017187\t\t7025\t86\t87\tEurope/Rome\t2014-04-13",
  "3165296\tTravedona Monate\tTravedona Monate\t\t45.80427\t8.67143\tP\tPPLA3\tIT\t\t09\tVA\t012128\t\t3222\t273\t272\tEurope/Rome\t2019-04-13",
  "3165240\tTrentola-Ducenta\tTrentola-Ducenta\tTrentola-Ducenta,Tréntola-Ducenta\t40.97517\t14.1749\tP\tPPLA3\tIT\t\t04\tCE\t061094\t\t17056\t42\t46\tEurope/Rome\t2014-04-13",
  "6534791\tUltimo - Ulten\tUltimo - Ulten\tUlten,Ultimo\t46.54832\t11.00417\tP\tPPLA3\tIT\t\t17\tBZ\t021104\t\t3006\t\t1118\tEurope/Rome\t2016-11-14",
  "3165018\tUsmate-Velate\tUsmate-Velate\tUsmate,Usmate Velate,ウズマーテ・ヴェラーテ\t45.64798\t9.36245\tP\tPPLA3\tIT\t\t09\tMB\t108044\t\t9059\t\t221\tEurope/Rome\t2014-05-01",
  "3164965\tVairano-Patenora\tVairano-Patenora\tVairano Patenora\t41.33702\t14.13112\tP\tPPLA3\tIT\t\t04\tCE\t061095\t\t2963\t\t140\tEurope/Rome\t2014-05-10",
  "6534793\tValle Aurina - Ahrntal\tValle Aurina - Ahrntal\t\t46.99623\t11.97988\tP\tPPLA3\tIT\t\t17\tBZ\t021108\t\t5517\t\t1062\tEurope/Rome\t2012-02-15",
  "6534794\tValle di Casies - Gsies\tValle di Casies - Gsies\tGsieser Tal\t46.76833\t12.17939\tP\tPPLA3\tIT\t\t17\tBZ\t021109\t\t2098\t\t1206\tEurope/Rome\t2016-03-07",
  "6534795\tVandoies - Vintl\tVandoies - Vintl\t\t46.81513\t11.72068\tP\tPPLA3\tIT\t\t17\tBZ\t021110\t\t3108\t\t758\tEurope/Rome\t2012-02-18",
  "3164722\tVaprio D'Agogna\tVaprio D'Agogna\tVaprio d'Agogna\t45.60322\t8.55402\tP\tPPLA3\tIT\t\t12\tNO\t003153\t\t901\t\t234\tEurope/Rome\t2014-04-13",
  "3164712\tVarano De' Melegari\tVarano De' Melegari\tVarano de' Melegari,Varano de'Melegari\t44.68806\t10.01148\tP\tPPLA3\tIT\t\t05\tPR\t034045\t\t1408\t\t205\tEurope/Rome\t2014-05-10",
  "6534950\tVeduggio Con Colzano\tVeduggio Con Colzano\t\t45.73388\t9.27024\tP\tPPLA3\tIT\t\t09\tMB\t108047\t\t4314\t\t299\tEurope/Rome\t2014-05-01",
  "3164506\tVertemate Con Minoprio\tVertemate Con Minoprio\tVertemate Minoprio,Vertemate con Minoprio\t45.72518\t9.073\tP\tPPLA3\tIT\t\t09\tCO\t013242\t\t3897\t\t325\tEurope/Rome\t2014-04-13",
  "6534797\tVillandro - Villanders\tVillandro - Villanders\t\t46.63082\t11.53708\tP\tPPLA3\tIT\t\t17\tBZ\t021114\t\t1830\t\t903\tEurope/Rome\t2012-02-15",
  "6534626\tVò\tVo\tVo'\t45.32829\t11.6415\tP\tPPLA3\tIT\t\t20\tPD\t028105\t\t1298\t19\t22\tEurope/Rome\t2014-01-16",
];

/**
 * The two of the 82 that are NOT corrected, pinned as a DECISION rather than left as a gap.
 *
 * Both are the mirror image of the rest: the stored name carries an accent ISTAT does not have
 * (the register reads "Donori" and "Comelico Superiore"). Correcting them would REMOVE a mark,
 * and that is exactly the edit the "keeps a mark or a hyphen" test below exists to reject — a
 * correction and the ASCII-flattening regression would be indistinguishable. 2524831 is also
 * split in the secondary sources (it.wikipedia Donòri, de.wikipedia Donorì), so the curated
 * table is not where it gets settled. If either is ever decided, this list is what has to move.
 */
const NOT_CORRECTED = [
  { id: 2524831, stored: "Donorì", istat: "Donori" },
  { id: 3218897, stored: "Comèlico Superiore", istat: "Comelico Superiore" },
];

/**
 * Lift the loader's real row builder out of load-geonames-db.mjs and run it in isolation.
 *
 * The same technique slug-parity.test.ts uses, and for the same reason: the script runs `main()`
 * at import and opens a Postgres pool, so it cannot be imported. Everything placeLine() closes
 * over is supplied here; the one thing NOT stubbed is the name path — `fixPlaceName` is the real
 * import, so if the wiring is ever removed from the loader this stops producing corrected names.
 */
function loaderPlaceLine(): (f: string[]) => string | null {
  // Normalised to LF first: the scripts in this repo are CRLF and the patterns below anchor on
  // line ends (see the mixed-line-ending note in .gitattributes territory — matching \n against
  // a CRLF file silently finds nothing).
  const src = readFileSync(resolve(process.cwd(), "scripts/load-geonames-db.mjs"), "utf8").replace(/\r\n/g, "\n");
  const grab = (re: RegExp, what: string): string => {
    const m = src.match(re);
    if (!m) throw new Error(`load-geonames-db.mjs: ${what} not found`);
    return m[0];
  };
  const body = [
    grab(/const KEEP_FCODE = new Set\(\[[^\]]*\]\);/, "KEEP_FCODE"),
    grab(/const TRANSLITERATE = \[[\s\S]*?\n\];/, "TRANSLITERATE"),
    grab(/function slugify\(s\) \{[\s\S]*?\n\}/, "slugify"),
    grab(/const esc = \(v\) =>[\s\S]*?;\n/, "esc"),
    grab(/const num = \(v\) =>[\s\S]*?;\n/, "num"),
    grab(/\n {2}function placeLine\(f\) \{[\s\S]*?\n {2}\}\n/, "placeLine"),
    "return placeLine;",
  ].join("\n");
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  return new Function(
    "fixPlaceName", "nameFixesApplied", "seenId", "regionSlug", "ALIAS_MIN_POP", "collectAliases",
    `let placeCount = 0;\n${body}`,
  )(
    fixPlaceName, new Set<string>(), new Set<string>(), new Map<string, string>(), 50000,
    () => undefined,
  ) as (f: string[]) => string | null;
}

/** COPY column order, from PLACES_COLS: id, name, ascii_name, slug, … */
const COL = { id: 0, name: 1, asciiName: 2, slug: 3 };

describe("curated place-name fixes", () => {
  it("is a well-formed table", () => {
    expect(PLACE_NAME_FIXES.length).toBeGreaterThan(0);
    const ids = PLACE_NAME_FIXES.map((f) => f.id);
    expect(new Set(ids).size, "duplicate GeoNames id in the table").toBe(ids.length);
    for (const f of PLACE_NAME_FIXES) {
      expect(Number.isInteger(f.id) && f.id > 0, `${f.id}: not a GeoNames id`).toBe(true);
      expect(f.cc, `${f.id}: no country`).toMatch(/^[A-Z]{2}$/);
      expect(f.stored.trim(), `${f.id}: empty stored spelling`).not.toBe("");
      expect(f.name.trim(), `${f.id}: empty correction`).not.toBe("");
      // A stray space would slug away silently and show up in the <title> as a gap.
      expect(f.name, `${f.id}: correction is not trimmed`).toBe(f.name.trim());
      // A fix that changes nothing is a stale entry, not a fix.
      expect(f.name, `${f.id}: correction equals the stored spelling`).not.toBe(f.stored);
      // Every entry has to name its evidence inside the dump — an ADM row or alternateNames.
      expect(f.via, `${f.id}: no source for the correction`).toMatch(/^(adm:\d+|alt)$/);
    }
  });

  // THE URL INVARIANT. The pages are indexed; a correction that slugifies differently is a
  // rename, and a rename needs a redirect map (see fix-atomic-letter-slugs.mjs). Checked against
  // the APP's slugify — the one that builds and resolves /weather/<country>/<slug> — not the
  // loader's copy, so the two cannot drift past this test together.
  it("never moves a slug", () => {
    for (const f of PLACE_NAME_FIXES) {
      expect(slugify(f.name), `${f.id} "${f.stored}" -> "${f.name}" moves the URL`).toBe(slugify(f.stored));
    }
  });

  it("covers the 80 Italian commune names outside the Aosta Valley, spelled exactly", () => {
    expect(ITALIA.length).toBe(80);
    for (const want of ITALIA) {
      const fix = PLACE_NAME_FIXES.find((f) => f.id === want.id);
      expect(fix, `${want.id} (${want.correct}) missing from the table`).toBeDefined();
      expect(fix!.stored, `${want.id}: wrong stored guard`).toBe(want.stored);
      expect(fix!.name, `${want.id}: wrong correction`).toBe(want.correct);
      expect(fix!.cc).toBe("IT");
      // Both spellings have to produce the URL the store already serves.
      expect(slugify(want.stored), `${want.id}: stored slug`).toBe(want.slug);
      expect(slugify(want.correct), `${want.id}: corrected slug`).toBe(want.slug);
    }
  });

  // Every entry is backed by the commune's OWN administrative record, named in `via`. Nothing
  // in this table may rest on a name-similarity match.
  it("names an administrative record for all 80", () => {
    for (const want of ITALIA) {
      const fix = PLACE_NAME_FIXES.find((f) => f.id === want.id)!;
      expect(fix.via, `${want.id}: ${fix.via} is not an ADM record`).toMatch(/^adm:\d+$/);
    }
  });

  // THE EXCLUSIONS ARE A DECISION, not an oversight — see NOT_CORRECTED. If someone adds one
  // of these later it has to be deliberate enough to delete this test first.
  it("leaves the two accent-removals out", () => {
    for (const no of NOT_CORRECTED) {
      expect(
        PLACE_NAME_FIXES.find((f) => f.id === no.id),
        `${no.id} "${no.stored}" -> "${no.istat}" removes a mark and must stay out of the table`,
      ).toBeUndefined();
    }
  });
  it("covers Valle d'Aosta's twelve commune names, spelled exactly", () => {
    for (const want of AOSTA) {
      const fix = PLACE_NAME_FIXES.find((f) => f.id === want.id);
      expect(fix, `${want.id} (${want.correct}) missing from the table`).toBeDefined();
      expect(fix!.stored).toBe(want.stored);
      expect(fix!.name).toBe(want.correct);
      expect(fix!.cc).toBe("IT");
      // And the URL the store already serves is the one both spellings produce.
      expect(slugify(want.stored)).toBe(want.slug);
      expect(slugify(want.correct)).toBe(want.slug);
    }
  });

  // The marks are the whole point. If someone "simplifies" an entry back to its ASCII form the
  // table would still be well-formed and still slug-neutral — this is what notices.
  it("keeps a mark or a hyphen that the stored spelling lacks", () => {
    for (const f of PLACE_NAME_FIXES) {
      const bare = (s: string) => s.normalize("NFD").replace(/\p{Mn}/gu, "");
      const differsInMarks = bare(f.name) !== f.name || bare(f.name) !== bare(f.stored);
      const differsInJoining = f.name.replace(/[-\s]/g, "") === f.stored.replace(/[-\s]/g, "")
        && f.name !== f.stored;
      expect(differsInMarks || differsInJoining, `${f.id}: "${f.name}" is no better spelled than "${f.stored}"`).toBe(true);
    }
  });
});

describe("fixPlaceName", () => {
  it("corrects a known record", () => {
    expect(fixPlaceName(3178905, "Chatillon")).toBe("Châtillon");
    expect(fixPlaceName("3178905", "Chatillon")).toBe("Châtillon");
  });

  it("leaves every other place alone", () => {
    expect(fixPlaceName(3182997, "Aosta")).toBe("Aosta");
    expect(fixPlaceName(2950159, "Berlin")).toBe("Berlin");
  });

  // The guard. If GeoNames corrects a record itself — or replaces the name with something else
  // entirely — the curated entry must stand down rather than write over fresher data.
  it("stands down when the dump no longer carries the spelling it was written against", () => {
    expect(fixPlaceName(3178905, "Châtillon")).toBe("Châtillon");
    expect(fixPlaceName(3178905, "Châtillon-sur-Doire")).toBe("Châtillon-sur-Doire");
  });

  it("reports which entries fired and which went unused", () => {
    const applied = new Set<string>();
    fixPlaceName(3178905, "Chatillon", applied);
    expect(applied.has("3178905")).toBe(true);
    const unused = unusedPlaceNameFixes(applied);
    expect(unused.map((f) => f.id)).not.toContain(3178905);
    expect(unused.length).toBe(PLACE_NAME_FIXES.length - 1);
  });
});

describe("the row the loader writes into places", () => {
  const placeLine = loaderPlaceLine();

  it.each([
    ["Valle d'Aosta's twelve", DUMP_LINES, AOSTA],
    ["the 80 outside it", DUMP_LINES_ITALIA, ITALIA],
  ])("carries the corrected name and the unchanged slug, for %s", (_what, dumpLines, wanted) => {
    expect(dumpLines.length).toBe(wanted.length);
    for (const line of dumpLines) {
      const f = line.split("\t");
      const want = wanted.find((a) => a.id === Number(f[COL.id]));
      expect(want, `dump line ${f[0]} is not one of the expected records`).toBeDefined();
      // The dump really does ship the wrong spelling — otherwise this test proves nothing.
      expect(f[1], `${want!.id}: the fixture no longer shows the defect`).toBe(want!.stored);

      const row = placeLine(f);
      expect(row, `${want!.id}: loader skipped the row`).not.toBeNull();
      const cols = row!.replace(/\n$/, "").split("\t");
      expect(cols[COL.name], `${want!.id}: wrong name written`).toBe(want!.correct);
      expect(cols[COL.slug], `${want!.id}: the URL moved`).toBe(want!.slug);
      // ascii_name is GeoNames' own fold and is NOT ours to invent — it stays as shipped.
      expect(cols[COL.asciiName]).toBe(f[COL.asciiName]);
    }
  });

  it("writes an untouched name for a place with no fix", () => {
    // Fénis, from the same region and the same dump: GeoNames spells it correctly already.
    const line = "8949085\tFénis\tFenis\t\t45.7\t7.5\tP\tPPLA3\tIT\t\t19\tAO\t007027\t\t1667\t\t550\tEurope/Rome\t2014-05-01";
    const cols = placeLine(line.split("\t"))!.replace(/\n$/, "").split("\t");
    expect(cols[COL.name]).toBe("Fénis");
    expect(cols[COL.slug]).toBe("fenis");
  });
});

describe("both writers of places.name apply the table", () => {
  // Complements the row test above: that one proves the loader's path, this one proves no OTHER
  // path into places.name was left reading the dump's raw column.
  it.each(["scripts/load-geonames-db.mjs", "scripts/topup-geonames-db.mjs"])("%s", (rel) => {
    const src = readFileSync(resolve(process.cwd(), rel), "utf8");
    expect(src, `${rel}: does not import the fix table`).toContain("place-name-fixes.mjs");
    expect(src, `${rel}: still reads the raw name column`).not.toMatch(/const name = f\[1\]/);
    expect(src, `${rel}: name no longer comes from fixPlaceName`).toMatch(/const name = fixPlaceName\(/);
  });
});
