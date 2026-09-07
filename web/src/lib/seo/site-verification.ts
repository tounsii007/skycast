// Search-engine site-ownership verification tokens (Google Search Console + Bing
// Webmaster) for the root metadata. Read from env and TRIMMED — a token pasted into
// .env commonly carries a trailing newline / stray spaces, which would otherwise emit a
// broken <meta> value and fail verification. Empty/whitespace-only → omitted entirely
// (never emit a blank verification tag). Server-only metadata, so env access is real.
import type { Metadata } from "next";

/**
 * Seznam Webmaster (reporter.seznam.cz) — Tschechiens eigener Suchindex.
 *
 * BEWUSST FEST VERDRAHTET statt env-gesteuert wie Google und Bing. Der Wert ist oeffentlich, er
 * steht in jeder ausgelieferten Seite; ein Geheimnis waere hier nichts zu schuetzen. Und eine
 * `NEXT_PUBLIC_*`-Variable wird zur BUILD-Zeit eingebacken — sie muesste also auf dem Server
 * gesetzt sein, BEVOR gebaut wird, sonst backt der Build den leeren Zweig ein und die
 * Verifizierung scheitert an einer Konfiguration, die fertig aussieht. Genau diese Fehlerklasse
 * hat schon `/indexnow-key.txt` als 404 ins Image geschrieben.
 *
 * WARUM UEBERHAUPT DER TAG: Der Datei-Weg (/seznam-wmt-<token>.txt) lief zuerst und scheiterte,
 * ohne dass Seznam die Datei je abgerufen haette — gemessen am 07.09.2026 kamen aus Seznams Netz
 * an dem Tag genau drei Anfragen, alle auf /robots.txt, / und /cs, alle mit 200. Die Startseite
 * holt Seznam also ab, die Pruefdatei nicht.
 */
const SEZNAM_WMT = "WWBBHwszCJcpCg6h69zDu8IHy6YhV2Mq";

function trimmedEnv(raw: string | undefined): string | undefined {
  const v = (raw ?? "").trim();
  return v.length ? v : undefined;
}

/** The `verification` block for Next's Metadata — only present keys for configured
 *  engines. Returns `{}` when nothing is set (Next then emits no verification tags). */
export function siteVerification(): NonNullable<Metadata["verification"]> {
  const google = trimmedEnv(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
  const bing = trimmedEnv(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);
  const out: NonNullable<Metadata["verification"]> = {};
  if (google) out.google = google;
  // `other` sammelt ALLE Anbieter ohne eigenes Next-Feld. Frueher stand hier
  // `out.other = { "msvalidate.01": bing }` — eine Zuweisung, kein Zusammenfuehren. Mit einem
  // zweiten Anbieter haette die letzte Zeile die erste ueberschrieben, und zwar still: der
  // Build bleibt gruen, die Verifizierung des ueberschriebenen Anbieters schlaegt fehl.
  const other: Record<string, string> = {};
  if (bing) other["msvalidate.01"] = bing;
  if (SEZNAM_WMT) other["seznam-wmt"] = SEZNAM_WMT;
  if (Object.keys(other).length) out.other = other;
  return out;
}
