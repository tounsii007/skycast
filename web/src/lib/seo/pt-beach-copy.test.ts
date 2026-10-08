import { describe, it, expect } from "vitest";
import {
  PT_PRAIAS,
  PT_PRAIA_GRUPOS,
  ptBeachCopy,
  ptPaginaPraia,
  ptPraiaBolsa,
} from "./pt-beach-copy";
import { BEACHES } from "@/lib/travel-data";
import { curatedSlug } from "./curated";
import { beachDescOverride } from "./beach-desc-overrides";

/**
 * ── DER WAECHTER DER PORTUGIESISCHEN STRANDSCHICHT ───────────────────────────────────────────
 *
 * Er misst den GERENDERTEN Absatz und nicht die Vorlage, weil ein Robot den Absatz sieht. Und er
 * misst vier Dinge, die ein Blick in die Tabelle nicht hergibt:
 *
 *   1. dass kein Strand eine Vorlage zieht, die fuer IHN falsch waere — das Afloramento gehoert
 *      der Westkueste, die Insel-Vorlage keiner Festlandsküste;
 *   2. dass der Absatz den POSTKARTENSATZ nicht wiederholt, den dieselbe Seite zwei Zeilen
 *      darueber schon druckt (beach-desc-overrides);
 *   3. dass das Tor fuer die SIEBEN uebrigen portugiesischsprachigen Laender zu ist — ein
 *      brasilianischer Strand darf keinen Absatz ueber die Nortada bekommen;
 *   4. dass Nachbarstraende nicht dieselbe Lageangabe tragen. Auf dieser Kueste liegen Paare
 *      wenige Kilometer auseinander (Lagos/Camilo, Peniche/Baleal, Amado/Bordeira/Cordoama,
 *      Adraga/Ursa, Tavira/Barril), und eine Angabe, die fuer beide stimmt, unterscheidet
 *      keinen von beiden.
 */

/** Die portugiesischen Straende aus BEACHES, nach ihrem kuratierten Slug — die Grundgesamtheit. */
const PT_BEACHES = BEACHES.filter((b) => b.countryCode === "PT").map((b) => ({
  slug: curatedSlug(b.name),
  name: b.name,
  lat: b.lat,
  lon: b.lon,
}));

/** Die sieben uebrigen Laender, in denen Portugiesisch Amtssprache ist. */
const NAO_PT = ["BR", "AO", "MZ", "CV", "GW", "ST", "TL"];

const CHAVES = Object.keys(PT_PRAIAS);

/** Der gerenderte Absatz jedes Strandes, EINMAL gebaut. */
const SAIDA: Array<[string, string]> = PT_BEACHES.map((b) => [
  b.slug,
  ptBeachCopy(b.slug, "pt", "PT", b.name) ?? "",
]);

describe("pt-beach-copy: die Grundgesamtheit", () => {
  it("deckt jeden portugiesischen Strand und keinen fremden", () => {
    const slugs = PT_BEACHES.map((b) => b.slug).sort();
    expect(slugs.length, "die Sonde misst sich selbst").toBe(37);
    expect(CHAVES.slice().sort()).toEqual(slugs);
  });

  it("gibt fuer jeden einen Absatz zurueck", () => {
    const vazios = SAIDA.filter(([, s]) => s === "").map(([k]) => k);
    expect(vazios).toEqual([]);
  });
});

describe("pt-beach-copy: das Tor", () => {
  it("gilt nur fuer Portugiesisch UND Portugal", () => {
    expect(ptPaginaPraia("pt", "PT")).toBe(true);
    for (const lang of ["en", "de", "es", "nl", "fr", "it"]) {
      expect(ptPaginaPraia(lang, "PT"), lang).toBe(false);
      expect(ptBeachCopy("nazare", lang, "PT", "Nazaré"), lang).toBeUndefined();
    }
    for (const cc of NAO_PT) {
      expect(ptPaginaPraia("pt", cc), cc).toBe(false);
      // Derselbe Slug, anderes Land: die Schicht muss schweigen.
      expect(ptBeachCopy("nazare", "pt", cc, "Nazaré"), cc).toBeUndefined();
    }
    expect(ptPaginaPraia("pt", undefined)).toBe(false);
  });

  it("schweigt bei einem Slug, der nicht in der Tabelle steht", () => {
    expect(ptBeachCopy("copacabana", "pt", "PT", "Copacabana")).toBeUndefined();
    expect(ptBeachCopy("", "pt", "PT", "")).toBeUndefined();
  });
});

describe("pt-beach-copy: die Vorlage darf nicht falsch sein", () => {
  it("haelt das Afloramento an der WESTKUESTE und die Insel-Vorlage auf den Inseln", () => {
    const mau: string[] = [];
    for (const [chave, s] of SAIDA) {
      const f = PT_PRAIAS[chave]!;
      if (f.costa !== "oeste" && s.includes("afloramento costeiro")) {
        mau.push(`${chave}: Afloramento-Vorlage an einer ${f.costa}-Kueste`);
      }
      if (f.costa !== "ilha" && s.includes("os doze meses")) {
        mau.push(`${chave}: Insel-Vorlage am Festland`);
      }
      if (f.costa === "ilha" && s.includes("cabo de São Vicente")) {
        mau.push(`${chave}: Algarve-Vorlage auf einer Insel`);
      }
      // Die Maré-Vorlage nennt zwei bis dreieinhalb Meter. Das ist eine atlantische Zahl.
      if (f.costa === "ilha" && s.includes("dois a três metros e meio")) {
        mau.push(`${chave}: Festlands-Gezeitenzahl auf einer Insel`);
      }
    }
    expect(mau.join("\n")).toBe("");
  });

  it("zieht den Wind-Gabarit nur, wo die Zeile einen benannten Wind hat", () => {
    for (const [chave, s] of SAIDA) {
      const f = PT_PRAIAS[chave]!;
      if (!f.vento) {
        expect(s, `${chave}: Wind-Gabarit ohne benannten Wind`).not.toContain("O vento com nome");
      }
    }
  });

  it("setzt den benannten Wind nur in Apposition zwischen Gedankenstrichen", () => {
    for (const vorlage of PT_PRAIA_GRUPOS.VENTO!) {
      expect(vorlage).toContain("— {vento} —");
    }
    // Und in keinem anderen Gabarit steht er ueberhaupt.
    for (const [nome, grupo] of Object.entries(PT_PRAIA_GRUPOS)) {
      if (nome === "VENTO") continue;
      for (const vorlage of grupo) expect(vorlage, nome).not.toContain("{vento}");
    }
  });
});

describe("pt-beach-copy: der gerenderte Satz", () => {
  it("laesst keine Fuge stehen und bleibt ein Absatz", () => {
    const mau: string[] = [];
    for (const [chave, s] of SAIDA) {
      if (/\{\w+\}/.test(s)) mau.push(`${chave}: offene Fuge — ${s.slice(0, 80)}`);
      if (s.includes('"')) mau.push(`${chave}: gerades ASCII-Anfuehrungszeichen`);
      if (s.length < 180) mau.push(`${chave}: nur ${s.length} Zeichen`);
      if (s.length > 620) mau.push(`${chave}: ${s.length} Zeichen, zu lang fuer einen Absatz`);
      if (/\s{2,}/.test(s)) mau.push(`${chave}: doppeltes Leerzeichen`);
      if (!/[.!?]$/.test(s)) mau.push(`${chave}: endet ohne Satzzeichen`);
    }
    expect(mau.join("\n")).toBe("");
  });

  it("nennt den Namen des Strandes, wo das Gabarit ihn vorsieht", () => {
    for (const b of PT_BEACHES) {
      const t = ptPraiaBolsa(PT_PRAIAS[b.slug]!);
      const s = ptBeachCopy(b.slug, "pt", "PT", b.name)!;
      // Nicht jedes Gabarit nennt ihn — aber wenn es ihn nennt, muss er eingesetzt sein.
      if (t.some((x) => x.includes("{praia}")) && s.includes("{praia}")) {
        throw new Error(`${b.slug}: der Name wurde nicht eingesetzt`);
      }
    }
  });

  it("schreibt keinen Absatz zweimal", () => {
    const vistos = new Map<string, string>();
    const duplo: string[] = [];
    for (const [chave, s] of SAIDA) {
      const antes = vistos.get(s);
      if (antes) duplo.push(`${chave} = ${antes}`);
      else vistos.set(s, chave);
    }
    expect(duplo.join("\n")).toBe("");
  });

  it("gibt jedem Strand eine EIGENE Lageangabe, Physik und Kalenderzeile", () => {
    for (const campo of ["entorno", "rasgo", "matiz"] as const) {
      const vistos = new Map<string, string>();
      const duplo: string[] = [];
      for (const chave of CHAVES) {
        const v = PT_PRAIAS[chave]![campo];
        const antes = vistos.get(v);
        if (antes) duplo.push(`${campo}: ${chave} = ${antes}`);
        else vistos.set(v, chave);
      }
      expect(duplo.join("\n"), campo).toBe("");
    }
  });

  it("gibt Nachbarstraenden nicht dieselbe Physik", () => {
    // Paare unter fuenfzehn Kilometern. Eine Angabe, die fuer beide stimmt, unterscheidet keinen.
    const perto: Array<[string, string, number]> = [];
    for (let i = 0; i < PT_BEACHES.length; i++) {
      for (let j = i + 1; j < PT_BEACHES.length; j++) {
        const a = PT_BEACHES[i]!;
        const b = PT_BEACHES[j]!;
        const dx = (a.lon - b.lon) * 111 * Math.cos(((a.lat + b.lat) / 2) * (Math.PI / 180));
        const dy = (a.lat - b.lat) * 111;
        const d = Math.hypot(dx, dy);
        if (d < 15) perto.push([a.slug, b.slug, d]);
      }
    }
    // Eine runde Null hier waere ein Selbstbefund der Sonde: diese Kueste HAT solche Paare.
    expect(perto.length, "keine Nachbarpaare gefunden — die Sonde misst sich selbst")
      .toBeGreaterThan(4);
    const mau: string[] = [];
    for (const [a, b, d] of perto) {
      const fa = PT_PRAIAS[a]!;
      const fb = PT_PRAIAS[b]!;
      if (fa.rasgo === fb.rasgo) mau.push(`${a} ~ ${b} (${d.toFixed(1)} km): dieselbe Physik`);
      if (fa.entorno === fb.entorno) mau.push(`${a} ~ ${b} (${d.toFixed(1)} km): dieselbe Lage`);
    }
    expect(mau.join("\n")).toBe("");
  });
});

describe("pt-beach-copy: der Postkartensatz wird nicht wiederholt", () => {
  it("bleibt in der Wortueberschneidung mit der Leitzeile DESSELBEN Strandes niedrig", () => {
    // Die Leitzeile steht zwei Zeilen darueber auf derselben Seite. Sie ist eine Postkarte
    // (Felsen, Fischerdorf, Surfreservat) und sagt nichts ueber das Wetter; ein Absatz, der sie
    // nachspricht, verdoppelt nur. Gemessen an INHALTSWOERTERN ueber fuenf Zeichen, weil die
    // Stoppwoerter jeder zwei portugiesischen Saetze teilen (siehe jaccard-misst-die-stoppliste).
    const mau: string[] = [];
    const curtas: string[] = [];
    const medidas: string[] = []; 
    for (const b of PT_BEACHES) {
      const guia = beachDescOverride(b.slug, "pt", b.name);
      if (!guia) continue;
      const palavras = (s: string) =>
        new Set(
          s
            .toLowerCase()
            .replace(/[^\p{L}\s]/gu, " ")
            .split(/\s+/)
            .filter((w) => w.length > 5),
        );
      // Der NAME des Strandes steht in beiden Saetzen per Konstruktion — die Leitzeile setzt
      // ihn selbst ein, und mehrere Gabarits nennen ihn auch. Ihn mitzuzaehlen heisst, den
      // Wert zu messen, den die Sonde selbst gesetzt hat: bei der Amoreira waren es 50
      // Prozent, und die Haelfte davon kam aus «Amoreira». Er fliegt aus beiden Mengen.
      const doNome = palavras(b.name);
      const g = palavras(guia);
      const p = palavras(ptBeachCopy(b.slug, "pt", "PT", b.name)!);
      for (const w of doNome) {
        g.delete(w);
        p.delete(w);
      }
      // Unter vier Inhaltswoertern traegt ein Verhaeltnis nichts: jedes geteilte Wort waere
      // dann ein Viertel oder mehr, und die Zahl schwankt mit der LAENGE der Leitzeile statt
      // mit der Wiederholung. Der Abstand unten zaehlt nach, dass das die Ausnahme bleibt.
      if (g.size < 4) {
        curtas.push(b.slug);
        continue;
      }
      let comuns = 0;
      for (const w of g) if (p.has(w)) comuns++;
      const quota = comuns / g.size;
      medidas.push(b.slug);
      if (quota > 0.34) {
        mau.push(`${b.slug}: ${Math.round(quota * 100)} % der Leitzeile wiederholt (${comuns}/${g.size})`);
      }
    }
    expect(mau.join("\n")).toBe("");
    // Der Abstand: waeren fast alle Leitzeilen durch die Kurz-Ausnahme gefallen, waere die
    // Zusage gruen, ohne etwas gemessen zu haben.
    expect(medidas.length, `nur ${medidas.length} Leitzeilen gemessen, ${curtas.length} zu kurz`)
      .toBeGreaterThan(28);
  });
});
