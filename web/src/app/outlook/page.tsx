import { OutlookView } from "@/components/outlook/OutlookView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function OutlookPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.outlookTitle" descKey="page.outlookDesc" className="mb-3" />
      <OutlookView />
    </div>
  );
}
