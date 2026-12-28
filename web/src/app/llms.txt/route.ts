import { SITE_URL } from "@/lib/site";
import { LANG_COUNT } from "@/lib/seo/i18n-seo";

// Public resource directory. Search crawler policy is served separately at /robots.txt.
export const dynamic = "force-static";

const BODY = `# Weathervio
> Weather forecasts, official weather warnings, climate information and travel weather in ${LANG_COUNT} languages.

## About
Forecast coverage varies by location and data source. Location pages show the available forecast period and attribute the data when the source is known.

- [About Weathervio and its data sources](${SITE_URL}/about)
- [Contact and corrections](${SITE_URL}/contact)

## Data sources
- Weather forecasts can use Open-Meteo and MET Norway. The source and available forecast period vary by location.
- Official severe-weather warnings come from the responsible weather agencies. See the warning page for the issuing authority and validity period.

## Main resources
- [Berlin weather forecast](${SITE_URL}/weather/germany/berlin)
- [Weather map](${SITE_URL}/weather-map)
- [Hourly forecast](${SITE_URL}/hourly-weather)
- [Air quality](${SITE_URL}/air-quality)
- [Pollen](${SITE_URL}/pollen)
- [Severe-weather warnings](${SITE_URL}/severe-weather)
- [Climate](${SITE_URL}/climate)
- [Weather history](${SITE_URL}/weather-history)
- [Weather comparison](${SITE_URL}/weather-compare)
- [Best time to visit](${SITE_URL}/best-time-to-visit)
- [Travel weather](${SITE_URL}/travel-weather)
- [Beach weather](${SITE_URL}/beach-weather)
- [Ski weather](${SITE_URL}/ski-weather)
- [Mountain weather](${SITE_URL}/mountains)
- [Surf spots](${SITE_URL}/surf-spots)
- [Weather Copilot](${SITE_URL}/weather-copilot)
- [German weather forecast for Berlin](${SITE_URL}/de/weather/germany/berlin)
- [French weather forecast for Berlin](${SITE_URL}/fr/weather/germany/berlin)
- [Browse cities](${SITE_URL}/weather-cities)
- [Browse countries](${SITE_URL}/weather-countries)

## Policies
- [Privacy](${SITE_URL}/privacy)
- [Imprint](${SITE_URL}/imprint)

## Citation
Link to the specific location, forecast or warning page. Include the relevant local date and time, and attribute the displayed data source when available.
`;

export function GET() {
  return new Response(BODY, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800",
    },
  });
}
