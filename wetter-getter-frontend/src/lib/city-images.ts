// Worldwide city imagery. Every Unsplash ID below was HTTP-verified (200 + image/*)
// so no card ever shows a broken photo. Resolution order for any of the ~5M places:
//   1) CITY_IMAGES[slug]      — curated landmark photo for a known city
//   2) COUNTRY_IMAGES[cc]     — representative photo for that country
//   3) POOL[hash(name)]       — a varied scenic cityscape (deterministic per name)

export const imgUrl = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;

// Curated, verified slug → Unsplash photo id (landmark / skyline).
export const CITY_IMAGES: Record<string, string> = {
  // Germany / DACH
  berlin: "photo-1560969184-10fe8719e047",
  muenchen: "photo-1595867818082-083862f3d630",
  munich: "photo-1595867818082-083862f3d630",
  frankfurt: "photo-1467269204594-9661b134dd2b",
  stuttgart: "photo-1595867818082-083862f3d630",
  wien: "photo-1516550893923-42d28e5677af",
  vienna: "photo-1516550893923-42d28e5677af",
  zuerich: "photo-1515488764276-beab7607c1e6",
  zurich: "photo-1515488764276-beab7607c1e6",
  genf: "photo-1573108724029-4c46571d6490",
  geneva: "photo-1573108724029-4c46571d6490",
  // UK / Ireland
  london: "photo-1513635269975-59663e0ac1ad",
  manchester: "photo-1515586000433-45406d8e6662",
  edinburgh: "photo-1506377585622-bedcbb027afc",
  dublin: "photo-1549918864-48ac978761a4",
  // France
  paris: "photo-1502602898657-3e91760cbb34",
  lyon: "photo-1524704796725-9fc3044a58b2",
  nizza: "photo-1491166617655-0723a0999cfc",
  nice: "photo-1491166617655-0723a0999cfc",
  // Iberia
  madrid: "photo-1539037116277-4db20889f2d4",
  barcelona: "photo-1583422409516-2895a77efded",
  sevilla: "photo-1558370781-d6196949e317",
  seville: "photo-1558370781-d6196949e317",
  valencia: "photo-1560717789-0ac7c58ac90a",
  lissabon: "photo-1585208798174-6cedd86e019a",
  lisbon: "photo-1585208798174-6cedd86e019a",
  porto: "photo-1555881400-74d7acaacd8b",
  // Italy / Greece
  rom: "photo-1552832230-c0197dd311b5",
  rome: "photo-1552832230-c0197dd311b5",
  venedig: "photo-1514890547357-a9ee288728e0",
  venice: "photo-1514890547357-a9ee288728e0",
  mailand: "photo-1520440229-6469a149ac59",
  milan: "photo-1520440229-6469a149ac59",
  milano: "photo-1520440229-6469a149ac59",
  neapel: "photo-1516483638261-f4dbaf036963",
  naples: "photo-1516483638261-f4dbaf036963",
  florenz: "photo-1541370976299-4d24ebbc9077",
  florence: "photo-1541370976299-4d24ebbc9077",
  athen: "photo-1555993539-1732b0258235",
  athens: "photo-1555993539-1732b0258235",
  // Benelux / Nordics
  amsterdam: "photo-1534351590666-13e3e96b5017",
  rotterdam: "photo-1558551649-e44c8f992010",
  bruessel: "photo-1559113202-c916b8e44373",
  brussels: "photo-1559113202-c916b8e44373",
  stockholm: "photo-1509356843151-3e7d96241e11",
  kopenhagen: "photo-1513622470522-26c3c8a854bc",
  copenhagen: "photo-1513622470522-26c3c8a854bc",
  helsinki: "photo-1538332576228-eb5b4c4de6f5",
  // Central / Eastern Europe
  prag: "photo-1541849546-216549ae216d",
  prague: "photo-1541849546-216549ae216d",
  warschau: "photo-1519197924294-4ba991a11128",
  warsaw: "photo-1519197924294-4ba991a11128",
  budapest: "photo-1551867633-194f125bddfa",
  kiew: "photo-1561542320-9a18cd340469",
  kyiv: "photo-1561542320-9a18cd340469",
  bukarest: "photo-1584646098378-0874589d76b1",
  bucharest: "photo-1584646098378-0874589d76b1",
  belgrad: "photo-1601645191163-3fc0d5d64e35",
  belgrade: "photo-1601645191163-3fc0d5d64e35",
  zagreb: "photo-1610016302534-6f67f1c968d8",
  riga: "photo-1567095761054-7a02e69e5c43",
  tallinn: "photo-1562883676-8c7feb83f09b",
  moskau: "photo-1547448415-e9f5b28e570d",
  moscow: "photo-1547448415-e9f5b28e570d",
  istanbul: "photo-1541432901042-2d8bd64b4a9b",
  // Middle East
  dubai: "photo-1512453979798-5ea266f8880c",
  "abu-dhabi": "photo-1512632578888-169bbbc64f33",
  "tel-aviv": "photo-1500990702037-7620ccb6a60a",
  doha: "photo-1559666126-84f389727b9a",
  riad: "photo-1578895101408-1a36b834405b",
  riyadh: "photo-1578895101408-1a36b834405b",
  dschidda: "photo-1580418827493-f2b22c0a76cb",
  jeddah: "photo-1580418827493-f2b22c0a76cb",
  // Africa
  kairo: "photo-1572252009286-268acec5ca0a",
  cairo: "photo-1572252009286-268acec5ca0a",
  nairobi: "photo-1611348586804-61bf6c080437",
  kapstadt: "photo-1580060839134-75a5edca2e99",
  "cape-town": "photo-1580060839134-75a5edca2e99",
  johannesburg: "photo-1577948000111-9c970dfe3743",
  lagos: "photo-1590649880765-91b1956b8276",
  accra: "photo-1571687949921-1306bfb24b72",
  "addis-abeba": "photo-1567604130959-7ea7ab2a7807",
  "addis-ababa": "photo-1567604130959-7ea7ab2a7807",
  tunis: "photo-1605648916361-9bc12ad6a569",
  casablanca: "photo-1577147443647-81856d5151af",
  marrakesch: "photo-1597212618440-806262de4f6b",
  marrakech: "photo-1597212618440-806262de4f6b",
  // Asia
  tokyo: "photo-1540959733332-eab4deabeeaf",
  tokio: "photo-1540959733332-eab4deabeeaf",
  kyoto: "photo-1493976040374-85c8e12f0c0e",
  osaka: "photo-1590559899731-a382839e5549",
  nagoya: "photo-1493976040374-85c8e12f0c0e",
  singapur: "photo-1525625293386-3f8f99389edd",
  singapore: "photo-1525625293386-3f8f99389edd",
  "hong-kong": "photo-1536599018102-9f803c140fc1",
  hongkong: "photo-1536599018102-9f803c140fc1",
  bangkok: "photo-1508009603885-50cf7c579365",
  shanghai: "photo-1474181487882-5abf3f0ba6c2",
  peking: "photo-1508804185872-d7badad00f7d",
  beijing: "photo-1508804185872-d7badad00f7d",
  seoul: "photo-1538485399081-7191377e8241",
  mumbai: "photo-1529253355930-ddbe423a2ac7",
  delhi: "photo-1587474260584-136574528ed5",
  "neu-delhi": "photo-1587474260584-136574528ed5",
  kolkata: "photo-1558431382-27e303142255",
  chennai: "photo-1582510003544-4d00b7f74220",
  bangalore: "photo-1596176530529-78163a4f7af2",
  bengaluru: "photo-1596176530529-78163a4f7af2",
  "kuala-lumpur": "photo-1596422846543-75c6fc197f07",
  jakarta: "photo-1555899434-94d1368aa7af",
  manila: "photo-1518509562904-e7ef99cdcc86",
  taipei: "photo-1470004914212-05527e49370b",
  "ho-chi-minh-stadt": "photo-1583417319070-4a69db38a482",
  "ho-chi-minh-city": "photo-1583417319070-4a69db38a482",
  // Americas
  "new-york": "photo-1496442226666-8d4d0e62e6e9",
  "los-angeles": "photo-1580655653885-65763b2597d0",
  "san-francisco": "photo-1521747116042-5a810fda9664",
  chicago: "photo-1494522855154-9297ac14b55f",
  toronto: "photo-1517090504586-fde19ea6066f",
  vancouver: "photo-1560814304-4f05b62af116",
  "mexiko-stadt": "photo-1518659526054-190340b32735",
  "mexico-city": "photo-1518659526054-190340b32735",
  "rio-de-janeiro": "photo-1483729558449-99ef09a8c325",
  "sao-paulo": "photo-1543059080-f9b1272213d5",
  brasilia: "photo-1587560699334-cc4ff634909a",
  "buenos-aires": "photo-1589909202802-8f4aadce1849",
  montevideo: "photo-1600093463592-8e36ae95ef56",
  lima: "photo-1531968455001-5c5272a41129",
  santiago: "photo-1478827387698-1527781a4887",
  bogota: "photo-1568632234157-ce7aecd03d0d",
  "bogotá": "photo-1568632234157-ce7aecd03d0d",
  // Oceania
  sydney: "photo-1506973035872-a4ec16b8e8d9",
  melbourne: "photo-1514395462725-fb4566210144",
  brisbane: "photo-1566734904496-9309bb1798ae",
  auckland: "photo-1507699622108-4be3abd695ad",
};

// Representative image per country (ISO alpha-2). Falls back here when the exact city
// isn't curated. Values reuse verified ids.
export const COUNTRY_IMAGES: Record<string, string> = {
  DE: "photo-1560969184-10fe8719e047", AT: "photo-1516550893923-42d28e5677af", CH: "photo-1515488764276-beab7607c1e6",
  GB: "photo-1513635269975-59663e0ac1ad", IE: "photo-1549918864-48ac978761a4", FR: "photo-1502602898657-3e91760cbb34",
  ES: "photo-1539037116277-4db20889f2d4", PT: "photo-1585208798174-6cedd86e019a", IT: "photo-1552832230-c0197dd311b5",
  GR: "photo-1555993539-1732b0258235", NL: "photo-1534351590666-13e3e96b5017", BE: "photo-1559113202-c916b8e44373",
  SE: "photo-1509356843151-3e7d96241e11", DK: "photo-1513622470522-26c3c8a854bc", FI: "photo-1538332576228-eb5b4c4de6f5",
  NO: "photo-1509356843151-3e7d96241e11", CZ: "photo-1541849546-216549ae216d", PL: "photo-1519197924294-4ba991a11128",
  HU: "photo-1551867633-194f125bddfa", UA: "photo-1561542320-9a18cd340469", RO: "photo-1584646098378-0874589d76b1",
  RS: "photo-1601645191163-3fc0d5d64e35", HR: "photo-1610016302534-6f67f1c968d8", LV: "photo-1567095761054-7a02e69e5c43",
  EE: "photo-1562883676-8c7feb83f09b", RU: "photo-1547448415-e9f5b28e570d", TR: "photo-1541432901042-2d8bd64b4a9b",
  AE: "photo-1512453979798-5ea266f8880c", IL: "photo-1500990702037-7620ccb6a60a", QA: "photo-1559666126-84f389727b9a",
  SA: "photo-1578895101408-1a36b834405b", EG: "photo-1572252009286-268acec5ca0a", KE: "photo-1611348586804-61bf6c080437",
  ZA: "photo-1580060839134-75a5edca2e99", NG: "photo-1590649880765-91b1956b8276", GH: "photo-1571687949921-1306bfb24b72",
  ET: "photo-1567604130959-7ea7ab2a7807", TN: "photo-1605648916361-9bc12ad6a569", MA: "photo-1577147443647-81856d5151af",
  DZ: "photo-1605648916361-9bc12ad6a569", JP: "photo-1540959733332-eab4deabeeaf", SG: "photo-1525625293386-3f8f99389edd",
  HK: "photo-1536599018102-9f803c140fc1", TH: "photo-1508009603885-50cf7c579365", CN: "photo-1474181487882-5abf3f0ba6c2",
  KR: "photo-1538485399081-7191377e8241", IN: "photo-1529253355930-ddbe423a2ac7", MY: "photo-1596422846543-75c6fc197f07",
  ID: "photo-1555899434-94d1368aa7af", PH: "photo-1518509562904-e7ef99cdcc86", TW: "photo-1470004914212-05527e49370b",
  VN: "photo-1583417319070-4a69db38a482", PK: "photo-1529253355930-ddbe423a2ac7", BD: "photo-1529253355930-ddbe423a2ac7",
  US: "photo-1496442226666-8d4d0e62e6e9", CA: "photo-1517090504586-fde19ea6066f", MX: "photo-1518659526054-190340b32735",
  BR: "photo-1483729558449-99ef09a8c325", AR: "photo-1589909202802-8f4aadce1849", UY: "photo-1600093463592-8e36ae95ef56",
  PE: "photo-1531968455001-5c5272a41129", CL: "photo-1478827387698-1527781a4887", CO: "photo-1568632234157-ce7aecd03d0d",
  AU: "photo-1506973035872-a4ec16b8e8d9", NZ: "photo-1507699622108-4be3abd695ad",
};

// Diverse verified cityscapes for the final deterministic fallback.
export const POOL: string[] = [
  "photo-1496442226666-8d4d0e62e6e9", "photo-1513635269975-59663e0ac1ad", "photo-1502602898657-3e91760cbb34",
  "photo-1540959733332-eab4deabeeaf", "photo-1512453979798-5ea266f8880c", "photo-1506973035872-a4ec16b8e8d9",
  "photo-1483729558449-99ef09a8c325", "photo-1525625293386-3f8f99389edd", "photo-1536599018102-9f803c140fc1",
  "photo-1583422409516-2895a77efded", "photo-1541849546-216549ae216d", "photo-1585208798174-6cedd86e019a",
  "photo-1541432901042-2d8bd64b4a9b", "photo-1572252009286-268acec5ca0a", "photo-1580060839134-75a5edca2e99",
  "photo-1494522855154-9297ac14b55f", "photo-1521747116042-5a810fda9664", "photo-1508009603885-50cf7c579365",
  "photo-1509356843151-3e7d96241e11", "photo-1516550893923-42d28e5677af",
];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// Resolve any place to a verified image URL.
export function imageForPlace(slug: string, countryCode?: string, name?: string): string {
  const id =
    CITY_IMAGES[slug] ??
    (countryCode ? COUNTRY_IMAGES[countryCode.toUpperCase()] : undefined) ??
    POOL[hash(name || slug) % POOL.length];
  return imgUrl(id);
}
