/** One language's per-event copy. Keyed by event slug.
 *  Short keys because the shards hold ~1,400 entries each and every byte repeats 724×.
 *   `b` = blurb (the descriptive line under the H1)
 *   `c` = context (venue · character · history)
 *   `n` = the event's ESTABLISHED native name, and only that — "Cologne Carnival" really is
 *         "Kölner Karneval" in German, but most event names are proper nouns that stay put.
 *         Sparse on purpose: absent means "this language calls it what English calls it". */
export interface EventCopyEntry {
  b?: string;
  c?: string;
  n?: string;
}

export type EventCopyShard = Record<string, EventCopyEntry>;
