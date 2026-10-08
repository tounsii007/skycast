// Ο φύλακας της ελληνικής στρώσης των παραλιών.
//
// ΑΥΤΗ Η ΣΤΡΩΣΗ ΜΠΟΡΕΙ ΚΑΤΙ ΠΟΥ ΟΙ ΧΑΡΓΕΣ ΤΩΝ ΟΙΚΙΣΜΩΝ ΔΕΝ ΜΠΟΡΟΥΣΑΝ: να αποδείξει τα κλειδιά
// της. Ο ορτσσπεϊχερ των πόλεων είναι στην Postgres και δεν ανοίγει από εδώ, οπότε εκεί τα slug
// έμεναν αιτιολογημένη εικασία. Οι παραλίες όμως είναι ΕΓΚΕΚΡΙΜΕΝΗ λίστα μέσα στο repo
// (lib/travel-data, BEACHES) και το slug τους φτιάχνεται από το `curatedSlug` του ίδιου repo.
// Κάθε γραμμή εδώ αποδεικνύεται, καμία δεν μαντεύεται.
import { describe, it, expect } from "vitest";
import { BEACHES } from "@/lib/travel-data";
import { curatedSlug } from "@/lib/seo/curated";
import { BEACH_NAMES } from "@/lib/seo/beach-names-l10n";
import { EL_PARALIES, EL_PARALIA_FORMES, elBeachCopy, einaiParaliaElGr } from "./el-beach-copy";
import { EL_POLEIS } from "./el-city-facts";
import { elForma, EL_CITY_VIEWS } from "./el-city-copy";

const KLEIDIA = Object.keys(EL_PARALIES);
/** Οι ελληνικές παραλίες του εγκεκριμένου καταλόγου, με το slug που φτιάχνει ο δρόμος. */
const GR_BEACHES = BEACHES.filter((b) => b.countryCode === "GR").map((b) => ({ slug: curatedSlug(b.name), name: b.name }));
const GR_SLUGS = new Set(GR_BEACHES.map((b) => b.slug));
/** Το ελληνικό όνομα όπως το δίνει ο δρόμος — από ΑΥΤΟΝ τον πίνακα, όχι από εικασία. */
const EL_ONOMA = (slug: string): string =>
  (BEACH_NAMES as Record<string, { el?: string } | undefined>)[slug]?.el ?? slug;

describe("el-beach-copy: η πόρτα", () => {
  it("δεν ανοίγει σε καμία άλλη γλώσσα", () => {
    const leckt: string[] = [];
    for (const k of KLEIDIA.slice(0, 12)) {
      for (const lang of ["en", "de", "fr", "nl", "it", "es", "ja", "pt", "ru", "bg"]) {
        if (elBeachCopy(k, lang, "GR", EL_ONOMA(k)) !== undefined) leckt.push(`${lang}/${k}`);
      }
    }
    expect(leckt, `διαρροή σε άλλη γλώσσα: ${JSON.stringify(leckt)}`).toEqual([]);
  });

  it("δεν ανοίγει σε καμία άλλη χώρα — Η ΚΥΠΡΟΣ ΠΡΩΤΗ", () => {
    // Ίδια γλώσσα, ελληνικά ονόματα παραλιών. Μια διαπίστωση για το Αιγαίο ειπωμένη για τον
    // Πρωταρά θα ήταν ψευδής, όχι αδέξια — ο ίδιος κίνδυνος που κρατάει η στρώση των οικισμών.
    const leckt: string[] = [];
    for (const k of KLEIDIA.slice(0, 12)) {
      for (const cc of ["CY", "TR", "AL", "IT", "ES", "US", undefined]) {
        if (elBeachCopy(k, "el", cc, EL_ONOMA(k)) !== undefined) leckt.push(`${cc ?? "—"}/${k}`);
      }
    }
    expect(leckt, `διαρροή σε άλλη χώρα: ${JSON.stringify(leckt)}`).toEqual([]);
    expect(einaiParaliaElGr("el", "CY")).toBe(false);
    expect(einaiParaliaElGr("el", "GR")).toBe(true);
  });

  it("δεν δίνει τίποτε σε παραλία χωρίς καρτέλα", () => {
    expect(elBeachCopy("zandvoort", "el", "GR", "Ζάντφορτ")).toBeUndefined();
    expect(elBeachCopy("nissi-beach", "el", "GR", "Νίσσι")).toBeUndefined();
  });
});

describe("el-beach-copy: ο πίνακας αποδεικνύεται", () => {
  it("διαβάζει τον εγκεκριμένο κατάλογο", () => {
    expect(GR_BEACHES.length).toBeGreaterThan(50);
    expect(KLEIDIA.length).toBeGreaterThan(50);
  });

  it("ΚΑΘΕ κλειδί είναι ελληνική παραλία του καταλόγου", () => {
    const fremd = KLEIDIA.filter((k) => !GR_SLUGS.has(k));
    expect(fremd, `δεν είναι ελληνική παραλία του BEACHES: ${JSON.stringify(fremd)}`).toEqual([]);
  });

  it("ΚΑΘΕ ελληνική παραλία του καταλόγου έχει καρτέλα", () => {
    const ohne = [...GR_SLUGS].filter((s) => !EL_PARALIES[s]);
    expect(ohne, `ελληνική παραλία χωρίς καρτέλα: ${JSON.stringify(ohne)}`).toEqual([]);
  });

  it("ΚΑΘΕ κλειδί έχει ήδη ελληνικό όνομα — αλλιώς ο τίτλος μένει λατινικός", () => {
    // Το σφάλμα της v1.38.70: 195 από 200 οικισμοί έγραφαν λατινικά μέσα σε ελληνικό κείμενο.
    const latinisch = KLEIDIA.filter((k) => !/[Ͱ-Ͽ]/.test(EL_ONOMA(k)));
    expect(latinisch, `χωρίς ελληνικό όνομα στο beach-names-l10n: ${JSON.stringify(latinisch)}`).toEqual([]);
  });

  it("γράφει το `thesi` ως ΠΡΟΘΕΤΙΚΗ φυγή, χωρίς ρήμα σε πρόσωπο", () => {
    const bad = KLEIDIA.filter((k) => {
      const s = EL_PARALIES[k]!.thesi;
      return /^[Α-ΩΆ-Ώ]/.test(s) || /\.$/.test(s);
    });
    expect(bad, `το thesi δεν είναι φυγή: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("γράφει το `diko` ως πλήρη πρόταση με κεφαλαίο και ΧΩΡΙΣ τελεία", () => {
    const bad = KLEIDIA.filter((k) => {
      const s = EL_PARALIES[k]!.diko;
      return !/^[Α-ΩΆ-ΏΤΟΗ]/.test(s) || /[.·]$/.test(s);
    });
    expect(bad, `το diko δεν είναι πρόταση: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν βάζει ΚΑΜΙΑ αριθμητική τιμή στο `diko`", () => {
    // Οι σελίδες αυτές διαβάζονται από το ρομπότ σε απρόβλεπτες στιγμές. Το «2015» του σεισμού
    // είναι ΙΣΤΟΡΙΚΟ γεγονός και επιτρέπεται· μια θερμοκρασία ή ένα ύψος κύματος όχι.
    const ISTORIKA = /\b(19|20)\d\d\b/;
    const bad = KLEIDIA.filter((k) => /\d/.test(EL_PARALIES[k]!.diko.replace(ISTORIKA, "")));
    expect(bad, `αριθμός στο diko: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν δίνει σε δύο παραλίες το ίδιο `thesi` ή το ίδιο `diko`", () => {
    for (const feld of ["thesi", "diko"] as const) {
      const seen = new Map<string, string>();
      const dop: string[] = [];
      for (const k of KLEIDIA) {
        const v = EL_PARALIES[k]![feld];
        if (seen.has(v)) dop.push(`${feld}: ${seen.get(v)} = ${k}`);
        else seen.set(v, k);
      }
      expect(dop, `διπλό ${feld}: ${JSON.stringify(dop)}`).toEqual([]);
    }
  });
});

describe("el-beach-copy: οι φόρμες και το κείμενο", () => {
  it("φέρνει κάθε υποδοχή σε ΚΑΘΕ φόρμα", () => {
    for (const [eidos, formes] of Object.entries(EL_PARALIA_FORMES)) {
      for (const f of formes) {
        for (const slot of ["{seParalia}", "{thesi}", "{diko}"]) {
          expect(f.includes(slot), `${eidos}: λείπει ${slot} από «${f.slice(0, 50)}…»`).toBe(true);
        }
      }
    }
  });

  it("δεν υποθέτει σε ΚΑΜΙΑ φόρμα την ΥΛΗ της ακτής", () => {
    // Η πρώτη γραφή έλεγε «η άμμος την ανακλά». Ψευδές για τον Μύρτο, τη Σύμη, τα Σεϊτάν Λιμάνια
    // και την κεφαλληνιακή ακτή, που είναι βότσαλο. Μια φόρμα μοιράζεται σε δεκάδες σελίδες και
    // δεν ξέρει τον τόπο της· η ύλη ανήκει στο `thesi` ή στο `diko`, που τον ξέρουν.
    const YLI = ["άμμος", "άμμο", "άμμου", "βότσαλο", "βότσαλα", "βοτσάλων"];
    const bad: string[] = [];
    for (const [eidos, formes] of Object.entries(EL_PARALIA_FORMES)) {
      for (const f of formes) {
        for (const w of YLI) if (new RegExp(`(^|[^α-ωΑ-Ω])${w}([^α-ωΑ-Ω]|$)`).test(f)) bad.push(`${eidos}: «${w}» σε «${f.slice(0, 60)}…»`);
      }
    }
    expect(bad, `φόρμα που υποθέτει την ύλη: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("κρατάει τα δύο σύνολα ΧΩΡΙΣΤΑ — καμία κοινή φόρμα", () => {
    const koines = EL_PARALIA_FORMES.paralia.filter((f) => EL_PARALIA_FORMES.nisi.includes(f));
    expect(koines, `κοινή φόρμα στα δύο είδη: ${JSON.stringify(koines)}`).toEqual([]);
  });

  it("σχεδιάζει ΚΑΘΕ παραλία και δεν αφήνει υποδοχή", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const s = elBeachCopy(k, "el", "GR", EL_ONOMA(k));
      if (!s) { bad.push(`${k}: τίποτε`); continue; }
      if (/\{[a-zA-Z]+\}/.test(s)) bad.push(`${k}: ανοιχτή υποδοχή`);
      if (!/[Ͱ-Ͽ]/.test(s)) bad.push(`${k}: χωρίς ελληνικά`);
      if (s.includes("  ") || s.includes(" ,") || s.includes("..")) bad.push(`${k}: ραφή`);
    }
    expect(bad, JSON.stringify(bad)).toEqual([]);
  });

  it("ΥΠΟΛΟΓΙΖΕΙ ΤΟ ΤΕΛΙΚΟ ΝΥ σωστά σε κάθε παραλία", () => {
    // «στη Σκιάθο» αλλά «στην Πάρο». Ο κανόνας έρχεται από το el-city-facts και εδώ ελέγχεται
    // ότι όντως εφαρμόζεται — ένα «στην Σκιάθο» είναι το πρώτο που προδίδει μεταφρασμένο κείμενο.
    const FONIENTA = "αάεέηήιίϊΐοόυύϋΰωώ";
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const s = elBeachCopy(k, "el", "GR", EL_ONOMA(k))!;
      for (const m of s.matchAll(/\bστην? ([Α-ΩΆ-Ώ])/g)) {
        const mitN = m[0].startsWith("στην");
        const erst = m[1]!.toLowerCase();
        const brauchtN = FONIENTA.includes(erst) || "κπτξψ".includes(erst);
        // Τα δίψηφα (μπ, ντ, γκ, τσ, τζ) κρατούν επίσης το νυ — τα ελέγχει ο φύλακας των πόλεων.
        const idx = m.index! + m[0].length;
        const zwei = (m[1]! + (s[idx] ?? "")).toLowerCase();
        const dipsifo = ["μπ", "ντ", "γκ", "τσ", "τζ"].includes(zwei);
        if (mitN !== (brauchtN || dipsifo)) bad.push(`${k}: «${m[0]}…»`);
      }
    }
    expect(bad, `λάθος τελικό νυ: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν δίνει σε δύο παραλίες τον ίδιο ΣΧΕΔΙΑΣΜΕΝΟ σταθμό", () => {
    const seen = new Map<string, string>();
    const dop: string[] = [];
    for (const k of KLEIDIA) {
      const s = elBeachCopy(k, "el", "GR", EL_ONOMA(k))!;
      if (seen.has(s)) dop.push(`${seen.get(s)} = ${k}`);
      else seen.set(s, k);
    }
    expect(dop, JSON.stringify(dop)).toEqual([]);
  });

  it("γράφει ελληνική τυπογραφία και κανένα λατινικό εισαγωγικό", () => {
    const bad = KLEIDIA.filter((k) => /["“”]/.test(elBeachCopy(k, "el", "GR", EL_ONOMA(k))!));
    expect(bad, JSON.stringify(bad)).toEqual([]);
  });
});

describe("el-beach-copy: καμία κοινή φράση με τη στρώση των ΟΙΚΙΣΜΩΝ", () => {
  it("δεν μοιράζεται ακολουθία έξι λέξεων με το el-city-copy", () => {
    // Η ΚΛΑΣΗ ΤΟΥ ΝΤΟΜΠΟΥΡΓΚ, από το nl-beach-copy: η Μύκονος, η Σαντορίνη, η Πάρος και άλλες
    // στέκονται ΚΑΙ στις δύο στρώσεις, και /el/weather/greece/mykonos με
    // /el/beach-weather/mykonos είναι ένα κλικ μακριά. Δύο σελίδες του ίδιου τόπου δεν λένε το
    // ίδιο — γι' αυτό οι φόρμες των παραλιών αποφεύγουν επίτηδες τη θερμοκρασία της θάλασσας,
    // το όνομα του μελτεμιού και το απαγορευτικό.
    const sechs = (s: string) => {
      const w = s.replace(/[.,:·—–]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
      return out;
    };
    const stadt = new Set<string>();
    for (const [key, f] of Object.entries(EL_POLEIS)) {
      for (const v of EL_CITY_VIEWS) {
        const s = elForma(v, "ΟΡΤ", f, `${key.slice(3)}|${v}`);
        if (s) for (const g of sechs(s)) stadt.add(g);
      }
    }
    const treffer: string[] = [];
    for (const k of KLEIDIA) {
      const s = elBeachCopy(k, "el", "GR", EL_ONOMA(k))!;
      for (const g of sechs(s)) if (stadt.has(g)) treffer.push(`${k}: «${g}»`);
    }
    expect(treffer, `κοινή εξάδα με τη στρώση των οικισμών: ${JSON.stringify(treffer.slice(0, 8))}`).toEqual([]);
  });
});
