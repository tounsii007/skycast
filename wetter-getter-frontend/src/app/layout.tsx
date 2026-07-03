import type { ReactNode } from "react";

// Pass-through root layout. The REAL <html>/<body> shell lives in app/[locale]/layout.tsx
// (locale-aware lang + theme). This top-level layout exists only so that files rendered
// OUTSIDE the [locale] segment — notably app/not-found.tsx — have a valid root layout, as
// Next.js requires. It must NOT emit <html>/<body> (those would duplicate the locale layout).
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
