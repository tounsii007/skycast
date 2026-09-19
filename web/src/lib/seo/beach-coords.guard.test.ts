// RATSCHE gegen „Straende", deren Koordinate im Bergland liegt.
//
// Befund 18./19.09.2026: kuratierte Eintraege trugen Insel-SCHWERPUNKTE statt Straende.
// Tenerife stand auf 2.502 m — dem Gipfel des Teide. Die Strandseite zeigte damit 7 °C Luft
// neben 24,6 °C Wasser, und der Badekomfort-Wert, der beides verrechnet, war schlicht falsch.
// Margarita Island trug glatt `11.0, -64.0`, also einen Inselschwerpunkt. 91 solche Faelle
// sind korrigiert, jeder per Hoehenabfrage bestaetigt.
//
// WARUM EINE LISTE UND KEINE SCHWELLE: 229 Eintraege liegen weiterhin ab 60 m, und das ist
// nicht durchweg ein Fehler.
//   * „Sand Harbor (Tahoe)" liegt auf 1.906 m, weil der Lake Tahoe dort liegt. Richtig so.
//   * Auf kleinen Vulkaninseln (Komoren, Taveuni, Sokotra, Lofoten) ist das Modellgitter
//     ~11 km breit und traegt die INSELMITTELHOEHE. Kein Verschieben hilft.
// Die Liste unten haelt den Stand fest. Sie darf SCHRUMPFEN, nie wachsen: ein neuer Eintrag
// ab 60 m faellt auf, und ein korrigierter muss aus der Liste heraus.
//
// Die Momentaufnahme entsteht mit `node scripts/beach-elevation-snapshot.mjs` (Netz noetig);
// dieser Test kommt ohne Netz aus.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const MAX_M = 60;

const SNAP: Record<string, number> = JSON.parse(
  readFileSync(resolve(__dirname, "beach-elevation.snapshot.json"), "utf8"),
);

/** Stand vom 19.09.2026: 229 Eintraege ab 60 m, gepinnt. Nur kuerzer werden lassen. */
const KNOWN_ELEVATED = new Set<string>([
  "'Eua Island", // 273 m
  "Agiofili Beach", // 190 m
  "Alega Beach", // 102 m
  "Alofi Island (Wallis & Futuna)", // 156 m
  "Anawangin Cove (Zambales)", // 186 m
  "Anse Chastanet", // 134 m
  "Anse Cochon", // 103 m
  "Anse des Cayes", // 101 m
  "Anse Dufour", // 165 m
  "Anse Intendance", // 93 m
  "Anse Lazio", // 168 m
  "Anse Marcel", // 87 m
  "Anse Noire", // 89 m
  "Archer Beach (Socotra)", // 707 m
  "Arena Blanca (Bioko)", // 763 m
  "Aroa Beach", // 159 m
  "Arta Plage", // 628 m
  "Astola Island", // 63 m
  "Atauro Island", // 99 m
  "Atiu", // 65 m
  "Ayampe", // 61 m
  "Baia delle Zagare", // 245 m
  "Baia di Sorgeto (Ischia)", // 542 m
  "Bali (Dreamland)", // 61 m
  "Ballito", // 61 m
  "Banaba", // 69 m
  "Bandar Khayran", // 78 m
  "Béjaïa (Les Aiguades)", // 112 m
  "Beqa Lagoon", // 137 m
  "Berenice Beach", // 100 m
  "Blue Lagoon (Akamas)", // 61 m
  "Bouni Beach", // 1824 m
  "Bøur", // 310 m
  "Brewers Bay (Tortola)", // 402 m
  "Buccament Bay", // 76 m
  "Butterfly Valley (Ölüdeniz)", // 60 m
  "Cabo Ledo", // 84 m
  "Cabo San Juan (Tayrona)", // 153 m
  "Cala Agulla", // 119 m
  "Cala del Moraig", // 211 m
  "Cala Domestica", // 304 m
  "Cala Goloritze", // 401 m
  "Cala Luna", // 119 m
  "Cala Mariolu", // 393 m
  "Cap Chevalier", // 63 m
  "Carriacou (Paradise Beach)", // 196 m
  "Castara Bay", // 163 m
  "Cata Beach", // 129 m
  "Cedar Pride (Aqaba)", // 63 m
  "Champagne Beach", // 223 m
  "Champagne Beach (Dominica)", // 81 m
  "Chekka", // 63 m
  "Chomoni Beach", // 1389 m
  "Choroní", // 83 m
  "Cinnamon Bay (St. John)", // 123 m
  "Cola Beach (Goa)", // 277 m
  "Colán", // 73 m
  "Com", // 75 m
  "Cresta de Gallo (Romblon)", // 333 m
  "Datai Bay", // 78 m
  "Detwah Lagoon", // 567 m
  "Diamond Beach (Nusa Penida)", // 67 m
  "Dissei Island", // 95 m
  "Doc Let", // 295 m
  "Drymades", // 314 m
  "Due Sorelle (Conero)", // 156 m
  "Dumaguete (Apo)", // 95 m
  "Fagasa Bay", // 158 m
  "Fernando de Noronha (Baía do Sancho)", // 62 m
  "Fiesa", // 84 m
  "Fox's Bay", // 88 m
  "Gjipe Beach", // 360 m
  "Grand Anse (Mahé)", // 134 m
  "Grand Beach (Manitoba)", // 217 m
  "Green Island (Taiwan)", // 212 m
  "Greta Beach", // 206 m
  "Guanaja", // 127 m
  "Gwadar (Astola)", // 71 m
  "Hampstead Beach", // 64 m
  "Haukland Beach", // 546 m
  "Hienghène", // 127 m
  "Himchari", // 66 m
  "Hormuz Island", // 111 m
  "Hosnies Spring", // 127 m
  "Húsavík (Faroe)", // 242 m
  "İçmeler", // 124 m
  "Ikaria", // 558 m
  "Ilha do Campeche", // 62 m
  "Isabel Beach", // 266 m
  "Isles Bay", // 88 m
  "Jiqi Beach", // 277 m
  "Kalanggaman Island", // 197 m
  "Karimunjawa", // 116 m
  "Kavourotrypes", // 132 m
  "Keem Bay (Achill)", // 81 m
  "Khor Ambado", // 73 m
  "Kolona (Kythnos)", // 77 m
  "Kolymbithres", // 79 m
  "Kosrae", // 272 m
  "Kumgangsan Coast", // 1448 m
  "Kythira", // 145 m
  "Lau Lau Beach", // 71 m
  "Laxey Beach", // 96 m
  "Legzira", // 376 m
  "Lombok (Tanjung Aan)", // 135 m
  "Lorne", // 66 m
  "Lovers Beach (St. Kitts)", // 320 m
  "Maho Bay (St. John)", // 104 m
  "Malcapuya (Coron)", // 118 m
  "Male Beach", // 235 m
  "Mangaia", // 132 m
  "Marguerita Bay", // 534 m
  "Marina di Camerota", // 247 m
  "Marina di Pescoluse", // 94 m
  "Matapa Chasm", // 62 m
  "Matareva Beach", // 97 m
  "Mayreau (Salt Whistle Bay)", // 64 m
  "Melasti Beach (Bali)", // 65 m
  "Mero Beach", // 294 m
  "Merrial Beach", // 206 m
  "Mogren Beach", // 80 m
  "Moroni", // 66 m
  "Moya Beach (Anjouan)", // 1079 m
  "Nabule", // 72 m
  "Nagsasa Cove (Zambales)", // 247 m
  "Narsarsuaq", // 198 m
  "Natadola Beach", // 137 m
  "New Chums Beach", // 98 m
  "Nosy Komba", // 135 m
  "Nugal Beach", // 246 m
  "Nui Beach (Phuket)", // 201 m
  "Nuuk Fjord", // 148 m
  "Ofu Beach", // 285 m
  "Old Road Bay", // 303 m
  "One Dollar Beach", // 383 m
  "Ora Beach (Seram)", // 98 m
  "Ovabükü (Datça)", // 233 m
  "Pago Pago", // 164 m
  "Palombaggia", // 197 m
  "Parlatuvier Bay", // 95 m
  "Pele Island", // 312 m
  "Petite Anse (Grenada)", // 129 m
  "Pirate's Bay (Tobago)", // 75 m
  "Pisar Island", // 79 m
  "Plage de la Rondinara", // 191 m
  "Plage de Malendure", // 172 m
  "Plage de Maui (Tahiti)", // 166 m
  "Playa Chikitu", // 82 m
  "Playa Conchal", // 93 m
  "Playa de Bome", // 115 m
  "Playa de Maro", // 158 m
  "Playa Medina", // 122 m
  "Plémont", // 86 m
  "Pohnpei", // 363 m
  "Port Olry", // 204 m
  "Porthcurno", // 71 m
  "Portinho da Arrábida", // 157 m
  "Porto Timoni (Corfu)", // 217 m
  "Power Station Beach", // 77 m
  "Praia Banana (Príncipe)", // 228 m
  "Praia da Adraga", // 74 m
  "Praia da Amoreira", // 76 m
  "Praia da Ursa", // 82 m
  "Praia das Sete Ondas", // 61 m
  "Praia Grande (Príncipe)", // 128 m
  "Praia Micondó", // 120 m
  "Praia Piscina", // 70 m
  "Preveli Beach", // 99 m
  "Rabaul (Kokopo)", // 85 m
  "Rafraf", // 139 m
  "Ramberg (Lofoten)", // 66 m
  "Ramena (Diego Suarez)", // 72 m
  "Rauðasandur", // 198 m
  "Raymond-les-Bains", // 498 m
  "Rémire-Montjoly", // 119 m
  "Reñaca", // 61 m
  "Riaba", // 349 m
  "Rosalie Bay", // 175 m
  "Rota (Teteto Beach)", // 324 m
  "Sabang (Weh Island)", // 88 m
  "Sakouli", // 88 m
  "Saksun", // 174 m
  "Salamumu Beach", // 96 m
  "Saline Beach (St. Barth)", // 129 m
  "Samal Island (Davao)", // 60 m
  "Same (Ecuador)", // 206 m
  "Sand Harbor (Tahoe)", // 1906 m
  "Sandbanks (Ontario)", // 74 m
  "Sangano", // 75 m
  "São Pedro (São Vicente)", // 161 m
  "Sarıgerme", // 99 m
  "Satuiatua (Savai'i)", // 165 m
  "Seme Beach", // 249 m
  "Senggigi (Lombok)", // 84 m
  "Sijung Lake", // 718 m
  "Sirolo (Conero)", // 111 m
  "Skarðsvík", // 67 m
  "Sleeping Bear Dunes", // 266 m
  "South Beach (Aqaba)", // 134 m
  "Squeaky Beach", // 101 m
  "St. Barths", // 81 m
  "St. Jean Beach (St. Barth)", // 81 m
  "Stiniva (Vis)", // 191 m
  "Sugar Beach (St. Lucia)", // 119 m
  "Super Paradise (Mykonos)", // 67 m
  "Taboga Island", // 168 m
  "Tamakautoga", // 63 m
  "Tavanipupu", // 169 m
  "Taveuni", // 1070 m
  "Tegal Wangi", // 122 m
  "Tetepare", // 166 m
  "Tisvildeleje", // 66 m
  "Titikaveka", // 122 m
  "To Sua Ocean Trench", // 276 m
  "Troncones", // 107 m
  "Tungku Beach", // 79 m
  "Tutuala", // 220 m
  "Uttakleiv (Lofoten)", // 62 m
  "Vladivostok (Shamora)", // 107 m
  "Wasaga Beach", // 186 m
  "Washington Slagbaai", // 64 m
  "West White Beach", // 192 m
  "Wharton Beach", // 62 m
  "White Bay (Jost Van Dyke)", // 135 m
  "Winifred Beach", // 165 m
  "Woodlands Beach (Montserrat)", // 111 m
  "Wuzhizhou Island", // 61 m
  "Xigia Beach", // 365 m
  "Zavratnica", // 106 m
]);

/** Die Namen aus dem BEACHES-Block — ueber die Quelle gelesen, damit der grosse Datensatz
 *  nicht in jeden Testlauf gezogen wird. */
function beachNames(): string[] {
  const src = readFileSync(resolve(__dirname, "../travel-data.ts"), "utf8");
  const block = src.match(/export const BEACHES[^=]*=\s*\[([\s\S]*?)\n\];/);
  if (!block) throw new Error("BEACHES-Block nicht gefunden — hat der Datensatz seine Form geaendert?");
  return [...block[1].matchAll(/\{\s*name:\s*"([^"]+)"/g)].map((m) => m[1]);
}

describe("curated beach coordinates", () => {
  const names = beachNames();

  it("liest ueberhaupt Straende (die Sonde selbst)", () => {
    // Ein Muster, das nicht mehr greift, meldet sonst „null Befunde", und die Ratsche waere
    // tot. Genau so ist am 19.09. eine Messung durchgegangen, die nur jeden hundertsten Ort
    // sah: sie zaehlte ein Fehlerobjekt der Schnittstelle als eine Zeile.
    expect(names.length).toBeGreaterThan(2000);
  });

  it("hat jeden Strand in der Momentaufnahme", () => {
    const missing = names.filter((n) => !(n in SNAP));
    expect(
      missing.slice(0, 10).join(", "),
      `${missing.length} Straende ohne Hoehenmessung — scripts/beach-elevation-snapshot.mjs neu laufen lassen`,
    ).toBe("");
  });

  it("nimmt keinen NEUEN Eintrag im Bergland auf", () => {
    const neu = Object.entries(SNAP)
      .filter(([n, m]) => m >= MAX_M && !KNOWN_ELEVATED.has(n))
      .sort((a, b) => b[1] - a[1])
      .map(([n, m]) => `${n} ${m}m`);
    expect(neu.join(", "), `${neu.length} neue Koordinaten ab ${MAX_M} m`).toBe("");
  });

  it("haelt die Liste aktuell — ein korrigierter Strand muss heraus", () => {
    const stale = [...KNOWN_ELEVATED].filter((n) => (SNAP[n] ?? 0) < MAX_M);
    expect(
      stale.join(", "),
      `${stale.length} Eintraege stehen in KNOWN_ELEVATED, liegen aber unter ${MAX_M} m — aus der Liste nehmen`,
    ).toBe("");
  });
});
