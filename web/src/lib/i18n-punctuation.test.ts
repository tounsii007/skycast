import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { listJoin, nameJoin, paren, labelColon, numRange, wideRange, rangeDash } from "./i18n-punctuation";
import { CR_L10N } from "./seo/climate-risk-i18n-locales";
import { POLLEN_PROD_L10N } from "./seo/pollen-product-l10n";

// Einige japanische Sätze entstehen erst beim Rendern: die Vorlage trägt einen Platzhalter,
// das Bauteil füllt ihn mit einer selbst verbundenen Liste. Die Fugenzeichen standen fest im
// Bauteil und waren damit in allen 34 Sprachen ASCII — im Japanischen also mitten im Satz:
//
//     本日東京の空気中の花粉は主にイネ科, カバノキ, ハンノキです。
//     …負荷は猛暑日 (大幅に増加), 熱帯夜 (大幅に増加)です。 同じ期間に…
//
// `seo/cjk-punctuation.guard.test.ts` nennt genau das einen Defekt, prüft aber nur
// Stringliterale — diese Sätze gibt es als Literal nirgends. Dieser Wächter prüft die beiden
// Hälften, die man prüfen KANN: die Helfer, mit denen die Bauteile jetzt fügen, und die Form
// der japanischen Vorlagen, die daran anschliessen.

const CJK = /[぀-ヿ一-鿿]/;
/** ASCII-Satzzeichen mit einem CJK-Zeichen links oder rechts davon. */
const OFFENDING = /(?<=[぀-ヿ一-鿿])[,;:!?()]|[,;:!?()](?=[぀-ヿ一-鿿])/;

describe("Satzzeichen, die der Code setzt", () => {
  it("verbindet eine japanische Aufzählung mit dem Ideographenkomma", () => {
    expect(listJoin(["猛暑日", "熱帯夜", "表層土壌水分"], "ja")).toBe("猛暑日、熱帯夜、表層土壌水分");
    expect(listJoin(["Hot days", "Tropical nights"], "en")).toBe("Hot days, Tropical nights");
    expect(listJoin(["Hitzetage", "Tropennächte"], "de")).toBe("Hitzetage, Tropennächte");
    // Eine unbekannte Sprache muss die lateinische Form bekommen, nicht die japanische.
    expect(listJoin(["a", "b"], "xx")).toBe("a, b");
  });

  it("verbindet japanische Etikettenreihen mit dem Nakaguro, nicht mit U+00B7", () => {
    const ja = nameJoin(["月：低い", "火：中程度"], "ja");
    expect(ja).toBe("月：低い・火：中程度");
    expect(ja).not.toContain("·");
    expect(nameJoin(["Mon: low", "Tue: moderate"], "en")).toBe("Mon: low · Tue: moderate");
  });

  it("klammert im Japanischen vollbreit und ohne Leerzeichen davor", () => {
    expect(paren("大幅に増加", "ja")).toBe("（大幅に増加）");
    expect(paren("sharply up", "en")).toBe(" (sharply up)");
  });

  it("setzt den Doppelpunkt im Japanischen vollbreit", () => {
    expect(labelColon("月", "低い", "ja")).toBe("月：低い");
    expect(labelColon("Mon", "low", "en")).toBe("Mon: low");
  });

  // Die Sätze, wie die Bauteile sie bauen — mit den ECHTEN japanischen Vorlagen und
  // Etiketten, nicht mit erfundenen. Bricht eine Vorlage die Regel, fällt das hier auf,
  // auch wenn die Fuge stimmt.
  it("baut den japanischen Klimarisiko-Absatz ohne lateinische Satzzeichen", () => {
    const t = CR_L10N.ja;
    const movers = ["猛暑日", "熱帯夜"].map((l, i) => `${l}が${["大幅に増加", "増加"][i]}`);
    const named = ["猛暑日", "熱帯夜"].map((l, i) => `${l}${paren(["大幅に増加", "増加"][i], "ja")}`);
    const sentences = [
      t.summaryShifts.replace("{movers}", listJoin(movers, "ja")),
      t.assessBody.replace("{city}", "東京").replace("{hazards}", listJoin(named, "ja"))
        .replace("{easing}", t.assessEasing.replace("{easing}", listJoin(named.slice(0, 1), "ja"))),
    ];
    for (const s of sentences) {
      expect(CJK.test(s)).toBe(true);
      expect(OFFENDING.exec(s)?.[0] ?? "", s).toBe("");
      // Nach 。 folgt im Japanischen kein Leerzeichen — das Zeichen trägt seinen Vorschub selbst.
      expect(s, s).not.toMatch(/。[ \t]/);
      expect(s, s).not.toMatch(/^[ \t]/);
    }
  });

  it("baut die japanische Pollen-Antwort ohne lateinische Satzzeichen", () => {
    const p = POLLEN_PROD_L10N.ja as Record<string, string>;
    const a4 = p.a4.replace("{city}", "東京")
      .replace("{types}", listJoin(["イネ科", "カバノキ", "ハンノキ"], "ja"))
      .replace("{type}", "イネ科").replace("{count}", "1240").replace("{risk}", "非常に高い");
    const a5 = p.a5.replace("{city}", "東京")
      .replace("{list}", nameJoin(["月".concat("：低い"), "火：中程度"], "ja"));
    for (const s of [a4, a5]) {
      expect(CJK.test(s)).toBe(true);
      expect(OFFENDING.exec(s)?.[0] ?? "", s).toBe("");
      expect(s, s).not.toMatch(/^[ \t]/);
    }
    // a6rain wird direkt an a6 gehängt und darf deshalb nicht mit einem Leerzeichen anfangen.
    expect(p.a6rain, p.a6rain).not.toMatch(/^[ \t]/);
  });

  // Ein angehängtes Satzstück, das mit einem halbbreiten Leerzeichen beginnt, ist der
  // englische Satzabstand — im Japanischen eine sichtbare Lücke hinter dem 。. Fünf solche
  // Werte waren ausgeliefert (climate-risk 2, pollen 1, plus die Kopie im Scratch-JSON).
  it("kein japanischer Wert dieser Vorlagen beginnt mit einem halbbreiten Leerzeichen", () => {
    const bad: string[] = [];
    for (const [file, dict] of [
      ["climate-risk-i18n-locales.ts", CR_L10N.ja as unknown as Record<string, unknown>],
      ["pollen-product-l10n.ts", POLLEN_PROD_L10N.ja as unknown as Record<string, unknown>],
    ] as const) {
      for (const [k, v] of Object.entries(dict)) {
        if (typeof v === "string" && /^[ \t]/.test(v)) bad.push(`${file} ${k}: ${JSON.stringify(v.slice(0, 40))}`);
      }
    }
    expect(bad.join("\n")).toBe("");
  });

  // Und die Kopie im Scratch-Verzeichnis, aus der die Tabelle zusammengesetzt wird — sonst
  // kommt der Wert beim nächsten Zusammensetzen zurück.
  it("auch die JSON-Quelle unter scratch-i18n traegt kein fuehrendes Leerzeichen", () => {
    const p = resolve(__dirname, "..", "..", "scratch-i18n", "cr", "ja.json");
    const json = JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;
    const bad = Object.entries(json)
      .filter(([, v]) => typeof v === "string" && /^[ \t]/.test(v as string))
      .map(([k, v]) => `${k}: ${JSON.stringify((v as string).slice(0, 40))}`);
    expect(bad.join("\n")).toBe("");
  });
});

// ── Zahlenbereiche ──────────────────────────────────────────────────────────
//
// Der japanische Bereich wird mit der Wellenlinie 〜 (U+301C) gezogen, nicht mit dem
// Halbgeviertstrich. `seo/typography.guard.test.ts` prüft das für die ausgelieferten WERTE;
// was es nicht sehen kann, ist der Bereich, den der CODE erst beim Rendern zusammensetzt —
// 34 solcher Stellen in 22 Dateien schrieben `${lo}–${hi}` sprachunabhängig, und auf dem
// japanischen Schirm stand das Etikett dann neben dem geänderten Satz in der alten Form.
// Die zweite Hälfte dieses Wächters ist deshalb ein Lauf über den Quelltext selbst.

describe("Zahlenbereiche", () => {
  it("zieht einen japanischen Zahlenbereich mit der Wellenlinie", () => {
    expect(numRange(0, 100, "ja")).toBe("0〜100");
    expect(numRange(1991, 2020, "ja")).toBe("1991〜2020");
    expect(numRange(0, 100, "en")).toBe("0–100");
    expect(numRange(1991, 2020, "de")).toBe("1991–2020");
    // Eine unbekannte Sprache bekommt die lateinische Form, nicht die japanische.
    expect(numRange("a", "b", "xx")).toBe("a–b");
  });

  it("nimmt auch ein BCP-47-Tag, weil die Diagramm-Bauteile nur `bcp` durchreichen", () => {
    expect(numRange(25, 75, "ja-JP")).toBe("25〜75");
    expect(numRange(25, 75, "de-AT")).toBe("25–75");
    expect(rangeDash("ja-JP")).toBe("〜");
    expect(rangeDash("zh-Hans")).toBe("–"); // zh ist bewusst NICHT freigeschaltet
  });

  it("lässt einem langen Etikettenpaar lateinisch Luft, im Japanischen nicht", () => {
    expect(wideRange("5 Sep", "2 Okt", "de")).toBe("5 Sep – 2 Okt");
    expect(wideRange("9月5日", "10月2日", "ja")).toBe("9月5日〜10月2日");
    // Kein halbbreites Leerzeichen zwischen CJK-Glyphen — dieselbe Regel wie bei `paren`.
    expect(wideRange("9月5日", "10月2日", "ja")).not.toContain(" ");
  });

  // Der eigentliche Befund: der Bereich, den der CODE baut. Ein Lauf über den Quelltext,
  // weil es diese Zeichenketten als Literal nirgends gibt — sie entstehen erst beim Rendern.
  //
  // Was hier NICHT zählt und warum:
  //   • Kommentare und JSDoc — dort ist der Strich englische Prosa.
  //   • `HubGuide.tsx` — eine rein englische Tabelle, die nur die (en)-Routen rendern; ihre
  //     lokalisierten Zwillinge lassen den Block ausdrücklich weg.
  //   • Die englischen Nachschlage-SCHLÜSSEL in `dataset-var-loc-*.ts` / `dsVars(...)`.
  //     Verliert der Schlüssel seinen Strich, fällt die Übersetzung STUMM aus — genau die
  //     Falle, an der die Kampagne vom 20.09. beinahe hängengeblieben wäre.
  //   • Die Sprachtabellen selbst: dort ist der Wert pro Sprache geschrieben, und den prüft
  //     `seo/typography.guard.test.ts`.
  it("baut keinen Zahlenbereich mehr ohne die Seitensprache", () => {
    const EXEMPT = [
      /\/HubGuide\.tsx$/,      // englische Hub-Tabelle, nur auf (en)-Routen gerendert
      /\/dataset-var-loc-/,     // englische Nachschlage-Schluessel
      /\/(?:i18n-seo|seo-locales-extra)\.ts$/, // Sprachtabellen, die ihre Saetze als FUNKTIONEN schreiben:
                                // `faqTodayA: (c, t) => \`…\`` — je Sprache eine eigene, also ein
                                // WERT und nicht Code. Den japanischen prueft typography.guard.
      /\.test\.tsx?$/,
    ];
    const SRC = resolve(__dirname, "..");
    const files: string[] = [];
    const walk = (d: string) => {
      for (const e of readdirSync(d)) {
        const p = join(d, e).replace(/\\/g, "/");
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e)) files.push(p);
      }
    };
    walk(join(SRC, "lib"));
    walk(join(SRC, "components"));
    // Ein Wächter, der nichts mehr liest, ist grün und wertlos.
    expect(files.length).toBeGreaterThan(400);

    // Ein Bereich, den der CODE setzt — erkennbar an zwei Dingen zugleich. Erstens an der
    // echten Interpolation `${…}`, die eine Sprachtabelle nie hat (die schreibt `{min}` ohne
    // Dollar). Zweitens am ENGEN Strich: ein Bereich wird ohne Luft gesetzt, während
    // `${city} – ${wert} km/h` in der Bundesland-Prosa ein Gedankenstrich ist und bleiben soll.
    const CODE_RANGE = /\$\{[^}]*\}–(?:\$\{|[0-9])|[0-9]–\$\{/;
    const bad: string[] = [];
    for (const p of files) {
      if (EXEMPT.some((re) => re.test(p))) continue;
      const src = readFileSync(p, "utf8");
      if (!src.includes("–")) continue;
      src.split("\n").forEach((l, i) => {
        const s = l.trimStart();
        if (s.startsWith("//") || s.startsWith("*") || s.startsWith("/*")) return;
        if (CODE_RANGE.test(l)) bad.push(`${p.split("/").slice(-2).join("/")}:${i + 1} ${l.trim().slice(0, 90)}`);
      });
    }
    expect(bad.slice(0, 12).join("\n")).toBe("");
  });
});
