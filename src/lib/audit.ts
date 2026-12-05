import { INGREDIENTS, INGREDIENT_BY_ID } from "@/data/ingredients";
import { PRESET_IDS } from "@/data/preset";
import { RECIPES } from "@/data/recipes";
import { formatMoney } from "@/lib/format";
import { matchRecipe } from "@/lib/library";

const MEAT = new Set([
  "mince",
  "chicken-thigh",
  "sausages",
  "bacon",
  "corned-beef",
  "fish-fingers",
  "tuna",
]);
const DAIRY = new Set(["milk", "butter", "cheddar", "yogurt"]);
const NOT_VEGETARIAN = new Set([...MEAT, "worcestershire"]);
const NOT_VEGAN = new Set([...NOT_VEGETARIAN, ...DAIRY, "eggs", "honey", "mayo", "pesto"]);

const problems: string[] = [];
const ids = new Set<string>();

if (RECIPES.length < 30) problems.push(`Only ${RECIPES.length} recipes`);

for (const recipe of RECIPES) {
  if (ids.has(recipe.id)) problems.push(`Duplicate recipe ${recipe.id}`);
  ids.add(recipe.id);
  if (recipe.steps.length < 2) problems.push(`${recipe.id} has too few steps`);
  if (recipe.servings < 1) problems.push(`${recipe.id} servings`);
  const required = recipe.ingredients.filter((line) => !line.optional).map((line) => line.ingredientId);
  for (const line of recipe.ingredients) {
    if (!INGREDIENT_BY_ID[line.ingredientId]) {
      problems.push(`${recipe.id} missing ingredient ${line.ingredientId}`);
    }
  }
  if (recipe.vegan && !recipe.vegetarian) problems.push(`${recipe.id} vegan but not vegetarian`);
  if (recipe.vegan && !recipe.dairyFree) problems.push(`${recipe.id} vegan but not dairy-free`);
  if (recipe.vegan && required.some((id) => NOT_VEGAN.has(id))) {
    problems.push(`${recipe.id} vegan flag disagrees with ingredients`);
  }
  if (recipe.vegetarian && required.some((id) => NOT_VEGETARIAN.has(id))) {
    problems.push(`${recipe.id} vegetarian flag disagrees with ingredients`);
  }
  if (recipe.dairyFree && required.some((id) => DAIRY.has(id))) {
    problems.push(`${recipe.id} dairy-free flag disagrees with ingredients`);
  }
}

for (const id of PRESET_IDS) {
  if (!INGREDIENT_BY_ID[id]) problems.push(`Preset id missing ${id}`);
}

const owned = new Set(PRESET_IDS);
const rows = RECIPES.map((recipe) => {
  const match = matchRecipe(recipe, owned);
  return { recipe, match };
});

console.log(`Ingredients: ${INGREDIENTS.length}`);
console.log(`Recipes: ${RECIPES.length}`);
console.log("");
for (const { recipe, match } of rows.sort((a, b) => a.match.perPortion - b.match.perPortion)) {
  console.log(
    [
      formatMoney(match.perPortion).padStart(6),
      `${match.minutes}m`.padStart(5),
      match.group.padEnd(6),
      `${match.percent}%`.padStart(4),
      match.missing.map((line) => line.ingredient.name).join(", ") || "—",
      recipe.name,
    ].join("  "),
  );
}

const now = rows.filter((row) => row.match.group === "now").length;
const almost = rows.filter((row) => row.match.group === "almost").length;
const underOne = rows.filter((row) => Math.round(row.match.perPortion * 100) <= 100).length;
const under20 = rows.filter((row) => row.match.minutes <= 20).length;
console.log("");
console.log(`Preset cook-now ${now}, almost ${almost}, under £1 ${underOne}, under 20 min ${under20}`);

if (problems.length) {
  throw new Error(problems.join("\n"));
}
