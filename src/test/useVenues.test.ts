import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useVenues } from "@/hooks/useVenues";

describe("useVenues hook", () => {
  it("returns a non-empty venues array", () => {
    const { result } = renderHook(() => useVenues());
    expect(result.current.venues.length).toBeGreaterThan(0);
  });

  it("defaults to favorites tab", () => {
    const { result } = renderHook(() => useVenues());
    expect(result.current.activeTab).toBe("favorites");
  });

  it("switches tab on setActiveTab", () => {
    const { result } = renderHook(() => useVenues());
    act(() => result.current.setActiveTab("rest"));
    expect(result.current.activeTab).toBe("rest");
  });

  it("provides correct counts for each tab", () => {
    const { result } = renderHook(() => useVenues());
    expect(typeof result.current.counts.favorites).toBe("number");
    expect(typeof result.current.counts.rest).toBe("number");
    expect(result.current.counts.favorites + result.current.counts.rest).toBeGreaterThan(0);
  });

  it("filters venues by search query", () => {
    const { result } = renderHook(() => useVenues());
    const allCount = result.current.counts.favorites + result.current.counts.rest;
    act(() => result.current.setActiveTab("favorites"));
    act(() => result.current.setSearchQuery("لا يوجد نتيجة بهذا النص XXXX"));
    expect(result.current.venues.length).toBe(0);
    // Reset
    act(() => result.current.setSearchQuery(""));
    const countAfterReset =
      result.current.counts.favorites + result.current.counts.rest;
    expect(countAfterReset).toBe(allCount);
  });
});
