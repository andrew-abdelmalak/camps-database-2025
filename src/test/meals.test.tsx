import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { MealsPage } from "@/app/routes/meals";
import { STORAGE_KEYS } from "@/config/storage-keys.config";

it("preserves the original plan when opening the new planner", () => {
  const original = JSON.stringify({ adults: 12, days: 3 });
  localStorage.setItem(STORAGE_KEYS.mealPlanV1, original);
  render(<MealsPage />);
  expect(localStorage.getItem(STORAGE_KEYS.mealPlanV1)).toBe(original);
  expect(localStorage.getItem(STORAGE_KEYS.mealPlan)).not.toBeNull();
});
