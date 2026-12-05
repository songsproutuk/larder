import { useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { SUPERMARKETS } from "@/config/stores";
import { INGREDIENT_BY_ID, INGREDIENTS, ingredientMatchesQuery } from "@/data/ingredients";
import { preferredStoreLink, storeLinksFor } from "@/lib/stores";
import { useLarder } from "@/state/LarderContext";
import { Input } from "@/components/ui/input";

const QUICK_LOOKUP = [
  "chopped-tomatoes",
  "baked-beans",
  "cheddar",
  "eggs",
  "pasta",
  "mince",
  "oats",
  "chicken-thigh",
];

export function StorePicker() {
  const { storeId, setStore } = useLarder();
  const selected = SUPERMARKETS.find((store) => store.id === storeId) ?? SUPERMARKETS[0];

  return (
    <div>
      <p className="text-sm font-medium" id="store-picker-label">
        Shop at
      </p>
      <div
        className="mt-2 flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-labelledby="store-picker-label"
      >
        {SUPERMARKETS.map((store) => {
          const on = store.id === storeId;
          return (
            <button
              key={store.id}
              type="button"
              aria-pressed={on}
              onClick={() => setStore(store.id)}
              className={`min-h-10 shrink-0 rounded-full px-3 text-sm ${
                on
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-foreground ring-1 ring-border"
              }`}
            >
              {store.short}
            </button>
          );
        })}
      </div>
      {selected?.note ? (
        <p className="mt-2 max-w-xl text-xs leading-relaxed text-muted-foreground">{selected.note}</p>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">
          Opens that supermarket’s own search in a new tab. Links are not sponsored.
        </p>
      )}
    </div>
  );
}

export function IngredientShopLinks({ name }: { name: string }) {
  const { storeId } = useLarder();
  const preferred = preferredStoreLink(storeId, name);
  const links = storeLinksFor(name);

  return (
    <div className="mt-2 flex flex-wrap items-start gap-2">
      <a
        href={preferred.href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--leaf)] px-3.5 text-sm font-medium text-white"
      >
        Search {preferred.store.short}
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
      <details className="group">
        <summary className="inline-flex min-h-10 cursor-pointer list-none items-center rounded-full px-3 text-sm text-muted-foreground marker:content-none [&::-webkit-details-marker]:hidden">
          All shops
        </summary>
        <ul className="mt-2 flex min-w-56 flex-col gap-1 rounded-2xl border border-border bg-card p-2 shadow-sm">
          {links.map(({ store, href }) => (
            <li key={store.id}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-10 items-center justify-between gap-3 rounded-xl px-2 text-sm hover:bg-secondary"
              >
                <span>
                  {store.name}
                  {store.kind === "instore" ? (
                    <span className="ml-2 text-xs text-muted-foreground">in-store prices</span>
                  ) : null}
                  {store.kind === "limited" ? (
                    <span className="ml-2 text-xs text-muted-foreground">limited online</span>
                  ) : null}
                </span>
                <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function StapleLookup() {
  const [query, setQuery] = useState("");
  const items = useMemo(() => {
    const needle = query.trim();
    if (!needle) {
      return QUICK_LOOKUP.map((id) => INGREDIENT_BY_ID[id]).filter((item) => item != null);
    }
    return INGREDIENTS.filter((item) => ingredientMatchesQuery(item, needle)).slice(0, 8);
  }, [query]);

  return (
    <section className="mt-8">
      <h2 className="font-serif text-2xl tracking-tight">Look up any staple</h2>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
        You don’t have to plan a week first. Pick something you might buy and the green button
        searches your chosen supermarket.
      </p>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try courgette, baked beans, cheddar…"
          aria-label="Look up an ingredient at your supermarket"
          className="h-11 bg-card pl-9 text-base"
        />
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Nothing under that name. Try “tinned tomatoes” or “mince”.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
          {items.map((item) => (
            <li key={item.id} className="flex flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium">{item.name}</p>
              <IngredientShopLinks name={item.name} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
