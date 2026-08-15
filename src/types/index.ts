// Shared TypeScript types not tied to the venue data model.
// Venue-shaped types live in src/data/schema.ts (Zod-inferred) — this file
// only holds UI-local state types.

// Carousel state for persistence
export interface CarouselState {
  [venueId: string]: number;
}
