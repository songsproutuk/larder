/**
 * UK supermarket search links.
 *
 * `{query}` is replaced with the ingredient name, already URL-encoded.
 * Patterns were checked on 29 November 2026 against a search for chopped
 * tomatoes (or "tomatoes" where noted). Each grocery link landed on a
 * results page that listed matching products.
 *
 * Add a new chain by appending an entry. Then, if you have an affiliate
 * parameter for it, put that in `monetization.supermarkets.trackingByStore`
 * under the same `id`. Leave the value empty and the link stays plain.
 */

export type StoreKind = "grocery" | "instore" | "limited";

export type Supermarket = {
  id: string;
  name: string;
  short: string;
  kind: StoreKind;
  /** Shown when this store is selected, so a thin catalogue is not dressed up as a grocery shop. */
  note?: string;
  pattern: string;
};

export const SUPERMARKETS: Supermarket[] = [
  {
    id: "tesco",
    name: "Tesco",
    short: "Tesco",
    kind: "grocery",
    pattern: "https://www.tesco.com/shop/en-GB/search?query={query}",
  },
  {
    id: "sainsburys",
    name: "Sainsbury's",
    short: "Sainsbury's",
    kind: "grocery",
    pattern: "https://www.sainsburys.co.uk/gol-ui/SearchResults/{query}",
  },
  {
    id: "marks",
    name: "Marks & Spencer",
    short: "M&S",
    kind: "grocery",
    pattern: "https://www.marksandspencer.com/food/search?searchTerm={query}",
  },
  {
    id: "waitrose",
    name: "Waitrose",
    short: "Waitrose",
    kind: "grocery",
    pattern: "https://www.waitrose.com/ecom/shop/search?searchTerm={query}",
  },
  {
    id: "aldi",
    name: "Aldi",
    short: "Aldi",
    kind: "instore",
    note: "Aldi’s search lists what is in the shops, with shelf prices. It is not a full online grocery shop.",
    pattern: "https://www.aldi.co.uk/results?q={query}",
  },
  {
    id: "lidl",
    name: "Lidl",
    short: "Lidl",
    kind: "limited",
    note: "This opens Lidl’s website search. Most cupboard staples are not sold online there, so a search often comes back empty.",
    pattern: "https://www.lidl.co.uk/q/search?q={query}",
  },
  {
    id: "asda",
    name: "Asda",
    short: "Asda",
    kind: "grocery",
    pattern: "https://www.asda.com/groceries/search/{query}",
  },
  {
    id: "morrisons",
    name: "Morrisons",
    short: "Morrisons",
    kind: "grocery",
    pattern: "https://groceries.morrisons.com/search?q={query}",
  },
  {
    id: "coop",
    name: "Co-op",
    short: "Co-op",
    kind: "grocery",
    pattern: "https://www.coop.co.uk/products/search?query={query}",
  },
  {
    id: "iceland",
    name: "Iceland",
    short: "Iceland",
    kind: "grocery",
    pattern: "https://www.iceland.co.uk/search?q={query}",
  },
  {
    id: "ocado",
    name: "Ocado",
    short: "Ocado",
    kind: "grocery",
    pattern: "https://www.ocado.com/search?q={query}",
  },
];

export const DEFAULT_STORE_ID = "tesco";

export function supermarketById(id: string): Supermarket {
  return SUPERMARKETS.find((store) => store.id === id) ?? SUPERMARKETS[0]!;
}
