"use client";

// Interactive part of the /copilot view, split out of the route's page.tsx so the page
// itself can stay a SERVER component (and thus render ViewJsonLd + a crawlable intro/FAQ
// in the SSR HTML). useSearchParams needs a Suspense boundary, kept here.
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n";
import { CopilotChat } from "@/components/copilot/CopilotChat";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";

function CopilotInner() {
  const params = useSearchParams();
  const q = params.get("q") ?? undefined;
  return (
    <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      <CopilotChat initialQuery={q} />
      <CopilotRecommendations />
    </div>
  );
}

export function CopilotClient() {
  const t = useT();
  return (
    <Suspense fallback={<div className="grid h-[60vh] place-items-center text-ink-dim">{t("page.copilotLoading")}</div>}>
      <CopilotInner />
    </Suspense>
  );
}
