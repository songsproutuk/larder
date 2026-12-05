import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { RECIPE_BY_ID } from "@/data/recipes";
import { formatMinutes, formatMoney } from "@/lib/format";
import {
  allMatches,
  matchesFilters,
  type MealFilter,
  type RecipeFilters,
  type RecipeMatch,
} from "@/lib/library";
import { navigate } from "@/lib/route";
import { useLarder } from "@/state/LarderContext";
import { AddToPlanDialog } from "@/components/AddToPlanDialog";
import { PriceFootnote } from "@/components/Monetization";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MEAL_FILTERS: { id: MealFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "batch", label: "Batch-cook" },
];

const DIET_FILTERS: { key: keyof RecipeFilters; label: string }[] = [
  { key: "vegetarian", label: "Vegetarian" },
  { key: "vegan", label: "Vegan" },
  { key: "dairyFree", label: "Dairy-free" },
  { key: "underOne", label: "Under £1" },
  { key: "under20", label: "Under 20 mins" },
];

export function MealsView() {
  const { owned, loadPreset, ownedIds } = useLarder();
  const [filters, setFilters] = useState<RecipeFilters>({
    meal: "all",
    vegetarian: false,
    vegan: false,
    dairyFree: false,
    underOne: false,
    under20: false,
    query: "",
  });
  const [planning, setPlanning] = useState<{ id: string; servings: number } | null>(null);
  const [showBook, setShowBook] = useState(false);
  const cupboardEmpty = ownedIds.length === 0;

  const matches = useMemo(() => allMatches(owned), [owned]);
  const visible = matches.filter((match) => matchesFilters(match, filters));
  const now = visible.filter((match) => match.group === "now");
  const almost = visible.filter((match) => match.group === "almost");
  const shop = visible.filter((match) => match.group === "shop");
  const cookNowTotal = matches.filter((match) => match.group === "now").length;

  return (
    <div>
      {cupboardEmpty ? (
        <section className="rounded-3xl border border-transparent bg-card px-5 py-8 text-center sm:px-8">
          <p className="text-3xl" aria-hidden>
            🍅 🧀 🍝
          </p>
          <p className="mt-2 text-xs font-semibold tracking-wide text-primary uppercase">Meals</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight">
            Add what’s in your cupboard to see meals you can make
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            Nothing is ticked yet, so Larder can’t tell what you can cook tonight. Tap the food you
            already have, or add a typical set of staples in one go.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button type="button" className="h-11" onClick={() => navigate("/cupboard")}>
              Add cupboard items
            </Button>
            <Button type="button" variant="outline" className="h-11" onClick={loadPreset}>
              Add common staples
            </Button>
          </div>
          <button
            type="button"
            className="mt-4 min-h-11 text-sm font-medium text-primary underline-offset-2 hover:underline"
            onClick={() => setShowBook((open) => !open)}
          >
            {showBook ? "Hide the recipe book" : "Browse recipes anyway"}
          </button>
        </section>
      ) : null}

      {!cupboardEmpty ? (
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">
            Meal matcher
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">
            Cook from the cupboard
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {cookNowTotal} ready to cook now. The rest are ranked by how little you still need to buy.
          </p>
        </div>
        </div>
      ) : null}

      {!cupboardEmpty || showBook ? (
      <div className={cupboardEmpty ? "mt-8" : ""}>
      <div className="relative mt-5">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={filters.query}
          onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
          placeholder="Search dhal, jacket, tuna, curry…"
          aria-label="Search recipes"
          className="h-11 bg-card pl-9 text-base"
        />
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {MEAL_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filters.meal === item.id}
            onClick={() => setFilters((current) => ({ ...current, meal: item.id }))}
            className={`min-h-10 shrink-0 rounded-full px-3 text-sm ${
              filters.meal === item.id
                ? "bg-primary text-primary-foreground"
                : "bg-card text-foreground ring-1 ring-border"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {DIET_FILTERS.map((item) => {
          const on = Boolean(filters[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setFilters((current) => ({ ...current, [item.key]: !current[item.key] }))
              }
              className={`min-h-10 rounded-full px-3 text-sm ${
                on
                  ? "bg-sage-soft text-primary ring-1 ring-primary/30"
                  : "bg-card text-foreground ring-1 ring-border"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-border bg-card px-4 py-10 text-center">
          <p className="font-serif text-2xl">Nothing in that filter</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Clear a diet filter, or add the missing staple to your cupboard.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4 h-11"
            onClick={() =>
              setFilters({
                meal: "all",
                vegetarian: false,
                vegan: false,
                dairyFree: false,
                underOne: false,
                under20: false,
                query: "",
              })
            }
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          <MatchSection
            title="Cook now"
            kicker="Everything is already in the kitchen"
            matches={now}
            onPlan={(id, servings) => setPlanning({ id, servings })}
          />
          <MatchSection
            title="Missing 1–2"
            kicker="A small shop, then you’re eating"
            matches={almost}
            onPlan={(id, servings) => setPlanning({ id, servings })}
          />
          <MatchSection
            title="Worth a shop"
            kicker="A fuller basket, still budget food"
            matches={shop}
            onPlan={(id, servings) => setPlanning({ id, servings })}
          />
        </div>
      )}
      </div>
      ) : null}

      <PriceFootnote />
      <AddToPlanDialog
        recipeId={planning?.id ?? null}
        servings={planning?.servings ?? RECIPE_BY_ID[planning?.id ?? ""]?.servings ?? 1}
        open={Boolean(planning)}
        onOpenChange={(open) => {
          if (!open) setPlanning(null);
        }}
      />
    </div>
  );
}

function MatchSection({
  title,
  kicker,
  matches,
  onPlan,
}: {
  title: string;
  kicker: string;
  matches: RecipeMatch[];
  onPlan: (id: string, servings: number) => void;
}) {
  if (matches.length === 0) return null;
  return (
    <section>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl tracking-tight">{title}</h2>
          <p className="text-sm text-muted-foreground">{kicker}</p>
        </div>
        <p className="text-sm text-muted-foreground tabular-nums">{matches.length}</p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {matches.map((match) => (
          <RecipeCard key={match.recipe.id} match={match} onPlan={onPlan} />
        ))}
      </div>
    </section>
  );
}

function RecipeCard({
  match,
  onPlan,
}: {
  match: RecipeMatch;
  onPlan: (id: string, servings: number) => void;
}) {
  const { recipe, percent, missing, extraSpend, perPortion, minutes } = match;
  const mealLabel = recipe.meals.map(labelMeal).join(" · ");
  return (
    <article className="flex h-full flex-col rounded-3xl border border-border bg-card p-4 shadow-[0_1px_0_rgba(60,40,20,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs text-muted-foreground">
            {mealLabel}
            {recipe.batch ? " · Batch" : ""} · {formatMinutes(minutes)}
          </p>
          <h3 className="mt-1 font-serif text-xl leading-snug tracking-tight">{recipe.name}</h3>
        </div>
        <MatchRing percent={percent} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {recipe.blurb}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {recipe.vegan ? <Tag>Vegan</Tag> : recipe.vegetarian ? <Tag>Vegetarian</Tag> : null}
        {recipe.dairyFree && !recipe.vegan ? <Tag>Dairy-free</Tag> : null}
      </div>
      <p className="mt-3 text-sm">
        <span className="font-semibold tabular-nums">{formatMoney(perPortion)}</span>
        <span className="text-muted-foreground"> a portion</span>
      </p>
      {missing.length === 0 ? (
        <p className="mt-1 text-sm text-primary">In the cupboard</p>
      ) : (
        <p className="mt-1 text-sm text-tomato">
          Need {missing.map((line) => line.ingredient.name.toLowerCase()).join(" & ")} · about{" "}
          {formatMoney(extraSpend)}
        </p>
      )}
      <div className="mt-auto flex gap-2 pt-4">
        <Button
          type="button"
          variant="outline"
          className="h-11 flex-1"
          onClick={() => navigate(`/recipe/${recipe.id}`)}
        >
          Open
        </Button>
        <Button
          type="button"
          className="h-11 flex-1"
          onClick={() => onPlan(recipe.id, recipe.servings)}
        >
          Add to week
        </Button>
      </div>
    </article>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
      {children}
    </span>
  );
}

export function MatchRing({ percent }: { percent: number }) {
  return (
    <div
      className="grid size-12 shrink-0 place-items-center rounded-full"
      style={{
        background: `conic-gradient(var(--primary) ${percent * 3.6}deg, var(--border) 0deg)`,
      }}
      aria-hidden
    >
      <span className="grid size-9 place-items-center rounded-full bg-card text-[11px] font-semibold tabular-nums">
        {percent}%
      </span>
    </div>
  );
}

function labelMeal(meal: string): string {
  if (meal === "breakfast") return "Breakfast";
  if (meal === "lunch") return "Lunch";
  return "Dinner";
}
