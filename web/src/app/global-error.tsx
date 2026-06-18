"use client";

// Last-resort error boundary (Next.js `global-error.tsx`). Unlike error.tsx,
// this ALSO catches errors thrown in the root layout/template and REPLACES it
// when active — so it runs OUTSIDE <Providers> and must render its own <html>
// and <body>. Because there is no i18n context here, it CANNOT use useT or the
// shared <ErrorState>; it is intentionally tiny, self-contained, and dependency
// -free with inline styles and a short English message.

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // error.tsx logs render errors, but a crash in the root layout/template lands
  // HERE instead — so this boundary must do its own logging or those top-level
  // failures would surface the card yet leave nothing in the client logs.
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#060914",
          color: "#e2e8f0",
          fontFamily:
            "system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif",
          padding: "24px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "28rem" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 600, margin: "0 0 0.5rem" }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#94a3b8", margin: "0 0 1.5rem" }}>
            The app hit an unexpected error. Please reload to try again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              cursor: "pointer",
              borderRadius: "0.75rem",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.06)",
              color: "#e2e8f0",
              padding: "0.5rem 1rem",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            Reload
          </button>
          {error.digest ? (
            // A crash here often means the page can't recover by reset alone;
            // the digest links to the server log so a user can quote it to support.
            <p style={{ fontSize: "0.75rem", color: "#64748b", margin: "1.25rem 0 0" }}>
              Error ID: <code style={{ fontFamily: "ui-monospace, monospace" }}>{error.digest}</code>
            </p>
          ) : null}
        </div>
      </body>
    </html>
  );
}
