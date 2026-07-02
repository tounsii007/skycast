import { brandIcon } from "@/lib/brand-icon";

// 512×512 PNG app icon for the web manifest (splash screens).
export const runtime = "edge";

export function GET() {
  return brandIcon(512);
}
