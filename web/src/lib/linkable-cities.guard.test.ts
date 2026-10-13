// Ratsche: WER STAEDTE VERLINKT, ZIEHT AUS DER ALIAS-FREIEN LISTE.
//
// `CITIES` in lib/travel-data traegt zwei Aliaszeilen — "Lisbon (Sintra)" und
// "Bali (Denpasar)". Sie fuehren denselben Ort ein zweites Mal unter einem zweiten Namen,
// weil die Ortsaufloesung sie braucht (air-city-pool). Verlinkt werden duerfen sie nicht:
// ihr Slug (/weather/indonesia/bali-denpasar) ist eine noindex-Seite, und uebersetzt ist der
// Klammername auch nicht — auf einer deutschen Seite steht dann "Lisbon (Sintra)".
//
// Deshalb gibt es `LINKABLE_CITIES`. Die Trennung wurde am 16.09.2026 eingezogen, nachdem
// der Welt-Streifen auf /fire-weather/italy/rome nach bali-denpasar verlinkte — und sie
// erreichte damals zwei von vier Stellen. Die beiden anderen fielen am 27.09.2026 auf:
//
//   • WorldMetros (Startseite): "Lisbon (Sintra)" und "Lissabon" standen NEBENEINANDER im
//     selben "Weltweit"-Band — derselbe Ort, zweimal, einmal unuebersetzt.
//   • ViewHubLive: baut `curatedSlug(c.name)` zu einem Pfad und rendert ihn als <Link>,
//     auf fuenfzehn Ansichten in 34 Sprachen.
//
// Zweimal uebersehen heisst: es braucht eine Ratsche, keine dritte Aufmerksamkeit.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CITIES, LINKABLE_CITIES } from "@/lib/travel-data";

const SRC = join(process.cwd(), "src");

/** Bauteile, die aus dem Staedte-Vorrat LINKS bauen. */
const VERLINKENDE = [
  "components/dashboard/WorldMetros.tsx",
  "components/seo/ViewHubLive.tsx",
  "components/seo/SeoWorldStrip.tsx",
  "components/seo/WorldViewStrip.tsx",
];

describe("alias-freie Staedteliste", () => {
  it("LINKABLE_CITIES traegt keine Klammernamen, CITIES schon", () => {
    expect(LINKABLE_CITIES.filter((c) => c.name.includes("("))).toEqual([]);
    // Die Gegenprobe: gaebe es in CITIES keine Aliaszeile mehr, waere die ganze Trennung
    // gegenstandslos und dieser Test eine leere Beruhigung.
    expect(CITIES.filter((c) => c.name.includes("(")).length).toBeGreaterThan(0);
    expect(LINKABLE_CITIES.length).toBeLessThan(CITIES.length);
  });

  it.each(VERLINKENDE)("%s zieht aus LINKABLE_CITIES, nicht aus CITIES", (rel) => {
    const src = readFileSync(join(SRC, rel), "utf8");
    // `travel-cities` seit dem 12.10.2026: die kuratierten Grossstaedte sind aus `travel-data`
    // herausgetrennt und die client-erlaubte Haelfte, damit die `"use client"`-Bauteile hier
    // nicht die ~2.400 Straende ins Buendel holen (docs/pagespeed-plan-2026-10-12.md, B13).
    // Die Frage dieses Waechters bleibt dieselbe: LINKABLE_CITIES, nicht das rohe CITIES.
    const importZeile = src.match(/import\s*\{[^}]*\}\s*from\s*"@\/lib\/travel-(?:data|cities)";/)?.[0] ?? "";
    expect(importZeile, `kein travel-data/-cities-Import in ${rel} gefunden — Muster geaendert?`).not.toBe("");
    // `LINKABLE_CITIES` enthaelt "CITIES" als Teilzeichenkette — die Wortgrenze davor ist
    // der ganze Punkt dieser Pruefung.
    const rohesCities = /(^|[^A-Z_])CITIES\b/.test(importZeile.replace(/LINKABLE_CITIES/g, "×"));
    expect(rohesCities, `${rel} importiert das rohe CITIES: ${importZeile}`).toBe(false);
  });
});
