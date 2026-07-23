/** One language's per-event copy. Keyed by event slug; `b` = blurb, `c` = context.
 *  Short keys because the shards hold ~1,400 entries each and every byte is repeated 724×. */
export interface EventCopyEntry {
  b?: string;
  c?: string;
}

export type EventCopyShard = Record<string, EventCopyEntry>;
