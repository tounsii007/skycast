import Link from "next/link";
import { CloudOff, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <CloudOff className="h-16 w-16 text-ink-muted" />
      <h1 className="mt-4 text-3xl font-bold text-ink">404</h1>
      <p className="mt-2 text-ink-muted">
        Diese Seite gibt es nicht — vielleicht ist sie im Nebel verschwunden.
      </p>
      <Link
        href="/de"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110"
      >
        <Home className="h-4 w-4" /> Zur Startseite
      </Link>
    </div>
  );
}
