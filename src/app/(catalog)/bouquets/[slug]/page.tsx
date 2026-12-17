import { ArrowUpRight, ClipboardCheck, MessageCircle, Truck } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import { CatalogBreadcrumbs, catalogBreadcrumbs, CatalogProductGrid, displayPrice } from "@/components/CatalogPage";
import JsonLd from "@/components/JsonLd";
import BouquetGallery from "@/components/BouquetGallery";
import { catalogIdFromSlug } from "@/lib/catalog-paths";
import { bouquetDescription } from "@/lib/catalog-copy";
import { getWhatsAppOrderLinkWithNumber, WHATSAPP_NUMBER } from "@/lib/constants";
import { absoluteUrl, descriptionText, floristId, publicImageUrl, storefrontMetadata } from "@/lib/seo";
import { getPublicSettings } from "@/lib/site-settings";
import { getStoreCatalog } from "@/lib/store-catalog";

type BouquetPageProps = { params: Promise<{ slug: string }> };

const orderSteps = [
  { icon: MessageCircle, title: "Order on WhatsApp", description: "Send us your bouquet choice and delivery date." },
  { icon: ClipboardCheck, title: "Confirm your order", description: "We’ll confirm the details, delivery fee, and payment." },
  { icon: Truck, title: "Made and delivered with care", description: "We’ll deliver to you or directly to your recipient." },
];

async function findBouquet(slug: string) {
  const entry = (await getStoreCatalog()).productsById.get(catalogIdFromSlug(slug));
  if (!entry) notFound();
  if (decodeURIComponent(entry.product.href.slice("/bouquets/".length)) !== slug) permanentRedirect(entry.product.href);
  return entry;
}

export async function generateMetadata({ params }: BouquetPageProps) {
  const entry = await findBouquet((await params).slug);
  const { product } = entry;
  const displayName = product.searchQualifier ? `${product.name} (${product.searchQualifier})` : product.name;
  return storefrontMetadata({
    title: `${displayName} – Sri Lanka Delivery`,
    description: descriptionText(product.description.trim() || bouquetDescription(product.name), `Order ${displayName} from Tinkerfly in Kalutara, with delivery across Sri Lanka. Ask about availability on WhatsApp.`),
    path: product.href,
    image: product.image,
    imageAlt: product.name,
  });
}

export default async function BouquetPage({ params }: BouquetPageProps) {
  const { slug } = await params;
  const [entry, settings] = await Promise.all([findBouquet(slug), getPublicSettings().catch(() => null)]);
  const { product, category } = entry;

  const url = absoluteUrl(product.href);
  const images = [...new Set([product.image, ...product.images].map(publicImageUrl).filter((image): image is string => Boolean(image)))];
  const hasPrice = Number.isFinite(product.price) && product.price > 0;
  const whatsapp = settings?.whatsapp_number?.replace(/\D/g, "") || WHATSAPP_NUMBER;
  const orderLink = hasPrice
    ? getWhatsAppOrderLinkWithNumber(whatsapp, product.name, product.price, category.name, url, images)
    : `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello, I'd like the price and availability of ${product.name}. ${url}`)}`;
  const related = category.products.filter(({ href }) => href !== product.href).slice(0, 4);

  return (
    <>
      <CatalogBreadcrumbs items={[...catalogBreadcrumbs, { name: category.name, path: category.href }, { name: product.name, path: product.href }]} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Product", "@id": `${url}#product`,
        url, name: product.name, description: product.description || undefined, sku: product.id,
        category: category.name, image: images.length ? images : undefined, brand: { "@type": "Brand", name: "Tinkerfly" },
        offers: hasPrice ? { "@type": "Offer", url, priceCurrency: "LKR", price: product.price, seller: { "@id": floristId } } : undefined,
      }} />
      <div className="mt-7 grid gap-7 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <BouquetGallery key={product.href} images={images} name={product.name} />
        <div className="flex min-w-0 flex-col gap-5 md:self-stretch">
          <div className="catalog-bouquet-info">
            <a href={category.href} className="text-sm font-medium text-brand-gold-muted underline-offset-4 hover:underline">{category.name}</a>
            <h1 className="heading-accent mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">{product.name}</h1>
            {product.designReference && <p className="mt-2 text-sm text-muted-foreground">Design reference {product.designReference}</p>}
            {product.description && <p className="mt-4 max-w-prose whitespace-pre-line text-muted-foreground">{product.description}</p>}
            <p className="bouquet-price mb-5 mt-6 text-3xl sm:text-4xl">{hasPrice ? displayPrice(product.price) : "Ask for price"}</p>
            <a href={orderLink} target="_blank" rel="noopener noreferrer" className="btn-order">
              <MessageCircle size={18} aria-hidden="true" /> Order on WhatsApp
            </a>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              Delivery is available across Sri Lanka. Confirm availability{product.customizable ? ", customization" : ""} and delivery charges when you order.
            </p>
          </div>
          <section className="catalog-bouquet-info bouquet-order-guide" aria-labelledby="bouquet-order-steps">
            <h2 id="bouquet-order-steps" className="heading-accent text-2xl font-semibold sm:text-3xl">How to order</h2>
            <ol className="bouquet-order-steps">
              {orderSteps.map(({ icon: Icon, title, description }, index) => (
                <li key={title} className="relative flex items-center gap-3">
                  <span className="bouquet-order-icon"><Icon size={17} aria-hidden="true" /></span>
                  <div>
                    <h3 className="text-base font-semibold sm:text-lg">
                      {index === 0 ? (
                        <a href={orderLink} target="_blank" rel="noopener noreferrer"
                          className="bouquet-order-link inline-flex items-center gap-1 underline decoration-current/30 underline-offset-4 hover:decoration-current">
                          {title} <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      ) : title}
                    </h3>
                    <p className="text-sm leading-snug text-muted-foreground">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      {related.length > 0 && (
        <section aria-labelledby="related-bouquets" className="bouquet-related mt-10 border-t pt-6 sm:mt-14 sm:pt-8">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
            <h2 id="related-bouquets" className="heading-accent font-display text-2xl font-semibold sm:text-3xl">More in {category.name}</h2>
            <a href={category.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-gold-muted underline-offset-4 hover:underline">
              View collection <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <CatalogProductGrid products={related} portrait />
        </section>
      )}
    </>
  );
}
