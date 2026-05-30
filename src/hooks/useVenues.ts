import { useMemo, useState, useCallback } from "react";
import { useSearchParams } from "react-router";
import type { Venue } from "@/data/schema";
import { venues } from "@/data/schema";
import { getAllLocationAliases } from "@/config/locations.config";

const MIN_SEARCH_LENGTH = 2;

// Franco/Arabizi + Arabic full-text match
const locationAliases = getAllLocationAliases();

const matchesSearch = (venue: Venue, query: string): boolean => {
  if (!query) return true;
  const q = query.toLowerCase();

  // Name match (Arabic or English)
  if (venue.name.toLowerCase().includes(q)) return true;

  // Location match (direct Arabic or alias)
  if (venue.location.includes(query)) return true;
  const mappedLocation = locationAliases[q];
  if (mappedLocation && venue.location === mappedLocation) return true;

  return false;
};

export function useVenues() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQueryLocal] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [activeLocation, setActiveLocationLocal] = useState(
    () => searchParams.get("loc") ?? "all",
  );

  // Sorted base list (custom sortOrder maintained)
  const sortedVenues = useMemo(() => {
    return [...venues].sort((a, b) => a.sortOrder - b.sortOrder);
  }, []);

  // Search filter
  const searchFiltered = useMemo(() => {
    const query = searchQuery.trim();
    if (query.length < MIN_SEARCH_LENGTH) return sortedVenues;
    return sortedVenues.filter((v) => matchesSearch(v, query));
  }, [sortedVenues, searchQuery]);

  // Location filter
  const filteredVenues = useMemo(() => {
    if (activeLocation === "all") return searchFiltered;
    return searchFiltered.filter((v) => v.location === activeLocation);
  }, [searchFiltered, activeLocation]);

  // Update URL params + local state together
  const setSearchQuery = useCallback(
    (query: string) => {
      setSearchQueryLocal(query);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (query) next.set("q", query);
          else next.delete("q");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setActiveLocation = useCallback(
    (location: string) => {
      setActiveLocationLocal(location);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (location && location !== "all") next.set("loc", location);
          else next.delete("loc");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    venues: filteredVenues,
    allVenues: sortedVenues,
    searchFiltered,
    searchQuery,
    setSearchQuery,
    activeLocation,
    setActiveLocation,
  };
}
