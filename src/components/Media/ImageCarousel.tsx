import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn, withBasePath } from "@/lib/utils";

interface ImageCarouselProps {
  images: string[];
  venueId: string;
  currentIndex: number;
  onIndexChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

// Directional slide: the exiting slide continues in the drag/nav direction
// instead of hard-cutting, so motion stays spatially consistent with the
// gesture that triggered it.
const SLIDE_OFFSET = 60;
const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? SLIDE_OFFSET : -SLIDE_OFFSET,
    pointerEvents: "none" as const,
  }),
  center: { opacity: 1, x: 0, pointerEvents: "auto" as const },
  // pointerEvents: "none" the instant a slide starts exiting — otherwise a
  // fast second swipe can land on the still-mounted outgoing slide instead
  // of the new current one, fighting its own exit animation for the same
  // drag gesture and leaving it stuck mid-transition.
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -SLIDE_OFFSET : SLIDE_OFFSET,
    pointerEvents: "none" as const,
  }),
};

const SWIPE_OFFSET_THRESHOLD = 80;
const SWIPE_VELOCITY_THRESHOLD = 8000;
const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity;

export function ImageCarousel({
  images,
  venueId,
  currentIndex,
  onIndexChange,
  onImageClick,
}: ImageCarouselProps) {
  const safeIndex = images.length === 0 ? 0 : currentIndex % images.length;

  // +1 = advancing to next, -1 = going back to previous. Drives
  // AnimatePresence's `custom` so enter/exit sides match the gesture.
  const [direction, setDirection] = useState(1);
  const draggedRef = useRef(false);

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
      setDirection(-1);
      onIndexChange(venueId, (safeIndex - 1 + images.length) % images.length);
    },
    [images.length, onIndexChange, safeIndex, venueId],
  );

  const goToNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setDirection(1);
      onIndexChange(venueId, (safeIndex + 1) % images.length);
    },
    [images.length, onIndexChange, safeIndex, venueId],
  );

  const handleDragStart = useCallback(() => {
    draggedRef.current = false;
  }, []);

  const handleDrag = useCallback((_e: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 5) draggedRef.current = true;
  }, []);

  const handleDragEnd = useCallback(
    (_e: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
      if (images.length <= 1) return;
      const swipe = swipePower(info.offset.x, info.velocity.x);
      // RTL: dragging left (negative offset/velocity) advances to next.
      if (info.offset.x < -SWIPE_OFFSET_THRESHOLD || swipe < -SWIPE_VELOCITY_THRESHOLD) {
        setDirection(1);
        onIndexChange(venueId, (safeIndex + 1) % images.length);
      } else if (info.offset.x > SWIPE_OFFSET_THRESHOLD || swipe > SWIPE_VELOCITY_THRESHOLD) {
        setDirection(-1);
        onIndexChange(venueId, (safeIndex - 1 + images.length) % images.length);
      }
    },
    [images.length, onIndexChange, safeIndex, venueId],
  );

  const handleImageClick = useCallback(() => {
    if (draggedRef.current) return;
    onImageClick?.(images, safeIndex, venueId);
  }, [images, onImageClick, safeIndex, venueId]);

  if (images.length === 0) return null;

  return (
    <div
      className="relative w-full aspect-[4/3] bg-slate-100 rounded-xl overflow-hidden mb-3 select-none"
      data-venue={venueId}
    >
      {/* Slides */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={safeIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ x: { type: "spring", stiffness: 300, damping: 30 }, opacity: { duration: 0.15 } }}
          drag={images.length > 1 ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={1}
          dragTransition={{ bounceStiffness: 300, bounceDamping: 24 }}
          onDragStart={handleDragStart}
          onDrag={handleDrag}
          onDragEnd={handleDragEnd}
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
