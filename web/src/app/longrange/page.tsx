import { LongrangeView } from "@/components/longrange/LongrangeView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function LongrangePage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" />
      <LongrangeView />
    </div>
  );
}
