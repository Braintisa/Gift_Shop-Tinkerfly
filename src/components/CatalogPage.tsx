import JsonLd from "@/components/JsonLd";
import StorefrontPhoto from "@/components/StorefrontPhoto";
import { breadcrumbSchema, type Breadcrumb } from "@/lib/seo";
import type { Product } from "@/lib/constants";

export const catalogBreadcrumbs: Breadcrumb[] = [
  { name: "Home", path: "/" },
  { name: "Bouquet collections", path: "/collections" },
];

const currency = new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", maximumFractionDigits: 2 });
export const displayPrice = (price: number) => currency.format(price);

export function CatalogBreadcrumbs({ items }: { items: Breadcrumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbSchema(items)} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {items.map(({ name, path }, index) => (
            <li key={path} className="flex items-center gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === items.length - 1 ? <span aria-current="page">{name}</span> : <a className="hover:underline" href={path}>{name}</a>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export function CatalogProductGrid({ products }: { products: Array<Product & { href: string }> }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <li key={product.id} className="card-product h-full overflow-hidden">
          <a href={product.href} className="group flex h-full flex-col">
            <StorefrontPhoto
              src={product.image} alt=""
              loading="lazy" decoding="async" width={480} height={480}
              sizes="(min-width: 1440px) 330px, (min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="aspect-square w-full bg-secondary object-cover"
            />
            <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-5">
              <h3 className="font-display font-semibold group-hover:underline">{product.name}</h3>
              <p className="text-sm font-medium text-muted-foreground">{displayPrice(product.price)}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
