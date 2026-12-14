import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Minus, Plus, ShoppingCart, Copy, Check, ChevronDown, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { STORAGE_KEYS } from "@/config/storage-keys.config";
import {
  DEFAULT_MEAL_PLAN,
  calculateShoppingList,
  describeIngredient,
  shoppingListToText,
  type MealPlanInput,
} from "@/lib/meal-calculator";
import { MEAL_ITEMS, MEAL_TYPE_LABELS, SOURCE_NOTE, type MealItem } from "@/data/meal-plan";

// ── LocalStorage persistence (versioned: v1 had a different shape) ───────
const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

function readSavedPlan(): MealPlanInput {
  try {
    localStorage.removeItem(STORAGE_KEYS.mealPlanV1);
    const saved = localStorage.getItem(STORAGE_KEYS.mealPlan);
    if (!saved) return DEFAULT_MEAL_PLAN;
    const parsed = JSON.parse(saved) as Partial<MealPlanInput>;
    const servings: Record<string, number> = {};
    for (const item of MEAL_ITEMS) {
      const n = count(parsed.servings?.[item.id]);
      if (n > 0) servings[item.id] = n;
    }
    return { adults: count(parsed.adults), kids: count(parsed.kids), servings };
  } catch {
    return DEFAULT_MEAL_PLAN;
  }
}

function writeSavedPlan(plan: MealPlanInput) {
  try {
    localStorage.setItem(STORAGE_KEYS.mealPlan, JSON.stringify(plan));
  } catch {
    // Ignore private browsing / quota failures
  }
}

// ── Reusable number field with stepper buttons ───────────────────────────
function NumberField({
  label,
  value,
  onChange,
  max,
  suffix = "يوم",
  tag,
  bare,
}: {
  label: string;
  tag?: string;
  bare?: boolean;
  value: number;
  onChange: (next: number) => void;
  max?: number;
  suffix?: string;
}) {
  const clamp = (n: number) => Math.max(0, max !== undefined ? Math.min(n, max) : n);
  return (
    <div className={cn("flex items-center justify-between gap-3", !bare && "py-2.5 border-b border-slate-100 last:border-b-0")}>
      <span className="text-sm text-slate-700">
        {label}
        {tag && <span className="ms-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{tag}</span>}
      </span>
      <div className="flex items-center gap-1.5 shrink-0">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-lg"
          onClick={() => onChange(clamp(value - 1))}
          aria-label={`تقليل ${label}`}
        >
          <Minus className="size-3.5" />
        </Button>
        <input
          type="number"
          inputMode="numeric"
          aria-label={label}
          min={0}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value) || 0))}
          className="w-14 text-center text-sm font-semibold text-slate-800 border border-slate-200 rounded-lg py-1.5 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
          dir="ltr"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 rounded-lg"
          onClick={() => onChange(clamp(value + 1))}
          aria-label={`زيادة ${label}`}
        >
          <Plus className="size-3.5" />
        </Button>
        <span className="text-xs text-slate-400 w-8">{suffix}</span>
      </div>
    </div>
  );
}

function Card({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-[var(--shadow-card)] border border-slate-200/60 px-4 py-3.5 mb-3">
      <h2 className="text-sm font-bold text-slate-800 mb-1 flex items-center gap-1.5">
        <span aria-hidden>{icon}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function ItemRow({ item, times, onChange }: { item: MealItem; times: number; onChange: (n: number) => void }) {
  const hasNote = item.ingredients.some((i) => i.kind === "per_person" && i.note);
  return (
    <li className="py-2.5 border-b border-slate-100 last:border-b-0">
      <NumberField
        label={item.name}
        tag={MEAL_TYPE_LABELS[item.type]}
        value={times}
        onChange={onChange}
        suffix="مرة"
        bare
      />
      <details className="group mt-1">
        <summary className="flex w-fit cursor-pointer list-none items-center gap-1 rounded-md py-1 text-xs font-medium text-sky-700 outline-none marker:hidden [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-sky-400/40">
          <ChevronDown className="size-3.5 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          تفاصيل ومكونات {item.name}
          {hasNote && <TriangleAlert className="size-3.5 text-amber-600" aria-label="فيه قيمة مشكوك فيها" />}
        </summary>
        <div className="mt-1.5 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
          <p className="mb-2 text-slate-700">{item.description}</p>
          <ul className="divide-y divide-slate-200/70">
            {item.ingredients.map((ing) => (
              <li key={ing.name} className="py-1.5">
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-700">{ing.name}</span>
                  <span>{describeIngredient(ing)}</span>
                </div>
                {ing.kind === "per_person" && ing.note && (
                  <p className="mt-1 flex gap-1 text-amber-800">
                    <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    {ing.note}
                  </p>
                )}
              </li>
            ))}
          </ul>
          {item.extras.length > 0 && (
            <p className="mt-2">
              <span className="font-medium text-slate-700">محتاجين كمان (من غير كمية في المستند): </span>
              {item.extras.join("، ")}
            </p>
          )}
          <p className="mt-2 text-slate-500">المصدر: {SOURCE_NOTE}. الكميات لكل مرة بتتقدم لكل الأفراد.</p>
        </div>
      </details>
    </li>
  );
}

export function MealsPage() {
  const [plan, setPlan] = useState<MealPlanInput>(readSavedPlan);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    writeSavedPlan(plan);
  }, [plan]);

  const setPeople = (field: "adults" | "kids") => (value: number) =>
    setPlan((prev) => ({ ...prev, [field]: value }));
  const setServings = (id: string) => (value: number) =>
    setPlan((prev) => ({ ...prev, servings: { ...prev.servings, [id]: value } }));

  const totalPeople = plan.adults + plan.kids;
  const shoppingList = useMemo(() => calculateShoppingList(plan), [plan]);

  const handleCopy = useCallback(async () => {
    const text = shoppingListToText(shoppingList, `${totalPeople} فرد`);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable: user can still select the list manually
    }
  }, [shoppingList, totalPeople]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-2xl mx-auto px-3 sm:px-4 pb-5"
    >
      <div className="text-center mb-4">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.15)]">
          🍽️ حاسبة وجبات المعسكر
        </h1>
        <p className="text-white text-sm mt-1">
          حدد عدد الأفراد، اختار الأكلات وكام مرة هتقدمها، وهتلاقي قائمة التسوق جاهزة تحت
        </p>
      </div>

      <Card title="١. عدد الأفراد" icon="👥">
        <NumberField label="كبار" value={plan.adults} onChange={setPeople("adults")} suffix="فرد" />
        <NumberField label="صغار" value={plan.kids} onChange={setPeople("kids")} suffix="فرد" />
      </Card>

      <Card title="٢. الأكلات (كام مرة هتتقدم لكل الأفراد)" icon="🍴">
        <ul>
          {MEAL_ITEMS.map((item) => (
            <ItemRow key={item.id} item={item} times={plan.servings[item.id] ?? 0} onChange={setServings(item.id)} />
          ))}
        </ul>
      </Card>

      <div className="bg-white rounded-2xl shadow-[var(--shadow-card)] border border-slate-200/60 px-4 py-3.5 mt-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <ShoppingCart className="size-4" aria-hidden />
            ٣. الملخص وقائمة التسوق
            {totalPeople > 0 && (
              <span className="text-xs font-normal text-slate-500">({totalPeople} فرد)</span>
            )}
          </h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopy}
            disabled={shoppingList.items.length === 0}
            className="gap-1.5"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? "اتنسخت" : "نسخ القائمة"}
          </Button>
        </div>

        {totalPeople === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">دخّل عدد الأفراد عشان تشوف القائمة</p>
        ) : shoppingList.items.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">اختار أكلة واحدة على الأقل عشان تظهر القائمة</p>
        ) : (
          <>
            <h3 className="text-xs font-semibold text-slate-500 mb-1">الأكلات المختارة</h3>
            <ul className="divide-y divide-slate-100 mb-4">
              {shoppingList.chosen.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-semibold text-slate-800">{c.times} {c.times === 1 ? "مرة" : "مرات"}</span>
                </li>
              ))}
            </ul>

            <h3 className="text-xs font-semibold text-slate-500 mb-1">قائمة التسوق</h3>
            <ul className="divide-y divide-slate-100">
              {shoppingList.items.map((item) => (
                <li key={`${item.name}-${item.unit}`} className="py-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="font-semibold text-sky-700">{item.display}</span>
                  </div>
                  {item.note && (
                    <p className="mt-1 flex gap-1 text-xs text-amber-800">
                      <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                      {item.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>

            {shoppingList.extras.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  محتاجين كمان (بدون كمية محددة في الوصفة الأصلية):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {shoppingList.extras.map((extra) => (
                    <span
                      key={extra}
                      className={cn("inline-flex items-center px-2.5 py-1 bg-slate-100 rounded-lg text-xs text-slate-600")}
                    >
                      {extra}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
