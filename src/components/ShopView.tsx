import { useState } from "react";
import { Copy } from "lucide-react";
import { CATEGORIES, categoryLabel } from "@/data/ingredients";
import { formatMoney } from "@/lib/format";
import { summarisePlan, type ShopLine } from "@/lib/library";
import { navigate } from "@/lib/route";
import { preferredStoreLink } from "@/lib/stores";
import { useLarder } from "@/state/LarderContext";
import { Essentials, PriceFootnote } from "@/components/Monetization";
import { IngredientShopLinks, StapleLookup, StorePicker } from "@/components/StoreLinks";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function ShopView() {
  const { plan, owned, checkedIds, toggleChecked, notify, storeId } = useLarder();
  const summary = summarisePlan(plan, owned);
  const [copied, setCopied] = useState(false);
  const checkedCount = summary.shopping.filter((line) => checkedIds.has(line.ingredient.id)).length;

  async function copyList() {
    const text = buildList(summary.shopping, summary.shopCost, checkedIds, storeId);
    const ok = await copyText(text);
    setCopied(ok);
    notify(ok ? "Shopping list copied" : "Couldn’t copy — select the list instead");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">To buy</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">Shopping list</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Choose a supermarket, then use the green button to search for each missing item.
            The list fills up when a planned meal needs something you haven’t ticked.{" "}
            <a href="/how-it-works" className="font-medium text-primary underline-offset-2 hover:underline" onClick={(event) => { event.preventDefault(); navigate("/how-it-works"); }}>
              How it works
            </a>
          </p>
        </div>
        {summary.shopping.length > 0 ? (
          <Button type="button" className="h-11" onClick={() => void copyList()}>
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy list"}
          </Button>
        ) : null}
      </div>

      <div className="mt-5 rounded-3xl border border-border bg-card p-4">
        <StorePicker />
      </div>

      {summary.meals === 0 ? (
        <Empty
          title="Nothing on the list yet"
          body="Add a meal that isn’t fully covered by the cupboard and the gaps show up here, each with a search button. Until then, look up any staple below."
          action="Find a meal"
          href="/"
        />
      ) : summary.shopping.length === 0 ? (
        <Empty
          title="The cupboard covers this week"
          body="Every planned meal uses food you’ve already ticked, so there’s nothing to buy. Meals marked Missing 1–2 are the ones that fill this list. You can still look something up below."
          action="See meals that need a shop"
          href="/"
        />
      ) : (
        <>
          <p className="mt-4 text-sm text-muted-foreground">
            Green button: search that ingredient at the shop you’ve chosen. All shops lists the other chains.
          </p>
          <div className="mt-3 flex items-end justify-between gap-3 rounded-3xl border border-border bg-card px-4 py-4">
            <div>
              <p className="text-xs text-muted-foreground">Amount you’ll use</p>
              <p className="font-serif text-4xl tracking-tight tabular-nums">
                {formatMoney(summary.shopCost)}
              </p>
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              {checkedCount} of {summary.shopping.length} ticked
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {CATEGORIES.map((category) => {
              const lines = summary.shopping.filter(
                (line) => line.ingredient.category === category.id,
              );
              if (lines.length === 0) return null;
              return (
                <section key={category.id}>
                  <h2 className="font-serif text-xl">{categoryLabel(category.id)}</h2>
                  <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-card">
                    {lines.map((line) => {
                      const checked = checkedIds.has(line.ingredient.id);
                      return (
                        <li key={line.ingredient.id}>
                          <label className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleChecked(line.ingredient.id)}
                              aria-label={`Got ${line.ingredient.name}`}
                              className="size-5"
                            />
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block text-sm font-medium ${checked ? "text-muted-foreground line-through" : ""}`}
                              >
                                {line.ingredient.name}
                              </span>
                              <span className="block text-xs text-muted-foreground">
                                {line.label} · {line.ingredient.packLabel}
                              </span>
                            </span>
                            <span className="text-sm tabular-nums">{formatMoney(line.cost)}</span>
                          </label>
                          <div className="px-3 pb-3 pl-11">
                            <IngredientShopLinks name={line.ingredient.name} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}

      <StapleLookup />
      <Essentials />
      <PriceFootnote />
    </div>
  );
}

function Empty({
  title,
  body,
  action,
  href,
}: {
  title: string;
  body: string;
  action: string;
  href: string;
}) {
  return (
    <div className="mt-6 rounded-3xl border border-dashed border-border bg-card px-4 py-10 text-center">
      <p className="font-serif text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{body}</p>
      <Button type="button" className="mt-4 h-11" onClick={() => navigate(href)}>
        {action}
      </Button>
    </div>
  );
}

function buildList(
  lines: ShopLine[],
  total: number,
  checked: Set<string>,
  storeId: string,
): string {
  const groups = CATEGORIES.map((category) => {
    const rows = lines.filter((line) => line.ingredient.category === category.id);
    if (rows.length === 0) return "";
    const body = rows
      .map((line) => {
        const box = checked.has(line.ingredient.id) ? "[x]" : "[ ]";
        const link = preferredStoreLink(storeId, line.ingredient.name);
        return `${box} ${line.ingredient.name} — ${line.label} — about ${formatMoney(line.cost)}\n    ${link.store.short}: ${link.href}`;
      })
      .join("\n");
    return `${category.label}\n${body}`;
  }).filter(Boolean);
  return [
    "Larder shopping list",
    "",
    ...groups,
    "",
    `About ${formatMoney(total)} for the amounts you’ll use.`,
    "Full packs cost more when you’re buying cheese, meat or a new jar.",
  ].join("\n");
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
