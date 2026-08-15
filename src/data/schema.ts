/**
 * Zod runtime schema for venues.json
 * Replaces the 201-line manual type-guard validator in venues.ts
 * Export `venues` as the validated array — identical API surface.
 */
import { z } from "zod";
import rawVenues from "@/data/venues.json";

// ── Sub-schemas ─────────────────────────────────────────────────────────────

export const PhoneSchema = z.object({
  number: z.string().min(1),
  name: z.string().nullable(),
});

export const LinkTypeSchema = z.enum([
  "google_maps",
  "facebook",
  "instagram",
  "coptic_guide",
  "website",
  "video",
]);

export const LinkSchema = z.object({
  url: z.string().url(),
  type: LinkTypeSchema,
});

export const PricePeriodSchema = z.enum(["night", "day", "hour"]);

export const PriceInfoSchema = z.object({
  amount:   z.number().optional(),
  min:      z.number().optional(),
  max:      z.number().optional(),
  period:   PricePeriodSchema.optional(),
  includes: z.array(z.string()),
});

export const PricingSchema = z.object({
  camping: PriceInfoSchema.extend({ period: PricePeriodSchema }).optional(),
  rooms:   PriceInfoSchema.extend({ period: PricePeriodSchema }).optional(),
  kitchen: PriceInfoSchema.extend({ period: PricePeriodSchema }).optional(),
  meals:   PriceInfoSchema.extend({ period: PricePeriodSchema }).optional(),
  dayUse:  PriceInfoSchema.optional(),
}).nullable();

export const CapacitySchema = z.object({
  camping: z.number().nullable(),
  beds:    z.number().nullable(),
}).nullable();

// Amenities are a sparse record — only present amenity keys are stored
// We accept any string key but only known keys are rendered
export const AmenitiesSchema = z.record(z.string(), z.number());

export const ContactOutcomeSchema = z.enum([
  "answered",
  "no_answer",
  "whatsapp_sent",
  "callback_requested",
]);

export const ContactRecordSchema = z.object({
  date:    z.string(),
  outcome: ContactOutcomeSchema,
  notes:   z.string().nullable(),
}).nullable();

export const StatusCodeSchema = z.union([
  z.null(),
  z.undefined(),
  z.enum([
    "contacted",
    "no_camping",
    "no_camp_ground",
    "ground_unsuitable",
    "small_space",
    "no_venue",
    "not_accepting_scouts",
    "no_response",
    "unavailable",
    "under_construction",
  ]),
]).transform(v => v ?? null);

export const AvailabilitySchema = z.record(z.string(), z.boolean().nullable());

// ── Main venue schema ────────────────────────────────────────────────────────

// ── Locked-in field structure ────────────────────────────────────────────────
// Home Page Data + Details Section, as specified by the site owner. Every
// field below is nullable — most venues won't have all of them filled in,
// and the UI renders each conditionally. See VenueCard.tsx (Home Page Data)
// and venue-detail.tsx (Details Section) for where these render.
const nullableString = z.string().nullable().optional().transform(v => v ?? null);

export const VenueSchema = z.object({
  id:           z.string().min(1),
  name:         z.string().min(1),
  location:     z.string().nullable().transform(v => v ?? ""),
  sortOrder:    z.number(),
  isFavorite:   z.boolean(),
  statusCode:   StatusCodeSchema.optional().transform(v => v ?? null),
  phones:       z.array(PhoneSchema),
  links:        z.array(LinkSchema),
  lastContact:  ContactRecordSchema,
  pricing:      PricingSchema,
  capacity:     CapacitySchema,
  amenities:    AmenitiesSchema,
  notes:        z.string().nullable(),
  notesType:    z.enum(["warning", "info", "success", ""]),
  details:      z.string().nullable(),
  images:       z.array(z.string()),
  availability: AvailabilitySchema,

  // Home Page Data — الموقع بالتفصيل (فيلدز التانية زي التليفونات واللينكات
  // ونوع الإقامة موجودة بالفعل فوق؛ دول بس اللي كانوا ناقصين)
  locationDetails: nullableString,   // الموقع بالتفصيل
  fieldsSize:      nullableString,   // حجم/تفاصيل الملاعب

  // Details Section — تظهر في صفحة التفاصيل بس
  minBookingSize:    z.number().nullable().optional().transform(v => v ?? null), // أقل عدد لحجز البيت كله
  kitchenEquipment:  nullableString,  // تجهيزات المطبخ
  bathroomCondition: nullableString,  // عدد الحمامات: تفاصيل + الحالة
  hasHotWater:       z.boolean().nullable().optional().transform(v => v ?? null), // وجود مياه سخنة
  roadAccess:        nullableString,  // سهولة الطريق
  nearbyServices:    nullableString,  // الخدمات اللي جنب البيت
});

export const VenuesSchema = z.array(VenueSchema);

// ── Inferred types ───────────────────────────────────────────────────────────

export type Venue        = z.infer<typeof VenueSchema>;
export type Phone        = z.infer<typeof PhoneSchema>;
export type Link         = z.infer<typeof LinkSchema>;
export type LinkType     = z.infer<typeof LinkTypeSchema>;
export type PriceInfo    = z.infer<typeof PriceInfoSchema>;
export type Pricing      = z.infer<typeof PricingSchema>;
export type Capacity     = z.infer<typeof CapacitySchema>;
export type Amenities    = z.infer<typeof AmenitiesSchema>;
export type ContactRecord = z.infer<typeof ContactRecordSchema>;
export type StatusCode   = z.infer<typeof StatusCodeSchema>;
export type Availability = z.infer<typeof AvailabilitySchema>;

// ── Validated singleton ──────────────────────────────────────────────────────

/**
 * Parses venues.json at import time.
 * Throws in development if data is malformed — fast feedback loop.
 */
export const venues: Venue[] = VenuesSchema.parse(rawVenues);
