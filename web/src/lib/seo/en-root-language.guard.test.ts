// Der englische Baum darf nicht in einer anderen Sprache rendern, als sein Dokument angibt.
//
// GEMESSEN AM 12.10.2026 im Browser auf /pollen (Browsersprache Deutsch): unter lauter
// englischen Zwischenueberschriften stand „Häufig gestellte Fragen". Im ausgelieferten
// Server-HTML kam sie NICHT vor — 0 Treffer, auf /pollen wie auf fuenf weiteren Hubs. Sie
// entstand erst clientseitig: `ViewFaq` nimmt ohne `lang` die APP-Sprache
// (`useLocale().code`) statt der SEITEN-Sprache, und das betrifft nicht nur die
// Ueberschrift, sondern die FAQ-EINTRAEGE selbst (`viewFaqItems(view, propLang ?? code)`).
//
// WARUM DAS EIN WIDERSPRUCH IST UND KEINE GESCHMACKSFRAGE: seit v1.20.63 liefert die Route
// `app/(en)/…` `<html lang="en">` aus — das war der ganze Zweck der Routengruppen (ein
// Wurzel-Layout kann die Routensprache strukturell nicht kennen). Ein Dokument, das `lang="en"`
// erklaert und deutsche Absaetze enthaelt, widerspricht seiner eigenen Sprachangabe; fuer
// einen Screenreader ist das kein Schoenheitsfehler.
//
// UND DER DEUTSCHE BESUCHER VERLIERT NICHTS: die Zwillinge existieren und sind korrekt.
// Geprueft am 12.10.2026: /de/pollen, /de/air-quality, /de/climate und /de/flood-risk
// antworten mit 200, `<html lang="de-DE">` und deutscher H1 („Pollenflug-Vorhersage",
// „Luftqualität", „Klima-Rekorde", „Hochwasserrisiko"). Dorthin fuehren hreflang und der
// Sprachumschalter.
//
// Vor der Angleichung: 11 englische Routen uebergaben `lang="en"`, 14 nicht — eine
// Uneinigkeit im selben Baum, nicht eine Absicht.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const EN_ROOT = join(process.cwd(), "src", "app", "(en)");

function pages(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name === "page.tsx") out.push(p);
  }
  return out;
}

const rel = (p: string) => p.slice(EN_ROOT.length + 1).replace(/\\/g, "/");

describe("der englische Baum rendert englisch", () => {
  const all = pages(EN_ROOT);

  it("findet die Seiten ueberhaupt, damit ein leerer Scan nicht still durchgeht", () => {
    expect(all.length).toBeGreaterThan(40);
  });

  it("jede ViewFaq im (en)-Baum bekommt die Seitensprache mitgegeben", () => {
    const ohne: string[] = [];
    for (const p of all) {
      const src = readFileSync(p, "utf8");
      for (const m of src.matchAll(/<ViewFaq\b[^>]*\/>/g)) {
        if (!/\blang=/.test(m[0])) ohne.push(`${rel(p)}: ${m[0]}`);
      }
    }
    expect(ohne.join("\n"), "ViewFaq ohne lang — faellt auf die Browsersprache zurueck").toBe("");
  });

  it("und zwar en, nicht irgendeine", () => {
    const falsch: string[] = [];
    for (const p of all) {
      const src = readFileSync(p, "utf8");
      for (const m of src.matchAll(/<ViewFaq\b[^>]*\/>/g)) {
        const lang = /\blang="([^"]*)"/.exec(m[0])?.[1];
        if (lang && lang !== "en") falsch.push(`${rel(p)}: lang="${lang}"`);
      }
    }
    expect(falsch.join("\n")).toBe("");
  });

  it("deckt genug Seiten ab, damit die Regel nicht an einer Handvoll haengt", () => {
    const mit = all.filter((p) => /<ViewFaq\b[^>]*\blang="en"/.test(readFileSync(p, "utf8")));
    // Gemessen am 12.10.2026: 25 Routen. Der Boden liegt darunter, damit das Entfernen EINER
    // Seite den Waechter nicht rot macht — ein Einbruch auf die Haelfte dagegen schon.
    expect(mit.length).toBeGreaterThanOrEqual(20);
  });
});
