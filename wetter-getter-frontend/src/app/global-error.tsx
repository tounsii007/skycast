"use client";

import { useEffect } from "react";

// Last-resort boundary — catches an exception thrown by the root layout itself (which the
// per-segment error.tsx cannot). Must ship its own <html>/<body>. Kept dependency- and
// style-free so it renders even if the app shell is what failed.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[global-error]", error.digest ?? "no-digest", error.message); }, [error]);
  return (
    <html lang="de">
      <body style={{ margin: 0, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#020817", color: "#e2e8f0", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "1.5rem" }}>
        <div>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Kurzzeitig nicht verfügbar</h1>
          <p style={{ color: "#94a3b8", marginTop: "0.5rem" }}>Bitte lade die Seite neu.</p>
          <button
            onClick={reset}
            style={{ marginTop: "1.25rem", border: 0, borderRadius: "999px", background: "#2563eb", color: "#fff", padding: "0.6rem 1.25rem", fontWeight: 600, cursor: "pointer" }}
          >
            Erneut versuchen
          </button>
        </div>
      </body>
    </html>
  );
}
