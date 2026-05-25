import { Outlet } from "react-router";
import { AnimatePresence } from "motion/react";

/**
 * Root layout — wraps every page with the animated gradient background.
 * AnimatePresence here enables cross-page transitions on the Outlet.
 */
export function RootLayout() {
  return (
    <div className="min-h-dvh" dir="rtl">
      <AnimatePresence mode="wait">
        <Outlet />
      </AnimatePresence>
    </div>
  );
}
