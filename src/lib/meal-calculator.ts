import {
  MEAL_ITEMS,
  UNIT_LABELS,
  type Ingredient,
  type MealUnit,
} from "@/data/meal-plan";

export interface MealPlanInput {
  adults: number;
  kids: number;
  // item id -> how many times it is served to everyone
  servings: Record<string, number>;
}

export const DEFAULT_MEAL_PLAN: MealPlanInput = { adults: 0, kids: 0, servings: {} };

interface Accumulator {
  totals: Map<string, { name: string; unit: MealUnit; qty: number; note?: string }>;
  extras: Set<string>;
}

function key(name: string, unit: MealUnit) {
  return `${name}__${unit}`;
}

function addQty(acc: Accumulator, ing: Ingredient, qty: number) {
  if (qty <= 0) return;
  const k = key(ing.name, ing.unit);
  const note = ing.kind === "per_person" ? ing.note : undefined;
  const existing = acc.totals.get(k);
  if (existing) {
    existing.qty += qty;
    existing.note ??= note;
  } else acc.totals.set(k, { name: ing.name, unit: ing.unit, qty, note });
}

function addIngredient(acc: Accumulator, ing: Ingredient, times: number, adults: number, kids: number) {
  if (times <= 0) return;
  if (ing.kind === "per_person") {
    addQty(acc, ing, (adults * ing.adultQty + kids * ing.childQty) * times);
  } else {
    const people = adults + kids;
    if (people <= 0) return;
    addQty(acc, ing, Math.ceil(people / ing.peoplePerBatch) * ing.qtyPerBatch * times);
  }
}

export interface ShoppingListItem {
  name: string;
  unit: MealUnit;
  qty: number;
  display: string;
  note?: string;
}

export interface ChosenItem {
  id: string;
  name: string;
  times: number;
}

export interface ShoppingList {
  chosen: ChosenItem[];
  items: ShoppingListItem[];
  extras: string[];
  totalPeople: number;
}

export function calculateShoppingList(input: MealPlanInput): ShoppingList {
  const acc: Accumulator = { totals: new Map(), extras: new Set() };
  const { adults, kids } = input;
  const chosen: ChosenItem[] = [];

  for (const item of MEAL_ITEMS) {
    const times = input.servings[item.id] ?? 0;
    if (times <= 0) continue;
    chosen.push({ id: item.id, name: item.name, times });
    for (const ing of item.ingredients) addIngredient(acc, ing, times, adults, kids);
    for (const extra of item.extras) acc.extras.add(extra);
  }

  const items: ShoppingListItem[] = Array.from(acc.totals.values())
    .map(({ name, unit, qty, note }) => ({ name, unit, qty, display: formatQuantity(unit, qty), note }))
    .sort((a, b) => a.name.localeCompare(b.name, "ar"));

  return {
    chosen,
    items,
    extras: Array.from(acc.extras).sort((a, b) => a.localeCompare(b, "ar")),
    totalPeople: adults + kids,
  };
}

// ── Presentation ─────────────────────────────────────────────────────────

// Source precision: drop float noise only, never round the value.
const exact = (n: number) => parseFloat(n.toPrecision(12));

function amount(unit: MealUnit, qty: number): string {
  if (unit === "g") return `${exact(qty)} جرام`;
  if (unit === "ml") return `${exact(qty)} مل`;
  return `${exact(qty)} ${UNIT_LABELS[unit].plural}`;
}

// Plain-words rule for one ingredient, shown in the per-item disclosure.
export function describeIngredient(ing: Ingredient): string {
  if (ing.kind === "per_group") {
    return `${amount(ing.unit, ing.qtyPerBatch)} لكل ${ing.peoplePerBatch} فرد`;
  }
  if (ing.unit === "quarter_chicken" && ing.adultQty === ing.childQty && ing.adultQty === 0.25) {
    return "ربع فرخة لكل 4 أفراد";
  }
  if (ing.adultQty === ing.childQty) return `${amount(ing.unit, ing.adultQty)} للفرد`;
  return `${amount(ing.unit, ing.adultQty)} للكبير، ${amount(ing.unit, ing.childQty)} للصغير`;
}

const DISCRETE_UNITS: MealUnit[] = ["piece", "loaf"];

export function formatQuantity(unit: MealUnit, qty: number): string {
  if (unit === "g") {
    return qty >= 1000
      ? `${round(qty / 1000, 2)} كجم`
      : `${round(qty, qty < 10 ? 4 : 0)} جرام`;
  }
  if (unit === "ml") {
    return qty >= 1000
      ? `${round(qty / 1000, 2)} لتر`
      : `${round(qty, 0)} مل`;
  }
  if (unit === "quarter_chicken") {
    const quarters = Math.ceil(qty);
    const whole = Math.ceil(quarters / 4);
    return `${quarters} ${UNIT_LABELS.quarter_chicken.singular} (≈ ${whole} فرخة كاملة)`;
  }
  if (DISCRETE_UNITS.includes(unit)) {
    const whole = Math.ceil(qty);
    return `${whole} ${whole === 1 ? UNIT_LABELS[unit].singular : UNIT_LABELS[unit].plural}`;
  }
  return `${round(qty, 2)} ${UNIT_LABELS[unit].plural}`;
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function shoppingListToText(list: ShoppingList, planLabel: string): string {
  const lines: string[] = [];
  lines.push(`🛒 قائمة تسوق المعسكر — ${planLabel}`);
  lines.push(`👥 إجمالي الأفراد: ${list.totalPeople}`);
  lines.push("");
  lines.push("الأكلات المختارة:");
  for (const c of list.chosen) lines.push(`- ${c.name}: ${c.times} ${c.times === 1 ? "مرة" : "مرات"}`);
  lines.push("");
  lines.push("المكونات:");
  for (const item of list.items) lines.push(`- ${item.name}: ${item.display}${item.note ? " (⚠ قيمة مشكوك فيها)" : ""}`);
  if (list.extras.length > 0) {
    lines.push("");
    lines.push("محتاجين كمان (بدون كمية محددة بالوصفة):");
    for (const extra of list.extras) lines.push(`- ${extra}`);
  }
  return lines.join("\n");
}
