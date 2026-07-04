"use client";
import Link from "next/link";
import { useSettings } from "@/components/providers/Settings";
import { withLoc } from "@/lib/loc-link";

// Topbar/utility link that keeps the active city (?lat&lon&name&cc) so section
// views open for the place the user is looking at, not the default city.
export function ContextLink({ href, title, className, children }: {
  href: string; title: string; className?: string; children: React.ReactNode;
}) {
  const { location } = useSettings();
  return (
    <Link href={withLoc(href, location)} data-tooltip={title} aria-label={title} className={className}>
      {children}
    </Link>
  );
}
