import { useMemo } from "react";
import { motion } from "motion/react";
import type { Venue } from "@/data/schema";
import { VenueCard } from "@/components/Venue/VenueCard";
import { useColumnCount } from "@/hooks/useColumnCount";

interface VenueGridProps {
  venues: Venue[];
  carouselStates: Record<string, number>;
  onCarouselChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

export function VenueGrid({ venues, carouselStates, onCarouselChange, onImageClick }: VenueGridProps) {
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
      <div className="flex flex-col items-center justify-center py-20 text-white/80 text-lg gap-2">
        <span className="text-4xl">😕</span>
        <span>لا توجد نتائج</span>
      </div>
    );
  }

  return (
    <div className="flex gap-5 items-start">
      {columns.map((columnVenues, colIndex) => (
        <div key={colIndex} className="flex flex-col gap-5 flex-1 min-w-0">
          {columnVenues.map((venue, cardIndex) => (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                ease: [0.16, 1, 0.3, 1],
                delay: (colIndex * columnCount + cardIndex) * 0.04,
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
  );
}
