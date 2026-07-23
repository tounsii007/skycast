// Per-event display copy — the two UNIQUE-per-event prose fields shown in the event body:
//   • blurb   — the short descriptive line under the H1 (English base on SkyEvent.blurb)
//   • context — a venue · character · history sentence (English base on SkyEvent.context)
//
// SERVER-ONLY, and loaded ONE LANGUAGE AT A TIME. This used to be a single module imported by
// EventView, a client component — so every visitor of every event page downloaded the copy for
// all 33 languages. The page now resolves both fields on the server for the route's language
// and passes the finished strings down as props.
//
// The shards are generated: author into content/event-copy/<lang>/*.json, then run
// `node scripts/assemble-event-copy.mjs`. Missing entries fall back to the English base, so a
// page is always complete and a default-'en' crawler always sees the English canonical text.
import "server-only";
import type { EventCopyShard } from "./types";

const LOADERS: Record<string, () => Promise<{ default: EventCopyShard }>> = {
  de: () => import("./de"),
  es: () => import("./es"),
  fr: () => import("./fr"),
  it: () => import("./it"),
  pt: () => import("./pt"),
  nl: () => import("./nl"),
  pl: () => import("./pl"),
  ru: () => import("./ru"),
  uk: () => import("./uk"),
  ro: () => import("./ro"),
  el: () => import("./el"),
  sk: () => import("./sk"),
  sv: () => import("./sv"),
  fi: () => import("./fi"),
  nb: () => import("./nb"),
  bg: () => import("./bg"),
  hr: () => import("./hr"),
  lv: () => import("./lv"),
  et: () => import("./et"),
  ca: () => import("./ca"),
  is: () => import("./is"),
  tr: () => import("./tr"),
  ar: () => import("./ar"),
  cs: () => import("./cs"),
  hu: () => import("./hu"),
  da: () => import("./da"),
  sl: () => import("./sl"),
  lt: () => import("./lt"),
  fa: () => import("./fa"),
  ja: () => import("./ja"),
  zh: () => import("./zh"),
  ko: () => import("./ko"),
  vi: () => import("./vi"),
};

const cache = new Map<string, EventCopyShard>();

/** Load (and memoize) one language's shard. Unknown languages — including 'en', which has no
 *  shard because it IS the base — resolve to an empty map. */
async function shard(lang: string): Promise<EventCopyShard> {
  const key = LOADERS[lang] ? lang : lang.split("-")[0];
  const load = LOADERS[key];
  if (!load) return {};
  const hit = cache.get(key);
  if (hit) return hit;
  try {
    const mod = await load();
    cache.set(key, mod.default);
    return mod.default;
  } catch {
    return {}; // a missing shard must degrade to English, never break the page
  }
}

export interface ResolvedEventCopy {
  blurb: string;
  context: string | null;
  /** The name to DISPLAY — the native form where one is established, else the English name. */
  name: string;
}

/** Resolve an event's display name, blurb and context in `lang`, falling back to the English
 *  base per FIELD (a translated blurb with an untranslated context is a normal, valid state). */
export async function eventCopy(
  slug: string,
  lang: string,
  baseName: string,
  baseBlurb: string,
  baseContext?: string | null,
): Promise<ResolvedEventCopy> {
  const entry = (await shard(lang))[slug];
  return {
    blurb: entry?.b || baseBlurb,
    context: entry?.c || baseContext || null,
    name: entry?.n || baseName,
  };
}

/** Which languages have a shard at all — used by the coverage test, not at request time. */
export const EVENT_COPY_LANGS = Object.keys(LOADERS);
