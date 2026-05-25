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
} from "@/config/display.config";

interface VenueCardProps {
  venue: Venue;
  carouselIndex: number;
  onCarouselChange: (venueId: string, index: number) => void;
  onImageClick?: (images: string[], index: number, venueId: string) => void;
}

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
    const label = PRICE_TYPES[priceType] || "";
    const badge = label ? `${label}: ${formatted}` : formatted;
    return [{ key: `${priceType}-${badge}`, badge }];
  });

  if (badges.length === 0) return null;

  return (
    <div className="flex items-start justify-between gap-3 py-3 border-b border-slate-100">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 min-w-[64px] pt-0.5 shrink-0">
        💰 السعر
      </span>
      <div className="flex flex-wrap justify-end gap-1.5 flex-1">
        {badges.map(({ key, badge }) => (
          <Badge key={key} variant="warning">{badge}</Badge>
        ))}
      </div>
    </div>
  );
}

function CapacitySection({ capacity }: { capacity: Venue["capacity"] }) {
  if (!capacity) return null;

  const badges = Object.entries(capacity).flatMap(([type, value]) => {
    if (value === null) return [];
    const info = CAPACITY_TYPES[type];
    return info
      ? [{ key: `${type}-${value}`, badge: `${info.label}: ~${value} ${info.unit}` }]
      : [];
  });

  if (badges.length === 0) return null;

  return (
    <div className="flex items-start justify-between gap-3 py-3 border-b border-slate-100">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 min-w-[64px] pt-0.5 shrink-0">
        👥 السعة
      </span>
      <div className="flex flex-wrap justify-end gap-1.5 flex-1">
        {badges.map(({ key, badge }) => (
          <Badge key={key} variant="sky">{badge}</Badge>
        ))}
      </div>
    </div>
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
          className="inline-flex items-center px-2.5 py-1 bg-slate-100 rounded-lg text-[12px] text-slate-700"
        >
          {text}
        </span>
      ))}
    </div>
  );
}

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

  return (
    <article
      id={`card-${venue.id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover border border-slate-200/60 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 flex flex-col w-full"
    >
      {/* Gradient header */}
      <div className="px-5 py-4 flex justify-between items-center flex-wrap gap-2" style={headerStyle}>
        <h3 className="text-base font-bold text-white leading-tight tracking-tight [text-shadow:0_1px_2px_rgba(0,0,0,0.15)] flex-1">
          {venue.name}
        </h3>
        <Link
          to={`/venue/${venue.id}`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition-colors shrink-0"
          aria-label={`عرض تفاصيل ${venue.name}`}
        >
          <span>التفاصيل</span>
          <ArrowLeft className="size-3" />
        </Link>
      </div>

      {/* Card body */}
      <div className="px-5 py-4 flex-1">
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
        <div className="flex justify-between items-center py-3 border-b border-slate-100 gap-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 min-w-[64px] shrink-0">
            📍 الموقع
          </span>
          <span className="flex-1 text-right text-sm text-slate-800 font-medium">{venue.location}</span>
        </div>

        {/* Phones */}
        {venue.phones.length > 0 && (
          <div className="flex items-start justify-between py-3 border-b border-slate-100 gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 min-w-[64px] pt-0.5 shrink-0">
              📞 التليفون
            </span>
            <div className="flex flex-wrap justify-end gap-1.5 flex-1">
              {venue.phones.map((phone) => (
                <a
                  key={phone.number}
                  href={`tel:${phone.number}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-sky-50 hover:border-sky-300 transition-colors"
                >
                  <span className="font-mono text-[13px] font-semibold text-sky-700" dir="ltr">
                    {phone.number}
                  </span>
                  {phone.name && (
                    <span className="text-[11px] text-slate-400">{phone.name}</span>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Links */}
        {venue.links.length > 0 && (
          <div className="flex items-start justify-between py-3 border-b border-slate-100 gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 min-w-[64px] pt-0.5 shrink-0">
              🔗 اللينكات
            </span>
            <div className="flex flex-wrap justify-end gap-1.5 flex-1">
              {venue.links.map((link) => {
                const info = LINK_DISPLAY[link.type] || { icon: "🔗", text: "رابط" };
                return (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-sky-50 border border-sky-200 rounded-lg text-[12px] font-medium text-sky-700 hover:bg-sky-100 transition-colors"
                  >
                    {info.icon} {info.text}
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <PriceSection pricing={venue.pricing} />
        <CapacitySection capacity={venue.capacity} />
        <AmenitiesSection amenities={venue.amenities} />

        {/* Notes */}
        {venue.notes && (
          <div
            className={cn(
              "px-3.5 py-2.5 rounded-xl text-xs border mt-3",
              {
                warning: "bg-warning-100 border-warning-500/40 text-warning-700",
                info:    "bg-sky-50 border-sky-200 text-sky-800",
                success: "bg-success-50 border-success-500/30 text-success-700",
                "":      "bg-slate-50 border-slate-200 text-slate-700",
              }[venue.notesType] ?? "bg-slate-50 border-slate-200 text-slate-700",
            )}
          >
            {venue.notes}
          </div>
        )}

        {/* Details */}
        {venue.details && (
          <div className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed mt-2">
            {venue.details}
          </div>
        )}
      </div>
    </article>
  );
});

VenueCard.displayName = "VenueCard";
