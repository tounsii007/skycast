// De Nederlandse plaats-URL's zoals de PRODUCTIE-SITEMAP ze op 07.10.2026 aanbood.
//
// WAAROM DIT BESTAND BESTAAT. De volledigheid van nl-city-facts werd tot 07.10.2026 gemeten
// tegen `lib/outlook-cities` — de in de repo meegeleverde top-200-per-land, die voor Nederland
// bij 18.553 inwoners ophoudt. Dat is NIET wat aan Google wordt aangeboden. De sitemap voert
// 229 `/weather/netherlands/<slug>`-URL's, de tabel had er 174, en 48 indexeerbare pagina's
// bleven daardoor buiten beeld terwijl de bewaker groen stond. Een groene bewaker die de
// verkeerde grondverzameling meet, meet niets.
//
// HOE JE DEZE LIJST VERVERST (de sitemap is de autoriteit, niet deze momentopname):
//
//     for i in 0 1 2 3 4 5 6; do
//       curl -s -H 'Cookie: wv_ok=1' "https://weathervio.com/sitemaps/cities-$i.xml"
//     done | grep -o 'weather/netherlands/[a-z0-9-]*<'
//
// Controleer per deel dat `</urlset>` erin staat: een afgebroken deel ziet er precies uit als
// een kleinere sitemap, en dan lijkt een gat een bevinding.
//
// WAT DEZE MOMENTOPNAME WEL EN NIET KAN. Zij kan alleen in ÉÉN richting verouderen: plaatsen
// die NA deze datum aan de sitemap zijn toegevoegd, mist zij. Dat is het kleinere kwaad
// vergeleken met helemaal niet op volledigheid toetsen. Plaatsen die eruit verdwijnen vallen
// wel op, want dan houdt de tabel een sleutel over.
//
// LET OP: twaalf sleutels in nl-city-facts komen hier NIET in voor — katwijk-aan-zee,
// hoogezand, raalte, brummen, elst, leerdam, oegstgeest, tegelen, tubbergen, geertruidenberg,
// hendrik-ido-ambacht en berkel-en-rodenrijs. Ze zijn niet dood: op 07.10.2026 antwoordden
// katwijk-aan-zee, hoogezand en raalte alle drie met HTTP 200, `robots=index` en de juiste h1.
// Die pagina's zijn dus indexeerbaar en worden alleen niet aan Google aangeboden. Dat is een
// gat in de SITEMAP en niet in deze laag, en het raakt vrijwel zeker meer dan deze twaalf.
export const NL_SITEMAP_SLUGS: readonly string[] = [
  "aa-en-hunze",
  "aalsmeer",
  "achtkarspelen",
  "alkmaar",
  "almelo",
  "almere-stad",
  "alphen-aan-den-rijn",
  "amersfoort",
  "amstelveen",
  "amsterdam",
  "amsterdam-zuidoost",
  "apeldoorn",
  "arnhem",
  "assen",
  "assendelft",
  "baarn",
  "barendrecht",
  "barneveld",
  "beekdaelen",
  "bergen",
  "bergen-op-zoom",
  "berkelland",
  "best",
  "beuningen",
  "beverwijk",
  "bilthoven",
  "borger-odoorn",
  "borne",
  "borssele",
  "boxtel",
  "breda",
  "bronckhorst",
  "brunssum",
  "bussum",
  "capelle-aan-den-ijssel",
  "castricum",
  "centrum",
  "coevorden",
  "culemborg",
  "dalfsen",
  "de-fryske-marren",
  "de-meern",
  "de-wolden",
  "delft",
  "delfzijl",
  "den-helder",
  "deurne",
  "deventer",
  "diemen",
  "dinkelland",
  "doetinchem",
  "dongen",
  "dordrecht",
  "drachten",
  "dronten",
  "duiven",
  "echt-susteren",
  "ede",
  "eijsden-margraten",
  "eindhoven",
  "elburg",
  "emmeloord",
  "emmen",
  "enschede",
  "epe",
  "geldermalsen",
  "geldrop",
  "geleen",
  "gemert-bakel",
  "goes",
  "goirle",
  "gorinchem",
  "gouda",
  "groningen",
  "groot-ijsselmonde",
  "haaksbergen",
  "haarlem",
  "hardenberg",
  "harderwijk",
  "heemskerk",
  "heemstede",
  "heerenveen",
  "heerhugowaard",
  "heerlen",
  "heiloo",
  "hellevoetsluis",
  "helmond",
  "hengelo",
  "het-hogeland",
  "hilversum",
  "hoensbroek",
  "hof-van-twente",
  "hoofddorp",
  "hoogeveen",
  "hoogvliet",
  "hoorn",
  "horst-aan-de-maas",
  "huizen",
  "ijmuiden",
  "ijsselstein",
  "kampen",
  "kerkrade",
  "krimpen-aan-den-ijssel",
  "leeuwarden",
  "leiden",
  "leiderdorp",
  "leidsche-rijn",
  "lelystad",
  "leudal",
  "leusden",
  "lingewaard",
  "lisse",
  "lochem",
  "loon-op-zand",
  "losser",
  "maarssen",
  "maasgouw",
  "maassluis",
  "maastricht",
  "maastricht-oost",
  "maastricht-west",
  "medemblik",
  "meppel",
  "middelburg",
  "midden-drenthe",
  "midden-groningen",
  "montferland",
  "nieuw-vennep",
  "nieuw-west",
  "nieuwegein",
  "nijkerk",
  "nijmegen",
  "nijverdal",
  "noord",
  "noordenveld",
  "noordoostpolder",
  "noordwijk-binnen",
  "nuenen",
  "nunspeet",
  "oisterwijk",
  "oldambt",
  "oldebroek",
  "oldenzaal",
  "ommoord",
  "oost",
  "oost-gelre",
  "oosterhout",
  "ooststellingwerf",
  "opsterland",
  "oss",
  "oud-beijerland",
  "oude-ijsselstreek",
  "overbetuwe",
  "papendrecht",
  "peel-en-maas",
  "purmerend",
  "putten",
  "renkum",
  "ridderkerk",
  "rijssen",
  "rijssen-holten",
  "rijswijk",
  "roermond",
  "roosendaal",
  "rotterdam",
  "s-hertogenbosch",
  "scheveningen",
  "schiedam",
  "schijndel",
  "sittard",
  "sittard-geleen",
  "sliedrecht",
  "smallingerland",
  "sneek",
  "soest",
  "spijkenisse",
  "stadskanaal",
  "steenbergen",
  "steenwijkerland",
  "terneuzen",
  "the-hague",
  "tiel",
  "tilburg",
  "twenterand",
  "tynaarlo",
  "tytsjerksteradiel",
  "uden",
  "uithoorn",
  "urk",
  "utrecht",
  "valkenswaard",
  "veendam",
  "veenendaal",
  "veghel",
  "velsen-zuid",
  "venlo",
  "venray",
  "vlaardingen",
  "vlissingen",
  "volendam",
  "voorburg",
  "voorschoten",
  "voorst",
  "vught",
  "waalwijk",
  "waddinxveen",
  "wageningen",
  "wassenaar",
  "weert",
  "west",
  "westerkwartier",
  "westerwolde",
  "weststellingwerf",
  "wierden",
  "wijchen",
  "winterswijk",
  "woerden",
  "ypenburg",
  "zaandam",
  "zaanstad",
  "zaltbommel",
  "zeist",
  "zevenaar",
  "zoetermeer",
  "zuid",
  "zutphen",
  "zwartewaterland",
  "zwijndrecht",
  "zwolle",
];

// ── DIE ORTE, DIE NUR DIE VERWALTUNGSSITZ-AUSNAHME OEFFNET ───────────────────────────────
//
// `cityIndexRobots` laesst einen Ort durch bei `pop >= PRIMARY_CITY_MIN_POP` (20.000) ODER
// einem Sitz-featureCode. Die Sitemap bewirbt dagegen nach EINWOHNERZAHL. Darum gibt es Orte
// mit `robots=index`, die in keiner der beiden Listen oben stehen — und am 07.10.2026 habe ich
// daraus faelschlich geschlossen, unterhalb der Schranke sei alles noindex. Fuenfzehn
// Stichproben stimmten, der Schluss war zu weit: sie trugen zufaellig alle keinen Sitz-Code.
//
// AN DER QUELLE GEMESSEN (download.geonames.org/export/dump/NL.zip, dieselbe Quelle, aus der
// scripts/load-geonames-db.mjs die Produktion laedt): 22.953 niederlaendische Zeilen, davon
// 28 mit Sitz-Code — 1 PPLC, 11 PPLA, 15 PPLA2, 1 PPLG, und KEIN EINZIGES PPLA3. Spanien hat
// davon 5.935, weil GeoNames dort jeden Gemeindehauptort so codiert. Die Ausnahme oeffnet hier
// also 28 Orte und nicht Tausende, und acht davon lagen unter der Schranke: wolvega, joure,
// dokkum, heeze, grou, sellingen, schiermonnikoog, son-en-breugel. Alle acht am 08.10.2026
// live geprueft: 200, `index`, 572-580 KB, richtiger h1.
//
// NACHZIEHEN: den Landesabzug neu laden und auf Spalte 8 (featureCode) filtern. Ein neuer
// Sitz-Code heisst eine neue indexierbare Seite.
//
// `s-gravenhage` steht hier als `the-hague`, weil der Ortsspeicher Den Haag so fuehrt.
export const NL_SEAT_SLUGS: readonly string[] = [
  "amsterdam",  // PPLC
  "arnhem",  // PPLA
  "assen",  // PPLA
  "bergen",  // PPLA2
  "borne",  // PPLA2
  "dokkum",  // PPLA2
  "drachten",  // PPLA2
  "groningen",  // PPLA
  "grou",  // PPLA2
  "haarlem",  // PPLA
  "heemskerk",  // PPLA2
  "heeze",  // PPLA2
  "heiloo",  // PPLA2
  "hengelo",  // PPLA2
  "joure",  // PPLA2
  "leeuwarden",  // PPLA
  "lelystad",  // PPLA
  "maastricht",  // PPLA
  "middelburg",  // PPLA
  "s-hertogenbosch",  // PPLA
  "schiermonnikoog",  // PPLA2
  "sellingen",  // PPLA2
  "son-en-breugel",  // PPLA2
  "the-hague",  // PPLG
  "utrecht",  // PPLA
  "venlo",  // PPLA2
  "wolvega",  // PPLA2
  "zwolle",  // PPLA
];
