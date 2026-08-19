import { describe, it, expect } from "vitest";
import { eventHubStrings, EVENT_HUB_EN, EVENT_HUB_L10N } from "./event-hub-i18n";
import { EVENT_HUB_COPY } from "./event-hub-copy";
import { faqLd } from "./jsonld";

describe("event-hub-i18n", () => {
  it("ships a rich English intro (multiple non-empty paragraphs)", () => {
    expect(EVENT_HUB_EN.intro).toBeDefined();
    expect(EVENT_HUB_EN.intro!.length).toBeGreaterThanOrEqual(2);
    for (const p of EVENT_HUB_EN.intro!) expect(p.trim().length).toBeGreaterThan(80);
  });

  it("ships an English FAQ with a heading and well-formed Q&As", () => {
    expect(EVENT_HUB_EN.faqHeading?.trim().length).toBeGreaterThan(0);
    expect(EVENT_HUB_EN.faq!.length).toBeGreaterThanOrEqual(4);
    for (const { q, a } of EVENT_HUB_EN.faq!) {
      expect(q.trim().endsWith("?")).toBe(true); // a question is a question
      expect(a.trim().length).toBeGreaterThan(40);
    }
  });

  it("faqLd mirrors the FAQ one-to-one as a schema.org FAQPage", () => {
    const ld = faqLd(EVENT_HUB_EN.faq!) as {
      "@type": string;
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(ld["@type"]).toBe("FAQPage");
    expect(ld.mainEntity).toHaveLength(EVENT_HUB_EN.faq!.length);
    expect(ld.mainEntity[0].name).toBe(EVENT_HUB_EN.faq![0].q);
    expect(ld.mainEntity[0].acceptedAnswer.text).toBe(EVENT_HUB_EN.faq![0].a);
  });

  it("resolves English (and unknown langs) to the copy that carries intro + FAQ", () => {
    expect(eventHubStrings("en")).toBe(EVENT_HUB_EN);
    expect(eventHubStrings("xx")).toBe(EVENT_HUB_EN); // unknown → English, never a half-localized mix
    expect(eventHubStrings("en").faq).toBeDefined();
  });

  it("merges LOCALIZED intro + FAQ for a translated language (German) — never English prose", () => {
    // The prose lives in the separate copy table, not inline in the meta entry…
    expect(EVENT_HUB_L10N.de.intro).toBeUndefined();
    // …but eventHubStrings merges it, so the German page gets German meta AND German intro/FAQ.
    const de = eventHubStrings("de");
    expect(de.heading).toBe("Event-Wetter");
    expect(de.intro!.length).toBeGreaterThanOrEqual(2);
    expect(de.faqHeading).toBe("Eventwetter – häufig gestellte Fragen");
    expect(de.faq!.length).toBeGreaterThanOrEqual(4);
    expect(de.faq![0].q).not.toBe(EVENT_HUB_EN.faq![0].q); // German, not the English source
  });

  it("every localized meta entry also has localized copy — no title in one language, FAQ in another", () => {
    for (const lang of Object.keys(EVENT_HUB_L10N)) {
      expect(EVENT_HUB_COPY[lang], `missing event-hub copy for ${lang}`).toBeDefined();
    }
  });
});
