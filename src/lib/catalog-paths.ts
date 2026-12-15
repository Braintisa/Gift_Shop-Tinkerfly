type NamedEntry = { id: string; name: string };

function catalogSlug({ id, name }: NamedEntry) {
  const slug = name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${slug || "bouquet"}--${encodeURIComponent(id)}`;
}

export const collectionPath = (entry: NamedEntry) => `/collections/${catalogSlug(entry)}`;
export const productPath = (entry: NamedEntry) => `/bouquets/${catalogSlug(entry)}`;

export function catalogIdFromSlug(slug: string) {
  const separator = slug.indexOf("--");
  return separator < 1 ? "" : slug.slice(separator + 2);
}
