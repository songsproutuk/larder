import { DEFAULT_STORE_ID, SUPERMARKETS } from "@/config/stores";
import { INGREDIENT_BY_ID } from "@/data/ingredients";
import { RECIPE_BY_ID } from "@/data/recipes";
import {
  DAYS,
  SLOTS,
  type CustomItem,
  type Plan,
  type PlanEntry,
  type PlanKey,
} from "@/data/types";

export const STORAGE_KEY = "larder.v2";

export type PersistedState = {
  version: 2;
  ownedIds: string[];
  customItems: CustomItem[];
  plan: Plan;
  checkedIds: string[];
  waitlistEmail: string;
  welcomeDismissed: boolean;
  storeId: string;
};

const DAY_IDS = new Set<string>(DAYS.map((day) => day.id));
const SLOT_IDS = new Set<string>(SLOTS.map((slot) => slot.id));

export function freshState(): PersistedState {
  return {
    version: 2,
    ownedIds: [],
    customItems: [],
    plan: {},
    checkedIds: [],
    waitlistEmail: "",
    welcomeDismissed: false,
    storeId: DEFAULT_STORE_ID,
  };
}

function isPlanKey(value: string): value is PlanKey {
  const [day, slot] = value.split(":");
  return Boolean(day && slot && DAY_IDS.has(day) && SLOT_IDS.has(slot));
}

function cleanPlan(value: unknown): Plan {
  if (!value || typeof value !== "object") return {};
  const plan: Plan = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!isPlanKey(key) || !entry || typeof entry !== "object") continue;
    const candidate = entry as Partial<PlanEntry>;
    if (typeof candidate.recipeId !== "string" || !RECIPE_BY_ID[candidate.recipeId]) continue;
    const servings = Number(candidate.servings);
    if (!Number.isFinite(servings)) continue;
    plan[key] = {
      recipeId: candidate.recipeId,
      servings: Math.min(12, Math.max(1, Math.round(servings))),
    };
  }
  return plan;
}

export function sanitise(value: unknown): PersistedState {
  const base = freshState();
  if (!value || typeof value !== "object") return base;
  const raw = value as Partial<PersistedState>;
  const ownedIds = Array.isArray(raw.ownedIds)
    ? [...new Set(raw.ownedIds.filter((id) => typeof id === "string" && INGREDIENT_BY_ID[id]))]
    : base.ownedIds;
  const customItems = Array.isArray(raw.customItems)
    ? raw.customItems.filter(
        (item): item is CustomItem =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as CustomItem).id === "string" &&
          typeof (item as CustomItem).name === "string" &&
          (item as CustomItem).name.trim().length > 0,
      )
    : [];
  return {
    version: 2,
    ownedIds,
    customItems: customItems.slice(0, 40),
    plan: cleanPlan(raw.plan),
    checkedIds: Array.isArray(raw.checkedIds)
      ? raw.checkedIds.filter((id): id is string => typeof id === "string")
      : [],
    waitlistEmail: typeof raw.waitlistEmail === "string" ? raw.waitlistEmail : "",
    welcomeDismissed: Boolean(raw.welcomeDismissed),
    storeId: SUPERMARKETS.some((store) => store.id === raw.storeId)
      ? (raw.storeId as string)
      : DEFAULT_STORE_ID,
  };
}

export function readState(): { state: PersistedState; storageOk: boolean; hadSave: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: freshState(), storageOk: true, hadSave: false };
    return { state: sanitise(JSON.parse(raw)), storageOk: true, hadSave: true };
  } catch {
    return { state: freshState(), storageOk: false, hadSave: false };
  }
}

export function writeState(state: PersistedState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
