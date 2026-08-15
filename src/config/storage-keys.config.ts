// LocalStorage key constants — centralized to avoid key collisions
// Fixes Issue #14 (localStorage keys scattered)

export const STORAGE_KEYS = {
  scrollPosition: "campsdb_scroll_pos",
  carouselStates: "campsdb_carousel_states",
  mealPlan: "campsdb_meal_plan",
} as const;
