"use client";

import type { ReactNode } from "react";
import AmbientMist from "./AmbientMist";
import ContactFooter from "./ContactFooter";
import CustomCursor from "./CustomCursor";
import Header from "./Header";
import StorefrontSnow from "./StorefrontSnow";
import WhatsAppFloat from "./WhatsAppFloat";

export default function StorefrontFrame({ children, catalog = false }: { children: ReactNode; catalog?: boolean }) {
  return (
    <div className={`storefront-seasonal relative min-h-screen ${catalog ? "storefront-catalog bg-background" : "bg-background/80"}`}>
      <AmbientMist />
      <div className="relative z-10">
        <CustomCursor />
        <StorefrontSnow />
        <Header catalog={catalog} showCollectionIndex />
        <main className={catalog ? "container mx-auto px-4 pb-16 pt-28 sm:pb-24 sm:pt-32" : undefined}>{children}</main>
        <ContactFooter />
        <WhatsAppFloat />
      </div>
    </div>
  );
}
