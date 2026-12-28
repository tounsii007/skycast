import { WeatherWidgetPage, widgetMetadata } from "@/components/seo/WeatherWidgetPage";

export const metadata = widgetMetadata("en");
export default function Page() { return <WeatherWidgetPage lang="en" />; }
