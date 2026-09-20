// Per-activity "what makes good weather for X" guide for the /best-weather-for-<activity>
// pages. Pure SSR prose (no client code, no live data → crawlable) that gives each of the five
// activity pages a genuinely DISTINCT, substantive body beyond the keyword-swap template. The
// per-activity distinctness is DATA-DRIVEN (ideal band + factor order + dominant factor below),
// aligned to the real activity-score.ts weighting (cycling → wind dominates, running → coolest
// band, grilling → warm & dry), so it is truthful, not filler. Localized across every SEO
// language via activity-guide-locales, so the /<lang>/ variants get it in their own language.
import type { Activity } from "@/lib/seo/activity-score";
import { ACTIVITY_GUIDE_TEMPLATES } from "@/lib/seo/activity-guide-locales";
import { frInterpolate } from "@/lib/seo/fr-liaison";

type FactorKey = "temp" | "dry" | "wind" | "sun";

// Language-neutral per-activity data. `lo`/`hi` = the ideal °C band and `factors` (ordered by
// weight, dominant first) mirror SPECS in lib/seo/activity-score.ts; `dominant` is named in the
// lead sentence. This is what makes each activity's guide distinct in EVERY language.
export const GUIDE_DATA: Record<Activity, { lo: number; hi: number; factors: FactorKey[]; dominant: FactorKey }> = {
  hiking: { lo: 10, hi: 22, factors: ["temp", "dry", "wind", "sun"], dominant: "temp" },
  running: { lo: 7, hi: 16, factors: ["temp", "dry", "sun", "wind"], dominant: "temp" },
  cycling: { lo: 14, hi: 24, factors: ["wind", "temp", "dry", "sun"], dominant: "wind" },
  camping: { lo: 16, hi: 27, factors: ["dry", "temp", "wind", "sun"], dominant: "dry" },
  grilling: { lo: 19, hi: 30, factors: ["dry", "temp", "sun", "wind"], dominant: "dry" },
};

const sub = (t: string, v: Record<string, string>, lang?: string) =>
  lang === "fr" ? frInterpolate(t ?? "", v, false) : (t ?? "").replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const strings = (lang: string): Record<string, string> =>
  ACTIVITY_GUIDE_TEMPLATES[lang] ?? ACTIVITY_GUIDE_TEMPLATES.en;

/**
 * Activity-distinct, fully-SSR, localized guide explaining what the score rewards for this
 * activity. `act` is the already-localized activity term to embed (e.g. "hiking" / "Wandern").
 */
export function ActivityGuide({ activity, lang = "en", act }: { activity: Activity; lang?: string; act: string }) {
  const M = strings(lang);
  const d = GUIDE_DATA[activity];
  const band = { lo: String(d.lo), hi: String(d.hi) };
  const factorNoun = (f: FactorKey) => M[`f.${f}`] ?? f;
  const factorDesc = (f: FactorKey) => (f === "temp" ? sub(M["desc.temp"], band, lang) : M[`desc.${f}`]);

  return (
    <section aria-labelledby={`actguide-${activity}`} className="rounded-3xl glass p-5 space-y-3">
      <h2 id={`actguide-${activity}`} className="text-sm font-semibold text-ink">
        {sub(M.heading, { act }, lang)}
      </h2>
      <p className="text-sm leading-relaxed text-ink-soft">
        {sub(M.lead, { act, ...band, factor: factorNoun(d.dominant) }, lang)}
      </p>
      {M[`nuance.${activity}`] && (
        <p className="text-sm leading-relaxed text-ink-dim">{M[`nuance.${activity}`]}</p>
      )}
      <ul className="space-y-1.5">
        {d.factors.map((f) => (
          <li key={f} className="flex gap-2 text-sm text-ink-dim">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-ink/30" />
            <span>{factorDesc(f)}</span>
          </li>
        ))}
      </ul>
      <p className="text-[11px] leading-relaxed text-ink-dim">{sub(M.method, { act }, lang)}</p>
    </section>
  );
}
