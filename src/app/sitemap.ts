import type { MetadataRoute } from "next";
import { getStoreCatalog } from "@/lib/store-catalog";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories } = await getStoreCatalog();
  const paths = new Set(["/", "/collections", ...categories.flatMap(({ href, products }) => [href, ...products.map((product) => product.href)])]);
  return [...paths].map((path) => ({ url: absoluteUrl(path) }));
}
