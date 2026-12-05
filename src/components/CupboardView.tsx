import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import {
  CATEGORIES,
  INGREDIENTS,
  ingredientMatchesQuery,
} from "@/data/ingredients";
import { useLarder } from "@/state/LarderContext";
import { navigate } from "@/lib/route";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PriceFootnote } from "@/components/Monetization";

export function CupboardView() {
  const {
    owned,
    customItems,
    toggleOwned,
    addByName,
    removeCustom,
    loadPreset,
    clearCupboard,
  } = useLarder();
  const [query, setQuery] = useState("");
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [customName, setCustomName] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [customNote, setCustomNote] = useState("");

  const visible = useMemo(
    () =>
      INGREDIENTS.filter((item) => ingredientMatchesQuery(item, query)).filter(
        (item) => !onlyOwned || owned.has(item.id),
      ),
    [onlyOwned, owned, query],
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Cupboard & fridge
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">
            What have you got?
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {owned.size === 0
              ? "Nothing ticked yet. Tap what you already have, or add a typical set of staples in one go. Salt and pepper are assumed."
              : `${owned.size} of ${INGREDIENTS.length} are in. Salt and pepper are assumed, so they are not on the list.`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" className="h-11" onClick={loadPreset}>
            Add common staples
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => setConfirmClear(true)}
          >
            Clear
          </Button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tinned tomatoes, courgette, mince…"
            className="h-11 bg-card pl-9 text-base"
            aria-label="Search ingredients"
          />
        </div>
        <div className="grid grid-cols-2 rounded-xl bg-secondary p-1 text-sm">
          <button
            type="button"
            className={`min-h-10 rounded-lg px-3 ${onlyOwned ? "" : "bg-card shadow-sm"}`}
            onClick={() => setOnlyOwned(false)}
          >
            All
          </button>
          <button
            type="button"
            className={`min-h-10 rounded-lg px-3 ${onlyOwned ? "bg-card shadow-sm" : ""}`}
            onClick={() => setOnlyOwned(true)}
          >
            In stock
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-8">
        {CATEGORIES.map((category) => {
          const items = visible.filter((item) => item.category === category.id);
          if (items.length === 0) return null;
          return (
            <section key={category.id}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="font-serif text-xl">{category.label}</h2>
                <p className="text-xs text-muted-foreground">{category.hint}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => {
                  const on = owned.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleOwned(item.id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-transparent px-3 text-left text-sm font-medium transition-colors ${
                        on ? "chip-on" : `chip-${category.id}`
                      }`}
                    >
                      <Check className={`size-4 shrink-0 ${on ? "" : "invisible"}`} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
          Nothing matches that search. Try “beans”, “aubergine”, or “mince”.
        </p>
      ) : null}

      <section className="mt-10 rounded-3xl border border-border bg-card p-4 sm:p-5">
        <h2 className="font-serif text-xl">Something else in the fridge?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Add it for your own list. Recipes only match the staples above, so a leftover
          roast will not light up a meal on its own.
        </p>
        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            const result = addByName(customName);
            if (result === "empty") setCustomNote("Type an ingredient first.");
            else if (result === "duplicate") setCustomNote("That’s already on your list.");
            else {
              setCustomNote("");
              setCustomName("");
            }
          }}
        >
          <label className="sr-only" htmlFor="custom-ingredient">
            Custom ingredient
          </label>
          <Input
            id="custom-ingredient"
            value={customName}
            onChange={(event) => setCustomName(event.target.value)}
            placeholder="Leftover roast chicken, half a lemon…"
            className="h-11 text-base"
          />
          <Button type="submit" className="h-11">
            Add
          </Button>
        </form>
        {customNote ? <p className="mt-2 text-sm text-tomato">{customNote}</p> : null}
        {customItems.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {customItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => removeCustom(item.id)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-secondary px-3 text-sm"
                >
                  {item.name}
                  <X className="size-3.5" />
                  <span className="sr-only">Remove {item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="mt-6">
        <Button type="button" className="h-11" onClick={() => navigate("/")}>
          See what you can cook
        </Button>
      </div>

      <PriceFootnote />

      <Dialog open={confirmClear} onOpenChange={setConfirmClear}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear the cupboard?</DialogTitle>
            <DialogDescription>
              This unticks every staple and removes custom ingredients. Your weekly plan stays
              put.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirmClear(false)}>
              Keep it
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                clearCupboard();
                setConfirmClear(false);
              }}
            >
              Clear cupboard
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
