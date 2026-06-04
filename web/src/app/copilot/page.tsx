"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n";
import { CopilotChat } from "@/components/copilot/CopilotChat";
import { CopilotRecommendations } from "@/components/copilot/CopilotRecommendations";
import { PageHeading } from "@/components/shell/PageHeading";

function CopilotInner() {
  const params = useSearchParams();
  const q = params.get("q") ?? undefined;

  return (
    <div className="pb-6">
      <PageHeading titleKey="page.copilotTitle" descKey="page.copilotDesc" className="mb-3" />
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <CopilotChat initialQuery={q} />
        <CopilotRecommendations />
      </div>
    </div>
  );
}

export default function CopilotPage() {
  const t = useT();
  return (
    <Suspense fallback={<div className="grid h-[60vh] place-items-center text-ink-dim">{t("page.copilotLoading")}</div>}>
      <CopilotInner />
    </Suspense>
  );
}
