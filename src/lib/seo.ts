import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";

export const siteOrigin = new URL(SITE_URL).origin;
export const floristId = `${siteOrigin}/#florist`;

export function absoluteUrl(path: string) {
  return new URL(path, siteOrigin).href;
}

export function publicImageUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, siteOrigin);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return url.href;
  } catch {
    // Incomplete admin data should not break public metadata.
  }
}

export function descriptionText(value: string | undefined, fallback: string) {
  const text = value?.replace(/\s+/g, " ").trim() || fallback;
  if (text.length <= 165) return text;
  return `${text.slice(0, 162).replace(/\s+\S*$/, "")}…`;
}

export function storefrontMetadata({ title, description, path, image, imageAlt }: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = `${title} | Tinkerfly`;
  const socialImage = publicImageUrl(image) ?? absoluteUrl("/hero2.jpeg");
  return {
    title: { absolute: socialTitle },
    description,
    alternates: { canonical: url },
    openGraph: {
      title: socialTitle, description, url, type: "website", siteName: "Tinkerfly", locale: "en_LK",
      images: [{ url: socialImage, alt: imageAlt ?? "Tinkerfly bouquets" }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [socialImage] },
  };
}

export type Breadcrumb = { name: string; path: string };

export function breadcrumbSchema(items: Breadcrumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem", position: index + 1, name, item: absoluteUrl(path),
    })),
  };
}

export function collectionPageSchema(path: string, name: string, items: Array<{ href: string; name: string }>) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    isPartOf: { "@id": `${absoluteUrl("/")}#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [...new Map(items.map((item) => [item.href, item])).values()].map((item, index) => ({
        "@type": "ListItem", position: index + 1, url: absoluteUrl(item.href), name: item.name,
      })),
    },
  };
}
