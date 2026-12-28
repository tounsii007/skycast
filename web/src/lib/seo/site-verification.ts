// Search-engine site-ownership verification tokens (Google Search Console + Bing
// Webmaster) for the root metadata. Read from env and TRIMMED — a token pasted into
// .env commonly carries a trailing newline / stray spaces, which would otherwise emit a
// broken <meta> value and fail verification. Empty/whitespace-only → omitted entirely
// (never emit a blank verification tag). Server-only metadata, so env access is real.
import type { Metadata } from "next";

function trimmedEnv(raw: string | undefined): string | undefined {
  const v = (raw ?? "").trim();
  return v.length ? v : undefined;
}

/** The `verification` block for Next's Metadata — only present keys for configured
 *  engines. Returns `{}` when nothing is set (Next then emits no verification tags). */
export function siteVerification(): NonNullable<Metadata["verification"]> {
  const google = trimmedEnv(process.env.GOOGLE_SITE_VERIFICATION) ?? trimmedEnv(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
  const bing = trimmedEnv(process.env.BING_SITE_VERIFICATION) ?? trimmedEnv(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);
  const out: NonNullable<Metadata["verification"]> = {};
  if (google) out.google = google;
  // `other` sammelt ALLE Anbieter ohne eigenes Next-Feld. Frueher stand hier
  // `out.other = { "msvalidate.01": bing }` — eine Zuweisung, kein Zusammenfuehren. Mit einem
  // zweiten Anbieter haette die letzte Zeile die erste ueberschrieben, und zwar still: der
  // Build bleibt gruen, die Verifizierung des ueberschriebenen Anbieters schlaegt fehl.
  const other: Record<string, string> = {};
  if (bing) other["msvalidate.01"] = bing;
  // Seznam Webmaster (reporter.seznam.cz), Tschechiens eigener Suchindex.
  //
  // OHNE `NEXT_PUBLIC_`-PRAEFIX, UND DAS IST DER GANZE PUNKT. Eine NEXT_PUBLIC_-Variable wird zur
  // BUILD-Zeit in das Bundle eingebacken — ein neuer Token haette dann jedes Mal einen kompletten
  // Frontend-Build erzwungen (zuletzt 81 Minuten fuer 14.956 Seiten). Ohne den Praefix liest der
  // Server sie zur LAUFZEIT, genau wie INDEXNOW_KEY, und ein Tokenwechsel kostet: Wert in
  // /opt/weathervio/web/.env.local aendern -> `docker compose up -d frontend backend` -> den
  // ISR-Eintrag der Startseite verwerfen. Rund eine Minute statt anderthalb Stunden.
  //
  // WO DER WERT LEBT: `web/.env.local` auf dem VPS (gitignored, ueberlebt `git pull`, per
  // `env_file` an frontend UND backend gebunden). Nicht in der compose-.env — die reicht der
  // Compose-File nicht an diese Dienste weiter.
  //
  // FEHLT DIE VARIABLE, faellt der Tag ERSATZLOS weg und Seznams Verifizierung schlaegt fehl.
  // Das ist Absicht: ein leerer oder halber Verifizierungs-Tag ist schlimmer als keiner, weil er
  // wie eine erledigte Konfiguration aussieht. site-verification.test.ts haelt das fest.
  const seznam = trimmedEnv(process.env.SEZNAM_SITE_VERIFICATION);
  if (seznam) other["seznam-wmt"] = seznam;
  if (Object.keys(other).length) out.other = other;
  return out;
}
