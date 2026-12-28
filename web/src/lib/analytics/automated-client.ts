import crawlerPolicy from "../seo/crawler-policy.json";

// Is this request from an automated browser rather than a person?
//
// ONLY for measurement endpoints. This is not a security control and must never gate content:
// every token below is self-declared and trivially spoofable, and a crawler that lies is served
// exactly like a visitor. The single question it answers is "should this sample enter a dataset
// that is supposed to describe humans".
//
// WHY IT EXISTS: the site collects its own field Core Web Vitals (POST /api/vitals, a Postgres
// aggregate per metric+rating). Nothing filtered the sender, and a JS-rendering crawler fires
// useReportWebVitals on every page it renders — so an audit day writes thousands of headless
// datacentre samples into the table the ranking-relevant LCP/INP/CLS distribution is read from.
// Measured in the nginx log:
//
//   29.08.2026     548 beacons,    47 from crawlers   (9 %)
//   30.08.2026     905 beacons,   156 from crawlers  (17 %)
//   31.08.2026   4.655 beacons, 4.157 from crawlers  (89 %)  ← Ahrefs Site Audit ran that day
//
// 4.061 of those 4.157 were a single agent, AhrefsSiteAudit/6.1. So on the day the site was
// audited, nine out of ten "real user" measurements came from a headless Chrome in a datacentre —
// the numbers were not merely noisy, they described the crawler.
//
// The list is short on purpose: it names what actually appeared in our own logs plus the standard
// lab-measurement agents (Lighthouse/PageSpeed/WebPageTest), whose numbers are lab data and
// likewise do not belong in a FIELD aggregate. A false positive costs one dropped sample out of
// thousands; a false negative is what the table above shows.
const AUTOMATED =
  // "page[ -]?speed" carries the space because PSI has shipped the UA both ways over the years.
  /(?:bot\b|bot[/;)\s]|crawler|spider|slurp|headlesschrome|lighthouse|page[ -]?speed|ptst\/|phantomjs|puppeteer|playwright|selenium|webdriver)/i;

const namedAgents = crawlerPolicy.bots.filter((bot) => !bot.repOnly)
  .flatMap((bot) => [bot.name, ...(bot.aliases ?? [])])
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const namedAutomation = new RegExp(`(?:^|[\\s;(])(?:${namedAgents.join("|")})(?:/[0-9][A-Za-z0-9._-]*)?(?=$|[\\s;)])`, "i");

/** True when the User-Agent declares an automated browser. Empty/absent UA counts as automated:
 *  a real browser always sends one, and a beacon without one is not a person we can describe. */
export function isAutomatedClient(ua: string | null | undefined): boolean {
  const s = (ua ?? "").trim();
  if (!s) return true;
  return namedAutomation.test(s) || AUTOMATED.test(s);
}
