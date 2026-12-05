export type MealKind = "breakfast" | "lunch" | "dinner";

export type RecipeIngredient = {
  ingredientId: string;
  amount: number;
  optional?: boolean;
};

export type Recipe = {
  id: string;
  name: string;
  blurb: string;
  meals: MealKind[];
  batch: boolean;
  prepMins: number;
  cookMins: number;
  servings: number;
  vegetarian: boolean;
  vegan: boolean;
  dairyFree: boolean;
  ingredients: RecipeIngredient[];
  steps: string[];
  tip?: string;
};

export const DAYS = [
  { id: "mon", label: "Monday", short: "Mon" },
  { id: "tue", label: "Tuesday", short: "Tue" },
  { id: "wed", label: "Wednesday", short: "Wed" },
  { id: "thu", label: "Thursday", short: "Thu" },
  { id: "fri", label: "Friday", short: "Fri" },
  { id: "sat", label: "Saturday", short: "Sat" },
  { id: "sun", label: "Sunday", short: "Sun" },
] as const;

export const SLOTS = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
] as const;

export type DayId = (typeof DAYS)[number]["id"];
export type SlotId = (typeof SLOTS)[number]["id"];
export type PlanKey = `${DayId}:${SlotId}`;

export type PlanEntry = {
  recipeId: string;
  servings: number;
};

export type Plan = Partial<Record<PlanKey, PlanEntry>>;

export type CustomItem = {
  id: string;
  name: string;
};

export function planKey(day: DayId, slot: SlotId): PlanKey {
  return `${day}:${slot}`;
}

export function todayDayId(date = new Date()): DayId {
  const index = date.getDay();
  const order: DayId[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  return order[index] ?? "mon";
}
