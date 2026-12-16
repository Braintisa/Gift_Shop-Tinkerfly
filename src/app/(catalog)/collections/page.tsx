import { ArrowUpRight } from "lucide-react";
import { CatalogIntro, catalogBreadcrumbs } from "@/components/CatalogPage";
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
      <CatalogIntro items={catalogBreadcrumbs} title="Flower & gift bouquet collections" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {categories.map(({ href, id, name, products }) => {
          const image = products.find((product) => product.image)?.image;
          return (
            <li key={id} className="card-product catalog-tile collection-card">
              <a href={href} className="group flex h-full flex-col">
                <div className="catalog-tile-photo collection-card-photo">
                  <StorefrontPhoto src={image} alt="" loading="lazy" width={480} height={480} sizes="(min-width: 1440px) 330px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="aspect-[5/6] w-full object-cover" />
                </div>
                <div className="collection-card-caption">
                  <h2>{name}</h2>
                  <span className="collection-card-arrow" aria-hidden="true"><ArrowUpRight size={16} /></span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
      {categories.length === 0 && <p className="text-muted-foreground">Collections are currently unavailable. <a href="/#contact" className="underline">Contact us to ask about bouquets.</a></p>}
    </>
  );
}
