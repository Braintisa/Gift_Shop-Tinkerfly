import type { ReactNode } from "react";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { getPublicSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function CatalogLayout({ children }: { children: ReactNode }) {
  const settings = await getPublicSettings().catch(() => null);
  const whatsapp = settings?.whatsapp_number?.replace(/\D/g, "") || WHATSAPP_NUMBER;
  return (
    <div className="storefront-seasonal storefront-catalog min-h-screen bg-background">
      <header className="storefront-header border-b border-border">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-4">
          <a href="/" aria-label="Tinkerfly home"><img src="/logo.png" alt="Tinkerfly" className="h-11 w-auto rounded-lg" /></a>
          <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3 font-display sm:gap-6">
            <a href="/" className="hover:underline">Home</a>
            <a href="/collections" className="hover:underline">Collections</a>
            <a href="/#contact" className="hover:underline">Contact</a>
          </nav>
          <a href={`https://wa.me/${whatsapp}`} className="btn-whatsapp !min-h-9 !px-3 !py-2 text-xs sm:text-sm">Order on WhatsApp</a>
        </div>
      </header>
      <main className="container mx-auto px-4 py-10 sm:py-16">{children}</main>
      <footer className="storefront-footer section-dark py-7">
        <nav aria-label="Footer navigation" className="container mx-auto flex flex-wrap justify-center gap-x-6 gap-y-3 px-4 text-sm">
          <a href="/" className="hover:underline">Tinkerfly</a>
          <a href="/collections" className="hover:underline">Bouquet collections</a>
          <a href="/#how-to-order" className="hover:underline">How to order</a>
          <a href="/#contact" className="hover:underline">Contact</a>
        </nav>
      </footer>
    </div>
  );
}
