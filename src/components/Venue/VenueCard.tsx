import { memo, useMemo } from "react";
import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Venue } from "@/data/schema";
import { ImageCarousel } from "@/components/Media/ImageCarousel";
import { Badge } from "@/components/ui/badge";
import { getLocationGradient } from "@/config/locations.config";
import {
  CAPACITY_TYPES,
  LINK_DISPLAY,
  PRICE_TYPES,
  formatAmenity,
  formatPrice,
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
      <span className="text-xs font-semibold text-slate-400 min-w-[56px] shrink-0 pt-0.5 leading-tight">
        {label}
      </span>
      <div className="flex flex-wrap gap-1.5 flex-1 justify-end">{children}</div>
    </div>
  );
}

// ── Sub-sections ─────────────────────────────────────────────
function PriceSection({ pricing }: { pricing: Venue["pricing"] }) {
  if (!pricing) return null;
  const badges = Object.entries(pricing).flatMap(([priceType, priceInfo]) => {
    if (!priceInfo) return [];
    const formatted = formatPrice(
      priceInfo.amount,
      priceInfo.min,
      priceInfo.max,
      priceInfo.period,
      priceInfo.includes,
    );
    if (!formatted) return [];
    const label = PRICE_TYPES[priceType] ?? "";
    return [{ key: `${priceType}-${formatted}`, text: label ? `${label}: ${formatted}` : formatted }];
  });
  if (badges.length === 0) return null;
  return (
    <SectionRow label="💰 السعر">
      {badges.map(({ key, text }) => <Badge key={key} variant="warning">{text}</Badge>)}
    </SectionRow>
  );
}

function CapacitySection({ capacity }: { capacity: Venue["capacity"] }) {
  if (!capacity) return null;
  const badges = Object.entries(capacity).flatMap(([type, value]) => {
    if (value === null) return [];
    const info = CAPACITY_TYPES[type];
    return info ? [{ key: `${type}-${value}`, text: `${info.label}: ~${value} ${info.unit}` }] : [];
  });
  if (badges.length === 0) return null;
  return (
    <SectionRow label="👥 السعة">
      {badges.map(({ key, text }) => <Badge key={key} variant="sky">{text}</Badge>)}
    </SectionRow>
  );
}

function AmenitiesSection({ amenities }: { amenities: Venue["amenities"] }) {
  const items = Object.entries(amenities).flatMap(([key, count]) => {
    const text = formatAmenity(key, count);
    return text ? [{ key: `${key}-${count}`, text }] : [];
  });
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
          <h3 className="text-base font-bold text-white leading-snug [text-shadow:0_1px_2px_rgba(0,0,0,0.15)]">
            {venue.name}
          </h3>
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

      {/* Card body */}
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

        {/* Location row */}
        <SectionRow label="📍 الموقع">
          <span className="text-sm text-slate-800 font-medium">{venue.location}</span>
        </SectionRow>

        {/* Phones */}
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
                  <span className="text-xs text-slate-400">{phone.name}</span>
                )}
              </a>
            ))}
          </SectionRow>
        )}

        {/* Links */}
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

        <PriceSection pricing={venue.pricing} />
        <CapacitySection capacity={venue.capacity} />
        <AmenitiesSection amenities={venue.amenities} />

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

        {/* Details */}
        {venue.details && (
          <div className="px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed mt-2">
            {venue.details}
          </div>
        )}
      </div>
    </article>
  );
});

VenueCard.displayName = "VenueCard";
