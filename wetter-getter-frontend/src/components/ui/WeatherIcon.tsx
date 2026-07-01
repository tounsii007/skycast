import {
  Sun, Moon, Cloud, CloudSun, CloudMoon, Cloudy, CloudRain, CloudDrizzle,
  CloudLightning, CloudSnow, CloudFog, Snowflake,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  code: number;
  isDay?: boolean;
  className?: string;
  animate?: boolean;
}

// Maps a WMO code to a premium, colour-tuned Lucide glyph. The sun gently pulses;
// other conditions get a subtle glow so the dashboard feels alive without noise.
export function WeatherIcon({ code, isDay = true, className, animate = true }: Props) {
  const base = cn("shrink-0", className);

  // Clear
  if (code === 0) {
    return isDay
      ? <Sun className={cn(base, "text-sun", animate && "animate-sun-pulse")} strokeWidth={2} />
      : <Moon className={cn(base, "text-slate-200")} strokeWidth={2} />;
  }
  // Mainly clear / partly cloudy
  if (code === 1 || code === 2) {
    return isDay
      ? <CloudSun className={cn(base, "text-sun")} strokeWidth={2} />
      : <CloudMoon className={cn(base, "text-slate-300")} strokeWidth={2} />;
  }
  if (code === 3) return <Cloudy className={cn(base, "text-slate-300")} strokeWidth={2} />;
  if (code === 45 || code === 48) return <CloudFog className={cn(base, "text-slate-400")} strokeWidth={2} />;
  if (code >= 51 && code <= 57) return <CloudDrizzle className={cn(base, "text-cyan")} strokeWidth={2} />;
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return <CloudRain className={cn(base, "text-cyan")} strokeWidth={2} />;
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return <CloudSnow className={cn(base, "text-sky-200")} strokeWidth={2} />;
  if (code >= 95) return <CloudLightning className={cn(base, "text-storm", animate && "drop-shadow-[0_0_10px_rgba(139,92,246,0.6)]")} strokeWidth={2} />;
  return <Cloud className={cn(base, "text-slate-300")} strokeWidth={2} />;
}

export { Snowflake, CloudFog };
