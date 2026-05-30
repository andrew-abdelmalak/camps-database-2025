import { useState, useCallback, useEffect } from "react";
import { motion } from "motion/react";
import { Header, Footer } from "@/components/Layout";
import { FilterTabs } from "@/components/Search/FilterTabs";
import { VenueGrid } from "@/components/Venue/VenueGrid";
import { ImageModal } from "@/components/Media/ImageModal";
import { useVenues } from "@/hooks/useVenues";
import { STORAGE_KEYS } from "@/config/storage-keys.config";
import type { CarouselState } from "@/types";

const RESTORE_TTL_MS = 30 * 60 * 1000;

function isCarouselState(value: unknown): value is CarouselState {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((item) => typeof item === "number")
  );
}

function isStoredState(
  value: unknown,
): value is { timestamp: number; states?: CarouselState; y?: number } {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { timestamp?: unknown }).timestamp === "number"
  );
}

function readSavedCarouselStates(): CarouselState {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.carouselStates);
    if (!saved) return {};
    const data = JSON.parse(saved) as unknown;
    if (!isStoredState(data) || Date.now() - data.timestamp > RESTORE_TTL_MS) return {};
    return isCarouselState(data.states) ? data.states : {};
  } catch {
    return {};
  }
}

function writeCarouselStates(states: CarouselState) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.carouselStates,
      JSON.stringify({ states, timestamp: Date.now() }),
    );
  } catch {
    // Ignore private browsing / quota failures
  }
}

export function HomePage() {
  const {
    venues,
    allVenues,
    searchFiltered,
    searchQuery,
    setSearchQuery,
    activeLocation,
    setActiveLocation,
  } = useVenues();

  const [modalImages, setModalImages] = useState<string[]>([]);
  const [modalIndex, setModalIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalVenueId, setModalVenueId] = useState<string | null>(null);
  const [carouselStates, setCarouselStates] = useState<CarouselState>(readSavedCarouselStates);

  const handleCarouselChange = useCallback((venueId: string, index: number) => {
    setCarouselStates((prev: CarouselState) => {
      const next = { ...prev, [venueId]: index };
      writeCarouselStates(next);
      return next;
    });
  }, []);

  const handleImageClick = useCallback(
    (images: string[], index: number, venueId: string) => {
      setModalImages(images);
      setModalIndex(index);
      setModalVenueId(venueId);
      setIsModalOpen(true);
      handleCarouselChange(venueId, index);
    },
    [handleCarouselChange],
  );

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setModalVenueId(null);
  }, []);

  const handleModalNavigate = useCallback(
    (newIndex: number) => {
      setModalIndex(newIndex);
      if (modalVenueId) handleCarouselChange(modalVenueId, newIndex);
    },
    [handleCarouselChange, modalVenueId],
  );

  // Scroll-position persistence
  useEffect(() => {
    let restoreId: ReturnType<typeof setTimeout> | null = null;

    try {
      const saved = localStorage.getItem(STORAGE_KEYS.scrollPosition);
      if (saved) {
        const data = JSON.parse(saved) as unknown;
        if (
          isStoredState(data) &&
          typeof data.y === "number" &&
          Date.now() - data.timestamp < RESTORE_TTL_MS
        ) {
          restoreId = setTimeout(() => window.scrollTo({ top: data.y }), 100);
        }
      }
    } catch { /* ignore */ }

    let ticking = false;
    const saveScroll = () => {
      try {
        localStorage.setItem(
          STORAGE_KEYS.scrollPosition,
          JSON.stringify({ y: window.scrollY, timestamp: Date.now() }),
        );
      } catch { /* ignore */ }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { saveScroll(); ticking = false; });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("beforeunload", saveScroll);

    return () => {
      if (restoreId !== null) clearTimeout(restoreId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("beforeunload", saveScroll);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[1600px] mx-auto px-3 sm:px-4 py-4 sm:py-5"
    >
      <Header
        venueCount={venues.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        <FilterTabs
          activeLocation={activeLocation}
          onLocationChange={setActiveLocation}
          venues={allVenues}
          filteredCount={searchFiltered.length}
        />
      </Header>

      <VenueGrid
        venues={venues}
        carouselStates={carouselStates}
        onCarouselChange={handleCarouselChange}
        onImageClick={handleImageClick}
      />

      <Footer />

      <ImageModal
        images={modalImages}
        currentIndex={modalIndex}
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onNavigate={handleModalNavigate}
      />
    </motion.div>
  );
}
