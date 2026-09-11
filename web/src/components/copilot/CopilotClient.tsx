"use client";

// Interactive part of the /copilot view, split out of the route's page.tsx so the page
// itself can stay a SERVER component (and thus render ViewJsonLd + a crawlable intro/FAQ
// in the SSR HTML). useSearchParams needs a Suspense boundary, kept here.
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n";
import { CopilotChat } from "@/components/copilot/CopilotChat";

// The advice column (outdoor score, sunrise/sunset, clothing/activity/health/allergy) was
// removed from this view on request (11.09.2026) — the chat stands alone. The column itself
// (CopilotRecommendations) still serves the home dashboard and the city pages.
function CopilotInner() {
  const params = useSearchParams();
  const q = params.get("q") ?? undefined;
  return <CopilotChat initialQuery={q} />;
}

export function CopilotClient() {
  const t = useT();
  return (
    <Suspense fallback={<div className="grid h-[60vh] place-items-center text-ink-dim">{t("page.copilotLoading")}</div>}>
      <CopilotInner />
    </Suspense>
  );
}
