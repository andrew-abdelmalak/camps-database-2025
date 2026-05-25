import { describe, it, expect } from "vitest";
import { venues, VenuesSchema } from "@/data/schema";
import rawVenues from "@/data/venues.json";

describe("venues.json schema validation", () => {
  it("parses all venues without throwing", () => {
    expect(() => VenuesSchema.parse(rawVenues)).not.toThrow();
  });

  it("produces the expected number of venues", () => {
    expect(venues.length).toBeGreaterThan(0);
    expect(venues.length).toBe(rawVenues.length);
  });

  it("every venue has a unique id", () => {
    const ids = venues.map((v) => v.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it("every venue has a name", () => {
    for (const venue of venues) {
      expect(venue.name.length).toBeGreaterThan(0);
    }
  });

  it("every venue has a valid sortOrder", () => {
    for (const venue of venues) {
      expect(typeof venue.sortOrder).toBe("number");
    }
  });

  it("isFavorite is boolean for all venues", () => {
    for (const venue of venues) {
      expect(typeof venue.isFavorite).toBe("boolean");
    }
  });

  it("at least one venue is a favorite", () => {
    expect(venues.some((v) => v.isFavorite)).toBe(true);
  });

  it("images arrays contain strings", () => {
    for (const venue of venues) {
      expect(Array.isArray(venue.images)).toBe(true);
      for (const img of venue.images) {
        expect(typeof img).toBe("string");
      }
    }
  });
});
