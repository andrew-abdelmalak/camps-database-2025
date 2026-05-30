import { useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { Venue } from "@/data/schema";
import { VenueCard } from "@/components/Venue/VenueCard";
import { useColumnCount } from "@/hooks/useColumnCount";

interface VenueGridProps {
  venues: Venue[];
  carouselStates: Record<string, number>;
  onCarouselChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

export function VenueGrid({
  venues,
  carouselStates,
  onCarouselChange,
  onImageClick,
}: VenueGridProps) {
  const columnCount = useColumnCount();

  const columns = useMemo(() => {
    const cols: Venue[][] = Array.from({ length: columnCount }, () => []);
    venues.forEach((venue, index) => {
      if (index < columnCount) {
        cols[index].push(venue);
      } else {
        let shortestIdx = 0;
        let shortestLen = cols[0].length;
        for (let i = 1; i < cols.length; i++) {
          if (cols[i].length < shortestLen) {
            shortestLen = cols[i].length;
            shortestIdx = i;
          }
        }
        cols[shortestIdx].push(venue);
      }
    });
    return cols;
  }, [venues, columnCount]);

  if (venues.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 gap-3"
        role="status"
        aria-live="polite"
      >
        <span className="text-5xl" aria-hidden>😕</span>
        <span className="text-white/90 text-lg font-semibold">لا توجد نتائج</span>
        <span className="text-white/60 text-sm">جرّب بحث تاني أو اختار موقع تاني</span>
      </motion.div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      <div
        key={columnCount}
        className="flex gap-3 sm:gap-4 items-start"
        role="feed"
        aria-label="قائمة بيوت المعسكرات"
      >
        {columns.map((columnVenues, colIndex) => (
          <div key={colIndex} className="flex flex-col gap-3 sm:gap-4 flex-1 min-w-0">
            {columnVenues.map((venue, cardIndex) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.35,
                  ease: [0.16, 1, 0.3, 1],
                  delay: Math.min((colIndex * 2 + cardIndex) * 0.05, 0.4),
                }}
              >
                <VenueCard
                  venue={venue}
                  carouselIndex={carouselStates[venue.id] ?? 0}
                  onCarouselChange={onCarouselChange}
                  onImageClick={onImageClick}
                />
              </motion.div>
            ))}
          </div>
        ))}
      </div>
    </AnimatePresence>
  );
}
