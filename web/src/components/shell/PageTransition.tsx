"use client";

import { type ReactNode } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Coherent route-change transition for the seven views. Keyed on the pathname
 * so each navigation crossfades + slides the new page in, giving the app a
 * "these are pages in one product" feel instead of an instant content swap.
 *
 * Transform/opacity only (compositor-friendly), and the global
 * `<MotionConfig reducedMotion="user">` in AppShell + the reduced-motion CSS
 * guard collapse it to an instant swap for users who prefer reduced motion.
 *
 * Heavy WebGL views (/map radar, /cities country map) are exempted from the
 * vertical exit/enter offset — they keep an opacity-only fade so a re-mounting
 * canvas doesn't repaint mid-translate.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const heavy = pathname.startsWith("/weather-map") || pathname.startsWith("/weather-cities");

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={heavy ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={heavy ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
