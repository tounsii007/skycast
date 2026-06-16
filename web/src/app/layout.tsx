import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { AppShell } from "@/components/shell/AppShell";
import { ServiceWorker } from "@/components/shell/ServiceWorker";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  // Per-page titles (where set) render as "<Page> — SkyCast"; the home/default
  // keeps the full marketing title.
  title: {
    default: "SkyCast — Weather Intelligence",
    template: "%s — SkyCast",
  },
  description:
    "A world-class weather intelligence platform: global radar, AI copilot, travel mode and professional forecasts.",
  applicationName: "SkyCast",
  // app/manifest.ts, app/favicon.ico, and app/apple-icon.png are auto-linked by
  // Next's file conventions — no manual <link> wiring needed here.
  appleWebApp: {
    capable: true,
    title: "SkyCast",
    // Translucent bar lets the dark app extend under the iOS status bar when
    // launched standalone from the home screen.
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  // Dark-slate browser chrome to match the app shell (--color-bg).
  themeColor: "#060914",
  width: "device-width",
  initialScale: 1,
  // Allow the standalone PWA to fill the notched safe areas.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body>
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
        <ServiceWorker />
      </body>
    </html>
  );
}
