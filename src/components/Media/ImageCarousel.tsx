import { useCallback, useMemo } from "react";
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
      className="relative w-full aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden mb-3"
      data-venue={venueId}
    >
      {/* Slides */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={safeIndex}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          {loadedImages.has(safeIndex) ? (
            <img
              src={withBasePath(images[safeIndex])}
              alt={`${venueId} image ${safeIndex + 1}`}
              onClick={handleImageClick}
              className="w-full h-full object-cover cursor-pointer"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full shimmer" />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Pre-load adjacent images invisibly */}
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
          <button
            onClick={goToPrev}
            className={cn(
              "absolute top-1/2 right-2 -translate-y-1/2 z-10",
              "w-8 h-8 rounded-full bg-white/90 hover:bg-white",
              "flex items-center justify-center shadow-md",
              "transition-all duration-150 hover:scale-110",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
            )}
            aria-label="الصورة السابقة"
          >
            <ChevronRight className="size-4 text-slate-700" />
          </button>

          <button
            onClick={goToNext}
            className={cn(
              "absolute top-1/2 left-2 -translate-y-1/2 z-10",
              "w-8 h-8 rounded-full bg-white/90 hover:bg-white",
              "flex items-center justify-center shadow-md",
              "transition-all duration-150 hover:scale-110",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
            )}
            aria-label="الصورة التالية"
          >
            <ChevronLeft className="size-4 text-slate-700" />
          </button>

          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white px-3 py-1 rounded-full text-[11px] font-semibold">
            {safeIndex + 1}/{images.length}
          </div>
        </>
      )}
    </div>
  );
}
