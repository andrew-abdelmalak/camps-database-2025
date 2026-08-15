import { useEffect, useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
import { withBasePath } from "@/lib/utils";

interface ImageModalProps {
  images: string[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

const SLIDE_OFFSET = 90;
const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? SLIDE_OFFSET : -SLIDE_OFFSET,
    scale: 0.98,
    pointerEvents: "none" as const,
  }),
  center: { opacity: 1, x: 0, scale: 1, pointerEvents: "auto" as const },
  // See ImageCarousel.tsx: exiting slides must stop capturing pointer
  // events immediately so a fast second swipe can't land on a still-
  // mounted outgoing image and get stuck fighting its own exit.
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -SLIDE_OFFSET : SLIDE_OFFSET,
    scale: 0.98,
    pointerEvents: "none" as const,
  }),
};

const SWIPE_OFFSET_THRESHOLD = 100;
const SWIPE_VELOCITY_THRESHOLD = 8000;
const swipePower = (offset: number, velocity: number) => Math.abs(offset) * velocity;

const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function ImageModal({ images, currentIndex, isOpen, onClose, onNavigate }: ImageModalProps) {
  const [direction, setDirection] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    onNavigate((currentIndex - 1 + images.length) % images.length);
  }, [currentIndex, images.length, onNavigate]);

  const goToNext = useCallback(() => {
    setDirection(1);
    onNavigate((currentIndex + 1) % images.length);
  }, [currentIndex, images.length, onNavigate]);

  const handleDragEnd = useCallback(
    (_e: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
      if (images.length <= 1) return;
      const swipe = swipePower(info.offset.x, info.velocity.x);
      // RTL: dragging left (negative offset/velocity) advances to next.
      if (info.offset.x < -SWIPE_OFFSET_THRESHOLD || swipe < -SWIPE_VELOCITY_THRESHOLD) {
        goToNext();
      } else if (info.offset.x > SWIPE_OFFSET_THRESHOLD || swipe > SWIPE_VELOCITY_THRESHOLD) {
        goToPrev();
      }
    },
    [goToNext, goToPrev, images.length],
  );

  // Focus trap + dialog semantics: move focus in on open, cycle Tab within
  // the modal while it's open, and restore focus to the trigger on close.
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        goToNext(); // RTL: arrow-left → next
        return;
      }
      if (e.key === "ArrowRight") {
        goToPrev(); // RTL: arrow-right → prev
        return;
      }
      if (e.key === "Tab") {
        const container = containerRef.current;
        if (!container) return;
        const focusable = container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose, goToPrev, goToNext]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && images.length > 0 && (
        <motion.div
          ref={containerRef}
          key="image-modal"
          role="dialog"
          aria-modal="true"
          aria-label="عارض الصور"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[1000] bg-black/92 backdrop-blur-sm flex items-center justify-center"
          onClick={handleBackdropClick}
          dir="ltr"
        >
          {/* Close button */}
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="absolute top-5 right-5 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white"
            aria-label="Close image viewer"
          >
            <X className="size-5" />
          </button>

          {/* Prev */}
          {images.length > 1 && (
            <button
              onClick={goToPrev}
              className="absolute left-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}

          {/* Image */}
          <AnimatePresence initial={false} custom={direction}>
            <motion.img
              key={currentIndex}
              custom={direction}
              src={withBasePath(images[currentIndex])}
              alt={`Image ${currentIndex + 1}`}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.15 },
                scale: { duration: 0.15 },
              }}
              drag={images.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              dragTransition={{ bounceStiffness: 300, bounceDamping: 24 }}
              onDragEnd={handleDragEnd}
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-xl"
            />
          </AnimatePresence>

          {/* Next */}
          {images.length > 1 && (
            <button
              onClick={goToNext}
              className="absolute right-5 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="size-6" />
            </button>
          )}

          {/* Counter */}
          <div className="absolute bottom-7 left-1/2 -translate-x-1/2 bg-black/60 text-white px-5 py-2 rounded-full text-sm font-semibold">
            {currentIndex + 1} / {images.length}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
