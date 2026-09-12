"use client";

import { type ReactNode } from "react";
import { m as motion } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Route-change transition for the views: the new page (or its loading skeleton) fades in quickly.
 *
 * There is deliberately NO exit phase any more. It was `AnimatePresence mode="wait"`: the old page
 * faded out for 250 ms, and only THEN did the new tree mount — starting at opacity 0. So every
 * navigation opened with an empty content area, exactly where the ViewSkeleton (loading.tsx) was
 * supposed to be standing (measured live on 12.09.2026: a blank main area right after the click).
 * Keyed on the pathname, the new tree now replaces the old one in the same commit and only fades
 * in from 0.4 — the skeleton is visible from the first frame.
 *
 * Transform/opacity only (compositor-friendly); the global `<MotionConfig reducedMotion="user">`
 * in AppShell collapses it for users who prefer reduced motion. Heavy WebGL views keep an
 * opacity-only fade so a re-mounting canvas doesn't repaint mid-translate.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const heavy = pathname.startsWith("/weather-map") || pathname.startsWith("/weather-cities") || /^\/[a-z]{2}\/weather-map/.test(pathname);

  return (
    <motion.div
      key={pathname}
      initial={heavy ? { opacity: 0.4 } : { opacity: 0.4, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
