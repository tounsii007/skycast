"use client";

// Body of the App-Router route error boundary. It wraps page.tsx and nested layouts in a
// React error boundary, so a render-time exception below the root layout shows this
// recoverable card instead of white-screening production.
//
// It lives HERE rather than directly in an app/**/error.tsx because there are now TWO root
// layouts (app/(en) and app/(intl) — see components/shell/RootDocument), and a route group
// needs its own error.tsx. Both of those files are one-line re-exports of this component, so
// the two trees cannot drift into different error UIs.
//
// This boundary renders INSIDE the root layout — i.e. inside <Providers> (see
// components/shell/RootDocument + components/shell/Providers) — so i18n context is available
// and the shared <ErrorState> (which calls useT) works here. Errors thrown in the root
// layout/template itself escape this boundary and are caught by global-error.tsx.

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

export function RouteErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface the error for diagnostics; in production the digest links to the
    // server-side log entry.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      {/* ErrorState already localizes via t("error.weather") / t("error.retry").
          `reset` re-renders the boundary's children, so the retry button gives a
          real recovery path rather than a dead end. */}
      <ErrorState onRetry={reset} className="w-full max-w-md" />
    </div>
  );
}
