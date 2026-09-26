/**
 * DER TITEL NENNT DAS LAND IN DER SPRACHE DER SEITE.
 *
 * Live am 21.09.2026: <title> "Bestes Wetter in Germany gerade jetzt" ueber dem H1 "Bestes Wetter
 * in Deutschland gerade jetzt" — generateMetadata nahm den englischen Namen, BestWeather den
 * lokalisierten. Betroffen waren Titel, Beschreibung und OG-Karte in allen 33 Sprachen.
 */
import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/db/seo", () => ({
  countryCodeForSlug: async (slug: string) => ({ germany: "DE", portugal: "PT" } as Record<string, string>)[slug],
}));

import { generateMetadata } from "./page";

async function meta(lang: string, region: string) {
  return generateMetadata({ params: Promise.resolve({ lang, region }) });
}

describe("best-weather/[region] · Metadaten", () => {
  it("de: Deutschland, nicht Germany — in Titel, Beschreibung und OG", async () => {
    const m = await meta("de", "germany");
    expect(String(m.title)).toContain("Deutschland");
    expect(String(m.title)).not.toContain("Germany");
    expect(String(m.description)).toContain("Deutschland");
    expect(String(m.openGraph?.title)).toContain("Deutschland");
  });

  it("fr: die Praeposition passt zum Land (au Portugal)", async () => {
    const m = await meta("fr", "portugal");

    // Der TITEL traegt seit v1.35.18 keine Praeposition mehr: er steht in Apposition,
    // "{country} — la meilleure météo en ce moment, …". Genau das war der Zweck — ein Name am
    // Anfang kontrahiert mit nichts, und der Titel passte vorher fuer 2,4 % der Laender nicht in
    // die SERP-Zeile. Er muss das Land aber weiterhin nennen, und er darf es nicht falsch
    // anbinden, falls jemand die Praeposition wieder einbaut.
    expect(String(m.title)).toContain("Portugal");
    expect(String(m.title)).not.toContain("en Portugal");

    // Die BESCHREIBUNG traegt sie weiter ("Où fait-il le plus beau en {country} …"), ebenso die
    // H1. Die Kontraktion bleibt also gepinnt — und zwar dort, wo sie wirklich stattfindet. Das
    // ist der Fehler, den dieser Test gefunden hat, und er bleibt abgedeckt.
    expect(String(m.description)).toContain("au Portugal");
    expect(String(m.description)).not.toContain("en Portugal");
  });
});
