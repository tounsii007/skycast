// Curated exonyms for FIRST-LEVEL administrative regions (admin1), used by the city
// breadcrumb ("Startseite / Deutschland / Bavaria / München") and the region hubs.
//
// WHY. The place store carries the ENGLISH admin1 name, so a German page read
// "Deutschland / Bavaria / München" and an Austrian city sat under "Styria". Countries and
// cities already localize (Intl.DisplayNames + place-i18n), but Intl ships no subdivision
// data, so regions were the one level of the hierarchy that stayed English everywhere.
//
// SHAPE mirrors the MENA rows already in place-i18n (REGION_EXONYMS), into whose lookup
// these are merged: one row per region keyed by language code, with `en` as the
// lookup key (matched case-insensitively). A language with no entry falls back to `en`, so
// a partially filled row is safe — this table is deliberately NOT exhaustive.
//
// COVERAGE. German is authored for every row (the primary market, and the case this was
// reported from); other languages are filled in only where the form is certain. The long
// tail of the world's ~3,800 admin1 regions keeps its English name until a row is added
// here. Extend by appending rows — no other code change is needed.
export const EU_REGION_EXONYMS: Record<string, string>[] = [
  // ── Germany ───────────────────────────────────────────────────────────────
  { en: "Baden-Württemberg", de: "Baden-Württemberg", fr: "Bade-Wurtemberg", es: "Baden-Wurtemberg", it: "Baden-Württemberg", nl: "Baden-Württemberg", pl: "Badenia-Wirtembergia" },
  { en: "Bavaria", de: "Bayern", fr: "Bavière", es: "Baviera", it: "Baviera", pt: "Baviera", nl: "Beieren", pl: "Bawaria", cs: "Bavorsko", da: "Bayern", sv: "Bayern" },
  { en: "Berlin", de: "Berlin", fr: "Berlin", es: "Berlín", it: "Berlino", pt: "Berlim", nl: "Berlijn", pl: "Berlin" },
  { en: "Brandenburg", de: "Brandenburg", fr: "Brandebourg", es: "Brandeburgo", it: "Brandeburgo", nl: "Brandenburg", pl: "Brandenburgia" },
  { en: "Bremen", de: "Bremen", fr: "Brême", es: "Bremen", it: "Brema", nl: "Bremen", pl: "Brema" },
  { en: "Hamburg", de: "Hamburg", fr: "Hambourg", es: "Hamburgo", it: "Amburgo", pt: "Hamburgo", nl: "Hamburg", pl: "Hamburg" },
  { en: "Hesse", de: "Hessen", fr: "Hesse", es: "Hesse", it: "Assia", nl: "Hessen", pl: "Hesja" },
  { en: "Lower Saxony", de: "Niedersachsen", fr: "Basse-Saxe", es: "Baja Sajonia", it: "Bassa Sassonia", nl: "Nedersaksen", pl: "Dolna Saksonia" },
  { en: "Mecklenburg-Vorpommern", de: "Mecklenburg-Vorpommern", fr: "Mecklembourg-Poméranie-Occidentale", es: "Mecklemburgo-Pomerania Occidental", it: "Meclemburgo-Pomerania Anteriore", nl: "Mecklenburg-Voor-Pommeren", pl: "Meklemburgia-Pomorze Przednie" },
  { en: "North Rhine-Westphalia", de: "Nordrhein-Westfalen", fr: "Rhénanie-du-Nord-Westphalie", es: "Renania del Norte-Westfalia", it: "Renania Settentrionale-Vestfalia", nl: "Noordrijn-Westfalen", pl: "Nadrenia Północna-Westfalia" },
  { en: "Rhineland-Palatinate", de: "Rheinland-Pfalz", fr: "Rhénanie-Palatinat", es: "Renania-Palatinado", it: "Renania-Palatinato", nl: "Rijnland-Palts", pl: "Nadrenia-Palatynat" },
  { en: "Saarland", de: "Saarland", fr: "Sarre", es: "Sarre", it: "Saarland", nl: "Saarland", pl: "Saara" },
  { en: "Saxony", de: "Sachsen", fr: "Saxe", es: "Sajonia", it: "Sassonia", nl: "Saksen", pl: "Saksonia" },
  { en: "Saxony-Anhalt", de: "Sachsen-Anhalt", fr: "Saxe-Anhalt", es: "Sajonia-Anhalt", it: "Sassonia-Anhalt", nl: "Saksen-Anhalt", pl: "Saksonia-Anhalt" },
  { en: "Schleswig-Holstein", de: "Schleswig-Holstein", fr: "Schleswig-Holstein", es: "Schleswig-Holstein", it: "Schleswig-Holstein", nl: "Sleeswijk-Holstein", pl: "Szlezwik-Holsztyn", da: "Slesvig-Holsten" },
  { en: "Thuringia", de: "Thüringen", fr: "Thuringe", es: "Turingia", it: "Turingia", nl: "Thüringen", pl: "Turyngia" },
  // ── Austria ───────────────────────────────────────────────────────────────
  { en: "Burgenland", de: "Burgenland", fr: "Burgenland", es: "Burgenland", it: "Burgenland" },
  { en: "Carinthia", de: "Kärnten", fr: "Carinthie", es: "Carintia", it: "Carinzia", nl: "Karinthië", pl: "Karyntia" },
  { en: "Lower Austria", de: "Niederösterreich", fr: "Basse-Autriche", es: "Baja Austria", it: "Bassa Austria", nl: "Neder-Oostenrijk", pl: "Dolna Austria" },
  { en: "Upper Austria", de: "Oberösterreich", fr: "Haute-Autriche", es: "Alta Austria", it: "Alta Austria", nl: "Opper-Oostenrijk", pl: "Górna Austria" },
  { en: "Salzburg", de: "Salzburg", fr: "Salzbourg", es: "Salzburgo", it: "Salisburgo", nl: "Salzburg", pl: "Salzburg" },
  { en: "Styria", de: "Steiermark", fr: "Styrie", es: "Estiria", it: "Stiria", nl: "Stiermarken", pl: "Styria" },
  { en: "Tyrol", de: "Tirol", fr: "Tyrol", es: "Tirol", it: "Tirolo", nl: "Tirol", pl: "Tyrol" },
  { en: "Vorarlberg", de: "Vorarlberg", fr: "Vorarlberg", es: "Vorarlberg", it: "Vorarlberg" },
  { en: "Vienna", de: "Wien", fr: "Vienne", es: "Viena", it: "Vienna", pt: "Viena", nl: "Wenen", pl: "Wiedeń" },
  // ── Switzerland ───────────────────────────────────────────────────────────
  { en: "Zurich", de: "Zürich", fr: "Zurich", es: "Zúrich", it: "Zurigo", nl: "Zürich", pl: "Zurych" },
  { en: "Bern", de: "Bern", fr: "Berne", es: "Berna", it: "Berna", nl: "Bern" },
  { en: "Lucerne", de: "Luzern", fr: "Lucerne", es: "Lucerna", it: "Lucerna", nl: "Luzern" },
  { en: "Geneva", de: "Genf", fr: "Genève", es: "Ginebra", it: "Ginevra", nl: "Genève", pl: "Genewa" },
  { en: "Ticino", de: "Tessin", fr: "Tessin", es: "Tesino", it: "Ticino", nl: "Ticino" },
  { en: "Grisons", de: "Graubünden", fr: "Grisons", es: "Grisones", it: "Grigioni", nl: "Graubünden" },
  { en: "Valais", de: "Wallis", fr: "Valais", es: "Valais", it: "Vallese", nl: "Wallis" },
  { en: "Vaud", de: "Waadt", fr: "Vaud", es: "Vaud", it: "Vaud", nl: "Vaud" },
  { en: "Basel-City", de: "Basel-Stadt", fr: "Bâle-Ville", es: "Basilea-Ciudad", it: "Basilea Città" },
  { en: "Basel-Landschaft", de: "Basel-Landschaft", fr: "Bâle-Campagne", es: "Basilea-Campiña", it: "Basilea Campagna" },
  { en: "St. Gallen", de: "St. Gallen", fr: "Saint-Gall", es: "San Galo", it: "San Gallo" },
  { en: "Fribourg", de: "Freiburg", fr: "Fribourg", es: "Friburgo", it: "Friburgo" },
  { en: "Aargau", de: "Aargau", fr: "Argovie", es: "Argovia", it: "Argovia" },
  { en: "Thurgau", de: "Thurgau", fr: "Thurgovie", es: "Turgovia", it: "Turgovia" },
  // ── Italy ─────────────────────────────────────────────────────────────────
  { en: "Lombardy", de: "Lombardei", fr: "Lombardie", es: "Lombardía", it: "Lombardia", pt: "Lombardia", nl: "Lombardije", pl: "Lombardia" },
  { en: "Tuscany", de: "Toskana", fr: "Toscane", es: "Toscana", it: "Toscana", pt: "Toscana", nl: "Toscane", pl: "Toskania" },
  { en: "Piedmont", de: "Piemont", fr: "Piémont", es: "Piamonte", it: "Piemonte", nl: "Piëmont", pl: "Piemont" },
  { en: "Veneto", de: "Venetien", fr: "Vénétie", es: "Véneto", it: "Veneto", nl: "Veneto", pl: "Wenecja Euganejska" },
  { en: "Sicily", de: "Sizilien", fr: "Sicile", es: "Sicilia", it: "Sicilia", pt: "Sicília", nl: "Sicilië", pl: "Sycylia" },
  { en: "Apulia", de: "Apulien", fr: "Pouilles", es: "Apulia", it: "Puglia", nl: "Apulië", pl: "Apulia" },
  { en: "Campania", de: "Kampanien", fr: "Campanie", es: "Campania", it: "Campania", nl: "Campanië", pl: "Kampania" },
  { en: "Lazio", de: "Latium", fr: "Latium", es: "Lacio", it: "Lazio", nl: "Lazio", pl: "Lacjum" },
  { en: "Liguria", de: "Ligurien", fr: "Ligurie", es: "Liguria", it: "Liguria", nl: "Ligurië", pl: "Liguria" },
  { en: "Emilia-Romagna", de: "Emilia-Romagna", fr: "Émilie-Romagne", es: "Emilia-Romaña", it: "Emilia-Romagna", nl: "Emilia-Romagna" },
  { en: "Calabria", de: "Kalabrien", fr: "Calabre", es: "Calabria", it: "Calabria", nl: "Calabrië", pl: "Kalabria" },
  { en: "Trentino-South Tyrol", de: "Trentino-Südtirol", fr: "Trentin-Haut-Adige", es: "Trentino-Alto Adigio", it: "Trentino-Alto Adige", nl: "Trentino-Zuid-Tirol" },
  { en: "Umbria", de: "Umbrien", fr: "Ombrie", es: "Umbría", it: "Umbria", nl: "Umbrië", pl: "Umbria" },
  // ── Spain ─────────────────────────────────────────────────────────────────
  { en: "Andalusia", de: "Andalusien", fr: "Andalousie", es: "Andalucía", it: "Andalusia", pt: "Andaluzia", nl: "Andalusië", pl: "Andaluzja" },
  { en: "Catalonia", de: "Katalonien", fr: "Catalogne", es: "Cataluña", it: "Catalogna", pt: "Catalunha", nl: "Catalonië", pl: "Katalonia" },
  { en: "Basque Country", de: "Baskenland", fr: "Pays basque", es: "País Vasco", it: "Paesi Baschi", nl: "Baskenland", pl: "Kraj Basków" },
  { en: "Galicia", de: "Galicien", fr: "Galice", es: "Galicia", it: "Galizia", nl: "Galicië", pl: "Galicja" },
  { en: "Castile and León", de: "Kastilien und León", fr: "Castille-et-León", es: "Castilla y León", it: "Castiglia e León", nl: "Castilië en León" },
  { en: "Castilla-La Mancha", de: "Kastilien-La Mancha", fr: "Castille-La Manche", es: "Castilla-La Mancha", it: "Castiglia-La Mancia", nl: "Castilië-La Mancha" },
  { en: "Valencian Community", de: "Valencianische Gemeinschaft", fr: "Communauté valencienne", es: "Comunidad Valenciana", it: "Comunità Valenciana", nl: "Valencia" },
  { en: "Balearic Islands", de: "Balearen", fr: "Îles Baléares", es: "Islas Baleares", it: "Isole Baleari", pt: "Ilhas Baleares", nl: "Balearen", pl: "Baleary" },
  { en: "Canary Islands", de: "Kanarische Inseln", fr: "Îles Canaries", es: "Islas Canarias", it: "Isole Canarie", pt: "Ilhas Canárias", nl: "Canarische Eilanden", pl: "Wyspy Kanaryjskie" },
  { en: "Navarre", de: "Navarra", fr: "Navarre", es: "Navarra", it: "Navarra", nl: "Navarra" },
  { en: "Aragon", de: "Aragonien", fr: "Aragon", es: "Aragón", it: "Aragona", nl: "Aragón", pl: "Aragonia" },
  { en: "Asturias", de: "Asturien", fr: "Asturies", es: "Asturias", it: "Asturie", nl: "Asturië", pl: "Asturia" },
  { en: "Extremadura", de: "Extremadura", fr: "Estrémadure", es: "Extremadura", it: "Estremadura", nl: "Extremadura" },
  { en: "Region of Murcia", de: "Region Murcia", fr: "Région de Murcie", es: "Región de Murcia", it: "Regione di Murcia", nl: "Regio Murcia" },
  { en: "Cantabria", de: "Kantabrien", fr: "Cantabrie", es: "Cantabria", it: "Cantabria", nl: "Cantabrië" },
  { en: "Community of Madrid", de: "Autonome Gemeinschaft Madrid", fr: "Communauté de Madrid", es: "Comunidad de Madrid", it: "Comunità di Madrid", nl: "Gemeenschap Madrid" },
  // ── France ────────────────────────────────────────────────────────────────
  { en: "Provence-Alpes-Côte d'Azur", de: "Provence-Alpes-Côte d'Azur", fr: "Provence-Alpes-Côte d'Azur", es: "Provenza-Alpes-Costa Azul", it: "Provenza-Alpi-Costa Azzurra" },
  { en: "Auvergne-Rhône-Alpes", de: "Auvergne-Rhône-Alpes", fr: "Auvergne-Rhône-Alpes", es: "Auvernia-Ródano-Alpes", it: "Alvernia-Rodano-Alpi" },
  { en: "Rhône-Alpes", de: "Rhône-Alpes", fr: "Rhône-Alpes", es: "Ródano-Alpes", it: "Rodano-Alpi" },
  { en: "Nouvelle-Aquitaine", de: "Nouvelle-Aquitaine", fr: "Nouvelle-Aquitaine", es: "Nueva Aquitania", it: "Nuova Aquitania" },
  { en: "Occitanie", de: "Okzitanien", fr: "Occitanie", es: "Occitania", it: "Occitania", nl: "Occitanie" },
  { en: "Brittany", de: "Bretagne", fr: "Bretagne", es: "Bretaña", it: "Bretagna", nl: "Bretagne", pl: "Bretania" },
  { en: "Normandy", de: "Normandie", fr: "Normandie", es: "Normandía", it: "Normandia", nl: "Normandië", pl: "Normandia" },
  { en: "Grand Est", de: "Grand Est", fr: "Grand Est", es: "Gran Este", it: "Grande Est" },
  { en: "Hauts-de-France", de: "Hauts-de-France", fr: "Hauts-de-France", es: "Alta Francia", it: "Alta Francia" },
  { en: "Pays de la Loire", de: "Pays de la Loire", fr: "Pays de la Loire", es: "País del Loira", it: "Paesi della Loira" },
  { en: "Centre-Val de Loire", de: "Centre-Val de Loire", fr: "Centre-Val de Loire", es: "Centro-Valle del Loira", it: "Centro-Valle della Loira" },
  { en: "Burgundy", de: "Burgund", fr: "Bourgogne", es: "Borgoña", it: "Borgogna", nl: "Bourgogne", pl: "Burgundia" },
  // ── Netherlands / Belgium ────────────────────────────────────────────────
  { en: "North Holland", de: "Nordholland", fr: "Hollande-Septentrionale", es: "Holanda Septentrional", it: "Olanda Settentrionale", nl: "Noord-Holland" },
  { en: "South Holland", de: "Südholland", fr: "Hollande-Méridionale", es: "Holanda Meridional", it: "Olanda Meridionale", nl: "Zuid-Holland" },
  { en: "North Brabant", de: "Nordbrabant", fr: "Brabant-Septentrional", es: "Brabante Septentrional", it: "Brabante Settentrionale", nl: "Noord-Brabant" },
  { en: "Gelderland", de: "Gelderland", fr: "Gueldre", es: "Güeldres", it: "Gheldria", nl: "Gelderland" },
  { en: "Friesland", de: "Friesland", fr: "Frise", es: "Frisia", it: "Frisia", nl: "Friesland" },
  { en: "Flanders", de: "Flandern", fr: "Flandre", es: "Flandes", it: "Fiandre", nl: "Vlaanderen", pl: "Flandria" },
  { en: "Wallonia", de: "Wallonien", fr: "Wallonie", es: "Valonia", it: "Vallonia", nl: "Wallonië" },
  // ── Poland / Czechia ─────────────────────────────────────────────────────
  { en: "Lesser Poland", de: "Kleinpolen", fr: "Petite-Pologne", es: "Pequeña Polonia", it: "Piccola Polonia", nl: "Klein-Polen", pl: "Małopolska" },
  { en: "Greater Poland", de: "Großpolen", fr: "Grande-Pologne", es: "Gran Polonia", it: "Grande Polonia", nl: "Groot-Polen", pl: "Wielkopolska" },
  { en: "Masovia", de: "Masowien", fr: "Mazovie", es: "Mazovia", it: "Masovia", nl: "Mazovië", pl: "Mazowsze" },
  { en: "Silesia", de: "Schlesien", fr: "Silésie", es: "Silesia", it: "Slesia", nl: "Silezië", pl: "Śląsk" },
  { en: "Lower Silesia", de: "Niederschlesien", fr: "Basse-Silésie", es: "Baja Silesia", it: "Bassa Slesia", nl: "Neder-Silezië", pl: "Dolny Śląsk" },
  { en: "Pomerania", de: "Pommern", fr: "Poméranie", es: "Pomerania", it: "Pomerania", nl: "Pommeren", pl: "Pomorze" },
  { en: "Bohemia", de: "Böhmen", fr: "Bohême", es: "Bohemia", it: "Boemia", nl: "Bohemen", pl: "Czechy" },
  { en: "Moravia", de: "Mähren", fr: "Moravie", es: "Moravia", it: "Moravia", nl: "Moravië", pl: "Morawy" },
  // ── United Kingdom ───────────────────────────────────────────────────────
  { en: "England", de: "England", fr: "Angleterre", es: "Inglaterra", it: "Inghilterra", pt: "Inglaterra", nl: "Engeland", pl: "Anglia" },
  { en: "Scotland", de: "Schottland", fr: "Écosse", es: "Escocia", it: "Scozia", pt: "Escócia", nl: "Schotland", pl: "Szkocja" },
  { en: "Wales", de: "Wales", fr: "Pays de Galles", es: "Gales", it: "Galles", pt: "País de Gales", nl: "Wales", pl: "Walia" },
  { en: "Northern Ireland", de: "Nordirland", fr: "Irlande du Nord", es: "Irlanda del Norte", it: "Irlanda del Nord", nl: "Noord-Ierland", pl: "Irlandia Północna" },
  // ── United States (only where the localized form actually differs) ───────
  { en: "California", de: "Kalifornien", fr: "Californie", es: "California", it: "California", nl: "Californië", pl: "Kalifornia" },
  { en: "New Mexico", de: "New Mexico", fr: "Nouveau-Mexique", es: "Nuevo México", it: "Nuovo Messico", nl: "New Mexico" },
  { en: "New York", de: "New York", fr: "New York", es: "Nueva York", it: "New York", pt: "Nova Iorque", nl: "New York" },
  { en: "Pennsylvania", de: "Pennsylvania", fr: "Pennsylvanie", es: "Pensilvania", it: "Pennsylvania", nl: "Pennsylvania" },
  { en: "Hawaii", de: "Hawaii", fr: "Hawaï", es: "Hawái", it: "Hawaii", nl: "Hawaï" },
  { en: "Louisiana", de: "Louisiana", fr: "Louisiane", es: "Luisiana", it: "Louisiana", nl: "Louisiana" },
  { en: "North Carolina", de: "North Carolina", fr: "Caroline du Nord", es: "Carolina del Norte", it: "Carolina del Nord", nl: "North Carolina" },
  { en: "South Carolina", de: "South Carolina", fr: "Caroline du Sud", es: "Carolina del Sur", it: "Carolina del Sud", nl: "South Carolina" },
  { en: "North Dakota", de: "North Dakota", fr: "Dakota du Nord", es: "Dakota del Norte", it: "Dakota del Nord", nl: "North Dakota" },
  { en: "South Dakota", de: "South Dakota", fr: "Dakota du Sud", es: "Dakota del Sur", it: "Dakota del Sud", nl: "South Dakota" },
  { en: "West Virginia", de: "West Virginia", fr: "Virginie-Occidentale", es: "Virginia Occidental", it: "Virginia Occidentale", nl: "West Virginia" },
  { en: "Virginia", de: "Virginia", fr: "Virginie", es: "Virginia", it: "Virginia", nl: "Virginia" },
];
