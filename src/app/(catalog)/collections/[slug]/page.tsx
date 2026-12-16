import { notFound, permanentRedirect } from "next/navigation";
import { CatalogIntro, catalogBreadcrumbs, CatalogProductGrid } from "@/components/CatalogPage";
import { catalogIdFromSlug } from "@/lib/catalog-paths";
import JsonLd from "@/components/JsonLd";
import { collectionGuide, collectionSearchMetadata } from "@/lib/catalog-copy";
import { collectionPageSchema, descriptionText, storefrontMetadata } from "@/lib/seo";
import { getStoreCatalog } from "@/lib/store-catalog";

type CollectionPageProps = { params: Promise<{ slug: string }> };

async function findCategory(slug: string) {
  const { categories } = await getStoreCatalog();
  const category = categories.find(({ id }) => id === catalogIdFromSlug(slug));
  if (!category) notFound();
  if (decodeURIComponent(category.href.slice("/collections/".length)) !== slug) permanentRedirect(category.href);
  return category;
}

export async function generateMetadata({ params }: CollectionPageProps) {
  const category = await findCategory((await params).slug);
  const intro = `Browse ${category.name.toLowerCase()} from Tinkerfly and order for delivery across Sri Lanka.`;
  const searchCopy = collectionSearchMetadata(category.name);
  return storefrontMetadata({
    title: searchCopy?.title ?? `${category.name} in Sri Lanka`,
    description: descriptionText(searchCopy?.description ?? (category.description.trim() || collectionGuide(category.name)), intro),
    path: category.href,
    image: category.products.find((product) => product.image)?.image,
    imageAlt: category.name,
  });
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const category = await findCategory(slug);

  return (
    <>
      <JsonLd data={collectionPageSchema(category.href, category.name, category.products)} />
      <CatalogIntro items={[...catalogBreadcrumbs, { name: category.name, path: category.href }]} title={category.name}>
        {category.description && <p className="max-w-2xl text-muted-foreground">{category.description}</p>}
        <p className="mt-3 max-w-2xl text-muted-foreground">Order from Tinkerfly on WhatsApp for bouquet delivery across Sri Lanka.</p>
      </CatalogIntro>
      <section aria-labelledby="collection-products">
        <h2 id="collection-products" className="sr-only">Bouquets in this collection</h2>
        <CatalogProductGrid products={category.products} />
      </section>
    </>
  );
}
