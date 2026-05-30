import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import type { ReactNode } from "react";
import React from "react";
import { useVenues } from "@/hooks/useVenues";

// useVenues uses useSearchParams so it needs a Router context
function RouterWrapper({ children }: { children: ReactNode }) {
  const router = createMemoryRouter(
    [{ path: "*", element: React.createElement(React.Fragment, null, children) }],
    { initialEntries: ["/"] },
  );
  return React.createElement(RouterProvider, { router });
}

describe("useVenues hook", () => {
  it("returns a non-empty venues array", () => {
    const { result } = renderHook(() => useVenues(), { wrapper: RouterWrapper });
    expect(result.current.venues.length).toBeGreaterThan(0);
  });

  it("defaults to showing all locations", () => {
    const { result } = renderHook(() => useVenues(), { wrapper: RouterWrapper });
    expect(result.current.activeLocation).toBe("all");
  });

  it("filters by location on setActiveLocation", () => {
    const { result } = renderHook(() => useVenues(), { wrapper: RouterWrapper });
    const allCount = result.current.venues.length;
    act(() => result.current.setActiveLocation("السخنة"));
    const sokhnaCount = result.current.venues.length;
    expect(sokhnaCount).toBeGreaterThan(0);
    expect(sokhnaCount).toBeLessThanOrEqual(allCount);
    act(() => result.current.setActiveLocation("all"));
    expect(result.current.venues.length).toBe(allCount);
  });

  it("returns all venues when location is all", () => {
    const { result } = renderHook(() => useVenues(), { wrapper: RouterWrapper });
    expect(result.current.venues.length).toBe(result.current.allVenues.length);
  });

  it("filters venues by search query", () => {
    const { result } = renderHook(() => useVenues(), { wrapper: RouterWrapper });
    const allCount = result.current.venues.length;
    act(() => result.current.setSearchQuery("لا يوجد نتيجة بهذا النص XXXX"));
    expect(result.current.venues.length).toBe(0);
    act(() => result.current.setSearchQuery(""));
    expect(result.current.venues.length).toBe(allCount);
  });
});
