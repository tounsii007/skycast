// Shared SEO content registry for the interactive APP-VIEW pages (/aviation, /map,
// /hourly, /severe, …). These views share /pro's problem: the live board is a client
// component (often geolocation-gated) that renders only skeletons in SSR, so the page
// ships almost no crawlable content and no structured data.
//
// This registry supplies, per view: a WebApplication node (softwareAppLd), a short
// crawlable intro (lead + metric-group cards) and a compact FAQ — rendered SERVER-side
// / outside any load gate by ViewJsonLd + ViewIntro + ViewFaq. Copy is editorial prose
// kept OUT of the i18n-coverage gate (like pro-faq): English is canonical, other langs
// are added in batches and fall back to English. The app-views are client-localized
// (a /de/<view> URL serves SSR-identical English HTML consolidated via a self-canonical
// to /<view>), so English SSR copy is the correct indexable surface.
//
// NOTE: this module is imported by CLIENT components (ViewIntro/ViewFaq), so it must
// stay free of any server-only import (e.g. ./jsonld → ./locations pulls in the
// server-only place dataset). The WebApplication node is assembled in ViewJsonLd (a
// server component) from viewApp() below, not here.

export interface ViewIntroGroup {
  label: string;
  text: string;
}
export interface ViewIntroContent {
  lead: string;
  groups: ViewIntroGroup[];
}
export interface ViewFaqItem {
  q: string;
  a: string;
}
export interface ViewSeoEntry {
  /** WebApplication node fields. path defaults to `/<key>`. */
  app: { name: string; description: string; features: string[]; path?: string };
  /** Localized intro copy, keyed by lang. `en` is required. */
  intro: Record<string, ViewIntroContent>;
  /** Localized FAQ, keyed by lang. `en` is required. Empty array = no FAQ block. */
  faq: Record<string, ViewFaqItem[]>;
}

export const VIEW_SEO: Record<string, ViewSeoEntry> = {
  aviation: {
    app: {
      name: "Aviation Weather",
      description:
        "Aviation weather board: flight category (VFR/MVFR/IFR/LIFR), cloud ceiling, visibility, surface and crosswind, gusts and QNH pressure for airports and any coordinate.",
      features: [
        "Flight category VFR / MVFR / IFR / LIFR",
        "Cloud ceiling & visibility",
        "Surface wind, gusts & crosswind",
        "QNH pressure & density-altitude context",
      ],
    },
    intro: {
      en: {
        lead: "The aviation weather view distils the forecast for an airport or any coordinate into the signals a pilot briefs before a flight — the flight category, what is driving it, and the wind you will actually land in. Every value is computed live from the latest model run via Open-Meteo and grouped into three themes:",
        groups: [
          { label: "Flight category", text: "VFR, MVFR, IFR or LIFR derived from the estimated cloud ceiling and visibility — the board always shows the more limiting of the two." },
          { label: "Ceiling & visibility", text: "Cloud base height and horizontal visibility, the two inputs that decide whether a flight stays visual or needs instruments." },
          { label: "Wind & pressure", text: "Surface wind and gusts with a runway crosswind context, plus QNH pressure for altimeter setting." },
        ],
      },
      de: {
        lead: "Die Flugwetter-Ansicht verdichtet die Vorhersage für einen Flugplatz oder beliebige Koordinaten auf die Signale, die ein Pilot vor dem Flug briefingt — die Flugkategorie, ihre Ursache und den Wind, in dem tatsächlich gelandet wird. Jeder Wert wird live aus dem neuesten Modelllauf über Open-Meteo berechnet und in drei Themen gruppiert:",
        groups: [
          { label: "Flugkategorie", text: "VFR, MVFR, IFR oder LIFR aus geschätzter Wolkenuntergrenze und Sicht — angezeigt wird stets der einschränkendere der beiden Werte." },
          { label: "Untergrenze & Sicht", text: "Wolkenbasis-Höhe und horizontale Sicht, die beiden Größen, die über Sicht- oder Instrumentenflug entscheiden." },
          { label: "Wind & Druck", text: "Bodenwind und Böen mit Seitenwind-Kontext für die Piste, dazu QNH-Druck für die Höhenmesser-Einstellung." },
        ],
      },
    },
    faq: {
      en: [
        { q: "What do the flight categories VFR, MVFR, IFR and LIFR mean?", a: "They classify flying conditions from the estimated cloud ceiling and visibility: VFR is clear, MVFR is marginal, IFR requires instruments and LIFR is the most restrictive. The board always shows the more limiting of the two." },
        { q: "How are the ceiling and visibility estimated?", a: "They come from numerical weather-model output via Open-Meteo — cloud base height and horizontal visibility for your exact location. They are model estimates for planning, not an observed METAR from the airport." },
        { q: "Does this replace an official aviation weather briefing?", a: "No. It is a planning aid computed from forecast models. Always obtain the official METAR, TAF and NOTAM briefing from your aviation authority before flight." },
        { q: "Where does the data come from and how often is it updated?", a: "It is computed from numerical weather-model data via Open-Meteo and refreshes automatically, reflecting the latest available model run for your chosen location." },
      ],
      de: [
        { q: "Was bedeuten die Flugkategorien VFR, MVFR, IFR und LIFR?", a: "Sie klassifizieren die Flugbedingungen aus geschätzter Wolkenuntergrenze und Sicht: VFR ist frei, MVFR grenzwertig, IFR erfordert Instrumente und LIFR ist am stärksten eingeschränkt. Angezeigt wird stets der einschränkendere der beiden Werte." },
        { q: "Wie werden Untergrenze und Sicht geschätzt?", a: "Sie stammen aus numerischen Wettermodell-Daten über Open-Meteo — Wolkenbasis-Höhe und horizontale Sicht für Ihren genauen Ort. Es sind Modellschätzungen zur Planung, kein beobachtetes METAR des Flugplatzes." },
        { q: "Ersetzt das ein amtliches Flugwetter-Briefing?", a: "Nein. Es ist eine Planungshilfe aus Vorhersagemodellen. Holen Sie vor dem Flug stets das amtliche METAR-, TAF- und NOTAM-Briefing Ihrer Luftfahrtbehörde ein." },
        { q: "Woher stammen die Daten und wie oft werden sie aktualisiert?", a: "Sie werden aus numerischen Wettermodell-Daten über Open-Meteo berechnet und aktualisieren sich automatisch; jeder Wert spiegelt den neuesten verfügbaren Modelllauf für Ihren gewählten Ort wider." },
      ],
    },
  },
};

function pick<T>(byLang: Record<string, T>, lang: string): T {
  return byLang[lang] ?? byLang[lang.split("-")[0]] ?? byLang.en;
}

/** Intro copy for a view + locale, falling back to the base language then English. */
export function viewIntro(key: string, lang: string): ViewIntroContent | null {
  const e = VIEW_SEO[key];
  return e ? pick(e.intro, lang) : null;
}

/** FAQ items for a view + locale (English fallback). Empty array if none. */
export function viewFaqItems(key: string, lang: string): ViewFaqItem[] {
  const e = VIEW_SEO[key];
  return e ? pick(e.faq, lang) : [];
}

/** WebApplication fields for a view (consumed by ViewJsonLd, a server component). */
export function viewApp(key: string): { name: string; description: string; path: string; features: string[] } | null {
  const e = VIEW_SEO[key];
  if (!e) return null;
  return { name: e.app.name, description: e.app.description, path: e.app.path ?? `/${key}`, features: e.app.features };
}
