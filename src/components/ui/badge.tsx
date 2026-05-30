import * as React from "react";
import { cn } from "@/lib/utils";

const Badge = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & {
    variant?: "default" | "sky" | "sand" | "success" | "warning" | "danger" | "outline";
  }
>(({ className, variant = "default", ...props }, ref) => (
  <span
    ref={ref}
    className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
      {
        default: "bg-slate-100 text-slate-800",
        sky:     "bg-sky-100 text-sky-800 border border-sky-200",
        sand:    "bg-sand-100 text-sand-800",
        success: "bg-success-50 text-success-700 border border-success-500/20",
        warning: "bg-warning-100 text-warning-700 border border-warning-500/30",
        danger:  "bg-danger-50 text-danger-700 border border-danger-500/20",
        outline: "border border-slate-200 bg-transparent text-slate-700",
      }[variant],
      className,
    )}
    {...props}
  />
));
Badge.displayName = "Badge";

export { Badge };
