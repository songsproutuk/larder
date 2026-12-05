import { monetization } from "@/config/monetization";
import { SUPERMARKETS, supermarketById, type Supermarket } from "@/config/stores";

function trackingFor(storeId: string): string {
  const shared = monetization.supermarkets.tracking.trim().replace(/^[?&]+/, "");
  const own = (monetization.supermarkets.trackingByStore[storeId] ?? "")
    .trim()
    .replace(/^[?&]+/, "");
  return [shared, own].filter(Boolean).join("&");
}

/** Public search URL for one ingredient at one supermarket. Affiliate params are added only when configured. */
export function storeSearchUrl(store: Supermarket, ingredientName: string): string {
  const query = encodeURIComponent(ingredientName.trim());
  const url = store.pattern.replaceAll("{query}", query);
  const extra = trackingFor(store.id);
  if (!extra) return url;
  return `${url}${url.includes("?") ? "&" : "?"}${extra}`;
}

export function storeLinksFor(ingredientName: string): { store: Supermarket; href: string }[] {
  return SUPERMARKETS.map((store) => ({
    store,
    href: storeSearchUrl(store, ingredientName),
  }));
}

export function preferredStoreLink(storeId: string, ingredientName: string): {
  store: Supermarket;
  href: string;
} {
  const store = supermarketById(storeId);
  return { store, href: storeSearchUrl(store, ingredientName) };
}
