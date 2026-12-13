import { Outlet } from "react-router";
import { AnimatePresence, MotionConfig } from "motion/react";
import { Footer, TopNav } from "@/components/layout";

/**
 * Root layout — wraps every page with the animated gradient background.
 * AnimatePresence here enables cross-page transitions on the Outlet.
 * Footer lives here (outside <main>) so it is a top-level landmark.
 * TopNav sits above <main> so the tab switcher stays put during transitions.
 *
 * MotionConfig reducedMotion="user" makes every Motion-driven animation in
 * the tree honor the OS-level prefers-reduced-motion setting automatically
 * (transform/layout animations are disabled, opacity fades are kept).
 */
export function RootLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh" dir="rtl">
        {/* Skip to main content — visible on focus for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-sky-600 focus:text-white focus:rounded-xl focus:text-sm focus:font-semibold focus:shadow-lg"
        >
          تخطى إلى المحتوى الرئيسي
        </a>
        <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 pt-4 sm:pt-5">
          <TopNav />
        </div>
        <main id="main-content">
          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
