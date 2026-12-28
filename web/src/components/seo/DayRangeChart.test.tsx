import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {LOCALES} from '@/lib/i18n';
import {dayColumnLabel} from '@/lib/date-field-label';

// motion.* → render their children (childless bars collapse to null); the sr-only table + the
// role=img wrapper are plain HTML, which is what these tests assert.
vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => (props.children ?? null) }),
  useReducedMotion: () => true,
}));

const { DayRangeChart } = await import("./DayRangeChart");

const days = [
  { label: "Mon", sublabel: "1 Jan", high: 10, low: 2, highLabel: "10°", lowLabel: "2°", precipLabel: "20%" },
  { label: "Tue", sublabel: "2 Jan", high: 12, low: 4, highLabel: "12°", lowLabel: "4°", precipLabel: "10%" },
];

describe("DayRangeChart", () => {
  it.each(LOCALES.map(l=>l.code))('%s renders the native day-column label',code=>{
    expect(Intl.DisplayNames.supportedLocalesOf([code])).toHaveLength(1);
    const label=dayColumnLabel(code);
    const html=renderToStaticMarkup(<DayRangeChart days={days} ariaLabel="fixture" colLabels={{day:label}}/>);
    expect(html).toContain(`>${label}</th>`);
    if(!code.startsWith('en'))expect(label).not.toBe('Day');
  });
  it("exposes an sr-only data table with localized headers + per-day values", () => {
    const html = renderToStaticMarkup(
      <DayRangeChart days={days} ariaLabel="Forecast" colLabels={{ day: "Day", high: "High", low: "Low", precip: "Rain" }} />,
    );
    expect(html).toContain("sr-only");
    expect(html).toContain("<caption>Forecast</caption>");
    for (const h of ["Day", "High", "Low", "Rain"]) expect(html).toContain(`>${h}</th>`);
    expect(html).toContain("Mon 1 Jan");
    expect(html).toContain("10°");
    expect(html).toContain("20%");
  });

  it("marks the visual chart as role=img with the aria-label (values not duplicated to AT)", () => {
    const html = renderToStaticMarkup(<DayRangeChart days={days} ariaLabel="Berlin forecast" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Berlin forecast"');
  });

  it("omits the precip column when no day carries a precip label", () => {
    const noPrecip = days.map((day) => ({ ...day, precipLabel: undefined }));
    const html = renderToStaticMarkup(<DayRangeChart days={noPrecip} ariaLabel="x" colLabels={{ day: "Day", high: "High", low: "Low", precip: "Rain" }} />);
    expect(html).not.toContain(">Rain</th>");
  });
});
