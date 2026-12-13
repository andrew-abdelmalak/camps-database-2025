import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { Minus, Plus, ShoppingCart, Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { STORAGE_KEYS } from "@/config/storage-keys.config";
import { campWeekends } from "@/config/camp-weekends.config";
import {
  DEFAULT_MEAL_PLAN,
  calculateShoppingList,
  shoppingListToText,
  type MealPlanInput,
} from "@/lib/meal-calculator";

// ── LocalStorage persistence (same pattern as carousel/scroll state) ────
function readSavedPlan(): MealPlanInput {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.mealPlan);
    if (!saved) return DEFAULT_MEAL_PLAN;
    const parsed = JSON.parse(saved) as Partial<MealPlanInput>;
    return { ...DEFAULT_MEAL_PLAN, ...parsed };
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

function campWeekendDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
}

// ── Reusable number field with stepper buttons ───────────────────────────
function NumberField({
  label,
  value,
  onChange,
  max,
  suffix = "يوم",
}: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  max?: number;
  suffix?: string;
}) {
  const clamp = (n: number) => Math.max(0, max !== undefined ? Math.min(n, max) : n);
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-100 last:border-b-0">
      <span className="text-sm text-slate-700">{label}</span>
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

export function MealsPage() {
  const [plan, setPlan] = useState<MealPlanInput>(readSavedPlan);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    writeSavedPlan(plan);
  }, [plan]);

  const set = useCallback(
    <K extends keyof MealPlanInput>(field: K) =>
      (value: number) => setPlan((prev) => ({ ...prev, [field]: value })),
    [],
  );

  const totalPeople = plan.adults + plan.kids;

  const applyWeekendDays = useCallback((weekendId: string) => {
    const weekend = campWeekends.find((w) => w.id === weekendId);
    if (!weekend) return;
    const days = campWeekendDays(weekend.startDate, weekend.endDate);
    setPlan((prev) => ({
      ...prev,
      breakfastDays: days,
      lunchKoshariDays: Math.ceil(days / 2),
      lunchBechamelDays: Math.floor(days / 2),
      dinnerSandwichDays: Math.ceil(days / 2),
      dinnerPotatoDays: Math.floor(days / 2),
      snackWatermelonDays: days,
      snackPopcornDays: days,
      snackZalabyaDays: days,
      snackCandyBarDays: days,
    }));
  }, []);

  const shoppingList = useMemo(() => calculateShoppingList(plan), [plan]);

  const handleCopy = useCallback(async () => {
    const text = shoppingListToText(shoppingList, `${totalPeople} فرد`);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable — user can still select the list manually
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
          حدد عدد الأفراد وعدد الأيام لكل وجبة، وهتلاقي قائمة التسوق جاهزة تحت
        </p>
      </div>

      {/* عدد الأفراد */}
      <Card title="عدد الأفراد" icon="👥">
        <NumberField label="كبار" value={plan.adults} onChange={set("adults")} suffix="فرد" />
        <NumberField label="صغار" value={plan.kids} onChange={set("kids")} suffix="فرد" />

        {campWeekends.length > 0 && (
          <div className="pt-3 mt-1 border-t border-slate-100">
            <label htmlFor="weekend-select" className="text-xs text-slate-500 block mb-1.5">
              تعبئة تلقائية بعدد أيام أحد ويكندات المعسكر (تقدر تعدّل بعدها)
            </label>
            <select
              id="weekend-select"
              className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 bg-white"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applyWeekendDays(e.target.value);
                e.target.value = "";
              }}
            >
              <option value="" disabled>اختار ويكند...</option>
              {campWeekends.map((w) => (
                <option key={w.id} value={w.id}>{w.label}</option>
              ))}
            </select>
          </div>
        )}
      </Card>

      {/* الفطار */}
      <Card title="الفطار" icon="🍳">
        <NumberField label="فطار متكامل (بيض، جبن، فول، سوسيس، بطاطس)" value={plan.breakfastDays} onChange={set("breakfastDays")} />
      </Card>

      {/* الغداء */}
      <Card title="الغداء" icon="🍛">
        <NumberField label="كشري" value={plan.lunchKoshariDays} onChange={set("lunchKoshariDays")} />
        <NumberField label="مكرونة بشاميل + فراخ" value={plan.lunchBechamelDays} onChange={set("lunchBechamelDays")} />
      </Card>

      {/* العشا */}
      <Card title="العشا" icon="🌭">
        <NumberField label="سندوتشات (برجر / هوت دوج)" value={plan.dinnerSandwichDays} onChange={set("dinnerSandwichDays")} />
        {plan.dinnerSandwichDays > 0 && (
          <div className="py-2.5 border-b border-slate-100">
            <NumberField
              label="منهم هياخدوا برجر (والباقي هوت دوج)"
              value={plan.dinnerSandwichBurgerCount}
              onChange={set("dinnerSandwichBurgerCount")}
              max={totalPeople}
              suffix="فرد"
            />
            <p className="text-xs text-slate-400 mt-1">
              من إجمالي {totalPeople} فرد — {Math.max(totalPeople - plan.dinnerSandwichBurgerCount, 0)} هياخدوا هوت دوج
            </p>
          </div>
        )}
        <NumberField label="سندوتش بطاطس محمرة" value={plan.dinnerPotatoDays} onChange={set("dinnerPotatoDays")} />
      </Card>

      {/* سناكس */}
      <Card title="سناكس" icon="🍿">
        <NumberField label="بطيخ" value={plan.snackWatermelonDays} onChange={set("snackWatermelonDays")} />
        <NumberField label="فشار" value={plan.snackPopcornDays} onChange={set("snackPopcornDays")} />
        <NumberField label="زلابية" value={plan.snackZalabyaDays} onChange={set("snackZalabyaDays")} />
        <NumberField label="حلاوة (بار)" value={plan.snackCandyBarDays} onChange={set("snackCandyBarDays")} />
      </Card>

      {/* قائمة التسوق */}
      <div className="bg-white rounded-2xl shadow-[var(--shadow-card)] border border-slate-200/60 px-4 py-3.5 mt-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <ShoppingCart className="size-4" aria-hidden />
            قائمة التسوق
            {totalPeople > 0 && (
              <span className="text-xs font-normal text-slate-400">({totalPeople} فرد)</span>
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
          <p className="text-sm text-slate-400 text-center py-6">
            دخّل عدد الأفراد وعدد أيام الوجبات عشان تشوف قائمة التسوق
          </p>
        ) : shoppingList.items.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">
            محتاج تحدد عدد أيام لوجبة أو أكتر عشان تظهر القائمة
          </p>
        ) : (
          <>
            <ul className="divide-y divide-slate-100">
              {shoppingList.items.map((item) => (
                <li key={`${item.name}-${item.unit}`} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-slate-700">{item.name}</span>
                  <span className="font-semibold text-sky-700">{item.display}</span>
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
                      className={cn(
                        "inline-flex items-center px-2.5 py-1 bg-slate-100 rounded-lg text-xs text-slate-600",
                      )}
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
