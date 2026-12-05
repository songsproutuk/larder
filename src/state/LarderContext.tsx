import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { findStaple, normalise } from "@/data/ingredients";
import { PRESET_IDS } from "@/data/preset";
import type { CustomItem, DayId, PlanEntry, SlotId } from "@/data/types";
import { planKey } from "@/data/types";
import {
  readState,
  writeState,
  type PersistedState,
} from "@/lib/storage";

type Action =
  | { type: "toggle"; id: string }
  | { type: "own"; id: string }
  | { type: "add-custom"; item: CustomItem }
  | { type: "remove-custom"; id: string }
  | { type: "preset" }
  | { type: "clear-cupboard" }
  | { type: "dismiss-welcome" }
  | { type: "set-meal"; day: DayId; slot: SlotId; entry: PlanEntry | null }
  | { type: "clear-week" }
  | { type: "toggle-check"; id: string }
  | { type: "set-email"; email: string }
  | { type: "set-store"; id: string };

function reducer(state: PersistedState, action: Action): PersistedState {
  switch (action.type) {
    case "toggle":
      return {
        ...state,
        ownedIds: state.ownedIds.includes(action.id)
          ? state.ownedIds.filter((id) => id !== action.id)
          : [...state.ownedIds, action.id],
      };
    case "own":
      return state.ownedIds.includes(action.id)
        ? state
        : { ...state, ownedIds: [...state.ownedIds, action.id] };
    case "add-custom":
      return { ...state, customItems: [...state.customItems, action.item] };
    case "remove-custom":
      return {
        ...state,
        customItems: state.customItems.filter((item) => item.id !== action.id),
      };
    case "preset":
      return { ...state, ownedIds: [...PRESET_IDS], welcomeDismissed: true };
    case "clear-cupboard":
      return {
        ...state,
        ownedIds: [],
        customItems: [],
        welcomeDismissed: true,
      };
    case "dismiss-welcome":
      return { ...state, welcomeDismissed: true };
    case "set-meal": {
      const key = planKey(action.day, action.slot);
      const plan = { ...state.plan };
      if (action.entry) plan[key] = action.entry;
      else delete plan[key];
      return { ...state, plan };
    }
    case "clear-week":
      return { ...state, plan: {}, checkedIds: [] };
    case "toggle-check":
      return {
        ...state,
        checkedIds: state.checkedIds.includes(action.id)
          ? state.checkedIds.filter((id) => id !== action.id)
          : [...state.checkedIds, action.id],
      };
    case "set-email":
      return { ...state, waitlistEmail: action.email };
    case "set-store":
      return { ...state, storeId: action.id };
    default:
      return state;
  }
}

type AddResult = "empty" | "staple" | "custom" | "duplicate";

type LarderValue = {
  ownedIds: string[];
  owned: Set<string>;
  customItems: CustomItem[];
  plan: PersistedState["plan"];
  checkedIds: Set<string>;
  welcomeDismissed: boolean;
  waitlistEmail: string;
  storeId: string;
  storageOk: boolean;
  toast: string | null;
  notify: (message: string) => void;
  toggleOwned: (id: string) => void;
  addByName: (name: string) => AddResult;
  removeCustom: (id: string) => void;
  loadPreset: () => void;
  clearCupboard: () => void;
  dismissWelcome: () => void;
  setMeal: (day: DayId, slot: SlotId, entry: PlanEntry | null) => void;
  clearWeek: () => void;
  toggleChecked: (id: string) => void;
  setWaitlistEmail: (email: string) => void;
  setStore: (id: string) => void;
};

const LarderContext = createContext<LarderValue | null>(null);

export function LarderProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => readState(), []);
  const [state, dispatch] = useReducer(reducer, initial.state);
  const [storageOk, setStorageOk] = useState(initial.storageOk);
  const [toast, setToast] = useState<string | null>(null);
  const stateRef = useRef(initial.state);

  useEffect(() => {
    if (!writeState(stateRef.current)) setStorageOk(false);
  }, []);

  const apply = (action: Action) => {
    const next = reducer(stateRef.current, action);
    stateRef.current = next;
    if (!writeState(next)) setStorageOk(false);
    dispatch(action);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const owned = useMemo(() => new Set(state.ownedIds), [state.ownedIds]);
  const checkedIds = useMemo(() => new Set(state.checkedIds), [state.checkedIds]);

  const value = useMemo<LarderValue>(
    () => ({
      ownedIds: state.ownedIds,
      owned,
      customItems: state.customItems,
      plan: state.plan,
      checkedIds,
      welcomeDismissed: state.welcomeDismissed,
      waitlistEmail: state.waitlistEmail,
      storeId: state.storeId,
      storageOk,
      toast,
      notify: (message) => setToast(message),
      toggleOwned: (id) => apply({ type: "toggle", id }),
      addByName: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return "empty";
        const staple = findStaple(trimmed);
        if (staple) {
          apply({ type: "own", id: staple.id });
          setToast(`${staple.name} is in the cupboard`);
          return "staple";
        }
        const exists = state.customItems.some(
          (item) => normalise(item.name) === normalise(trimmed),
        );
        if (exists) return "duplicate";
        const slug = normalise(trimmed).replace(/\s+/g, "-").slice(0, 32) || "item";
        apply({
          type: "add-custom",
          item: {
            id: `custom-${slug}-${Math.random().toString(36).slice(2, 6)}`,
            name: trimmed,
          },
        });
        setToast("Added to your cupboard. Custom bits aren’t used for matching.");
        return "custom";
      },
      removeCustom: (id) => apply({ type: "remove-custom", id }),
      loadPreset: () => {
        apply({ type: "preset" });
        setToast("Student cupboard loaded");
      },
      clearCupboard: () => apply({ type: "clear-cupboard" }),
      dismissWelcome: () => apply({ type: "dismiss-welcome" }),
      setMeal: (day, slot, entry) => apply({ type: "set-meal", day, slot, entry }),
      clearWeek: () => apply({ type: "clear-week" }),
      toggleChecked: (id) => apply({ type: "toggle-check", id }),
      setWaitlistEmail: (email) => apply({ type: "set-email", email }),
      setStore: (id) => apply({ type: "set-store", id }),
    }),
    [checkedIds, owned, state, storageOk, toast],
  );

  return <LarderContext.Provider value={value}>{children}</LarderContext.Provider>;
}

export function useLarder(): LarderValue {
  const value = useContext(LarderContext);
  if (!value) throw new Error("useLarder must be used within LarderProvider");
  return value;
}
