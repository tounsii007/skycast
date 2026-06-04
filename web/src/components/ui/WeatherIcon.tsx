import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideProps,
} from "lucide-react";
import { CloudMoon } from "lucide-react";
import { weatherKind } from "@/lib/weather-codes";

interface Props extends LucideProps {
  code: number;
  isDay?: boolean;
  glow?: boolean;
}

export function WeatherIcon({ code, isDay = true, glow = false, ...rest }: Props) {
  const kind = weatherKind(code);
  const heavy = code === 65 || code === 82 || code === 95 || code === 96 || code === 99;

  let Icon = Cloud;
  switch (kind) {
    case "clear":
      Icon = isDay ? Sun : Moon;
      break;
    case "partly":
      Icon = isDay ? CloudSun : CloudMoon;
      break;
    case "cloudy":
      Icon = Cloud;
      break;
    case "fog":
      Icon = CloudFog;
      break;
    case "drizzle":
      Icon = CloudDrizzle;
      break;
    case "rain":
      Icon = heavy ? CloudRainWind : CloudRain;
      break;
    case "snow":
      Icon = CloudSnow;
      break;
    case "thunder":
      Icon = CloudLightning;
      break;
  }

  return (
    <Icon
      strokeWidth={1.6}
      style={glow ? { filter: "drop-shadow(0 6px 16px rgba(120,170,255,0.45))" } : undefined}
      {...rest}
    />
  );
}
