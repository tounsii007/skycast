import { describe, it, expect } from "vitest";
import { eventHubStrings, EVENT_HUB_EN, EVENT_HUB_L10N } from "./event-hub-i18n";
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
    expect(eventHubStrings("xx")).toBe(EVENT_HUB_EN);
    expect(eventHubStrings("en").faq).toBeDefined();
  });

  it("a language without its own intro/FAQ omits them — never leaks English prose", () => {
    // de has localized title/desc/heading but no translated intro/faq yet: the fields must be
    // undefined so the hub renders no block (and no FAQPage) rather than English under German copy.
    expect(EVENT_HUB_L10N.de.heading).toBe("Event-Wetter");
    expect(EVENT_HUB_L10N.de.intro).toBeUndefined();
    expect(EVENT_HUB_L10N.de.faq).toBeUndefined();
    expect(eventHubStrings("de").faq).toBeUndefined();
  });
});
