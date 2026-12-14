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
  // Honest flag shown next to the ingredient when the source value looks wrong.
  note?: string;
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

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: "فطار",
  lunch: "غداء",
  dinner: "عشا",
  snack: "سناك",
};

// One food option the camp can serve. `servings` in the calculator = how many
// times it is served to everyone.
export interface MealItem {
  id: string;
  name: string;
  type: MealType;
  description: string;
  ingredients: Ingredient[];
  // Seasoning / items with no quantity given in the source: still needed for
  // the shopping list, just without a computable total.
  extras: string[];
}

const perPerson = (
  name: string,
  adultQty: number,
  childQty: number,
  unit: MealUnit,
  note?: string,
): PerPersonIngredient => ({ kind: "per_person", name, adultQty, childQty, unit, ...(note ? { note } : {}) });

const perGroup = (
  name: string,
  qtyPerBatch: number,
  peoplePerBatch: number,
  unit: MealUnit,
): PerGroupIngredient => ({ kind: "per_group", name, qtyPerBatch, peoplePerBatch, unit });

export const SOURCE_NOTE = "من مستند وجبات المعسكر";

export const SALSA_NOTE =
  "القيمة في المستند 0.1125 جرام للكبير و0.075 للصغير، وغالبًا خطأ في الوحدة. بنستخدمها زي ما هي من غير تعديل، راجعها قبل الشراء.";

// Listed in the order they are eaten during the day.
export const MEAL_ITEMS: MealItem[] = [
  {
    id: "breakfast",
    name: "فطار متكامل",
    type: "breakfast",
    description: "بيض مسلوق وسوسيس وجبنة وفول وبطاطس محمرة.",
    ingredients: [
      perPerson("بيض مسلوق", 2, 1, "piece"),
      perPerson("سوسيس بالخضار", 75, 50, "g"),
      perPerson("جبنة بيضاء", 93.75, 62.5, "g"),
      perPerson("جبنة براميلي", 18.75, 12.5, "g"),
      perPerson("فول", 84.375, 56.25, "g"),
      perPerson("بطاطس محمرة", 234.375, 156.25, "g"),
    ],
    extras: ["فلفل أسود", "كمون", "كسبرة", "شطة", "ملح", "زيت", "فلفل أخضر", "طماطم", "بصل أبيض"],
  },
  {
    id: "koshari",
    name: "كشري",
    type: "lunch",
    description: "كشري بالمكرونة والأرز والعدس والحمص والصلصة.",
    ingredients: [
      perPerson("مكرونة مرمرية", 150, 100, "g"),
      perPerson("مكرونة سباجتي", 37.5, 25, "g"),
      perPerson("أرز", 56.25, 37.5, "g"),
      perPerson("شعرية", 37.5, 25, "g"),
      perPerson("عدس بجبة", 18.75, 12.5, "g"),
      perPerson("حمص شام", 18.75, 12.5, "g"),
      perPerson("صلصة", 0.1125, 0.075, "g", SALSA_NOTE),
      perPerson("توم مفروم", 9.375, 6.25, "g"),
    ],
    extras: ["خل", "زيت", "فلفل أسود", "كمون", "كسبرة", "شطة", "ورق لورا", "حبهان", "فلفل أبيض", "ملح", "طماطم", "بصل أبيض"],
  },
  {
    id: "bechamel",
    name: "مكرونة بشاميل + فراخ",
    type: "lunch",
    description: "مكرونة فرن بالبشاميل واللحمة المفرومة، مع فراخ.",
    ingredients: [
      perPerson("مكرونة فرن", 150, 100, "g"),
      perPerson("لحمة مفرومة", 112.5, 75, "g"),
      perPerson("لبن", 150, 100, "ml"),
      perPerson("دقيق", 37.5, 25, "g"),
      perPerson("سمنة", 37.5, 25, "g"),
      perPerson("فراخ", 0.25, 0.25, "quarter_chicken"),
      perGroup("بلحة جوز الطيب", 1, 53, "piece"),
    ],
    extras: ["بيض", "صلصة", "فلفل أسود", "ملح", "بهارات مشكلة (للفراخ)", "كمون (للفراخ)", "شطة (للفراخ)", "خل (للفراخ)"],
  },
  {
    id: "burger",
    name: "سندوتش برجر",
    type: "dinner",
    description: "عيش كايزر وقطعة برجر مجمدة لكل فرد.",
    ingredients: [
      perPerson("عيش كايزر", 1, 1, "loaf"),
      perPerson("قطع برجر مجمدة", 1, 1, "piece"),
    ],
    extras: ["كاتشب", "زيت"],
  },
  {
    id: "hotdog",
    name: "سندوتش هوت دوج",
    type: "dinner",
    description: "عيش فينو وسوسيس هوت دوج لكل فرد.",
    ingredients: [
      perPerson("عيش فينو", 1, 1, "loaf"),
      perPerson("سوسيس (هوت دوج)", 75, 75, "g"),
    ],
    extras: ["كاتشب", "زيت"],
  },
  {
    id: "potato-sandwich",
    name: "سندوتش بطاطس محمرة",
    type: "dinner",
    description: "عيش فينو محشي بطاطس محمرة.",
    ingredients: [
      perPerson("عيش فينو", 1, 1, "loaf"),
      perPerson("بطاطس", 156.25, 156.25, "g"),
    ],
    extras: ["زيت", "ملح", "كاتشب"],
  },
  {
    id: "watermelon",
    name: "بطيخ",
    type: "snack",
    description: "بطيخة لكل مجموعة من الأفراد.",
    ingredients: [perGroup("بطيخ", 1, 16, "piece")],
    extras: [],
  },
  {
    id: "popcorn",
    name: "فشار",
    type: "snack",
    description: "فشار بالملح لكل فرد.",
    ingredients: [perPerson("فشار", 25, 25, "g")],
    extras: ["ملح", "زيت"],
  },
  {
    id: "zalabya",
    name: "زلابية",
    type: "snack",
    description: "زلابية من الدقيق والنشا، بالسكر.",
    ingredients: [
      perPerson("نشا (زلابية)", 6.25, 6.25, "g"),
      perPerson("دقيق (زلابية)", 25, 25, "g"),
    ],
    extras: ["سكر", "زيت"],
  },
  {
    id: "candy-bar",
    name: "حلاوة (بار)",
    type: "snack",
    description: "قطعة حلاوة بار لكل فرد.",
    ingredients: [perPerson("حلاوة (بار)", 1, 1, "piece")],
    extras: [],
  },
];
