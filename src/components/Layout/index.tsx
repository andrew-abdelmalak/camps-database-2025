import { siteConfig } from "@/config/site.config";

const LAST_UPDATED_LABEL = new Date().toLocaleDateString("ar-EG", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

interface HeaderProps {
  venueCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  children?: React.ReactNode;
}

export function Header({ venueCount, searchQuery, onSearchChange, children }: HeaderProps) {
  return (
    <header className="bg-white/95 backdrop-blur-xl rounded-2xl px-5 py-4 mb-3 shadow-header border border-slate-200/60">
      {/* Title row */}
      <div className="flex flex-col items-center text-center gap-1.5 mb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
          {siteConfig.mainTitle}
        </h1>
        <span className="text-xs text-slate-400 font-medium">{siteConfig.churchName}</span>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold text-white bg-gradient-to-r from-sky-500 to-violet-500 shadow-sm">
          📍 {venueCount} بيت
        </span>
      </div>

      {/* Search */}
      <input
        type="text"
        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white placeholder:text-slate-400 outline-none transition-all focus:border-sky-500 focus:ring-3 focus:ring-sky-500/15"
        placeholder={siteConfig.searchPlaceholder}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        dir="rtl"
      />

      {/* Tabs (injected) */}
      {children}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="py-8 text-center">
      <p className="text-white/85 text-sm font-medium">
        {siteConfig.committeeName} {siteConfig.year} ⛺
      </p>
      <p className="text-white/70 text-xs mt-1">{siteConfig.sortingDescription}</p>
      <div className="flex items-center justify-center gap-1.5 mt-2 text-white/60 text-xs">
        <span>🔄</span>
        <span>آخر تحديث: {LAST_UPDATED_LABEL}</span>
      </div>
    </footer>
  );
}
