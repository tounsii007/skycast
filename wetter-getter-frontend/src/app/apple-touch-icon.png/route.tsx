import { brandIcon } from "@/lib/brand-icon";

// 180×180 apple-touch-icon (referenced via layout metadata icons.apple).
export const runtime = "edge";

export function GET() {
  return brandIcon(180);
}
