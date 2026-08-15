import {
  BREAKFAST,
  LUNCH_OPTIONS,
  DINNER_SANDWICH_KINDS,
  DINNER_SANDWICH_EXTRAS,
  DINNER_POTATO,
  SNACKS,
  SNACK_EXTRAS,
  UNIT_LABELS,
  type Ingredient,
  type MealUnit,
} from "@/data/meals.config";

export interface MealPlanInput {
  adults: number;
  kids: number;
  breakfastDays: number;
  lunchKoshariDays: number;
  lunchBechamelDays: number;
  dinnerSandwichDays: number;
  dinnerSandwichBurgerCount: number; // out of (adults+kids), rest get hot dog
  dinnerPotatoDays: number;
  snackWatermelonDays: number;
  snackPopcornDays: number;
  snackZalabyaDays: number;
  snackCandyBarDays: number;
}

export const DEFAULT_MEAL_PLAN: MealPlanInput = {
  adults: 0,
  kids: 0,
  breakfastDays: 0,
  lunchKoshariDays: 0,
  lunchBechamelDays: 0,
  dinnerSandwichDays: 0,
  dinnerSandwichBurgerCount: 0,
  dinnerPotatoDays: 0,
  snackWatermelonDays: 0,
  snackPopcornDays: 0,
  snackZalabyaDays: 0,
  snackCandyBarDays: 0,
};

interface Accumulator {
  totals: Map<string, { name: string; unit: MealUnit; qty: number }>;
  extras: Set<string>;
}

function key(name: string, unit: MealUnit) {
  return `${name}__${unit}`;
}

function addQty(acc: Accumulator, name: string, unit: MealUnit, qty: number) {
  if (qty <= 0) return;
  const k = key(name, unit);
  const existing = acc.totals.get(k);
  if (existing) existing.qty += qty;
  else acc.totals.set(k, { name, unit, qty });
}

// Adds a per_person/per_group ingredient scaled by `days` and a given
// adult/kid headcount for that meal.
function addIngredient(acc: Accumulator, ingredient: Ingredient, days: number, adults: number, kids: number) {
  if (days <= 0) return;
  if (ingredient.kind === "per_person") {
    const perOccurrence = adults * ingredient.adultQty + kids * ingredient.childQty;
    addQty(acc, ingredient.name, ingredient.unit, perOccurrence * days);
  } else {
    const people = adults + kids;
    if (people <= 0) return;
    const batches = Math.ceil(people / ingredient.peoplePerBatch);
    addQty(acc, ingredient.name, ingredient.unit, batches * ingredient.qtyPerBatch * days);
  }
}

function addExtras(acc: Accumulator, extras: string[], days: number) {
  if (days <= 0) return;
  for (const extra of extras) acc.extras.add(extra);
}

export interface ShoppingListItem {
  name: string;
  unit: MealUnit;
  qty: number;
  display: string;
}

export interface ShoppingList {
  items: ShoppingListItem[];
  extras: string[];
  totalPeople: number;
}

export function calculateShoppingList(input: MealPlanInput): ShoppingList {
  const acc: Accumulator = { totals: new Map(), extras: new Set() };
  const { adults, kids } = input;

  // فطار
  for (const ing of BREAKFAST.ingredients) addIngredient(acc, ing, input.breakfastDays, adults, kids);
  addExtras(acc, BREAKFAST.extras, input.breakfastDays);

  // غداء
  const koshari = LUNCH_OPTIONS.find((o) => o.id === "lunch-koshari")!;
  const bechamel = LUNCH_OPTIONS.find((o) => o.id === "lunch-bechamel")!;
  for (const ing of koshari.ingredients) addIngredient(acc, ing, input.lunchKoshariDays, adults, kids);
  addExtras(acc, koshari.extras, input.lunchKoshariDays);
  for (const ing of bechamel.ingredients) addIngredient(acc, ing, input.lunchBechamelDays, adults, kids);
  addExtras(acc, bechamel.extras, input.lunchBechamelDays);

  // عشا — سندوتشات (برجر / هوت دوج بنسبة قابلة للتعديل)
  const totalPeople = adults + kids;
  const burgerCount = Math.min(Math.max(input.dinnerSandwichBurgerCount, 0), totalPeople);
  const hotdogCount = totalPeople - burgerCount;
  const burger = DINNER_SANDWICH_KINDS.find((k) => k.id === "burger")!;
  const hotdog = DINNER_SANDWICH_KINDS.find((k) => k.id === "hotdog")!;
  for (const ing of burger.ingredients) addIngredient(acc, ing, input.dinnerSandwichDays, burgerCount, 0);
  for (const ing of hotdog.ingredients) addIngredient(acc, ing, input.dinnerSandwichDays, hotdogCount, 0);
  addExtras(acc, DINNER_SANDWICH_EXTRAS, input.dinnerSandwichDays);

  for (const ing of DINNER_POTATO.ingredients) addIngredient(acc, ing, input.dinnerPotatoDays, adults, kids);
  addExtras(acc, DINNER_POTATO.extras, input.dinnerPotatoDays);

  // سناكس
  addIngredient(acc, SNACKS.watermelon, input.snackWatermelonDays, adults, kids);
  addIngredient(acc, SNACKS.popcorn, input.snackPopcornDays, adults, kids);
  addExtras(acc, SNACK_EXTRAS.popcorn, input.snackPopcornDays);
  for (const ing of SNACKS.zalabya) addIngredient(acc, ing, input.snackZalabyaDays, adults, kids);
  addExtras(acc, SNACK_EXTRAS.zalabya, input.snackZalabyaDays);
  addIngredient(acc, SNACKS.candyBar, input.snackCandyBarDays, adults, kids);

  const items: ShoppingListItem[] = Array.from(acc.totals.values())
    .map(({ name, unit, qty }) => ({ name, unit, qty, display: formatQuantity(unit, qty) }))
    .sort((a, b) => a.name.localeCompare(b.name, "ar"));

  return {
    items,
    extras: Array.from(acc.extras).sort((a, b) => a.localeCompare(b, "ar")),
    totalPeople,
  };
}

// ── Presentation ─────────────────────────────────────────────────────────

const DISCRETE_UNITS: MealUnit[] = ["piece", "loaf"];

export function formatQuantity(unit: MealUnit, qty: number): string {
  if (unit === "g") {
    return qty >= 1000
      ? `${round(qty / 1000, 2)} كجم`
      : `${round(qty, 0)} جرام`;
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
  lines.push("المكونات:");
  for (const item of list.items) lines.push(`- ${item.name}: ${item.display}`);
  if (list.extras.length > 0) {
    lines.push("");
    lines.push("محتاجين كمان (بدون كمية محددة بالوصفة):");
    for (const extra of list.extras) lines.push(`- ${extra}`);
  }
  return lines.join("\n");
}
