// SERVER-ONLY — die crawlbaren Staedtelisten mit LIVE-Werten auf den Hubs /pollen und
// /air-quality.
//
// Die Ortsseiten rendern diese Listen seit langem („Luftqualitaet in Deutschland",
// „Weltweit"); der Hub darueber hatte keine einzige. Genau hier faellt das am meisten ins
// Gewicht: der Hub ist die Seite, die aus der Navigation heraus gecrawlt wird, und er hat die
// Linkkraft, die die Ortsseiten brauchen.
//
// Zwei Listen: das groesste Land der Seitensprache (lang-market) und eine Weltreihe. Beide
// mit einem einzigen gebuendelten Luftaufruf (getAirBriefs) — faellt der aus, bleiben die
// Links stehen und nur die Plaketten fehlen.
//
// Pollen ist CAMS-Europa: ausserhalb der Domaene traegt eine Landesliste keine Messwerte, und
// eine Reihe stummer Chips ist keine Antwort. Die Landesliste entfaellt dort ganz, die
// Weltreihe zieht ohnehin nur aus den abgedeckten Laendern.
import { topCitiesOf } from "@/lib/db/seo";
import { getAirBriefs, type AirBrief } from "@/lib/forecast-server";
import { AIR_LINK_POOL, POLLEN_CC, oneCountryEach, spreadPool } from "@/lib/air-city-pool";
import { AirCityList, type AirCityItem } from "@/components/seo/AirCityList";
import { marketCc } from "@/lib/seo/lang-market";
import { localizedCountry } from "@/lib/place-i18n";
import { countryName } from "@/lib/seo/place-format";
import { aqiUi, pollenUi } from "@/lib/seo/seo-page-labels";
import type { PageLang } from "@/lib/seo/i18n-seo";

export async function HubAirCities({ kind, lang, prefix }: { kind: "pollen" | "air-quality"; lang: PageLang; prefix: string }) {
  const cc = marketCc(lang);
  const pollen = kind === "pollen";
  const wantsCountry = !pollen || POLLEN_CC.has(cc);

  let countrySrc: Awaited<ReturnType<typeof topCitiesOf>> = [];
  if (wantsCountry) {
    try {
      countrySrc = (await topCitiesOf(cc, 12)).slice(0, 12);
    } catch {
      // Ortsverzeichnis beim Bauen nicht erreichbar (der dokumentierte „build-time empty
      // lists"-Fall) → nur die Weltreihe, und die naechste ISR-Runde holt die Landesliste nach.
      countrySrc = [];
    }
  }
  const worldSrc = pollen
    ? oneCountryEach(AIR_LINK_POOL.filter((c) => POLLEN_CC.has(c.countryCode) && c.countryCode !== cc), 12)
    : spreadPool(AIR_LINK_POOL.filter((c) => c.countryCode !== cc), 12);

  let briefs: (AirBrief | null)[] = [];
  try {
    briefs = await getAirBriefs([...countrySrc, ...worldSrc].map((c) => ({ lat: c.lat, lon: c.lon })));
  } catch {
    briefs = [];
  }
  const toItem = (
    c: { name: string; countryCode: string; lat: number; lon: number; slug?: string; shadowed?: boolean; region?: string },
    i: number,
  ): AirCityItem => ({ name: c.name, countryCode: c.countryCode, lat: c.lat, lon: c.lon, slug: c.slug, shadowed: c.shadowed, region: c.region, brief: briefs[i] ?? null });

  const country = localizedCountry(cc, lang, countryName(cc));
  const inCountry = (pollen ? pollenUi(lang, "inCountry") : aqiUi(lang, "inCountry")).replace("{country}", country);
  const worldwide = pollen ? pollenUi(lang, "worldwide") : aqiUi(lang, "worldwide");

  return (
    <>
      {countrySrc.length > 0 && (
        <AirCityList kind={kind} heading={inCountry} items={countrySrc.map((c, i) => toItem(c, i))} lang={lang} prefix={prefix} />
      )}
      <AirCityList
        kind={kind}
        heading={worldwide}
        items={worldSrc.map((c, i) => toItem(c, countrySrc.length + i))}
        lang={lang}
        prefix={prefix}
      />
    </>
  );
}
