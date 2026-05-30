import { Outlet } from "react-router";
import { AnimatePresence } from "motion/react";
import { Footer } from "@/components/Layout";

/**
 * Root layout — wraps every page with the animated gradient background.
 * AnimatePresence here enables cross-page transitions on the Outlet.
 * Footer lives here (outside <main>) so it is a top-level landmark.
 */
export function RootLayout() {
  return (
    <div className="min-h-dvh" dir="rtl">
      <main id="main-content">
        <AnimatePresence mode="wait">
          <Outlet />
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
