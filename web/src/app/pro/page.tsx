import { ProBoard } from "@/components/pro/ProBoard";
import { PageHeading } from "@/components/shell/PageHeading";

export default function ProPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.proTitle" descKey="page.proDesc" />
      <ProBoard />
    </div>
  );
}
