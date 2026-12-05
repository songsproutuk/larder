import { navigate } from "@/lib/route";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Tick what’s in the cupboard",
    body: "The cupboard starts empty. Tap the staples you already have — tinned tomatoes, cheddar, mince — or add a typical set in one go. Salt and pepper are assumed.",
    mark: "bg-[var(--leaf)]",
    emoji: "🥕",
  },
  {
    title: "Find a meal",
    body: "Cook now means you have every ingredient. Missing 1–2 means a small shop. Filters cover vegetarian, vegan, dairy-free, under £1 and under 20 minutes.",
    mark: "bg-[var(--tomato)]",
    emoji: "🍝",
  },
  {
    title: "Add it to the week",
    body: "Open a recipe and add it to a day. Change the servings if you’re feeding more than the recipe assumes. The week shows what the food costs, and what you still have to buy.",
    mark: "bg-[var(--sun)] text-[var(--sun-ink)]",
    emoji: "📅",
  },
  {
    title: "Search your supermarket",
    body: "Open Shop. Choose Tesco, Sainsbury’s, M&S, Waitrose, Aldi, Lidl, Asda, Morrisons, Co-op, Iceland or Ocado. Each missing ingredient has a button that opens that shop’s own search in a new tab. Larder remembers the shop. You can also look up any staple even when the weekly list is empty.",
    mark: "bg-[var(--plum)]",
    emoji: "🛒",
  },
];

export function HowItWorks() {
  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-primary uppercase">A quick tour</p>
      <h1 className="mt-1 font-serif text-3xl tracking-tight sm:text-4xl">How it works</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Larder starts from the food you already have, then points you at the supermarket only for
        the gaps.
      </p>
      <ol className="mt-6 space-y-3">
        {STEPS.map((step) => (
          <li key={step.title} className="flex gap-3 rounded-3xl border border-transparent bg-card p-4">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold text-white ${step.mark}`}
              aria-hidden
            >
              {step.emoji}
            </span>
            <div>
              <h2 className="font-serif text-xl leading-snug">{step.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted-foreground">
        Aldi’s button searches their in-store prices, not a delivery shop. Lidl’s website search
        is thin, and the Shop page says so. Prices in Larder are estimates, not the shelf price.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button type="button" className="h-11" onClick={() => navigate("/shop")}>
          Go to Shop
        </Button>
        <Button type="button" variant="outline" className="h-11" onClick={() => navigate("/")}>
          See meals
        </Button>
      </div>
    </div>
  );
}
