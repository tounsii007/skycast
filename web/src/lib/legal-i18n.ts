// Localized copy for the legal / info pages (imprint, privacy, contact) and the
// cookie-consent banner. DELIBERATELY SEPARATE from the gated EXTRA/STRINGS tables
// (lib/i18n-extra.ts), so new languages can be filled in incrementally without the
// 30-locale coverage hard-gate turning CI red between iterations. `legalT` falls back
// to English for any locale/key not yet translated, so every page renders correctly
// in every language from day one; non-EN languages are added batch by batch.
//
// Keys cover: imprint.*, contact.*, privacy.*, cookie.*, foot.* (the new footer links)
// and legal.updated.

export type LegalDict = Record<string, string>;

/** Display date shown as "last updated" on the legal pages (kept static so SSR and
 *  client agree — no hydration mismatch). Bump when the legal copy materially changes. */
export const LEGAL_UPDATED = "2026-06-27";

const en: LegalDict = {
  "legal.updated": "Last updated",

  // Footer / nav labels
  "foot.imprint": "Imprint",
  "foot.privacy": "Privacy",
  "foot.contact": "Contact",
  "foot.legal": "Legal",

  // ── Imprint ────────────────────────────────────────────────────────────────
  "imprint.h1": "Imprint",
  "imprint.intro": "Information pursuant to § 5 of the German Telemedia Act (TMG) and the provider identification obligations of other jurisdictions.",
  "imprint.operatorH": "Operator",
  "imprint.contactH": "Contact",
  "imprint.email": "Email",
  "imprint.addressH": "Address",
  "imprint.addressTodo": "A postal address is provided on request and will be published here before commercial launch.",
  "imprint.responsibleH": "Responsible for content",
  "imprint.responsible": "The operator named above is responsible for the editorial content of this website.",
  "imprint.disclaimerH": "Liability for content",
  "imprint.disclaimer": "The contents of this site were created with the greatest care. Weather data is provided for general information only and may be inaccurate or delayed; it is no substitute for an official warning from your national weather service. We accept no liability for decisions taken on the basis of this information.",
  "imprint.linksH": "Liability for links",
  "imprint.links": "This site contains links to external websites over whose content we have no control. We accept no liability for such third-party content; the respective provider is always responsible.",
  "imprint.dataH": "Data protection",
  "imprint.data": "How we handle personal data is described in our Privacy Policy.",

  // ── Contact ────────────────────────────────────────────────────────────────
  "contact.h1": "Contact",
  "contact.intro": "We are happy to hear from you — questions, feedback, data-protection requests or corrections to a place are all welcome.",
  "contact.emailH": "Email us",
  "contact.emailBody": "The fastest way to reach us is by email. Click the address below to open your mail app.",
  "contact.responseH": "Response time",
  "contact.responseBody": "We read every message and usually reply within a few business days.",
  "contact.privacyH": "Data-protection requests",
  "contact.privacyBody": "For access, correction or deletion of your data, please write to the email above with the subject \"Privacy\". See our Privacy Policy for details.",

  // ── Privacy ────────────────────────────────────────────────────────────────
  "privacy.h1": "Privacy Policy",
  "privacy.intro": "This policy explains what data SkyCast processes when you use this website, why, and the rights you have. We designed SkyCast to need as little personal data as possible.",
  "privacy.controllerH": "Controller",
  "privacy.controllerBody": "The controller responsible for data processing on this website is the operator named in the Imprint, reachable at the contact email there.",
  "privacy.dataH": "What we process",
  "privacy.dataBody": "SkyCast has no user accounts and no login. Your preferences (language, units, favourites, recent searches) are stored only in your own browser (local storage) and never sent to us.",
  "privacy.logsH": "Server log data",
  "privacy.logsBody": "When you open a page, our hosting provider automatically processes technical data sent by your browser — IP address, date and time, the page requested, referrer and user agent — to deliver the site securely and detect abuse. This is based on our legitimate interest (Art. 6(1)(f) GDPR) and these logs are retained only for a short period.",
  "privacy.locationH": "Location",
  "privacy.locationBody": "If you use \"my location\", your browser asks for your permission and the coordinates are used once to fetch the local forecast. We do not store your precise location on our servers.",
  "privacy.cookiesH": "Cookies & local storage",
  "privacy.cookiesBody": "SkyCast itself uses no tracking cookies. We use your browser's local storage to remember your settings. Third-party services (see below) may set cookies; where consent is required, the cookie banner lets you accept or reject them.",
  "privacy.adsH": "Advertising (Google AdSense)",
  "privacy.adsBody": "This site may display ads via Google AdSense. Google and its partners may use cookies and similar technologies to show and measure ads. In the EEA/UK/Switzerland, personalised advertising is shown only with your consent (collected via the cookie banner); otherwise ads are non-personalised. You can review Google's practices at policies.google.com/technologies/ads and manage settings at adssettings.google.com.",
  "privacy.thirdH": "Third-party data sources",
  "privacy.thirdBody": "To deliver forecasts and maps, your request triggers calls to weather and map providers (e.g. Open-Meteo, MET Norway, and the map-tile providers). These providers receive the technical request data needed to serve the response. We choose providers that handle data responsibly.",
  "privacy.rightsH": "Your rights",
  "privacy.rightsBody": "Under the GDPR you have the right to access, rectification, erasure, restriction, data portability and to object to processing, and to lodge a complaint with a supervisory authority. To exercise any right, contact us using the details in the Imprint.",
  "privacy.basisH": "Legal bases",
  "privacy.basisBody": "We process data on the basis of our legitimate interest in operating a secure, functional service (Art. 6(1)(f) GDPR) and, where applicable, your consent (Art. 6(1)(a) GDPR), which you can withdraw at any time.",
  "privacy.retentionH": "Retention",
  "privacy.retentionBody": "We keep personal data only as long as necessary for the purposes above or as required by law. Settings in your browser remain until you clear them.",
  "privacy.changesH": "Changes to this policy",
  "privacy.changesBody": "We may update this policy as the service evolves. The date above shows the latest version.",
  "privacy.contactH": "Contact",
  "privacy.contactBody": "For any privacy question or request, please use the contact details in the Imprint.",

  // ── Cookie consent banner ────────────────────────────────────────────────────
  "cookie.title": "We value your privacy",
  "cookie.msg": "We use local storage for your settings. With your consent, we and Google also use cookies to show personalised ads and measure them. You can change your choice anytime.",
  "cookie.accept": "Accept all",
  "cookie.reject": "Reject non-essential",
  "cookie.learnMore": "Privacy Policy",
};

const de: LegalDict = {
  "legal.updated": "Zuletzt aktualisiert",

  "foot.imprint": "Impressum",
  "foot.privacy": "Datenschutz",
  "foot.contact": "Kontakt",
  "foot.legal": "Rechtliches",

  "imprint.h1": "Impressum",
  "imprint.intro": "Angaben gemäß § 5 TMG sowie nach den Anbieterkennzeichnungspflichten weiterer Rechtsordnungen.",
  "imprint.operatorH": "Betreiber",
  "imprint.contactH": "Kontakt",
  "imprint.email": "E-Mail",
  "imprint.addressH": "Anschrift",
  "imprint.addressTodo": "Eine ladungsfähige Anschrift wird auf Anfrage mitgeteilt und vor dem kommerziellen Start hier veröffentlicht.",
  "imprint.responsibleH": "Inhaltlich verantwortlich",
  "imprint.responsible": "Für die redaktionellen Inhalte dieser Website ist der oben genannte Betreiber verantwortlich.",
  "imprint.disclaimerH": "Haftung für Inhalte",
  "imprint.disclaimer": "Die Inhalte dieser Seite wurden mit größter Sorgfalt erstellt. Wetterdaten dienen ausschließlich der allgemeinen Information, können ungenau oder verzögert sein und ersetzen keine amtliche Warnung Ihres nationalen Wetterdienstes. Für Entscheidungen auf Basis dieser Informationen übernehmen wir keine Haftung.",
  "imprint.linksH": "Haftung für Links",
  "imprint.links": "Diese Seite enthält Links zu externen Websites, auf deren Inhalte wir keinen Einfluss haben. Für diese fremden Inhalte übernehmen wir keine Haftung; verantwortlich ist stets der jeweilige Anbieter.",
  "imprint.dataH": "Datenschutz",
  "imprint.data": "Wie wir mit personenbezogenen Daten umgehen, beschreibt unsere Datenschutzerklärung.",

  "contact.h1": "Kontakt",
  "contact.intro": "Wir freuen uns über Ihre Nachricht – Fragen, Feedback, Datenschutzanliegen oder Korrekturen zu einem Ort sind jederzeit willkommen.",
  "contact.emailH": "Schreiben Sie uns",
  "contact.emailBody": "Am schnellsten erreichen Sie uns per E-Mail. Klicken Sie auf die Adresse unten, um Ihr Mailprogramm zu öffnen.",
  "contact.responseH": "Antwortzeit",
  "contact.responseBody": "Wir lesen jede Nachricht und antworten in der Regel innerhalb weniger Werktage.",
  "contact.privacyH": "Datenschutzanfragen",
  "contact.privacyBody": "Für Auskunft, Berichtigung oder Löschung Ihrer Daten schreiben Sie bitte an die obige E-Mail mit dem Betreff „Datenschutz“. Details finden Sie in unserer Datenschutzerklärung.",

  "privacy.h1": "Datenschutzerklärung",
  "privacy.intro": "Diese Erklärung beschreibt, welche Daten SkyCast bei der Nutzung dieser Website verarbeitet, warum, und welche Rechte Sie haben. SkyCast ist so gestaltet, dass möglichst wenige personenbezogene Daten benötigt werden.",
  "privacy.controllerH": "Verantwortlicher",
  "privacy.controllerBody": "Verantwortlich für die Datenverarbeitung auf dieser Website ist der im Impressum genannte Betreiber, erreichbar über die dort angegebene Kontakt-E-Mail.",
  "privacy.dataH": "Welche Daten wir verarbeiten",
  "privacy.dataBody": "SkyCast hat keine Benutzerkonten und keinen Login. Ihre Einstellungen (Sprache, Einheiten, Favoriten, letzte Suchen) werden ausschließlich in Ihrem Browser (Local Storage) gespeichert und niemals an uns übermittelt.",
  "privacy.logsH": "Server-Logdaten",
  "privacy.logsBody": "Beim Aufruf einer Seite verarbeitet unser Hosting-Anbieter automatisch technische Daten, die Ihr Browser sendet – IP-Adresse, Datum und Uhrzeit, die angeforderte Seite, Referrer und User-Agent – um die Seite sicher auszuliefern und Missbrauch zu erkennen. Grundlage ist unser berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO); diese Logs werden nur kurz aufbewahrt.",
  "privacy.locationH": "Standort",
  "privacy.locationBody": "Wenn Sie „Mein Standort“ nutzen, fragt Ihr Browser um Erlaubnis und die Koordinaten werden einmalig verwendet, um die lokale Vorhersage abzurufen. Wir speichern Ihren genauen Standort nicht auf unseren Servern.",
  "privacy.cookiesH": "Cookies & lokaler Speicher",
  "privacy.cookiesBody": "SkyCast selbst verwendet keine Tracking-Cookies. Wir nutzen den Local Storage Ihres Browsers, um Ihre Einstellungen zu merken. Drittanbieter (siehe unten) können Cookies setzen; soweit eine Einwilligung erforderlich ist, können Sie diese im Cookie-Banner annehmen oder ablehnen.",
  "privacy.adsH": "Werbung (Google AdSense)",
  "privacy.adsBody": "Diese Seite kann Werbung über Google AdSense anzeigen. Google und seine Partner können Cookies und ähnliche Technologien einsetzen, um Anzeigen auszuspielen und zu messen. Im EWR/UK/in der Schweiz wird personalisierte Werbung nur mit Ihrer Einwilligung (über das Cookie-Banner) ausgespielt, andernfalls nicht-personalisierte Werbung. Googles Praktiken finden Sie unter policies.google.com/technologies/ads, Einstellungen unter adssettings.google.com.",
  "privacy.thirdH": "Datenquellen von Drittanbietern",
  "privacy.thirdBody": "Zur Bereitstellung von Vorhersagen und Karten löst Ihre Anfrage Aufrufe bei Wetter- und Kartenanbietern aus (z. B. Open-Meteo, MET Norway sowie die Kartenkachel-Anbieter). Diese erhalten die technischen Anfragedaten, die zur Beantwortung nötig sind. Wir wählen Anbieter, die verantwortungsvoll mit Daten umgehen.",
  "privacy.rightsH": "Ihre Rechte",
  "privacy.rightsBody": "Nach der DSGVO haben Sie das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie das Recht, sich bei einer Aufsichtsbehörde zu beschweren. Zur Ausübung wenden Sie sich bitte an die im Impressum genannten Kontaktdaten.",
  "privacy.basisH": "Rechtsgrundlagen",
  "privacy.basisBody": "Wir verarbeiten Daten auf Grundlage unseres berechtigten Interesses am Betrieb eines sicheren, funktionsfähigen Dienstes (Art. 6 Abs. 1 lit. f DSGVO) und – soweit einschlägig – Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie jederzeit widerrufen können.",
  "privacy.retentionH": "Speicherdauer",
  "privacy.retentionBody": "Wir speichern personenbezogene Daten nur so lange, wie es für die genannten Zwecke erforderlich oder gesetzlich vorgeschrieben ist. Einstellungen in Ihrem Browser bleiben, bis Sie sie löschen.",
  "privacy.changesH": "Änderungen dieser Erklärung",
  "privacy.changesBody": "Wir können diese Erklärung anpassen, wenn sich der Dienst weiterentwickelt. Das Datum oben zeigt die aktuelle Fassung.",
  "privacy.contactH": "Kontakt",
  "privacy.contactBody": "Für Datenschutzfragen oder -anliegen nutzen Sie bitte die Kontaktdaten im Impressum.",

  "cookie.title": "Ihre Privatsphäre ist uns wichtig",
  "cookie.msg": "Wir nutzen Local Storage für Ihre Einstellungen. Mit Ihrer Einwilligung verwenden wir und Google außerdem Cookies, um personalisierte Werbung anzuzeigen und zu messen. Sie können Ihre Wahl jederzeit ändern.",
  "cookie.accept": "Alle akzeptieren",
  "cookie.reject": "Nicht notwendige ablehnen",
  "cookie.learnMore": "Datenschutz",
};

/** Per-locale dictionaries. English is complete and the fallback for everything. */
export const LEGAL: Record<string, LegalDict> = { en, de };

/** Translate a legal key for a locale, falling back to English. */
export function legalT(code: string, key: string): string {
  return LEGAL[code]?.[key] ?? en[key] ?? key;
}

/** All legal keys (English is the canonical complete set) — used by the optional
 *  completeness test once all 30 locales are filled in. */
export const LEGAL_KEYS = Object.keys(en);
