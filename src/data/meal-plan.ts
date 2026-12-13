// Camp meal plan — transcribed from "وجبات المعسكر.docx".
// Quantities are per-person, split into كبير (adult, ×1.5 baseline) and
// صغير (child, ×1 baseline) exactly as given in the source document.

export type MealUnit = "g" | "ml" | "piece" | "quarter_chicken" | "loaf";

export const UNIT_LABELS: Record<MealUnit, { singular: string; plural: string }> = {
  g:               { singular: "جرام", plural: "جرام" },
  ml:               { singular: "مل", plural: "مل" },
  piece:            { singular: "حبة", plural: "حبة" },
  quarter_chicken:  { singular: "ربع فرخة", plural: "ربع فرخة" },
  loaf:             { singular: "رغيف", plural: "رغيف" },
};

// A per-person ingredient — scales directly with adult/child counts.
export interface PerPersonIngredient {
  kind: "per_person";
  name: string;
  adultQty: number;
  childQty: number;
  unit: MealUnit;
}

// A per-group ingredient — one batch covers `peoplePerBatch` people
// (e.g. "بطيخة لكل 16 شخص"، "بلحة جوز الطيب لكل 53 فرد").
export interface PerGroupIngredient {
  kind: "per_group";
  name: string;
  qtyPerBatch: number;
  peoplePerBatch: number;
  unit: MealUnit;
}

export type Ingredient = PerPersonIngredient | PerGroupIngredient;

export interface MealRecipe {
  id: string;
  name: string;
  ingredients: Ingredient[];
  // Seasoning / items with no quantity given in the source — still needed
  // for the shopping list, just without a computable total.
  extras: string[];
}

const perPerson = (
  name: string,
  adultQty: number,
  childQty: number,
  unit: MealUnit,
): PerPersonIngredient => ({ kind: "per_person", name, adultQty, childQty, unit });

const perGroup = (
  name: string,
  qtyPerBatch: number,
  peoplePerBatch: number,
  unit: MealUnit,
): PerGroupIngredient => ({ kind: "per_group", name, qtyPerBatch, peoplePerBatch, unit });

// ── الفطار — سبريد واحد ثابت (بيض، جبن، فول، سوسيس، بطاطس) ──────────────
export const BREAKFAST: MealRecipe = {
  id: "breakfast",
  name: "فطار متكامل",
  ingredients: [
    perPerson("بيض مسلوق", 2, 1, "piece"),
    perPerson("سوسيس بالخضار", 75, 50, "g"),
    perPerson("جبنة بيضاء", 93.75, 62.5, "g"),
    perPerson("جبنة براميلي", 18.75, 12.5, "g"),
    perPerson("فول", 84.375, 56.25, "g"),
    perPerson("بطاطس محمرة", 234.375, 156.25, "g"),
  ],
  extras: [
    "فلفل أسود", "كمون", "كسبرة", "شطة", "ملح", "زيت",
    "فلفل أخضر", "طماطم", "بصل أبيض",
  ],
};

// ── الغداء — اختار وصفة واحدة لكل يوم غداء ───────────────────────────────
export const LUNCH_OPTIONS: MealRecipe[] = [
  {
    id: "lunch-koshari",
    name: "كشري",
    ingredients: [
      perPerson("مكرونة مرمرية", 150, 100, "g"),
      perPerson("مكرونة سباجتي", 37.5, 25, "g"),
      perPerson("أرز", 56.25, 37.5, "g"),
      perPerson("شعرية", 37.5, 25, "g"),
      perPerson("عدس بجبة", 18.75, 12.5, "g"),
      perPerson("حمص شام", 18.75, 12.5, "g"),
      // كذا في المستند الأصلي (0.1125 / 0.075 جرام) — يبدو خطأ كتابي في
      // الوحدة (غالبًا المقصود كيلو أو جرام أكبر)، متسيبة زي ما هي هنا.
      perPerson("صلصة", 0.1125, 0.075, "g"),
      perPerson("توم مفروم", 9.375, 6.25, "g"),
    ],
    extras: [
      "خل", "زيت", "فلفل أسود", "كمون", "كسبرة", "شطة",
      "ورق لورا", "حبهان", "فلفل أبيض", "ملح", "طماطم", "بصل أبيض",
    ],
  },
  {
    id: "lunch-bechamel",
    name: "مكرونة بشاميل + فراخ",
    ingredients: [
      perPerson("مكرونة فرن", 150, 100, "g"),
      perPerson("لحمة مفرومة", 112.5, 75, "g"),
      perPerson("لبن", 150, 100, "ml"),
      perPerson("دقيق", 37.5, 25, "g"),
      perPerson("سمنة", 37.5, 25, "g"),
      perPerson("فراخ", 0.25, 0.25, "quarter_chicken"),
      perGroup("بلحة جوز الطيب", 1, 53, "piece"),
    ],
    extras: [
      "بيض", "صلصة", "فلفل أسود", "ملح",
      "بهارات مشكلة (للفراخ)", "كمون (للفراخ)", "شطة (للفراخ)", "خل (للفراخ)",
    ],
  },
];

// ── العشا — سندوتشات، اختار وصفة واحدة لكل يوم عشا ───────────────────────
// "الوجبة الأولى" في المستند نفسه فيها خيارين (برجر / هوت دوج)؛ بنسيب
// نسبة كل واحد فيهم قابلة للتعديل في الحاسبة بدل ما نفرض افتراض ثابت.
export const DINNER_SANDWICH_KINDS = [
  {
    id: "burger",
    name: "سندوتش برجر",
    ingredients: [
      perPerson("عيش كايزر", 1, 1, "loaf"),
      perPerson("قطع برجر مجمدة", 1, 1, "piece"),
    ],
  },
  {
    id: "hotdog",
    name: "سندوتش هوت دوج",
    ingredients: [
      perPerson("عيش فينو", 1, 1, "loaf"),
      perPerson("سوسيس (هوت دوج)", 75, 75, "g"),
    ],
  },
] as const;

export const DINNER_SANDWICH_EXTRAS = ["كاتشب", "زيت"];

export const DINNER_POTATO: MealRecipe = {
  id: "dinner-potato",
  name: "سندوتش بطاطس محمرة",
  ingredients: [
    perPerson("عيش فينو", 1, 1, "loaf"),
    perPerson("بطاطس", 156.25, 156.25, "g"),
  ],
  extras: ["زيت", "ملح", "كاتشب"],
};

// ── سناكس — كل واحد بيتفعّل لوحده بعدد أيام مستقل ────────────────────────
export const SNACKS = {
  watermelon: perGroup("بطيخ", 1, 16, "piece"),
  popcorn: perPerson("فشار", 25, 25, "g"),
  zalabya: [
    perPerson("نشا (زلابية)", 6.25, 6.25, "g"),
    perPerson("دقيق (زلابية)", 25, 25, "g"),
  ] as PerPersonIngredient[],
  candyBar: perPerson("حلاوة (بار)", 1, 1, "piece"),
};

export const SNACK_EXTRAS = {
  popcorn: ["ملح", "زيت"],
  zalabya: ["سكر", "زيت"],
};
