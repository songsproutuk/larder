import { useState } from "react";
import { DAYS, SLOTS, todayDayId, type DayId, type SlotId } from "@/data/types";
import { RECIPE_BY_ID } from "@/data/recipes";
import { countLabel, formatMoney } from "@/lib/format";
import { summarisePlan } from "@/lib/library";
import { navigate } from "@/lib/route";
import { useLarder } from "@/state/LarderContext";
import { ProTeaser } from "@/components/Monetization";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function PlanView() {
  const { plan, owned, setMeal, clearWeek } = useLarder();
  const [focus, setFocus] = useState<DayId>(todayDayId());
  const [confirm, setConfirm] = useState(false);
  const summary = summarisePlan(plan, owned);
  const daysToShow = DAYS;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wide text-primary uppercase">This week</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">Meal plan</h1>
        </div>
        {summary.meals > 0 ? (
          <Button type="button" variant="outline" className="h-11" onClick={() => setConfirm(true)}>
            Clear week
          </Button>
        ) : null}
      </div>

      <div className="mt-5 grid gap-3 rounded-3xl border border-border bg-card p-4 sm:grid-cols-3">
        <SummaryStat label="Food cost" value={summary.meals ? formatMoney(summary.foodCost) : "—"} hint="Cupboard plus shop" />
        <SummaryStat
          label="A portion"
          value={summary.portions ? formatMoney(summary.perPortion) : "—"}
          hint={summary.portions ? countLabel(summary.portions, "portion") : "Nothing planned"}
        />
        <SummaryStat
          label="Still to buy"
          value={summary.meals ? formatMoney(summary.shopCost) : "—"}
          hint={
            summary.shopping.length
              ? countLabel(summary.shopping.length, "thing")
              : "Covered, or empty"
          }
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Food cost counts what you use from the cupboard as well as what you buy. Still to buy is
        only the gap.
      </p>

      {summary.meals > 0 ? (
        <Button type="button" className="mt-4 h-11" onClick={() => navigate("/shop")}>
          Shopping list · {formatMoney(summary.shopCost)}
        </Button>
      ) : null}

      <div className="mt-5 flex gap-2 overflow-x-auto md:hidden">
        {DAYS.map((day) => (
          <button
            key={day.id}
            type="button"
            aria-pressed={focus === day.id}
            onClick={() => setFocus(day.id)}
            className={`min-h-11 min-w-14 shrink-0 rounded-full px-3 text-sm ${
              focus === day.id ? "bg-primary text-primary-foreground" : "bg-card ring-1 ring-border"
            }`}
          >
            {day.short}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {daysToShow.map((day) => (
          <section
            key={day.id}
            className={`rounded-3xl border border-border bg-card p-3 ${
              day.id === focus ? "" : "hidden md:block"
            }`}
          >
            <h2 className="px-1 font-serif text-lg">{day.label}</h2>
            <div className="mt-2 space-y-2">
              {SLOTS.map((slot) => {
                const entry = plan[`${day.id}:${slot.id}`];
                const recipe = entry ? RECIPE_BY_ID[entry.recipeId] : undefined;
                return (
                  <SlotCard
                    key={slot.id}
                    day={day.id}
                    slot={slot.id}
                    label={slot.label}
                    recipeName={recipe?.name}
                    servings={entry?.servings ?? 1}
                    onServings={(servings) => {
                      if (!entry) return;
                      setMeal(day.id, slot.id, { ...entry, servings });
                    }}
                    onRemove={() => setMeal(day.id, slot.id, null)}
                    onAdd={() => navigate("/")}
                  />
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {summary.meals === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card px-4 py-8 text-center">
          <p className="font-serif text-2xl">The week is empty</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Open a meal and add it to a day. Breakfast, lunch and dinner each take one dish.
          </p>
          <Button type="button" className="mt-4 h-11" onClick={() => navigate("/")}>
            Browse meals
          </Button>
        </div>
      ) : null}

      <ProTeaser />

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear this week?</DialogTitle>
            <DialogDescription>
              Meals come off the plan and the shopping ticks reset. Your cupboard stays as it is.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setConfirm(false)}>
              Keep the week
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                clearWeek();
                setConfirm(false);
              }}
            >
              Clear week
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-serif text-3xl tracking-tight tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function SlotCard({
  label,
  recipeName,
  servings,
  onServings,
  onRemove,
  onAdd,
}: {
  day: DayId;
  slot: SlotId;
  label: string;
  recipeName?: string;
  servings: number;
  onServings: (servings: number) => void;
  onRemove: () => void;
  onAdd: () => void;
}) {
  if (!recipeName) {
    return (
      <button
        type="button"
        onClick={onAdd}
        className="flex min-h-16 w-full items-center justify-between rounded-2xl border border-dashed border-border px-3 text-left text-sm text-muted-foreground"
      >
        <span>{label}</span>
        <span>Add</span>
      </button>
    );
  }
  return (
    <div className="rounded-2xl bg-secondary px-3 py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium leading-snug">{recipeName}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg bg-card text-lg"
            onClick={() => onServings(Math.max(1, servings - 1))}
            aria-label={`Fewer servings of ${recipeName}`}
          >
            −
          </button>
          <span className="w-8 text-center text-sm tabular-nums">{servings}</span>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg bg-card text-lg"
            onClick={() => onServings(Math.min(12, servings + 1))}
            aria-label={`More servings of ${recipeName}`}
          >
            +
          </button>
        </div>
        <button type="button" className="min-h-9 px-2 text-xs text-muted-foreground" onClick={onRemove}>
          Remove
        </button>
      </div>
    </div>
  );
}
