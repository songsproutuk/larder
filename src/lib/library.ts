import {
  CATEGORIES,
  INGREDIENT_BY_ID,
  normalise,
  type Ingredient,
} from "@/data/ingredients";
import { RECIPE_BY_ID, RECIPES } from "@/data/recipes";
import type { Plan, PlanEntry, Recipe, RecipeIngredient } from "@/data/types";
import { formatAmount } from "@/lib/format";

export type ScaledLine = {
  ingredient: Ingredient;
  amount: number;
  optional: boolean;
  cost: number;
};

export type MatchGroup = "now" | "almost" | "shop";

export type RecipeMatch = {
  recipe: Recipe;
  percent: number;
  have: ScaledLine[];
  missing: ScaledLine[];
  optional: ScaledLine[];
  extraSpend: number;
  totalCost: number;
  perPortion: number;
  minutes: number;
  group: MatchGroup;
};

export type ShopLine = {
  ingredient: Ingredient;
  amount: number;
  cost: number;
  label: string;
};

export type PlanSummary = {
  meals: number;
  portions: number;
  foodCost: number;
  perPortion: number;
  shopping: ShopLine[];
  shopCost: number;
};

const CATEGORY_ORDER = new Map(CATEGORIES.map((category, index) => [category.id, index]));

export function lineCost(ingredient: Ingredient, amount: number): number {
  if (ingredient.packSize <= 0) return 0;
  return (amount / ingredient.packSize) * ingredient.packPrice;
}

function toLine(entry: RecipeIngredient, scale: number): ScaledLine | undefined {
  const ingredient = INGREDIENT_BY_ID[entry.ingredientId];
  if (!ingredient) return undefined;
  const amount = entry.amount * scale;
  return {
    ingredient,
    amount,
    optional: Boolean(entry.optional),
    cost: lineCost(ingredient, amount),
  };
}

export function recipeMinutes(recipe: Recipe): number {
  return recipe.prepMins + recipe.cookMins;
}

export function matchRecipe(
  recipe: Recipe,
  owned: Set<string>,
  servings = recipe.servings,
): RecipeMatch {
  const scale = servings / recipe.servings;
  const lines = recipe.ingredients
    .map((entry) => toLine(entry, scale))
    .filter((line): line is ScaledLine => Boolean(line));

  const required = lines.filter((line) => !line.optional);
  const optional = lines.filter((line) => line.optional);
  const have = required.filter((line) => owned.has(line.ingredient.id));
  const missing = required.filter((line) => !owned.has(line.ingredient.id));
  const percent =
    required.length === 0 ? 100 : Math.round((have.length / required.length) * 100);
  const extraSpend = missing.reduce((sum, line) => sum + line.cost, 0);
  const totalCost = required.reduce((sum, line) => sum + line.cost, 0);
  const group: MatchGroup =
    missing.length === 0 ? "now" : missing.length <= 2 ? "almost" : "shop";

  return {
    recipe,
    percent,
    have,
    missing,
    optional,
    extraSpend,
    totalCost,
    perPortion: totalCost / servings,
    minutes: recipeMinutes(recipe),
    group,
  };
}

export function allMatches(owned: Set<string>): RecipeMatch[] {
  return RECIPES.map((recipe) => matchRecipe(recipe, owned)).sort(compareMatches);
}

function compareMatches(a: RecipeMatch, b: RecipeMatch): number {
  const rank = { now: 0, almost: 1, shop: 2 };
  if (rank[a.group] !== rank[b.group]) return rank[a.group] - rank[b.group];
  if (b.percent !== a.percent) return b.percent - a.percent;
  if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
  if (a.extraSpend !== b.extraSpend) return a.extraSpend - b.extraSpend;
  if (a.perPortion !== b.perPortion) return a.perPortion - b.perPortion;
  return a.recipe.name.localeCompare(b.recipe.name, "en-GB");
}

export type MealFilter = "all" | "breakfast" | "lunch" | "dinner" | "batch";

export type RecipeFilters = {
  meal: MealFilter;
  vegetarian: boolean;
  vegan: boolean;
  dairyFree: boolean;
  underOne: boolean;
  under20: boolean;
  query: string;
};

export function matchesFilters(match: RecipeMatch, filters: RecipeFilters): boolean {
  const { recipe } = match;
  if (filters.meal === "batch" && !recipe.batch) return false;
  if (
    filters.meal !== "all" &&
    filters.meal !== "batch" &&
    !recipe.meals.includes(filters.meal)
  ) {
    return false;
  }
  if (filters.vegan && !recipe.vegan) return false;
  if (filters.vegetarian && !recipe.vegetarian) return false;
  if (filters.dairyFree && !recipe.dairyFree) return false;
  if (filters.underOne && Math.round(match.perPortion * 100) > 100) return false;
  if (filters.under20 && match.minutes > 20) return false;
  const query = normalise(filters.query);
  if (!query) return true;
  if (normalise(recipe.name).includes(query)) return true;
  if (normalise(recipe.blurb).includes(query)) return true;
  return recipe.ingredients.some((entry) => {
    const ingredient = INGREDIENT_BY_ID[entry.ingredientId];
    if (!ingredient) return false;
    if (normalise(ingredient.name).includes(query)) return true;
    return ingredient.search.some((term) => normalise(term).includes(query));
  });
}

export function summarisePlan(plan: Plan, owned: Set<string>): PlanSummary {
  const entries = Object.values(plan).filter((entry): entry is PlanEntry => Boolean(entry));
  const needed = new Map<string, number>();
  let foodCost = 0;
  let portions = 0;

  for (const entry of entries) {
    const recipe = RECIPE_BY_ID[entry.recipeId];
    if (!recipe) continue;
    const scale = entry.servings / recipe.servings;
    portions += entry.servings;
    for (const line of recipe.ingredients) {
      if (line.optional) continue;
      const ingredient = INGREDIENT_BY_ID[line.ingredientId];
      if (!ingredient) continue;
      const amount = line.amount * scale;
      foodCost += lineCost(ingredient, amount);
      if (!owned.has(ingredient.id)) {
        needed.set(ingredient.id, (needed.get(ingredient.id) ?? 0) + amount);
      }
    }
  }

  const shopping: ShopLine[] = [...needed.entries()]
    .map(([id, amount]) => {
      const ingredient = INGREDIENT_BY_ID[id];
      if (!ingredient) return undefined;
      return {
        ingredient,
        amount,
        cost: lineCost(ingredient, amount),
        label: formatAmount(amount, ingredient.unit),
      };
    })
    .filter((line): line is ShopLine => Boolean(line))
    .sort((a, b) => {
      const category =
        (CATEGORY_ORDER.get(a.ingredient.category) ?? 0) -
        (CATEGORY_ORDER.get(b.ingredient.category) ?? 0);
      if (category !== 0) return category;
      return a.ingredient.name.localeCompare(b.ingredient.name, "en-GB");
    });

  return {
    meals: entries.length,
    portions,
    foodCost,
    perPortion: portions > 0 ? foodCost / portions : 0,
    shopping,
    shopCost: shopping.reduce((sum, line) => sum + line.cost, 0),
  };
}
