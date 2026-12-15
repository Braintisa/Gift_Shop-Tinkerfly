import type { ReactNode } from "react";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import StorefrontFrame from "@/components/StorefrontFrame";
import { getPublicSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default async function CatalogLayout({ children }: { children: ReactNode }) {
  const settings = await getPublicSettings().catch(() => null);
  const queryClient = new QueryClient();
  if (settings) queryClient.setQueryData(["site-settings"], settings);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <StorefrontFrame catalog>{children}</StorefrontFrame>
    </HydrationBoundary>
  );
}
