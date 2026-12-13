import { useCallback } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { locationsConfig } from "@/config/locations.config";
import type { Venue } from "@/data/schema";

interface FilterTabsProps {
  activeLocation: string;
  onLocationChange: (location: string) => void;
  venues: Venue[];          // Full unfiltered list for counts
  filteredCount: number;    // Count after search filter
}

export function FilterTabs({
  activeLocation,
  onLocationChange,
  venues,
  filteredCount,
}: FilterTabsProps) {
  // Build location tabs from config order, only include locations that have venues
  const locationTabs = Object.entries(locationsConfig)
    .filter(([loc]) => venues.some((v) => v.location === loc))
    .map(([loc, cfg]) => ({ id: loc, label: cfg.nameAr }));

  const getCount = useCallback(
    (location: string) => {
      if (location === "all") return filteredCount;
      return venues.filter((v) => v.location === location).length;
    },
    [venues, filteredCount],
  );

  const tabs = [{ id: "all", label: "الكل" }, ...locationTabs];

  return (
    <div
      className="flex gap-1.5 overflow-x-auto pb-1 pt-1 -mx-1 px-1 scrollbar-none"
      role="tablist"
      aria-label="تصفية حسب الموقع"
    >
      {tabs.map((tab) => {
        const isActive = activeLocation === tab.id;
        const count = getCount(tab.id);
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onLocationChange(tab.id)}
            className={cn(
              "relative shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl",
              "text-xs font-semibold transition-colors duration-150 whitespace-nowrap",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
              isActive
                ? "text-white"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-100/80",
            )}
          >
            {/* Active background pill — animated via layoutId */}
            {isActive && (
              <motion.span
                layoutId="active-tab-pill"
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 shadow-sm"
                transition={{ type: "spring", stiffness: 400, damping: 35 }}
                aria-hidden
              />
            )}
            <span className="relative">{tab.label}</span>
            <span
              className={cn(
                "relative px-1.5 py-0.5 rounded-full text-[10px] font-bold min-w-[20px] text-center",
                isActive ? "bg-white/25 text-white" : "bg-slate-200 text-slate-500",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
