import { ArrowUpRight } from "lucide-react";
import { CatalogBreadcrumbs, catalogBreadcrumbs } from "@/components/CatalogPage";
import StorefrontPhoto from "@/components/StorefrontPhoto";
import { storefrontMetadata } from "@/lib/seo";
import { getStoreCatalog } from "@/lib/store-catalog";

export const metadata = storefrontMetadata({
  title: "Flower & Gift Bouquet Collections in Sri Lanka",
  description: "Browse roses, flower arrangements, chocolate, teddy and graduation bouquets from Tinkerfly in Kalutara, with islandwide delivery across Sri Lanka.",
  path: "/collections",
});

export default async function CollectionsPage() {
  const { categories } = await getStoreCatalog();
  return (
    <>
      <CatalogBreadcrumbs items={catalogBreadcrumbs} />
      <h1 className="mb-9 mt-6 font-display text-4xl font-bold sm:text-5xl">Flower &amp; gift bouquet collections</h1>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {categories.map(({ href, id, name, products }) => {
          const image = products.find((product) => product.image)?.image;
          return (
            <li key={id} className="card-product overflow-hidden">
              <a href={href} className="group block">
                <StorefrontPhoto src={image} alt="" loading="lazy" width={480} height={480} sizes="(min-width: 1440px) 330px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="aspect-square w-full object-cover" />
                <h2 className="flex items-center justify-between gap-2 p-3 font-display font-semibold group-hover:underline sm:p-5">
                  {name}<ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                </h2>
              </a>
            </li>
          );
        })}
      </ul>
      {categories.length === 0 && <p className="text-muted-foreground">Collections are currently unavailable. <a href="/#contact" className="underline">Contact us to ask about bouquets.</a></p>}
    </>
  );
}
