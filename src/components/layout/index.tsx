import { RefreshCw } from "lucide-react";
import { NavLink } from "react-router";
import { motion } from "motion/react";
import { siteConfig } from "@/config/site.config";
import { cn, withBasePath } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "🏕️ بيوت المعسكرات", end: true },
  { to: "/meals", label: "🍽️ حاسبة الوجبات", end: false },
] as const;

// Persistent tab switcher between the venue directory and the meal
// calculator — lives in RootLayout so it's visible on every page and
// doesn't crossfade with page transitions.
export function TopNav() {
  return (
    <nav
      className="flex gap-1.5 bg-sky-900/50 backdrop-blur-md rounded-2xl p-1.5 mb-4 max-w-md mx-auto"
      aria-label="التنقل الرئيسي"
    >
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              "relative flex-1 text-center px-3 py-2 rounded-xl text-sm font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
              isActive ? "text-sky-700" : "text-white hover:bg-white/10",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="top-nav-pill"
                  className="absolute inset-0 rounded-xl bg-white shadow-sm"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  aria-hidden
                />
              )}
              <span className="relative">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

const LAST_UPDATED_LABEL = new Date(__BUILD_DATE__).toLocaleDateString("ar-EG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

interface HeaderProps {
  venueCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  children?: React.ReactNode; // Filter tabs slot
}

export function Header({ venueCount, searchQuery, onSearchChange, children }: HeaderProps) {
  return (
    <>
      <header className="bg-white/95 backdrop-blur-xl rounded-2xl px-4 py-4 mb-4 shadow-[0_4px_24px_rgb(0_0_0/0.10)] border border-white/60">
      {/* Branding row — logos on sides, title centered */}
      <div className="relative flex items-center justify-center mb-3 min-h-[48px]">
        {/* Scout logo — top-right (RTL: visually right = start) */}
        <div className="absolute right-0 top-0">
          <img
            src={withBasePath("/images/branding/scout-logo.png")}
            alt="مجموعة البطل الكشفية"
            className="w-10 h-10 sm:w-12 sm:h-12 object-contain opacity-85"
            draggable={false}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>

        {/* Church logo — top-left (RTL: visually left = end) */}
        <div className="absolute left-0 top-0">
          <img
            src={withBasePath("/images/branding/church-logo.png")}
            alt="كنيسة العذراء ومارجرجس بمدينتي"
            className="w-10 h-10 sm:w-12 sm:h-12 object-contain opacity-85"
            draggable={false}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        </div>

        {/* Centered title block */}
        <div className="flex flex-col items-center gap-1 px-14 text-center">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight font-[var(--font-heading)]">
            ⛺ {siteConfig.mainTitle}
          </h1>
          <span className="text-xs text-slate-600 font-medium leading-tight">
            {siteConfig.churchName}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-sky-500 to-sky-600 shadow-sm mt-0.5">
            📍 {venueCount} بيت
          </span>
        </div>
      </div>

      {/* Search input */}
      <div className="relative mb-3">
        <input
          type="search"
          inputMode="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full px-4 py-3 pr-10 border border-slate-200 rounded-xl text-sm bg-slate-50 placeholder:text-slate-400 outline-none transition-all focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-400/20"
          placeholder={siteConfig.searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          dir="rtl"
          aria-label="البحث في بيوت المعسكرات"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-base">
          🔍
        </span>
      </div>

      {/* Filter tabs slot */}
      {children}
    </header>
    </>
  );
}

export function Footer() {
  return (
    <footer className="py-8 text-center" role="contentinfo">
      <p className="text-white/85 text-sm font-medium">
        {siteConfig.committeeName} ⛺
      </p>
      <p className="text-white/65 text-xs mt-1">{siteConfig.sortingDescription}</p>
      <div className="flex items-center justify-center gap-1.5 mt-2 text-white/55 text-xs">
        <RefreshCw size={12} aria-hidden />
        <span>آخر تحديث: {LAST_UPDATED_LABEL}</span>
      </div>
    </footer>
  );
}
