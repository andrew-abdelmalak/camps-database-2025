import { useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn, withBasePath } from "@/lib/utils";

interface ImageCarouselProps {
  images: string[];
  venueId: string;
  currentIndex: number;
  onIndexChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

export function ImageCarousel({
  images,
  venueId,
  currentIndex,
  onIndexChange,
  onImageClick,
}: ImageCarouselProps) {
  const safeIndex = images.length === 0 ? 0 : currentIndex % images.length;

  // Touch swipe support
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    // Only horizontal swipes (ignore vertical scroll)
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      // RTL: swipe left = next, swipe right = prev
      if (dx < 0) onIndexChange(venueId, (safeIndex + 1) % images.length);
      else onIndexChange(venueId, (safeIndex - 1 + images.length) % images.length);
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const loadedImages = useMemo(() => {
    if (images.length === 0) return new Set<number>();
    return new Set([
      safeIndex,
      (safeIndex + 1) % images.length,
      (safeIndex - 1 + images.length) % images.length,
    ]);
  }, [images.length, safeIndex]);

  const goToPrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onIndexChange(venueId, (safeIndex - 1 + images.length) % images.length);
    },
    [images.length, onIndexChange, safeIndex, venueId],
  );

  const goToNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onIndexChange(venueId, (safeIndex + 1) % images.length);
    },
    [images.length, onIndexChange, safeIndex, venueId],
  );

  const handleImageClick = useCallback(() => {
    onImageClick?.(images, safeIndex, venueId);
  }, [images, onImageClick, safeIndex, venueId]);

  if (images.length === 0) return null;

  return (
    <div
      className="relative w-full aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden mb-3 select-none"
      data-venue={venueId}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={safeIndex}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          {loadedImages.has(safeIndex) ? (
            <img
              src={withBasePath(images[safeIndex])}
              alt={`${venueId} صورة ${safeIndex + 1}`}
              onClick={handleImageClick}
              className="w-full h-full object-cover cursor-pointer"
              loading="lazy"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full shimmer" aria-hidden />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Preload adjacent images */}
      {images.map((img, idx) =>
        loadedImages.has(idx) && idx !== safeIndex ? (
          <img
            key={idx}
            src={withBasePath(img)}
            alt=""
            aria-hidden
            className="sr-only"
            loading="lazy"
          />
        ) : null,
      )}

      {images.length > 1 && (
        <>
          {/* Prev (RTL: right side) */}
          <button
            onClick={goToPrev}
            className={cn(
              "absolute top-1/2 right-2 -translate-y-1/2 z-10",
              "w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 active:bg-black/70",
              "flex items-center justify-center shadow-md",
              "transition-all duration-150 hover:scale-110",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
            )}
            aria-label="الصورة السابقة"
          >
            <ChevronRight className="size-4 text-white" />
          </button>

          {/* Next (RTL: left side) */}
          <button
            onClick={goToNext}
            className={cn(
              "absolute top-1/2 left-2 -translate-y-1/2 z-10",
              "w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 active:bg-black/70",
              "flex items-center justify-center shadow-md",
              "transition-all duration-150 hover:scale-110",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
            )}
            aria-label="الصورة التالية"
          >
            <ChevronLeft className="size-4 text-white" />
          </button>

          {/* Counter */}
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/55 text-white px-3 py-1 rounded-full text-xs font-semibold pointer-events-none"
            aria-label={`صورة ${safeIndex + 1} من ${images.length}`}
          >
            {safeIndex + 1}/{images.length}
          </div>
        </>
      )}
    </div>
  );
}
