import { useState, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { RECIPE_BY_ID } from "@/data/recipes";
import { countLabel, formatAmount, formatMinutes, formatMoney } from "@/lib/format";
import { matchRecipe } from "@/lib/library";
import { navigate } from "@/lib/route";
import { useLarder } from "@/state/LarderContext";
import { AddToPlanDialog } from "@/components/AddToPlanDialog";
import { IngredientShopLinks, StorePicker } from "@/components/StoreLinks";
import { MatchRing } from "@/components/MealsView";
import { Button } from "@/components/ui/button";

export function RecipeView({ id }: { id: string }) {
  const recipe = RECIPE_BY_ID[id];
  const { owned } = useLarder();
  const [servings, setServings] = useState(recipe?.servings ?? 1);
  const [open, setOpen] = useState(false);

  if (!recipe) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card px-4 py-10 text-center">
        <p className="font-serif text-2xl">That recipe isn’t in the book</p>
        <Button type="button" className="mt-4 h-11" onClick={() => navigate("/")}>
          Back to meals
        </Button>
      </div>
    );
  }

  const match = matchRecipe(recipe, owned, servings);
  const basePortion = matchRecipe(recipe, owned).perPortion;

  return (
    <div className="pb-24">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground"
      >
        <ChevronLeft className="size-4" />
        All meals
      </button>

      <div className="mt-2 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            {recipe.meals.map(titleCase).join(" · ")}
            {recipe.batch ? " · Batch-cook" : ""}
          </p>
          <h1 className="mt-1 font-serif text-4xl tracking-tight">{recipe.name}</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
            {recipe.blurb}
          </p>
        </div>
        <MatchRing percent={match.percent} />
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Time" value={formatMinutes(match.minutes)} />
        <Stat label="Base recipe" value={countLabel(recipe.servings, "serving")} />
        <Stat label="A portion" value={formatMoney(basePortion)} />
        <Stat
          label={match.missing.length === 0 ? "To buy" : "Extra spend"}
          value={match.missing.length === 0 ? "Nothing" : formatMoney(match.extraSpend)}
        />
      </dl>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {recipe.vegetarian ? <Pill>Vegetarian</Pill> : null}
        {recipe.vegan ? <Pill>Vegan</Pill> : null}
        {recipe.dairyFree ? <Pill>Dairy-free</Pill> : null}
        <Pill>
          {recipe.prepMins} min prep · {recipe.cookMins} min cook
        </Pill>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl bg-secondary px-4 py-3">
        <div>
          <p className="text-sm font-medium">Scale the quantities</p>
          <p className="text-xs text-muted-foreground">
            About {formatMoney(match.totalCost)} of food for {countLabel(servings, "serving")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 bg-card"
            onClick={() => setServings((value) => Math.max(1, value - 1))}
            aria-label="Fewer servings"
          >
            −
          </Button>
          <span className="w-6 text-center font-semibold tabular-nums">{servings}</span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 bg-card"
            onClick={() => setServings((value) => Math.min(12, value + 1))}
            aria-label="More servings"
          >
            +
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <section>
          <h2 className="font-serif text-2xl">Ingredients</h2>
          {match.missing.length > 0 ? (
            <div className="mt-3 rounded-3xl border border-border bg-card p-4">
              <p className="mb-3 text-sm text-muted-foreground">
                Anything you don’t have has a button to search it at your supermarket.
              </p>
              <StorePicker />
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              You have everything for this one, so there’s nothing to search. Shop links appear
              beside ingredients you’re missing.
            </p>
          )}
          <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
            {match.have.map((line) => (
              <IngredientRow
                key={line.ingredient.id}
                name={line.ingredient.name}
                amount={formatAmount(line.amount, line.ingredient.unit)}
                state="have"
              />
            ))}
            {match.missing.map((line) => (
              <IngredientRow
                key={line.ingredient.id}
                name={line.ingredient.name}
                amount={formatAmount(line.amount, line.ingredient.unit)}
                state="need"
                note={`about ${formatMoney(line.cost)} · ${line.ingredient.packLabel}`}
                shopName={line.ingredient.name}
              />
            ))}
            {match.optional.map((line) => (
              <IngredientRow
                key={line.ingredient.id}
                name={line.ingredient.name}
                amount={formatAmount(line.amount, line.ingredient.unit)}
                state={owned.has(line.ingredient.id) ? "have" : "optional"}
                note={owned.has(line.ingredient.id) ? "Optional, and you have it" : "Optional"}
              />
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-serif text-2xl">Method</h2>
          <ol className="mt-3 space-y-4">
            {recipe.steps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-sm leading-relaxed">{step}</p>
              </li>
            ))}
          </ol>
          {recipe.tip ? (
            <p className="mt-5 rounded-2xl bg-tomato-soft px-4 py-3 text-sm leading-relaxed">
              {recipe.tip}
            </p>
          ) : null}
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:bottom-0">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <p className="text-sm">
            {match.missing.length === 0
              ? "You can cook this now"
              : `Missing ${match.missing.length} · ${formatMoney(match.extraSpend)}`}
          </p>
          <Button type="button" className="h-11" onClick={() => setOpen(true)}>
            Add to this week
          </Button>
        </div>
      </div>

      <AddToPlanDialog
        recipeId={recipe.id}
        servings={servings}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-3 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-secondary px-2.5 py-1">{children}</span>;
}

function IngredientRow({
  name,
  amount,
  state,
  note,
  shopName,
}: {
  name: string;
  amount: string;
  state: "have" | "need" | "optional";
  note?: string;
  shopName?: string;
}) {
  return (
    <li className="flex items-start justify-between gap-3 px-3 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">{name}</p>
        {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
        {shopName ? <IngredientShopLinks name={shopName} /> : null}
      </div>
      <div className="text-right">
        <p className="text-sm tabular-nums">{amount}</p>
        <p
          className={`text-xs ${
            state === "have" ? "text-primary" : state === "need" ? "text-tomato" : "text-muted-foreground"
          }`}
        >
          {state === "have" ? "In the cupboard" : state === "need" ? "Need to buy" : "If you have it"}
        </p>
      </div>
    </li>
  );
}

function titleCase(value: string): string {
  return value.slice(0, 1).toUpperCase() + value.slice(1);
}
