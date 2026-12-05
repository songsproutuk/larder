import { useState } from "react";
import { RECIPE_BY_ID } from "@/data/recipes";
import { DAYS, SLOTS, todayDayId, type DayId, type SlotId } from "@/data/types";
import { formatMoney } from "@/lib/format";
import { matchRecipe } from "@/lib/library";
import { useLarder } from "@/state/LarderContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function defaultSlot(meals: string[]): SlotId {
  const hour = new Date().getHours();
  const preferred: SlotId = hour < 11 ? "breakfast" : hour < 15 ? "lunch" : "dinner";
  if (meals.includes(preferred)) return preferred;
  if (meals.includes("dinner")) return "dinner";
  if (meals.includes("lunch")) return "lunch";
  return "breakfast";
}

export function AddToPlanDialog({
  recipeId,
  servings,
  open,
  onOpenChange,
}: {
  recipeId: string | null;
  servings: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const recipe = recipeId ? RECIPE_BY_ID[recipeId] : undefined;
  return (
    <Dialog open={open && Boolean(recipe)} onOpenChange={onOpenChange}>
      {recipe && open ? (
        <PlanForm
          key={`${recipe.id}-${servings}`}
          recipeId={recipe.id}
          servings={servings}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Dialog>
  );
}

function PlanForm({
  recipeId,
  servings,
  onOpenChange,
}: {
  recipeId: string;
  servings: number;
  onOpenChange: (open: boolean) => void;
}) {
  const { plan, setMeal, owned, notify } = useLarder();
  const recipe = RECIPE_BY_ID[recipeId];
  const [day, setDay] = useState<DayId>(todayDayId());
  const [slot, setSlot] = useState<SlotId>(recipe ? defaultSlot(recipe.meals) : "dinner");
  const [portions, setPortions] = useState(servings);

  if (!recipe) return null;

  const existing = plan[`${day}:${slot}`];
  const existingRecipe = existing ? RECIPE_BY_ID[existing.recipeId] : undefined;
  const match = matchRecipe(recipe, owned, portions);

  return (
    <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Add to the week</DialogTitle>
          <DialogDescription>
            {recipe.name} · {formatMoney(match.perPortion)} a portion
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Day</legend>
            <div className="grid grid-cols-7 gap-1">
              {DAYS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={day === item.id}
                  onClick={() => setDay(item.id)}
                  className={`min-h-11 rounded-lg text-xs font-medium ${
                    day === item.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {item.short}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Meal</legend>
            <div className="grid grid-cols-3 gap-2">
              {SLOTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={slot === item.id}
                  onClick={() => setSlot(item.id)}
                  className={`min-h-11 rounded-lg text-sm font-medium ${
                    slot === item.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium">Servings</span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                onClick={() => setPortions((value) => Math.max(1, value - 1))}
                aria-label="Fewer servings"
              >
                −
              </Button>
              <span className="w-8 text-center text-base font-semibold tabular-nums">
                {portions}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-11"
                onClick={() => setPortions((value) => Math.min(12, value + 1))}
                aria-label="More servings"
              >
                +
              </Button>
            </div>
          </div>
          {existingRecipe && existingRecipe.id !== recipe.id ? (
            <p className="rounded-lg bg-tomato-soft px-3 py-2 text-sm text-tomato">
              This replaces {existingRecipe.name}.
            </p>
          ) : null}
        </div>
        <DialogFooter className="sm:justify-between">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            className="h-11"
            onClick={() => {
              setMeal(day, slot, { recipeId: recipe.id, servings: portions });
              const dayLabel = DAYS.find((item) => item.id === day)?.label ?? "that day";
              notify(`${recipe.name} added to ${dayLabel}`);
              onOpenChange(false);
            }}
          >
            Add to {DAYS.find((item) => item.id === day)?.short}
          </Button>
        </DialogFooter>
      </DialogContent>
  );
}
