"use client";

import { useState } from "react";
import { m as motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { QA } from "@/lib/seo/faq-gen";

/** Modern animated FAQ accordion — one panel open at a time, smooth height/opacity
 *  reveal. The questions/answers also ship as FAQPage JSON-LD from the page. */
export function FaqAccordion({ items }: { items: QA[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-2">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.3 }}
            className="overflow-hidden rounded-2xl glass"
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start outline-none transition hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <span className="text-sm font-medium text-ink">{it.q}</span>
              <ChevronDown className={`size-4 shrink-0 text-ink-dim transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {/* The answer stays mounted (height-animated 0↔auto) so EVERY answer is in
                the rendered DOM — the FAQPage JSON-LD must match what's on the page, and
                crawlers index the collapsed text. Hidden from AT + tab order when closed. */}
            <motion.div
              initial={false}
              animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
              className="overflow-hidden"
              aria-hidden={!isOpen}
            >
              <p className="px-4 pb-4 text-sm leading-relaxed text-ink-soft">{it.a}</p>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
