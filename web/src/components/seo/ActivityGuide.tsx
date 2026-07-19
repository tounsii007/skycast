// Per-activity "what makes good weather for X" guide for the /best-weather-for-<activity>
// pages. Pure SSR prose (no client code, no live data → crawlable) that gives each of the five
// activity pages a genuinely DISTINCT, substantive body beyond the keyword-swap template — the
// text is aligned to the real activity-score.ts weighting (cycling → wind dominates, running →
// coolest ideal band, grilling → warm & dry), so it is truthful, not filler. English only, and
// rendered ONLY on the English (un-prefixed) pages: the /<lang>/ variants are localized + indexed
// under their own path, so we don't inject English there. Localizing this guide is the follow-up.
import type { Activity } from "@/lib/seo/activity-score";

interface Guide {
  lead: string;
  /** Ordered by importance to the score — the first is the most heavily weighted factor. */
  factors: string[];
}

// Kept in sync with SPECS in lib/seo/activity-score.ts (ideal bands + weight order).
const GUIDES: Record<Activity, Guide> = {
  hiking: {
    lead: "Good hiking weather is about staying comfortable over hours on the trail. The sweet spot is a mild 10–22°C — warm enough without a heavy jacket, cool enough for a steady climb. Rain is the biggest spoiler, bringing slippery ground and low cloud, so the score weights temperature and staying dry equally, with wind and sunshine close behind.",
    factors: [
      "Temperature — a mild 10–22°C is ideal.",
      "Dry conditions — rain is weighted as heavily as temperature.",
      "Light wind — exposed ridgelines feel colder and harder.",
      "Some sun — clear-ish skies for the views and warmth.",
    ],
  },
  running: {
    lead: "Runners do best when it is cool. The ideal band is 7–16°C — the lowest of any activity here — because a running body generates a lot of heat and struggles to shed it once the air turns warm and muggy. Temperature carries the most weight of all the factors, followed by staying dry; wind matters least.",
    factors: [
      "Cool temperature — 7–16°C, the coolest ideal band of the five.",
      "Dry conditions — heavy rain drags the score down.",
      "Lower cloud/humidity — easier to shed heat.",
      "Wind — the least important factor for running.",
    ],
  },
  cycling: {
    lead: "Cycling is the one activity where wind, not temperature, dominates the score: a stiff headwind ruins an otherwise perfect ride, so wind carries the highest weight of any activity here. A comfortable 14–24°C, dry roads for grip, and calm air make the ideal ride.",
    factors: [
      "Wind — the single most heavily weighted factor for cycling.",
      "Temperature — 14–24°C keeps the effort comfortable.",
      "Dry roads — rain cuts grip and visibility.",
      "Sun — a minor bonus once the rest lines up.",
    ],
  },
  camping: {
    lead: "For camping the score leans on staying dry — rain is weighted highest, because a wet pitch and soaked gear define the trip. A mild 16–27°C keeps both the daytime and the evening comfortable, and light wind makes pitching the tent far easier.",
    factors: [
      "Dry conditions — rain is the most heavily weighted factor.",
      "Temperature — 16–27°C, comfortable day and night.",
      "Light wind — calmer air makes pitching and sleeping easier.",
      "Clear skies — a bonus for the stars and warmth.",
    ],
  },
  grilling: {
    lead: "Grilling wants a warm, dry evening. The ideal band is the warmest of the five at 19–30°C, and dry weather is weighted highest since nothing ends a barbecue faster than rain. Light wind keeps the flame steady and the smoke away from your guests.",
    factors: [
      "Dry conditions — rain is the most heavily weighted factor.",
      "Warm temperature — 19–30°C, the warmest ideal band here.",
      "Light wind — for a steady flame and controllable smoke.",
      "A pleasant, sunny evening rounds it off.",
    ],
  },
};

/** Activity-distinct, fully-SSR guide explaining what the score rewards for this activity. */
export function ActivityGuide({ activity }: { activity: Activity }) {
  const g = GUIDES[activity];
  return (
    <section aria-labelledby={`actguide-${activity}`} className="rounded-3xl glass p-5 space-y-3">
      <h2 id={`actguide-${activity}`} className="text-sm font-semibold text-ink">
        What makes good {activity} weather?
      </h2>
      <p className="max-w-3xl text-sm leading-relaxed text-ink-soft">{g.lead}</p>
      <ul className="space-y-1.5">
        {g.factors.map((f, i) => (
          <li key={i} className="flex gap-2 text-sm text-ink-dim">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-ink/30" />
            <span className="max-w-3xl">{f}</span>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl text-[11px] leading-relaxed text-ink-dim">
        The live ranking above blends temperature, rain, wind and sun with these per-activity
        weights, then applies hard penalties for thunderstorms, snow and rain — so it reflects
        what actually matters for {activity}, not just the headline temperature.
      </p>
    </section>
  );
}
