import { MessageCircle } from "lucide-react";
import { notFound, permanentRedirect } from "next/navigation";
import { CatalogBreadcrumbs, catalogBreadcrumbs, CatalogProductGrid, displayPrice } from "@/components/CatalogPage";
import JsonLd from "@/components/JsonLd";
import StorefrontPhoto from "@/components/StorefrontPhoto";
import { catalogIdFromSlug } from "@/lib/catalog-paths";
import { bouquetDescription } from "@/lib/catalog-copy";
import { getWhatsAppOrderLinkWithNumber, WHATSAPP_NUMBER } from "@/lib/constants";
import { absoluteUrl, descriptionText, floristId, publicImageUrl, storefrontMetadata } from "@/lib/seo";
import { getPublicSettings } from "@/lib/site-settings";
import { getStoreCatalog } from "@/lib/store-catalog";

type BouquetPageProps = { params: Promise<{ slug: string }> };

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
  const images = [...new Set(product.images.map(publicImageUrl).filter((image): image is string => Boolean(image)))];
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
      <div className="mt-7 grid items-start gap-7 md:grid-cols-2 lg:gap-14">
        <div>
          <StorefrontPhoto
            src={product.image} alt={product.image ? product.name : ""}
            width={720} height={720} loading="eager" fetchPriority="high"
            sizes="(min-width: 1440px) 660px, (min-width: 768px) 50vw, 100vw"
            className="catalog-bouquet-photo aspect-square w-full rounded-card bg-secondary object-contain"
          />
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.slice(1).map((image, index) => (
                <a key={image} href={image} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${index + 2} of ${product.name}`}>
                  <StorefrontPhoto src={image} alt={`${product.name}, photo ${index + 2}`} width={240} height={240} loading="lazy" sizes="(min-width: 768px) 13vw, 33vw" className="aspect-square w-full rounded-btn bg-secondary object-cover" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="catalog-bouquet-info">
          <a href={category.href} className="text-sm font-medium text-brand-gold-muted underline-offset-4 hover:underline">{category.name}</a>
          <h1 className="heading-accent mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">{product.name}</h1>
          {product.designReference && <p className="mt-2 text-sm text-muted-foreground">Design reference {product.designReference}</p>}
          {product.description && <p className="mt-4 max-w-prose whitespace-pre-line text-muted-foreground">{product.description}</p>}
          <p className="mb-5 mt-6 text-2xl font-semibold">{hasPrice ? displayPrice(product.price) : "Ask for price"}</p>
          <a href={orderLink} target="_blank" rel="noopener noreferrer" className="btn-order">
            <MessageCircle size={18} aria-hidden="true" /> Order on WhatsApp
          </a>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            Delivery is available across Sri Lanka. Confirm availability{product.customizable ? ", customization" : ""} and delivery charges when you order.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="related-bouquets">
          <h2 id="related-bouquets" className="heading-accent mb-5 font-display text-2xl font-semibold">More in {category.name}</h2>
          <CatalogProductGrid products={related} />
        </section>
      )}
    </>
  );
}
