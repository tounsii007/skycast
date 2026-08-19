import type { Metadata } from "next";
import { ActivityRanking, activityMetadata } from "@/components/seo/ActivityRanking";

export const revalidate = 3600;
export function generateMetadata(): Promise<Metadata> {
  return activityMetadata("hiking");
}
export default function Page() {
  return <ActivityRanking activity="hiking" />;
}
