// The per-place prose of a view (site story, sun geometry, climate note …) as one card, placed
// right before the FAQ (v1.26.11).
//
// Fifteen secondary views opened with one to three of these paragraphs between the hero and the
// first number — on a phone a screen of text before the reading the visitor came for. They are
// the pages' unique, crawlable copy and stay in the server HTML word for word; only their place
// changed, from the top of the page to the bottom, next to the questions they belong with.
// Server component: no hooks, nothing hydrates.
export function ViewProse({ paragraphs }: { paragraphs: Array<string | null | undefined | false> }) {
  const list = paragraphs.filter((p): p is string => typeof p === "string" && p.trim().length > 0);
  if (!list.length) return null;
  return (
    <section className="space-y-3 rounded-3xl glass p-5 text-sm leading-relaxed text-ink-soft sm:p-6 [&>p]:max-w-[75ch]">
      {list.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </section>
  );
}
