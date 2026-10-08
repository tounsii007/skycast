// Ο φύλακας της ελληνικής στρώσης των χιονοδρομικών.
//
// Όπως και στις παραλίες, τα κλειδιά ΑΠΟΔΕΙΚΝΥΟΝΤΑΙ: ο κατάλογος SKI είναι μέσα στο repo και το
// slug του φτιάχνεται από το `curatedSlug` του ίδιου repo. Καμία γραμμή δεν είναι εικασία.
//
// Η ΔΙΑΦΟΡΑ ΑΠΟ ΤΙΣ ΠΑΡΑΛΙΕΣ: εδώ ο κίνδυνος της επανάληψης είναι ΔΙΠΛΟΣ. Τρεις από τους έξι
// τόπους έχουν καρτέλα οικισμού (Αράχωβα στον Παρνασσό, Καρπενήσι στο Βελούχι, Μέτσοβο κοντά στη
// Βασιλίτσα) ΚΑΙ η στρώση των παραλιών υπάρχει ήδη από την προηγούμενη επανάληψη. Ο φύλακας
// μετράει κοινές εξάδες λέξεων απέναντι σε ΚΑΙ ΤΙΣ ΔΥΟ.
import { describe, it, expect } from "vitest";
import { SKI } from "@/lib/travel-data";
import { curatedSlug } from "@/lib/seo/curated";
import { SKI_RESORT_NAMES } from "@/lib/seo/ski-names-l10n";
import { EL_CHIONODROMIKA, EL_SKI_FORMES, EL_SKI_ANATHESI, elSkiCopy, einaiChionodromikoElGr } from "./el-ski-copy";
import { EL_PARALIES, elBeachCopy } from "./el-beach-copy";
import { BEACH_NAMES } from "@/lib/seo/beach-names-l10n";
import { EL_POLEIS } from "./el-city-facts";
import { elForma, EL_CITY_VIEWS } from "./el-city-copy";

const KLEIDIA = Object.keys(EL_CHIONODROMIKA);
const GR_SKI = SKI.filter((s) => s.countryCode === "GR").map((s) => curatedSlug(s.name));
const GR_SLUGS = new Set(GR_SKI);
const EL_ONOMA = (slug: string): string =>
  (SKI_RESORT_NAMES as Record<string, { el?: string } | undefined>)[slug]?.el ?? slug;

/** Κάθε ακολουθία έξι λέξεων ενός κειμένου. */
const sechs = (s: string): Set<string> => {
  const w = s.replace(/[.,:·—–]/g, " ").split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + 6 <= w.length; i++) out.add(w.slice(i, i + 6).join(" "));
  return out;
};

describe("el-ski-copy: η πόρτα", () => {
  it("δεν ανοίγει σε καμία άλλη γλώσσα", () => {
    const leckt: string[] = [];
    for (const k of KLEIDIA) {
      for (const lang of ["en", "de", "fr", "nl", "it", "es", "ja", "pt", "ru", "bg", "tr"]) {
        if (elSkiCopy(k, lang, "GR", EL_ONOMA(k)) !== undefined) leckt.push(`${lang}/${k}`);
      }
    }
    expect(leckt, `διαρροή σε άλλη γλώσσα: ${JSON.stringify(leckt)}`).toEqual([]);
  });

  it("δεν ανοίγει σε καμία άλλη χώρα", () => {
    const leckt: string[] = [];
    for (const k of KLEIDIA) {
      for (const cc of ["CY", "BG", "TR", "AL", "IT", "FR", "AT", undefined]) {
        if (elSkiCopy(k, "el", cc, EL_ONOMA(k)) !== undefined) leckt.push(`${cc ?? "—"}/${k}`);
      }
    }
    expect(leckt, `διαρροή σε άλλη χώρα: ${JSON.stringify(leckt)}`).toEqual([]);
    expect(einaiChionodromikoElGr("el", "GR")).toBe(true);
    expect(einaiChionodromikoElGr("el", "BG")).toBe(false);
  });

  it("δεν δίνει τίποτε σε χιονοδρομικό χωρίς καρτέλα", () => {
    // Το Μπάνσκο και το Μπόροβετς είναι τα κοντινά βουλγαρικά: ελληνική σελίδα, ξένος τόπος.
    expect(elSkiCopy("bansko", "el", "GR", "Μπάνσκο")).toBeUndefined();
    expect(elSkiCopy("chamonix", "el", "GR", "Σαμονί")).toBeUndefined();
  });
});

describe("el-ski-copy: ο πίνακας αποδεικνύεται", () => {
  it("διαβάζει τον εγκεκριμένο κατάλογο", () => {
    expect(GR_SKI.length).toBe(6);
    expect(KLEIDIA.length).toBe(6);
  });

  it("ΚΑΘΕ κλειδί είναι ελληνικό χιονοδρομικό του καταλόγου", () => {
    const fremd = KLEIDIA.filter((k) => !GR_SLUGS.has(k));
    expect(fremd, `δεν είναι ελληνικό χιονοδρομικό του SKI: ${JSON.stringify(fremd)}`).toEqual([]);
  });

  it("ΚΑΘΕ ελληνικό χιονοδρομικό του καταλόγου έχει καρτέλα — κανένα κενό", () => {
    const ohne = [...GR_SLUGS].filter((s) => !EL_CHIONODROMIKA[s]);
    expect(ohne, `ελληνικό χιονοδρομικό χωρίς καρτέλα: ${JSON.stringify(ohne)}`).toEqual([]);
  });

  it("ΚΑΘΕ κλειδί έχει ήδη ελληνικό όνομα", () => {
    const latinisch = KLEIDIA.filter((k) => !/[Ͱ-Ͽ]/.test(EL_ONOMA(k)));
    expect(latinisch, `χωρίς ελληνικό όνομα στο ski-names-l10n: ${JSON.stringify(latinisch)}`).toEqual([]);
  });

  it("γράφει το `thesi` ως ΠΡΟΘΕΤΙΚΗ φυγή, χωρίς ρήμα σε πρόσωπο", () => {
    const bad = KLEIDIA.filter((k) => {
      const s = EL_CHIONODROMIKA[k]!.thesi;
      return /^[Α-ΩΆ-Ώ]/.test(s) || /\.$/.test(s);
    });
    expect(bad, `το thesi δεν είναι φυγή: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("γράφει το `diko` ως πλήρη πρόταση με κεφαλαίο και ΧΩΡΙΣ τελεία", () => {
    const bad = KLEIDIA.filter((k) => {
      const s = EL_CHIONODROMIKA[k]!.diko;
      return !/^[Α-ΩΆ-Ώ]/.test(s) || /[.·]$/.test(s);
    });
    expect(bad, `το diko δεν είναι πρόταση: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν βάζει ΚΑΜΙΑ τρέχουσα τιμή στο `diko` — μόνο ιστορική χρονιά", () => {
    // Το «1934» του πρώτου αναβατήρα στο Σέλι είναι ιστορικό και επιτρέπεται. Ένα ύψος χιονιού,
    // ένας αριθμός πιστών ή ένα μήκος αναβατήρα παλιώνει μέσα σε μια σεζόν και δεν μπαίνει.
    const ISTORIKA = /\b(18|19|20)\d\d\b/g;
    const bad = KLEIDIA.filter((k) => /\d/.test(EL_CHIONODROMIKA[k]!.diko.replace(ISTORIKA, "")));
    expect(bad, `τρέχουσα τιμή στο diko: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν γράφει ΚΑΝΕΝΑΝ ΥΠΕΡΘΕΤΙΚΟ που δεν επαληθεύτηκε", () => {
    // Ο κατάλογος λέει «Pindus powder» για τη Βασιλίτσα και «Slopes above Delphi» για τον
    // Παρνασσό. Το πρώτο είναι διαφημιστικό, το δεύτερο γεωγραφικό. Η έρευνα επαλήθευσε ΕΝΑ
    // υπερθετικό: ότι το Σέλι είναι το παλαιότερο χιονοδρομικό της χώρας (πρώτος αναβατήρας,
    // 1934). ΜΟΝΟ αυτή η γραμμή επιτρέπεται να το λέει. Κανένα «το μεγαλύτερο», «το ψηλότερο»,
    // «το χιονισμένο πιο πολύ» δεν μπήκε αλλού, γιατί η αναζήτηση ΔΕΝ τα κάλυψε.
    const EPALITHEVMENA = new Set(["seli"]);
    const YPERTHETIKA = /\bτο (?:μεγαλύτερο|ψηλότερο|παλαιότερο|πρώτο|καλύτερο|χιονισμένο)\b|\bπιο (?:ψηλά|πολύ|μεγάλο)\b/;
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      if (EPALITHEVMENA.has(k)) continue;
      const f = EL_CHIONODROMIKA[k]!;
      for (const feld of ["thesi", "diko"] as const) {
        if (YPERTHETIKA.test(f[feld])) bad.push(`${k}.${feld}`);
      }
    }
    expect(bad, `ανεπαλήθευτος υπερθετικός: ${JSON.stringify(bad)}`).toEqual([]);
    // Και η θετική όψη: η ΜΙΑ επαληθευμένη γραμμή όντως το λέει, αλλιώς η έρευνα πήγε χαμένη.
    expect(EL_CHIONODROMIKA.seli!.diko).toMatch(/παλαιότερο/);
    expect(EL_CHIONODROMIKA.seli!.diko).toMatch(/1934/);
  });

  it("δεν δίνει σε δύο χιονοδρομικά το ίδιο `thesi` ή `diko`", () => {
    for (const feld of ["thesi", "diko"] as const) {
      const seen = new Map<string, string>();
      const dop: string[] = [];
      for (const k of KLEIDIA) {
        const v = EL_CHIONODROMIKA[k]![feld];
        if (seen.has(v)) dop.push(`${feld}: ${seen.get(v)} = ${k}`);
        else seen.set(v, k);
      }
      expect(dop, `διπλό ${feld}: ${JSON.stringify(dop)}`).toEqual([]);
    }
  });
});

describe("el-ski-copy: οι φόρμες και το κείμενο", () => {
  it("φέρνει κάθε υποδοχή σε ΚΑΘΕ φόρμα", () => {
    for (const f of EL_SKI_FORMES) {
      for (const slot of ["{seChionodromiko}", "{thesi}", "{diko}"]) {
        expect(f.includes(slot), `λείπει ${slot} από «${f.slice(0, 50)}…»`).toBe(true);
      }
    }
  });

  it("δεν μιλάει σε ΚΑΜΙΑ φόρμα για ΥΨΟΜΕΤΡΟ — αυτό το λέει ο τύπος `oreino`", () => {
    // Η Αράχωβα, το Καρπενήσι και το Μέτσοβο στέκονται στις δύο στρώσεις, και ο τύπος `oreino`
    // λέει ΗΔΗ ότι «κάθε εκατό μέτρα υψομέτρου μετράνε περισσότερο από μια εβδομάδα ημερολογίου».
    // Μια φόρμα χιονοδρομικού που επαναλαμβάνει το ίδιο θέμα δεν προσθέτει σελίδα, προσθέτει
    // διπλότυπο. Το υψόμετρο επιτρέπεται στο `diko`, που ξέρει τον τόπο του.
    const YPSOMETRO = ["υψόμετρο", "υψομέτρου", "υψόμετρα", "μέτρα υψομέτρου"];
    const bad: string[] = [];
    for (const f of EL_SKI_FORMES) {
      for (const w of YPSOMETRO) if (f.includes(w)) bad.push(`«${w}» σε «${f.slice(0, 60)}…»`);
    }
    expect(bad, `φόρμα που επαναλαμβάνει το υψόμετρο: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν αφήνει ΚΕΦΑΛΑΙΑ του σχολίου να φτάσουν στη σελίδα", () => {
    // ΤΟ ΒΡΗΚΑΝ ΤΑ ΜΑΤΙΑ, ΟΧΙ Ο ΦΥΛΑΚΑΣ: η φόρμα του Σελίου έγραφε «το ΥΠΑΡΧΟΝ χιόνι». Τα
    // κεφαλαία είναι η έμφαση των ΣΧΟΛΙΩΝ αυτού του repo και δεν έχουν δουλειά μέσα σε πρόταση
    // που τη διαβάζει επισκέπτης. Ο έλεγχος πιάνει λέξη από τρία κεφαλαία και πάνω.
    const bad: string[] = [];
    for (const f of EL_SKI_FORMES) {
      for (const m of f.matchAll(/(?<![Α-ΩΆ-Ώ])[Α-ΩΆ-Ώ]{3,}(?![α-ωά-ώ])/g)) bad.push(`«${m[0]}» σε «${f.slice(0, 40)}…»`);
    }
    for (const k of KLEIDIA) {
      const fk = EL_CHIONODROMIKA[k]!;
      for (const feld of ["thesi", "diko"] as const) {
        for (const m of fk[feld].matchAll(/(?<![Α-ΩΆ-Ώ])[Α-ΩΆ-Ώ]{3,}(?![α-ωά-ώ])/g)) bad.push(`${k}.${feld}: «${m[0]}»`);
      }
    }
    expect(bad, `κεφαλαία στο κείμενο της σελίδας: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν αρχίζει δύο `diko` με τις ίδιες δύο λέξεις", () => {
    // Τρία από τα έξι άνοιγαν με «Το βουνό». Έξι σελίδες, έξι ανοίγματα — ο ίδιος κανόνας που
    // επέβαλε και τη ΔΙΚΗ ΤΟΥ φόρμα στον κάθε τόπο.
    const seen = new Map<string, string>();
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const arxi = EL_CHIONODROMIKA[k]!.diko.split(/\s+/).slice(0, 2).join(" ");
      if (seen.has(arxi)) bad.push(`«${arxi}»: ${seen.get(arxi)} = ${k}`);
      else seen.set(arxi, k);
    }
    expect(bad, `ίδιο άνοιγμα diko: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("σχεδιάζει ΚΑΘΕ χιονοδρομικό και δεν αφήνει υποδοχή", () => {
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const s = elSkiCopy(k, "el", "GR", EL_ONOMA(k));
      if (!s) { bad.push(`${k}: τίποτε`); continue; }
      if (/\{[a-zA-Z]+\}/.test(s)) bad.push(`${k}: ανοιχτή υποδοχή`);
      if (!/[Ͱ-Ͽ]/.test(s)) bad.push(`${k}: χωρίς ελληνικά`);
      if (s.includes("  ") || s.includes(" ,") || s.includes("..")) bad.push(`${k}: ραφή`);
    }
    expect(bad, JSON.stringify(bad)).toEqual([]);
  });

  it("ΥΠΟΛΟΓΙΖΕΙ ΤΟ ΤΕΛΙΚΟ ΝΥ σωστά", () => {
    // «στον Παρνασσό» / «στη Βασιλίτσα» / «στα 3-5 Πηγάδια». Ένα «στην Βασιλίτσα» προδίδει
    // μηχανική μετάφραση πιο γρήγορα από οποιοδήποτε λάθος περιεχομένου.
    const FONIENTA = "αάεέηήιίϊΐοόυύϋΰωώ";
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const s = elSkiCopy(k, "el", "GR", EL_ONOMA(k))!;
      for (const m of s.matchAll(/(?<![Α-Ωα-ωΆ-Ώά-ώ])στην? ([Α-ΩΆ-Ώ])/g)) {
        const mitN = m[0].startsWith("στην");
        const erst = m[1]!.toLowerCase();
        const idx = m.index! + m[0].length;
        const zwei = (m[1]! + (s[idx] ?? "")).toLowerCase();
        const dipsifo = ["μπ", "ντ", "γκ", "τσ", "τζ"].includes(zwei);
        const brauchtN = FONIENTA.includes(erst) || "κπτξψ".includes(erst);
        if (mitN !== (brauchtN || dipsifo)) bad.push(`${k}: «${m[0]}…»`);
      }
    }
    expect(bad, `λάθος τελικό νυ: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δίνει σε ΚΑΘΕ χιονοδρομικό ΔΙΚΗ ΤΟΥ φόρμα", () => {
    // ΤΟ ΣΦΑΛΜΑ ΠΟΥ ΤΑ ΜΑΤΙΑ ΕΠΙΑΣΑΝ ΚΑΙ Ο ΦΥΛΑΚΑΣ ΟΧΙ: με σκέτο `stableHash % 5` τα Καλάβρυτα,
    // η Βασιλίτσα και τα 3-5 Πηγάδια άνοιγαν με την ΙΔΙΑ πρόταση. Ο έλεγχος διπλότυπου σταθμού
    // πιο κάτω περνούσε, γιατί τα `thesi` και `diko` διαφέρουν — άρα δεν ήταν φύλακας αυτού του
    // πράγματος. Έξι σελίδες που δίνουν σύνδεσμο η μία στην άλλη χρειάζονται έξι ανοίγματα.
    const perForma = new Map<number, string[]>();
    for (const k of KLEIDIA) {
      const i = EL_SKI_ANATHESI[k];
      expect(i, `${k}: χωρίς ανάθεση φόρμας`).not.toBeUndefined();
      perForma.set(i!, [...(perForma.get(i!) ?? []), k]);
    }
    const dop = [...perForma.entries()].filter(([, ks]) => ks.length > 1);
    expect(dop, `κοινή φόρμα: ${JSON.stringify(dop)}`).toEqual([]);
    // Και η αρχή πίσω από τον κανόνα: όσο οι φόρμες φτάνουν για όλους, δεν επιτρέπεται σύμπτωση.
    expect(EL_SKI_FORMES.length).toBeGreaterThanOrEqual(KLEIDIA.length);
  });

  it("δεν ΕΠΑΝΑΛΑΜΒΑΝΕΙ το όνομα του τόπου μέσα στο `diko`", () => {
    // «στο Σέλι, στο Βέρμιο … και το Σέλι είναι το παλαιότερο». Η ίδια κλάση σφάλματος που
    // καθάρισε 836 προτάσεις στη στρώση των οικισμών: η φόρμα βάζει ΗΔΗ το όνομα, άρα το `diko`
    // δεν το ξαναλέει. Μιλάει για «το βουνό», «η πίστα», «εδώ».
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const onoma = EL_ONOMA(k).replace(/[0-9-]/g, "").trim();
      if (onoma.length < 4) continue;
      const stam = onoma.slice(0, -1); // χωρίς την κατάληξη, για να πιάσει και τις πτώσεις
      if (new RegExp(`(?<![Α-Ωα-ωΆ-Ώά-ώ])${stam}`).test(EL_CHIONODROMIKA[k]!.diko)) bad.push(`${k}: «${onoma}»`);
    }
    expect(bad, `το diko ξαναλέει το όνομα: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν ΕΠΑΝΑΛΑΜΒΑΝΕΙ φράση του δικού του `thesi` μέσα στο `diko`", () => {
    // «στο Βελούχι, πάνω από την πόλη … σηκώνεται χίλια μέτρα πάνω από την πόλη». Δύο φορές η
    // ίδια τριάδα μέσα στην ίδια παράγραφο.
    const treis = (s: string) => {
      const w = s.replace(/[.,:·—–]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 3 <= w.length; i++) out.add(w.slice(i, i + 3).join(" "));
      return out;
    };
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      const f = EL_CHIONODROMIKA[k]!;
      const tr = treis(f.thesi);
      for (const g of treis(f.diko)) if (tr.has(g)) bad.push(`${k}: «${g}»`);
    }
    expect(bad, `κοινή τριάδα thesi/diko: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν τοποθετεί δύο χιονοδρομικά με την ΙΔΙΑ φράση", () => {
    // Τα Καλάβρυτα και το Καρπενήσι έγραφαν και τα δύο «πάνω από την πόλη». Αληθές και στα δύο,
    // αλλά ο έλεγχος ίσου `thesi` δεν το έπιανε γιατί οι συμβολοσειρές διαφέρουν συνολικά.
    const treis = (s: string) => {
      const w = s.replace(/[.,:·—–]/g, " ").split(/\s+/).filter(Boolean);
      const out = new Set<string>();
      for (let i = 0; i + 3 <= w.length; i++) out.add(w.slice(i, i + 3).join(" "));
      return out;
    };
    const seen = new Map<string, string>();
    const bad: string[] = [];
    for (const k of KLEIDIA) {
      for (const g of treis(EL_CHIONODROMIKA[k]!.thesi)) {
        if (seen.has(g)) bad.push(`«${g}»: ${seen.get(g)} = ${k}`);
        else seen.set(g, k);
      }
    }
    expect(bad, `κοινή τριάδα θέσης: ${JSON.stringify(bad)}`).toEqual([]);
  });

  it("δεν δίνει σε δύο χιονοδρομικά τον ίδιο ΣΧΕΔΙΑΣΜΕΝΟ σταθμό", () => {
    const seen = new Map<string, string>();
    const dop: string[] = [];
    for (const k of KLEIDIA) {
      const s = elSkiCopy(k, "el", "GR", EL_ONOMA(k))!;
      if (seen.has(s)) dop.push(`${seen.get(s)} = ${k}`);
      else seen.set(s, k);
    }
    expect(dop, JSON.stringify(dop)).toEqual([]);
  });

  it("γράφει ελληνική τυπογραφία και κανένα λατινικό εισαγωγικό", () => {
    const bad = KLEIDIA.filter((k) => /["“”]/.test(elSkiCopy(k, "el", "GR", EL_ONOMA(k))!));
    expect(bad, JSON.stringify(bad)).toEqual([]);
  });
});

describe("el-ski-copy: καμία κοινή φράση με τις ΑΛΛΕΣ ΔΥΟ ελληνικές στρώσεις", () => {
  const skiSechsen = (): Map<string, string> => {
    const m = new Map<string, string>();
    for (const k of KLEIDIA) {
      for (const g of sechs(elSkiCopy(k, "el", "GR", EL_ONOMA(k))!)) if (!m.has(g)) m.set(g, k);
    }
    return m;
  };

  it("δεν μοιράζεται εξάδα με το el-city-copy", () => {
    const stadt = new Set<string>();
    for (const [key, f] of Object.entries(EL_POLEIS)) {
      for (const v of EL_CITY_VIEWS) {
        const s = elForma(v, "ΟΡΤ", f, `${key.slice(3)}|${v}`);
        if (s) for (const g of sechs(s)) stadt.add(g);
      }
    }
    const treffer: string[] = [];
    for (const [g, k] of skiSechsen()) if (stadt.has(g)) treffer.push(`${k}: «${g}»`);
    expect(treffer, `κοινή εξάδα με τους οικισμούς: ${JSON.stringify(treffer.slice(0, 8))}`).toEqual([]);
  });

  it("δεν μοιράζεται εξάδα με το el-beach-copy", () => {
    // Η ΙΔΙΑ ΠΑΓΙΔΑ ΑΠΟ ΤΗΝ ΑΛΛΗ ΠΛΕΥΡΑ: και οι δύο στρώσεις γράφτηκαν από το ίδιο χέρι μέσα σε
    // δύο επαναλήψεις, άρα ο κίνδυνος να ξαναπεί η μία τη φράση της άλλης είναι μεγαλύτερος, όχι
    // μικρότερος. Μια παραλία και ένα χιονοδρομικό δεν μοιράζονται ποτέ σελίδα αλλά μοιράζονται
    // τον ίδιο αναγνώστη.
    const strand = new Set<string>();
    const onomaP = (slug: string): string =>
      (BEACH_NAMES as Record<string, { el?: string } | undefined>)[slug]?.el ?? slug;
    for (const k of Object.keys(EL_PARALIES)) {
      const s = elBeachCopy(k, "el", "GR", onomaP(k));
      if (s) for (const g of sechs(s)) strand.add(g);
    }
    const treffer: string[] = [];
    for (const [g, k] of skiSechsen()) if (strand.has(g)) treffer.push(`${k}: «${g}»`);
    expect(treffer, `κοινή εξάδα με τις παραλίες: ${JSON.stringify(treffer.slice(0, 8))}`).toEqual([]);
  });
});
