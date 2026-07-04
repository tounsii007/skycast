import type { LegalSection } from "@/components/legal/LegalPage";
import { SITE, altLanguages } from "@/lib/seo";

// Canonical + hreflang (incl. x-default) for a trust page — same slug across all locales,
// so aliases never compete and Google understands the language set.
export function legalAlternates(locale: string, slug: string) {
  return {
    canonical: `${SITE}/${locale}/${slug}`,
    languages: altLanguages((x) => `/${x}/${slug}`),
  };
}

// Content for the trust/legal pages. German is authoritative (wettergetter.de is under German
// jurisdiction); English is served to every non-de locale. Owner-specific imprint/contact
// values come from env so nothing personal is hardcoded:
//   NEXT_PUBLIC_CONTACT_EMAIL, NEXT_PUBLIC_IMPRINT_NAME/_ADDRESS/_CITY/_COUNTRY
const email = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
const imp = {
  name: (process.env.NEXT_PUBLIC_IMPRINT_NAME ?? "").trim(),
  address: (process.env.NEXT_PUBLIC_IMPRINT_ADDRESS ?? "").trim(),
  city: (process.env.NEXT_PUBLIC_IMPRINT_CITY ?? "").trim(),
  country: (process.env.NEXT_PUBLIC_IMPRINT_COUNTRY ?? "").trim(),
};
const isDe = (l: string) => l === "de";
const TODO_DE = "[Bitte in den Umgebungsvariablen ergänzen]";
const TODO_EN = "[Please set in the environment variables]";

export interface LegalDoc { title: string; subtitle?: string; updated: string; sections: LegalSection[] }

export function aboutDoc(locale: string): LegalDoc {
  if (isDe(locale)) return {
    title: "Über WetterGetter",
    subtitle: "Wer dahintersteht, woher die Daten kommen und wie wir sie aufbereiten.",
    updated: "Stand: Juli 2026",
    sections: [
      { h: "Unsere Mission", p: ["WetterGetter.de macht präzise, ehrliche Wettervorhersagen für Orte weltweit zugänglich — in 15 Sprachen, ohne Datenverkauf, mit einer aufgeräumten Oberfläche statt Werbe-Überladung. Von der Weltstadt bis zum kleinen Ortsteil."] },
      { h: "Woher die Daten kommen", p: ["Wir aggregieren etablierte, offene Wetter- und Geodatenquellen und bereiten sie einheitlich auf:"],
        list: [
          "Wettervorhersage: Open-Meteo (u. a. ICON/DWD, GFS, ECMWF-Modelle)",
          "Amtliche Unwetterwarnungen: Deutscher Wetterdienst (DWD) via Bright Sky",
          "Regenradar: RainViewer · Satellitenbild: NASA GIBS (MODIS)",
          "Luftqualität & Pollen: Open-Meteo Air-Quality (CAMS)",
          "Orte & Geokodierung: GeoNames und OpenStreetMap (Nominatim)",
        ] },
      { h: "Wie wir arbeiten", p: ["Wo mehrere Modelle vorliegen, zeigen wir einen Modellvergleich und kennzeichnen die Übereinstimmung, statt eine einzelne Zahl als Gewissheit zu verkaufen. Ortsseiten werden nach Substanz gefiltert: bedeutende Orte werden indexiert, sehr kleine Fragmente bleiben bewusst außen vor — für Qualität statt Masse."] },
      { h: "Finanzierung", p: ["WetterGetter ist werbefinanziert. Anzeigen werden dezent zwischen Inhalten platziert und respektieren deine Einwilligung (Google Consent Mode v2). Deine Wetterdaten stehen immer im Vordergrund."] },
      { h: "Kontakt", p: [email ? `Fragen, Feedback, Korrekturen: ${email}` : "Kontaktangaben werden ergänzt (siehe Impressum)."] },
    ],
  };
  return {
    title: "About WetterGetter",
    subtitle: "Who is behind it, where the data comes from, and how we prepare it.",
    updated: "Last updated: July 2026",
    sections: [
      { h: "Our mission", p: ["WetterGetter.de makes precise, honest weather forecasts accessible for places worldwide — in 15 languages, without selling data, with a clean interface instead of ad clutter. From major cities to small districts."] },
      { h: "Where the data comes from", p: ["We aggregate established, open weather and geo sources and normalise them:"],
        list: [
          "Forecast: Open-Meteo (ICON/DWD, GFS, ECMWF models)",
          "Official severe-weather warnings: German Weather Service (DWD) via Bright Sky",
          "Rain radar: RainViewer · Satellite: NASA GIBS (MODIS)",
          "Air quality & pollen: Open-Meteo Air Quality (CAMS)",
          "Places & geocoding: GeoNames and OpenStreetMap (Nominatim)",
        ] },
      { h: "How we work", p: ["Where several models exist, we show a model comparison and label the agreement instead of selling a single number as certainty. Place pages are filtered by substance: meaningful places are indexed, tiny fragments are deliberately left out — quality over quantity."] },
      { h: "Funding", p: ["WetterGetter is ad-supported. Ads sit discreetly between content blocks and respect your consent (Google Consent Mode v2). Your weather data always comes first."] },
      { h: "Contact", p: [email ? `Questions, feedback, corrections: ${email}` : "Contact details will be added (see the imprint)."] },
    ],
  };
}

export function privacyDoc(locale: string): LegalDoc {
  const contact = email || (isDe(locale) ? TODO_DE : TODO_EN);
  if (isDe(locale)) return {
    title: "Datenschutzerklärung",
    updated: "Stand: Juli 2026",
    sections: [
      { h: "Verantwortlicher", p: [`Verantwortlich für die Datenverarbeitung auf dieser Website: ${imp.name || TODO_DE}. Kontakt: ${contact}. Weitere Angaben im Impressum.`] },
      { h: "Standortdaten", p: ["Wenn du die Standorterkennung nutzt, fragt dein Browser deine Position ab und übermittelt sie an uns, um lokales Wetter anzuzeigen. Die Koordinaten werden zur Auflösung von Ort und Straße verwendet (u. a. via OpenStreetMap Nominatim) und gecacht; wir legen kein Bewegungsprofil an. Grundlage: deine Einwilligung bzw. deine aktive Anforderung."] },
      { h: "Cookies & Einwilligung", p: ["Wir setzen technisch notwendige Speicherung (z. B. deine Einstellungen) sowie – nur mit deiner Einwilligung – Statistik- und Werbe-Cookies ein. Die Steuerung erfolgt über Google Consent Mode v2: standardmäßig sind Werbe- und Statistik-Signale auf \"denied\" gesetzt, bis du zustimmst. Du kannst deine Auswahl jederzeit über \"Cookie-Einstellungen\" im Footer widerrufen oder ändern."] },
      { h: "Werbung (Google AdSense)", p: ["Zur Finanzierung zeigen wir Anzeigen von Google AdSense. Personalisierte Anzeigen werden nur mit deiner Einwilligung ausgeliefert; ohne Einwilligung werden – soweit möglich – nur nicht-personalisierte Anzeigen gezeigt und Werbe-Identifikatoren reduziert (ads_data_redaction). Anbieter: Google Ireland Ltd."] },
      { h: "Reichweitenmessung", p: ["Wir erfassen anonyme Performance-Kennzahlen (Core Web Vitals) in eigener Datenbank, um die App zu verbessern. Es werden keine personenbezogenen Profile gebildet und keine Daten an Dritte verkauft."] },
      { h: "Newsletter", p: ["Wenn du unseren Newsletter abonnierst, verarbeiten wir deine E-Mail-Adresse ausschließlich zum Versand. Grundlage ist deine Einwilligung im Double-Opt-in-Verfahren (Bestätigung per E-Mail). Du kannst dich jederzeit über den Abmeldelink oder per Nachricht an uns abmelden; deine Einwilligung wirkt dann für die Zukunft nicht mehr."] },
      { h: "Datenempfänger", p: ["Zur Bereitstellung der Dienste werden Anfragen an unsere Datenquellen gestellt (Open-Meteo, RainViewer, NASA GIBS, OpenStreetMap/Nominatim, DWD/Bright Sky). Dabei kann technisch bedingt deine IP-Adresse übermittelt werden."] },
      { h: "Deine Rechte", p: ["Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie auf Beschwerde bei einer Aufsichtsbehörde. Erteilte Einwilligungen kannst du jederzeit mit Wirkung für die Zukunft widerrufen.", `Kontakt für Datenschutzanliegen: ${contact}.`] },
    ],
  };
  return {
    title: "Privacy Policy",
    updated: "Last updated: July 2026",
    sections: [
      { h: "Controller", p: [`Responsible for data processing on this website: ${imp.name || TODO_EN}. Contact: ${contact}. See the imprint for details.`] },
      { h: "Location data", p: ["When you use location detection, your browser requests your position and sends it to us to show local weather. Coordinates are used to resolve place and street (e.g. via OpenStreetMap Nominatim) and cached; we do not build movement profiles. Basis: your consent / your active request."] },
      { h: "Cookies & consent", p: ["We use technically necessary storage (e.g. your settings) and — only with your consent — analytics and advertising cookies, controlled via Google Consent Mode v2. Advertising and analytics signals default to \"denied\" until you agree. You can withdraw or change your choice any time via \"Cookie settings\" in the footer."] },
      { h: "Advertising (Google AdSense)", p: ["We show Google AdSense ads to fund the service. Personalised ads are served only with your consent; without consent we serve non-personalised ads where possible and reduce ad identifiers (ads_data_redaction). Provider: Google Ireland Ltd."] },
      { h: "Analytics", p: ["We collect anonymous performance metrics (Core Web Vitals) in our own database to improve the app. No personal profiles are built and no data is sold to third parties."] },
      { h: "Newsletter", p: ["If you subscribe to our newsletter, we process your email address solely to send it. The basis is your consent via double opt-in (confirmation by email). You can unsubscribe any time via the unsubscribe link or by contacting us; your consent then no longer applies going forward."] },
      { h: "Data recipients", p: ["To provide the service, requests are made to our data sources (Open-Meteo, RainViewer, NASA GIBS, OpenStreetMap/Nominatim, DWD/Bright Sky). Your IP address may be transmitted for technical reasons."] },
      { h: "Your rights", p: ["You have the right to access, rectification, erasure, restriction, portability and objection, and to lodge a complaint with a supervisory authority. You can withdraw consent at any time with future effect.", `Privacy contact: ${contact}.`] },
    ],
  };
}

export function imprintDoc(locale: string): LegalDoc {
  const todo = isDe(locale) ? TODO_DE : TODO_EN;
  const lines = [
    imp.name || todo,
    imp.address || todo,
    [imp.city, imp.country].filter(Boolean).join(", ") || todo,
  ];
  if (isDe(locale)) return {
    title: "Impressum",
    updated: "Angaben gemäß § 5 TMG",
    sections: [
      { h: "Diensteanbieter", list: lines },
      { h: "Kontakt", p: [email ? `E-Mail: ${email}` : `E-Mail: ${TODO_DE}`] },
      { h: "Verantwortlich für den Inhalt", p: [imp.name || TODO_DE] },
      { h: "Haftung & Urheberrecht", p: ["Wetterdaten stammen von Drittanbietern (siehe \"Über WetterGetter\") und werden ohne Gewähr bereitgestellt. Trotz sorgfältiger Aufbereitung übernehmen wir keine Haftung für die Richtigkeit, Vollständigkeit und Aktualität. Inhalte und Werke auf diesen Seiten unterliegen dem Urheberrecht."] },
    ],
  };
  return {
    title: "Imprint",
    updated: "Information pursuant to § 5 TMG (German law)",
    sections: [
      { h: "Service provider", list: lines },
      { h: "Contact", p: [email ? `Email: ${email}` : `Email: ${TODO_EN}`] },
      { h: "Responsible for content", p: [imp.name || TODO_EN] },
      { h: "Liability & copyright", p: ["Weather data comes from third parties (see \"About WetterGetter\") and is provided without warranty. Despite careful preparation we assume no liability for accuracy, completeness or timeliness. Content on these pages is subject to copyright."] },
    ],
  };
}
