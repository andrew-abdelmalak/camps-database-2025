import { memo, useMemo } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Venue } from "@/data/schema";
import { ImageCarousel } from "@/components/media/ImageCarousel";
import { getLocationGradient } from "@/config/locations.config";
import {
  LINK_DISPLAY,
  formatAmenity,
  formatCampground,
  formatFields,
  formatLodging,
  STATUS_DISPLAY,
} from "@/config/display.config";

interface VenueCardProps {
  venue: Venue;
  carouselIndex: number;
  onCarouselChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

// ── Section row wrapper ──────────────────────────────────────
function SectionRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-100 last:border-b-0">
      <span className="text-xs font-semibold text-slate-500 min-w-[56px] shrink-0 pt-0.5 leading-tight">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5 flex-1 justify-end">{children}</div>
    </div>
  );
}

// ── نوع الإقامة — أرض معسكر + مبيت (عدد السراير, عدد الغرف) ────────────
function AccommodationSection({ capacity, amenities }: { capacity: Venue["capacity"]; amenities: Venue["amenities"] }) {
  const campground = formatCampground(amenities.campground, capacity?.camping);
  const lodging = formatLodging(capacity?.beds, amenities.rooms);
  if (!campground && !lodging) return null;
  return (
    <SectionRow label="نوع الإقامة">
      {campground && (
        <span className="inline-flex items-center px-2.5 py-1.5 bg-slate-100 rounded-lg text-xs text-slate-700">
          {campground}
        </span>
      )}
      {lodging && (
        <span className="inline-flex items-center px-2.5 py-1.5 bg-slate-100 rounded-lg text-xs text-slate-700">
          {lodging}
        </span>
      )}
    </SectionRow>
  );
}

// ── تكييف / قاعات / برجولات / كنيسة / ملاعب / حمام سباحة ────────────────
function FacilitiesSection({ amenities, fieldsSize }: { amenities: Venue["amenities"]; fieldsSize: string | null }) {
  const items = [
    { key: "ac", text: formatAmenity("ac", amenities.ac ?? 0) },
    { key: "halls", text: formatAmenity("halls", amenities.halls ?? 0) },
    { key: "pergolas", text: formatAmenity("pergolas", amenities.pergolas ?? 0) },
    { key: "church", text: formatAmenity("church", amenities.church ?? 0) },
    { key: "fields", text: formatFields(amenities.fields, fieldsSize) },
    { key: "pools", text: formatAmenity("pools", amenities.pools ?? 0) },
  ].filter((item): item is { key: string; text: string } => item.text !== null);

  if (items.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 py-3 border-b border-slate-100">
      {items.map(({ key, text }) => (
        <span
          key={key}
          className="inline-flex items-center px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs text-slate-700 transition-colors"
        >
          {text}
        </span>
      ))}
    </div>
  );
}

// ── Main card ────────────────────────────────────────────────
export const VenueCard = memo(function VenueCard({
  venue,
  carouselIndex,
  onCarouselChange,
  onImageClick,
}: VenueCardProps) {
  const headerStyle = useMemo(
    () => ({ background: getLocationGradient(venue.location) }),
    [venue.location],
  );

  const statusInfo = venue.statusCode ? STATUS_DISPLAY[venue.statusCode] : null;

  return (
    <article
      id={`card-${venue.id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] border border-slate-200/60 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 flex flex-col w-full"
    >
      {/* Gradient header — name + detail link + optional status */}
      <div
        className="px-4 py-3.5 flex justify-between items-start gap-2"
        style={headerStyle}
      >
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-bold text-white leading-snug [text-shadow:0_1px_2px_rgba(0,0,0,0.15)]">
            {venue.name}
          </h2>
          {statusInfo && (
            <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-medium">
              {statusInfo.icon} {statusInfo.text}
            </span>
          )}
        </div>
        <Link
          to={`/venue/${venue.id}`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/35 active:bg-white/40 text-white text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          aria-label={`عرض تفاصيل ${venue.name}`}
        >
          <span>التفاصيل</span>
          <ArrowLeft className="size-3" aria-hidden />
        </Link>
      </div>

      {/* Card body — locked Home Page Data structure */}
      <div className="px-4 py-3 flex-1">
        {/* Carousel */}
        {venue.images.length > 0 && (
          <ImageCarousel
            images={venue.images}
            venueId={venue.id}
            currentIndex={carouselIndex}
            onIndexChange={onCarouselChange}
            onImageClick={onImageClick}
          />
        )}

        {/* الموقع (بالتفصيل) */}
        <SectionRow label="📍 الموقع">
          <span className="text-sm text-slate-800 font-medium">
            {venue.locationDetails ?? venue.location}
          </span>
        </SectionRow>

        {/* أرقام التليفونات */}
        {venue.phones.length > 0 && (
          <SectionRow label="📞 التليفون">
            {venue.phones.map((phone) => (
              <a
                key={phone.number}
                href={`tel:${phone.number}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-sky-50 hover:border-sky-300 active:bg-sky-100 transition-colors"
              >
                <span className="font-mono text-sm font-semibold text-sky-700" dir="ltr">
                  {phone.number}
                </span>
                {phone.name && (
                  <span className="text-xs text-slate-500">{phone.name}</span>
                )}
              </a>
            ))}
          </SectionRow>
        )}

        {/* لينكات */}
        {venue.links.length > 0 && (
          <SectionRow label="🔗 اللينكات">
            {venue.links.map((link) => {
              const info = LINK_DISPLAY[link.type] ?? { icon: "🔗", text: "رابط" };
              return (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-sky-50 border border-sky-200 rounded-lg text-xs font-medium text-sky-700 hover:bg-sky-100 active:bg-sky-200 transition-colors"
                >
                  {info.icon} {info.text}
                </a>
              );
            })}
          </SectionRow>
        )}

        {/* نوع الإقامة — أرض معسكر (العدد) - مبيت (عدد السراير, عدد الغرف) */}
        <AccommodationSection capacity={venue.capacity} amenities={venue.amenities} />

        {/* تكييف / قاعات / برجولات / كنيسة / ملاعب / حمام سباحة */}
        <FacilitiesSection amenities={venue.amenities} fieldsSize={venue.fieldsSize} />

        {/* Notes */}
        {venue.notes && (
          <div
            className={cn(
              "px-3.5 py-3 rounded-xl text-xs border mt-3 leading-relaxed",
              (
                {
                  warning: "bg-amber-50 border-amber-200 text-amber-800",
                  info:    "bg-sky-50 border-sky-200 text-sky-800",
                  success: "bg-emerald-50 border-emerald-200 text-emerald-800",
                  "":      "bg-slate-50 border-slate-200 text-slate-700",
                } as Record<string, string>
              )[venue.notesType] ?? "bg-slate-50 border-slate-200 text-slate-700",
            )}
          >
            {venue.notes}
          </div>
        )}
      </div>
    </article>
  );
});

VenueCard.displayName = "VenueCard";
