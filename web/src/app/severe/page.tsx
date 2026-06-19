import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" />
      <SevereView />
    </div>
  );
}
