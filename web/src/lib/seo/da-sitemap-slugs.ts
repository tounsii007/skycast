// De danske sted-URL'er, som PRODUKTIONS-SITEMAPPET tilbød dem den 09.10.2026.
//
// HVORFOR FILEN FINDES. Fuldstændigheden af da-city-facts måles mod den flade, Google faktisk
// får tilbudt, og ikke mod `lib/outlook-cities` — den medfølgende top-200-pr.-land, som for
// Danmark fortsætter helt ned til 1.000 indbyggere og dermed fører 150 steder, der IKKE står i
// sitemappet. En grøn vogter, der måler den forkerte grundmængde, måler ingenting
// ([[waechter-prueft-die-falsche-grundgesamtheit]]).
//
// SÅDAN GENOPFRISKES LISTEN (sitemappet er autoriteten, ikke dette øjebliksbillede):
//
//     for i in 0 1 2 3 4 5 6; do
//       curl -s -H 'Cookie: wv_ok=1' "https://weathervio.com/sitemaps/cities-$i.xml"
//     done | grep -o 'weather/denmark/[a-z0-9-]*<'
//
// Kontrollér for hver del, at `</urlset>` står i den: en afbrudt del ser præcis ud som et
// mindre sitemap, og så ligner et hul en konstatering.
//
// HVAD ØJEBLIKSBILLEDET KAN OG IKKE KAN. Det kan kun forældes i ÉN retning: steder, der er
// kommet TIL efter denne dato, mangler det. Det er det mindre onde sammenlignet med slet ikke
// at prøve fuldstændigheden. Steder, der forsvinder ud, falder derimod i øjnene, for så har
// tabellen en nøgle til overs ([[handgepflegte-dateiliste-laeuft-hinterher]]).
//
// GULVET. Den mindste danske by i sitemappet er Haderslev (22.011 indbyggere); Birkerød
// (20.877) er ikke med. Det er et GLOBALT befolkningsgulv under en samlet grænse på 25.000
// by-URL'er, ikke et dansk valg — Skive, Nykøbing Falster, Nyborg, Aabenraa, Thisted og Rønne
// findes alle som sider, men tilbydes ikke Google.
//
// FEM AF DE 55 ER REGIONSNAV og ikke steder: capital-region, central-jutland, north-denmark,
// south-denmark og zealand. De står med i listen, fordi de ER i sitemappet, og vogteren
// undtager dem udtrykkeligt. Deres sider bærer i dag ENGELSKE regionsnavne på den danske
// udgave ("Vejr i Central Jutland, Danmark"); det er en egen passage.
export const DA_SITEMAP_SLUGS: readonly string[] = [
  "aalborg",
  "albertslund",
  "allerod",
  "arhus",
  "avedore",
  "ballerup",
  "bornholms-regionskommune",
  "capital-region",
  "central-jutland",
  "charlottenlund",
  "copenhagen",
  "esbjerg",
  "faaborg-midtfyn-kommune",
  "fredericia",
  "frederiksberg",
  "frederikshavn",
  "glostrup",
  "greve",
  "guldborgsund-kommune",
  "haderslev",
  "hedensted",
  "helsingor",
  "herning",
  "hillerod",
  "hjorring",
  "holbaek",
  "holstebro",
  "horsens",
  "horsholm",
  "hvidovre",
  "indre-by",
  "klinteby-frihed",
  "koge",
  "kolding",
  "lolland-kommune",
  "naestved",
  "norresundby",
  "north-denmark",
  "odense",
  "randers",
  "ringsted",
  "rodovre",
  "roskilde",
  "silkeborg",
  "slagelse",
  "sonderborg",
  "south-denmark",
  "svendborg",
  "taastrup",
  "valby",
  "vanlose",
  "vejle",
  "viborg",
  "viby",
  "zealand",
];

/** De fem, der ikke er steder, men regioner. Vogteren undtager dem. */
export const DA_REGION_SLUGS: readonly string[] = [
  "capital-region",
  "central-jutland",
  "north-denmark",
  "south-denmark",
  "zealand",
];
