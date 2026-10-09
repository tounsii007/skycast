import type { Metadata } from "next";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { deVerticalLead, deViewTitle } from "@/lib/seo/de-city-copy";
import { alpineCityCopy, alpineViewTitle } from "@/lib/seo/alpine-city-copy";
import { ptCityCopy, ptViewTitle } from "@/lib/seo/pt-city-copy";
import { brCityCopy, brViewTitle } from "@/lib/seo/br-city-copy";
import { lusoCityCopy } from "@/lib/seo/lusofonia-city-copy";
import { itCityCopy, itViewTitle } from "@/lib/seo/it-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { elCityCopy, elViewDesc, elViewTitle } from "@/lib/seo/el-city-copy";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { hasPollenData, isPollenCoverage } from "@/lib/pollen-region";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { esViewTitle } from "@/lib/seo/es-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Pollen } from "@/components/seo/Pollen";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `air-cached` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Pollen — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Pollen forecast — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // „Pollenflug <stadt> heute" ist die gemessene Suchformel - „heute" ist die haeufigste
  // Fortsetzung. Siehe de-city-copy (ANSICHT_TITEL.pollen).
  // E as localidades portuguesas na versao portuguesa levam o seu, porque o titulo comum
  // nomeava as especies erradas: «{city}: Previsão de Pólen — Gramíneas, Bétula e Ambrósia».
  // Medido a 06.10.2026 contra os boletins polinicos portugueses (Rede Portuguesa de
  // Aerobiologia, SPAIC), o que domina o ar em Portugal sao as gramineas, a parietaria, a
  // oliveira e o pinheiro; a betula e uma arvore do norte da Europa e a ambrosia e marginal.
  // A oliveira, que esta nos dados desta pagina, estava fora do titulo. E o portugues escreve
  // titulos em caixa de frase, nao em Title Case inglesa. Ver lib/seo/pt-city-copy.
  // En de Nederlandse, omdat "ambrosia" in het Nederlands een etenswaar is en het lekenwoord
  // "hooikoorts" ontbrak. Zie lib/seo/nl-city-copy voor de meting.
  const title = alpineViewTitle("pollen", cityTitle, lang, city)
    ?? deViewTitle("pollen", cityTitle, lang, city)
    ?? ptViewTitle("pollen", cityTitle, lang, city)
    ?? brViewTitle("pollen", cityTitle, lang, city)
    ?? nlViewTitle("pollen", cityTitle, lang, city)
    ?? fiViewTitle("pollen", cityTitle, lang, city)
    ?? plViewTitle("pollen", cityTitle, lang, city)
    ?? daViewTitle("pollen", cityTitle, lang, city)
    // E le localita italiane sulla versione italiana, dove il gabarito comune elencava
    // «graminacee, betulla e ambrosia». Misurato il 06.10.2026 con l'intenzione allergica
    // davanti: allergia graminacee 23,8 · allergia parietaria 4,2 · allergia ambrosia 3,2 ·
    // allergia betulla 1,2. Il titolo nominava la prima e l'ULTIMA e lasciava fuori la seconda —
    // e il fatto concorda, perche la parietaria tiene banco da febbraio a novembre mentre la
    // betulla in Italia conta solo in alcune zone alpine. Vedi lib/seo/it-city-copy.
    ?? itViewTitle("pollen", cityTitle, lang, city)
  // En español el polen se busca por sus especies, y dos de ellas no salen en ninguna otra
  // lista: medido el 06.10.2026 en «polen madrid», las asociadas piden gramíneas, OLIVO y
  // ARIZÓNICAS, además de «niveles de polen hoy». El olivo es específicamente español y no
  // estaba escrito en ninguna parte del sitio. Puerta lengua + país, como las hermanas.
    ?? esViewTitle("pollen", cityTitle, lang, city)
    // Και στα ελληνικά, για το ίδιο ακριβώς σφάλμα: ο κοινός τίτλος έλεγε «{city}: πρόγνωση
    // γύρης — αγρωστώδη, σημύδα και αμβροσία». Η ΣΗΜΥΔΑ είναι δέντρο της βόρειας Ευρώπης και η
    // ΑΜΒΡΟΣΙΑ περιθωριακή στην Ελλάδα· καμία δεν κυριαρχεί σε ελληνικό δελτίο γύρης. Το
    // ελληνικό φάσμα το κρατούν το κυπαρίσσι, η ελιά, η παριετάρια και τα αγρωστώδη — στη
    // Θεσσαλονίκη έξι taxa κάνουν το 84 με 93 τοις εκατό της συνολικής γύρης του αέρα. Η ελιά
    // ήταν μέσα στα δεδομένα της σελίδας και έξω από τον τίτλο. Δες lib/seo/el-city-copy.
    ?? elViewTitle("pollen", cityTitle, lang, city)
        // Et en français pour les communes françaises, où il manquait l'INTENTION et non le taxon :
    // mesuré le 08.10.2026 sur « pollen lyon », le bloc « Autres questions » demande « Quel
    // pollen en ce moment à Lyon ? » et « Quel est le pire mois pour les allergies ? », les
    // titres en tête sont « Allergies aux pollens », « Carte des risques d'allergies au pollen »
    // et « Le bulletin allergo-pollinique ». Le taxon dit de quoi il s'agit, « allergie » dit
    // pourquoi on cherche. Voir lib/seo/fr-city-copy (frViewTitle).
    ?? frViewTitle("pollen", cityTitle, lang, city)
    ?? ps(lang, "pollen.metaTitle", { city: cityTitle });
  // Deutsche Orte auf der deutschen Fassung fuehren ihren eigenen Absatz als Lead; sonst steht
  // hier fuer jede Stadt dieselbe Vorlage. Siehe lib/seo/de-city-copy (deVerticalLead).
  // …e o mesmo para o paragrafo portugues, que e tambem o primeiro paragrafo do corpo: o que
  // o leitor le na SERP e o que esta na pagina. Ver lib/seo/pt-city-copy (ptCityCopy).
  const description = composeMetaDesc(
        // Y el español, por el mismo motivo: sin esta línea el párrafo español estaba en el cuerpo
    // de la página y NO en el fragmento, de modo que Google leía la plantilla cortada a 160
    // caracteres mientras el lector veía el olivo y las arizónicas. Véase lib/seo/es-city-copy.
    alpineCityCopy("pollen", lang, city) ?? deVerticalLead("pollen", lang, city) ?? ptCityCopy("pollen", lang, city) ?? brCityCopy("pollen", lang, city) ?? lusoCityCopy("pollen", lang, city) ?? itCityCopy("pollen", lang, city) ?? esCityCopy("pollen", lang, city) ?? elCityCopy("pollen", lang, city),
    // Και η ουρά, όχι μόνο ο οδηγός: η κοινή ελληνική γράφει «γύρη από αγρωστώδη, σημύδα,
    // αρτεμισία, αμβροσία, ελιά και σκλήθρα», και μετρημένο στις 07.10.2026 έφτανε ως τη σημύδα
    // και την αρτεμισία μέσα στο απόσπασμα για τη Θεσσαλονίκη και τη Ρόδο — δηλαδή ακριβώς τα
    // βορειοευρωπαϊκά είδη που βγήκαν από τον τίτλο. Δες lib/seo/el-city-copy (elViewDesc).
    elViewDesc("pollen", cityLoc, lang, city) ?? ps(lang, "pollen.metaDesc", { city: cityLoc, country: countryLoc }),
  );
  const path = cityPath(city).replace("/weather/", "/pollen/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const covered = isPollenCoverage(city.lat, city.lon);
  const ext = covered ? await getAirExtCached(city.lat, city.lon) : null;
  const robots = cityDataRobotsLang(city, covered && hasPollenData(ext), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "pollen", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "pollen", cc: city.countryCode }) },
  };
}

export default async function LocalizedPollenPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <Pollen city={city} lang={lang} slug={slug} />;
}
