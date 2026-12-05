import { RECIPES_A } from "@/data/recipesA";
import { RECIPES_B } from "@/data/recipesB";
import type { Recipe } from "@/data/types";

export type { Recipe } from "@/data/types";

export const RECIPES: Recipe[] = [...RECIPES_A, ...RECIPES_B];

export const RECIPE_BY_ID: Record<string, Recipe> = Object.fromEntries(
  RECIPES.map((recipe) => [recipe.id, recipe]),
);
