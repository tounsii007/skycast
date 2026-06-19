import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function FlugwetterPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.flightTitle" descKey="page.flightDesc" />
      <FlugwetterView />
    </div>
  );
}
