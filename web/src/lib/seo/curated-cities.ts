// Curated "notable cities" per country for the best-weather ranking pool.
//
// Without this, topCitiesOf() ranks a country's places purely by population. For
// countries whose capital has many municipal sub-units that exist in the GeoNames
// dataset (e.g. greater Tunis: Sukrah, Sejoumi, Ettadhamen, La Gazelle, Le Kram …),
// the top-N is flooded with suburbs and the governorate capitals users actually
// search for (Nabeul, Béja, Mahdia, Tozeur, Tataouine, …) fall far down the list.
//
// Listing the notable cities here pins them to the front of the pool. Names MUST
// match the world-places (GeoNames cities500) spelling EXACTLY — they are resolved
// against that dataset, so every entry stays a real, SEO-resolvable city; an entry
// that matches nothing is silently skipped. Order = importance (capital first).
export const CURATED_CITIES: Record<string, string[]> = {
  // Tunisia — the 24 governorate capitals + the coastal resorts and Saharan oasis
  // towns. Exact dataset spellings (Gabès, Béja, El Kef, Aryanah, Medenine …).
  TN: [
    "Tunis", "Carthage", "Aryanah", "Ben Arous", "Manouba",
    "Sfax", "Sousse", "Kairouan", "Bizerte", "Gabès", "Gafsa",
    "Monastir", "Mahdia", "Nabeul", "Hammamet", "Kasserine",
    "Sidi Bouzid", "Medenine", "Tataouine", "Tozeur", "Nefta",
    "Kebili", "Douz", "Béja", "Jendouba", "El Kef", "Siliana",
    "Zaghouan", "Zarzis", "Houmt Souk", "Midoun",
  ],
};
