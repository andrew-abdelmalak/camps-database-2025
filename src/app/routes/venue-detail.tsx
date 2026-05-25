import { useState, useCallback } from "react";
import { useLoaderData, Link } from "react-router";
import { motion } from "motion/react";
import { ArrowRight, MapPin, Phone, ExternalLink, DollarSign, Users } from "lucide-react";
import { cn, withBasePath } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageModal } from "@/components/Media/ImageModal";
import { getLocationGradient } from "@/config/locations.config";
import {
  CAPACITY_TYPES,
  LINK_DISPLAY,
  PRICE_TYPES,
  formatAmenity,
  formatPrice,
  STATUS_DISPLAY,
} from "@/config/display.config";
import type { Venue } from "@/data/schema";

export function VenueDetailPage() {
  const venue = useLoaderData() as Venue;
  const headerGradient = getLocationGradient(venue.location);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = useCallback((index: number) => {
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  }, []);

  const statusInfo = venue.statusCode ? STATUS_DISPLAY[venue.statusCode] : null;

  const amenityItems = Object.entries(venue.amenities).flatMap(([key, count]) => {
    const text = formatAmenity(key, count);
    return text ? [{ key: `${key}-${count}`, text }] : [];
  });

  const priceBadges = venue.pricing
    ? Object.entries(venue.pricing).flatMap(([priceType, priceInfo]) => {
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
      })
    : [];

  const capacityBadges = venue.capacity
    ? Object.entries(venue.capacity).flatMap(([type, value]) => {
        if (value === null) return [];
        const info = CAPACITY_TYPES[type];
        return info
          ? [{ key: `${type}-${value}`, badge: `${info.label}: ~${value} ${info.unit}` }]
          : [];
      })
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-3xl mx-auto px-4 py-4"
    >
      {/* Back nav */}
      <div className="mb-4">
        <Button asChild variant="ghost" size="sm" className="gap-1.5 text-white/90 hover:text-white hover:bg-white/10">
          <Link to="/">
            <ArrowRight className="size-4" />
            <span>العودة إلى القائمة</span>
          </Link>
        </Button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl overflow-hidden shadow-xl border border-slate-200/60">

        {/* Gradient header */}
        <div
          className="px-6 py-5 flex items-start justify-between gap-4 flex-wrap"
          style={{ background: headerGradient }}
        >
          <div>
            <h1 className="text-2xl font-bold text-white leading-tight tracking-tight">
              {venue.name}
            </h1>
            <div className="flex items-center gap-1.5 mt-1.5 text-white/90 text-sm">
              <MapPin className="size-3.5 shrink-0" />
              <span>{venue.location}</span>
            </div>
          </div>
          {statusInfo && (
            <Badge variant="outline" className="bg-white/20 text-white border-white/30 shrink-0">
              {statusInfo.icon} {statusInfo.text}
            </Badge>
          )}
        </div>

        {/* Image gallery */}
        {venue.images.length > 0 && (
          <div className="p-4">
            {/* Primary image */}
            <button
              onClick={() => openModal(0)}
              className="w-full aspect-video rounded-xl overflow-hidden block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <img
                src={withBasePath(venue.images[0])}
                alt={venue.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                loading="eager"
              />
            </button>

            {/* Thumbnail strip */}
            {venue.images.length > 1 && (
              <div className="flex gap-2 mt-2 overflow-x-auto pb-1 scrollbar-none">
                {venue.images.slice(1).map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => openModal(idx + 1)}
                    className={cn(
                      "shrink-0 w-20 h-16 rounded-lg overflow-hidden cursor-zoom-in",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
                      "border-2 border-transparent hover:border-sky-400 transition-colors",
                    )}
                  >
                    <img
                      src={withBasePath(img)}
                      alt={`${venue.name} ${idx + 2}`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Details body */}
        <div className="px-6 pb-6 space-y-4">

          {/* Phones */}
          {venue.phones.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <Phone className="size-3.5" />
                التليفون
              </h2>
              <div className="flex flex-wrap gap-2">
                {venue.phones.map((phone) => (
                  <a
                    key={phone.number}
                    href={`tel:${phone.number}`}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm hover:bg-sky-50 hover:border-sky-300 transition-colors"
                  >
                    <span className="font-mono font-semibold text-sky-700 dir-ltr" dir="ltr">
                      {phone.number}
                    </span>
                    {phone.name && (
                      <span className="text-slate-500 text-xs">{phone.name}</span>
                    )}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Links */}
          {venue.links.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <ExternalLink className="size-3.5" />
                اللينكات
              </h2>
              <div className="flex flex-wrap gap-2">
                {venue.links.map((link) => {
                  const info = LINK_DISPLAY[link.type] || { icon: "🔗", text: "رابط" };
                  return (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 border border-sky-200 rounded-lg text-sm font-medium text-sky-700 hover:bg-sky-100 transition-colors"
                    >
                      {info.icon} {info.text}
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {/* Pricing */}
          {priceBadges.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <DollarSign className="size-3.5" />
                الأسعار
              </h2>
              <div className="flex flex-wrap gap-2">
                {priceBadges.map(({ key, badge }) => (
                  <Badge key={key} variant="warning">{badge}</Badge>
                ))}
              </div>
            </section>
          )}

          {/* Capacity */}
          {capacityBadges.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                <Users className="size-3.5" />
                السعة
              </h2>
              <div className="flex flex-wrap gap-2">
                {capacityBadges.map(({ key, badge }) => (
                  <Badge key={key} variant="sky">{badge}</Badge>
                ))}
              </div>
            </section>
          )}

          {/* Amenities */}
          {amenityItems.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                المرافق
              </h2>
              <div className="flex flex-wrap gap-2">
                {amenityItems.map(({ key, text }) => (
                  <span
                    key={key}
                    className="inline-flex items-center px-3 py-1 bg-slate-100 rounded-lg text-sm text-slate-700"
                  >
                    {text}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Notes */}
          {venue.notes && (
            <div
              className={cn(
                "px-4 py-3 rounded-xl text-sm border",
                {
                  "warning": "bg-warning-100 border-warning-500/40 text-warning-700",
                  "info":    "bg-sky-50 border-sky-200 text-sky-800",
                  "success": "bg-success-50 border-success-500/30 text-success-700",
                  "":        "bg-slate-50 border-slate-200 text-slate-700",
                }[venue.notesType] ?? "bg-slate-50 border-slate-200 text-slate-700",
              )}
            >
              {venue.notes}
            </div>
          )}

          {/* Details */}
          {venue.details && (
            <div className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600 leading-relaxed">
              {venue.details}
            </div>
          )}
        </div>
      </div>

      {/* Image modal */}
      <ImageModal
        images={venue.images}
        currentIndex={currentImageIndex}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onNavigate={setCurrentImageIndex}
      />
    </motion.div>
  );
}
