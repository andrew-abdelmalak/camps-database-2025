import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind utility classes without conflicts.
 * Usage: cn("p-4", condition && "bg-sky-500", "p-2") → "p-2 bg-sky-500"
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Prefix a relative asset path with the Vite BASE_URL so links work
 * both on localhost ("/") and on GitHub Pages ("/camps-database-2025/").
 */
export function withBasePath(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) {
    return path;
  }

  const base = import.meta.env.BASE_URL || "/";
  const normalizedBase = base.endsWith("/") ? base : `${base}/`;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;

  return `${normalizedBase}${normalizedPath}`;
}
