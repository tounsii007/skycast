import { brandIcon } from "@/lib/brand-icon";

// 192×192 PNG app icon for the web manifest (Android install prompt).
export const runtime = "edge";

export function GET() {
  return brandIcon(192);
}
