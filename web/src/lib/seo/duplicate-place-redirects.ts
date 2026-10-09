/**
 * DOPPELTE ORTSSEITEN — eine Adresse je Ort.
 *
 * Gemessen am 22.09.2026 gegen die Produktions-Ortsdatenbank und die Live-Sitemap (27.034
 * Stadt-URLs): 132 Paare, bei denen BEIDE Seiten in der Sitemap standen, beide auf sich selbst
 * kanonisierten und beide `index` waren — /weather/germany/bernau neben
 * /weather/germany/bernau-bei-berlin, /weather/france/paris-13-gobelins neben
 * /weather/france/paris-13e-arrondissement, /weather/australia/sydney neben
 * /weather/australia/sydney-central-business-district. Fuer Google und Bing sind das zwei Seiten
 * mit demselben Wetter und fast demselben Text: Duplikate, die sich gegenseitig das Ranking nehmen.
 *
 * WARUM DAS BESTEHENDE WERKZEUG SIE NICHT FING. scripts/shadow-duplicate-twins.mjs paart nur
 * GLEICHE Namen innerhalb von 2 km, und nur, wenn eine Seite keine Einwohner hat. Hier sind die
 * Namen verschieden (GeoNames und OSM schreiben denselben Ort anders, oder einer traegt einen
 * Zusatz wie "-bei-berlin", "-subdistrict", "-city-centre"), und beide Datensaetze haben Einwohner.
 *
 * WIE ES WIRKT. Jeder Eintrag ist "<Landslug>/<Doppelslug>" → bleibender Slug, dieselbe Form wie
 * generated/slug-redirects.ts, und er laeuft durch dieselbe Stelle (slug-redirect-path.ts →
 * canonical-path.ts):
 *   • der Proxy antwortet 301 — fuer die /weather-Seite, jede Ansicht (/hourly, /14-days …),
 *     jede Fachseite und alle Sprachpraefixe, weil er das Paar aus Land und Ort sucht;
 *   • die Sitemap laesst die Doppelseite weg (sitemap-gate.ts, dieselbe Pruefung);
 *   • cityPath() baut interne Links gleich auf das Ziel, damit kein Link ueber eine Umleitung geht.
 *
 * VON HAND GEPFLEGT, NICHT GENERIERT. generated/slug-redirects.ts wird bei jedem Lauf von
 * gen-slug-redirects.mjs aus der Tabelle `slug_redirect` neu geschrieben — ein Eintrag dort ginge
 * beim naechsten Lauf verloren. Jedes Paar hier wurde einzeln geprueft: derselbe Ort, nicht nur
 * ein aehnlicher Name. BEWUSST NICHT aufgenommen: echte Nachbarorte (Ulm / Neu-Ulm), Stadtteile
 * mit eigenem Charakter (Harlem / East Harlem), nummerierte Bezirke (Budapest XI / XII) und die
 * Moskauer Bezirke, deren gleiche Einwohnerzahl ein Platzhalter ist (30.000 / 50.000), kein
 * Dublettenmerkmal.
 *
 * WELCHE SEITE BLEIBT. Der gebraeuchliche Name (Herford, nicht "Herford Stadt"; Kallakurichi,
 * nicht "Kallakkurichchi"), bei Marseille die Arrondissement-Form ("Marseille 13e
 * Arrondissement", danach wird gesucht), bei Paris die Form mit Viertelnamen, die auch die
 * Arrondissements 1-9 und 14-20 tragen. Kein Ziel ist selbst eine Doppelseite — eine Kette waere
 * ein zweiter 301 (siehe duplicate-place-redirects.test.ts).
 */
export const DUPLICATE_PLACE_REDIRECTS: ReadonlyMap<string, string> = new Map<string, string>([
  // ── Ein Arrondissement unter zwei Namensschemata
  ["france/marseille-01", "marseille-1er-arrondissement"],
  ["france/marseille-02", "marseille-2e-arrondissement"],
  ["france/marseille-03", "marseille-3e-arrondissement"],
  ["france/marseille-04", "marseille-4e-arrondissement"],
  ["france/marseille-05", "marseille-5e-arrondissement"],
  ["france/marseille-06", "marseille-6e-arrondissement"],
  ["france/marseille-07", "marseille-7e-arrondissement"],
  ["france/marseille-08", "marseille-8e-arrondissement"],
  ["france/marseille-09", "marseille-9e-arrondissement"],
  ["france/marseille-10", "marseille-10e-arrondissement"],
  ["france/marseille-11", "marseille-11e-arrondissement"],
  ["france/marseille-12", "marseille-12e-arrondissement"],
  ["france/marseille-13", "marseille-13e-arrondissement"],
  ["france/marseille-14", "marseille-14e-arrondissement"],
  ["france/marseille-15", "marseille-15e-arrondissement"],
  ["france/paris-10e-arrondissement", "paris-10-entrepot"],
  ["france/paris-11e-arrondissement", "paris-11-popincourt"],
  ["france/paris-12e-arrondissement", "paris-12-reuilly"],
  ["france/paris-13e-arrondissement", "paris-13-gobelins"],
  // ── Ein Ort, zwei Datensaetze (GeoNames + OSM, Schreibvariante, Namenszusatz)
  ["albania/fier-cifci", "fier"],
  ["australia/saint-albans", "st-albans"],
  ["belgium/blauwput", "kessel-lo"],
  ["belgium/helchteren", "houthalen"],
  ["canada/mt-pleasant", "mount-pleasant"],
  ["chile/san-vicente", "san-vicente-de-tagua-tagua"],
  ["china/shajing-town", "shajing"],
  ["costa-rica/san-vicente", "san-vicente-de-moravia"],
  ["egypt/al-ayn-as-sukhnah", "ain-sukhna"],
  ["egypt/al-qahirah-al-jadidah", "new-cairo"],
  ["ethiopia/gimja-bet-maryam", "ginja-bet"],
  ["france/cergy", "cergy-pontoise"],
  ["gambia/bakau-new-town", "bakau"],
  ["germany/berlin-kopenick", "kopenick"],
  ["germany/bernau-bei-berlin", "bernau"],
  ["germany/eisleben-lutherstadt", "lutherstadt-eisleben"],
  ["germany/herford-stadt", "herford"],
  ["germany/hoyerswerda-wojerecy", "hoyerswerda"],
  ["germany/lahr-schwarzwald", "lahr"],
  ["germany/schwandorf-in-bayern", "schwandorf"],
  ["germany/senftenberg-zly-komorow", "senftenberg"],
  ["germany/stuttgart-feuerbach", "feuerbach"],
  ["germany/weilheim-in-oberbayern", "weilheim"],
  ["hong-kong/choi-wan-estate-i-ii", "choi-wan"],
  ["hong-kong/kowloon-city", "kowloon"],
  ["hong-kong/mei-foo-sun-chuen", "mei-foo"],
  ["hong-kong/sha-tin-wai", "sha-tin"],
  ["hong-kong/south-horizons-estate", "south-horizons"],
  ["hong-kong/whampoa-garden", "whampoa"],
  ["hong-kong/yuen-long-san-hui", "yuen-long"],
  ["hungary/naphegy", "budapest"],
  ["india/alengad", "alangad"],
  ["india/bakhtiyarpur", "bakhtiarpur"],
  ["india/banmankhi-bazar", "banmankhi"],
  ["india/bar-bigha", "barbigha"],
  ["india/baruni", "barauni"],
  ["india/duliajan-oil-town", "duliajan"],
  ["india/ettumanur", "ettumanoor"],
  ["india/gadag", "gadag-betageri"],
  ["india/kallakkurichchi", "kallakurichi"],
  ["india/kanigiri-u", "kanigiri"],
  ["india/kot-kapura", "kotkapura"],
  ["india/kundla", "savarkundla"],
  ["india/laungowal", "longowal"],
  ["india/muvattupula", "muvattupuzha"],
  ["india/pimpri", "pimpri-chinchwad"],
  ["india/ponnuru", "ponnur"],
  ["india/rabkavi", "rabkavi-banhatti"],
  ["india/turaiyur", "thuraiyur"],
  ["india/vriddhachalam", "virudhachalam"],
  ["indonesia/amlapura-city", "amlapura"],
  ["iran/nasim-shahr", "nasimshahr"],
  ["iraq/simele", "sumayl"],
  ["israel/yehud", "yehud-monosson"],
  ["japan/himimachi", "himi"],
  ["japan/nanto-shi", "nanto"],
  ["japan/sasayama", "tamba-sasayama"],
  ["libya/az-zawiyah", "zawiya"],
  ["malaysia/bandar-labuan", "labuan"],
  ["mexico/cadereyta", "cadereyta-jimenez"],
  ["mexico/cholula", "san-andres-cholula"],
  ["myanmar-burma/set-ka-lay", "kyimyindine"],
  ["myanmar-burma/thanhlyin", "thanlyin"],
  ["netherlands/zuidoost", "amsterdam-zuidoost"],
  ["new-zealand/massey-east", "massey"],
  ["north-korea/unggi", "sonbong"],
  ["pakistan/malakwal-city", "malakwal"],
  ["philippines/mandaluyong-city", "mandaluyong"],
  ["russia/dzerzhinskiy", "dzerzhinsky"],
  ["russia/gorod-shebekino", "shebekino"],
  ["russia/gorod-solnetchnogorsk", "solnechnogorsk"],
  ["russia/kisilevsk", "kiselevsk"],
  ["senegal/jaxaay-parcelle-niakoul-rap", "niakoul-rab"],
  ["singapore/serangoon-new-town", "serangoon"],
  ["singapore/tampines-estate", "tampines"],
  ["singapore/tampines-new-town", "tampines"],
  ["singapore/ulu-bedok", "bedok-new-town"],
  ["spain/barajas-de-madrid", "barajas"],
  ["spain/barri-de-les-corts", "les-corts"],
  ["spain/barri-de-sant-andreu", "sant-andreu"],
  ["spain/la-vila-de-gracia", "gracia"],
  ["spain/leixample", "eixample"],
  ["spain/primer-ensanche-lehen-zabalgunea", "primer-ensanche"],
  ["spain/san-vicente-de-barakaldo", "barakaldo"],
  ["spain/segundo-ensanche-bigarren-zabalgunea", "segundo-ensanche"],
  ["switzerland/zurich-kreis-9-altstetten", "zurich-kreis-9"],
  ["taiwan/chang-hua", "changhua"],
  ["thailand/bang-kho-laem-subdistrict", "bang-kho-laem"],
  ["thailand/bang-sue-subdistrict", "bang-sue"],
  ["thailand/chatuchak-subdistrict", "chatuchak"],
  ["thailand/khwaeng-bang-khae", "bang-khae"],
  ["thailand/prachin-buri-town", "prachin-buri"],
  ["united-kingdom/londonderry-county-borough", "derry"],
  ["united-kingdom/meikle-earnock", "hamilton"],
  ["united-states/city-of-milford-balance", "milford"],
  ["united-states/greater-northdale", "northdale"],
  ["united-states/metairie-terrace", "metairie"],
  ["united-states/suitland-silver-hill", "suitland"],
  // ── Eigener Datensatz fuer die Innenstadt, unter 2 km vom Stadtpunkt: dasselbe Wetter
  ["australia/melbourne-city-centre", "melbourne"],
  ["australia/sydney-central-business-district", "sydney"],
  ["canada/chilliwack-downtown", "chilliwack"],
  ["canada/coquitlam-town-centre", "coquitlam"],
  ["canada/downtown-halifax", "halifax"],
  ["canada/victoria-downtown", "victoria"],
  ["china/shenzhen-city-centre", "shenzhen"],
  ["czechia/brno-stred", "brno"],
  ["germany/hamburg-mitte", "hamburg"],
  ["germany/witten-mitte", "witten"],
  ["hong-kong/hong-kong-island", "hong-kong"],
  ["hong-kong/kowloon-city-centre", "kowloon"],
  ["hungary/buda", "budapest"],
  ["hungary/budapest-i-kerulet", "budapest"],
  ["spain/madrid-centro", "madrid"],
  ["thailand/bangkok-riverside", "bangkok"],
  ["united-states/framingham-center", "framingham"],
]);
