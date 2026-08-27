import { describe, it, expect } from "vitest";
import { localizedRegion } from "./place-i18n";
import type { PageLang } from "./seo/i18n-seo";

/**
 * Ratsche fuer die Regions-Lokalisierung.
 *
 * Eine Region steht im Breadcrumb JEDER Stadtseite unter ihr — ein englischer Regionsname ist
 * also nicht eine Seite, sondern hunderte. Die Liste unten sind die 150 sichtbarsten Regionen
 * der Ortsdatenbank (gemessen an der Zahl indexierbarer Staedte, Stand 27.08.2026), und zwar
 * genau die, die zu diesem Zeitpunkt in ALLEN neun nicht-lateinischen Schriften uebersetzt waren.
 *
 * Der Test verlangt also nichts Neues — er haelt fest, was schon erreicht ist. Faellt eine Zeile
 * heraus (geloescht, umbenannt, ein `db`-Alias entfernt), faellt das hier auf und nicht erst,
 * wenn auf 3.000 Stadtseiten wieder "Deutschland / Bavaria / München" steht.
 *
 * Die NAMEN sind die der Ortsdatenbank, nicht die kuratierten englischen: genau an dieser
 * Differenz scheiterte der Lookup vorher ("New Aquitaine" statt "Nouvelle-Aquitaine").
 */
const NON_LATIN: PageLang[] = ["zh", "ja", "ko", "ar", "fa", "el", "ru", "uk", "bg"];

/** [Laendercode, Name wie in der Ortsdatenbank, indexierbare Staedte darunter] */
const SICHTBARSTE: Array<[string, string, number]> = [
  ["GB", "England", 3022],
  ["DE", "Bavaria", 1761],
  ["IT", "Lombardy", 1385],
  ["FR", "Rhône-Alpes", 1247],
  ["AU", "New South Wales", 1208],
  ["DE", "Baden-Wurttemberg", 1064],
  ["IN", "Tamil Nadu", 1021],
  ["US", "California", 977],
  ["FR", "New Aquitaine", 950],
  ["DE", "Lower Saxony", 925],
  ["FR", "Grand Est", 915],
  ["FR", "Hauts-de-France", 913],
  ["MX", "México", 893],
  ["BE", "Flanders", 892],
  ["BE", "Wallonia", 843],
  ["US", "Pennsylvania", 835],
  ["BR", "Minas Gerais", 827],
  ["FR", "Occitanie", 822],
  ["AU", "Queensland", 818],
  ["US", "New York", 807],
  ["US", "Texas", 776],
  ["IT", "Veneto", 752],
  ["FR", "Île-de-France", 751],
  ["BR", "São Paulo", 730],
  ["US", "Florida", 683],
  ["DE", "Rheinland-Pfalz", 670],
  ["AU", "Victoria", 664],
  ["FR", "Brittany", 663],
  ["FR", "Pays de la Loire", 662],
  ["DE", "North Rhine-Westphalia", 660],
  ["CN", "Chongqing", 654],
  ["MX", "Veracruz", 633],
  ["ES", "Andalusia", 630],
  ["MX", "Puebla", 619],
  ["FR", "Provence-Alpes-Côte d'Azur", 603],
  ["CA", "Ontario", 586],
  ["IT", "Piedmont", 584],
  ["DE", "Saxony", 578],
  ["CI", "Montagnes", 536],
  ["FR", "Normandy", 534],
  ["IT", "Campania", 529],
  ["IN", "Maharashtra", 521],
  ["IN", "Kerala", 519],
  ["GB", "Scotland", 518],
  ["US", "Illinois", 502],
  ["MX", "Oaxaca", 492],
  ["ES", "Catalonia", 491],
  ["CA", "Alberta", 489],
  ["BR", "Rio Grande do Sul", 480],
  ["FR", "Centre-Val de Loire", 474],
  ["IT", "Emilia-Romagna", 474],
  ["IT", "Sicily", 469],
  ["CA", "British Columbia", 467],
  ["CA", "Quebec", 466],
  ["IN", "Uttar Pradesh", 465],
  ["DE", "Hesse", 458],
  ["MX", "Chiapas", 444],
  ["IN", "Madhya Pradesh", 441],
  ["FR", "Bourgogne", 440],
  ["AU", "Western Australia", 438],
  ["US", "New Jersey", 434],
  ["US", "Ohio", 432],
  ["MX", "Michoacán", 431],
  ["MX", "Guanajuato", 409],
  ["DE", "Saxony-Anhalt", 407],
  ["AU", "South Australia", 402],
  ["DE", "Schleswig-Holstein", 402],
  ["BR", "Bahia", 401],
  ["CI", "Sassandra-Marahoue", 396],
  ["US", "Maryland", 394],
  ["ES", "Valencia", 391],
  ["IT", "Lazio", 385],
  ["IT", "Sardinia", 375],
  ["CH", "Zurich", 375],
  ["IT", "Tuscany", 375],
  ["IN", "Gujarat", 368],
  ["IN", "Karnataka", 366],
  ["BR", "Paraná", 365],
  ["MX", "Guerrero", 364],
  ["PH", "Western Visayas", 358],
  ["DE", "Thuringia", 357],
  ["MX", "Jalisco", 349],
  ["CN", "Guangdong", 345],
  ["US", "Massachusetts", 345],
  ["PH", "Central Luzon", 339],
  ["PL", "Lesser Poland", 337],
  ["AT", "Lower Austria", 336],
  ["IT", "Calabria", 332],
  ["MX", "Hidalgo", 328],
  ["PH", "Calabarzon", 325],
  ["MM", "Yangon", 321],
  ["US", "Washington", 315],
  ["ES", "Madrid", 314],
  ["CN", "Gansu", 313],
  ["US", "Michigan", 312],
  ["US", "North Carolina", 311],
  ["PS", "West Bank", 310],
  ["PL", "Silesia", 308],
  ["PH", "Central Visayas", 307],
  ["NL", "North Brabant", 302],
  ["IT", "Apulia", 298],
  ["IN", "Rajasthan", 297],
  ["RU", "Moscow Oblast", 296],
  ["CI", "Goh-Djiboua", 288],
  ["UA", "Zakarpattia", 287],
  ["ES", "Castille-La Mancha", 280],
  ["BR", "Santa Catarina", 279],
  ["US", "Wisconsin", 276],
  ["PH", "Ilocos", 275],
  ["GB", "Wales", 274],
  ["ES", "Castille and León", 270],
  ["UA", "Crimea", 270],
  ["PK", "Punjab", 262],
  ["UA", "Odesa", 260],
  ["FI", "Uusimaa", 260],
  ["IT", "Friuli Venezia Giulia", 258],
  ["AT", "Upper Austria", 257],
  ["DE", "Brandenburg", 257],
  ["NL", "Gelderland", 257],
  ["CI", "Woroba", 256],
  ["US", "Minnesota", 252],
  ["IN", "Andhra Pradesh", 252],
  ["IT", "Trentino-Alto Adige", 251],
  ["PL", "Lower Silesia", 250],
  ["DE", "Mecklenburg-Vorpommern", 247],
  ["US", "Georgia", 244],
  ["US", "Virginia", 242],
  ["US", "Hawaii", 237],
  ["US", "Missouri", 228],
  ["BR", "Goiás", 227],
  ["IN", "Jharkhand", 227],
  ["ES", "Galicia", 225],
  ["NL", "North Holland", 224],
  ["IN", "Punjab", 223],
  ["GR", "Central Macedonia", 221],
  ["US", "Louisiana", 220],
  ["NL", "Limburg", 217],
  ["PL", "Mazovia", 217],
  ["IN", "Assam", 217],
  ["UA", "Donetsk", 217],
  ["PL", "Subcarpathia", 216],
  ["ES", "Canary Islands", 216],
  ["UA", "Chernivtsi", 216],
  ["CZ", "Central Bohemia", 215],
  ["US", "Alabama", 214],
  ["IN", "Odisha", 212],
  ["RU", "Krasnodar Krai", 212],
  ["JP", "Tokyo", 208],
  ["IE", "Leinster", 207],
  ["RS", "Vojvodina", 206],
];

describe("Regions-Lokalisierung: Ratsche fuer die sichtbarsten Regionen", () => {
  it("deckt die Liste vollstaendig ab", () => {
    expect(SICHTBARSTE.length).toBe(150);
  });

  it("uebersetzt jede davon in alle neun nicht-lateinischen Schriften", () => {
    const rueckfaelle: string[] = [];
    for (const [cc, name] of SICHTBARSTE) {
      for (const lang of NON_LATIN) {
        const out = localizedRegion(name, lang);
        if (/[A-Za-z]/.test(out)) rueckfaelle.push(`${cc}/${name} [${lang}] = ${out}`);
      }
    }
    expect(rueckfaelle, `nicht mehr uebersetzt: ${rueckfaelle.join(" | ")}`).toEqual([]);
  });

  it("uebersetzt jede davon auch ins Deutsche", () => {
    // Deutsch ist der Hauptmarkt und die Sprache, aus der der Fehler gemeldet wurde.
    const fehlt = SICHTBARSTE.filter(([, name]) => !localizedRegion(name, "de"));
    expect(fehlt.map(([, n]) => n)).toEqual([]);
  });

  it("liefert nie den englischen Verwaltungszusatz zurueck", () => {
    // "State of Berlin" ist auch auf Englisch nicht der Name der Region.
    for (const [cc, name] of SICHTBARSTE) {
      const de = localizedRegion(name, "de");
      expect(/^(State of|Province of|Region of|Governorate of)/i.test(de), `${cc}/${name} -> ${de}`).toBe(false);
    }
  });
});
