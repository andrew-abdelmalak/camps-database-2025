// LocalStorage key constants — centralized to avoid key collisions
// Fixes Issue #14 (localStorage keys scattered)

export const STORAGE_KEYS = {
  scrollPosition: "campsdb_scroll_pos",
  carouselStates: "campsdb_carousel_states",
  // v2: servings per item replaced the per-meal day counts; old saved plans are ignored.
  mealPlan: "campsdb_meal_plan_v2",
  mealPlanV1: "campsdb_meal_plan",
} as const;
