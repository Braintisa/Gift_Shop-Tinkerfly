import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { permanentRedirect } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { FACEBOOK_URL, INSTAGRAM_URL, LOCATION_URL, PHONE, TIKTOK_URL } from "@/lib/constants";
import { absoluteUrl, floristId, storefrontMetadata } from "@/lib/seo";
import { getStoreCatalog } from "@/lib/store-catalog";
import { getPublicSettings } from "@/lib/site-settings";
import StorefrontHome from "./storefront-home";

export const dynamic = "force-dynamic";
export const metadata = {
  ...storefrontMetadata({
    title: "Kalutara Flower Shop & Bouquet Delivery in Sri Lanka",
    description: "Tinkerfly is a flower shop in Kalutara. Order rose, graduation, chocolate and custom gift bouquets on WhatsApp for delivery across Sri Lanka.",
    path: "/",
  }),
  title: { absolute: "Tinkerfly" },
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ product?: string | string[] }> }) {
  const queryClient = new QueryClient();
  const [catalog, settings, query] = await Promise.all([
    getStoreCatalog().catch(() => null),
    getPublicSettings().catch(() => null),
    searchParams,
  ]);

  const legacyProduct = typeof query.product === "string" ? catalog?.productsById.get(query.product) : undefined;
  if (legacyProduct) permanentRedirect(legacyProduct.product.href);
  if (catalog) {
    queryClient.setQueryData(["public-categories"], catalog.categories);
    queryClient.setQueryData(["popular-products"], catalog.featured);
  }
  if (settings) queryClient.setQueryData(["site-settings"], settings);

  const rootUrl = absoluteUrl("/");
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "WebSite", "@id": `${rootUrl}#website`, url: rootUrl,
            name: "Tinkerfly", alternateName: new URL(rootUrl).hostname, inLanguage: "en-LK",
            publisher: { "@id": floristId },
          },
          {
            "@type": "Florist", "@id": floristId, name: "Tinkerfly", url: rootUrl,
            logo: absoluteUrl("/logo.png"),
            image: absoluteUrl("/logo.png"), telephone: settings?.phone || PHONE,
            address: { "@type": "PostalAddress", addressLocality: "Kalutara", addressCountry: "LK" },
            hasMap: settings?.google_maps_link || LOCATION_URL,
            areaServed: { "@type": "Country", name: "Sri Lanka" },
            sameAs: [settings?.facebook_url || FACEBOOK_URL, settings?.instagram_url || INSTAGRAM_URL, settings?.tiktok_url || TIKTOK_URL],
          },
        ],
      }} />
      <HydrationBoundary state={dehydrate(queryClient)}><StorefrontHome /></HydrationBoundary>
    </>
  );
}
