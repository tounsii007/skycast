// MetService — the official New Zealand severe-weather warning authority. Public CAP
// Atom feed (keyless, CC BY 4.0); each entry links to a standalone CAP XML carrying a
// <polygon>, so the shared resolver point-in-polygon matches the user's location.
// Attribution: "Source: MetService (Meteorological Service of New Zealand)".
import { resolveCapFeed } from "../capFeed";
import type { Warn, WarnCtx } from "../types";

const FEED = "https://alerts.metservice.com/cap/atom";

export function metservice(ctx: WarnCtx): Promise<Warn[]> {
  return resolveCapFeed(FEED, ctx, { source: "MetService" });
}
