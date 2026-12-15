import "./globals.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { AppQueryClientProvider } from "./query-client-provider";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { siteOrigin } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: "Flower Shop in Sri Lanka & Bouquet Delivery | Tinkerfly", template: "%s | Tinkerfly" },
  description: "Shop flower and gift bouquets from Tinkerfly, a florist in Kalutara with islandwide delivery in Sri Lanka.",
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-LK">
      <body suppressHydrationWarning>
        <AppQueryClientProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            {children}
          </TooltipProvider>
        </AppQueryClientProvider>
      </body>
    </html>
  );
}
