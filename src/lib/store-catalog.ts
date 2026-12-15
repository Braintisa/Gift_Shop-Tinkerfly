import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import type { Category, Product } from "@/lib/constants";
import { collectionPath, productPath } from "@/lib/catalog-paths";

interface CategoryRow extends RowDataPacket {
  id: string;
  name: string;
  emoji: string | null;
  description: string | null;
}

interface ProductRow extends RowDataPacket {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number | string;
  badge: Product["badge"] | null;
  is_featured: number | boolean;
  customizable: number | boolean;
}

interface ImageRow extends RowDataPacket {
  product_id: string;
  image_path: string | null;
}

type StoreProduct = Omit<Product, "href" | "images"> & {
  href: string; images: string[]; customizable: boolean; searchQualifier?: string; designReference?: string;
};
type StoreCategory = Omit<Category, "href" | "products"> & { href: string; products: StoreProduct[] };

export const getStoreCatalog = cache(async () => {
  const pool = getPool();
  const [[categoryRows], [productRows], [imageRows]] = await Promise.all([
    pool.query<CategoryRow[]>("SELECT id, name, emoji, description FROM categories WHERE is_active = 1 ORDER BY sort_order, id"),
    pool.query<ProductRow[]>("SELECT id, category_id, name, description, price, badge, is_featured, customizable FROM products WHERE is_active = 1 ORDER BY sort_order, id"),
    pool.query<ImageRow[]>("SELECT product_id, image_path FROM product_images ORDER BY sort_order, id"),
  ]);

  const imagesByProduct = new Map<string, string[]>();
  for (const { product_id, image_path } of imageRows) {
    const image = image_path?.trim();
    if (!image) continue;
    if (!imagesByProduct.has(product_id)) imagesByProduct.set(product_id, []);
    imagesByProduct.get(product_id)?.push(image);
  }

  const byCategory = new Map<string, StoreCategory>(categoryRows.map((row) => [row.id, {
    id: row.id,
    name: row.name,
    emoji: row.emoji ?? "",
    description: row.description ?? "",
    href: collectionPath(row),
    products: [],
  }]));
  const featured: StoreProduct[] = [];
  const productsById = new Map<string, { product: StoreProduct; category: StoreCategory }>();

  for (const row of productRows) {
    const category = byCategory.get(row.category_id);
    if (!category) continue;
    const images = imagesByProduct.get(row.id) ?? [];
    const product: StoreProduct = {
      id: row.id,
      name: row.name,
      description: row.description ?? "",
      price: Number(row.price),
      badge: row.badge ?? undefined,
      image: images[0] ?? "",
      images,
      categoryName: category.name,
      customizable: Boolean(row.customizable),
      href: productPath(row),
    };
    category.products.push(product);
    productsById.set(product.id, { product, category });
    if (row.is_featured) featured.push(product);
  }

  // Identical listings can be displayed in multiple collections but share one public product URL.
  const originalByDetails = new Map<string, { product: StoreProduct; category: StoreCategory }>();
  const distinctByName = new Map<string, Array<{ product: StoreProduct; category: StoreCategory }>>();
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  const entries = [...productsById.values()].sort((left, right) => left.product.id.localeCompare(right.product.id));
  for (const entry of entries) {
    const { product } = entry;
    const name = normalize(product.name);
    if (product.images.length > 0) {
      const identity = JSON.stringify([name, product.price, normalize(product.description), product.customizable, [...product.images].sort()]);
      const original = originalByDetails.get(identity);
      if (original) {
        product.href = original.product.href;
        productsById.set(product.id, original);
        continue;
      }
      originalByDetails.set(identity, entry);
    }
    if (!distinctByName.has(name)) distinctByName.set(name, []);
    distinctByName.get(name)?.push(entry);
  }

  // Different designs with the same name still need meaningful, distinct titles.
  for (const group of distinctByName.values()) {
    if (group.length < 2) continue;
    for (const { product, category } of group) {
      const matchingCategory = group.filter((entry) => normalize(entry.category.name) === normalize(category.name));
      if (matchingCategory.length === 1) {
        product.searchQualifier = category.name;
        continue;
      }
      const shortReference = product.id.slice(-8).toUpperCase();
      const repeatedReference = matchingCategory.filter((entry) => entry.product.id.slice(-8).toUpperCase() === shortReference).length > 1;
      product.designReference = repeatedReference ? product.id : shortReference;
      product.searchQualifier = `Design ${product.designReference}`;
    }
  }

  const categories = [...byCategory.values()].filter((category) => category.products.length > 0);
  return { categories, featured, productsById };
});
