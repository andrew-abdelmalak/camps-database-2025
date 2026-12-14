import { describe, expect, it } from "vitest";
import { MEAL_ITEMS } from "@/data/meal-plan";
import { DEFAULT_MEAL_PLAN, calculateShoppingList, shoppingListToText } from "@/lib/meal-calculator";

const plan = (servings: Record<string, number>, adults = 10, kids = 5) => ({ adults, kids, servings });
const find = (l: ReturnType<typeof calculateShoppingList>, name: string) => l.items.find((i) => i.name === name);

describe("calculateShoppingList", () => {
  it("is empty by default", () => {
    const l = calculateShoppingList(DEFAULT_MEAL_PLAN);
    expect(l.items).toEqual([]);
    expect(l.chosen).toEqual([]);
  });

  it("scales per-person items by adults, kids and times served", () => {
    const l = calculateShoppingList(plan({ breakfast: 2 }));
    expect(find(l, "بيض مسلوق")?.qty).toBe((10 * 2 + 5 * 1) * 2);
  });

  it("treats burger and hot dog as independent items for everyone", () => {
    const l = calculateShoppingList(plan({ burger: 1, hotdog: 2 }));
    expect(find(l, "قطع برجر مجمدة")?.qty).toBe(15);
    expect(find(l, "سوسيس (هوت دوج)")?.qty).toBe(15 * 75 * 2);
  });

  it("rounds per-group items up per batch", () => {
    expect(find(calculateShoppingList(plan({ watermelon: 1 })), "بطيخ")?.qty).toBe(1);
    expect(find(calculateShoppingList(plan({ watermelon: 1 }, 17, 0)), "بطيخ")?.qty).toBe(2);
  });

  it("merges shared ingredients across items", () => {
    const l = calculateShoppingList(plan({ hotdog: 1, "potato-sandwich": 1 }));
    expect(find(l, "عيش فينو")?.qty).toBe(30);
  });

  it("keeps the koshari salsa value as in the source and flags it", () => {
    const salsa = find(calculateShoppingList(plan({ koshari: 1 }, 1, 0)), "صلصة");
    expect(salsa?.qty).toBeCloseTo(0.1125);
    expect(salsa?.note).toBeTruthy();
  });

  it("lists chosen items first in the copy text", () => {
    const t = shoppingListToText(calculateShoppingList(plan({ burger: 2 })), "15 فرد");
    expect(t.indexOf("الأكلات المختارة")).toBeLessThan(t.indexOf("المكونات"));
    expect(t).toContain("سندوتش برجر: 2 مرات");
  });
});

describe("item order", () => {
  it("is sorted by time of day eaten and the summary follows it", () => {
    expect(MEAL_ITEMS.map((i) => i.id)).toEqual([
      "breakfast", "koshari", "bechamel", "burger", "hotdog", "potato-sandwich",
      "watermelon", "popcorn", "zalabya", "candy-bar",
    ]);
    const all = Object.fromEntries(MEAL_ITEMS.map((i) => [i.id, 1]));
    expect(calculateShoppingList({ adults: 1, kids: 0, servings: all }).chosen.map((c) => c.id)).toEqual(
      MEAL_ITEMS.map((i) => i.id),
    );
  });
});
