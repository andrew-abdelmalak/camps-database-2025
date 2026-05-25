import { cn } from "@/lib/utils";
import type { TabType } from "@/types";

interface FilterTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  counts: Record<TabType, number>;
}

const tabConfig: { id: TabType; icon: string; label: string }[] = [
  { id: "favorites", icon: "⭐", label: "المفضلة" },
  { id: "rest",      icon: "📋", label: "الباقي" },
];

export function FilterTabs({ activeTab, onTabChange, counts }: FilterTabsProps) {
  return (
    <div className="flex gap-2 mt-3 p-1 bg-slate-100 rounded-xl">
      {tabConfig.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          data-tab={tab.id}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg",
            "text-sm font-semibold transition-all duration-200",
            activeTab === tab.id
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-500 hover:bg-white/50 hover:text-slate-700",
          )}
        >
          <span>{tab.icon}</span>
          <span>{tab.label}</span>
          <span
            className={cn(
              "px-2 py-0.5 rounded-full text-[11px] font-bold",
              activeTab === tab.id ? "bg-slate-100" : "bg-slate-200",
            )}
          >
            {counts[tab.id]}
          </span>
        </button>
      ))}
    </div>
  );
}
