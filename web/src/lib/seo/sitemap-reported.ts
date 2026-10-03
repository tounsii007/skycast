/**
 * ── EINZELMELDUNGEN DER SUCHKONSOLEN: die Seiten, die keine gedeckelte Liste traegt ───────────
 *
 * Jede Kategorie in sitemap-source.ts ist eine REGEL mit einem Deckel — die 4.000 groessten
 * Staedte, Varianten ab 500.000 Einwohnern, 25.000 Stadtseiten. Das ist richtig und gemessen
 * (Crawl-Budget: Googlebot holt ~1.300 Seiten am Tag), und es hat eine Eigenschaft, die man
 * nicht wegargumentieren kann: ein Deckel schneidet immer genau an einer Stelle ab, und was
 * knapp darunter liegt, ist deshalb nicht wertlos.
 *
 * Diese Datei ist die Gegenliste: EINZELNE URLs, die Bing namentlich vermisst, die live
 * nachgeprueft sind und die keine Regel heraufsetzen, um aufgenommen zu werden. Sie ist
 * ausdruecklich von Hand gefuehrt, und das ist der Punkt — die Alternative waere, fuer zwei
 * gemeldete Seiten eine Zahl zu verdoppeln und damit zehntausende ungemeldete mitzunehmen.
 *
 * ── Woher die Liste kommt (03.10.2026) ───────────────────────────────────────────────────────
 *
 * Bing Webmaster Tools, zwei Regeln des SEO-Berichts, vollstaendig abgerufen (die Konsole zeigt
 * UND exportiert hoechstens 50 Zeilen je Regel — eine Meldung ist eine Stichprobe, keine
 * Fehlerliste):
 *
 *   ruleId=106  „Important pages missing in sitemaps"      83 Seiten, 50 einsehbar
 *   ruleId=105  „Some important pages weren't submitted via IndexNow"   18 Seiten
 *
 * Jede der 68 Zeilen gegen den LIVE-Bestand geprueft — alle 62 Chunks geholt, 141.521 <loc>
 * und 1.367.325 <xhtml:link>-Alternates ausgewertet:
 *
 *   ruleId=106:  43 standen laengst als <loc> drin · 4 nur als Alternate · 3 fehlten wirklich
 *   ruleId=105:  12 standen als <loc> drin · 1 nur als Alternate · 5 fehlten wirklich
 *
 * Die 55 bereits eingereichten sind kein Befund, sondern Bings Scan-Alter (vgl. den 27.09.:
 * damals waren 14 von 50 schon drin). Was bleibt, sind die 8 unten plus die 4 Alternates, die
 * Bing nicht als eingereicht zaehlt — zusammen genau die 12 URLs dieser Datei.
 *
 * Alle 12 am 03.10.2026 mit bingbot-UA abgerufen: HTTP 200, self-canonical, kein `noindex`.
 * Keine Leiche, kein Umzug, keine erfundene URL.
 *
 * ── Was die SEITEN an hreflang fuehren (gemessen, nicht angenommen) ──────────────────────────
 *
 * 10 der 12 tragen den vollen Cluster aus 35 Eintraegen, self-referenziert, mit genau den
 * Sprachen, um die es geht (es, uk, fr, ja). /climate/lae und /climate/caguas tragen x-default
 * + en und sonst nichts — sie liegen unter LOCALIZED_SECONDARY_MIN_POP, ihre Zwillinge sind
 * noindex. Die Sitemap gibt fuer diese zwei dieselben zwei Alternates aus (gegengeprueft im
 * lokalen Render): Datei und Seite bleiben einig.
 *
 * EINE Asymmetrie bleibt bewusst stehen: /weather/cyprus/protaras bekommt in der Sitemap KEINE
 * Alternates, waehrend die Seite 35 fuehrt. Der Cluster der primaeren Stadtseiten haengt an
 * `cachedLocalizable` (die obersten TOP_CITY_LOCALIZED = 10.000 Staedte), und Protaras liegt
 * weit dahinter. Die Zeile dort einzutragen waere ein Einzeiler — gemacht wird es NICHT: ein
 * Eintrag ohne Alternates BEHAUPTET nichts ueber Sprachen (die Seite bleibt die Quelle), ein
 * Eintrag MIT 34 Alternates behauptet 34 indexierbare Zwillinge eines Ortes mit 4.000
 * Einwohnern — und ob die es sind, ist nicht gemessen. Bings Anliegen (die URL einreichen) ist
 * ohne sie erfuellt. Die allgemeine Frage, ob /weather-Seiten unter der 10.000er-Grenze ihren
 * eigenen Cluster in die Sitemap tragen sollten, ist eine systematische und gehoert nicht an
 * diese sechs Zeilen.
 *
 * ── Die zweite Haelfte von Regel 105: IndexNow ───────────────────────────────────────────────
 *
 * deploy/indexnow-push.py meldet die <loc>-URLs der Sitemap-Chunks in einer Rangfolge der
 * Kategorien; ungenannte Kategorien kommen erst danach. `reported-missing` steht dort deshalb
 * an ERSTER Stelle — bei 10.000 Meldungen am Tag gegen ~141.000 URLs im Bestand haette die
 * Datei am Ende der Liste Wochen gewartet, und zwar ausgerechnet fuer die Zeilen, die Bing
 * namentlich als „nicht eingereicht" fuehrt.
 */

/**
 * /climate/<ort> — unterhalb von `editorialCities` (den 4.000 groessten Staedten).
 *
 * Lae (~76k, Rang ~8.000) und Caguas (~78k, Puerto Rico) liegen beide darunter. Die Zahl von
 * 2.000 auf 4.000 zu heben hat am 27.09. Townsville erfasst und ~6.000 URLs plus ~16.000
 * lokalisierte gekostet; der naechste Schritt auf 10.000 waeren ~24.000 plus ~64.000 — fuer
 * diese zwei Zeilen. Sie gehen stattdessen namentlich in die `climate`-Kategorie: dieselbe
 * Datei, dieselbe Monats-Frische, kein verschobener Deckel.
 */
export const REPORTED_CLIMATE: readonly string[] = [
  "/climate/lae", // Bing 106 + (Townsville-Zwilling vom 27.09., damals bewusst ausgelassen)
  "/climate/caguas", // Bing 105
];

/**
 * Zeitfenster-Varianten unterhalb von VARIANT_SITEMAP_MIN_POP (500.000).
 *
 * Canberra (~450k), Cusco (~430k), Chattanooga (~180k), St. Catharines (~136k): alle vier
 * zwischen der Seiten-Schranke (VARIANT_MIN_POP, 50.000 — die Seiten sind indexierbar) und der
 * strengeren Sitemap-Schranke. Die Schranke bleibt, wo sie ist; sie zu halbieren waere ein
 * sechsstelliger Zuwachs. Sie gehen in `variants` und erben damit die taegliche Frische, die
 * eine Vorhersageseite verdient — und ihre ja/zh/ko/vi-Zwillinge (localized-*-variants) gleich
 * mit, was Bings eigentliches Anliegen ist.
 */
export const REPORTED_VARIANTS: readonly string[] = [
  "/weather/australia/canberra/tomorrow", // Bing 105
  "/weather/peru/cusco/14-days", // Bing 105
  "/weather/united-states/chattanooga/14-days", // Bing 105
  "/weather/canada/st-catharines/14-days", // Bing 105
];

/**
 * Was in KEINE bestehende Kategorie passt — die eigene Datei /sitemaps/reported-missing-0.xml.
 *
 * Fuenf lokalisierte Zwillinge und eine Stadtseite, jede mit einem anderen Grund:
 *
 *  • /weather/cyprus/protaras — ~4.000 Einwohner. Die Stadt-Kategorie ist auf CITY_SITEMAP_CAP
 *    = 25.000 gedeckelt und nach Einwohnerzahl sortiert; fuer Protaras muesste der Deckel auf
 *    ~100.000 (am 28.09. gerechnet und ausgeschlossen). Die Kategorie ist ausserdem
 *    DB-gestroemt, es gibt dort also gar keine Liste, an die man eine Zeile haengen koennte.
 *
 *  • /ja/weather/thailand/pattaya — die localized-<lang>-cities-Liste reicht bis
 *    LOCALIZED_LOC_TOP_CITIES (4.000); Pattaya (~120k) liegt dahinter. Die Seite fuehrt das
 *    japanische Cluster (die Sitemap nennt den Zwilling heute als Alternate) — Bing zaehlt
 *    einen Alternate nur nicht als eingereicht.
 *
 *  • /es/climate/paris · /uk/climate/vancouver · /es/weather/turkiye/istanbul/14-days —
 *    es und uk stehen nicht in LOCALIZED_LOC_LANGS. Das war am 27.09. die bewusst in Kauf
 *    genommene Luecke („wer eine Sprache ergaenzt, ergaenzt ~31.500 URLs"). Drei namentlich
 *    gemeldete Zeilen sind nicht derselbe Handel wie eine ganze Sprache: sie kommen herein,
 *    die Sprachen bleiben draussen.
 *
 *  • /fr/air-quality/china/beijing — `air-quality` steht komplett in SUPPRESSED_CATEGORIES
 *    (12.061 URLs, 19.09.). Die Unterdrueckung gilt der KATEGORIE und bleibt; diese EINE
 *    Zeile ist die namentlich gemeldete Ausnahme davon. Ihr englisches Original steht
 *    folgerichtig in keiner Datei — hier ist der lokalisierte Zwilling die einzige
 *    eingereichte Form, und das ist kein Widerspruch, sondern genau die Meldung.
 *
 * Die Datei traegt die strukturelle Frische (CONTENT_EPOCH/weekly, der Standard in
 * categorySitemapMeta). Vier der sechs Seiten rendern Live-Daten, die Untertreibung ist also
 * eine — aber dieselbe, die `cities` jenseits von CITY_DAILY_CHUNKS schon traegt, und sie
 * zeigt in die unschaedliche Richtung: hier geht es um Auffindbarkeit, nicht um Frische.
 */
export const REPORTED_NO_HOME: readonly string[] = [
  "/weather/cyprus/protaras", // Bing 106
  "/ja/weather/thailand/pattaya", // Bing 106 + 105, bisher nur Alternate
  "/es/climate/paris", // Bing 106, bisher nur Alternate
  "/uk/climate/vancouver", // Bing 106, bisher nur Alternate
  "/es/weather/turkiye/istanbul/14-days", // Bing 106, bisher nur Alternate
  "/fr/air-quality/china/beijing", // Bing 106
];

/** Der Schluessel der eigenen Kategorie = der Dateiname /sitemaps/<key>-0.xml. */
export const REPORTED_CATEGORY = "reported-missing";

/** Alle 12 Einzelmeldungen, egal in welcher Kategorie sie landen (fuer Waechter und Audits). */
export const REPORTED_MISSING: readonly string[] = [
  ...REPORTED_CLIMATE,
  ...REPORTED_VARIANTS,
  ...REPORTED_NO_HOME,
];

/**
 * Traegt eine andere Kategorie diesen Pfad schon?
 *
 * Eine URL darf in GENAU EINER Sitemap-Datei stehen. Die Deckel wandern (2.000 → 4.000 am
 * 27.09.), und sobald einer ueber eine Zeile dieser Liste hinauswaechst, steht sie zweimal
 * drin — einmal aus der Regel, einmal aus der Hand. Deshalb entscheidet nicht diese Liste,
 * sondern der Bestand: `reported-missing` nimmt nur, was sonst nirgends steht, und schrumpft
 * von selbst, wenn eine Regel eine seiner Zeilen einholt.
 */
export function reportedWithoutHome(alreadyListed: ReadonlySet<string>): string[] {
  return REPORTED_NO_HOME.filter((p) => !alreadyListed.has(p));
}
