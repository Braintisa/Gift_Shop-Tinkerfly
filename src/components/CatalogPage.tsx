import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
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
      <nav aria-label="Breadcrumb" className="catalog-breadcrumbs text-sm text-muted-foreground">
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

export function CatalogIntro({ items, title, children }: { items: Breadcrumb[]; title: string; children?: ReactNode }) {
  return (
    <header className="catalog-intro">
      <CatalogBreadcrumbs items={items} />
      <h1 className="heading-accent mb-5 mt-5 max-w-4xl font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{title}</h1>
      {children}
    </header>
  );
}

export function CatalogProductGrid({ products, portrait = false }: { products: Array<Product & { href: string }>; portrait?: boolean }) {
  return (
    <ul className={`grid auto-rows-fr grid-cols-2 gap-3 sm:gap-5 ${portrait ? "md:grid-cols-4" : "md:grid-cols-3 xl:grid-cols-4"}`}>
      {products.map((product) => (
        <li key={product.id} className="card-product catalog-tile h-full">
          <a href={product.href} className="group flex h-full flex-col">
            <div className="card-product-photo">
              <StorefrontPhoto
                src={product.image} alt=""
                loading="lazy" decoding="async" width={480} height={portrait ? 600 : 480}
                sizes={portrait ? "(min-width: 1440px) 330px, (min-width: 768px) 25vw, 50vw" : "(min-width: 1440px) 330px, (min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"}
                className={`${portrait ? "aspect-[4/5]" : "aspect-square"} block w-full bg-secondary object-cover object-center`}
              />
            </div>
            <div className="flex flex-1 justify-between gap-2 p-2.5 sm:p-4">
              <div className="flex min-w-0 flex-col">
                <h3 className="card-product-title text-sm font-semibold group-hover:underline sm:text-base">{product.name}</h3>
                <p className="bouquet-price mt-auto pt-2 text-base sm:text-lg">{displayPrice(product.price)}</p>
              </div>
              <span className="card-product-arrow self-center" aria-hidden="true"><ArrowUpRight size={16} /></span>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
