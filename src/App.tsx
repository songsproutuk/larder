import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CircleHelp, CookingPot, Refrigerator, ShoppingBasket } from "lucide-react";
import { formatMoney } from "@/lib/format";
import { allMatches, summarisePlan } from "@/lib/library";
import { navigate, parsePath, readPathname, type Route } from "@/lib/route";
import { AppLink } from "@/components/AppLink";
import { useLarder, LarderProvider } from "@/state/LarderContext";
import { CupboardView } from "@/components/CupboardView";
import { MealsView } from "@/components/MealsView";
import { PlanView } from "@/components/PlanView";
import { RecipeView } from "@/components/RecipeView";
import { ShopView } from "@/components/ShopView";
import { HowItWorks } from "@/components/HowItWorks";
import { Wordmark } from "@/components/Wordmark";

const TABS = [
  { id: "cupboard", href: "/cupboard", label: "Cupboard", icon: Refrigerator },
  { id: "meals", href: "/", label: "Meals", icon: CookingPot },
  { id: "plan", href: "/plan", label: "Plan", icon: CalendarDays },
  { id: "shop", href: "/shop", label: "Shop", icon: ShoppingBasket },
] as const;

function useRoute(): Route {
  const [path, setPath] = useState(() => readPathname());
  useEffect(() => {
    const onPop = () => setPath(readPathname());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return parsePath(path);
}

function Shell() {
  const route = useRoute();
  const { owned, plan, toast, storageOk } = useLarder();
  const summary = useMemo(() => summarisePlan(plan, owned), [plan, owned]);
  const ready = useMemo(
    () => allMatches(owned).filter((match) => match.group === "now").length,
    [owned],
  );
  const active = route.name === "recipe" ? "meals" : route.name;
  const routeKey = route.name === "recipe" ? `recipe:${route.id}` : route.name;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [routeKey]);

  useEffect(() => {
    const titles: Record<string, string> = {
      cupboard: "Cupboard",
      meals: "Meals",
      plan: "Week",
      shop: "Shopping list",
      recipe: "Recipe",
      help: "How it works",
    };
    document.title = `${titles[route.name] ?? "Larder"} · Larder`;
  }, [route.name]);

  return (
    <div className="min-h-svh">
      <header className="site-header sticky top-0 z-30">
        <div className="relative mx-auto flex min-h-[4.75rem] max-w-6xl items-center justify-center px-4 py-4 sm:min-h-[5.25rem] sm:py-5">
          <div className="absolute left-3 flex max-w-[28%] items-center gap-1.5 sm:left-4 sm:max-w-none sm:gap-2">
            {ready > 0 ? (
              <button
                type="button"
                onClick={() => navigate("/")}
                className="min-h-9 truncate rounded-full bg-[var(--tomato)] px-2.5 text-xs font-semibold text-white sm:min-h-10 sm:px-3 sm:text-sm"
              >
                {ready} ready
              </button>
            ) : null}
            {summary.meals > 0 ? (
              <button
                type="button"
                onClick={() => navigate("/plan")}
                className="hidden min-h-10 rounded-full bg-[var(--sun)] px-3 text-sm font-semibold text-[var(--sun-ink)] sm:inline"
              >
                <span className="tabular-nums">{formatMoney(summary.foodCost)}</span>
                <span> this week</span>
              </button>
            ) : null}
          </div>
          <button type="button" onClick={() => navigate("/")} aria-label="Larder home" className="block">
            <Wordmark className="h-11 w-auto sm:h-12" />
          </button>
          <AppLink
            href="/how-it-works"
            aria-label="How it works"
            aria-current={route.name === "help" ? "page" : undefined}
            className={`absolute right-3 grid size-10 place-items-center rounded-full text-lg font-bold sm:right-4 ${
              route.name === "help"
                ? "bg-[var(--plum)] text-white"
                : "bg-[var(--plum-soft)] text-[var(--plum)]"
            }`}
          >
            <CircleHelp className="size-5" aria-hidden />
          </AppLink>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-4 pb-3 md:flex" aria-label="Primary">
          {TABS.map((tab) => (
            <AppLink
              key={tab.id}
              href={tab.href}
              aria-current={active === tab.id ? "page" : undefined}
              className={`nav-${tab.id} inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm ${
                active === tab.id ? "" : "text-[var(--foreground)]"
              }`}
            >
              <tab.icon className="size-4" />
              {tab.label}
            </AppLink>
          ))}
        </nav>
        <div className="header-stripe" />
      </header>

      {!storageOk ? (
        <p className="mx-auto max-w-6xl px-4 pt-3 text-sm text-tomato">
          This browser won’t keep changes, so the cupboard lives only until you close the tab.
        </p>
      ) : null}

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-28 md:pb-16">
        {route.name === "cupboard" ? <CupboardView /> : null}
        {route.name === "meals" ? <MealsView /> : null}
        {route.name === "recipe" ? <RecipeView key={route.id} id={route.id} /> : null}
        {route.name === "plan" ? <PlanView /> : null}
        {route.name === "shop" ? <ShopView /> : null}
        {route.name === "help" ? <HowItWorks /> : null}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
        aria-label="Primary"
      >
        <div className="grid grid-cols-4">
          {TABS.map((tab) => (
            <AppLink
              key={tab.id}
              href={tab.href}
              aria-current={active === tab.id ? "page" : undefined}
              className={`nav-${tab.id} flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                active === tab.id ? "" : "text-muted-foreground"
              }`}
            >
              <tab.icon className="size-5" />
              {tab.label}
            </AppLink>
          ))}
        </div>
      </nav>

      {toast ? (
        <div
          role="status"
          className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <LarderProvider>
      <Shell />
    </LarderProvider>
  );
}
