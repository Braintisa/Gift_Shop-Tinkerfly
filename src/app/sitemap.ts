import type { MetadataRoute } from "next";
import { getStoreCatalog } from "@/lib/store-catalog";
import { absoluteUrl, publicImageUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories } = await getStoreCatalog();
  const entries = new Map<string, Set<string>>([["/", new Set()], ["/collections", new Set()]]);
  for (const category of categories) {
    entries.set(category.href, new Set());
    for (const product of category.products) {
      const imageUrls = entries.get(product.href) ?? new Set<string>();
      for (const image of [product.image, ...product.images]) {
        const url = publicImageUrl(image);
        if (url) imageUrls.add(url);
      }
      entries.set(product.href, imageUrls);
    }
  }
  return [...entries].map(([path, images]) => ({
    url: absoluteUrl(path),
    ...(images.size ? { images: [...images] } : {}),
  }));
}
