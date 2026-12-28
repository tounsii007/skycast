"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Do not mount a dynamic module until its reserved space approaches the viewport. */
export function ViewportDeferred({ children, placeholder }: { children: ReactNode; placeholder: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    let active = true;
    if (typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => { if (active) setReady(true); });
      return () => { active = false; };
    }
    const observer = new IntersectionObserver(entries => {
      if (active && entries.some(e => e.isIntersecting)) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: "200px 0px" });
    if (host.current) observer.observe(host.current);
    return () => { active = false; observer.disconnect(); };
  }, [ready]);
  return <div ref={host} className="min-w-0" data-viewport-deferred={ready ? "ready" : "waiting"}>{ready ? children : placeholder}</div>;
}
